import { Request, Response } from 'express';
import { toggleLike, toggleBookmark } from '../services/interaction.service';

export async function like(req: Request, res: Response): Promise<void> {
  try {
    const result = await toggleLike(Number(req.params.id), req.user!.id);
    res.json(result);
  } catch {
    res.status(500).json({ error: 'Erro ao processar curtida' });
  }
}

export async function bookmark(req: Request, res: Response): Promise<void> {
  try {
    const result = await toggleBookmark(Number(req.params.id), req.user!.id);
    res.json(result);
  } catch {
    res.status(500).json({ error: 'Erro ao processar bookmark' });
  }
}
