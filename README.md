# Blog Full-Stack Application

A beginner-friendly full-stack blog application with a Spring Boot REST API, MySQL database and React frontend styled with Bootstrap 4.

## Project structure

```text
blog-fullstack-application/
  backend/       Spring Boot 4.2.0 / Java 21 / MySQL / Flyway API
  frontend/      React 19.3.1 / Vite 8.4.2 / Bootstrap 4.6.2 UI
  docs/          Word and Markdown reference tutorials
```

## Requirements

- JDK 21
- Maven 3.9+
- Node.js 20.19+ or 22.12+
- npm
- Docker Desktop / Docker Engine for the included MySQL service, or a local MySQL 8.x instance

## Start the application

### 1. Start the database and backend

Open Terminal 1:

```bash
cd backend
cp .env.example .env
docker compose up -d
mvn clean test
mvn spring-boot:run
```

The backend listens on `http://localhost:8080`.

Verify:

- Health: `http://localhost:8080/actuator/health`
- Swagger: `http://localhost:8080/swagger-ui.html`
- API: `http://localhost:8080/api/v1/posts?page=0&size=10`

### 2. Start the React frontend

Open Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The Vite server forwards `/api` and `/actuator` requests to `http://localhost:8080` during local development. Keep the backend terminal running.

## API operations used by the UI

| Method | Path | Use |
|---|---|---|
| GET | `/actuator/health` | Backend health indicator |
| GET | `/api/v1/posts?page=0&size=6` | Load paginated posts |
| GET | `/api/v1/posts/{id}` | View one post's full details |
| POST | `/api/v1/posts` | Create a post |
| PUT | `/api/v1/posts/{id}` | Update a post |
| DELETE | `/api/v1/posts/{id}` | Delete a post |

Search in the UI filters the current page only. Server-wide search is not part of the existing backend API.

## Documentation

- `backend/README.md` – database, API and backend setup.
- `frontend/README.md` – frontend install, configuration and build.
- `docs/Blog-Spring-Boot-Step-by-Step-Tutorial.docx` – Spring Boot and API learning tutorial.
- `docs/Blog-React-Frontend-Reference-Guide.docx` – frontend reference guide.
- `docs/FRONTEND-REFERENCE.md` – API contract and frontend architecture.
- `docs/STEP-BY-STEP-REACT-GUIDE.md` – React walkthrough and learning exercises.

## Build the frontend for production

```bash
cd frontend
npm run build
```

The static site is generated in `frontend/dist`. Configure the production web server to forward `/api` and `/actuator` to the Spring Boot API, or set `VITE_API_BASE_URL` before building.

## Version note

Bootstrap 4.6.2 is used because Bootstrap 4 was explicitly requested. Bootstrap 4 has reached end of life; use a maintained Bootstrap release for a new production application unless Bootstrap 4 compatibility is required.
