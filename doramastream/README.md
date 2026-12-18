# DoramaStream

Asian drama & movie catalogue, split into two projects:

| Folder | What it is | Stack |
|--------|-----------|-------|
| `backend/`  | REST API, port **8080** | Java 17, Spring Boot 3, Spring Data JPA, PostgreSQL, Spring Security + JWT |
| `frontend/` | Web client, port **5173** | React 18, Vite, React Router, **axios** |

The frontend talks to the backend only through JSON over HTTP (`frontend/src/api`).

## 1. Backend
1. Create the database: `CREATE DATABASE doramastream;`
2. Set your PostgreSQL login in `backend/src/main/resources/application.properties`
   (also change `app.jwt.secret` to your own long random string).
3. Run `mvn spring-boot:run` inside `backend/` (or run `DoramaStreamApplication` in IntelliJ IDEA).

On first start the tables and demo data are created.

| Role  | Login | Password |
|-------|-------|----------|
| ADMIN | `admin` | `admin123` |
| USER  | `user`  | `user123` |

## 2. Frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. If the API runs on another address, copy `.env.example` to `.env` and change `VITE_API_URL`.
CORS: the backend allows the origin from `app.cors.origin` (default `http://localhost:5173`).

## REST API
Protected routes need the header `Authorization: Bearer <token>` (axios adds it in `frontend/src/api/client.js`).

| Method and route | Access |
|------------------|--------|
| `POST /api/auth/register`, `POST /api/auth/login` → `{token, user}` | public |
| `GET /api/auth/me` | logged in |
| `GET /api/dramas?q=&genre=&country=&year=&status=` | public |
| `GET /api/dramas/trending`, `/latest`, `/{id}`, `/{id}/episodes`, `/{id}/reviews`, `/{id}/similar` | public |
| `GET /api/filters` | public |
| `GET /api/dramas/{id}/me`, `POST /api/dramas/{id}/reviews` | logged in |
| `GET /api/watchlist?list=WATCHING`, `GET /api/watchlist/counts`, `PUT /api/watchlist/{dramaId}`, `DELETE /api/watchlist/{dramaId}` | logged in |
| `GET /api/admin/stats`, `POST/PUT/DELETE /api/admin/dramas[/{id}]`, `POST /api/admin/dramas/{id}/episodes`, `DELETE /api/admin/episodes/{id}`, `POST/DELETE /api/admin/genres[/{id}]`, `GET /api/admin/reviews`, `DELETE /api/admin/reviews/{id}` | ADMIN |

Errors are always `{"message": "...", "errors": {"field": "..."}}`.

## Structure
```
backend/src/main/java/com/doramastream/
  model/       entities          repository/  Spring Data JPA
  service/     business logic    controller/  REST controllers
  dto/         request/response  config/      security, JWT, CORS, errors, demo data
frontend/src/
  api/         axios client and endpoint functions
  context/     AuthContext (login state, token)
  components/  Navbar, Footer, DramaCard, Poster, ProtectedRoute
  pages/       Home, Auth, DramaDetail, Profile, Admin
  styles/      style.css (design from Figma)
```
