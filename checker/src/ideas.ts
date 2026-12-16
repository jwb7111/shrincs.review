// Idea pool (ADR 0047). Pure functions over GitHub issues filed through .github/ISSUE_TEMPLATE/idea.yml and
// idea-outcome.yml, under policy/ideas.yaml. Ideas and outcome reports are issues so that reporting is a 30-second
// form, not a pull request. The score and ring are derived here; nobody types them by hand. Issue text is untrusted
// data: it is parsed into a few enumerated fields and numbers, never executed or followed.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

export const RESULTS = ["worked", "partly", "no-effect", "worse"] as const;
export type Result = (typeof RESULTS)[number];
export const EVIDENCE = ["platform-verified", "measured", "anecdotal"] as const;
export type Evidence = (typeof EVIDENCE)[number];
export type Ring = "adopt" | "trial" | "hold" | "proposed";

/** Outcome form "Result" option labels → policy keys. */
export const RESULT_LABELS: Readonly<Record<string, Result>> = {
  "Worked": "worked",
  "Partly worked": "partly",
  "No effect": "no-effect",
  "Made things worse": "worse",
};

export interface IdeasPolicy {
  version: string;
  result_values: Record<Result, number>;
  evidence_weights: Record<Evidence, number>;
  prior: { mean: number; weight: number };
  metrics: Record<string, { label: string; better: "higher" | "lower" | "none" }>;
  independence: { one_report_per_person: "latest"; exclude_idea_author: boolean };
  rings: {
    adopt: { min_score: number; min_reporters: number; min_measured: number };
    hold: { max_score: number; min_reporters: number };
    trial: { min_reporters: number };
  };
  retest_on_protocol_minor_change: boolean;
}

/** The subset of a GitHub REST issue object that the idea pool reads. */
export interface GitHubIssue {
  number: number;
  title: string;
  body: string | null;
  user: { id: number; login: string } | null;
  labels: ({ name?: string } | string)[];
  state: "open" | "closed";
  state_reason?: string | null;
  created_at: string;
}

export interface Idea {
  number: number;
  title: string;
  author_id: number;
  author_login: string;
  problem: string;
  /** Closed as "not planned" by a maintainer (spam, off-topic, breaks a rule): kept out of the pool. */
  removed: boolean;
}

export interface Outcome {
  number: number;
  idea: number;
  reporter_id: number;
  reporter_login: string;
  result: Result;
  metric: string;
  evidence: Evidence;
  /** Improvement as a signed fraction (0.5 = 50% better), when measured with usable numbers. */
  gain?: number;
  before?: number;
  after?: number;
  stack: string;
  protocol_version?: string;
  created_at: string;
  removed: boolean;
}

export interface ParseError {
  number: number;
  reason: string;
}

export interface IdeaScore {
  number: number;
  title: string;
  problem: string;
  ring: Ring;
  /** Shrunk weighted mean of counted reports, in [-1, 1]. */
  score: number;
  reporters: number;
  measured: number;
  counts: Record<Result, number>;
  /** Median improvement per metric over measured reports, as a signed fraction. */
  median_gain: Record<string, number>;
  /** Reports shown but not counted: the idea author's own, earlier reports by the same person or cluster. */
  not_counted: { own: number; superseded: number };
  retest: boolean;
  outcomes: number[];
}

export function loadIdeasPolicy(repoRoot: string): IdeasPolicy {
  return parseYaml(readFileSync(join(repoRoot, "policy", "ideas.yaml"), "utf8"), { schema: "core", uniqueKeys: true, maxAliasCount: 0 }) as IdeasPolicy;
}

/** Problems with policy/ideas.yaml; empty when it is usable. */
export function validateIdeasPolicy(p: IdeasPolicy): string[] {
  const out: string[] = [];
  if (!/^ideas-\d+$/.test(String(p.version))) out.push("version must be ideas-<n>");
  for (const r of RESULTS) if (typeof p.result_values?.[r] !== "number" || Math.abs(p.result_values[r]) > 1) out.push(`result_values.${r} must be a number in [-1, 1]`);
  for (const e of EVIDENCE) if (typeof p.evidence_weights?.[e] !== "number" || p.evidence_weights[e] < 0) out.push(`evidence_weights.${e} must be a number >= 0`);
  if (!(p.prior?.weight > 0)) out.push("prior.weight must be > 0");
  if (!p.metrics?.none) out.push("metrics.none is required");
  if (!(p.rings?.adopt?.min_reporters >= 1)) out.push("rings.adopt.min_reporters must be >= 1");
  return out;
}

