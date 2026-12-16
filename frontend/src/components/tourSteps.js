// The guided tour, in order. Each step lights up one real control.
//   path:    where the step happens (a RegExp on the pathname); `go` is where "Take me there" goes.
//   target:  CSS selector of the control to light up (none: the card sits in the middle).
//   action:  'click' waits for the visitor to press it, 'type' waits for them to type
//            `demo` into it, 'next' just explains. "Show me" does the action for them.
const ANY = /./;
const DETAIL = /^\/restaurants\/[^/]+$/;

export const TOUR_STEPS = [
  {
    path: /^\/$/,
    go: '/',
    title: 'Welcome aboard',
    body: 'A one-minute tour of Back of House. Each stop lights up a real button, and you press it. Stuck? “Show me” does it for you.',
  },
  {
    path: /^\/$/,
    go: '/',
    target: '[data-tour="flyover-play"]',
    action: 'click',
    title: 'Fly the city',
    body: 'Every light is a Boston kitchen, coloured by its latest inspection. Press this to pause or restart the flight between neighborhoods.',
  },
  {
    path: /^\/$/,
    go: '/',
    target: '[data-tour="flyover-jump"]',
    action: 'next',
    title: 'Jump anywhere',
    body: 'Pick a neighborhood here, or click a pin on the map, to fly straight to it.',
  },
  {
    path: ANY,
    target: '[data-tour="nav-/restaurants"]',
    action: 'click',
    title: 'Open Kitchen Reports',
    body: 'Every restaurant in the city, with its inspections decoded. Press Kitchen Reports.',
  },
  {
    path: /^\/restaurants$/,
    go: '/restaurants',
    target: '[data-tour="search"]',
    action: 'type',
    demo: 'pizza',
    title: 'Search a kitchen',
    body: 'Type a restaurant name, like “pizza”. Matches appear as you type; Enter shows them all below.',
  },
  {
    path: /^\/restaurants$/,
    go: '/restaurants',
    target: '[data-tour="trend-Improving"]',
    action: 'click',
    title: 'Filter by trend',
    body: 'Improving means the kitchen is getting cleaner over time. Press it to keep only those.',
  },
  {
    path: /^\/restaurants$/,
    go: '/restaurants',
    target: 'a.restaurant-card',
    action: 'click',
    title: 'Open a report',
    body: 'Each card is an inspection ticket: the score, the last few inspections and the trend. Press one to read the full report.',
  },
  {
    path: DETAIL,
    target: '[data-tour="report-verdict"]',
    action: 'next',
    title: 'The score',
    body: 'Problems weighed, not counted: 0 is spotless, 50 and up means pests or unsafe food temperatures.',
  },
  {
    path: DETAIL,
    target: '[data-tour="log-visit"]',
    action: 'next',
    title: 'Log your visit',
    body: 'Ate here? Log it with a review and earn this neighborhood’s stamp in your food passport. (You’ll sign in first.)',
  },
  {
    path: ANY,
    target: '[data-tour="nav-/insights"]',
    action: 'click',
    title: 'See the whole city',
    body: 'Insights compares every neighborhood. Press Insights.',
  },
  {
    path: /^\/insights$/,
    go: '/insights',
    target: '[data-tour="insights-ranking"]',
    action: 'next',
    title: 'Neighborhoods, ranked',
    body: 'Cleanest to messiest. Pick any neighborhood to list its kitchens.',
  },
  {
    path: ANY,
    target: '[data-tour="nav-/visits"]',
    action: 'next',
    title: 'Your Visit Log',
    body: 'Your meals, each pinned to the kitchen’s record that day, plus your food passport and travel chart.',
  },
  {
    path: ANY,
    target: '[data-tour="nav-/polls"]',
    action: 'next',
    title: 'Group Picks',
    body: 'Can’t agree where to eat? Put a few places to a vote and compare their kitchens side by side.',
  },
  {
    path: ANY,
    target: '[data-tour="nav-/spots"]',
    action: 'next',
    title: 'My Spots',
    body: 'Lists of places you love or want to try, each with today’s kitchen score.',
  },
  {
    path: ANY,
    target: '[data-tour="theme"]',
    action: 'click',
    title: 'Day or night',
    body: 'Press to switch between the day and night look. It remembers your choice.',
  },
  {
    path: ANY,
    title: 'Bon voyage',
    body: 'That’s the whole trip. Take the tour again any time from the button at the bottom of every page.',
  },
];
