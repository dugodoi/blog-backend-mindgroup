# Blog MindGroup — Backend

API REST para uma plataforma de blog com autenticação JWT, CRUD de artigos, comentários, curtidas e bookmarks.

---

## Stack

| Tecnologia | Versão | Função |
|---|---|---|
| Node.js | 22+ | Runtime JavaScript |
| Express | 5 | Framework HTTP |
| TypeScript | 6 | Tipagem estática |
| Prisma | 6 | ORM — acesso ao banco de dados |
| MySQL | 8 | Banco de dados relacional (via XAMPP) |
| bcryptjs | 3 | Hash de senhas |
| jsonwebtoken | 9 | Autenticação via JWT |
| multer | 2 | Upload de imagens |
| zod | 4 | Validação de dados |
| morgan | 1 | Log de requisições |
| dotenv | 17 | Variáveis de ambiente |

---

## Pré-requisitos

- **Node.js 22+** — [nodejs.org](https://nodejs.org)
- **XAMPP** com MySQL rodando na porta `3306`
- Banco `blog_mindgroup` criado no phpMyAdmin

---

## Como rodar

```bash
# 1. Clonar o repositório
git clone https://github.com/dugodoi/blog-backend-mindgroup.git
cd blog-backend-mindgroup

# 2. Instalar dependências
npm install

# 3. Configurar variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais (veja a seção abaixo)

# 4. Criar as tabelas no banco
npx prisma migrate dev

# 5. Iniciar o servidor em modo desenvolvimento
npm run dev
```

O servidor estará disponível em: `http://localhost:3333`

---

## Variáveis de ambiente (`.env`)

```env
PORT=3333
DATABASE_URL="mysql://root:@localhost:3306/blog_mindgroup"
JWT_SECRET="sua_chave_secreta_longa_e_aleatoria"
JWT_EXPIRES_IN="7d"
```

> ⚠️ O arquivo `.env` **nunca** deve ser commitado. Ele já está no `.gitignore`.

---

## Estrutura de pastas

```
src/
├── config/
│   └── prisma.ts          # Instância singleton do Prisma Client
├── controllers/           # Recebem a request e devolvem a response
│   ├── auth.controller.ts
│   ├── article.controller.ts
│   ├── comment.controller.ts
│   ├── interaction.controller.ts
│   └── user.controller.ts
├── middlewares/
│   └── auth.middleware.ts # Verifica o token JWT nas rotas protegidas
├── routes/                # Mapeiam URLs para controllers
│   ├── auth.routes.ts
│   ├── article.routes.ts
│   ├── comment.routes.ts
│   └── user.routes.ts
├── services/              # Lógica de negócio e acesso ao banco
│   ├── auth.service.ts
│   ├── article.service.ts
│   ├── comment.service.ts
│   ├── interaction.service.ts
│   └── user.service.ts
├── types/
│   └── express.d.ts       # Extensão do tipo Request para incluir req.user
├── utils/
│   └── upload.ts          # Configuração do multer (memoryStorage para BLOB)
└── server.ts              # Ponto de entrada: sobe o Express
```

---

## Endpoints da API

### Autenticação

| Método | Rota | Proteção | Descrição |
|---|---|---|---|
| POST | `/auth/register` | Pública | Cadastra novo usuário |
| POST | `/auth/login` | Pública | Autentica e retorna JWT |
| GET | `/auth/me` | JWT | Retorna dados do usuário atual |

**Corpo do register:**
```json
{ "name": "Eduardo", "email": "edu@email.com", "password": "123456" }
```

**Resposta do login/register:**
```json
{ "token": "eyJ...", "user": { "id": 1, "name": "Eduardo", "email": "edu@email.com" } }
```

---

### Artigos

| Método | Rota | Proteção | Descrição |
|---|---|---|---|
| GET | `/articles` | Pública | Lista artigos (search, category, page, limit) |
| GET | `/articles/featured` | Pública | 3 artigos mais visualizados |
| GET | `/articles/:id` | Pública | Detalhe do artigo (incrementa views) |
| GET | `/articles/:id/banner` | Pública | Imagem BLOB do banner |
| POST | `/articles` | JWT | Cria artigo (multipart/form-data) |
| PUT | `/articles/:id` | JWT (autor) | Atualiza artigo |
| DELETE | `/articles/:id` | JWT (autor) | Remove artigo |

**Query params do GET `/articles`:**
- `search` — busca por título ou resumo
- `category` — filtra por categoria exata
- `page` — página (padrão: 1)
- `limit` — itens por página (padrão: 9)

**Campos do POST/PUT (multipart/form-data):**
- `title`, `summary`, `content`, `category`, `tags` (CSV: "js,ts,react")
- `banner` — arquivo de imagem (jpg/png/webp, máx 5MB)

---

### Comentários

| Método | Rota | Proteção | Descrição |
|---|---|---|---|
| GET | `/articles/:id/comments` | Pública | Lista comentários do artigo |
| POST | `/articles/:id/comments` | JWT | Cria comentário |
| DELETE | `/comments/:id` | JWT (autor) | Remove comentário |

---

### Interações

| Método | Rota | Proteção | Descrição |
|---|---|---|---|
| POST | `/articles/:id/like` | JWT | Toggle curtida (retorna `{ liked: bool }`) |
| POST | `/articles/:id/bookmark` | JWT | Toggle bookmark (retorna `{ bookmarked: bool }`) |

---

### Usuários

| Método | Rota | Proteção | Descrição |
|---|---|---|---|
| GET | `/users/me` | JWT | Perfil completo |
| PUT | `/users/me` | JWT | Atualiza nome, bio e avatar |
| GET | `/users/me/articles` | JWT | Artigos do usuário logado |
| GET | `/users/me/stats` | JWT | Estatísticas do dashboard |
| GET | `/users/me/recent-activity` | JWT | Comentários recebidos nos meus artigos |

**Resposta do `/users/me/stats`:**
```json
{
  "totalArticles": 5,
  "totalLikes": 23,
  "engagement": 31,
  "avgReadingTime": 4
}
```

---

## Banco de dados

### Diagrama de tabelas

```
User ────┬──── Article ──┬── Comment ──── User
         │               ├── Like ──────── User
         │               └── Bookmark ──── User
         ├──── Comment
         ├──── Like
         └──── Bookmark
```

### Como importar o dump

**Via phpMyAdmin:**
1. Abra `http://localhost/phpmyadmin`
2. Selecione o banco `blog_mindgroup`
3. Aba **Importar** → selecione o arquivo `dump.sql` → clique **Executar**

**Via linha de comando:**
```bash
mysql -u root blog_mindgroup < dump.sql
```

---

## Decisões técnicas

**Por que imagens como BLOB no MySQL?**
Requisito do case técnico. Em produção, o ideal seria armazenar em object storage (S3, Cloudflare R2) e salvar só a URL no banco.

**Por que tags como string CSV?**
Simplificação deliberada frente ao prazo. Uma relação N:N com tabela `ArticleTag` seria mais normalizada, mas implicaria mais joins e mais complexidade sem ganho prático para o escopo do projeto.

**Por que `memoryStorage` no multer?**
A imagem é recebida como `Buffer` em memória e salva diretamente no campo `LONGBLOB` do MySQL. Evita criar arquivos temporários em disco.

**Por que Express v5?**
Suporte nativo a `async/await` nos handlers sem precisar de wrapper — erros em funções async são propagados automaticamente para o error handler.

---

## Scripts disponíveis

```bash
npm run dev          # Servidor com hot-reload (tsx watch)
npm run build        # Compila TypeScript para /dist
npm start            # Roda a versão compilada
npm run prisma:migrate  # Cria e aplica migration
npm run prisma:studio   # Interface visual do banco (Prisma Studio)
```
