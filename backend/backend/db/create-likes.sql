CREATE TABLE IF NOT EXISTS maeum_likes (
                                           id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                                           post_id BIGINT NOT NULL,
                                           user_id BIGINT NOT NULL,
                                           created_at DATETIME(6) NOT NULL,

    CONSTRAINT uk_likes_post_user
    UNIQUE (post_id, user_id),

    CONSTRAINT fk_likes_post
    FOREIGN KEY (post_id) REFERENCES maeum_posts(id),

    CONSTRAINT fk_likes_user
    FOREIGN KEY (user_id) REFERENCES maeum_users(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;