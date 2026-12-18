# MoneyWise 🪙 – Pocket Money & Savings Tracker

A browser-based money tracker for students (IAIB 2026 project). Record pocket money received and expenses, see where your money goes, and track progress toward a savings goal with a target date.

**Live app:** _paste your public link here_
**Demo video:** _paste your unlisted YouTube / Drive link here_

## Who it helps
Students who receive pocket money and want a clear picture of their spending, and a simple daily saving target for something they want to buy (for example, headphones by 31 January).

## Features

### Six required features
| # | Feature | How it works |
|---|---------|--------------|
| F1 | Add an entry | Form with date, money in/out, category, amount (₹) and optional note. Rejects blank fields, zero or negative amounts, invalid dates and future dates. |
| F2 | Saved history | All records shown newest first and stored in the browser (`localStorage`), so they remain after refresh or reopening. |
| F3 | Edit and delete | Each record can be edited or deleted (two-step delete). Totals, chart, goal progress and alerts update immediately. |
| F4 | Filter / search | Filter by category and date range, plus a search box over notes and categories. |
| F5 | Goal and dashboard | Set a goal name, target amount and date. Dashboard shows total received, total spent, balance, a spending-by-category donut chart and a goal progress bar. |
| F6 | Smart alerts | Live messages that change with the data (see below). |

### Smart alerts
- **Daily saving target:** "Save ₹55 a day to reach your goal in 20 days." Calculated from the amount still needed and the days remaining.
- **Category share:** "Snacks are 45% of your spending."
- **Inactive period:** warns when there have been no entries for 3 or more days.
- **Weekly comparison:** compares spending in the last 7 days (today plus the 6 days before) with the 7 days before that.
- Also shows messages when the goal is reached or the goal date has passed.

### Bonus extras (all four suggested ideas)
- **Monthly spending budget:** set a budget for the current month, see a progress bar, get alerts at 80% and when over budget, and see how much you can spend per day for the rest of the month.
- **No-spend streak:** counts consecutive days up to today with no expenses.
- **Savings milestones and badges:** badges for 25%, 50%, 75% of the goal and for reaching it, a first entry, 3-day and 7-day no-spend streaks, and staying within the monthly budget. Unearned badges show as locked.
- **Money coach:** practical next-step tips built from the student's own spending, goal and budget (for example, how much trimming the top category frees up each week, the daily amount the goal needs, and whether the month's pace fits the budget). It runs entirely in the browser with rules based on the user's data, so it needs no API key, account or internet connection.
- Extras beyond the list: last 7 days spending summary, dark mode toggle, and a "Load sample data" button (fictional data only) for quick demos.

## How the goal progress is calculated
Progress = current balance (money received − money spent) ÷ target amount. Amount still needed = target − balance. Daily saving = amount needed ÷ days left, rounded up.

## Project structure
```
index.html   – page structure and forms
style.css    – styling, responsive layout, light/dark themes
app.js       – data handling, validation, charts, alerts, storage
README.md    – this file
```

## Run it locally
No install, build step, account or server is needed. Open `index.html` in any modern browser.

## Deploy (free)
Push these files to a public GitHub repository, then enable **GitHub Pages** (Settings → Pages → deploy from the `main` branch, root folder). Test the link in an incognito window.

## Mobile and accessibility
- Responsive layout that works on small phone screens and laptops
- Large tap targets, labelled form fields, and a progress bar with ARIA attributes
- Follows the device's light or dark setting, with a manual toggle

## Tools and libraries used
- **AI tool:** Claude (Anthropic), used to help design and write the code
- **Libraries:** none. Plain HTML, CSS and JavaScript. The chart is drawn with inline SVG.
- **Storage:** browser `localStorage`
- **Hosting:** GitHub Pages (or your chosen host)

## Data and privacy
All data stays in your browser. There is no login, backend or tracking. Sample data is fictional. No passwords, API keys or secrets are included in this repository.

## Screenshots
_Add screenshots here (dashboard, add-entry form, history with filters, mobile view)._

## What I would add next
- Per-category budgets
- Export and import of data as CSV
- Recurring entries such as weekly pocket money
- Connecting the money coach to a language model through a small backend, keeping API keys off the public repo
