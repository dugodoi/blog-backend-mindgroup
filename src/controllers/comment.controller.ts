import { Request, Response } from 'express';
import { z } from 'zod';
import { listComments, createComment, deleteComment } from '../services/comment.service';

const commentSchema = z.object({
  content: z.string().min(1, 'Comentário não pode ser vazio'),
});

export async function getComments(req: Request, res: Response): Promise<void> {
  try {
    const comments = await listComments(Number(req.params.id));
    res.json(comments);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar comentários' });
  }
}

export async function postComment(req: Request, res: Response): Promise<void> {
  try {
    const { content } = commentSchema.parse(req.body);
    const comment = await createComment(Number(req.params.id), req.user!.id, content);
    res.status(201).json(comment);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues[0].message });
      return;
    }
    if (error instanceof Error && error.message === 'Artigo não encontrado') {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Erro ao criar comentário' });
  }
}

export async function removeComment(req: Request, res: Response): Promise<void> {
  try {
    await deleteComment(Number(req.params.id), req.user!.id);
    res.status(204).send();
  } catch (error) {
    if (error instanceof Error) {
      const status = error.message.includes('permissão') ? 403 : 404;
      res.status(status).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Erro ao excluir comentário' });
  }
}
