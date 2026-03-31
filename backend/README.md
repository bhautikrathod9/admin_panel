# Backend API (Express + MongoDB)

## Endpoints

- `POST /api/auth`

  - Single route for login/signin.
  - If user exists and password matches: login.
  - If user does not exist: creates a new `user` account (signin).
  - On first call, if no admin exists, system creates an admin and prints credentials in server console.

- `GET /api/users` (admin only)
- `POST /api/users` (admin only)
- `PATCH /api/users/:id` (admin only)
- `DELETE /api/users/:id` (admin only)

## Environment

Copy `.env.example` to `.env` and update values.

## Run

```bash
npm install
npm start
```
