# THE UNSENT — MVP

Full-stack idea marketplace: React + Vite + Tailwind frontend, Node/Express/MongoDB backend.

## 1. Backend
    cd backend && npm install
    cp .env.example .env        # then edit
**MongoDB Atlas:** create a free cluster -> Database Access (add user) -> Network Access (add your IP) -> Connect -> Drivers -> copy the URI into `MONGO_URI` (replace `<password>`, add `/theunsent` before the `?`).
**JWT secret:** `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` -> `JWT_SECRET`.

If MongoDB reports `bad auth`, reset the database user's password in Atlas and update `MONGO_URI` in `backend/.env`. If the password contains reserved URL characters (such as `@`, `:`, `/`, or `#`), URL-encode the password portion of the URI. The backend now starts listening only after MongoDB connects.

    npm run seed                # demo data (WIPES the database it points to)
    npm run dev                 # http://localhost:5000/api/health

## 2. Frontend (second terminal)
    cd frontend && npm install && npm run dev     # http://localhost:5173
Vite proxies `/api` to port 5000, so login cookies work without extra CORS setup.

## 3. Demo accounts (after seeding), password `Password123!`
ana@demo.com · ben@demo.com · chloe@demo.com · dev@demo.com · elena@demo.com · farid@demo.com

## 4. Test checklist
1. Landing: stats and featured ideas load from the database.
2. Sign Up with a new account (try a short password and mismatched passwords to see errors), then log out and back in; refresh the page to confirm login persists.
3. Explore: search "energy", filter category/stage, sort by popular, paginate, bookmark an idea (login required).
4. Open an idea: Save, Idea DNA, Request Collaboration and Contact Creator (sends a message to the creator).
5. Submit Idea: complete all 3 steps, see the confirmation screen, open Idea DNA.
6. Vault: change visibility, edit, delete (confirmation dialog). Check that a private idea does not appear in Explore or to another account.
7. Log in as ana@demo.com: Collaborations -> Incoming -> Accept Chloe's request -> Create project.
8. Project: add tasks, move them across the Kanban columns, watch progress change; add and tick milestones.
9. Log in as the requester: notification shows on Dashboard; mark it read.
10. Profile: add skills/interests, then open Idea DNA on one of your ideas to see Skill Match.

## Known limitations
- Collaboration requests can only be sent to PUBLIC ideas, so "restricted" access only applies to people accepted while the idea was public.
- Idea DNA and Skill Match are rule-based (no AI, no originality score). Nothing here legally protects an idea.
- Tasks have no assignee UI yet; the API supports it.
- Not yet run end-to-end by the author (no network in the build environment): please report any errors.