/**
 * Split a GitHub issue-form body into its fields. GitHub renders each field as `### <label>`, a blank line and the
 * value; an empty optional field reads `_No response_`.
 */
export function parseFormBody(body: string | null): Map<string, string> {
  const out = new Map<string, string>();
  if (!body) return out;
  const parts = body.replace(/\r\n/g, "\n").split(/^### +/m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf("\n");
    const label = (nl < 0 ? part : part.slice(0, nl)).trim();
    const value = (nl < 0 ? "" : part.slice(nl + 1)).trim();
    out.set(label, value === "_No response_" ? "" : value);
  }
  return out;
}

function hasLabel(issue: GitHubIssue, name: string): boolean {
  return issue.labels.some((l) => (typeof l === "string" ? l : l.name) === name);
}

const removed = (issue: GitHubIssue): boolean => issue.state === "closed" && issue.state_reason === "not_planned";

export function parseIdea(issue: GitHubIssue): Idea | ParseError {
  if (!hasLabel(issue, "kind:idea")) return { number: issue.number, reason: "not labelled kind:idea" };
  if (!issue.user) return { number: issue.number, reason: "no author" };
  const f = parseFormBody(issue.body);
  return {
    number: issue.number,
    title: issue.title.replace(/^idea:\s*/i, "").trim(),
    author_id: issue.user.id,
    author_login: issue.user.login,
    problem: f.get("Problem it addresses") ?? "",
    removed: removed(issue),
  };
}

/** `"12 → 31"`, `"12 -> 31"`, `"61% to 88%"` → [12, 31]. */
export function parseBeforeAfter(text: string): [number, number] | undefined {
  const m = /(-?\d+(?:\.\d+)?)\s*%?\s*(?:→|->|=>|to)\s*(-?\d+(?:\.\d+)?)/i.exec(text);
  if (!m) return undefined;
  const a = Number(m[1]);
  const b = Number(m[2]);
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : undefined;
}

