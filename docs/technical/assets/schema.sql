CREATE TABLE `user` (
  `id` int(11) PRIMARY KEY AUTO_INCREMENT,
  `email` varchar(255) UNIQUE NOT NULL,
  `password` varchar(255) NOT NULL,
  `username` varchar(255) UNIQUE NOT NULL,
  `avatar` varchar(255),
  `expertise` varchar(255),
  `experience` int(11),
  `birthdate` date
);

CREATE TABLE `question` (
  `id` int(11) PRIMARY KEY AUTO_INCREMENT,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL COMMENT 'create time',
  `author` int(11) NOT NULL COMMENT 'Links to user ID',
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `last_edited_at` timestamp ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE `answer` (
  `id` int(11) PRIMARY KEY AUTO_INCREMENT,
  `created_at` timestamp default CURRENT_TIMESTAMP NOT NULL COMMENT 'create time',
  `author` int(11) NOT NULL COMMENT 'Links to user ID',
  `question` int(11) NOT NULL COMMENT 'Links to question ID',
  `message` text NOT NULL,
  `last_edited_at` timestamp ON UPDATE CURRENT_TIMESTAMP
);

--- Cascade delete is manually added as dbml2sql does not support it
ALTER TABLE `question` ADD FOREIGN KEY (`author`) REFERENCES `user` (`id`) ON CASCADE DELETE;

ALTER TABLE `answer` ADD FOREIGN KEY (`author`) REFERENCES `user` (`id`) ON CASCADE DELETE;

ALTER TABLE `answer` ADD FOREIGN KEY (`question`) REFERENCES `question` (`id`) ON CASCADE DELETE;

--- Indexes are required for MATCH() queries
CREATE FULLTEXT INDEX `question_title_message` ON `question` (`title`, `message`);
