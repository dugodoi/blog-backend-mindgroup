import { Request, Response } from 'express';
import { z } from 'zod';
import {
  listArticles,
  getFeaturedArticles,
  getArticleById,
  getArticleBanner,
  createArticle,
  updateArticle,
  deleteArticle,
} from '../services/article.service';

const articleSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  summary: z.string().max(120, 'Resumo deve ter no máximo 120 caracteres'),
  content: z.string().min(1, 'Conteúdo é obrigatório'),
  category: z.string().min(1, 'Categoria é obrigatória'),
  tags: z.string().optional(),
});

function detectMimeType(buffer: Buffer): string {
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return 'image/png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return 'image/jpeg';
  if (buffer[0] === 0x52 && buffer[1] === 0x49) return 'image/webp';
  return 'image/jpeg';
}

export async function list(req: Request, res: Response): Promise<void> {
  try {
    const { search, category, page, limit } = req.query;
    const result = await listArticles({
      search: search as string | undefined,
      category: category as string | undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    res.json(result);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar artigos' });
  }
}

export async function featured(_req: Request, res: Response): Promise<void> {
  try {
    const articles = await getFeaturedArticles();
    res.json(articles);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar artigos em destaque' });
  }
}

export async function getById(req: Request, res: Response): Promise<void> {
  try {
    const article = await getArticleById(Number(req.params.id));
    res.json(article);
  } catch (error) {
    if (error instanceof Error && error.message === 'Artigo não encontrado') {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Erro ao buscar artigo' });
  }
}

export async function getBanner(req: Request, res: Response): Promise<void> {
  try {
    const banner = await getArticleBanner(Number(req.params.id));
    if (!banner) {
      res.status(404).json({ error: 'Banner não encontrado' });
      return;
    }
    const contentType = detectMimeType(banner as Buffer);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(banner);
  } catch {
    res.status(500).json({ error: 'Erro ao buscar banner' });
  }
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    const data = articleSchema.parse(req.body);
    const article = await createArticle(
      { ...data, bannerImage: req.file?.buffer },
      req.user!.id
    );
    res.status(201).json(article);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues[0].message });
      return;
    }
    res.status(500).json({ error: 'Erro ao criar artigo' });
  }
}

export async function update(req: Request, res: Response): Promise<void> {
  try {
    const data = articleSchema.partial().parse(req.body);
    const article = await updateArticle(
      Number(req.params.id),
      { ...data, bannerImage: req.file?.buffer },
      req.user!.id
    );
    res.json(article);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.issues[0].message });
      return;
    }
    if (error instanceof Error) {
      const status = error.message.includes('permissão') ? 403 : 404;
      res.status(status).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Erro ao atualizar artigo' });
  }
}

export async function remove(req: Request, res: Response): Promise<void> {
  try {
    await deleteArticle(Number(req.params.id), req.user!.id);
    res.status(204).send();
  } catch (error) {
    if (error instanceof Error) {
      const status = error.message.includes('permissão') ? 403 : 404;
      res.status(status).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'Erro ao excluir artigo' });
  }
}
