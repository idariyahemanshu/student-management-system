# Student Management System — Mini Project

A beginner-friendly full-stack CRUD application for managing student records.

## Tech stack
- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js, Express
- Storage: JSON file (`backend/data/students.json`)
- API: REST

## Features
- Create, view, update, delete student records
- Search by student name, email, course, or roll number
- Responsive interface with form validation
- REST API with basic error handling

## Run locally

Requirements: Node.js 18 or newer.

1. Open a terminal in the `backend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the API:
   ```bash
   npm start
   ```
   API runs at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.
4. Open `frontend/index.html` in a browser, or serve the `frontend` folder using VS Code Live Server.
5. The frontend is configured to use `http://localhost:5000/api` by default.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/students` | List all students |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

Example POST body:
```json
{
  "name": "Aarav Patel",
  "rollNo": "STU001",
  "email": "aarav@example.com",
  "course": "Computer Science",
  "year": "Second Year"
}
```

## Deploy backend (Render)

1. Push this project to a GitHub repository.
2. In Render, create a **New Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variable `FRONTEND_ORIGIN` with your deployed frontend URL (for example, `https://your-site.netlify.app`).
7. Deploy and copy the service URL, e.g. `https://your-api.onrender.com`.

Note: the JSON file is suitable for a classroom demo, but many free hosting services use ephemeral filesystems. For reliable production persistence, replace it with a hosted database such as PostgreSQL or MongoDB.

## Deploy frontend (Netlify)

1. In Netlify, choose **Add new site → Import an existing project** and connect your GitHub repository.
2. Set **Base directory** to `frontend`.
3. Leave build command blank and publish directory as `.`.
4. In `frontend/config.js`, replace the default API URL with your deployed backend URL plus `/api`, for example:
   ```js
   window.API_BASE_URL = "https://your-api.onrender.com/api";
   ```
5. Redeploy the frontend.
6. Add the exact Netlify URL to the backend's `FRONTEND_ORIGIN` environment variable and redeploy the backend.

## Screenshots for practical submission

The `screenshots` folder contains illustrative interface previews. After running your own app, capture actual browser screenshots showing:
1. Student dashboard with records.
2. Add Student form.
3. Search results or an edited/deleted record.
4. The API health endpoint in a browser.

Use your own actual running application screenshots for the final practical submission.

## Suggested practical-file conclusion

The Student Management System was developed using HTML, CSS, JavaScript, Node.js, and Express.js. It provides basic student record management operations such as adding, viewing, updating, deleting, and searching student details. The project demonstrates frontend and backend integration through REST APIs and provides a foundation for future improvements such as authentication and database integration.
