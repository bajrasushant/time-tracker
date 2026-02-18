# TimeTracker
A streamlined full-stack deep work session time tracking application built with Next.js, Prisma and PostgreSQL.

## Getting Started
### 1. Prerequisites
- Node.js
- PostgreSQL db instance
### 2. Installation
```bash
git clone <repo-url>

npm install
# or
pnpm install
```

### 3. Environment Setup
Create a `.env` file in the root directory
```bash
DATABASE_URL="postgresql://user:password@localhost:5432/timetracker?schema=public"
```

### 4. Database Initialization
```bash
npx prisma db push
```

### 5. Finally run the dev server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.


## Tech Stack
- Framework: Next.js
- Language: Typescript
- DB ORM: Prisma
- Styling: Tailwind

## Design Decisions
**1. Component Architecture**
Main Dashboard Component decomposed into multiple presentational components ensuring maintainability.

**2. Drift free Elapsed Time**
To ensure accuracy and ensuring the timer doesn't simply rely on the integer increments in browser.
- Elapsed time is derived by calculating the difference between the current system time and the startTime fetched from the db.
- To ensure persistance of the timer even when the application refreshes or closes browser or experiences network latency the immutable db timestamp is taken as the source of truth.

**3. Multi user data isolation**
In this version, a `User` table added to create isolation between the user's data
