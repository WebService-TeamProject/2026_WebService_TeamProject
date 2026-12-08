CREATE TABLE IF NOT EXISTS maeum_attachments (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(36) NOT NULL UNIQUE,
    content_type VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL,

    CONSTRAINT fk_attachments_post
    FOREIGN KEY (post_id) REFERENCES maeum_posts(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;