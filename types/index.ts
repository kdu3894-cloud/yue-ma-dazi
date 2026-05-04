// 数据库类型定义

export interface Profile {
  id: string;
  full_name: string;
  id_card: string;
  credit_score: number;
  punctuality_avg: number;
  behavior_tags: string[];
  status: 'active' | 'banned' | 'temp_restricted';
  ban_reason?: string;
  lat?: number;
  lng?: number;
  role?: string;
  created_at: string;
}

export interface Venue {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  created_at: string;
}

export type SmokePolicy = 'smoke_free' | 'smoking_ok' | 'no_limit';

export const SMOKE_LABELS: Record<SmokePolicy, { label: string; icon: string }> = {
  smoke_free: { label: '🚭 无烟局', icon: '🚭' },
  smoking_ok: { label: '🚬 可抽烟', icon: '🚬' },
  no_limit: { label: '🤝 无限制', icon: '🤝' },
};

export interface Game {
  id: number;
  creator_id: string;
  venue_id: number;
  title: string;
  play_type: string;
  start_time: string;
  duration: string;
  max_players: number;
  smoke_policy: SmokePolicy;
  status: 'open' | 'full' | 'cancelled' | 'finished';
  notes?: string;
  created_at: string;
  // joined fields
  venue?: Venue;
  creator?: Profile;
  players?: GamePlayer[];
  player_count?: number;
}

export interface GamePlayer {
  id: number;
  game_id: number;
  user_id: string;
  state: 'joined' | 'checked_in' | 'absent' | 'finished';
  profile?: Profile;
}

export interface Review {
  id: number;
  game_id: number;
  reviewer_id: string;
  target_id: string;
  punctuality_rating: number;
  is_escape: boolean;
  behavior_tags: string[];
  comment?: string;
  created_at: string;
}

export interface Message {
  id: number;
  game_id: number;
  user_id: string;
  content: string;
  created_at: string;
  sender?: { full_name: string };
}

export const BEHAVIOR_TAGS = [
  '暴躁',
  '摔牌',
  '长时间打电话',
  '赖账争议',
  '迟到',
  '技术好',
  '牌品好',
  '话多',
] as const;
