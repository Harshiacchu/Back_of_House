# Ayush: Group Picks & My Spots

Owner of this file: Ayush. Harshitha reads it; only Ayush edits it.
Estimate: **28 h** (Harshitha: 28 h). Tick tasks here as you finish them.

Already set up for you: `/api/polls` and `/api/spots` are mounted behind login in
`backend/src/routes.js`. `/polls`, `/polls/:id` and `/spots` are routed in `App.jsx` and linked
in the navbar. Your pages are empty shells. See `docs/PROJECT_PLAN.md` §1a for what you can import.

## Tasks

| ID  | Task                                                                                                                | Est. | Status |
| --- | ------------------------------------------------------------------------------------------------------------------- | ---- | ------ |
| A-1 | Polls CRUD API (`polls.routes/repository/validation`): creator-only edit/delete                                     | 4 h  | ✅     |
| A-2 | `POST /api/polls/:id/vote`: one vote per user (changeable); shareable `/polls/:id` link                             | 3 h  | ✅     |
| A-3 | `PollsPage` + `PollForm` + `PollCard` (pick 2–5 restaurants with `RestaurantPicker`)                                | 4 h  | ✅     |
| A-4 | `PollDetailPage`: voting + side-by-side comparison (severity, trajectory, last inspection) via `findSummariesByIds` | 5 h  | ✅     |
| A-5 | My Spots CRUD API (lists with items + notes)                                                                        | 3 h  | ✅     |
| A-6 | `SpotsPage` + `SpotListForm` + `SpotListCard`                                                                       | 4 h  | ✅     |
| A-7 | Deploy to Render (`render.yaml`), production env vars, run seed on prod DB                                          | 2 h  | ✅     |
| A-8 | Mockups for every screen in `docs/mockups/`; finish `docs/DESIGN.md`                                                | 3 h  | ✅     |

## Shared final tasks (my half)

- [x] F-A4 Remove unused code/stubs in my areas; `npm run check` clean
- [x] F-A1 README: screenshot, live link, video link
- [ ] F-A2 Edit the narrated video (both of us present): cut both recordings, captions if
      possible, upload as a **public** link
- [ ] F-A3 Record my part of the video
- [ ] F-A5 Peer review
- [ ] F-A6 Video script (3 to 5 minutes, who says what): the problem, Kitchen Reports and Visit Log
      (Harshitha), Group Picks and My Spots (Ayush), close. Both of us on camera. Share with
      Harshitha at least 2 days before the freeze
- [ ] F-A7 Presentation slides: problem, personas, the features, live-demo slot, tech stack
      (no Mongoose, axios or CORS; Passport auth), what we'd build next. Match the site's look

## Final project: design, accessibility and usability

| ID   | Task                                                                                      | Status |
| ---- | ----------------------------------------------------------------------------------------- | ------ |
| F-1  | "How it works" instructions on Group Picks and My Spots                                   | ✅     |
| F-2  | Keyboard focus: delete confirm, form open/close, status announcements; heading order      | ✅     |
| F-3  | Red (danger) delete confirm in polls and spots (needs `.btn--danger`, see requests)       | ✅     |
| F-4  | Vote button accessible name matches its visible text (axe `label-content-name-mismatch`)  | ✅     |
| F-5  | `render.yaml`; deploy to Render; seed the production database                             | ✅     |
| F-6  | `docs/DESIGN.md`: visual system, accessibility audit, usability study protocol and report | 🟡     |
| F-7  | Run 3 usability sessions (Ayush) and fill in the report                                   | ✅     |
| F-8  | README: screenshot, live link, video link, design/accessibility/usability section         | ✅     |
| F-9  | Session fixes: relative dates, map colour/rate, fail mark, share link, search, multi-vote | ✅     |
| F-10 | CI runs the unit tests (`npm test`)                                                       | ✅     |

**axe-core audit (local build, WCAG 2.1 AA + best practice, every route, signed in and out).**
0 violations on every route since PR #30 (contrast fixes) and Harshitha's R-1 to R-8 changes.

## Requests for Harshitha

