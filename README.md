# Job Tracker + JD Match Analyzer

A personal job-hunt command center: track every application in one place, and
paste any job description (JD) to instantly see how well your skills match it —
score, matched skills, missing skills, and what to learn next.

**Live demo:** https://aryan2811-hub.github.io/job-tracker-jd-match/

> Built by Aryan Upadhyay, a B.Tech CSE '27 student applying for software
> engineering internships. After sending 100+ applications across LinkedIn,
> Naukri, Wellfound and company portals, tracking them in scattered
> spreadsheets stopped working — so I built this.

## Features

### Dashboard
- Total applications, Applied / Interview / Offer / Rejected counts
- Response rate (how many applications got any reply)
- Status donut chart and applications-per-week bar chart (pure SVG/CSS, no chart library)

### Application tracker
- Add / edit / delete applications: company, role, location, work type
  (Remote / Hybrid / On-site), salary or stipend, status
  (Saved / Applied / Interview / Offer / Rejected), date applied, job link, notes
- **List view** and **Kanban board view** (drag cards between status columns,
  or use the status dropdown on each card)
- Search, filter by status, sort by date / company / match score
- Data persists in `localStorage` — no account, no backend, works offline after load

### JD Match Analyzer
- Paste a job description and get a **match score %**, matched skills,
  missing skills, a verdict (Strong / Good / Stretch) and simple suggestions
- Editable **My Skills** profile, pre-filled with my real skills
- Save an analysis (score + missing skills) directly onto an application card

### Data tools
- Export / import JSON (backup or move between devices)
- Export CSV (open in Excel / Google Sheets)
- Ships with 6 clearly-labelled generic sample applications so the UI is alive
  on first open — one click on **Clear sample data** removes them

## Tech stack

| Layer | Choice |
|---|---|
| UI | React 18 + Vite (JavaScript) |
| Styling | Plain CSS — dark theme, one accent gradient, responsive |
| Storage | Browser `localStorage` |
| Charts | Hand-built SVG donut + CSS bars (no chart library) |
| Tests | Node's built-in test runner (`node --test`) |
| Deployment | GitHub Pages via GitHub Actions (free) |

## How the JD matching works

Simple and explainable — no AI API, no black box:

1. **Skill dictionary** (`src/lib/skills.js`): 100+ common tech skills, each
   with aliases recruiters actually write — `JS → JavaScript`,
   `Node → Node.js`, `ML → Machine Learning`, `postgres → PostgreSQL`, and so on.
2. **Extraction** (`src/lib/match.js`): the JD text is scanned for every skill
   and alias using word-boundary matching, so *Java* does not falsely match
   inside *JavaScript*, and *Git* does not match inside *GitHub*.
3. **Scoring**: skills found in the JD are the "required" skills.
   `score = matched skills / required skills × 100`.
   75%+ is a Strong match, 50–74% Good, below that a Stretch.
4. **Suggestions**: the missing skills become a learning list, and the matched
   skills are the ones to lead your resume with for that role.

The matching logic is a pure JavaScript module with no React dependency, which
is why it can be unit-tested directly with Node.

## Screenshots

<!-- Add screenshots here after deployment, e.g.:
![Dashboard](docs/screenshot-dashboard.png)
![JD Match Analyzer](docs/screenshot-analyzer.png)
-->

_Screenshots coming soon._

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173/job-tracker-jd-match/).

## Build & test

```bash
npm test        # unit tests for the JD matching logic
npm run build   # production build into dist/
npm run preview # preview the production build locally
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs the
tests, builds the app, and deploys it to GitHub Pages for free.
(In repo Settings → Pages, set Source to **GitHub Actions** once.)

## Roadmap

- [ ] Follow-up reminders for applications with no reply in 7+ days
- [ ] Resume keyword suggestions from missing JD skills
- [ ] Interview prep notes per application
- [ ] Optional cloud sync so data follows you across devices

## Author

**Aryan Upadhyay** — B.Tech CSE '27, GLA University, Mathura

- GitHub: https://github.com/aryan2811-hub
- LinkedIn: https://www.linkedin.com/in/aryan-upadhyay-186466273/
- Portfolio: https://aryan2811-hub.github.io/aryan-upadhyay-portfolio/

## License

MIT — see [LICENSE](LICENSE).
