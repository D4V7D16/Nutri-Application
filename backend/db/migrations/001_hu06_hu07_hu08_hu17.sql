-- Migration 001: HU-06, HU-07, HU-08 and HU-17. Requires MySQL 8.0.13+; safe to run more than once.

SET NAMES utf8mb4;
USE nutri_app;

SET @old_sql_safe_updates = @@session.sql_safe_updates;
SET SESSION sql_safe_updates = 0;

-- Tables missing from a previous schema.sql run are created with their final structure.
CREATE TABLE IF NOT EXISTS health_conditions (
    id int auto_increment primary key,
    user_id int not null,
    type enum('allergy', 'intolerance', 'disease', 'dietary_restriction', 'physical_limitation', 'pregnancy_lactation') not null,
    description varchar(255) not null,
    severity enum('mild', 'moderate', 'severe') null,
    diagnosed_by_professional enum('yes', 'no', 'unsure') not null default 'unsure',
    under_treatment boolean null,
    notes varchar(300) not null default '',
    created_at timestamp not null default current_timestamp,
    updated_at timestamp not null default current_timestamp on update current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE IF NOT EXISTS health_setups (
    user_id int primary key,
    no_conditions_declared boolean not null default false,
    updated_at timestamp not null default current_timestamp on update current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE IF NOT EXISTS measurements (
    id int auto_increment primary key,
    user_id int not null,
    weight_kg decimal(5,2) not null,
    height_cm decimal(5,2) not null,
    activity_level enum('sedentary', 'light', 'moderate', 'active', 'very_active') not null,
    measured_at date not null,
    created_at timestamp not null default current_timestamp,
    index idx_measurements_user_date (user_id, measured_at),
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE IF NOT EXISTS goals (
    id int auto_increment primary key,
    user_id int not null,
    type enum('lose_weight', 'maintain', 'gain_muscle') not null,
    target_weight_kg decimal(5,2),
    target_date date,
    status enum('active', 'achieved', 'abandoned') not null default 'active',
    created_at timestamp not null default current_timestamp,
    updated_at timestamp not null default current_timestamp on update current_timestamp,
    unique index uq_goals_one_active_per_user ((case when status = 'active' then user_id end)),
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE IF NOT EXISTS warnings (
    id int auto_increment primary key,
    user_id int not null,
    rule_code varchar(40) not null,
    dedupe_key varchar(300) not null,
    message varchar(500) not null,
    recommends_professional boolean not null default false,
    read_at timestamp null,
    created_at timestamp not null default current_timestamp,
    unique index uq_warnings_unread (user_id, (case when read_at is null then dedupe_key end)),
    foreign key (user_id) references users(id) on delete cascade
);

-- HU-06: condition types and details.
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'health_conditions' AND column_name = 'severity'),
    'DO 0',
    'ALTER TABLE health_conditions
        MODIFY COLUMN type enum(''allergy'', ''intolerance'', ''disease'', ''dietary_restriction'', ''physical_limitation'', ''pregnancy_lactation'') not null,
        ADD COLUMN severity enum(''mild'', ''moderate'', ''severe'') null AFTER description,
        ADD COLUMN diagnosed_by_professional enum(''yes'', ''no'', ''unsure'') not null default ''unsure'' AFTER severity,
        ADD COLUMN under_treatment boolean null AFTER diagnosed_by_professional,
        ADD COLUMN notes varchar(300) not null default '''' AFTER under_treatment,
        ADD COLUMN created_at timestamp not null default current_timestamp AFTER notes,
        ADD COLUMN updated_at timestamp not null default current_timestamp on update current_timestamp AFTER created_at'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- HU-07: creation time of each measurement.
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'measurements' AND column_name = 'created_at'),
    'DO 0',
    'ALTER TABLE measurements ADD COLUMN created_at timestamp not null default current_timestamp AFTER measured_at'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @measured_at_is_timestamp = EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'measurements' AND column_name = 'measured_at' AND data_type = 'timestamp'
);

SET @dml = IF(@measured_at_is_timestamp, 'UPDATE measurements SET created_at = measured_at', 'DO 0');
PREPARE stmt FROM @dml;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- HU-07: measured_at becomes a calendar date; UTC-5 is Colombia all year.
SET @old_time_zone = @@session.time_zone;
SET SESSION time_zone = '-05:00';
SET @ddl = IF(@measured_at_is_timestamp, 'ALTER TABLE measurements MODIFY COLUMN measured_at date not null', 'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SET SESSION time_zone = @old_time_zone;

SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.statistics
            WHERE table_schema = DATABASE() AND table_name = 'measurements' AND index_name = 'idx_measurements_user_date'),
    'DO 0',
    'CREATE INDEX idx_measurements_user_date ON measurements (user_id, measured_at)'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- HU-08: last update of each goal.
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'goals' AND column_name = 'updated_at'),
    'DO 0',
    'ALTER TABLE goals ADD COLUMN updated_at timestamp not null default current_timestamp on update current_timestamp AFTER created_at'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- HU-08: keeps only the newest active goal of each user, as the unique index requires.
UPDATE goals
JOIN (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS position_in_user
    FROM goals
    WHERE status = 'active'
) AS ranked ON ranked.id = goals.id
SET goals.status = 'abandoned'
WHERE ranked.position_in_user > 1;

SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.statistics
            WHERE table_schema = DATABASE() AND table_name = 'goals' AND index_name = 'uq_goals_one_active_per_user'),
    'DO 0',
    'CREATE UNIQUE INDEX uq_goals_one_active_per_user ON goals ((case when status = ''active'' then user_id end))'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- HU-17: rule that raised each warning and key that prevents unread duplicates.
SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'warnings' AND column_name = 'rule_code'),
    'DO 0',
    'ALTER TABLE warnings
        ADD COLUMN rule_code varchar(40) not null default ''LEGACY'' AFTER user_id,
        ADD COLUMN dedupe_key varchar(300) null AFTER rule_code'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE warnings SET dedupe_key = CONCAT('LEGACY:', id) WHERE dedupe_key IS NULL;

SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_schema = DATABASE() AND table_name = 'warnings' AND column_name = 'dedupe_key' AND is_nullable = 'YES'),
    'ALTER TABLE warnings
        MODIFY COLUMN rule_code varchar(40) not null,
        MODIFY COLUMN dedupe_key varchar(300) not null',
    'DO 0'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF(
    EXISTS (SELECT 1 FROM information_schema.statistics
            WHERE table_schema = DATABASE() AND table_name = 'warnings' AND index_name = 'uq_warnings_unread'),
    'DO 0',
    'CREATE UNIQUE INDEX uq_warnings_unread ON warnings (user_id, (case when read_at is null then dedupe_key end))'
);
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET SESSION sql_safe_updates = @old_sql_safe_updates;

-- Verification: every row must show OK.
SELECT expected.item, IF(COUNT(found.item) > 0, 'OK', 'MISSING') AS result
FROM (
    SELECT 'health_conditions.severity' AS item
    UNION ALL SELECT 'health_conditions.diagnosed_by_professional'
    UNION ALL SELECT 'health_conditions.under_treatment'
    UNION ALL SELECT 'health_conditions.notes'
    UNION ALL SELECT 'health_conditions.created_at'
    UNION ALL SELECT 'health_conditions.updated_at'
    UNION ALL SELECT 'health_setups.no_conditions_declared'
    UNION ALL SELECT 'measurements.measured_at (date)'
    UNION ALL SELECT 'measurements.created_at'
    UNION ALL SELECT 'measurements.idx_measurements_user_date'
    UNION ALL SELECT 'goals.updated_at'
    UNION ALL SELECT 'goals.uq_goals_one_active_per_user'
    UNION ALL SELECT 'warnings.rule_code'
    UNION ALL SELECT 'warnings.dedupe_key'
    UNION ALL SELECT 'warnings.uq_warnings_unread'
) AS expected
LEFT JOIN (
    SELECT CONCAT(
        CONVERT(table_name USING utf8mb4), '.', CONVERT(column_name USING utf8mb4),
        IF(column_name = 'measured_at', CONCAT(' (', CONVERT(data_type USING utf8mb4), ')'), '')
    ) AS item
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
    UNION ALL
    SELECT CONCAT(CONVERT(table_name USING utf8mb4), '.', CONVERT(index_name USING utf8mb4))
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
) AS found ON found.item = expected.item
GROUP BY expected.item
ORDER BY expected.item;
