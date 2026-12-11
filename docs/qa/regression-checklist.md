# Release regression checklist

Use the [test plan](test-plan.md) for scenario details and acceptance criteria. Record the full candidate SHA, production image ID and result evidence in the release report. For each item record passed, failed or not run. Give the reason and risk for every unrun item.

## Checks and build

- [ ] Verify CI results for the candidate SHA, including typecheck, lint, test, build, asset budgets, Playwright and both image architectures.
- [ ] Confirm engine coverage and check behavior and asset changes against the last released tag.
- [ ] Confirm the production image starts healthy with the documented default runtime user.

## Production behavior

- [ ] Exercise first setup, login failure/rate limit, logout, daily bonus, habits, tasks, quests, skills, commerce, stats and settings using temporary data.
- [ ] Upgrade from the previous release on the same throwaway storage. Compare existing records and exercise missing new settings such as the avatar choice.
- [ ] Restart and verify records and account access. Check RESET_AUTH on a separate temporary instance.
- [ ] Use the Compose PUID/GID settings with custom IDs and writable temporary storage. Check the process and SQLite IDs, create data in the UI, restart and verify the data.
- [ ] Check the production game-day boundary with a shifted clock and a non-default time zone, plus the absence of optional services.
- [ ] Exercise empty states, slow or unavailable server, invalid input and double submissions.

## Visual and accessibility

- [ ] Use the official Playwright container matching the lockfile. Compare the dashboard and all new or changed views to the approved designs at 390 px and around 1366 px, in all four themes. Include empty and populated data, long names and multiple cards per list.
- [ ] Open every screenshot and inspect text, contrast, illustrations, horizontal overflow, overlap and clipping. For fixed navigation and sticky controls, also inspect the first viewport and the scrolled state. Verify illustrations have decoded and painted before capture.
- [ ] Check keyboard navigation and dialogs, run the axe scenarios in the test plan and verify live announcements with a screen reader where available.
- [ ] Attach overview and defect screenshots, link assigned bug tickets and hand off the verdict to the CTO.
