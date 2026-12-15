
create extension if not exists "uuid-ossp";
create table if not exists profiles (id uuid primary key default uuid_generate_v4(), email text unique, name text, phone text, medium text default 'Telugu', role text default 'student', created_at timestamp default now());
create table if not exists modules (id int primary key, title text, coordinator text, duration int, description text, color text, units_count int);
create table if not exists units (id uuid primary key default uuid_generate_v4(), module_id int references modules(id), unit_no text, title text, description text);
create table if not exists notes (id uuid primary key default uuid_generate_v4(), unit_id uuid references units(id), title text, content_telugu text, content_english text, pdf_url text, is_free boolean default true);
create table if not exists questions (id uuid primary key default uuid_generate_v4(), module_id int, unit_id uuid, question_en text, question_te text, option_a text, option_b text, option_c text, option_d text, correct_option char(1), explanation_en text, explanation_te text, difficulty text, marks int default 1);
create table if not exists tests (id uuid primary key default uuid_generate_v4(), module_id int, title text, type text, questions_count int, duration_min int, price int, is_free boolean, question_ids uuid[]);
create table if not exists attempts (id uuid primary key default uuid_generate_v4(), user_id uuid, test_id uuid references tests(id), score int, total int, percentage float, time_taken int, weak_units text[], answers jsonb, created_at timestamp default now());
create table if not exists payments (id uuid primary key default uuid_generate_v4(), user_id uuid, test_id uuid, amount int, razorpay_id text, upi_id text, status text, created_at timestamp default now());
create table if not exists flashcards (id uuid primary key default uuid_generate_v4(), module_id int, unit_id uuid, front_en text, front_te text, back_en text, back_te text, category text);
create table if not exists cheatsheets (id uuid primary key default uuid_generate_v4(), module_id int, unit_id uuid, title text, content text, is_free boolean default false);
insert into modules (id, title, coordinator, duration, description, color, units_count) values
(1,'Orientation Towards Technical Education','Dr. P.K. Tulsi',40,'Orientation','blue',6),
(2,'Professional Ethics & Sustainability','Dr. P.K. Tulsi',40,'Ethics','green',5),
(3,'Communication Skills','Dr. S.S. Pattnaik',40,'Communication','orange',5),
(4,'Instructional Planning','Dr. S.K. Patra',40,'Planning','purple',4),
(5,'Technology Enabled Learning','Dr. Anil Kumar',40,'ICT','red',5),
(6,'Student Assessment','Dr. R.K. Wats',40,'Assessment','indigo',5),
(7,'Creative Problem Solving & R&D','Dr. Sanjay',40,'Research','teal',11),
(8,'Institutional Management','Dr. R. S. Bawa',40,'Management','pink',16)
on conflict (id) do nothing;
