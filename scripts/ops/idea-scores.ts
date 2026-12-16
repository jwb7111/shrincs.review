// Idea pool scores (ADR 0047). Reads GitHub issues saved as JSON and prints each idea's ring and score under
// policy/ideas.yaml. Read-only: it fetches nothing and writes nothing.
//
//   gh api 'repos/shrincsnet/shrincs.review/issues?labels=kind:idea&state=all&per_page=100&page=1' > ideas.json
//   gh api 'repos/shrincsnet/shrincs.review/issues?labels=kind:idea-outcome&state=all&per_page=100&page=1' > outcomes.json
//   bun scripts/ops/idea-scores.ts ideas.json outcomes.json            # table
//   bun scripts/ops/idea-scores.ts --json ideas.json outcomes.json     # JSON for the site or the data export
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { type GitHubIssue, ideaPool, loadIdeasPolicy, validateIdeasPolicy } from "../../checker/src/ideas.ts";

const ROOT = resolve(import.meta.dirname, "..", "..");
const args = process.argv.slice(2);
const json = args.includes("--json");
const files = args.filter((a) => a !== "--json");
if (files.length === 0) {
  console.error("usage: bun scripts/ops/idea-scores.ts [--json] <issues.json>...");
  process.exit(2);
}

const policy = loadIdeasPolicy(ROOT);
const problems = validateIdeasPolicy(policy);
if (problems.length) {
  console.error(`policy/ideas.yaml: ${problems.join("; ")}`);
  process.exit(1);
}
const protocolVersion = /^Version:\s*(\S+)/m.exec(readFileSync(resolve(ROOT, "protocol", "protocol.txt"), "utf8"))?.[1];
// Pull requests also come back from the issues endpoint; keep issues only.
const issues = files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")) as (GitHubIssue & { pull_request?: unknown })[]).filter((i) => !i.pull_request);
const byNumber = new Map(issues.map((i) => [i.number, i]));
const pool = ideaPool([...byNumber.values()], policy, protocolVersion ? { protocolVersion } : {});

if (json) {
  console.log(JSON.stringify(pool, null, 2));
} else {
  const pct = (x: number) => `${x >= 0 ? "+" : ""}${Math.round(x * 100)}%`;
  console.log(`idea pool under ${pool.policy}${protocolVersion ? `, protocol ${protocolVersion}` : ""}\n`);
  for (const s of pool.ideas) {
    const gains = Object.entries(s.median_gain).map(([m, g]) => `${m} ${pct(g)}`).join(", ");
    console.log(`#${s.number}  ${s.ring.padEnd(8)} ${s.score.toFixed(2).padStart(5)}  n=${s.reporters} (${s.measured} measured)${s.retest ? "  RETEST" : ""}  ${s.title}`);
    console.log(`        worked ${s.counts.worked} · partly ${s.counts.partly} · no effect ${s.counts["no-effect"]} · worse ${s.counts.worse}${gains ? ` · median ${gains}` : ""}`);
  }
  for (const e of pool.errors) console.log(`skipped #${e.number}: ${e.reason}`);
}
