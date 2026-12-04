# Agent workflow setup

How it works once it's running:

```
PLAN.md  ──plan_to_issues.py──▶  one GitHub issue per task (labeled wave-N)
                                         │
                start_wave.sh N  ──▶  adds "agent:go" to each issue in the wave
                                         │
                       claude.yml runs one Claude agent per issue, in parallel
                                         │
         question? ──▶ Claude comments on the issue ──▶ you reply "@claude ..."
                                         │
         done ──▶ branch pushed + "Create PR" link with the PR template filled in
                                         │
              you review Decisions/Assumptions, CI runs, you merge ──▶ next wave
```

An **agent** here = one task card → one issue → one branch → one PR. No personas, and no memory between tasks. Everything an agent knows comes from `CLAUDE.md`, the task card, and the code.

---

## What's in the kit

| File | Goes where in your repo | What it does |
|---|---|---|
| `.github/workflows/claude.yml` | same path | Runs an agent when an issue gets `agent:go`, or when someone comments `@claude` |
| `.github/ISSUE_TEMPLATE/agent-task.yml` | same path | "Agent task" form for writing task cards by hand |
| `.github/pull_request_template.md` | same path (merge with yours) | Adds Decisions / Assumptions / Notes for shared files sections |
| `CLAUDE.agent-rules.md` | paste into your `CLAUDE.md` | Scope rules, when to ask vs. assume, how to finish |
| `PLAN.md` | repo root | Plan template: waves + task cards |
| `scripts/plan_to_issues.py` | `scripts/` | Turns PLAN.md into issues and labels |
| `scripts/start_wave.sh` | `scripts/` | Starts every task in a wave |

---

## One-time setup (about 20 minutes per repo)

### 1. Install the tools on your computer
- **GitHub CLI**: https://cli.github.com, then run `gh auth login`
- **Claude Code**: you need it once to create the auth token. Install it from https://code.claude.com and sign in.
- You need **admin** access to the repo.

### 2. Connect Claude to the repo

**Option A: quick setup (recommended)**
1. In a terminal, `cd` into your repo and run `claude`.
2. Type `/install-github-app` and follow the prompts:
   - Install the Claude GitHub App on the repo when the browser opens
   - Pick **subscription token** when it asks for a credential (uses your Claude plan, not API billing)
   - Let it open its PR, then **merge it**
3. That PR adds its own `.github/workflows/claude.yml`. In step 3 you'll **replace that file with the one from this kit**. Keep the secret it saved.

**Option B: manual setup**
1. Install the app: https://github.com/apps/claude → choose your repo.
2. In a terminal run `claude setup-token` and copy the token.
3. On GitHub: repo → **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `CLAUDE_CODE_OAUTH_TOKEN`
   - Value: the token

