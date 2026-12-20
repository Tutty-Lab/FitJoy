-- Sign in with Google: these accounts have a Google id and no password.
alter table users add column if not exists google_sub text;
create unique index if not exists users_google_sub_unique on users (google_sub);
alter table users alter column password_hash drop not null;
