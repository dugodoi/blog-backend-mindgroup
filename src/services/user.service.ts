import prisma from '../config/prisma';

export async function getUserProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      avatar: true,
      isAdmin: true,
      createdAt: true,
    },
  });
  if (!user) throw new Error('Usuário não encontrado');
  return user;
}

export async function updateUserProfile(
  userId: number,
  data: { name?: string; bio?: string; avatar?: string }
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.bio !== undefined && { bio: data.bio }),
      ...(data.avatar !== undefined && { avatar: data.avatar }),
    },
    select: { id: true, name: true, email: true, bio: true, avatar: true },
  });
}

export async function getUserArticles(userId: number) {
  return prisma.article.findMany({
    where: { authorId: userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      summary: true,
      category: true,
      tags: true,
      views: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { likes: true, comments: true } },
    },
  });
}

export async function getUserStats(userId: number) {
  const articles = await prisma.article.findMany({
    where: { authorId: userId },
    select: {
      content: true,
      _count: { select: { likes: true, comments: true } },
    },
  });

  const totalArticles = articles.length;
  const totalLikes = articles.reduce((sum, a) => sum + a._count.likes, 0);
  const totalComments = articles.reduce((sum, a) => sum + a._count.comments, 0);
  const engagement = totalLikes + totalComments;

  const avgReadingTime =
    totalArticles === 0
      ? 0
      : Math.round(
          articles.reduce((sum, a) => {
            const wordCount = a.content.trim().split(/\s+/).length;
            return sum + wordCount / 200;
          }, 0) / totalArticles
        );

  return { totalArticles, totalLikes, engagement, avgReadingTime };
}

export async function getRecentActivity(userId: number) {
  return prisma.comment.findMany({
    where: { article: { authorId: userId } },
    orderBy: { createdAt: 'desc' },
    take: 10,
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, name: true, avatar: true } },
      article: { select: { id: true, title: true } },
    },
  });
}
