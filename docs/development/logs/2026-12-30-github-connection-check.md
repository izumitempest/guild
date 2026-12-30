# 2026-12-30 — GitHub connection check: the branch cannot be published with the connected tools

## Task

The product owner connected a GitHub MCP server to the development environment
and asked to:

1. inspect the available GitHub tools and confirm what they support;
2. verify access to `izumitempest/guild`;
3. confirm the repository's visibility, default branch and latest commit;
4. confirm that branches can be created or updated;
5. check whether the tools can publish the existing Git history, and if so
   create or update the remote `restart/phase-0` branch at commit `0d58141`;
   if not, not reconstruct the history through the API, explain the
   limitation and give the safest way to push the Git bundle instead.

Constraints given: keep all 11 commits of the branch, rewrite no history,
recreate no commits as file changes through the API, do not overwrite or merge
into `main`, delete no branches, change no visibility without asking, start no
Phase 1 work.

## Result in one paragraph

Access works and the account can write to the repository, but **the connected
tools have no way to publish existing Git history**. Nothing was written to
GitHub. The branch `restart/phase-0` is still only in the development
environment and in the bundle. `main` on GitHub is unchanged at `4eddae5`.

## The tools

Server: `zai-connectors`, version `19.8.0-pre` (from its version tool). It
offers 45 GitHub tools (the rest of its tools are for GitLab and Figma). By
what they do:

| Group                                     | Tools                                                                                                                                                                                                               | Can they change the repository?                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity and search                       | `get_me`, `search_repositories`, `search_orgs`, `search_users`, `search_code`, `search_commits`, `search_issues`, `search_pull_requests`                                                                            | No                                                                                                                                                 |
| Reading commits, branches, tags, releases | `github__get_commit`, `github__list_commits`, `github__list_branches`, `github__list_tags`, `github__list_releases`, `get_tag`, `get_latest_release`, `get_release_by_tag`                                          | No                                                                                                                                                 |
| Reading files and metadata                | `get_file_contents`, `get_label`, `list_issues`, `list_pull_requests`, `issue_read`, `pull_request_read`, `list_issue_fields`, `list_issue_types`, `list_repository_collaborators`, `get_team_members`, `get_teams` | No                                                                                                                                                 |
| Files                                     | `create_or_update_file` (one file), `push_files` (several files), `delete_file`                                                                                                                                     | Yes: each call creates one new commit through the API, with the API's author and the current time, so its SHA can never equal an existing commit's |
| Branches                                  | `create_branch` (a new branch name pointing at a commit that already exists on GitHub), `update_pull_request_branch`                                                                                                | Yes, but only to a commit GitHub already has                                                                                                       |
| Pull requests                             | `create_pull_request`, `update_pull_request`, `merge_pull_request`, `pull_request_review_write`, `add_reply_to_pull_request_comment`, `add_comment_to_pending_review`                                               | Yes, through merges                                                                                                                                |
| Issues                                    | `issue_write`, `add_issue_comment`, `update_issue_comment`, `update_issue_status`, `sub_issue_write`                                                                                                                | Not the code                                                                                                                                       |
| Repository creation                       | `create_repository`, `github__fork_repository`                                                                                                                                                                      | A new repository or fork, not this branch                                                                                                          |

Not offered by any tool: a Git push or packfile upload; the Git data
endpoints that create blobs, trees, commits or update a ref; deleting a
branch; creating a tag.

## Checks and results

