# AGENTS.md

## Cursor Cloud specific instructions

### Services Overview

| Service | Port | How to start |
|---------|------|-------------|
| MySQL 8.0 | 3306 | `cd backend && docker compose up -d mysql` |
| Redis 7 | 6379 | `cd backend && docker compose up -d redis` |
| Spring Boot Backend | 8080 | `cd backend && mvn spring-boot:run -Dspring-boot.run.profiles=dev` |
| Vite Dev Server (Web) | 5173 | `cd frontend/web && pnpm dev` |
| API Docs (Knife4j) | 8080 | Auto-available at `http://localhost:8080/api/v1/doc.html` |

### Environment Prerequisites

- **Java 17** is required (not 21). Set `JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64` before running Maven commands.
- **Node.js 22** + **pnpm 9+** for frontend/web.
- **Docker** is needed for MySQL and Redis. After Docker install in nested container environments, configure `fuse-overlayfs` storage driver and `iptables-legacy`.

### Important Gotchas

1. **Private npm registry**: The frontend/web uses private packages from `npm.suixingpay.com` (`@rc-lib/*`, `@ts-max/*`). Without registry credentials, you must use local stub packages (see `.local-packages/` directory). The `pnpm` overrides in `package.json` point to these stubs.

2. **Docker socket permissions**: After starting `dockerd`, run `sudo chmod 666 /var/run/docker.sock` if you get permission errors.

3. **MySQL init scripts**: The init SQL scripts in `backend/docker/mysql/init/` only auto-run on first container creation. If the DB is empty after `docker compose up`, manually execute: `docker exec enterprise-mysql bash -c 'mysql -uroot -proot enterprise_dev < /docker-entrypoint-initdb.d/init.sql'` then run each `V*.sql` and `patch-*.sql` file.

4. **Backend context path**: All API endpoints are under `/api/v1/`. The Vite proxy in `frontend/web/setup-proxy.ts` forwards `/api/v1/` requests to `http://localhost:8080`.

5. **Default credentials**: 
   - MySQL: `root` / `root`, database: `enterprise_dev`
   - App login: `admin` / `123456`

### Running Tests

- **Backend**: `cd backend && mvn test` (86 tests, all pass)
- **Frontend lint**: `cd frontend/web && pnpm lint` (ESLint 9, has pre-existing warnings)
- **Frontend format check**: `cd frontend/web && pnpm format:check`

### Commands Reference

See `CLAUDE.md` at repo root for the full command reference (backend, frontend/web, frontend/app).
