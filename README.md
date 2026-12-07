# Baki App — 3-Workout Rotation (v14)

**Your existing Baki App, with the revised schedule and the same exercise lists.** The seven-day home screen shows exercise counts and progress bars; tap any day to open its workout. All images, anatomy artwork, icons and offline support are bundled.

## New weekly schedule

| Day | Workout | Exercises | Sets × reps |
| --- | --- | ---: | --- |
| **Monday** | **Day 1 — Chest, Shoulders & Biceps** | **8** | 3 × 10 each |
| **Tuesday** | **Day 2 — Back & Triceps** | **6** | 3 × 10 each |
| **Wednesday** | **Day 3 — Legs & Abs** | **6** | 3 × 10 each |
| **Thursday** | **Recovery 🛌** | **0** | Sleep and recharge |
| **Friday** | **Day 1 — Chest, Shoulders & Biceps** | **8** | 3 × 10 each |
| **Saturday** | **Day 2 — Back & Triceps** | **6** | 3 × 10 each |
| **Sunday** | **Day 3 — Legs & Abs** | **6** | 3 × 10 each |

**Weekly total:** six workout sessions, 40 exercise checkboxes, 120 prescribed sets. Thursday is your sole recovery day. These are defaults; training volume can be adjusted under Settings and should be adapted to recovery.

## Exercise lists (unchanged)

**Day 1 (8):** Flat Barbell Bench Press; Incline Dumbbell Press; Assisted Dips (Machine); Chest Fly (Machine); Seated Dumbbell Shoulder Press (70°); Dumbbell Lateral Raises; Alternating Biceps Curls; Hammer Curls.

**Day 2 (6):** Lat Pulldown; Seated Cable Row; Wide-Grip Row (Smith Machine); Reverse Pec Deck; Rope Triceps Pushdown; Overhead Triceps Extension.

**Day 3 (6):** Goblet Squat; Romanian Deadlift; Lying Leg Curl (Machine); Standing Calf Raises; Decline Bench Crunch; Leg Raises (Machine).

## Updating your existing app on GitHub Pages

1. Open your current Baki App and go to **Settings → Export backup** before uploading a new version. The workout history is saved in your browser's local storage, not on GitHub.
2. Extract the ZIP file. Open your GitHub repository `BAKI-APP-My-workout-routine-` and select **Add file → Upload files**.
3. Upload the **contents** of this ZIP into the repository's **root**. Include the entire **`assets/`** folder to avoid missing pictures. Upload `index.html`, `app.js`, `app-data.js`, `app.css`, `sw.js`, `manifest.webmanifest` and all icons. Commit changes to `main`.
4. GitHub Pages should continue publishing from **main / (root)**. Visit `https://mervinsantosvisa1-spec.github.io/BAKI-APP-My-workout-routine-/`.
5. Reload in Safari or reopen the home-screen app. The service-worker cache has been versioned to v13 to update offline resources. **Do not clear website data** unless you have exported your history.

## Preserving history when the schedule changes

The app intentionally **reuses the v12 local-storage key**, preserving previous customised Day 1, Day 2 and Day 3 exercise lists and previously recorded sessions. When a recorded session belongs to a different workout than the new weekday assignment (for example, old Friday Day 3 versus new Friday Day 1), the old completed workout moves to **History → Previous schedule** rather than appearing under the wrong day's exercises. Other existing records remain available. No workout history is deleted by this migration.

Your prior seven-day anterior/posterior records are still retained separately as **Previous plan**, when accessible in the same browser context. Safari and an installed home-screen app can have separate browser storage; use the backup import/export options when needed.

## Features

- Minimal home screen: seven day cards, each with its workout title, count, completion percentage and red progress bar.
- Photo-style exercise illustrations and static highlighted-muscle diagrams included under `assets/`.
- Confirm before checking or unchecking an exercise, including from the detailed exercise view.
- Weekly/monthly/yearly progress, saved workout history, editing, export/import backup, Baki-inspired home-screen icon, and offline assets.
- No accounts, subscriptions or remote image requests required.

**Exercise pictures** are generated photo-style illustrations rather than verified exercise photographs. Muscle artwork is illustrative. A standard Smith machine does not perform conventional chest flies or lying leg curls; the selected workouts use dedicated machines for those movements.

## Version 14 addition — Thursday sleep icon

Thursday now displays a clear bed-and-sleeping-person symbol with red Zzz details on the seven-day dashboard. Tapping Thursday opens the recovery screen with a larger sleeping icon. The icon is an embedded SVG so it will not go missing after uploading to GitHub and works offline. All other workouts and history handling are unchanged.
