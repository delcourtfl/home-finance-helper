# home-finance-helper

Static dashboards (no build step) — serve the folder, e.g. `python3 -m http.server`, and open `index.html`.

- **Buy or Rent** (`#buy-vs-rent`): net worth of buying vs renting.
- **Salary & mobility** (`#salary`): public transport vs company car vs mobility budget vs cash raise (Belgian rules, simplified).
- **Savings & investments** (`#savings`): regulated savings, term account, ETF, pension savings, after Belgian taxes.
- **Household tax** (`#household-tax`): Belgian income tax of a couple/single, from gross to net and per tax bracket (children, marital quotient, tax reductions, special SS contribution, investment income).

## Structure

```
src/js/core/          generic: components, dashboard wiring, formatting, finance math
src/js/<dashboard>/   config.js (parameters + Chart.js config), calculations/ (pure), index.js (view mapping)
src/templates/        component HTML templates
```

Add a dashboard: create `src/js/<name>/`, export `init` via `dashboardModule({ id, parameterConfig, charts, compute })`,
add a `<section id="<name>">` with `<base-config-panel>` + `<base-chart name="...">` to `index.html`, register it in `app.js`.
