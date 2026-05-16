/*
  Warnings:

  - You are about to drop the `articletag` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `tag` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `articletag` DROP FOREIGN KEY `ArticleTag_articleId_fkey`;

-- DropForeignKey
ALTER TABLE `articletag` DROP FOREIGN KEY `ArticleTag_tagId_fkey`;

-- AlterTable
ALTER TABLE `article` ADD COLUMN `tags` VARCHAR(191) NULL;

-- DropTable
DROP TABLE `articletag`;

-- DropTable
DROP TABLE `tag`;
