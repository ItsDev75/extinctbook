# 📒 ExtinctBook Monorepo

Welcome to **ExtinctBook**, the modern accounting ledger application.

This guide is designed to be **super simple**. Follow these steps to get the app running in 5 minutes.

---

## 🛠️ Step 1: Install Pre-requisites

You need just **two things** installed on your computer:

1.  **Node.js** (Version 18 or higher)
    *   [Download Node.js](https://nodejs.org/) and install it.
2.  **PNPM** (Our fast package manager)
    *   Open your terminal/command prompt and run:
        ```bash
        npm install -g pnpm
        ```

---

## 🚀 Step 2: Setup the Project

1.  **Clone the code** (or unzip it) into a folder.
2.  Open your **Terminal** (Command Prompt / PowerShell / VS Code Terminal) in that folder.
3.  **Install all dependencies** by running one simple command:
    ```bash
    pnpm install
    ```

---

## 🗄️ Step 3: Database Setup

The app needs a database to store data. We use **PostgreSQL**.

1.  Make sure you have a PostgreSQL database URL.
    *   *If you are just testing locally, you can use a free cloud DB like [Neon.tech](https://neon.tech) or run Postgres locally.*
2.  **Configure Environment Variables**:
    *   Go to `apps/api` folder.
    *   Copy the file named `.env.example` and rename it to `.env`.
    *   Open `.env` and paste your `DATABASE_URL`.
    
    *Example `.env`*:
    ```ini
    DATABASE_URL="postgresql://user:password@localhost:5432/extinctbook?schema=public"
    JWT_SECRET="super-secret-key"
    ```

3.  **Sync the Database**:
    *   Run this command from the root folder to create all the tables:
    ```bash
    npx prisma db push --schema=apps/api/prisma/schema.prisma
    ```

---

## ▶️ Step 4: Run the App!

Now, you are ready to launch everything.

Run this single command in the root folder:

```bash
pnpm dev
```

That's it! 🎉

*   **API**: Running at `http://localhost:3000`
*   **Documentation**: See `apps/api/nodesswe.md` for engineering details.

---

## 💡 Common Commands (Cheatsheet)

*   **To run everything**: `pnpm dev`
*   **To fix messy code**: `pnpm build` (ensures everything compiles)
*   **To update database**: `npx prisma db push --schema=apps/api/prisma/schema.prisma`

**Enjoy ExtinctBook!** 🚀
