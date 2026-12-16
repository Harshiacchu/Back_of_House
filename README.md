# Back of House

> See what happens behind the kitchen door.

Boston publishes every restaurant health inspection, but the data is buried in cryptic violation
codes. **Back of House** turns it into plain-English kitchen reports with a severity score and a
trajectory (Improving, Steady, Slipping), a city-wide Insights page, a personal visit log with a
food passport, "Where are we eating?" group polls with a side-by-side kitchen comparison, and
private My Spots lists.

- **Authors:** Harshitha Seetharaman, Ayush Nimeshkumar Patel
- **Class:** [CS5610 Web Development, Northeastern University](https://johnguerra.co/classes/webDevelopment_fall_2026/index.html)
- **Live demo:** https://back-of-house.onrender.com/
- **Video demo:** https://youtu.be/nxsLy9KKVM4
- **Presentation:** https://docs.google.com/presentation/d/1iMGqt6Wa3bbmrpkO99h1jIDTV9JVM1bI1avUeHUzhRQ/edit?usp=sharing
- **Design document:** [docs/DESIGN.md](docs/DESIGN.md)

## Project objective

Help Boston diners understand how clean a kitchen really is, not just whether it passed, and
help groups agree on a place everyone trusts.

| Feature                     | Owner                   |
| --------------------------- | ----------------------- |
| Kitchen Reports & Visit Log | Harshitha Seetharaman   |
| Group Picks & My Spots      | Ayush Nimeshkumar Patel |

## Screenshot

![Back of House home page: a night map of Boston with every kitchen coloured by its latest inspection](docs/mockups/screenshot.png)

## Tech stack

- **Frontend:** React (hooks), React Router, Fetch API, PropTypes, Vite
- **Backend:** Node.js, Express 5
- **Database:** MongoDB (native Node.js driver)
- **Auth:** Passport (passport-local), express-session, connect-mongo, bcryptjs
- **Data:** [City of Boston Food Establishment Inspections](https://data.boston.gov/dataset/food-establishment-inspections) (Analyze Boston)

## Instructions to build

Requirements: Node.js 20.19+ and a MongoDB database (local or Atlas).

```bash
git clone https://github.com/Harshiacchu/Back_of_House.git
cd Back_of_House
npm install                          # installs root, backend and frontend (npm workspaces)
cp backend/.env.example backend/.env # then fill in MONGODB_URI and SESSION_SECRET
npm run seed                         # loads Boston inspection data into MongoDB
npm run dev                          # API on :3000, React on http://localhost:5173
```

Optional: to show Google ratings and reviews on kitchen reports ("What diners say"), set
`GOOGLE_PLACES_API_KEY` (a Places API (New) key) in `backend/.env`. `GOOGLE_PLACES_DAILY_LIMIT`
caps the calls per day (default 300). Without a key the section is hidden.

Production build (what the deployed server runs):

```bash
npm run build   # builds frontend/dist
npm start       # Express serves the API and the React build on PORT
```

### Deploying (Render)

The live demo runs on Render as one web service: Express serves the API and the React build.
[`render.yaml`](render.yaml) records its setup, so it can be recreated with **New → Blueprint**:
pick this repo, then fill in `MONGODB_URI`, `APP_URL` (the Render URL) and, for real emails,
`BREVO_API_KEY` and `MAIL_FROM`, and optionally `GOOGLE_PLACES_API_KEY`. `SESSION_SECRET` is
generated for you. Run `npm run seed` once
against the production database.

### Scripts (run from the repo root)

| Command                    | What it does                                       |
| -------------------------- | -------------------------------------------------- |
| `npm run dev`              | Backend (watch mode) + Vite dev server             |
| `npm run build`            | Production build of the React app                  |
| `npm start`                | Start Express (serves API + built frontend)        |
| `npm run seed`             | Seed restaurants and inspections                   |
| `npm run lint`             | ESLint across backend and frontend                 |
| `npm run format`           | Prettier write                                     |
| `npm run check`            | Lint + Prettier check + unit tests                 |
| `npm test`                 | Unit tests (no database needed; runs in CI)        |
| `npm run test:integration` | API tests against a separate MongoDB test database |
| `npm run benchmark`        | Load-test the public API                           |

## How to use

1. **Kitchen Reports**: search by name, or filter by neighborhood or trajectory. Open a
   restaurant to read its decoded violations, its severity score (0 = clean, 100 = serious
   problems) and whether it is Improving, Steady or Slipping. **What diners say** sets the
   Google rating, price and recent reviews beside what the inspectors found.
2. **Insights** (`/insights`, "Boston at a glance"): city-wide numbers, neighborhoods ranked
   against the Boston average, inspections over time and the most-cited problems.
3. **Sign up** with your email and a password of 10+ characters (mixed case, a number and a
   symbol); we send a six-digit code to confirm the email.
4. **Visit Log**: log a meal with a rating and notes. Each visit records what the kitchen's last
   inspection looked like on that day. Writing a review stamps that neighborhood in your food
   passport.
5. **Group Picks**: start a poll with 2 to 5 restaurants, press **Share link** and send it to
   friends. Everyone signs in and votes for every place they'd be happy with (tap a pick again to
   take it back). The kitchens sit side by side so the group can compare them.
6. **My Spots**: keep your own lists, like "Date night", with a note on each place and today's
   kitchen score next to it.

A short guided tour runs on the first visit (**Take the tour** in the footer restarts it), and
Group Picks and My Spots each open with a **How it works** panel. The sun/moon button in the menu
switches between the day and night themes (it starts from your system setting). The whole app works with the keyboard alone: Tab
through it, use Enter or Space on buttons, and use **Skip to content** to jump past the menu.

## Design, accessibility and usability

The final iteration focused on design, accessibility and usability. Details are in
[docs/DESIGN.md](docs/DESIGN.md).

- **Design** ([§5](docs/DESIGN.md#5-visual-design-system)): the main answer sits top-left on
  every page, spacing follows one scale, copper is for approve, outlined for cancel, red for
  delete, and severity colours only carry meaning, in day and night themes. Fraunces headings are
  paired with Inter text.
- **Accessibility** ([§6](docs/DESIGN.md#6-accessibility)): axe-core reports no violations on any
  route, signed in and out, in both themes. Semantic HTML, one `h1` per page, labelled inputs, focus moved into forms
  and confirms, and live announcements after saves and deletes.
- **Usability** ([§7](docs/DESIGN.md#7-usability-study)): moderated think-aloud sessions with
  three participants per author. Each finding is listed with its priority and the change it led
  to.

## Project structure

```
Back_of_House/
├── backend/                  Express API (own package.json)
│   ├── scripts/              Data seeding (Analyze Boston → MongoDB), map shapes, benchmark
│   ├── test/                 unit and integration tests (Node test runner)
│   └── src/
│       ├── config/           env, Passport, sessions
│       ├── db/               connection, collection names, index registry
│       ├── lib/              errors + validation helpers
│       ├── middleware/       requireAuth, error handling
│       ├── features/         one folder per feature: routes + repository + validation
│       ├── routes.js         mounts every feature under /api
│       ├── app.js            builds the Express app
│       └── server.js         entry point
├── frontend/                 React app (own package.json)
│   ├── test/                 unit tests
│   └── src/
│       ├── api/              Fetch wrappers, one file per feature
│       ├── components/       shared components (Layout, NavBar, badges…)
│       ├── context/ hooks/   auth and theme state, reusable hooks
│       ├── features/         intro · auth · restaurants · insights · visits (H) · polls · spots (A)
│       ├── pages/            Not Found
│       └── styles/           design tokens + global styles
└── docs/                     design document, engineering notes, project plan, mockups
```

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the work split, data model and API contract,
and [docs/tasks/](docs/tasks/) for each teammate's progress.

## License

[MIT](LICENSE)

Photos, data and fonts are under their own licenses: see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
