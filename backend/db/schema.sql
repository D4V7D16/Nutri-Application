-- Nutri App database schema (MySQL 8). Tables are ordered so every foreign key points to an existing table.

CREATE DATABASE IF NOT EXISTS nutri_app;
USE nutri_app;

CREATE TABLE users (
    id int auto_increment primary key,
    name varchar(250) not null,
    email varchar(250) not null unique,
    password_hash varchar(255) not null,
    terms_accepted_at timestamp not null,
    terms_version varchar(20) not null,
    created_at timestamp not null default current_timestamp,
    updated_at timestamp not null default current_timestamp on update current_timestamp,
    is_active boolean not null default true,
    password_changed_at timestamp null
);

CREATE TABLE password_reset_tokens (
    id int auto_increment primary key,
    user_id int not null,
    token_hash char(64) not null unique,
    expires_at timestamp not null,
    used_at timestamp null,
    created_at timestamp not null default current_timestamp,
    index idx_password_reset_tokens_user (user_id),
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE profiles (
    user_id int primary key,
    birth_date date not null,
    sex enum('female', 'male') not null,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE health_conditions (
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

CREATE TABLE health_setups (
    user_id int primary key,
    no_conditions_declared boolean not null default false,
    updated_at timestamp not null default current_timestamp on update current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE measurements (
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

CREATE TABLE goals (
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

CREATE TABLE pantry_items (
    id int auto_increment primary key,
    user_id int not null,
    name varchar(100) not null,
    quantity decimal(8,2) not null,
    unit enum('g', 'kg', 'ml', 'l', 'unit') not null,
    category enum('fruits', 'vegetables', 'proteins', 'grains', 'dairy', 'fats', 'other') not null default 'other',
    updated_at timestamp not null default current_timestamp on update current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE meal_plans (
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

CREATE TABLE meal_plan_items (
    id int auto_increment primary key,
    meal_plan_id int not null,
    day_number tinyint not null,
    meal_type enum('breakfast', 'snack', 'lunch', 'dinner') not null,
    description text not null,
    estimated_kcal smallint not null,
    foreign key (meal_plan_id) references meal_plans(id) on delete cascade
);

CREATE TABLE routines (
    id int auto_increment primary key,
    user_id int not null,
    level enum('beginner', 'intermediate', 'advanced') not null,
    start_date date not null,
    end_date date not null,
    generation_mode enum('ai', 'fallback') not null default 'fallback',
    ai_model varchar(100) null,
    created_at timestamp not null default current_timestamp,
    foreign key (user_id) references users(id) on delete cascade
);

CREATE TABLE routine_exercises (
    id int auto_increment primary key,
    routine_id int not null,
    day_number tinyint not null,
    name varchar(100) not null,
    sets tinyint,
    reps tinyint,
    duration_seconds smallint,
    foreign key (routine_id) references routines(id) on delete cascade
);

CREATE TABLE warnings (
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
