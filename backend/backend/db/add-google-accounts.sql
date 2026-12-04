ALTER TABLE maeum_users
    ADD COLUMN IF NOT EXISTS google_subject VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL,
    ADD UNIQUE INDEX IF NOT EXISTS uk_maeum_users_google_subject (google_subject),
    MODIFY COLUMN password_hash VARCHAR(255) NULL;
