CREATE TABLE IF NOT EXISTS maeum_chat_rooms (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(100) NOT NULL,
    ended BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL,
    source_title VARCHAR(80),
    source_body TEXT,

    CONSTRAINT fk_chat_rooms_user
        FOREIGN KEY (user_id) REFERENCES maeum_users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS maeum_chat_messages (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    room_id BIGINT NOT NULL,
    role VARCHAR(10) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME(6) NOT NULL,

    CONSTRAINT fk_chat_messages_room
        FOREIGN KEY (room_id) REFERENCES maeum_chat_rooms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
