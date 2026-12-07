# Bramsy — Cross-Marketing Partnerships

Bramsy is a cross-marketing partnership platform for brands and creators. Discover partnership campaign types, get tailored activation guidelines, manage incoming requests, and track results with tracking links and QR codes.

## Features

- **Campaign playbooks** — guidance per campaign type: target audiences, activation channels, creative requirements and success criteria
- **Partnership toolkits** — tracked links, QR codes and campaign asset guidance
- **Incoming requests** — review and manage partnership requests
- **Analytics dashboard** — see how campaigns perform at a glance
- **Accounts & profiles** — JWT authentication, password changes and avatar uploads
- **PDF export** — export campaign guidelines and reports

## Tech Stack

| Layer | Stack |
| --- | --- |
| Frontend | React 19, TypeScript, TanStack Router, Tailwind CSS v4, Vite |
| Backend | Express 5, PostgreSQL (`pg`), Zod validation, JWT + bcrypt |
| Database | PostgreSQL with row-level security (`sql/`) |

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

   Fill in your PostgreSQL credentials and set a strong `JWT_SECRET`.

3. Apply the database schema:

   ```bash
   psql -d bramsy -f sql/001_auth_rls.sql
   psql -d bramsy -f sql/002_user_avatar.sql
   ```

4. Start the web app and API together:

   ```bash
   npm run dev
   ```

   The Vite dev server and the Express API start in parallel. The API port is controlled by `PORT` in your `.env` (defaults to `3000`).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run frontend + API concurrently |
| `npm run dev:web` | Frontend only (Vite) |
| `npm run dev:api` | API only (tsx watch) |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Lint with Oxlint |

## Project Structure

```text
src/        React app (routes, components, content)
server/     Express API (auth, database, validation)
sql/        PostgreSQL schema & RLS policies
public/     Static assets
```
