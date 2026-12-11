# Issue tracker: GitHub

Issues and specs live in [danishrashidin/portfolio-nuxt](https://github.com/danishrashidin/portfolio-nuxt/issues). Run `gh` from this clone. Before the first write in a session, check that `gh repo view --json nameWithOwner --jq .nameWithOwner` returns `danishrashidin/portfolio-nuxt`. If it names another repo, stop and confirm the target.

## Conventions

- **Publish a spec or ticket:** `gh issue create --title "..." --body-file -`, with Markdown on stdin.
- **Fetch a ticket:** `gh issue view <n> --json number,title,body,labels,comments`.
- **List tickets:** `gh issue list --state open --json number,title,body,labels,comments`. Use `--label` and `--state` to narrow the results.
- **Comment:** `gh issue comment <n> --body "..."`.
- **Change state:** use `gh issue edit <n> --add-label <new>` or `--remove-label <old>` with [the triage label mapping](triage-labels.md).
- **Close:** post the explanation with `gh issue comment` before `gh issue close <n>` so the explanation is recorded even if the issue was already closed.

## Sub-issues and blockers

Prefer native GitHub relationships. With `gh` 2.94+, use `gh issue create --parent <parent>` or `gh issue edit <parent> --add-sub-issue <child>` for a sub-issue. For a dependency, use `gh issue create --blocked-by <n>` or `gh issue edit <child> --add-blocked-by <blocker>`.

With an older CLI, get the related issue's database ID with `gh api 'repos/{owner}/{repo}/issues/<n>' --jq .id` (not the issue number or node ID). Then:

- **Sub-issue:** `gh api --method POST 'repos/{owner}/{repo}/issues/<parent>/sub_issues' -F sub_issue_id=<child-db-id>`.
- **Dependency:** `gh api --method POST 'repos/{owner}/{repo}/issues/<child>/dependencies/blocked_by' -F issue_id=<blocker-db-id>`.

If native relationships are unavailable, put `Part of #<parent>` or `Blocked by: #<n>, #<n>` at the top of the child body. A ticket is unblocked when every blocker is closed. For native dependencies, read the open count with `gh api 'repos/{owner}/{repo}/issues/<n>' --jq .issue_dependencies_summary.blocked_by`; for text dependencies, check each referenced issue.

## Pull requests as a triage surface

**PRs as a request surface: no.**

## Wayfinding operations

`/wayfinder` uses one map issue labelled `wayfinder:map` with Notes, Decisions-so-far, and Fog sections. Link each child as a sub-issue and label it `wayfinder:<type>` (`research`, `prototype`, `grilling`, or `task`). If sub-issues are unavailable, use a task list in the map and a `Part of` reference in each child.

Choose the first open, unassigned child in map order with no open blockers. Claim it with `gh issue edit <n> --add-assignee @me` as the first write. To resolve it, comment with the answer, close the child, and append the decision and ticket link to the map.
