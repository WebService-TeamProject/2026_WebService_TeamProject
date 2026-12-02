CREATE TABLE IF NOT EXISTS maeum_comments(id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, post_id BIGINT NOT NULL,
user_id BIGINT NOT NULL, body VARCHAR(1000) NOT NULL, created_at DATATIME(6) NOT NULL,
    CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES maeum_posts(id),
    CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES maeum_users(id))
    ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;