_(Write here when you need something changed in Harshitha's files. She makes the change.)_

- `AuthProvider.jsx`: in dev (React StrictMode) the first `getMe` is aborted, but its `.catch` and
  `.finally` still run `setUser(null)` / `setLoading(false)`, so opening a private link directly
  (e.g. a shared `/polls/:id`) bounces to `/login` before the real `getMe` lands. Skip both when
  `controller.signal.aborted`. Production is unaffected (no StrictMode).

### Final project (rubric items in brackets). Ready-to-paste patches.

**R-1 Text contrast [axe 0 errors].** `#86868b` is 3.6:1 on white and 3.3:1 on `--color-bg-alt`.
It is the only `color-contrast` failure on most pages (footer, hints, scrubber, register note).

```css
/* styles/variables.css */
--color-text-tertiary: #6e6e73; /* was #86868b: now 5.1:1 on white, 4.7:1 on bg-alt */
```

Then two leftovers that are not the token:

- `features/intro/components/TrajectoryCard.css` `.trajectory-card__option`: text on the
  `--color-track` pill is 4.3:1. Use `color: var(--color-text);` (keep the pressed style).
- `features/restaurants/components/KitchenWeather.css` `.kitchen-weather__hotspot-count`:
  `--color-accent` on bg-alt is 4.3:1. Use `color: var(--color-link);`.

**R-2 Links in text [axe `link-in-text-block`].** The "Sign in" link in the register footer only
differs by colour. In `features/auth/components/AuthShell.css`:

```css
.auth-shell__footer a {
  text-decoration: underline;
}
```

**R-3 Approve/cancel colours [consistent colour palette].** Delete confirms are blue like Save.
Polls and spots already use `btn--danger` (F-3); it needs the style, and Visit Log should use it.

```css
/* styles/variables.css */
--color-danger: #c4001a;
--color-danger-hover: #a30016;

/* styles/global.css, after .btn--ghost */
.btn--danger {
  background: var(--color-danger);
  color: var(--color-on-dark);
}

.btn--danger:hover {
  background: var(--color-danger-hover);
}
```

`features/visits/components/VisitItem.jsx`: "Yes, delete" `btn--primary` → `btn--danger`.

**R-4 Typography [fonts other than the default, font pairing].** The stack starts with
`-apple-system`, so Macs render SF Pro (the system default) and Inter never loads there.
Pair a serif display face with Inter:

```html
<!-- index.html: replace the Google Fonts stylesheet href -->
https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap
```

```css
/* styles/variables.css */
--font-sans: 'Inter', system-ui, 'Helvetica Neue', Arial, sans-serif;
--font-display: 'Fraunces', Georgia, 'Times New Roman', serif;
```

Headings use `--font-display` already, so nothing else changes. Check the hero and the big score
numbers look right; Fraunces reads better at `letter-spacing: -0.015em` than `-0.025em`.

**R-5 Keyboard focus in Visit Log [whole app usable with the keyboard].** Same bug I fixed in
polls/spots: pressing Delete on a visit swaps the button for the confirm, so focus drops to
`<body>`. Copy the pattern from `features/spots/components/SpotListCard.jsx` (`toggleConfirm`,
`confirmRef`/`deleteRef`, `aria-describedby` on the confirm) into `VisitItem.jsx`, and the
`openForm`/`openerRef` pattern from `SpotsPage.jsx` into `VisitLogPage.jsx` (focus the first field
when the form opens, return focus to the opener on Cancel/Save).

**R-6 `.visually-hidden` [screen readers].** Add the missing resets in `styles/global.css`:

```css
.visually-hidden {
  /* existing rules, plus: */
  margin: -1px;
  padding: 0;
  border: 0;
}
```

**R-7 Usability report location [usability study].** `docs/` defaults to Harshitha in
CODEOWNERS. For now the protocol and report live in `docs/DESIGN.md` §7 (mine). If you'd rather
have a separate `docs/usability/` folder, add `/docs/usability/ @ayushp2207 @Harshiacchu`.

**R-8 `backend/.env.example`.** Google sign-in was removed, but the example still lists
`GOOGLE_CLIENT_ID/SECRET`. Remove those lines (leftover-code rubric item).

## Notes

-
