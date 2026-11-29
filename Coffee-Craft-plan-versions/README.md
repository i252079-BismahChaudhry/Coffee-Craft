# Coffee Craft — All versions of plan.md

Each file is the exact `plan.md` from the Git commit shown, extracted with `git show <commit>:plan.md`. Repository: https://github.com/i252079-BismahChaudhry/Coffee-Craft

| Version | File | Commit | Author | Time (21 Nov 2026) | Change (from plan.md §5 Version History) |
|---|---|---|---|---|---|
| v1.0 | [plan-v1.0.md](plan-v1.0.md) | `11d5898` | Rabbia Akhtar | 11:05 | First version: objective, assumptions, open issues, slices S-01 to S-09 (all Done). |
| v1.1 | [plan-v1.1.md](plan-v1.1.md) | `a118354` | Rabbia Akhtar | 16:50 | OI-1 to OI-4 decided (PRD v1.1, Section 10.3); Edit hidden on lines whose Product is no longer offered (OI-4). Assumptions A-1 to A-6 confirmed. OI-5 stays open. |
| v1.2 | [plan-v1.2.md](plan-v1.2.md) | `c104fe9` | Bismah Chaudhry | 16:58 | Added S-10 (the UI redesign already on `main`) and S-11 (final validation). Added open issues OI-7 to OI-10. Next steps now cover the NFR checks N-1 to N-4, the results table and the final report. |
| v1.3 | [plan-v1.3.md](plan-v1.3.md) | `163e580` | Bismah Chaudhry | 17:06 | OI-7 closed (reference image removed from Git, `d5d541a`) and OI-10 closed (exact `lucide-react` version restored). OI-8 stays open. |
| v1.4 | [plan-v1.4.md](plan-v1.4.md) | `a1bf1df` | Bismah Chaudhry | 17:38 | PRD v1.1 decisions and A-1 to A-6 confirmed by all three members. OI-5 partly done (N-4 passed; NFR-02 API timing measured). OI-8 partly done (hero image source recorded). |
| v1.5 | [plan-v1.5.md](plan-v1.5.md) | `6cca7a9` | Rabbia Akhtar | 17:42 | OI-1: removed the stale remark about "S-06 notes" (no such comment exists in the code). |
| v1.6 | [plan-v1.6.md](plan-v1.6.md) | `66facba` | Rabbia Akhtar | 17:53 | OI-8 closed: the Unsplash page and photographer of each card photo are recorded in `cardImages.js`. |
| v1.7 | [plan-v1.7.md](plan-v1.7.md) | `1bfdb93` | Rabbia Akhtar | 17:55 | OI-5 closed and S-10 Done: N-1 to N-3 and every manual check passed (reported by Rabbia, `MANUAL_TESTS.md` Results). S-11 waits only for the members' "To fill" entries in `docs/`. |
| v1.8 | [plan-v1.8.md](plan-v1.8.md) | `5f37751` | Bismah Chaudhry | 18:04 | ADR check: ADR-002 Amendments 4 to 6 and ADR-005 Amendment 3 recorded as agreed by all three members; the hero image size accepted for the demo (ADR-002 Amendment 6); a reading note added to ADR-001 (its "open"/"pending" |
| v1.9 | [plan-v1.9.md](plan-v1.9.md) | `16f8cee` | Bismah Chaudhry | 18:55 | S-11 Done: all three members completed their entries in `docs/workflow-evidence.md` and `docs/contribution-log.md`. Next Step 5 marked Done. |
| v1.10 | [plan-v1.10.md](plan-v1.10.md) | `939d0e0` | Rabbia Akhtar | 19:00 | `docs/workflow-evidence.md` and `docs/contribution-log.md` corrected to the Git history at the team's request: S-02 and S-08 led by Bismah, S-05 to S-07 by Hafza; six Products; Taste Information fields as in the PRD; com |
| v2.1 | [plan-v2.1.md](plan-v2.1.md) | `c2f56bb` | Rabbia Akhtar | 20:21 | S-12 recorded in PRD v1.2 and the ADR amendments (ADR-002 A7, ADR-003 A2, ADR-004 A2, ADR-005 A4, ADR-006 A1); `architecture.md` and `AGENTS.md` updated; scope now follows the Accessories reference design with team photo |
| v2.4 | [plan-v2.4.md](plan-v2.4.md) | `aa6ffb2` | Rabbia Akhtar | 20:47 | Bismah Chaudhry and Hafza Naz confirmed PRD v1.2 (Accessories) and v1.3 (About Us) and the ADR amendments for S-12 and S-13; all three members agree. |
| v2.5 | [plan-v2.5.md](plan-v2.5.md) | `dff5560` | Hafza Naz | 21:25 | Objective now names the separate `accessories` module (S-12). Dates removed from the new ADR amendment headings. `docs/final-report.md` updated for S-12: five operations, the accessories collection, the accessory-line ex |
| v2.6 | [plan-v2.6.md](plan-v2.6.md) | `1e41d9b` | Hafza Naz | 21:38 | Added §2.3 (the D4 Stage 2 context review, with evidence). The Workflow Evidence Log now has every D4 field for every slice (acceptance criteria, mode with reason, plan version, major issue / change, integration status, |
| v2.7 | [plan-v2.7.md](plan-v2.7.md) | `4b7d27e` | Hafza Naz | 21:56 | AC-1 to AC-6 and AB-1 to AB-3 run in a real browser (headless Chrome driven through the DevTools Protocol, 360 and 1280 px): all pass, with screenshots; recorded in `MANUAL_TESTS.md` Results. S-12 and S-13 have no open c |

**Not saved as separate files:** v2.0, v2.2 and v2.3. They were committed together with v2.1 (`c2f56bb`) and v2.4 (`aa6ffb2`), so no commit holds them on their own. Their changes are in those two files and in the Version History table of the latest `plan.md` (`plan.md` §5 says this too).

To see the changes between two versions in Git: `git diff 11d5898 4b7d27e -- plan.md`, or all of them: `git log -p -- plan.md`.
