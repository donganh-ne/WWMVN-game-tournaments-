# Dong Anh Esports - Tournament Management Platform

## Tech Stack

- **Framework:** Next.js 15+ (App Router, Turbopack)
- **Language:** TypeScript
- **Database:** MongoDB + Mongoose
- **Auth:** NextAuth.js v4 (Credentials, JWT)
- **Styling:** Tailwind CSS v4
- **Design:** Based on Google Stitch project

## Getting Started

### Option 1: Docker (recommended)

Prerequisites: Docker + Docker Compose installed.

```bash
# Start everything (Next.js app + MongoDB)
docker compose up -d

# Seed root user (run once)
curl -X POST http://localhost:3000/api/seed

# View logs
docker compose logs -f app

# Stop
docker compose down

# Stop and remove data
docker compose down -v
```

Environment variables can be customized via a `.env` file in the project root:

```
NEXTAUTH_SECRET=your-production-secret
ROOT_USERNAME=root
ROOT_PASSWORD=root123456
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password-or-app-password
SMTP_FROM=your-email@example.com
GVG_REGISTER_TO_EMAIL=wwmvnrishingwind@gmail.com
```

Ghi chú: Email nhận đăng ký GVG có thể chỉnh trực tiếp trong trang Admin, mục Cài đặt email đăng ký GVG.
SMTP cũng có thể cấu hình trực tiếp trong trang Admin, mục Cấu hình SMTP.

### Option 2: Local Development

Prerequisites: Node.js 18+, MongoDB running locally.

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env.local`:
```
MONGODB_URI=mongodb://localhost:27017/donganh
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
ROOT_USERNAME=root
ROOT_PASSWORD=root123456
```

3. Start development server:
```bash
npm run dev
```

4. Seed root user (run once):
```bash
curl -X POST http://localhost:3000/api/seed
```

5. Login with root credentials and create admin/user accounts.

## Account Hierarchy

- **Root** - Created via seed. Can create Admin accounts.
- **Admin** - Can create User accounts, manage events, matches.
- **User** - Can edit their team info, upload VODs.

## Pages

| Route | Access | Description |
|---|---|---|
| `/` | Public | Team rankings overview |
| `/dang-ky` | Public | GVG guild registration form |
| `/events` | Public | Event list |
| `/events/[id]` | Public | Event detail (overview, rankings, matches) |
| `/vod` | Public | VOD gallery |
| `/login` | Public | Login page |
| `/my-team` | User | Edit team info |
| `/admin` | Admin/Root | Dashboard |
| `/admin/users` | Admin/Root | User management |
| `/admin/events/create` | Admin/Root | Create event |
| `/admin/events/[id]/manage` | Admin/Root | Manage event, teams, matches |

## API Endpoints

| Endpoint | Methods | Auth |
|---|---|---|
| `/api/seed` | POST | None (one-time) |
| `/api/auth/[...nextauth]` | GET/POST | NextAuth |
| `/api/users` | GET/POST | Root/Admin |
| `/api/users/[id]` | PATCH/DELETE | Root/Admin |
| `/api/teams` | GET | Public |
| `/api/teams/me` | GET/PATCH | Authenticated |
| `/api/events` | GET/POST | Public/Admin |
| `/api/events/[id]` | GET/PATCH/DELETE | Public/Admin |
| `/api/events/[id]/teams` | POST/DELETE | Admin |
| `/api/events/[id]/matches` | GET/POST | Public/Admin |
| `/api/events/[id]/matches/[matchId]` | PATCH/DELETE | Admin |
| `/api/vods` | GET/POST | Public/Authenticated |
| `/api/vods/[id]` | PATCH/DELETE | Owner/Admin |
| `/api/upload` | POST | Authenticated |
| `/api/admin/settings/gvg-register-email` | GET/PATCH | Admin/Root |
| `/api/admin/settings/smtp` | GET/PATCH | Admin/Root |
