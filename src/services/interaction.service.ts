import prisma from '../config/prisma';

export async function toggleLike(articleId: number, userId: number) {
  const existing = await prisma.like.findUnique({
    where: { articleId_userId: { articleId, userId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
    return { liked: false };
  }

  await prisma.like.create({ data: { articleId, userId } });
  return { liked: true };
}

export async function toggleBookmark(articleId: number, userId: number) {
  const existing = await prisma.bookmark.findUnique({
    where: { articleId_userId: { articleId, userId } },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return { bookmarked: false };
  }

  await prisma.bookmark.create({ data: { articleId, userId } });
  return { bookmarked: true };
}

export async function getUserLikedArticles(userId: number) {
  const likes = await prisma.like.findMany({
    where: { userId },
    select: { articleId: true },
  });
  return likes.map((l) => l.articleId);
}

export async function getUserBookmarkedArticles(userId: number) {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId },
    select: { articleId: true },
  });
  return bookmarks.map((b) => b.articleId);
}
