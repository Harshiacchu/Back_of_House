# Back of House

> See the kitchen before you see the menu.

Boston publishes every restaurant health inspection, but the records are buried in violation
codes like `590.003/3-501.16-P`. **Back of House** decodes all 34,495 of them into plain-English
kitchen reports with a severity score and a trend, puts them next to what diners say on Google,
and adds a personal visit log, shared group polls and saved lists, so you can decide where to
eat knowing what happens behind the kitchen door.

- **Authors:** [Harshitha Seetharaman](https://github.com/Harshiacchu) and
  [Ayush Nimeshkumar Patel](https://github.com/ayushp2207)
- **Class:** [CS5610 Web Development, Northeastern University](https://johnguerra.co/classes/webDevelopment_fall_2026/index.html)
- **Live app:** https://back-of-house.onrender.com/
- **Video demo:** https://www.youtube.com/watch?v=eL48MuEToxc
- **Slides:** [Google Slides](https://docs.google.com/presentation/d/10-L0PCYCebaWwImh6r630bAyuF1DBeEsYraw76TJOeQ/edit?usp=sharing)
- **Design document:** [docs/DESIGN.md](docs/DESIGN.md) (personas, stories, mockups, design
  system, accessibility, usability study)

![Back of House home page: a flyover of Boston where every light is a kitchen coloured by its latest inspection](docs/mockups/home.png)

## Project objective

Passing an inspection says little: a kitchen can pass with a pest finding fixed on the spot, or
fail over a missing sign. Back of House answers the questions a diner actually has:

1. **How clean is this kitchen, really?** Every violation is weighed by how serious it is, not
   just counted, into a 0 to 100 severity score (0 is spotless).
2. **Is it getting better or worse?** Recent inspections are compared with earlier ones to call
   each kitchen Improving, Steady or Slipping.
3. **What happened when I ate there?** Every logged meal is pinned to the kitchen's record on that
   day.
4. **Where should the group eat?** A shared poll puts the candidates' kitchens side by side.

## Screenshots

| Kitchen report, with Google reviews alongside         | Visit Log and food passport                |
| ----------------------------------------------------- | ------------------------------------------ |
| ![Kitchen report](docs/mockups/restaurant-detail.png) | ![Visit Log](docs/mockups/visits.png)      |
| **Group poll with the kitchens compared**             | **Night theme**                            |
| ![Group poll](docs/mockups/poll-detail.png)           | ![Night theme](docs/mockups/home-dark.png) |

More screens, one per user story, are in [the design document](docs/DESIGN.md#4-design-mockups).

## Features

| Feature             | What it does                                                                                                                                                                       | Owner     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| **Kitchen Reports** | Search 3,334 Boston kitchens by name, neighborhood or trend. Each report decodes every inspection and shows the severity score, trend, inspection timeline and recurring problems. | Harshitha |
| **Google reviews**  | The rating and recent reviews from Google sit next to the inspection record, with a verdict that weighs both ("Loved by diners and clean in the kitchen").                         | Harshitha |
| **Kitchen Weather** | A dot map of Boston showing where inspectors found concerns each quarter since 2023. Press play to watch it change.                                                                | Harshitha |
| **Insights**        | The whole city at a glance: neighborhoods ranked against the Boston average, where kitchens are heading, inspections over time and the most-cited problems.                        | Harshitha |
| **Visit Log**       | Log a meal with a rating, dish and review. Each review stamps that neighborhood in a food passport, and a travel chart plots taste against kitchen cleanliness.                    | Harshitha |
| **Group Picks**     | Start a poll with 2 to 5 restaurants and share the link. Friends vote and see the kitchens compared side by side, with the most-voted and cleanest picks highlighted.              | Ayush     |
| **My Spots**        | Personal lists such as "Date night", with a note on each place and today's kitchen score.                                                                                          | Ayush     |
| **Accounts**        | Sign up with email and a strong password, confirmed with a 6-digit code.                                                                                                           | Harshitha |

## How to use

**New here? Take the guided tour.** On a first visit the app offers a one-minute tour that lights
up one real button at a time and waits for you to press it (or press **Show me** and it does it
for you). Start it again any time with **Take the tour** at the bottom of every page.

![Guided tour lighting up the map's play button](docs/mockups/tour.png)

1. **Find a kitchen.** Open **Kitchen Reports** and type a name; matches appear as you type.
   Narrow the list by neighborhood or trend, or pick a neighborhood on the Kitchen Weather map.
2. **Read the report.** The score is the worst of the last three inspections: 0 to 19 means minor
   issues, 20 to 49 real concerns, 50 and up serious problems such as pests or unsafe food
   temperatures. **How to read this report** explains every part.
3. **Sign up** to keep your own data: email, a password that meets the on-screen checklist, and
   the 6-digit code we email you.
4. **Log a visit** from any report or from **Visit Log**: pick the restaurant, the date, stars and
   a review. Your passport earns that neighborhood's stamp.
5. **Plan with friends** in **Group Picks**: start a poll, press **Copy share link** and send it.
   Everyone signs in and votes; tapping your pick again takes it back.
6. **Save places** in **My Spots** to come back to.
7. **Day or night:** the moon or sun button in the top bar switches the theme.

Every feature works with the keyboard alone: **Tab** moves between controls, **Enter** or
**Space** presses them, arrow keys move through suggestions, **Escape** closes a form or list, and
the first Tab stop is **Skip to content**.

## Tech stack

- **Frontend:** React 19 with hooks, React Router, the Fetch API, PropTypes, Vite
- **Backend:** Node.js and Express 5
- **Database:** MongoDB Atlas through the native Node.js driver
- **Auth:** Passport (passport-local), express-session with connect-mongo, bcryptjs
- **Data:** [City of Boston Food Establishment Inspections](https://data.boston.gov/dataset/food-establishment-inspections)
  (Analyze Boston, public open data) and the
  [Google Places API (New)](https://developers.google.com/maps/documentation/places/web-service/op-overview)
- **Quality:** ESLint (flat config with React, hooks, jsx-a11y and Prettier), Prettier, Node's
  test runner, axe-core, GitHub Actions CI

## Database

MongoDB holds seven collections. The three that users manage support full CRUD through the API:

| Collection    | Records                                | Create                    | Read                                                                | Update                                           | Delete                   |
| ------------- | -------------------------------------- | ------------------------- | ------------------------------------------------------------------- | ------------------------------------------------ | ------------------------ |
| `visits`      | per user                               | `POST /api/visits`        | `GET /api/visits`, `GET /api/visits/:id`                            | `PUT /api/visits/:id`                            | `DELETE /api/visits/:id` |
| `polls`       | per user                               | `POST /api/polls`         | `GET /api/polls`, `GET /api/polls/:id`                              | `PUT /api/polls/:id`, `POST /api/polls/:id/vote` | `DELETE /api/polls/:id`  |
| `spots`       | per user                               | `POST /api/spots`         | `GET /api/spots`, `GET /api/spots/:id`                              | `PUT /api/spots/:id`                             | `DELETE /api/spots/:id`  |
| `restaurants` | **3,334** kitchens                     | seed script               | `GET /api/restaurants`, `/:id`, `/suggest`, `/insights`, `/heatmap` | seed script                                      | seed script              |
| `inspections` | **34,495** inspections (2023 to today) | seed script               | inside each restaurant report                                       | seed script                                      | seed script              |
| `users`       | one per account                        | `POST /api/auth/register` | `GET /api/auth/me`                                                  | `POST /api/auth/verify`                          | n/a                      |
| `sessions`    | sign-in sessions (connect-mongo)       | on sign-in                | every request                                                       | on activity                                      | on sign-out              |

`npm run seed` downloads the inspection records from Analyze Boston, decodes and scores them, and
loads the `restaurants` and `inspections` collections: 37,829 records, well over the 1,000-record
requirement.

## Instructions to build

Requirements: **Node.js 20.19 or newer** and a MongoDB database (a free Atlas cluster works).

```bash
git clone https://github.com/Harshiacchu/Back_of_House.git
cd Back_of_House
npm install                          # installs root, backend and frontend (npm workspaces)
cp backend/.env.example backend/.env # then fill in the values below
npm run seed                         # downloads Boston's inspections and loads MongoDB (a few minutes)
npm run dev                          # API on http://localhost:3000, app on http://localhost:5173
```

Environment variables, in `backend/.env` (never commit the real file):

| Variable                     | Required | What it is                                                                                         |
| ---------------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `MONGODB_URI`                | yes      | MongoDB connection string                                                                          |
| `SESSION_SECRET`             | yes      | Any long random string                                                                             |
| `DB_NAME`                    | no       | Database name (default `back_of_house`)                                                            |
| `PORT`                       | no       | API port (default `3000`)                                                                          |
| `BREVO_API_KEY`, `MAIL_FROM` | no       | Send sign-up codes by email. Without them, codes print in the backend terminal.                    |
| `GOOGLE_PLACES_API_KEY`      | no       | Google ratings and reviews; enable **Places API (New)** for the key. Without it the section hides. |
| `GOOGLE_PLACES_DAILY_LIMIT`  | no       | Cap on Google calls per day, to stay in the free tier (default `300`)                              |

Production build (what the deployed server runs):

```bash
npm run build   # builds frontend/dist
npm start       # Express serves the API and the React build on PORT
```

### Deploying (Render)

The live app runs on Render as one web service: Express serves both the API and the React build.
[`render.yaml`](render.yaml) records the setup, so **New → Blueprint** recreates it: pick this
repo, then enter `MONGODB_URI` and, optionally, the email and Google keys in the dashboard.
`SESSION_SECRET` is generated for you. Run `npm run seed` once against the production database.

### Scripts (run from the repo root)

| Command                    | What it does                                                     |
| -------------------------- | ---------------------------------------------------------------- |
| `npm run dev`              | Backend in watch mode and the Vite dev server                    |
| `npm run build`            | Production build of the React app                                |
| `npm start`                | Start Express (serves the API and the built app)                 |
| `npm run seed`             | Download, decode and load the inspection data                    |
| `npm run lint`             | ESLint across backend and frontend, Prettier included            |
| `npm run format`           | Format everything with Prettier                                  |
| `npm test`                 | Unit tests (scoring, validation, middleware, passport, map math) |
| `npm run test:integration` | API tests against a separate MongoDB test database               |
| `npm run check`            | Lint, Prettier check and unit tests (also runs in CI)            |

## Quality

- **ESLint** ([`eslint.config.js`](eslint.config.js)): about 60 correctness and best-practice
  rules, React and JSX, the rules of hooks, jsx-a11y accessibility rules, PropTypes on every
  component, and Prettier formatting reported as lint errors. The repo lints with 0 errors.
- **Prettier** ([`.prettierrc`](.prettierrc)) formats every file; CI fails on unformatted code.
- **Accessibility:** axe-core reports 0 violations (WCAG 2.2 AA plus best practice) on every page,
  in both themes, signed in and out, with forms, confirms and the tour open. Every feature works
  with the keyboard alone.
- **Tests:** 38 unit tests and 10 API integration tests; CI runs the checks on every pull request.

## Design, accessibility and usability

Full details, with the mockups, are in [docs/DESIGN.md](docs/DESIGN.md).

- **Design** ([§5](docs/DESIGN.md#5-visual-design-system)): the homepage reads as one trip across
  Boston (a flyover, a departures board, a boarding pass, postcards and a passport), and every
  page shares the same header, map motif and copper route line. The main answer sits top-left on
  every page and spacing follows one scale. **Copper** is for approve and primary actions, an
  **outlined neutral** button for cancel, **red** only for delete, and green, amber and red only
  for severity. Fraunces headings pair with Inter text. Day and night themes each have their own
  tuned palette.
- **Accessibility** ([§6](docs/DESIGN.md#6-accessibility)): semantic HTML in reading order, one
  `h1` per page, labelled inputs, visible focus, focus moved into forms and confirms and back,
  live announcements after saves and deletes, and reduced-motion support.
- **Usability** ([§7](docs/DESIGN.md#7-usability-study)): moderated think-aloud sessions with
  three participants per author. Each finding is listed with its priority and the change it led
  to.

## Project structure

```
Back_of_House/
├── backend/                    Express API (own package.json)
│   ├── scripts/                data seeding (Analyze Boston → MongoDB) and the Boston map builder
│   ├── src/
│   │   ├── config/             environment, Passport, sessions
│   │   ├── db/                 connection, collection names, indexes
│   │   ├── features/           one folder per feature: routes + repository + validation
│   │   │   ├── auth/ restaurants/ visits/   (Harshitha)
│   │   │   └── polls/ spots/                (Ayush)
│   │   ├── lib/                errors, validation, cache, logger, mailer
│   │   ├── middleware/         requireAuth, rate limits, request log, error handler
│   │   ├── routes.js           mounts every feature under /api
│   │   ├── app.js              builds the Express app
│   │   └── server.js           entry point
│   └── test/                   unit and integration tests
├── frontend/                   React app (own package.json)
│   ├── src/
│   │   ├── api/                Fetch wrappers, one file per feature
│   │   ├── components/         shared components, each with its own CSS file
│   │   ├── context/ hooks/     auth and theme state, reusable hooks
│   │   ├── features/           intro · auth · restaurants · insights · visits · polls · spots
│   │   │                       (each with components/ and pages/, CSS next to each component)
│   │   ├── pages/              Not Found
│   │   ├── styles/             design tokens (variables.css) and global styles
│   │   └── utils/              formatting, severity and share-card helpers
│   └── test/                   unit tests for the map and passport logic
└── docs/                       design document, project plan, mockups, task logs
```

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the work split, data model and API contract,
and [docs/tasks/](docs/tasks/) for each author's progress.

## License

[MIT](LICENSE) © 2026 Harshitha Seetharaman and Ayush Nimeshkumar Patel

Photos, data and fonts are under their own licenses: see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
