# Blog Studio – Frontend Reference

## Purpose

This document is a compact technical reference for the React frontend that works with the Blog Spring Boot API. It describes the assumptions the frontend makes about the API, the source code responsibilities, and the common development tasks.

## Backend API contract

Base URL in local development: `http://localhost:8080`

| Operation | Method | Path | Expected success |
|---|---|---|---|
| Health check | GET | `/actuator/health` | 200 with `{ "status": "UP" }` |
| List posts | GET | `/api/v1/posts?page=0&size=6` | 200 with Spring `Page<BlogPostResponse>` |
| Read one post | GET | `/api/v1/posts/{id}` | 200 with one `BlogPostResponse` |
| Create post | POST | `/api/v1/posts` | 201 with created post |
| Replace post | PUT | `/api/v1/posts/{id}` | 200 with updated post |
| Delete post | DELETE | `/api/v1/posts/{id}` | 204 with no response body |

### Create/update JSON

```json
{
  "title": "Learning React",
  "content": "A small example blog post.",
  "author": "Ada Lovelace",
  "published": true
}
```

Validation rules mirror the backend DTO:

- `title`: required, maximum 150 characters.
- `content`: required, maximum 20,000 characters.
- `author`: required, maximum 100 characters.
- `published`: boolean.

The frontend trims title, content and author before sending them. `published` remains a boolean.

### Page response fields used

Spring Data's `Page` response is expected to include:

- `content`: array of blog post response records.
- `totalElements`: total records matching the request.
- `totalPages`: total pages.
- `number`: zero-based current page number.
- `size`: requested page size.

Each post response contains `id`, `title`, `content`, `author`, `published`, `createdAt` and `updatedAt`.

## Environment configuration

The default configuration uses the Vite proxy. The browser calls relative `/api/...` and `/actuator/...` paths, and Vite forwards these to `http://localhost:8080`.

For a separately hosted API, use a local `.env` file:

```env
VITE_API_BASE_URL=https://your-api-host.example.com
```

Restart the Vite development server after changing environment variables. For a different origin, the backend must explicitly permit the frontend's origin through CORS.

## File responsibility map

| File | Responsibility |
|---|---|
| `src/api/blogApi.js` | One place for `fetch`, HTTP methods, URLs and API error handling |
| `src/App.jsx` | Holds page state, calls API operations, handles pagination and displays messages |
| `src/components/HealthStatus.jsx` | Calls Actuator health and displays API state |
| `src/components/PostCard.jsx` | Displays one post and emits view/edit/delete events to its parent |
| `src/components/PostDetailsModal.jsx` | Displays the full post loaded through GET by ID |
| `src/components/PostFormModal.jsx` | Holds temporary form state and sends form values to the parent |
| `src/main.jsx` | Mounts React, imports Bootstrap CSS and app styles |
| `src/styles.css` | Custom spacing, colors and responsive layout layered over Bootstrap 4 |
| `vite.config.js` | Local proxy from React dev server to Spring Boot |

## React concepts used

- **Component**: a reusable UI unit such as `PostCard` or `HealthStatus`.
- **Props**: values and callback functions passed from a parent component to a child.
- **State (`useState`)**: data that changes the rendered UI, such as posts, current page, form values and loading status.
- **Effect (`useEffect`)**: performs the initial API load and health check after a component is mounted.
- **Memo (`useMemo`)**: recalculates the current-page search results when the post list or search text changes.
- **Callback (`useCallback`)**: keeps the post-loading function stable when it is used by an effect and event handlers.
- **Controlled input**: React state supplies an input's `value`, and `onChange` updates that state.

## Common changes

### Change the page size

In `src/App.jsx`, update `PAGE_SIZE`. The API already supports the `size` query parameter and the controller clamps it to a safe range.

### Read one post by ID

Select **View** on a post card. `App.jsx` calls `blogApi.getPost(id)`, then passes the returned object to `PostDetailsModal.jsx`. This keeps the list response lightweight while using the API read-by-ID endpoint for full details.

### Add a new editable property

1. Add the property and its validation to the Spring request DTO/entity/migration as required.
2. Confirm the API request and response in Swagger or Postman.
3. Add the property to `EMPTY_FORM` and the form controls in `PostFormModal.jsx`.
4. Include the property in the object passed by `submit()`.
5. Render the value in `PostCard.jsx` or another component.
6. Test both create and update requests.

### Add an endpoint

Add a function to `src/api/blogApi.js` first. Then call that function from a component event handler or effect. Keep `fetch` logic out of presentational components.

## Error handling

The backend sends an `ApiError` containing `status`, `message`, `path` and optionally `validationErrors`. `blogApi.js` reads the error response and converts validation field messages into a readable `Error`. The form displays save errors near its fields. Page-level errors appear in the alert region above the dashboard.

## Troubleshooting

| Symptom | Likely cause | What to check |
|---|---|---|
| API offline indicator | Spring Boot is stopped or health URL is wrong | Open `http://localhost:8080/actuator/health` |
| Empty post list with an error | Backend unavailable or database connection failed | Check Spring Boot console, MySQL container and API URL |
| Browser reports a proxy error | API is not listening on port 8080 | Start backend and retry |
| Browser reports CORS | Frontend is calling a different origin instead of the Vite proxy | Clear `VITE_API_BASE_URL` for local use, or configure backend CORS |
| 400 Bad Request | Request data fails backend validation | Check required fields and maximum lengths |
| 404 Not Found while editing/deleting | The post was deleted elsewhere or ID is invalid | Reload the post list |
| Changes to `.env` do not apply | Vite was not restarted | Stop and re-run `npm run dev` |

## Build and verification

```bash
npm install
npm run build
```

A successful build creates the production bundle under `dist/`. The build does not require the Spring Boot service to be running; API calls require the backend only when the browser app is used.
