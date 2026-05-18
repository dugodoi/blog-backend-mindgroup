import prisma from '../config/prisma';

type ArticleData = {
  title: string;
  summary: string;
  content: string;
  category: string;
  tags?: string;
  bannerImage?: Buffer;
};

const articlePublicSelect = {
  id: true,
  title: true,
  summary: true,
  category: true,
  tags: true,
  views: true,
  createdAt: true,
  updatedAt: true,
  author: { select: { id: true, name: true, avatar: true } },
  _count: { select: { likes: true, comments: true } },
};

export async function listArticles(params: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}) {
  const { search, category, page = 1, limit = 9 } = params;
  const skip = (page - 1) * limit;

  const where = {
    ...(search && {
      OR: [
        { title: { contains: search } },
        { summary: { contains: search } },
      ],
    }),
    ...(category && { category }),
  };

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: articlePublicSelect,
    }),
    prisma.article.count({ where }),
  ]);

  return {
    articles,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getFeaturedArticles() {
  return prisma.article.findMany({
    take: 3,
    orderBy: { views: 'desc' },
    select: articlePublicSelect,
  });
}

export async function getArticleById(id: number) {
  const article = await prisma.article.findUnique({
    where: { id },
    select: {
      ...articlePublicSelect,
      content: true,
      author: { select: { id: true, name: true, avatar: true, bio: true } },
    },
  });

  if (!article) throw new Error('Artigo não encontrado');

  await prisma.article.update({
    where: { id },
    data: { views: { increment: 1 } },
  });

  return article;
}

export async function getArticleBanner(id: number) {
  const article = await prisma.article.findUnique({
    where: { id },
    select: { bannerImage: true },
  });
  if (!article) throw new Error('Artigo não encontrado');
  return article.bannerImage;
}

export async function createArticle(data: ArticleData, authorId: number) {
  return prisma.article.create({
    data: {
      title: data.title,
      summary: data.summary,
      content: data.content,
      category: data.category,
      tags: data.tags,
      bannerImage: data.bannerImage as any,
      authorId,
    },
    select: { id: true, title: true, summary: true, category: true, tags: true, createdAt: true },
  });
}

export async function updateArticle(id: number, data: Partial<ArticleData>, userId: number) {
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) throw new Error('Artigo não encontrado');
  if (article.authorId !== userId) throw new Error('Sem permissão para editar este artigo');

  return prisma.article.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.summary !== undefined && { summary: data.summary }),
      ...(data.content !== undefined && { content: data.content }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.tags !== undefined && { tags: data.tags }),
      ...(data.bannerImage !== undefined && { bannerImage: data.bannerImage as any }),
    },
    select: { id: true, title: true, summary: true, category: true, tags: true, updatedAt: true },
  });
}

export async function deleteArticle(id: number, userId: number) {
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) throw new Error('Artigo não encontrado');
  if (article.authorId !== userId) throw new Error('Sem permissão para excluir este artigo');

  await prisma.article.delete({ where: { id } });
}
