# Build Instructions

## Prerequisites
- **Node.js**: v20+ (LTS recommended)
- **npm**: v10+
- **PostgreSQL**: v15+ (or Railway-provisioned instance)
- **System Requirements**: macOS/Linux, 4GB RAM minimum

## Environment Variables

Copy `.env.example` to `.env` in the backend directory and configure:

```bash
cp .env.example backend/.env
```

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `PORT` | No | Backend server port (default: 3000) |
| `FRONTEND_URL` | No | Frontend URL for CORS (default: http://localhost:5173) |

## Build Steps

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Set Up Database

Ensure PostgreSQL is running and accessible. Create the database:

```bash
# If using local PostgreSQL:
createdb crowdfunding

# Set DATABASE_URL in backend/.env:
# DATABASE_URL=postgresql://user:password@localhost:5432/crowdfunding
```

### 4. Run Database Migrations

```bash
cd backend
npm run db:migrate
```

**Expected Output**: "Running migrations... Migrations complete."

### 5. Start Backend Server

```bash
cd backend
npm run dev
```

**Expected Output**:
- "Server running on http://localhost:3000"
- "[ExpirationJob] Started (runs every 60 seconds)"

### 6. Start Frontend Dev Server

In a separate terminal:

```bash
cd frontend
npm run dev
```

**Expected Output**: "Local: http://localhost:5173/"

### 7. Build Frontend for Production

```bash
cd frontend
npm run build
```

**Expected Output**: Build artifacts in `frontend/dist/`

### 8. Verify Build Success
- Backend starts without errors on PORT
- Frontend builds to `dist/` without TypeScript errors
- Database migration creates 3 tables (campaigns, contributions, reward_tiers) and 6 indexes
- Health check responds: `GET http://localhost:3000/health` returns `{"status":"ok"}`

## Troubleshooting

### Database Connection Error
- **Cause**: DATABASE_URL not set or PostgreSQL not running
- **Solution**: Verify DATABASE_URL in `.env`, ensure PostgreSQL is running

### Port Already in Use
- **Cause**: Another process on port 3000 or 5173
- **Solution**: Change PORT in `.env` or kill the existing process

### TypeScript Compilation Errors
- **Cause**: Dependency version mismatch
- **Solution**: Delete `node_modules` and `package-lock.json`, reinstall with `npm install`
