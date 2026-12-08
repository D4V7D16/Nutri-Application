-- Migration 002: HU-13 and HU-14 (exercise routine). Requires MySQL 8; safe to run more than once.

SET NAMES utf8mb4;
USE nutri_app;

-- Same structure as schema.sql, for databases created without the routine tables.
CREATE TABLE IF NOT EXISTS routines (
    id int auto_increment primary key,
    user_id int not null,
    level enum('beginner', 'intermediate', 'advanced') not null,
    start_date date not null,
    end_date date not null,
    created_at timestamp not null default current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE IF NOT EXISTS routine_exercises (
    id int auto_increment primary key,
    routine_id int not null,
    day_number tinyint not null,
    name varchar(100) not null,
    sets tinyint,
    reps tinyint,
    duration_seconds smallint,
    foreign key (routine_id) references routines(id) on delete cascade
);

-- Verification: every row must show OK.
SELECT expected.item, IF(COUNT(found.item) > 0, 'OK', 'MISSING') AS result
FROM (
    SELECT 'routines.level' AS item
    UNION ALL SELECT 'routines.start_date'
    UNION ALL SELECT 'routines.end_date'
    UNION ALL SELECT 'routine_exercises.day_number'
    UNION ALL SELECT 'routine_exercises.sets'
    UNION ALL SELECT 'routine_exercises.reps'
    UNION ALL SELECT 'routine_exercises.duration_seconds'
) AS expected
LEFT JOIN (
    SELECT CONCAT(CONVERT(table_name USING utf8mb4), '.', CONVERT(column_name USING utf8mb4)) AS item
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
) AS found ON found.item = expected.item
GROUP BY expected.item
ORDER BY expected.item;
