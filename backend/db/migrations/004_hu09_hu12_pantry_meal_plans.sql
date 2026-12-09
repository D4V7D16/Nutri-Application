-- Migration 004: HU-09 to HU-12 (pantry and AI meal plans). Requires MySQL 8; safe to run more than once.

SET NAMES utf8mb4;
USE nutri_app;

-- Tables missing from a previous schema.sql run are created with their final structure.
CREATE TABLE IF NOT EXISTS pantry_items (
    id int auto_increment primary key,
    user_id int not null,
    name varchar(100) not null,
    quantity decimal(8,2) not null,
    unit enum('g', 'kg', 'ml', 'l', 'unit') not null,
    category enum('fruits', 'vegetables', 'proteins', 'grains', 'dairy', 'fats', 'other') not null default 'other',
    updated_at timestamp not null default current_timestamp on update current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE IF NOT EXISTS meal_plans (
    id int auto_increment primary key,
    user_id int not null,
    start_date date not null,
    end_date date not null,
    generation_mode enum('ai', 'fallback') not null default 'fallback',
    ai_model varchar(100) null,
    daily_kcal_target smallint not null,
    created_at timestamp not null default current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE IF NOT EXISTS meal_plan_items (
    id int auto_increment primary key,
    meal_plan_id int not null,
    day_number tinyint not null,
    meal_type enum('breakfast', 'snack', 'lunch', 'dinner') not null,
    description text not null,
    estimated_kcal smallint not null,
    foreign key (meal_plan_id) references meal_plans(id) on delete cascade
);

-- meal_plans created by an earlier schema.sql lacks how each plan was generated and its calorie target.
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'meal_plans' AND column_name = 'generation_mode'),
    'DO 0',
    'ALTER TABLE meal_plans ADD COLUMN generation_mode enum(''ai'', ''fallback'') not null default ''fallback'' AFTER end_date'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'meal_plans' AND column_name = 'ai_model'),
    'DO 0',
    'ALTER TABLE meal_plans ADD COLUMN ai_model varchar(100) null AFTER generation_mode'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Plans saved before this migration had no stored target, so they keep 0 (unknown).
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'meal_plans' AND column_name = 'daily_kcal_target'),
    'DO 0',
    'ALTER TABLE meal_plans ADD COLUMN daily_kcal_target smallint not null AFTER ai_model'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verification: every row must show OK.
SELECT expected.item, IF(COUNT(found.item) > 0, 'OK', 'MISSING') AS result
FROM (
    SELECT 'pantry_items.category' AS item
    UNION ALL SELECT 'pantry_items.quantity'
    UNION ALL SELECT 'pantry_items.unit'
    UNION ALL SELECT 'meal_plans.generation_mode'
    UNION ALL SELECT 'meal_plans.ai_model'
    UNION ALL SELECT 'meal_plans.daily_kcal_target'
    UNION ALL SELECT 'meal_plan_items.meal_type'
    UNION ALL SELECT 'meal_plan_items.estimated_kcal'
) AS expected
LEFT JOIN (
    SELECT CONCAT(CONVERT(table_name USING utf8mb4), '.', CONVERT(column_name USING utf8mb4)) AS item
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
) AS found ON found.item = expected.item
GROUP BY expected.item
ORDER BY expected.item;
