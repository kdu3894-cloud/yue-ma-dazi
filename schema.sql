-- 约麻搭子平台 · 数据库建表 SQL
-- 在 Supabase SQL Editor 中执行

-- 1. 用户扩展资料表（关联 auth.users）
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  id_card text DEFAULT '',
  credit_score int DEFAULT 100,
  punctuality_avg float DEFAULT 5.0,
  behavior_tags text[] DEFAULT '{}',
  status text DEFAULT 'active' CHECK (status IN ('active','banned','temp_restricted')),
  ban_reason text,
  lat double precision,
  lng double precision,
  role text DEFAULT 'user',
  created_at timestamptz DEFAULT now()
);

-- RLS: 用户可读所有 profiles，但只能更新自己的
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- 2. 麻将馆表
CREATE TABLE IF NOT EXISTS venues (
  id serial PRIMARY KEY,
  name text NOT NULL,
  address text NOT NULL,
  lat double precision,
  lng double precision,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "venues_all" ON venues FOR ALL USING (true);

-- 3. 约局表（含吸烟偏好）
CREATE TABLE IF NOT EXISTS games (
  id serial PRIMARY KEY,
  creator_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  venue_id int REFERENCES venues(id),
  title text,
  play_type text,
  start_time timestamptz NOT NULL,
  duration text,
  max_players int DEFAULT 4,
  smoke_policy text DEFAULT 'no_limit' CHECK (smoke_policy IN ('smoke_free','smoking_ok','no_limit')),
  status text DEFAULT 'open' CHECK (status IN ('open','full','cancelled','finished')),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE games ENABLE ROW LEVEL SECURITY;
CREATE POLICY "games_all" ON games FOR ALL USING (true);

-- 4. 参与记录
CREATE TABLE IF NOT EXISTS game_players (
  id serial PRIMARY KEY,
  game_id int REFERENCES games(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  state text DEFAULT 'joined' CHECK (state IN ('joined','checked_in','absent','finished')),
  UNIQUE(game_id, user_id)
);

ALTER TABLE game_players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "game_players_all" ON game_players FOR ALL USING (true);

-- 5. 评价记录
CREATE TABLE IF NOT EXISTS reviews (
  id serial PRIMARY KEY,
  game_id int REFERENCES games(id) ON DELETE CASCADE,
  reviewer_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  target_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  punctuality_rating int CHECK (punctuality_rating BETWEEN 1 AND 5),
  is_escape boolean DEFAULT false,
  behavior_tags text[],
  comment text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews_all" ON reviews FOR ALL USING (true);

-- 6. 自动更新约局状态：人数满后变为 full
CREATE OR REPLACE FUNCTION update_game_status()
RETURNS TRIGGER AS $$
DECLARE
  player_count int;
  max_p int;
BEGIN
  SELECT COUNT(*) INTO player_count FROM game_players WHERE game_id = NEW.game_id;
  SELECT max_players INTO max_p FROM games WHERE id = NEW.game_id;
  IF player_count >= max_p THEN
    UPDATE games SET status = 'full' WHERE id = NEW.game_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_game_full ON game_players;
CREATE TRIGGER trigger_game_full
AFTER INSERT ON game_players
FOR EACH ROW EXECUTE FUNCTION update_game_status();

-- 7. 逃单触发黑名单：评价中 is_escape=true 时自动封禁
CREATE OR REPLACE FUNCTION auto_ban_on_escape()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_escape = true THEN
    UPDATE profiles
    SET status = 'banned',
        ban_reason = '被标记逃单/放鸽子，永久封禁'
    WHERE id = NEW.target_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_escape_ban ON reviews;
CREATE TRIGGER trigger_escape_ban
AFTER INSERT ON reviews
FOR EACH ROW EXECUTE FUNCTION auto_ban_on_escape();