> Using an API key from the Claude Console instead? Name the secret `ANTHROPIC_API_KEY` and swap the two auth lines in `claude.yml` (there's a comment showing how).

### 3. Copy the kit into your repo
Copy everything except `SETUP.md` into the repo root, keeping the folder paths. If you already have a PR template, add the kit's sections to yours rather than overwriting it.

```bash
cp -r agent-starter-kit/.github agent-starter-kit/scripts agent-starter-kit/PLAN.md your-repo/
chmod +x your-repo/scripts/*.sh your-repo/scripts/*.py
```

### 4. Fit `claude.yml` to your project
Open `.github/workflows/claude.yml` and edit three things:

1. **Setup steps.** Uncomment the Node or Python block (or add your own) so dependencies are installed and Claude can actually run your tests.
2. **`--allowedTools`.** List the exact test/lint/typecheck commands Claude may run. Shell access is off by default, and only commands on this list work. Keep the list narrow.
   - Node example: `Bash(npm run test:*),Bash(npm run lint:*),Bash(npx tsc:*)`
   - Python example: `Bash(pytest:*),Bash(ruff:*)`
3. **`base_branch`.** Change it if your default branch isn't `main`.

### 5. Add the agent rules to `CLAUDE.md`
Paste the contents of `CLAUDE.agent-rules.md` at the end of your `CLAUDE.md`, then fill in the **Ask first** list with your project's no-go zones (schema file, payments code, etc.).

### 6. Commit to `main`
```bash
git add .github scripts PLAN.md CLAUDE.md
git commit -m "Add agent workflow"
git push
```
The workflows only respond to issue events once they're on the default branch.

### 7. Smoke test with one tiny task
1. **Issues → New issue → Agent task**. Write something trivial ("Add a /health endpoint that returns ok"), set Owns to one folder, and add the label `wave-0`.
2. Add the label **`agent:go`**.
3. Watch the **Actions** tab. Within a minute Claude posts a comment on the issue with a progress checklist.
4. When it finishes, the comment has a **Create PR** link. Click it, then create the PR.
5. Test the question loop: comment `@claude rename the endpoint to /status` on the PR and check it pushes a commit.

If nothing happens, see Troubleshooting below.

### 8. (Optional) Project board
1. On GitHub: your profile or org → **Projects → New project → Board**.
2. Columns: `Ready`, `In progress`, `Needs answer`, `PR open`, `Merged`.
3. In the project's **Workflows** settings, turn on **Auto-add to project** with the filter `label:agent-task`, plus the built-in "Item closed → Merged" workflow.
4. Group by the `wave-N` label to see one wave at a time.

Install the **GitHub mobile app** and turn on notifications for this repo. That's how Claude's questions reach you.

---

## The daily loop

### Plan (in a Claude chat, like you do now)
Ask it to write `PLAN.md` in the kit format:
- **Wave 0** = contracts only: shared types, API shapes returning stub data, schema, folder layout. One task.
- **Later waves** = tasks that can run in parallel. Nothing in a wave depends on another task in the same wave, and no two tasks in a wave own the same folder.
- Every task gets Owns / Don't touch / Done when / Decided already.

Commit `PLAN.md` to `main`.

### Create the issues
```bash
python3 scripts/plan_to_issues.py --dry-run   # preview
python3 scripts/plan_to_issues.py             # create
```
It's safe to re-run after you add tasks. Existing ones are skipped.

### Run a wave
```bash
./scripts/start_wave.sh 0     # contracts, one agent
# review + merge the wave-0 PR
./scripts/start_wave.sh 1     # parallel agents
```
Or label issues by hand: adding `agent:go` to any single issue starts just that one.

### While it runs
- **Questions** show up as Claude comments on the issue. Reply starting with `@claude`, e.g. `@claude go with option A`. The rules tell it to offer a recommended answer, so a one-word reply usually works.
- **PRs**: click Create PR in Claude's final comment. Review **Decisions** and **Assumptions** first, then the diff. CI runs on the PR as usual.
- **Fixes**: comment `@claude ...` on the PR to request changes. It pushes to the same branch.

### Between waves
- Merge everything in the wave.
- Collect the **Notes for shared files** sections. They become tasks in the next wave (or a quick shared-files task).
- Fold good **Assumptions** into `CLAUDE.md` or into the **Decided already** fields of later tasks.

### You can still use chat sessions
For anything visual or exploratory, keep doing what you do now. Just say "Do task 1.3 (issue #14)" so the work stays tied to the board.

---

## Good to know
- **Claude pushes a branch and gives you a pre-filled Create PR link** rather than opening the PR itself. That's one click, it keeps you as the one who opens PRs, and CI triggers normally.
- **Cost:** each agent run uses GitHub Actions minutes (free tier on private repos is limited) plus your Claude plan usage. Start with **3–5 agents per wave**. `start_wave.sh` asks before starting more than 5.
- **Limits:** `--max-turns 60` and `timeout-minutes: 60` stop runaway runs. Lower them for small tasks.
- **Merge conflicts:** agents branch from `main` when they start. Merge one wave before starting the next, and keep folder ownership strict.
- **Only people with write access** to the repo can trigger Claude.

## Troubleshooting
| Symptom | Check |
|---|---|
| Nothing happens on `agent:go` | Is `claude.yml` on `main`? Is the Claude GitHub App installed on this repo? Are Actions enabled (Settings → Actions)? |
| Run fails with an auth error | Secret name must exactly match the workflow (`CLAUDE_CODE_OAUTH_TOKEN`). Regenerate with `claude setup-token`. |
| `@claude` ignored | Must be exactly `@claude` as its own word. You must have write access. |
| Claude says it can't run tests | Add the command to `--allowedTools` and make sure the setup step installs dependencies. |
| Agent edited files it doesn't own | Tighten Owns / Don't touch in the card. Make sure the Agent rules are in `CLAUDE.md` on `main`. |

Docs: https://code.claude.com/docs/en/github-actions