| Check                               | Tool                                                   | Result                                                                                                                                                                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authenticated identity              | `get_me`                                               | `izumitempest`, the owner of the repository                                                                                                                                                                                                                                                               |
| Repository record                   | `search_repositories` (`repo:izumitempest/guild`)      | `private: false`, `visibility: public`; default branch `main`; last push 2026-12-21T16:11:30Z; permissions for this connection: admin, maintain, push, triage, pull all `true`                                                                                                                            |
| Branches                            | `github__list_branches`                                | One branch: `main` at `4eddae53e4d9a7407f02e43a79e36a7173417e43`, not protected. No `restart/phase-0`                                                                                                                                                                                                     |
| Latest commit on the default branch | `github__list_commits` (`sha: main`, 1 per page)       | `4eddae53` — "test: extend accessibility, SEO and identity coverage to all project pages", 2026-12-21T16:09:30Z. The same commit `main` has locally                                                                                                                                                       |
| Read access to files                | `get_file_contents` (root)                             | Listed: `.github`, `.gitignore`, `.htmlvalidate.json`, `.prettierignore`, `.prettierrc.json`, `.stylelintrc.json`, `LICENSE`, `README.md`, `docs`, `eslint.config.mjs`, `package-lock.json`, `package.json`, `playwright.config.mjs`, `scripts`, `src`, `tests` (the first attempt's layout, as expected) |
| Collaborators                       | `list_repository_collaborators`                        | `izumitempest`, role admin; nobody else                                                                                                                                                                                                                                                                   |
| Tags and pull requests              | `github__list_tags`, `list_pull_requests` (all states) | None                                                                                                                                                                                                                                                                                                      |
| Does GitHub have commit `0d58141`?  | `github__get_commit`                                   | **No.** "No commit found for SHA: 0d581412ef797322d5d7bbf6ba3f8666eac729b1"                                                                                                                                                                                                                               |
| Does GitHub have the branch?        | `github__list_commits` (`sha: restart/phase-0`)        | **No.** HTTP 404                                                                                                                                                                                                                                                                                          |
| Remote refs without credentials     | `git ls-remote https://github.com/izumitempest/guild`  | `HEAD` and `refs/heads/main`, both `4eddae53`; nothing else. That this works with no credentials is a second confirmation that the repository is public                                                                                                                                                   |
| Local state                         | `git rev-parse`, `git log`                             | `restart/phase-0` = `0d58141`; `main` = `4eddae53`; 11 commits beyond `main`; clean working tree before this log                                                                                                                                                                                          |

## Can branches be created or updated?

By the account and the connection: yes. The identity is the repository's
owner, and GitHub reports `push: true` for the connection, and a
`create_branch` tool exists.

By a test: not exercised, deliberately. A test branch could not be removed
afterwards (deleting branches was ruled out), and the only branch worth
creating, `restart/phase-0`, could not be given the right content: it would
have pointed at `4eddae5`, carrying none of the 11 commits under the correct
name. So no branch was created.

## Why the history cannot be published with these tools

The 11 commits exist as Git objects in the development environment and in the
bundle. GitHub does not have them (see the two "No" rows above). Publishing
means transferring those objects so that the commit SHAs stay the same. None
of the connected tools transfers Git objects:

- `push_files`, `create_or_update_file` and `delete_file` make new commits
  through the REST API. Even if the same file contents were sent eleven
  times, the commits would have new SHAs, the API's committer and the
  current time. That is rewriting the history, which was ruled out.
- `create_branch` only names a commit that GitHub already has.
- Nothing else writes to the repository's refs.

The decision was therefore the one the product owner specified for this case:
do not reconstruct the history; explain the limitation; give the safest way
to push the bundle.

## Safest way to publish the branch: push from the bundle

To be run by the product owner on a machine with push access to
`izumitempest/guild` (their own login). Nothing here uses force, touches
`main`, or needs a merge.

```sh
# 1. Check the bundle before using it.
git bundle verify /path/to/guild-restart-phase-0.bundle   # "records a complete history"
git bundle list-heads /path/to/guild-restart-phase-0.bundle
#    main must be 4eddae53…, restart/phase-0 must be the tip named in the handover

# 2. Bring the branch into a clone of the repository.
git clone https://github.com/izumitempest/guild.git guild-push
cd guild-push
git fetch /path/to/guild-restart-phase-0.bundle \
  'refs/heads/restart/phase-0:refs/heads/restart/phase-0'

# 3. Look at what will be published before publishing it.
git log --oneline origin/main..restart/phase-0     # the branch's commits, newest first
git rev-parse restart/phase-0                      # the expected tip
git merge-base --is-ancestor origin/main restart/phase-0 && echo "fast-forward from main: no force needed"

# 4. Publish the branch only. It does not exist on GitHub yet, so nothing is overwritten.
git push origin restart/phase-0:restart/phase-0

# 5. Confirm.
git ls-remote origin refs/heads/main refs/heads/restart/phase-0
#    main: 4eddae53e4d9a7407f02e43a79e36a7173417e43 (unchanged)
#    restart/phase-0: the same tip as in step 3
```

Why this is the safe route: a plain push of one branch name cannot change any
other ref, so `main` cannot be overwritten by it; the branch is new on GitHub,
so the push creates it rather than replacing anything; and step 5 compares
the SHA on GitHub with the SHA in the bundle, byte for byte. If the remote
tip must be exactly the verified commit `0d58141`, replace step 4 with
`git push origin 0d581412ef797322d5d7bbf6ba3f8666eac729b1:refs/heads/restart/phase-0`
and push the rest later.

If the development agent should do the push instead, it needs one of: a tool
that can run `git push`, or a credential in the development environment (for
example a fine-grained token limited to this repository with "Contents: read
and write"). The token of the connected GitHub tools is not available to the
agent's shell. This is the product owner's decision; nothing was set up.

## What changed in the repository

This log, and the status documents that point to it. No code. The branch
`restart/phase-0` has one documentation commit on top of `0d58141` after
this; the 11 verified commits below it are unchanged.

## State of GitHub after this session

Read-only checks only were made. `izumitempest/guild`: public, default branch
`main` at `4eddae53`, one branch, no tags, no pull requests, `restart/phase-0`
absent. Unchanged from before the session.
