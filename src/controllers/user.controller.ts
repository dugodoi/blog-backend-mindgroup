import { Request, Response } from 'express';
import { z } from 'zod';
import {
  getUserProfile,
  updateUserProfile,
  getUserArticles,
  getUserStats,
  getRecentActivity,
} from '../services/user.service';

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Nome deve ter ao menos 2 caracteres').optional(),
  bio: z.string().max(500, 'Bio deve ter no máximo 500 caracteres').optional(),
  avatar: z.string().url('Avatar deve ser uma URL válida').optional().or(z.literal('')),
});

export async function getProfile(req: Request, res: Response): Promise<void> {
  try {
    const user = await getUserProfile(req.user!.id);
    res.json(user);
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Erro ao buscar perfil' });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    const data = updateProfileSchema.parse(req.body);
    const user = await updateUserProfile(req.user!.id, data);
    res.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues[0].message });
      return;
    }
    res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
}

export async function myArticles(req: Request, res: Response): Promise<void> {
  try {
    const articles = await getUserArticles(req.user!.id);
    res.json(articles);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar artigos' });
  }
}

export async function stats(req: Request, res: Response): Promise<void> {
  try {
    const data = await getUserStats(req.user!.id);
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
}

export async function recentActivity(req: Request, res: Response): Promise<void> {
  try {
    const activity = await getRecentActivity(req.user!.id);
    res.json(activity);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar atividade recente' });
  }
}
