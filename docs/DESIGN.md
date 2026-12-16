# Back of House: Design Document

## 1. Project description

Boston publishes every restaurant health inspection, but the data is buried in cryptic violation
codes that nobody reads. Back of House turns it into something diners can actually use. Each
restaurant gets a plain-English kitchen report that decodes its violations, a severity score that
separates serious issues (pests, food temperature) from minor ones (missing signage), and a
trajectory showing whether the kitchen is **Improving**, **Steady**, or **Slipping** over time.
Users can keep a personal visit log that shows what a kitchen's inspection record looked like when
they ate there, and friends can create "Where are we eating?" polls with a side-by-side kitchen
comparison to decide together.

The database is seeded with 1,000+ real records from the City of Boston Food Establishment
Inspections dataset (Analyze Boston).

## 2. User personas

### Priya, grad student

Lives near campus and eats out several times a week. She wants to know how clean a kitchen really
is, not just whether it passed.

### Marcus, the group organizer

Always the one organizing group dinners. He wants an easy way to get everyone to agree on a place
that is actually safe.

### Dana, food blogger

Tracks where she has eaten and wants to see whether those kitchens are getting better or worse
over time.

## 3. User stories

### Kitchen Reports & Visit Log (Harshitha Seetharaman)

1. As **Priya**, I want to search and filter Boston restaurants by name, neighborhood, and
   trajectory (Improving/Steady/Slipping) so that I can find places near me with clean kitchens.
2. As **Priya**, I want to open a restaurant and see its violations decoded into plain English, its
   severity score, and its trajectory so that I can understand how serious its issues really are.
3. As **Dana**, I want to add, edit, and delete entries in my visit log (date, dish, rating, notes)
   and see the kitchen's inspection status at the time of each visit so that I can keep track of
   where I have eaten and how safe it was.

### Group Picks & My Spots (Ayush Nimeshkumar Patel)

4. As **Marcus**, I want to create, edit, and delete "Where are we eating?" polls with a few
   candidate restaurants so that my friends and I can decide together.
5. As **Marcus**, I want to share a poll link so my friends can log in, vote once each, and see a
   side-by-side comparison of each restaurant's severity score and trajectory so that we pick a
   place everyone trusts.
6. As **Dana**, I want to create, edit, and delete personal "My Spots" lists with notes so that I
   can organize restaurants I like or want to try.

## 4. Design mockups

Mockups live in [`docs/mockups/`](mockups/). They are captured from the working app, using demo
accounts for the three personas, so they show the design as built: system type, near-black text
on white and light grey, one blue for actions, and colour only where it carries meaning
(green / orange / red for severity, arrows for trajectory).

| Screen                | Persona | Mockup                                                   |
| --------------------- | ------- | -------------------------------------------------------- |
| Home + instructions   | Anyone  | [`home.png`](mockups/home.png)                           |
| Sign in               | Anyone  | [`login.png`](mockups/login.png)                         |
| Sign up               | Anyone  | [`register.png`](mockups/register.png)                   |
| Email code            | Anyone  | [`verify.png`](mockups/verify.png)                       |
| Kitchen Reports       | Priya   | [`restaurants.png`](mockups/restaurants.png)             |
| Kitchen Weather       | Priya   | [`kitchen-weather.png`](mockups/kitchen-weather.png)     |
| Kitchen Report detail | Priya   | [`restaurant-detail.png`](mockups/restaurant-detail.png) |
| Visit Log             | Dana    | [`visits.png`](mockups/visits.png)                       |
| Taste × Kitchen map   | Dana    | [`visits-taste-map.png`](mockups/visits-taste-map.png)   |
| Log a visit           | Dana    | [`visit-form.png`](mockups/visit-form.png)               |
| Group Picks           | Marcus  | [`polls.png`](mockups/polls.png)                         |
| Poll + comparison     | Priya   | [`poll-detail.png`](mockups/poll-detail.png)             |
| My Spots              | Dana    | [`spots.png`](mockups/spots.png)                         |
| Mobile                | Priya   | [`mobile.png`](mockups/mobile.png)                       |

### Home + instructions

The product-page intro: what Back of House does and where to start.

![Home page](mockups/home.png)

### Sign in and sign up

Email and password. A new account gets a 6-digit code by email before its first sign-in.

![Sign in](mockups/login.png)

![Sign up](mockups/register.png)

![Email code](mockups/verify.png)

### Kitchen Reports (stories 1 and 2)

Priya searches by name and filters by neighborhood and trajectory. Each card shows the headline
severity score and whether the kitchen is Improving, Steady or Slipping.

![Kitchen Reports search](mockups/restaurants.png)

Kitchen Weather, above the search: a dot map of Boston showing where inspectors found concerns
each quarter since 2023. Press play to watch it change, or pick a neighborhood to list its
kitchens below.

