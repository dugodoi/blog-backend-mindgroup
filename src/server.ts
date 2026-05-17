import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes';
import articleRoutes from './routes/article.routes';
import commentRoutes from './routes/comment.routes';
import userRoutes from './routes/user.routes';

const app= express();
const PORT= process.env.PORT || 3333;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ message: 'API do Blog Mind Group funcionando!' });
});

app.use('/auth', authRoutes);
app.use('/articles', articleRoutes);
app.use('/comments', commentRoutes);
app.use('/users', userRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
