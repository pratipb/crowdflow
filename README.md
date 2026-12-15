# CrowdFlow

CrowdFlow is a real-time crowd management dashboard built with Angular 21. It connects to a live backend via REST and WebSocket to monitor venue occupancy, track crowd demographics, and surface entry/exit records — giving operators an at-a-glance view of who is inside, how long they have been there, and where congestion is building.

## Getting started

```bash
npm install
ng serve
```

Open `http://localhost:4200` in your browser. The app will hot-reload on file changes.

## Login

Use the credentials provided by your system administrator. The app authenticates against the configured API and stores the session token in `sessionStorage` (cleared on logout or token expiry).

## Features

- **Live occupancy** — real-time people count via WebSocket, colour-coded by threshold (safe / warn / alert)
- **Today's footfall** — total entries for the selected date range
- **Average dwell time** — mean visit duration across all entries
- **Occupancy timeline** — line chart of occupancy over time with quick filters (Today / Last 2 Days / Last 7 Days / Last 30 Days) and a custom date range picker
- **Demographics** — gender trend (line) and gender split (doughnut) charts
- **Crowd entries table** — paginated, sortable table with per-column filters (name, gender, zone, severity, entry time) and date range filtering; sticky headers; mobile card layout
- **Real-time alerts** — bell icon with unread badge, virtual-scrolled notification list, clear-all, and outside-click dismiss
- **Security** — math captcha after 5 consecutive failed login attempts; automatic logout on 401/403; token validation on tab resume

## Build

```bash
# Production build
ng build

# GitHub Pages (replace <repo-name> with your repository name)
ng build --base-href /<repo-name>/
```

Output is written to `dist/crowd-mgmt/browser/`.
