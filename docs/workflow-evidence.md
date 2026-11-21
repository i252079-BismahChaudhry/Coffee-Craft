# Coffee Craft — Workflow Evidence Log

**Covers:** slices S-01 to S-10 (`plan.md` v1.3)
**Last updated:** 21 November 2026

> This log records how each slice was built (ADR-002 Amendment 4). It does not add or change requirements. `PRD.md`, `architecture.md` and the ADRs decide.

## How this log was filled

| Field | Source |
|---|---|
| Slice, lead member | Slice leads given by the team. These match the authors of the slice commits in Git. |
| PRD requirement, acceptance criteria | `plan.md` v1.0 section 3, which refers to the PRD. |
| PR number, integration status | Git history of `main`: merge commits `Merge pull request #N` and their authors. |
| Test result | Re-run on 21 Nov 2026: `npx vitest run` in `server/` and `client/` at each slice's own commit, in a temporary worktree, with the current dependencies (unchanged since S-02). These numbers are reproducible. |
| HITL / AFK, AI chat reference, iterations, Accept/Revise/Reject reason | Not recorded in the repository, except where noted. **Marked "To fill (lead)"**: each lead adds their own value. They are not guessed. A `Co-Authored-By: Claude` trailer on a commit shows that an AI agent took part in that commit. Its absence does not prove that no AI was used. |
| Plan version | `plan.md` was created after all nine slices were merged (commit `11d5898`, v1.0). No slice was built against a plan version; all are recorded in v1.0. |

**HITL** means human in the loop: a person guided or reviewed the agent during the slice. **AFK** means the agent ran unattended and a person reviewed the result afterwards.

## Evidence per slice

| Slice | Lead | PRD requirement | Acceptance criteria | HITL / AFK | AI chat reference | Iterations | Test result (at slice commit) | Decision | Plan version | PR | Integration status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S-01 Project setup and seed data | Bismah | PRD 6.5, BR-18, NFR-07; ADR-001 to ADR-006 structure | Seed matches PRD 6.5 incl. seed availability; mandatory fields (BR-18); no secrets committed | To fill (Bismah) | To fill (Bismah) | To fill (Git: 1 commit, `c986ec4`) | Server 7/7 passed (1 file); client had no tests yet | Accept | Recorded in v1.0 | None: committed directly to `main` | On `main` since `c986ec4` |
| S-02 Browse Products and Product Details | Bismah | FR-01, FR-04, EC-03, EC-08, EC-17 | AC-01, AC-04; "Products could not be loaded." + Retry; "Page not found" | To fill (Bismah) | To fill (Bismah). The fix `a0824ac` has a Claude co-author trailer | To fill (Git: 2 commits, `92aa620`, fix `a0824ac`) | Server 38/38, client 23/23 (at `a0824ac`) | Accept, revised once (product card fixed after the S-03 merge) | Recorded in v1.0 | #1, fix #3 | Merged (#1 by Bismah, #3 by Bismah) |
| S-03 Filter Products | Rabbia | FR-02, BR-21, EC-01, EC-02, EC-09 | AC-02 exact results; count text; "No products found"; "Filtering failed. Please try again." | To fill (Rabbia) | To fill (Rabbia) | To fill (Git: `2f7b64d`, merge-conflict fix `65cb696`) | Server 29/29, client 13/13 (branch started from S-01, so S-02 tests are not included) | Accept, after resolving merge conflicts with S-02 | Recorded in v1.0 | #2 | Merged (#2 by Rabbia) |
| S-04 Customization and Price Quote | Rabbia | FR-05 to FR-07, BR-14, BR-15, EC-06, EC-07, EC-10, EC-15, EC-16 | AC-05 to AC-07, AC-CU-01 to AC-CU-09, AC-AV-04; Examples 1 to 5 | To fill (Rabbia) | To fill (Rabbia) | To fill (Git: 1 commit, `f6b5b8a`) | Server 87/87, client 43/43 | Accept | Recorded in v1.0 | #5 | Merged (#5 by Rabbia) |
| S-05 Add to Cart | Hafza | FR-08, FR-09 (review), BR-10, BR-16, BR-17, BR-19, EC-11, EC-12, EC-18, EC-21, EC-22 | AC-08, AC-AV-01, AC-AV-03, AC-CA-01 to AC-CA-05; Example 6 | To fill (Hafza) | To fill (Hafza). Commit has a Claude co-author trailer | To fill (Git: 1 commit, `d1eed1a`) | Server 112/112, client 74/74 | Accept | Recorded in v1.0 | #6 | Merged (#6 by Hafza) |
| S-06 Cart Management | Hafza | FR-09, BR-16, EC-20, EC-22, NFR-03 | AC-09, AC-CA-03; limit messages; empty Cart | To fill (Hafza) | To fill (Hafza). Commit has a Claude co-author trailer | To fill (Git: 1 commit, `eb974ec`) | Server 112/112, client 85/85 | Accept | Recorded in v1.0 | #7 | Merged (#7 by Hafza) |
| S-07 Cart Availability Recheck | Hafza | FR-10, BR-11, BR-12, BR-17, EC-13, EC-19, EC-21 | AC-10, AC-AV-02, AC-CA-06; Examples 7 and 8 | To fill (Hafza) | To fill (Hafza) | To fill (Git: 1 commit, `8149ede`) | Server 112/112, client 90/90 | Accept | Recorded in v1.0 | #8 | Merged (#8 by Hafza) |
| S-08 Taste Information | Bismah | FR-03, EC-03, EC-10, EC-17 | AC-03; selections kept on return (EC-10) | To fill (Bismah) | To fill (Bismah) | To fill (Git: 1 commit, `84bd4b6`) | Server 112/112, client 92/92 | Accept | Recorded in v1.0 | #9 | Merged (#9 by Bismah) |
| S-09 Edit Cart Line | Rabbia | BR-13, BR-16 (edit and merge), EC-14 | AC-AV-02, AC-AV-05; Example 7; merge-limit message (Appendix A) | To fill (Rabbia). Recorded facts: one written task prompt; the agent implemented and tested it without asking questions; Rabbia reviewed the result and merged the PR | Claude Code session `6cbe528f-6619-4e1f-87be-4c9e24caa06d` (Claude Opus 5.5) | 1 implementation pass; all tests passed on the first run; one formatting fix before the commit | Server 115/115, client 107/107; client build compiles | Accept. Four open questions raised for the team (`plan.md` OI-1 to OI-4) | Recorded in v1.0 | #10 | Merged (#10 by Rabbia) |
| S-10 UI design improvement (D4) | Rabbia | NFR-01, NFR-04, NFR-06; ADR-002 Amendments 5 and 6; ADR-005 Amendment 3 | All automated tests pass; Appendix A texts unchanged; no price arithmetic in the browser; U-1 to U-9 and the earlier NFR-04/06 checks pass on the new design | To fill (Rabbia) | To fill (Rabbia) | Git: 3 commits straight to `main` (`0169511` "working on UI", `82149c1` and `7ef0616` "complete UI redesign"). A reference image (`refrence image/`) was used for the design | Server 115/115, client 107/107, build passes (at `7ef0616`). Manual checks U-1 to U-9: not yet run | To fill (Rabbia): Accept / Revise. Open: `plan.md` OI-7, OI-8, OI-10 | Recorded in v1.2 | None: committed directly to `main` | On `main` |

