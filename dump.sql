-- ============================================================
--  Blog MindGroup — Dump do banco de dados
--  Banco: blog_mindgroup
--  Gerado em: 2025
--  Como importar:
--    phpMyAdmin: Aba "Importar" > selecionar este arquivo > Executar
--    Linha de comando: mysql -u root blog_mindgroup < dump.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS `blog_mindgroup`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `blog_mindgroup`;

-- ------------------------------------------------------------
--  Tabela: User
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `User` (
  `id`        INTEGER       NOT NULL AUTO_INCREMENT,
  `name`      VARCHAR(191)  NOT NULL,
  `email`     VARCHAR(191)  NOT NULL,
  `password`  VARCHAR(191)  NOT NULL,
  `bio`       VARCHAR(500)  NULL,
  `avatar`    VARCHAR(191)  NULL,
  `isAdmin`   BOOLEAN       NOT NULL DEFAULT false,
  `createdAt` DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3)   NOT NULL,

  UNIQUE INDEX `User_email_key` (`email`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
--  Tabela: Article
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Article` (
  `id`          INTEGER       NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(191)  NOT NULL,
  `summary`     VARCHAR(120)  NOT NULL,
  `content`     TEXT          NOT NULL,
  `bannerImage` LONGBLOB      NULL,
  `category`    VARCHAR(191)  NOT NULL,
  `tags`        VARCHAR(191)  NULL,
  `views`       INTEGER       NOT NULL DEFAULT 0,
  `createdAt`   DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt`   DATETIME(3)   NOT NULL,
  `authorId`    INTEGER       NOT NULL,

  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
--  Tabela: Comment
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Comment` (
  `id`        INTEGER       NOT NULL AUTO_INCREMENT,
  `content`   VARCHAR(191)  NOT NULL,
  `createdAt` DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3)   NOT NULL,
  `articleId` INTEGER       NOT NULL,
  `authorId`  INTEGER       NOT NULL,

  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
--  Tabela: Like
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Like` (
  `id`        INTEGER NOT NULL AUTO_INCREMENT,
  `articleId` INTEGER NOT NULL,
  `userId`    INTEGER NOT NULL,

  UNIQUE INDEX `Like_articleId_userId_key` (`articleId`, `userId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
--  Tabela: Bookmark
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Bookmark` (
  `id`        INTEGER NOT NULL AUTO_INCREMENT,
  `articleId` INTEGER NOT NULL,
  `userId`    INTEGER NOT NULL,

  UNIQUE INDEX `Bookmark_articleId_userId_key` (`articleId`, `userId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
--  Chaves estrangeiras (Foreign Keys)
-- ------------------------------------------------------------
ALTER TABLE `Article`
  ADD CONSTRAINT `Article_authorId_fkey`
  FOREIGN KEY (`authorId`) REFERENCES `User`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Comment`
  ADD CONSTRAINT `Comment_articleId_fkey`
  FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Comment`
  ADD CONSTRAINT `Comment_authorId_fkey`
  FOREIGN KEY (`authorId`) REFERENCES `User`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Like`
  ADD CONSTRAINT `Like_articleId_fkey`
  FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Like`
  ADD CONSTRAINT `Like_userId_fkey`
  FOREIGN KEY (`userId`) REFERENCES `User`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Bookmark`
  ADD CONSTRAINT `Bookmark_articleId_fkey`
  FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Bookmark`
  ADD CONSTRAINT `Bookmark_userId_fkey`
  FOREIGN KEY (`userId`) REFERENCES `User`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;
