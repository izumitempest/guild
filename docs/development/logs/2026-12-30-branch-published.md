# 2026-12-30 — The branch is published on GitHub

## Task

After the GitHub connection check (same day), the product owner provided a
fine-grained personal access token in the conversation and asked for it to be
used to publish the branch. The conditions from the earlier instruction stayed
in force: keep the history as it is, recreate no commits through the API, do
not touch `main`, merge nothing, delete no branch, change no visibility.

## Result in one paragraph

`restart/phase-0` was pushed to `izumitempest/guild` at 13:49 UTC on
2026-12-30 as a new branch, with its history unchanged. GitHub's branch was at
`ee3d472710e670a9d86689dc2839fa2cfc615f91`, the same commit as the local
branch, 12 commits beyond `main` and 0 behind. `main` stayed at
`4eddae53e4d9a7407f02e43a79e36a7173417e43`. No workflow ran. The repository
stayed public with `main` as its default branch. Afterwards one more
documentation commit (this log) was added and pushed to the same branch, so
the remote branch now ends with the record of its own publication.

## Checks before the push

| Check                                 | Result                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Local branch                          | `restart/phase-0` at `ee3d472`; 12 commits beyond `main`; `0d58141` and `main` are ancestors; clean working tree                                                                                                                                                                                                                                                                           |
| Remote refs, read without credentials | Only `main`, at `4eddae53…`; no `restart/phase-0`                                                                                                                                                                                                                                                                                                                                          |
| What a push would trigger             | The workflow file on the branch (`on: push: branches: [main]`, `on: pull_request: branches: [main]`; the deploy job also requires a push to `main`) starts nothing for a push to another branch                                                                                                                                                                                            |
| Secrets in what becomes public        | Tracked files at `ee3d472` and every line added by the 12 commits searched for token and key patterns (GitHub, AWS, OpenAI-style, Slack, private keys, JWT-like strings): no match. No tracked file has a secret-like name (`.env`, `.dev.vars`, `.npmrc`, credentials, keys). The only `BUTTONDOWN_API_KEY` value in the repository is the test server's placeholder, `test-key-not-real` |
| Token permissions                     | Not known in advance. The push contained a change to `.github/workflows/ci.yml`, which GitHub only accepts from a fine-grained token with "Workflows: Read and write"; the push was accepted, so the token has that and "Contents: Read and write"                                                                                                                                         |

## The push

The token was used in one shell command only. It was held in a shell variable
for the length of that command, sent as an HTTP header, never written to a
file, never stored in Git's configuration, and the variable was removed at
the end. It is not reproduced here and appears in no document.

```sh
export GH_TOKEN='<the fine-grained token>'
GIT_TERMINAL_PROMPT=0 git -c credential.helper= \
  -c "http.extraHeader=AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)" \
  push origin refs/heads/restart/phase-0:refs/heads/restart/phase-0
unset GH_TOKEN
```

Only the one ref was pushed. No force. Output:

```
To https://github.com/izumitempest/guild
 * [new branch]      restart/phase-0 -> restart/phase-0
```

Exit code 0.

## Verification after the push

Read from GitHub without credentials (the repository is public):

| Check                                                  | Result                                                                                                                      |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `git ls-remote origin`                                 | `refs/heads/main` `4eddae53…`; `refs/heads/restart/phase-0` `ee3d472710e670a9d86689dc2839fa2cfc615f91`; `HEAD` still `main` |
| Branch fetched back and compared with the local branch | Same tip; 12 commits beyond `main`; identical tree; every commit SHA equal to the local one                                 |
| `0d58141` on the published branch                      | Yes                                                                                                                         |
| `main`                                                 | Local and remote both `4eddae53…`; unchanged; an ancestor of the branch, so nothing on the branch touches `main`'s history  |

Cross-checked through the REST API with the same token (five read-only
requests; the unauthenticated API is rate-limited from this environment, K8):

| Request                          | Result                                                                                             |
| -------------------------------- | -------------------------------------------------------------------------------------------------- |
| Branch `restart/phase-0`         | `ee3d472710e670a9d86689dc2839fa2cfc615f91`, not protected                                          |
| Branch `main`                    | `4eddae53e4d9a7407f02e43a79e36a7173417e43`                                                         |
| Workflow runs on the branch      | 0                                                                                                  |
| Repository                       | `visibility: public`, `private: false`, default branch `main`, `pushed_at: 2026-12-30T13:49:35Z`   |
| Compare `main...restart/phase-0` | `ahead_by: 12`, `behind_by: 0`, `total_commits: 12`; the twelve SHAs in the order of the local log |

The published commits, oldest first: `2bc3069`, `4e266d5`, `a76c021`,
`69fea73`, `99445da`, `7626630`, `e1bf77e`, `b3fa0ee`, `b07a5c3`, `8b80c92`,
`0d58141`, `ee3d472`.

## The second push

This log is a documentation commit on the same branch. It was pushed the same
way, as a fast-forward of one commit. The result of the check after that push
is in the handover message; the commit cannot record its own SHA.

## About the token

- It was pasted into the conversation, so it exists in the conversation's
  history. It should be revoked in GitHub's settings now that the push is
  done, or given an early expiry. This is the product owner's action.
- The development environment keeps no copy: no file, no Git configuration,
  no shell variable. A later push from here needs a credential again, or the
  product owner's own `git push`.

## What this does and does not change

- K6 is closed: the branch is on GitHub with its history intact.
- Nothing was merged, no pull request was opened, `main` is untouched, the
  visibility is unchanged (public). The recommendation to make the
  repository private before approaching creators (Q9) still stands, and now
  applies to the published branch too.
- Still not done: deployment, email against a real Buttondown account, real
  creators, Phase 1.
