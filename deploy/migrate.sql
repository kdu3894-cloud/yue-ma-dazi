-- ============================================
-- 约麻搭子 · RDS 增量迁移 SQL
-- 执行方式：连接 RDS MySQL，复制粘贴执行
-- ============================================

USE yue_ma_dazi;

-- 1. 联系表（如已存在会跳过）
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

-- 2. 游戏内聊天消息表
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  game_id INT NOT NULL,
  user_id CHAR(36) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. 消息表索引（加快按游戏 ID 查询消息的速度）
CREATE INDEX IF NOT EXISTS idx_messages_game_id ON messages(game_id);

-- 验证
SHOW COLUMNS FROM contact_requests;
SHOW TABLES LIKE 'messages';
