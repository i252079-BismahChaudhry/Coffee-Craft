# Coffee Craft — Group Contribution Log

**Team:** Rabbia Akhtar (25i-2523), Bismah Chaudhry (25i-2079), Hafza Naz (25i-2086), Section SE-3C
**Last updated:** 21 November 2026

> Facts below come from the Git history of `main` (commit authors, and merge commits with their authors) and from `docs/workflow-evidence.md`. Entries marked **"To fill"** are not recorded in the repository. Each member completes their own entries; they are not guessed. A decision that changes a PRD rule or the architecture is recorded in the PRD or an ADR, not here (ADR-002 Amendment 4).

## Summary

| Member | Slices led | PRs merged | Other contributions |
|---|---|---|---|
| Bismah Chaudhry | S-01, S-02, S-08 | #1, #3, #9 | ADR-002 Amendment 4 (`d20aa93`); D4 completeness check, `plan.md` v1.2 and v1.3, removal of `refrence image/` (`c104fe9`, `05da49b`, `d5d541a`). Owner of the GitHub repository. |
| Rabbia Akhtar | S-03, S-04, S-09, S-10 | #2, #5, #10 | Resolved the S-02/S-03 merge conflicts (`65cb696`); `plan.md` v1.0 (`11d5898`); README (`31b04d1`) |
| Hafza Naz | S-05, S-06, S-07 | #4, #6, #7, #8 | Project documents `AGENTS.md`, `PRD.md`, ADRs (PR #4, `f6b7276`) |

Each slice PR was merged by its lead. S-01 was committed directly to `main` (no PR).

---

## Bismah Chaudhry

| Slice | Commits | PR (merged by) | Decisions made | AI sessions used | Fixes |
|---|---|---|---|---|---|
| S-01 Project setup and seed data | `c986ec4` | None: direct to `main` | To fill | To fill | — |
| S-02 Browse Products and Product Details | `92aa620`, `a0824ac` | #1 and #3 (Bismah) | To fill | To fill. `a0824ac` has a Claude co-author trailer | `a0824ac`: fixed the product card after the S-03 merge (PR #3) |
| S-08 Taste Information | `84bd4b6` | #9 (Bismah) | To fill | To fill | — |
| Documents | `d20aa93` | Direct to `main` | Wrote ADR-002 Amendment 4: `plan.md` at the root and the `docs/` folder for the D4 documents | To fill | — |
| Documents (D4 completeness check) | `c104fe9`, `05da49b`, `d5d541a` | — | `plan.md` v1.2; NFR, EP/BVA and Results sections in `MANUAL_TESTS.md`; S-10 entries in both logs; first draft of `docs/final-report.md` | Claude Code (Claude Opus 5.5), this session | Corrected the ADR-002 Amendment 5 note ("not installed", though `lucide-react` 1.77.0 is used) |

## Rabbia Akhtar

| Slice | Commits | PR (merged by) | Decisions made | AI sessions used | Fixes |
|---|---|---|---|---|---|
| S-03 Filter Products | `2f7b64d`, `65cb696` | #2 (Rabbia) | To fill | To fill | `65cb696`: resolved the merge conflicts with S-02 |
| S-04 Customization and Price Quote | `f6b5b8a` | #5 (Rabbia) | To fill | To fill | — |
| S-09 Edit Cart Line | `7f4e1ad` | #10 (Rabbia) | To fill. Choices made in the code and still open for the team: the save-failure text, "Page not found" for an unknown `lineId`, an unknown saved option opening as an empty field, and Edit shown on lines that are no longer offered (`plan.md` OI-1 to OI-4) | Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Claude Opus 5.5): implementation, tests and `MANUAL_TESTS.md` E-1 to E-11 | — |
| Documents | `11d5898`, `31b04d1` | Direct to `main` | To fill | Same Claude Code session (drafted `plan.md` v1.0 and the README) | README uses `MONGODB_URI` (the name the server reads), not `MONGO_URI` |
| S-10 UI design improvement (D4) | `0169511`, `82149c1`, `7ef0616` | None: direct to `main` | To fill. Recorded in ADRs: Lucide icons (ADR-002 Amendment 5), bundled Home hero image (ADR-002 Amendment 6), Google Fonts and decorative Unsplash photos (ADR-005 Amendment 3) | To fill | — |
| Documents | `2758d3a` | Direct to `main` | — | To fill | — |

## Hafza Naz

| Slice | Commits | PR (merged by) | Decisions made | AI sessions used | Fixes |
|---|---|---|---|---|---|
| S-05 Add to Cart | `d1eed1a` | #6 (Hafza) | To fill | To fill. Commit has a Claude co-author trailer | — |
| S-06 Cart Management | `eb974ec` | #7 (Hafza) | To fill. Visible in the code: the text "Your Cart could not be saved. Please try again." for a failed save, which is not in PRD Appendix A (`plan.md` OI-1) | To fill. Commit has a Claude co-author trailer | — |
| S-07 Cart Availability Recheck | `8149ede` | #8 (Hafza) | To fill | To fill | — |
| Documents | `f6b7276` | #4 (Hafza) | To fill | To fill | — |

---

## How to complete this log

1. Each member replaces their own "To fill" entries: the decisions they made (with the PRD/ADR reference, or "raised with the team"), and the AI sessions they used (tool, model, date, chat link or session ID).
2. Keep the facts taken from Git (commits, PRs, merged by) unchanged unless they are wrong. If one is wrong, correct it and say why in the commit message.
3. Commit changes to this file separately from code.