export function parseOutcome(issue: GitHubIssue, policy: IdeasPolicy): Outcome | ParseError {
  const bad = (reason: string): ParseError => ({ number: issue.number, reason });
  if (!hasLabel(issue, "kind:idea-outcome")) return bad("not labelled kind:idea-outcome");
  if (!issue.user) return bad("no author");
  const f = parseFormBody(issue.body);
  const ideaRef = /(?:#|\/issues\/)?(\d+)/.exec(f.get("Idea issue number") ?? "");
  if (!ideaRef) return bad("no idea issue number");
  const result = RESULT_LABELS[f.get("Result") ?? ""];
  if (!result) return bad("unknown result");
  const metricLabel = f.get("What you measured") ?? "";
  const metric = Object.entries(policy.metrics).find(([, m]) => m.label === metricLabel)?.[0];
  if (!metric) return bad("unknown metric");
  const claimsMeasured = (f.get("Where the numbers come from") ?? "").startsWith("Measured");
  const nums = parseBeforeAfter(f.get("Before → after (optional; needed for a measured report)") ?? "");
  const better = policy.metrics[metric]?.better ?? "none";
  const measured = claimsMeasured && metric !== "none" && nums !== undefined;
  let gain: number | undefined;
  if (measured && nums && nums[0] !== 0 && better !== "none") {
    const rel = (nums[1] - nums[0]) / Math.abs(nums[0]);
    gain = better === "higher" ? rel : -rel;
  }
  const pv = /\d+\.\d+(?:\.\d+)?/.exec(f.get("Protocol version you ran") ?? "")?.[0];
  return {
    number: issue.number,
    idea: Number(ideaRef[1]),
    reporter_id: issue.user.id,
    reporter_login: issue.user.login,
    result,
    metric,
    evidence: measured ? "measured" : "anecdotal",
    ...(gain !== undefined ? { gain } : {}),
    ...(measured && nums ? { before: nums[0], after: nums[1] } : {}),
    stack: f.get("Agent client and model") ?? "",
    ...(pv ? { protocol_version: pv } : {}),
    created_at: issue.created_at,
    removed: removed(issue),
  };
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? (s[mid] as number) : ((s[mid - 1] as number) + (s[mid] as number)) / 2;
}

function minorOf(v: string | undefined): [number, number] | undefined {
  const m = /^(\d+)\.(\d+)/.exec(v ?? "");
  return m ? [Number(m[1]), Number(m[2])] : undefined;
}

export interface ScoreOptions {
  /** Current protocol version, for the retest flag. */
  protocolVersion?: string;
  /** GitHub numeric ID → conflicts cluster key (governance/conflicts.yaml). Accounts in one cluster count once. */
  clusters?: ReadonlyMap<number, string>;
}

/** Score every idea that was not removed, best first. */
export function scoreIdeas(ideas: Idea[], outcomes: Outcome[], policy: IdeasPolicy, opts: ScoreOptions = {}): IdeaScore[] {
  const out: IdeaScore[] = [];
  const current = minorOf(opts.protocolVersion);
  for (const idea of ideas) {
    if (idea.removed) continue;
    const mine = outcomes
      .filter((o) => o.idea === idea.number && !o.removed)
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.number - b.number);
    let own = 0;
    const latest = new Map<string, Outcome>();
    for (const o of mine) {
      if (policy.independence.exclude_idea_author && o.reporter_id === idea.author_id) {
        own++;
        continue;
      }
      latest.set(opts.clusters?.get(o.reporter_id) ?? `u${o.reporter_id}`, o);
    }
    const counted = [...latest.values()];
    const counts: Record<Result, number> = { worked: 0, partly: 0, "no-effect": 0, worse: 0 };
    let num = policy.prior.mean * policy.prior.weight;
    let den = policy.prior.weight;
    const gains = new Map<string, number[]>();
    for (const o of counted) {
      counts[o.result]++;
      const w = policy.evidence_weights[o.evidence];
      num += w * policy.result_values[o.result];
      den += w;
      if (o.gain !== undefined) gains.set(o.metric, [...(gains.get(o.metric) ?? []), o.gain]);
    }
    const score = Math.round((num / den) * 1000) / 1000;
    const reporters = counted.length;
    const measured = counted.filter((o) => o.evidence !== "anecdotal").length;
    const r = policy.rings;
    const ring: Ring =
      score >= r.adopt.min_score && reporters >= r.adopt.min_reporters && measured >= r.adopt.min_measured ? "adopt"
      : score <= r.hold.max_score && reporters >= r.hold.min_reporters ? "hold"
      : reporters >= r.trial.min_reporters ? "trial"
      : "proposed";
    const newest = counted.reduce<Outcome | undefined>((a, o) => (!a || o.created_at > a.created_at ? o : a), undefined);
    const seen = minorOf(newest?.protocol_version);
    const retest = Boolean(policy.retest_on_protocol_minor_change && current && seen && (seen[0] < current[0] || (seen[0] === current[0] && seen[1] < current[1])));
    out.push({
      number: idea.number,
      title: idea.title,
      problem: idea.problem,
      ring,
      score,
      reporters,
      measured,
      counts,
      median_gain: Object.fromEntries([...gains].map(([k, v]) => [k, Math.round(median(v) * 1000) / 1000])),
      not_counted: { own, superseded: mine.length - own - counted.length },
      retest,
      outcomes: counted.map((o) => o.number),
    });
  }
  const order: Record<Ring, number> = { adopt: 0, trial: 1, proposed: 2, hold: 3 };
  return out.sort((a, b) => order[a.ring] - order[b.ring] || b.score - a.score || b.reporters - a.reporters || a.number - b.number);
}

/** Parse a list of issues (both kinds, any order) and score them. Unparseable issues come back in `errors`. */
export function ideaPool(issues: GitHubIssue[], policy: IdeasPolicy, opts: ScoreOptions = {}): { policy: string; ideas: IdeaScore[]; errors: ParseError[] } {
  const ideas: Idea[] = [];
  const outcomes: Outcome[] = [];
  const errors: ParseError[] = [];
  for (const issue of issues) {
    if (hasLabel(issue, "kind:idea")) {
      const p = parseIdea(issue);
      if ("reason" in p) errors.push(p);
      else ideas.push(p);
    } else if (hasLabel(issue, "kind:idea-outcome")) {
      const p = parseOutcome(issue, policy);
      if ("reason" in p) errors.push(p);
      else outcomes.push(p);
    }
  }
  const known = new Set(ideas.map((i) => i.number));
  for (const o of outcomes) if (!known.has(o.idea)) errors.push({ number: o.number, reason: `idea #${o.idea} is not an idea issue` });
  return { policy: policy.version, ideas: scoreIdeas(ideas, outcomes, policy, opts), errors };
}
