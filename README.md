# QueryLens · SQL execution studio

QueryLens is an offline, browser based SQL studio for exploring CSV files. It runs a small read only SQL engine locally and visualizes the engine's execution snapshots. The editor stays editable; there is no automatic code typing animation.

## Run locally

Open `public/index.html` in Brave or Chrome, or serve the project with any static HTTP server. For example, from the project root:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/public/`. No install, account, database, API key, or build step is required. Keep all files in `public/` together. The provided sample data is `examples/students.csv`.

## Demo script

1. Select **Run query**. The sample starts with 8 rows, then filters to 6 by marks and 5 by attendance, sorts the passing rows, and projects the selected columns. Pause, step, replay, or skip the trace.
2. Select **Excluded**. Aryan (85 marks, 72% attendance) fails the attendance threshold; Kabir and Aman fail marks.
3. Select **What if**, raise marks from 75 to 80, and apply to SQL. Priya, Meera, and Isha remain. Unrelated unsaved SQL edits are preserved when applying a changed threshold to the current editor text.
4. Import `examples/students.csv` or a local UTF-8 CSV. Try the query below, then export results as CSV.

```sql
SELECT name, marks FROM data
WHERE marks >= 80
ORDER BY marks DESC
LIMIT 2
```

It returns Priya and Meera in the sample data. Reloading clears imported data and edits.

## Architecture

- `public/index.html` is the offline entry point and loads classic scripts without a framework.
- `public/engine.js` parses CSV and the supported SQL subset, returning results and optional execution snapshots.
- `public/studio.js` manages import, editor, themes, results, excluded records, What-if, pagination, and CSV export.
- `public/execution.js` renders and controls the SQL execution trace.
- `public/wave.js` animates the header background. `public/demo.js` holds the separate motion demo.
- `reference/QueryLens-Execution.html` is the approved visual reference.

The trace visualizes this project's JavaScript engine. It shows a window of up to eight rows per stage (and a subset of columns); the result table contains full query results and paginates at 25 rows.

## SQL and data limits

Supported SQL: `SELECT *` or named columns, `FROM data`, comparisons joined by `AND`, one `ORDER BY` column, and `LIMIT`. Text literals use single quotes; column names with spaces use double quotes. Numeric comparisons convert nonblank cells to numbers. Blank values fail filters and sort last. Sorting uses numeric order when all nonblank keys are numeric; text order follows the browser locale.

Joins, `OR`, aggregate functions, subqueries, and writes are unsupported. CSV imports are UTF-8, up to 2 MiB, 10,000 records, and 80 columns. Duplicate or empty headers and malformed quoting are rejected. Data stays in the browser tab. Export prefixes formula-like values with an apostrophe.

## Verification record

- `node --test tests/engine.test.cjs`: 24 passed, 0 failed.
- `node --check public/studio.js`: passed.
- Browser-verified: sample execution and controls; edited SQL with Ctrl+Enter; CSV import/export/re-import; quoted commas, embedded newlines, Unicode and empty fields; 30-row pagination; What-if threshold application; error recovery; and no horizontal overflow at 375, 768, and 1440 CSS pixels. No console warnings or errors were observed.
- Screenshots were not captured.

## Static handoff

`public/` is the static output directory and has no build step. For Cloudflare Pages, set the output directory to `public`. Hosting is not configured; there is no live URL. Keep synthetic examples only and do not include personal CSV files. Validate the final deployment in a real browser before publishing.

