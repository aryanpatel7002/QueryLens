# QueryLens implementation brief for Codex

You are working with Aryan Patel on an AI and Data Science portfolio project. Continue from the extracted working project. Read README.md, AGENTS.md and the tests. Open reference/QueryLens-Execution.html as the approved visual baseline. Work through these phases in order, implement and test each change, and keep a short record of what passed and what remains. Continue through local verification without stopping for routine approvals.

## Phase 1 — Establish a baseline

Run node --test tests/engine.test.cjs. Open public/index.html from disk and via a local static server. Check the console. Capture the first screen and execution view at 375, 768 and 1440 px. Compare against the reference. Record unavailable checks honestly. Keep the current local JavaScript engine, offline use, and plain HTML entry point for the first release. Avoid a framework rewrite. A Python implementation can be a separate future exercise.

## Phase 2 — Verify the main interaction

Keep the indigo wave, light and dark themes, data explorer, editor, results, Excluded, What if, SQL guide, CSV export and separate Motion demo. Preserve the layout. Do not add a typing animation. Run query and Ctrl+Enter should execute the editor text and play snapshots from that exact execution. Check FROM, individual conditions in order, sorting, LIMIT and final projection. Keep stable row IDs even for duplicate values. Explain that this visualizes our engine. Check Pause, Resume, previous, next, replay, skip and interruption by a new query. Old frames must never overwrite new results. Preserve reduced motion and keyboard access. Show counts and text alongside colors.

## Phase 3 — Validate data handling

Test custom CSVs with quoted commas, newlines, Unicode, empty numeric cells, malformed quotes, duplicate headings and ties. Keep files local. Use text nodes for user-supplied content. Keep the parser read-only with explicit errors for unsupported SQL. Confirm the visible query, exported rows and result count stay consistent when changing tabs. Preserve the user's unsaved edits when applying What if changes. Indicate that the trace is a window of up to eight rows. Test data above the 25-row page size. Keep documented input limits and avoid unnecessary dependencies.

## Phase 4 — Automate the demo

Add browser regression tests if a browser is available. Run the sample. Expect 8 → 6 → 5 rows. Aryan fails attendance, Kabir and Aman fail marks. Sorted names should be Priya, Meera, Isha, Riya, Dev. Raising the marks cutoff to 80 keeps Priya, Meera and Isha. Confirm the SQL editor accepts a new query, including SELECT name, marks FROM data WHERE marks >= 80 ORDER BY marks DESC LIMIT 2. Expect Priya and Meera. Import examples/students.csv, run the query, export, re-import and compare. Exercise mobile overflow, focus and error recovery. Document tests and fix issues without redesigning the UI.

## Phase 5 — Prepare handoff

Update README with real screenshots if available, architecture, sample SQL, known limitations and a short demo script. Prepare public/ as the static deployment directory. Keep examples synthetic. Do not publish, push to GitHub, connect accounts or enable billing without explicit user authorization. Never claim a live URL until verified. Finish with a brief Hinglish summary, local launch steps and the exact tests run.

