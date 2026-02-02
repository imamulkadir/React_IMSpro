# Deployment Guide: Inventory Pro

This guide covers how to push your code to GitHub and deploy the application to the web.

## Part 1: Push to GitHub

1.  **Create a Repository**
    - Go to [GitHub.com](https://github.com) and sign in.
    - Click **New Repository**.
    - Name it `React_IMSpro` (as you mentioned).
    - Keep it **Public** or **Private**.
    - **Do NOT** check "Add README", "Add .gitignore", or "Add license" (we already have them).
    - Click **Create repository**.

2.  **Link and Push**
    Run these commands in your terminal (VS Code):
    ```bash
    # Link your local folder to GitHub
    git remote add origin https://github.com/<YOUR-USERNAME>/React_IMSpro.git

    # Rename branch to main (standard)
    git branch -M main

    # Push your code
    git push -u origin main
    ```

---

## Part 2: Deploy Backend (Render)

Since we use a custom Node.js/Express server with MongoDB, **Render** is the best free platform for hosting. Vercel is great for frontend but has limits for persistent backend connections (Serverless).

1.  **Register/Login**: Go to [render.com](https://render.com) and login with GitHub.
2.  **New Web Service**:
    - Click **New +** -> **Web Service**.
    - Select "Build and deploy from a Git repository".
    - Connect your `React_IMSpro` repository.
3.  **Configuration**:
    - **Name**: `inventory-pro-server`
    - **Root Directory**: `server` (Important!)
    - **Environment**: `Node`
    - **Build Command**: `npm install`
    - **Start Command**: `node server.js`
    - **Free Tier**: Yes
4.  **Environment Variables**:
    - Scroll down to "Environment Variables".
    - Add the keys from your `.env` file:
        - `MONGO_URI`: (Your MongoDB Atlas Connection String)
        - `JWT_SECRET`: (Your Secret)
        - `ADMIN_EMAIL`: (Optional)
        - `ADMIN_PASSWORD`: (Optional)
    > *Note: For production, you must use MongoDB Atlas, not localhost.*
5.  **Deploy**: Click "Create Web Service".
6.  **Copy URL**: Once deployed, copy your backend URL (e.g., `https://inventory-pro-server.onrender.com`).

---

## Part 3: Deploy Frontend (Vercel)

1.  **Register/Login**: Go to [vercel.com](https://vercel.com) and login with GitHub.
2.  **Add New Project**:
    - Click **Add New...** -> **Project**.
    - Import `React_IMSpro`.
3.  **Project Settings**:
    - **Framework Preset**: Vite (should detect automatically).
    - **Root Directory**: Click "Edit" and select `client`.
4.  **Configure API Rewrite**:
    - The project uses `vercel.json` to proxy API calls.
    - **CRITICAL**: Before deploying, you must edit `client/vercel.json` in your local code.
    - Replace the destination URL with your actual Render Backend URL from Part 2.
    ```json
    "destination": "https://YOUR-RENDER-NAME.onrender.com/api/$1"
    ```
    - Push this change to GitHub (`git add .`, `git commit -m "Update API URL"`, `git push`).

5.  **Deploy**: Click **Deploy**.

---

## Part 4: Final Verification

User environment variables for the Frontend are **NOT required** because we use the Rewrite rule in `vercel.json`.

**Your Code is Ready**:
- I have already refactored the frontend to use relative paths (`/api/...`).
- I have added `vite.config.js` proxy for local development.
- I have added `client/vercel.json` for production routing.

**Next Steps**:
1. Update `client/vercel.json` with your real Backend URL.
2. Push to GitHub.
3. Deploy to Render (Server) and Vercel (Client).
