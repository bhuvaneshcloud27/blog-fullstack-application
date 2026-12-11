# Step-by-Step: Understanding the Blog React Frontend

This guide explains the small React application that manages blog posts through the Spring Boot API. It assumes that the backend already runs on port `8080`.

## Step 1 – Understand the browser-to-database flow

```text
User clicks Save
      |
      v
PostFormModal.jsx  -- collects form values
      |
      v
App.jsx            -- decides create or update
      |
      v
blogApi.js         -- sends POST or PUT using fetch()
      |
      v
Vite proxy         -- forwards /api to localhost:8080
      |
      v
Spring Boot Controller -> Service -> Repository -> MySQL
      |
      v
JSON response returns to React and the list refreshes
```

React does not connect directly to MySQL. It only communicates with the HTTP API. The backend owns database access and business rules.

## Step 2 – Install and start the tools

Use Node.js 20.19+ or 22.12+ for the current Vite toolchain. Confirm versions:

```bash
node --version
npm --version
```

Start MySQL and Spring Boot from the backend folder using that project's README. Then, in this frontend folder, run:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Step 3 – Read `main.jsx`

`main.jsx` is the browser entry point. `createRoot()` tells React which HTML element should contain the application. Bootstrap CSS is imported once here, so its grid, buttons, forms, spacing utilities and responsive classes are available to every component.

```jsx
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

`App` is the top-level page component. `StrictMode` helps surface some unsafe patterns while developing; it does not add a visible page element.

## Step 4 – Read the API helper

Open `src/api/blogApi.js`. It wraps the browser `fetch()` function.

```js
getPosts: ({ page = 0, size = 6 } = {}) =>
  request(`/api/v1/posts?page=${page}&size=${size}`),
```

This method makes a GET request. Other methods call the exact endpoints used by the backend:

- `health()` → GET `/actuator/health`
- `createPost(post)` → POST `/api/v1/posts`
- `updatePost(id, post)` → PUT `/api/v1/posts/{id}`
- `deletePost(id)` → DELETE `/api/v1/posts/{id}`

The shared `request()` method adds JSON headers, converts responses to JavaScript objects and throws a helpful error for non-2xx HTTP responses. HTTP 204 is handled separately because a successful DELETE has no response body.

## Step 5 – Understand React state in `App.jsx`

Example:

```jsx
const [page, setPage] = useState(0);
```

- `page` is the current value.
- `setPage` is the function that updates it.
- `0` is the initial page because Spring Data pagination starts at zero.

The same component stores the post page, loading state, errors, notices, modal state and selected post. When state changes, React re-renders the component so the screen shows the new data.

## Step 6 – Load posts with `useEffect`

The page loads the first set of posts when the component is mounted:

```jsx
useEffect(() => {
  loadPosts(0);
}, []);
```

The empty dependency list means this effect is intended for the initial load. `loadPosts()` calls the API helper and stores the Spring `Page` response in React state. The visible post array is `pageData.content`.

## Step 7 – Understand reading one post

Each post card has a **View** action. It calls `openDetails(post)` in `App.jsx`, which uses `blogApi.getPost(post.id)` to send `GET /api/v1/posts/{id}`. The returned post is passed to `PostDetailsModal.jsx` and the UI displays its full content and timestamps. The details modal can then move into the edit form.

## Step 8 – Follow one create operation

1. The user clicks **New post**.
2. `App.jsx` opens `PostFormModal` and passes `onSave` as a prop.
3. The modal stores the typed values in its own state.
4. Submitting the form calls `onSave(formValues)`.
5. `App.jsx` sees there is no `editingPost`, so it calls `blogApi.createPost()`.
6. The helper sends `POST /api/v1/posts` with a JSON body.
7. When the API succeeds, React closes the modal and reloads page zero.

An edit follows the same path, except `editingPost` contains an ID and the parent calls `PUT /api/v1/posts/{id}`.

## Step 9 – Understand controlled form fields

A controlled input gets its displayed value from React state:

```jsx
<input
  name="title"
  value={form.title}
  onChange={updateField}
/>
```

When a user types, `onChange` calls `setForm()`. React updates the state and supplies the new value back to the input. This keeps the form data in one predictable place.

## Step 10 – Understand props and component separation

`PostCard` receives a `post`, `onEdit` and `onDelete` prop. It displays the post but does not know how to call the API. When the user clicks Edit, it calls `onEdit(post)`. The parent decides to open the form. This separation keeps display code simple and keeps API/state logic near the page component.

## Step 11 – Understand the Bootstrap 4 layout

Examples used in the UI:

- `container` and `row` / `col-lg-4 col-md-6` provide the responsive grid.
- `navbar`, `navbar-brand` and `btn` provide familiar Bootstrap patterns.
- `form-control`, `form-group` and `custom-control` style form fields.
- `alert` displays success and error messages.
- `badge`-like status pills use a small custom class to show Draft or Published.

The app uses Bootstrap's CSS only. The modal is controlled by React, so jQuery and Bootstrap JavaScript plugins are not needed.

## Step 12 – Understand pagination and search

The backend returns a `Page` structure. Previous and Next buttons change the zero-based page number and call the list endpoint again. Search filters only the currently loaded page in the browser; it does not search all database records. A backend search endpoint would be needed for global search.

## Step 13 – Test the full CRUD flow

1. Create a draft post.
2. Confirm it appears in the first page of the list.
3. Edit the title or body and save.
4. Mark the post as published and save again.
5. Delete the test post.
6. Submit a blank form and confirm the browser validation prevents the request.
7. Stop the backend and observe the API health indicator change to offline.

Use Swagger or the Postman collection to compare browser requests with direct API requests.

## Step 14 – Common beginner mistakes

- **Backend is not started:** Vite starts the frontend only. Start Spring Boot separately.
- **Using the wrong URL:** The UI uses `/api/v1/posts`, not `/posts`.
- **Wrong page field:** A Spring `Page` response contains the records in `content`, not a top-level JSON array.
- **Forgetting `JSON.stringify`:** `fetch()` needs a JSON string for the request body.
- **Sending a string for `published`:** It must be a boolean such as `true` or `false`.
- **Assuming search is global:** The example filters only the current page.

## Step 15 – Suggested practice exercises

1. Add a confirmation prompt before closing a form with unsaved changes.
2. Add a filter for Published and Draft posts on the current page.
3. Add a post-details view that calls `GET /api/v1/posts/{id}`.
4. Add a backend search endpoint and update the frontend so search covers all records.
5. Add unit tests for the API helper and component tests for the form.

## Quick command reference

```bash
npm install       # download dependencies
npm run dev       # start development server
npm run build     # create production files under dist/
npm run preview   # preview production build locally
```
