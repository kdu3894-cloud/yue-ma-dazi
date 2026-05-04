-- 约麻搭子 · MySQL 建表 SQL（阿里云 RDS）
-- 在 RDS 控制台 SQL 窗口执行

CREATE DATABASE IF NOT EXISTS yue_ma_dazi DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE yue_ma_dazi;

-- 1. 用户表（合并 auth + profile）
CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  full_name VARCHAR(100) DEFAULT '',
  id_card VARCHAR(18) DEFAULT '',
  credit_score INT DEFAULT 100,
  punctuality_avg DOUBLE DEFAULT 5.0,
  behavior_tags JSON,
  status VARCHAR(20) DEFAULT 'active',
  ban_reason TEXT,
  lat DOUBLE,
  lng DOUBLE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_user_status CHECK (status IN ('active','banned','temp_restricted'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. 麻将馆表
CREATE TABLE IF NOT EXISTS venues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  address VARCHAR(500) NOT NULL,
  lat DOUBLE,
  lng DOUBLE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. 约局表
CREATE TABLE IF NOT EXISTS games (
  id INT AUTO_INCREMENT PRIMARY KEY,
  creator_id CHAR(36) NOT NULL,
  venue_id INT,
  title VARCHAR(200),
  play_type VARCHAR(100),
  start_time TIMESTAMP NOT NULL,
  duration VARCHAR(50),
  max_players INT DEFAULT 4,
  smoke_policy VARCHAR(20) DEFAULT 'no_limit',
  status VARCHAR(20) DEFAULT 'open',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE SET NULL,
  CONSTRAINT chk_smoke CHECK (smoke_policy IN ('smoke_free','smoking_ok','no_limit')),
  CONSTRAINT chk_game_status CHECK (status IN ('open','full','cancelled','finished'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. 参与记录
CREATE TABLE IF NOT EXISTS game_players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  game_id INT NOT NULL,
  user_id CHAR(36) NOT NULL,
  state VARCHAR(20) DEFAULT 'joined',
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uk_game_user (game_id, user_id),
  CONSTRAINT chk_player_state CHECK (state IN ('joined','checked_in','absent','finished'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. 评价记录
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  game_id INT NOT NULL,
  reviewer_id CHAR(36) NOT NULL,
  target_id CHAR(36) NOT NULL,
  punctuality_rating INT,
  is_escape TINYINT(1) DEFAULT 0,
  behavior_tags JSON,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (target_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_rating CHECK (punctuality_rating >= 1 AND punctuality_rating <= 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. 联系管理员留言表（新用户申请账号）
CREATE TABLE IF NOT EXISTS contact_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  wechat VARCHAR(50),
  address VARCHAR(200),
  note VARCHAR(200),
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_contact_status CHECK (status IN ('pending','contacted','registered','ignored'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. 消息表（游戏内群聊）
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  game_id INT NOT NULL,
  user_id CHAR(36) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. 预置管理员账号 admin / 123456789
-- 密码 bcrypt hash，应用首次启动时会自动处理
