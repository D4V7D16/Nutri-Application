-- Migration 005: HU-02 password recovery and session revocation. Requires MySQL 8; safe to run more than once.

SET NAMES utf8mb4;
USE nutri_app;

-- Only the SHA-256 of each reset link is stored; one row per link, removed with its user.
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id int auto_increment primary key,
    user_id int not null,
    token_hash char(64) not null unique,
    expires_at timestamp not null,
    used_at timestamp null,
    created_at timestamp not null default current_timestamp,
    index idx_password_reset_tokens_user (user_id),
    foreign key (user_id) references users(id) on delete cascade
);

-- Access tokens issued before this moment are rejected, so a reset closes every other session.
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'users' AND column_name = 'password_changed_at'),
    'DO 0',
    'ALTER TABLE users ADD COLUMN password_changed_at timestamp null AFTER is_active'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verification: every row must show OK.
SELECT expected.item, IF(COUNT(found.item) > 0, 'OK', 'MISSING') AS result
FROM (
    SELECT 'users.password_changed_at' AS item
    UNION ALL SELECT 'password_reset_tokens.token_hash'
    UNION ALL SELECT 'password_reset_tokens.expires_at'
    UNION ALL SELECT 'password_reset_tokens.used_at'
    UNION ALL SELECT 'password_reset_tokens.idx_password_reset_tokens_user'
) AS expected
LEFT JOIN (
    SELECT CONCAT(CONVERT(table_name USING utf8mb4), '.', CONVERT(column_name USING utf8mb4)) AS item
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
    UNION ALL
    SELECT CONCAT(CONVERT(table_name USING utf8mb4), '.', CONVERT(index_name USING utf8mb4))
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
) AS found ON found.item = expected.item
GROUP BY expected.item
ORDER BY expected.item;
