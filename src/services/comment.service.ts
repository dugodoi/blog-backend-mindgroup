import prisma from '../config/prisma';

export async function listComments(articleId: number) {
  return prisma.comment.findMany({
    where: { articleId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, name: true, avatar: true } },
    },
  });
}

export async function createComment(articleId: number, authorId: number, content: string) {
  const article = await prisma.article.findUnique({ where: { id: articleId } });
  if (!article) throw new Error('Artigo não encontrado');

  return prisma.comment.create({
    data: { content, articleId, authorId },
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, name: true, avatar: true } },
    },
  });
}

export async function deleteComment(commentId: number, userId: number) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new Error('Comentário não encontrado');
  if (comment.authorId !== userId) throw new Error('Sem permissão para excluir este comentário');

  await prisma.comment.delete({ where: { id: commentId } });
}
