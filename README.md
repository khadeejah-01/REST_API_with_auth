# REST API with Auth

A REST API built with **Express**, **MongoDB (Mongoose)** and **JWT authentication**.
Users can register/login, then manage their own **Projects** and **Tasks** (two related resources).

## Tech stack
Node.js, Express 4, MongoDB, Mongoose, JSON Web Tokens, bcryptjs, dotenv, morgan

## Setup
```bash
git clone <your-repo-url>
cd rest-api-auth
npm install
cp .env.example .env     # then edit the values
npm run dev              # or: npm start
```

`.env` values:

| Variable | Description |
|---|---|
| `PORT` | Server port (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |

## Project structure
```
server.js                 entry point: loads env, connects DB, starts server
src/
  app.js                  Express app: middleware, routes, error handling
  config/db.js            MongoDB connection
  models/                 Mongoose schemas: User, Project, Task
  controllers/            request handling logic
  routes/                 URL -> controller mapping
  middleware/
    auth.js               JWT verification (protect)
    notFound.js           404 handler
    errorHandler.js       central error handler
  utils/                  ApiError, asyncHandler, pick
```

## Endpoints

### Auth (public)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account, returns token |
| POST | `/api/auth/login` | Login, returns token |
| GET | `/api/auth/me` | Current user (needs token) |

### Projects (token required, users only see their own)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create project |
| GET | `/api/projects` | List my projects |
| GET | `/api/projects/:id` | Get one project |
| PATCH | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project (and its tasks) |

### Tasks (token required, users only see their own)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create task (needs `project` id) |
| GET | `/api/tasks` | List tasks. Filters: `project`, `status`, `priority`; paging: `page`, `limit` |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

Send the token as: `Authorization: Bearer <token>`

## Example requests
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Diiya","email":"diiya@example.com","password":"secret123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"diiya@example.com","password":"secret123"}'

# Create a project
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"name":"Learn Node","description":"Backend practice"}'

# Create a task
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"title":"Build auth","project":"<projectId>","priority":"high"}'

# List tasks that are still todo
curl "http://localhost:5000/api/tasks?status=todo&page=1&limit=5" \
  -H "Authorization: Bearer <token>"
```

## Error format
All errors return JSON:
```json
{ "success": false, "message": "Project not found" }
```
Status codes used: 400 validation / bad input, 401 unauthenticated, 404 not found, 409 duplicate email, 500 server error.
