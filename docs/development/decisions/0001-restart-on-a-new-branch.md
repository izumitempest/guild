# 0001. Restart on a new branch and leave the first attempt in place

Date: 2026-12-28

## Context

The product owner asked for Guild to be restarted from the specification without
inheriting old technical decisions just because they exist, and without deleting
old work, wiping branches or rewriting history. The first Phase 0 attempt lives
on `main` (20 commits, last commit `4eddae5`). Parts of it are worth carrying
over (the visual tokens, fonts, test tooling) and parts need replacing.

## Decision

- All restart work happens on a new branch, `restart/phase-0`, created from
  `main`.
- `main` is not modified by the restart.
- The old `src/`, `scripts/` and `tests/` directories stay in the working tree
  untouched for now. New Phase 0 work goes in a new top-level directory.
- Retiring the old directories (moving them to an archive folder, or removing
  them on the restart branch) is left for the product owner to decide.

## Alternatives considered

- **Commit the restart straight to `main`.** Rejected. It mixes the two attempts
  in one linear history and gives the product owner no clean before/after point
  to review.
- **Start an orphan branch with no history.** Rejected. It loses the link to the
  first attempt, and the spec and licence history would have to be copied by
  hand.
- **Delete or move the old directories in the first restart commit.** Not chosen
  yet. Deleting files on a branch is reversible, but the product owner asked to
  be consulted before existing work is removed, and moving them is a structural
  choice they may have an opinion about.

## Consequences

- The product owner can review the whole restart as `git diff main..restart/phase-0`
  and merge it when satisfied.
- Until the old directories are retired, the repo holds two static-site
  implementations side by side. The README and `CURRENT-STATE.md` say which one
  is live so nobody edits the wrong one.
- The restart branch cannot be pushed from the current development environment
  (see K6), so for now it only exists there.
