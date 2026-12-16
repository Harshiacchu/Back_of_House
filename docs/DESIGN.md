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

Mockups live in [`docs/mockups/`](mockups/). They are captured from the working app (day theme,
1280 px wide), using demo accounts for the three personas, so they show the design as built:
Fraunces headings and Inter text on warm paper, one copper accent for actions, and colour only
where it carries meaning (green / amber / red for severity, arrows for trajectory).

| Screen                | Persona | Mockup                                                   |
| --------------------- | ------- | -------------------------------------------------------- |
| Home + instructions   | Anyone  | [`home.png`](mockups/home.png)                           |
| Night theme           | Anyone  | [`home-dark.png`](mockups/home-dark.png)                 |
| Guided tour           | Anyone  | [`tour.png`](mockups/tour.png)                           |
| Sign in               | Anyone  | [`login.png`](mockups/login.png)                         |
| Sign up               | Anyone  | [`register.png`](mockups/register.png)                   |
| Email code            | Anyone  | [`verify.png`](mockups/verify.png)                       |
| Kitchen Reports       | Priya   | [`restaurants.png`](mockups/restaurants.png)             |
| Kitchen Weather       | Priya   | [`kitchen-weather.png`](mockups/kitchen-weather.png)     |
| Kitchen Report detail | Priya   | [`restaurant-detail.png`](mockups/restaurant-detail.png) |
| Google reviews        | Priya   | [`google-reviews.png`](mockups/google-reviews.png)       |
| Insights              | Priya   | [`insights.png`](mockups/insights.png)                   |
| Visit Log             | Dana    | [`visits.png`](mockups/visits.png)                       |
| Food passport         | Dana    | [`passport.png`](mockups/passport.png)                   |
| Travel chart          | Dana    | [`visits-taste-map.png`](mockups/visits-taste-map.png)   |
| Log a visit           | Dana    | [`visit-form.png`](mockups/visit-form.png)               |
| Group Picks           | Marcus  | [`polls.png`](mockups/polls.png)                         |
| Poll + comparison     | Priya   | [`poll-detail.png`](mockups/poll-detail.png)             |
| My Spots              | Dana    | [`spots.png`](mockups/spots.png)                         |
| Mobile                | Priya   | [`mobile.png`](mockups/mobile.png)                       |

### Home + instructions

The homepage is one trip across Boston. It opens on a flyover of the real city map, where every
light is a kitchen coloured by its latest inspection, and continues down the page as a departures
board (violation codes decoded), a boarding pass (how the score works), postcards (the features)
and a passport (where to start).

![Home page](mockups/home.png)

Every page has a tuned night theme; the toggle sits in the top bar.

![Home page, night theme](mockups/home-dark.png)

A first-visit guided tour lights up one real control at a time and waits for the visitor to use
it, or shows them with **Show me**. It can be restarted from the footer on every page.

![Guided tour](mockups/tour.png)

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

Below the inspection record, Google's rating and recent reviews sit beside a verdict that weighs
both, such as "Two sides of the story: solid reviews and a clean kitchen."

![Google reviews on a report](mockups/google-reviews.png)

Insights answers "how is the whole city doing?": headline numbers, key findings, where kitchens
are heading, neighborhoods ranked, and inspections over time.

![Insights](mockups/insights.png)

### Visit Log (story 3)

Dana's meals, each paired with what the kitchen's inspection record looked like on that day,
grouped by month. A stats row sums up the log, and "Share my 2026" turns it into a recap card.
Add, edit and delete visits from this page.

![Visit Log](mockups/visits.png)

Each review stamps its neighborhood in a food passport and earns seals such as First review and
Explorer.

![Food passport](mockups/passport.png)

The travel chart (Taste × Kitchen) plots every meal by rating and kitchen score. Picking a dot or a corner
(Keepers, Worth a second look, Clean but forgettable, Skip next time) filters the log and jumps
to that visit.

![Travel chart](mockups/visits-taste-map.png)

Logging a visit: pick the restaurant, then the date, dish, stars and review. A live preview shows
the passport stamp it will earn.

![Log a visit form](mockups/visit-form.png)

### Group Picks (stories 4 and 5)

Marcus's polls: the ones he created (with Edit and Delete) and the ones friends shared that he
voted in (view and vote only).

![Group Picks list](mockups/polls.png)