![Kitchen Weather map](mockups/kitchen-weather.png)

Opening a restaurant shows its severity meter, the trajectory chart of recent inspections, and
every violation decoded into plain English.

![Kitchen Report detail](mockups/restaurant-detail.png)

### Visit Log (story 3)

Dana's meals, each paired with what the kitchen's inspection record looked like on that day,
grouped by month. A stats row sums up the log, and "Share my 2026" turns it into a recap card.
Add, edit and delete visits from this page.

![Visit Log](mockups/visits.png)

The Taste × Kitchen map plots every meal by rating and kitchen score. Picking a dot or a corner
(Keepers, Worth a second look, Clean but forgettable, Skip next time) filters the log and jumps
to that visit.

![Taste × Kitchen map](mockups/visits-taste-map.png)

Logging a visit: pick the restaurant, then the date, dish, stars and notes.

![Log a visit form](mockups/visit-form.png)

### Group Picks (stories 4 and 5)

Marcus's polls: the ones he created (with Edit and Delete) and the ones friends shared that he
voted in (view and vote only).

![Group Picks list](mockups/polls.png)

The shared poll page. Each candidate's severity, trend and last inspection sit side by side,
with live vote counts, who voted for what, and "Most votes" / "Cleanest kitchen" highlights.
The blue outline marks the viewer's own vote, which they can change any time.

![Poll with side-by-side comparison](mockups/poll-detail.png)

### My Spots (story 6)

Dana's personal lists with a note on each restaurant and today's kitchen score next to it.
Create, edit (rename, add, remove, change notes) and delete lists.

![My Spots](mockups/spots.png)

### Mobile

Every page is responsive. On a phone the comparison columns stack into one column.

<img src="mockups/mobile.png" alt="Poll page on a phone" width="320">

## 5. Visual design system

**Hierarchy.** Every page opens with the same `PageHeader` in the top-left corner: a large bold
title, a one-line lead, and the page's main action (for example **+ New poll**) on the same row.
Next comes the content that answers the page's question, such as the kitchen score, the vote
comparison or your lists. Secondary information (dates, counts, footnotes) is smaller and grey.
On a restaurant report, the severity score and trajectory sit above the violation list because
they answer "is this kitchen clean?" at a glance.

**Alignment and spacing.** Content sits in one centred column (`--content-width`, 1200 px) with
left-aligned text. Spacing comes from a seven-step scale (`--space-1` to `--space-7`, 4 px to
112 px), so gaps repeat instead of drifting. Cards use `--color-surface`, rounded 18 to 28 px,
on the page background (`--color-bg`).

**Colour.** The app reads like a city map of its kitchens, in two themes that swap colour tokens
only. **Day** is ivory paper (`--color-bg` `#f6f1e7`) with ink text; **night** is the flyover's
navy-black (`#0b1015`) with warm light text. The theme follows the system setting until the
visitor picks one with the toggle. Apart from the neutrals, every colour carries meaning:

| Role               | Token                                        | Used for                                 |
| ------------------ | -------------------------------------------- | ---------------------------------------- |
| Approve / primary  | `--color-accent` (copper `#8a5320`)          | Save, Create, Vote, Share                |
| Cancel / secondary | `.btn--ghost` (surface, grey outline)        | Cancel, Keep, Edit                       |
| Destructive        | `--color-danger` (`#a8322a`, `.btn--danger`) | "Yes, delete" in polls, lists and visits |
| Links              | `--color-link`                               | Navigation inside text                   |
| Severity           | sage / amber / terracotta with a tinted fill | Low, medium and high kitchen severity    |
| Trajectory         | sage / grey / terracotta with ↑ → ↓ arrows   | Improving, Steady, Slipping              |

Small grey text uses `--color-text-tertiary` (`#645e54` by day, `#a99f90` by night), and
`--color-text-tertiary-on-dark` on dark panels and share cards, so it stays at 4.5:1 or more on
every surface.

Colour never carries meaning alone: severity badges also print the score and a word, and
trajectory badges print an arrow and a label.

**Typography.** Display headings use **Fraunces**, a soft serif with a menu-card feel that fits a
food app. Body and interface text use **Inter**, a screen-optimised sans-serif. The pairing
contrasts a serif with a sans-serif, with Inter's tall x-height keeping dense inspection details
readable. Numbers use tabular figures so scores and vote counts line up.

## 6. Accessibility

Checked with axe-core (WCAG 2.1 A/AA plus best practice) on every route, signed in and signed
out, with forms open, plus a keyboard-only pass and VoiceOver.

**Keyboard.** Everything is a native `<button>`, `<a>`, `<input>`, `<select>` or `<details>`, so
it is reachable with Tab and works with Enter or Space. A **Skip to content** link is the first
tab stop. Focus is visible everywhere (`:focus-visible` outline). Focus is managed when the page
changes under you:

