# English Learning Dashboard (React)

A React + Vite port of `english-dashboard.html`. Mirrors all of the original functionality:

- Student selector (Héctor / Ricardo), each with their own dashboard (progress bar, completed classes, total points, and star ratings for Reading/Speaking/Grammar/Vocabulary).
- Readings section per student, showing each saved reading together with any exercises linked to the same Lectura/Sesión.
- Password-protected admin panel (⚙️ button, password `marifer2025`) with three tabs:
  - **Clases**: register a class (student, lectura, sesión, star ratings, tasks) and view the full class history.
  - **Lecturas**: add/edit a reading (shared across both students).
  - **Ejercicios**: add an exercise linked to a lectura/sesión (shared across both students).
- All data is persisted to the browser's `localStorage` (same storage key as the original: `englishDashboardData`), so progress survives page reloads.

## Requirements

- [Node.js](https://nodejs.org/) 20+ and npm.

## Run it locally

```bash
cd english-dashboard-app
npm install
npm run dev
```

Then open the URL printed in the terminal (by default **http://localhost:5173**).

## Other commands

```bash
npm run build    # production build, output in dist/
npm run preview  # preview the production build locally
npm run lint     # lint the source with oxlint
```
