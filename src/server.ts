import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

const app= express();
const PORT= process.env.PORT || 3333;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ message: 'API do Blog Mind Group funcionando!' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
