# Blog Studio – React Frontend

A simple responsive React frontend for the companion **Blog REST API**. The UI uses **Bootstrap 4.6.2** and calls the existing Spring Boot endpoints without changing their request or response contract.

## What is included

- Dashboard with total-post count and current-page published/draft counts.
- Paginated post cards, single-post details, plus search within the currently loaded page.
- Create, edit and delete blog posts.
- Backend health indicator using `/actuator/health`.
- Field validation and readable API error messages.
- Vite proxy for `/api` and `/actuator`, so local development does not require a CORS change.
- A separate API helper module so HTTP code is not mixed into UI components.

## Stack

- React 19.3.1
- Vite 8.4.2
- Bootstrap 4.6.2
- Fetch API (no Axios dependency)

Use Node.js **20.19+** or **22.12+** with Vite 8. <https://vite.dev/guide/>

## 1. Start the backend first

In the Spring Boot backend folder:

```bash
# Start MySQL if using the provided Docker Compose file
cp .env.example .env
docker compose up -d

# Run the API
mvn spring-boot:run
```

The API should be available at `http://localhost:8080`.

Check these endpoints:

- `http://localhost:8080/actuator/health`
- `http://localhost:8080/api/v1/posts?page=0&size=6`
- `http://localhost:8080/swagger-ui.html`

## 2. Start the React frontend

Open a second terminal in this frontend folder:

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

The Vite development server forwards `/api/*` and `/actuator/*` requests to `http://localhost:8080`. Keep the backend running while using the UI.

## 3. Configure another backend URL (optional)

By default, leave `VITE_API_BASE_URL` unset or blank and use the Vite proxy. If the frontend must call a backend hosted at a different origin, create `.env` from `.env.example` and set:

```env
VITE_API_BASE_URL=https://your-api-host.example.com
```

Restart Vite after editing `.env`. A backend hosted on a different origin must allow the frontend origin through its CORS policy.

## 4. Build for deployment

```bash
npm run build
npm run preview
```

Vite writes production static assets to `dist/`. Deploy the contents of `dist/` to a static web server. Configure that server to route `/api` and `/actuator` to the Spring Boot API, or set `VITE_API_BASE_URL` before building.

## 5. API mapping

| UI action | HTTP method | Endpoint |
|---|---|---|
| Health indicator | GET | `/actuator/health` |
| Load page | GET | `/api/v1/posts?page=0&size=6` |
| Create post | POST | `/api/v1/posts` |
| Update post | PUT | `/api/v1/posts/{id}` |
| Delete post | DELETE | `/api/v1/posts/{id}` |

The create/update body is:

```json
{
  "title": "Learning React",
  "content": "My first post from the React UI.",
  "author": "Ada Lovelace",
  "published": true
}
```

The list endpoint returns a Spring `Page` object. The frontend reads `content`, `totalElements`, `totalPages`, `number` and `size` from that object. Search is intentionally limited to the posts currently loaded on the page; it is not a server-wide search.

## 6. Source structure

```text
src/
  api/
    blogApi.js             Fetch wrapper and endpoint functions
  components/
    HealthStatus.jsx       Actuator health indicator
    PostCard.jsx           Individual post card
    PostDetailsModal.jsx   Single-post details (GET by ID)
    PostFormModal.jsx      Create/edit form
  App.jsx                  Page state, pagination and CRUD actions
  main.jsx                 React entry point and Bootstrap import
  styles.css               Small visual refinements on top of Bootstrap 4
vite.config.js              API proxy for local development
```

## 7. Useful references

- `docs/FRONTEND-REFERENCE.md` – API contract, file map, React concepts and troubleshooting.
- `docs/STEP-BY-STEP-REACT-GUIDE.md` – walkthrough for understanding and extending the code.
