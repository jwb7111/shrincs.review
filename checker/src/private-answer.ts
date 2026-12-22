#!/usr/bin/env bun
// Private lane (prototype): answer a task about a third-party library.
// Usage: bun checker/src/private-answer.ts --lease=<LSE-id> --task=<TASK-id> --outcome=bug|null --file=<write-up.md>
//          [--filed] [--inbox=<owner/repo>] [--api=<base>] [--github=<base>] [--keep=<dir>] [--dry-run]
// --filed: a person has submitted the report on GitHub's own form, because this machine could not (some agent sandboxes
// refuse it). The report is not sent again.
// Tokens: SHRINCS_TOKEN (Task API) and GITHUB_TOKEN (your own sign-in). SHRINCS_API and GITHUB_API_URL name other
// servers than the public ones, as --api and --github do.
//
// A bug goes to the private inbox under your own GitHub account. A null result stays on this machine. In both cases
// the API gets the same empty request, so neither the platform nor anyone reading it learns which one it was.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export interface Answer {
  lease: string;
  task: string;
  outcome: "bug" | "null";
  text: string;
}
export interface Settings {
  api: string;
  github: string;
  inbox: string;
  keep: string;
  apiToken: string;
  githubToken: string;
  dryRun?: boolean;
  filed?: boolean;
}

/** What a coordinator needs before a person can check the report (CERT, OpenSSF and the libraries' own policies). */
export const BUG_SECTIONS = ["Library and version", "What happens", "How to reproduce", "Impact", "Suggested fix", "AI use"] as const;
const NULL_SECTIONS = ["What was checked", "Result"] as const;

export function problems(a: Answer): string[] {
  const out: string[] = [];
  if (!/^LSE-[A-Za-z0-9-]+$/.test(a.lease)) out.push("lease: expected LSE-...");
  if (!/^TASK-\d+$/.test(a.task)) out.push("task: expected TASK-<number>");
  for (const s of a.outcome === "bug" ? BUG_SECTIONS : NULL_SECTIONS) {
    const at = a.text.split(/^## /m).find((p) => p.split("\n")[0]?.trim() === s);
    if (!at?.split("\n").slice(1).join("\n").trim()) out.push(`section "## ${s}" is missing or empty`);
  }
  return out;
}

/** The title reaches e-mail subjects and notification lists, so it names the task and nothing about the bug. */
export function inboxReport(a: Answer): { summary: string; description: string } {
  return { summary: `Private report for ${a.task} (${a.lease})`, description: a.text };
}

async function post(url: string, token: string, body: unknown, extra: Record<string, string> = {}): Promise<void> {
  const r = await fetch(url, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "shrincs-private-answer", ...extra },
    body: JSON.stringify(body),
  });
  // The answer of the server is not printed: it can repeat the report.
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
}

/** What to do when this machine cannot file the report. It names the file and does not repeat the report. */
function byHand(a: Answer, s: Settings, kept: string, why: string): string {
  return [
    `The report was NOT filed (${why}), and the platform was not told anything. A person has to file it before the batch closes:`,
    `1. Open https://github.com/${s.inbox}/security/advisories/new and sign in.`,
    `2. Title: ${inboxReport(a).summary}`,
    `3. The form has a box for each part. The text is in ${kept}:`,
    '   Summary: "What happens". Details: the whole file. Proof of concept: "How to reproduce". Impact: "Impact".',
    "4. Submit it. GitHub must say that the maintainers have been notified, and show the report as Triage.",
    "5. Run this command again with --filed.",
  ].join("\n");
}

export async function answer(a: Answer, s: Settings): Promise<string[]> {
  const bad = problems(a);
  if (bad.length > 0) throw new Error(`nothing was sent:\n- ${bad.join("\n- ")}`);
  const kept = join(s.keep, `${a.lease}.md`);
  const steps = [`keep a copy at ${kept}`];
  const send = a.outcome === "bug" && !s.filed;
  if (send) steps.push(`file it privately in ${s.inbox} as "${inboxReport(a).summary}"`);
  steps.push("tell the platform only that the task was answered");
  if (s.dryRun) return steps;
  mkdirSync(s.keep, { recursive: true, mode: 0o700 });
  writeFileSync(kept, a.text, { mode: 0o600 });
  // The report first: if it cannot be filed, the task must not count as answered.
  if (send) {
    try {
      await post(`${s.github}/repos/${s.inbox}/security-advisories/reports`, s.githubToken, inboxReport(a), {
        accept: "application/vnd.github+json",
      });
    } catch (e) {
      throw new Error(byHand(a, s, kept, e instanceof Error ? e.message : String(e)));
    }
  }
  await post(`${s.api}/api/v1/leases/${a.lease}/answered`, s.apiToken, {}, { "idempotency-key": `answered-${a.lease}` });
  return steps;
}

if (import.meta.main) {
  const opt = (k: string) => process.argv.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3);
  const [lease, task, outcome, file] = ["lease", "task", "outcome", "file"].map(opt);
  if (!lease || !task || !file || (outcome !== "bug" && outcome !== "null")) {
    console.error("usage: private-answer --lease=<LSE-id> --task=<TASK-id> --outcome=bug|null --file=<write-up.md> [--filed] [--dry-run]");
    process.exit(2);
  }
  try {
    const steps = await answer({ lease, task, outcome, text: readFileSync(file, "utf8") }, {
      api: opt("api") ?? process.env.SHRINCS_API ?? "https://shrincs.review",
      github: opt("github") ?? process.env.GITHUB_API_URL ?? "https://api.github.com",
      inbox: opt("inbox") ?? "shrincsnet/private-reports",
      keep: opt("keep") ?? join(homedir(), ".shrincs-private"),
      apiToken: process.env.SHRINCS_TOKEN ?? "",
      githubToken: process.env.GITHUB_TOKEN ?? "",
      dryRun: process.argv.includes("--dry-run"),
      filed: process.argv.includes("--filed"),
    });
    console.log(steps.map((x, i) => `${i + 1}. ${x}`).join("\n"));
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(1);
  }
}