## Integration check on `main`

| Date | Commit | Server | Client |
|---|---|---|---|
| 21 Nov 2026 | `31b04d1` (after `plan.md` v1.0 and the README update) | 115/115 passed (5 files) | 107/107 passed (11 files) |
| 21 Nov 2026 | `7ef0616` (after the S-10 UI redesign) | 115/115 passed (5 files) | 107/107 passed (11 files); `vite build` passes |

Manual checks (`MANUAL_TESTS.md`) are not recorded here yet. Record them in the "Results" table of `MANUAL_TESTS.md` when they are run (see `plan.md` OI-5 and S-11).

## Other merged work (not a slice)

| PR / commit | What | By |
|---|---|---|
| PR #4 (`f6b7276`) | Project documents: `AGENTS.md`, `PRD.md`, ADRs | Hafza (authored and merged) |
| `d20aa93` | ADR-002 Amendment 4: allows `plan.md` and `docs/` | Bismah |
| `11d5898` | `plan.md` v1.0 | Rabbia |
| `31b04d1` | README setup, run and test instructions | Rabbia |
| `2758d3a` | This log and `docs/contribution-log.md` | Rabbia |
| `c104fe9` (plan), `05da49b` (other files) | `plan.md` v1.2 (S-10, S-11, OI-7 to OI-10); NFR, EP/BVA and Results sections in `MANUAL_TESTS.md`; S-10 entries in both logs; `docs/final-report.md` draft; ADR-002 Amendment 5 install note corrected | Bismah (with Claude Code) |
| `d5d541a` | Removed `refrence image/` from Git and added it to `.gitignore` (`plan.md` OI-7) | Bismah |
| Working copy (not yet committed) | `plan.md` v1.3 (OI-7 and OI-10 closed); exact `lucide-react` version restored | Bismah (with Claude Code) |