The shared poll page. Each candidate's severity, trend and last inspection sit side by side,
with live vote counts, who voted for what, and "Most votes" / "Cleanest kitchen" highlights.
The filled copper button marks the viewer's own pick, which they can change any time.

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
112 px), so gaps repeat instead of drifting: every page header sits 40 px above its first section,
and sections sit 24 px apart. Cards use `--color-surface`, rounded 18 to 28 px, a shade lighter
than the page background (`--color-bg`), so they lift off it without heavy borders.

**Colour.** The app reads like a city map of its kitchens, in two themes that swap colour tokens
only. **Day** is ivory paper (`--color-bg` `#f6f1e7`) with ink text; **night** is the flyover's
navy-black (`#0b1015`) with warm light text. The theme follows the system setting until the
visitor picks one with the toggle. One copper accent, taken from the route line on the homepage
map, marks actions. Apart from the neutrals, every colour carries meaning, and each role looks the
same on every page:

| Role              | Token                                           | Used for                                 |
| ----------------- | ----------------------------------------------- | ---------------------------------------- |
| Approve / primary | `--color-accent` (copper `#8a5320`, white text) | Save, Create, Sign in, Log a visit       |
| Secondary         | `.btn--secondary` (copper outline)              | Share, Copy link, Directions, Vote       |
| Cancel / neutral  | `.btn--ghost` (surface, grey outline)           | Cancel, Keep, Edit, Skip tour            |
| Destructive       | `--color-danger` (`#a8322a`, `.btn--danger`)    | "Yes, delete" in polls, lists and visits |
| Links             | `--color-link`                                  | Navigation inside text                   |
| Severity          | sage / amber / terracotta with a tinted fill    | Low, medium and high kitchen severity    |
| Trajectory        | sage / grey / terracotta with ↑ → ↓ arrows      | Improving, Steady, Slipping              |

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

**Results.** axe-core reports no violations on any page, in both themes, signed in and out, with
forms, confirms and the guided tour open. The earlier shared-style issues (one grey token below
4.5:1, one link without an underline) are fixed. Every feature was also run with the keyboard
alone, reaching each control only with Tab: search and suggestions, filters, reports, the visit
form, polls and votes, lists, the map controls and the tour. **Escape** closes the visit form and
returns focus to the button that opened it.

## 7. Usability study

### Method

Moderated, think-aloud sessions on the deployed site. Each author runs three participants who
had not used the app. Sessions ran over a video call with the participant sharing their screen;
audio, video and the screen were recorded with consent. The moderator read the introduction
script, asked the demographics questions (any could be skipped), then let the participant explore
each module, using the task scripts below as prompts.

Ayush's study ran in two rounds, so the second round tested the fixes from the first:

