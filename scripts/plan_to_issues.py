#!/usr/bin/env python3
"""
Turn PLAN.md task cards into GitHub issues.

Usage (from the repo root, with the GitHub CLI signed in):
    python3 scripts/plan_to_issues.py --dry-run     # preview, changes nothing
    python3 scripts/plan_to_issues.py               # create labels + issues

What it does:
- Finds every "## Task W.N — Title" section in PLAN.md
- Creates labels: agent-task, agent:go, wave-W, area:<name>
- Creates one issue per task titled "[W.N] Title", with the card as the body
- Turns "Depends on: 0.1, 1.2" into links to those tasks' issues
- Skips tasks that already have an issue (matched by the "[W.N]" title prefix),
  so it's safe to re-run after you add tasks
It never adds the agent:go label; starting work is up to you (see start_wave.sh).
"""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

TASK_RE = re.compile(r"^##\s+Task\s+(\d+)\.(\d+)\s*[—–:-]\s*(.+?)\s*$")
FIELD_RE = re.compile(r"^(Area|Depends on)\s*:\s*(.*)$", re.IGNORECASE)
TASK_ID_RE = re.compile(r"\b(\d+\.\d+)\b")

LABEL_COLORS = {
    "agent-task": "5319e7",
    "agent:go": "0e8a16",
    "wave": "1d76db",
    "area": "fbca04",
}

FOOTER = (
    "\n\n---\n"
    "_Agent: follow the **Agent rules** in CLAUDE.md. Add the `agent:go` label to start, "
    "or comment `@claude` to continue._"
)


def parse_plan(text):
    tasks = []
    current = None
    for line in text.splitlines():
        m = TASK_RE.match(line)
        if m:
            if current:
                tasks.append(current)
            wave, num, title = m.group(1), m.group(2), m.group(3)
            current = {"id": f"{wave}.{num}", "wave": wave, "title": title,
                       "area": None, "depends": [], "body_lines": []}
            continue
        if current is None:
            continue
        if line.startswith("## ") or line.strip() == "---":
            tasks.append(current)
            current = None
            continue
        fm = FIELD_RE.match(line.strip())
        if fm:
            key, val = fm.group(1).lower(), fm.group(2).strip()
            if key == "area" and val:
                current["area"] = re.sub(r"[^a-z0-9_-]+", "-", val.lower()).strip("-")
            elif key == "depends on":
                current["depends"] = TASK_ID_RE.findall(val)
        current["body_lines"].append(line)
    if current:
        tasks.append(current)

    seen = set()
    for t in tasks:
        if t["id"] in seen:
            sys.exit(f"PLAN.md has two tasks numbered {t['id']}. Fix that first.")
        seen.add(t["id"])
    tasks.sort(key=lambda t: tuple(int(x) for x in t["id"].split(".")))
    return tasks


def gh(args, dry_run=False, capture=True):
    if dry_run:
        print("  [dry-run] gh " + " ".join(_q(a) for a in args))
        return ""
    res = subprocess.run(["gh"] + args, capture_output=capture, text=True)
    if res.returncode != 0:
        sys.exit(f"gh {' '.join(args[:3])} ... failed:\n{res.stderr.strip()}")
    return res.stdout


def _q(s):
    return f'"{s}"' if (" " in s or "\n" in s) else s


def existing_issues():
    out = gh(["issue", "list", "--label", "agent-task", "--state", "all",
              "--limit", "1000", "--json", "number,title"])
    found = {}
    for issue in json.loads(out or "[]"):
        m = re.match(r"^\[(\d+\.\d+)\]", issue["title"])
        if m:
            found[m.group(1)] = issue["number"]
    return found


def ensure_label(name, color, dry_run):
    gh(["label", "create", name, "--color", color, "--force"], dry_run)


CARD_FIELD_RE = re.compile(r"^(Area|Depends on|Owns|Don't touch|Goal|Done when|Decided already|Notes)\s*:\s*(.*)$")


def build_body(task, id_to_issue):
    out = []
    for line in task["body_lines"]:
        m = CARD_FIELD_RE.match(line.strip())
        if m:
            out.append("")
            out.append(f"**{m.group(1)}:** {m.group(2)}".rstrip())
        else:
            out.append(line)
    body = "\n".join(out).strip()
    if task["depends"]:
        refs = []
        for dep in task["depends"]:
            num = id_to_issue.get(dep)
            refs.append(f"- Task {dep}" + (f" (#{num})" if num else " (no issue yet)"))
        body += "\n\n**Blocked by:**\n" + "\n".join(refs)
    return body + FOOTER


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--plan", default="PLAN.md")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    plan_path = Path(args.plan)
    if not plan_path.exists():
        sys.exit(f"Can't find {plan_path}. Run this from the repo root or pass --plan.")
    tasks = parse_plan(plan_path.read_text(encoding="utf-8"))
    if not tasks:
        sys.exit("No '## Task W.N — Title' sections found in the plan.")

    print(f"Found {len(tasks)} tasks in {plan_path}.")
    id_to_issue = {} if args.dry_run else existing_issues()

    labels = {"agent-task": LABEL_COLORS["agent-task"], "agent:go": LABEL_COLORS["agent:go"]}
    for t in tasks:
        labels[f"wave-{t['wave']}"] = LABEL_COLORS["wave"]
        if t["area"]:
            labels[f"area:{t['area']}"] = LABEL_COLORS["area"]
    print(f"Ensuring {len(labels)} labels...")
    for name, color in labels.items():
        ensure_label(name, color, args.dry_run)

    created = skipped = 0
    for t in tasks:
        title = f"[{t['id']}] {t['title']}"
        if t["id"] in id_to_issue:
            print(f"skip   {title}  (already #{id_to_issue[t['id']]})")
            skipped += 1
            continue
        issue_labels = ["agent-task", f"wave-{t['wave']}"] + ([f"area:{t['area']}"] if t["area"] else [])
        cmd = ["issue", "create", "--title", title, "--body", build_body(t, id_to_issue)]
        for lab in issue_labels:
            cmd += ["--label", lab]
        if args.dry_run:
            print(f"create {title}  labels={issue_labels}")
            gh(cmd, dry_run=True)
            id_to_issue[t["id"]] = "?"
        else:
            url = gh(cmd).strip()
            num = int(url.rstrip("/").split("/")[-1])
            id_to_issue[t["id"]] = num
            print(f"create {title}  -> #{num}")
        created += 1

    print(f"\nDone. {created} created, {skipped} already existed.")
    if not args.dry_run and created:
        print("Start a wave with:  ./scripts/start_wave.sh <wave number>")


if __name__ == "__main__":
    main()
