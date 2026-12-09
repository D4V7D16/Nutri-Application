-- Migration 003: HU-13 and HU-14 with AI generation (how each routine was generated). Requires MySQL 8; safe to run more than once.

SET NAMES utf8mb4;
USE nutri_app;

-- Routines saved before this migration came from the template, so they default to 'fallback'.
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'routines' AND column_name = 'generation_mode'),
    'DO 0',
    'ALTER TABLE routines ADD COLUMN generation_mode enum(''ai'', ''fallback'') not null default ''fallback'' AFTER end_date'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'routines' AND column_name = 'ai_model'),
    'DO 0',
    'ALTER TABLE routines ADD COLUMN ai_model varchar(100) null AFTER generation_mode'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verification: every row must show OK.
SELECT expected.item, IF(COUNT(found.item) > 0, 'OK', 'MISSING') AS result
FROM (
    SELECT 'routines.generation_mode' AS item
    UNION ALL SELECT 'routines.ai_model'
) AS expected
LEFT JOIN (
    SELECT CONCAT(CONVERT(table_name USING utf8mb4), '.', CONVERT(column_name USING utf8mb4)) AS item
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
) AS found ON found.item = expected.item
GROUP BY expected.item
ORDER BY expected.item;