- **Round 1 (Rutul):** findings U1 to U5 were fixed and deployed (PRs #24 to #27).
- **Round 2 (Priya, Kunj):** findings U6 to U15, fixed in PRs #28 and #29.

**Script.** "We're testing the website, not you. Please think out loud: say what you're looking
for and what you expect to happen. There are no wrong answers, and you can stop at any time."

### Tasks

| #   | Task                                                                        | Success when                                  |
| --- | --------------------------------------------------------------------------- | --------------------------------------------- |
| T0  | First look at the home page without guidance                                | Says what the site is for                     |
| T1  | Find out how clean a chosen restaurant's kitchen is                         | Opens its report and reads the score or trend |
| T2  | Make an account and log a visit to a restaurant you've eaten at             | Visit appears in the Visit Log                |
| T3  | You and two friends can't decide on dinner. Start a poll with three places. | Poll created with 3 restaurants               |
| T4  | Send the poll to your friends, then vote                                    | Link copied; vote shows as "Your pick"        |
| T5  | Save two restaurants to a list, with a note on one                          | List shows both places and the note           |
| T6  | Using only the keyboard, delete that list                                   | List deleted without touching the mouse       |

### Measures

- What each participant did, said and struggled with in each module (from the notes and the
  recording).
- Post-test questionnaire on a 1 to 5 Likert scale: one rating per task (T1 to T6, sent as a
  short follow-up after the session), the overall effectiveness and ease, and final comments.
- Each finding is given a MoSCoW priority and traced to the change it led to.

### Participants

| ID  | Run by    | Background                                                                        | Recording                    |
| --- | --------- | --------------------------------------------------------------------------------- | ---------------------------- |
| P1  | Ayush     | Rutul: data science master's student, eats out 3 to 4 times a week                | https://youtu.be/MXNAbGE9Fto |
| P2  | Ayush     | Priya: plans large group hangouts                                                 | https://youtu.be/8R1KhjxEQRc |
| P3  | Ayush     | Kunj: lives alone, eats out about 4 times a week, plans with friends twice a week | https://youtu.be/KAYf18azk1A |
| P4  | Harshitha | See Harshitha's report                                                            |                              |
| P5  | Harshitha | See Harshitha's report                                                            |                              |
| P6  | Harshitha | See Harshitha's report                                                            |                              |

### Results

| Participant | Overall rating (1-5) | First confusion                              | Liked most                        |
| ----------- | -------------------- | -------------------------------------------- | --------------------------------- |
| Rutul       | Effective 4, easy 4  | Green bar on a failed inspection; dot sizes  | Not stated                        |
| Priya       | 4.5                  | Score read like a decimal or a temperature   | Official data source; Group Picks |
| Kunj        | 4.5                  | Dot meaning on the map; filters vs. the list | Map timeline playback             |

Per-task ratings (1-5):

| Task | Rutul | Priya | Kunj | Mean |
| ---- | ----- | ----- | ---- | ---- |
| T1   | 4     | 4.5   | 4.5  | 4.33 |
| T2   | 5     | 4.5   | 4.5  | 4.67 |
| T3   | 5     | 4.5   | 5    | 4.83 |
| T4   | 5     | 5     | 5    | 5.00 |
| T5   | 4.5   | 4.5   | 4.5  | 4.50 |
| T6   | 5     | 5     | 5    | 5.00 |

T1 (Kitchen Reports) scored lowest, which is where most findings came from.

All three worked through Kitchen Reports, Visit Log, Group Picks and My Spots. Every first
confusion was on Kitchen Reports (the map or the score).

### Findings and prioritisation

Priority: MoSCoW (Must, Should, Could, Won't).

| #   | Finding (who)                                                          | Priority | Change made                                                                                                   |
| --- | ---------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| U1  | A failed inspection drawn as a green bar looked contradictory (Rutul)  | Must     | ✕ mark and key on failed bars; minor-issue fails explained (#26). Not a data bug: 59% of fails score under 20 |
| U2  | Raw inspection dates were slow to read (Rutul)                         | Should   | Relative time ("39 days ago") with the exact date beside it (#24)                                             |
| U3  | Blue map dots did not read as "concern" (Rutul)                        | Should   | Severity red on the map, legend and hotspot counts (#25)                                                      |
| U4  | Bigger dots looked worse but only meant more inspections (Rutul, Kunj) | Should   | Lead text explains size; concern rates such as "19 of 102 (19%)" (#25)                                        |
| U5  | "Share report" only made an image (Rutul)                              | Could    | The share sheet sends the link too; Copy link button (#27)                                                    |
| U6  | "G" with Beacon Hill selected showed no suggestions (Kunj)             | Must     | Autocomplete from one letter, inside the chosen neighborhood (#29)                                            |
| U7  | Filters and the list felt like separate sections (Kunj)                | Must     | Filters and results in one block; count names the neighborhood; Show all button (#29)                         |
| U8  | The score read like a decimal or a temperature (Priya)                 | Must     | Score tiles read "18/100" (#29)                                                                               |
| U9  | The map only showed the worst areas (Kunj)                             | Should   | "Cleanest this quarter" list (#29)                                                                            |
| U10 | Only one vote per person in a poll (Kunj)                              | Should   | Vote for several places, tap again to take a vote back (#28)                                                  |
| U11 | No way to get directions from a report (Priya)                         | Should   | Directions button opens Google Maps (#29)                                                                     |
| U12 | Not checked on a phone (Priya)                                         | Should   | Checked at 390 px; nav and trend filter fixed (#29)                                                           |
| U13 | Landing-page text looked off-centre (Priya)                            | Could    | Closing steps centred under the centred heading (#29)                                                         |
| U14 | Search by cuisine (Priya)                                              | Won't    | The city data has no cuisine field                                                                            |
| U15 | Open or closed status (Priya)                                          | Won't    | The data has no opening hours                                                                                 |

### Changes after the study

Every Must and Should above was built, merged and deployed: PRs #24 to #29. The contrast fixes
found while re-checking those changes are in #30 (axe: 0 violations on every page, in both
themes).

### Limitations

Three participants per author, all students on laptops, so this says little about older users.
Moderated sessions can make people try harder than they would at home, and the two Won't items
need data the city does not publish.
