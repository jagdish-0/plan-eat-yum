# Deploy Feasto for free

This project uses three hosted services:

| Service | Provider | What to deploy |
| --- | --- | --- |
| Database | MongoDB Atlas free tier | MongoDB database |
| Backend API | Render free web service | `backend` folder |
| Frontend | Vercel Hobby | `app` folder |

Free web services may sleep when unused. The first request after inactivity can take a little longer.

## 1. Create the database

1. Create a MongoDB Atlas account and a free shared cluster.
2. Create a database user with a generated password.
3. In Atlas network access, allow connections from hosting services. For a college demo, `0.0.0.0/0` is acceptable only when the database user has a strong unique password. Do not reuse this password anywhere else.
4. Copy the SRV connection string and replace `<password>` with the database user's password.

The result looks like this:

```text
mongodb+srv://feasto_user:YOUR_DATABASE_PASSWORD@cluster0.example.mongodb.net/peydb?retryWrites=true&w=majority
```

## 2. Deploy the backend on Render

1. Push the `dev` branch to GitHub.
2. In Render, choose **New > Blueprint** and select `jagdish-0/plan-eat-yum`.
3. Render reads `render.yaml`. Enter these environment variables:
   - `MONGODB_URI`: the Atlas connection string
   - `FRONTEND_ORIGIN`: leave blank until the Vercel URL exists, then set it to that exact URL, for example `https://plan-eat-yum.vercel.app`
4. Deploy, then copy the public backend URL, for example `https://feasto-api.onrender.com`.

## 3. Deploy the frontend on Vercel

1. Import the same GitHub repository in Vercel.
2. Set the **Root Directory** to `app`.
3. Choose the `dev` branch for the first deployment.
4. Add these environment variables:
   - `BACKEND_URL`: the public Render backend URL
   - `NEXT_PUBLIC_API_BASE_URL`: the same public Render backend URL; the browser uses this for recipe API requests
   - `FRONTEND_ORIGIN`: the Vercel production URL after it is assigned
   - `AI_API_URL`, `AI_API_KEY`, `AI_MODEL`: set all three in Vercel to enable AI recipe generation; without them, AI generation remains unavailable
   - `USDA_API_KEY`: optional; this improves nutrition matching
5. Redeploy after adding variables and copy the Vercel public URL. `NEXT_PUBLIC_API_BASE_URL` is embedded during the build, so redeploy after changing it.

## 4. Complete the connection

1. In Render, set `FRONTEND_ORIGIN` to the exact Vercel URL and redeploy the backend.
2. In Vercel, set `FRONTEND_ORIGIN` to the same exact Vercel URL and redeploy the frontend.
3. Check `https://<your-render-service>.onrender.com/health` returns `{"status":"ok"}` and `https://<your-render-service>.onrender.com/recipes/categories` returns JSON.
4. Open the Vercel URL using mobile data or another public network. Create an account, sign out, and sign back in to confirm account data persists.

## Authentication protections included

- Passwords are stored as salted scrypt hashes.
- Browser sessions are random, hashed in the database, HttpOnly, HTTPS-only in production, and expire after seven days.
- Public writes require the configured frontend origin.
- Login and signup attempts are rate-limited.
- Production responses include clickjacking, MIME-sniffing, referrer, and browser-permission protections.

Do not put secrets in `NEXT_PUBLIC_` variables or commit `.env` files.
