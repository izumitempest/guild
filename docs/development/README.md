# Development log

This folder is the record of how Guild is built. It is written for two people:
the product owner, and whoever picks the code up months from now.

The rule is simple: every meaningful change leaves a record here. That includes
mistakes, failed attempts, fixes, small UI tweaks and dependency changes. Not
just the big wins.

## What lives where

| File                | Purpose                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`         | This file. How the log works.                                                                                                                |
| `CURRENT-STATE.md`  | What works right now, what does not, what is being built, what is blocked. Keep it short enough to read in two minutes.                      |
| `CHANGELOG.md`      | One-line-per-change summary, newest first, pointing at the full log entry.                                                                   |
| `OPEN-QUESTIONS.md` | Spec conflicts, ambiguities, and things that need the product owner's answer. Also lists interpretations we are making until told otherwise. |
| `KNOWN-ISSUES.md`   | Things that are broken, unverified, or missing, that we are not fixing right now. Each entry says why it is still open.                      |
| `logs/`             | Full narrative entries, one file per task or session.                                                                                        |
| `decisions/`        | Decision records for choices with a lasting effect.                                                                                          |

## Logs

File names: `YYYY-MM-DD-short-name.md`, for example `2026-12-28-project-restart.md`.
Several tasks on the same day get separate files with different names.

Write the log like notes to yourself, in plain English. For a finished task cover:

1. What you were trying to do.
2. What you actually changed.
3. Why you changed it.
4. Which files were affected.
5. Any problems you hit.
6. How you fixed them.
7. Which tests or commands you ran.
8. Whether they passed or failed.
9. What is still incomplete.
10. The related commit, if there is one.

Start the log when you start the task (a few lines about the plan), and update it
when the details are still fresh. If a task gets interrupted, leave the record
showing exactly where it stopped.

Do not:

- Mark unfinished work as complete.
- Say a test passed unless it was run and the result was seen.
- Invent output, commit hashes or deployment status.
- Put passwords, API keys, tokens or private email addresses in a log.
- Write marketing copy. "This robust solution leverages..." is not a log entry.

A major change (a new module, authentication, a database change, a changed
architecture decision) gets its own detailed log entry. A minor change (a layout
fix, a validation rule, a missing test) gets a short entry. Related small changes
from one task can share one entry.

## Decision records

File names: `NNNN-short-name.md`. Use this shape:

- **Context**: the problem, and the forces that matter.
- **Decision**: what we chose.
- **Alternatives**: what else was considered and why it was not chosen.
- **Consequences**: what gets easier, what gets harder, what we accept by doing this.

Write one when a technical or product choice will be hard to undo, or when someone
would reasonably ask "why did you do it this way?".

## Relationship to commits

A log entry and a commit should describe the same piece of work. Reference the
commit hash from the log once the commit exists. Commit messages explain what
changed; the log explains the thinking around it.
