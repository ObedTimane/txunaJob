# Txuna Job

Plataforma fullstack para técnicos, com:
- Cadastro/login com JWT.
- Perfil de técnico (categoria, descrição, disponibilidade, foto).
- CRUD de experiências, educação, idiomas e contatos.
- Busca de técnicos por categoria e pesquisa.
- Solicitação de serviço com notificações.
- Painel admin para aprovação de categorias.

## Estrutura do projeto

- `server.ts`: servidor Express + middleware Vite + APIs REST.
- `server/db.ts`: banco SQLite com inicialização de tabelas e seed de categorias.
- `src/`: frontend React + routes, contexto de autenticação, páginas.
- `src/context/AuthContext.tsx`: guarda token e user em localStorage.
- `src/pages`: Home, Login, Register, Profile, TechnicianDetail, Admin.
- `src/components`: Navbar, TechnicianCard.

## Requisitos

- Node.js 18+ (recomendado)
- NPM

## Como executar localmente

1. Clone ou abra esta pasta.
2. Instale dependências:
   ```bash
   npm install
   ```
3. Inicie o projeto:
   ```bash
   npm run dev
   ```
4. Acesse no navegador:
   - Frontend: `http://localhost:3000`

## Uso básico

1. Cadastre um técnico em `/register`.
2. Faça login em `/login`.
3. Acesse `/profile` para completar perfil e dados.
4. Use home (`/`) para buscar técnicos e ver perfil.
5. Para admin: altere `users.role` para `admin` no banco (SQLite) e acesse `/admin`.

## Endpoints principais

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/categories`
- `GET /api/technicians`
- `GET /api/technicians/:id`
- `POST /api/technicians/profile`
- `GET /api/technicians/me/notifications`
- `GET /api/admin/categories/pending`
- `POST /api/admin/categories/:id/approve`

## Observações

- O banco SQLite (`database.sqlite`) é criado automaticamente.
- Imagens de perfil/uploads ficam em `public/uploads`.
- Se houver erro CSS: mantenha `@import url(...)` antes de `@import "tailwindcss"` em `src/index.css`.

---

Se quiser eu posso adicionar uma seção de deploy (azd/Heroku) e variáveis de ambiente detalhadas. 