- Opening a form moves focus to its first field. **Cancel** or **Save** returns focus to the
  button that opened it.
- **Delete** moves focus to the **Yes, delete** confirm, which announces its question
  (`aria-describedby`). **Keep** returns focus to **Delete**.
- After a delete, focus moves to the page's main action and a live region announces
  "Poll deleted." / "List deleted.".

**Semantics.** One `<h1>` per page, then `<h2>` for each card, form or comparison column, in DOM
order. Landmarks: `header`/`nav`, `main`, `footer`. Every input has a `<label>`. Decorative
images use `alt=""`. Vote buttons read "Vote for this: _restaurant_" so the spoken name matches
the visible label.

**Results.** Group Picks and My Spots pass axe with no violations. The remaining shared-style
issues (one grey token below 4.5:1, one link without an underline) are listed with fixes in
[`docs/tasks/ayush.md`](tasks/ayush.md#requests-for-harshitha).

## 7. Usability study

### Method

Moderated, think-aloud sessions on the deployed site, about 20 minutes each. Each of us ran three
participants (six in total) who had not seen the app. Participants used their own laptop; we
watched over video call or in person, recorded the screen with consent, and took notes. We gave
the tasks one at a time, did not help unless a participant was stuck for two minutes, and timed
each task.

**Script.** "We're testing the website, not you. Please think out loud: say what you're looking
for and what you expect to happen. There are no wrong answers."

### Tasks

| #   | Task                                                                           | Success when                                   |
| --- | ------------------------------------------------------------------------------ | ---------------------------------------------- |
| T1  | Find out whether _Union Oyster House_ has had any serious violations recently. | Opens its report and reads the severity / list |
| T2  | Make an account and log a visit to a restaurant you've eaten at.               | Visit appears in the Visit Log                 |
| T3  | You and two friends can't decide on dinner. Start a poll with three places.    | Poll created with 3 restaurants                |
| T4  | Send the poll to your friends, then vote for the cleanest kitchen.             | Link copied; vote shows as "Your pick"         |
| T5  | Save two restaurants to a "Date night" list with a note on one.                | List shows both places and the note            |
| T6  | Using only the keyboard (no mouse), delete the "Date night" list.              | List deleted without touching the mouse        |

### Measures

- **Completion** (completed / with help / failed), **time on task**, **errors** (wrong turns).
- After each task, a single ease question: "This task was easy" (1 = strongly disagree,
  5 = strongly agree).
- After the session, a short survey on the same 5-point Likert scale:
  1. I understood what the app is for from the home page.
  2. The kitchen report told me whether a restaurant is clean.
  3. Starting and sharing a poll was straightforward.
  4. I would use this to choose where to eat with friends.
  5. The design looked consistent and easy to read.
- Debrief: "What was confusing?", "What would you change first?", "Would you use this? Why?"

### Participants

| ID  | Run by    | Background | Date |
| --- | --------- | ---------- | ---- |
| P1  | Ayush     |            |      |
| P2  | Ayush     |            |      |
| P3  | Ayush     |            |      |
| P4  | Harshitha |            |      |
| P5  | Harshitha |            |      |
| P6  | Harshitha |            |      |

### Results

Completion (✓ completed, ~ with help, ✗ failed) and time in seconds:

| Task | P1  | P2  | P3  | P4  | P5  | P6  | Success rate | Median time | Mean ease (1-5) |
| ---- | --- | --- | --- | --- | --- | --- | ------------ | ----------- | --------------- |
| T1   |     |     |     |     |     |     |              |             |                 |
| T2   |     |     |     |     |     |     |              |             |                 |
| T3   |     |     |     |     |     |     |              |             |                 |
| T4   |     |     |     |     |     |     |              |             |                 |
| T5   |     |     |     |     |     |     |              |             |                 |
| T6   |     |     |     |     |     |     |              |             |                 |

Survey (mean of 6, 1-5): Q1 \_\_, Q2 \_\_, Q3 \_\_, Q4 \_\_, Q5 \_\_.

### Findings and prioritisation

Severity: 1 not a real problem, 2 cosmetic, 3 minor, 4 major, 5 critical. Priority: MoSCoW.

| #   | Finding (what we saw, how many participants) | Task | Severity | Priority | Change made |
| --- | -------------------------------------------- | ---- | -------- | -------- | ----------- |
| U1  |                                              |      |          |          |             |
| U2  |                                              |      |          |          |             |
| U3  |                                              |      |          |          |             |

### Changes after the study

For each **Must** and **Should**: what we changed, the commit or PR, and a before/after
screenshot.

### Limitations

Six participants, mostly students, on laptops, so this says little about older users or phone
use. Moderated sessions can make people try harder than they would at home (ecological validity),
and time on task doesn't capture whether people trusted the scores.
