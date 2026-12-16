// Idea pool scoring (ADR 0047, policy/ideas.yaml).
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import {
  type GitHubIssue, ideaPool, loadIdeasPolicy, parseBeforeAfter, parseFormBody, parseOutcome, RESULT_LABELS, validateIdeasPolicy,
} from "../src/ideas.ts";

const ROOT = resolve(import.meta.dirname, "..", "..");
const policy = loadIdeasPolicy(ROOT);

let seq = 1000;
function idea(n: number, author = 1): GitHubIssue {
  return {
    number: n, title: `idea: idea ${n}`, user: { id: author, login: `u${author}` }, labels: [{ name: "kind:idea" }], state: "open",
    created_at: "2026-12-16T00:00:00Z",
    body: "### Problem it addresses\n\nTask pickup (agent does not start work without a prompt)\n\n### The idea in one or two sentences\n\nx",
  };
}
interface O { idea: number; by: number; result?: string; metric?: string; nums?: string; measured?: boolean; pv?: string; at?: string; closed?: boolean }
function outcome(o: O): GitHubIssue {
  const n = seq++;
  return {
    number: n, title: `outcome: #${o.idea}`, user: { id: o.by, login: `u${o.by}` }, labels: ["kind:idea-outcome"],
    state: o.closed ? "closed" : "open", state_reason: o.closed ? "not_planned" : null,
    created_at: o.at ?? `2026-12-16T00:${String(n % 60).padStart(2, "0")}:00Z`,
    body: [
      `### Idea issue number\n\n#${o.idea}`,
      `### Result\n\n${o.result ?? "Worked"}`,
      `### What you measured\n\n${o.metric ?? "Leases per day"}`,
      `### Before → after (optional; needed for a measured report)\n\n${o.nums ?? "_No response_"}`,
      `### Days measured on each side (optional)\n\n_No response_`,
      `### Where the numbers come from\n\n${o.measured ? "Measured (Task API, my PR history or logs)" : "My impression (not measured)"}`,
      `### Agent client and model\n\nclaude-code / claude-opus-5-5`,
      `### Protocol version you ran\n\n${o.pv ?? "0.3.9"}`,
      `### Notes (optional)\n\n_No response_`,
    ].join("\n\n"),
  };
}

describe("policy/ideas.yaml", () => {
  it("is valid", () => {
    expect(validateIdeasPolicy(policy)).toEqual([]);
  });
  it("matches the outcome form's options exactly, so every form answer parses", () => {
    const form = parse(readFileSync(join(ROOT, ".github", "ISSUE_TEMPLATE", "idea-outcome.yml"), "utf8")) as { body: { id?: string; attributes: { label?: string; options?: string[] } }[] };
    const field = (id: string) => form.body.find((b) => b.id === id)?.attributes;
    expect(field("result")?.options).toEqual(Object.keys(RESULT_LABELS));
    expect(field("metric")?.options).toEqual(Object.values(policy.metrics).map((m) => m.label));
    expect(field("idea")?.label).toBe("Idea issue number");
    expect(field("before_after")?.label).toBe("Before → after (optional; needed for a measured report)");
    expect(field("evidence")?.options?.[0]?.startsWith("Measured")).toBe(true);
  });
});

describe("parsing", () => {
  it("reads issue-form bodies and blanks _No response_", () => {
    const f = parseFormBody("### A\n\none\n\n### B\n\n_No response_\r\n\r\n### C\n\nmulti\nline");
    expect([...f]).toEqual([["A", "one"], ["B", ""], ["C", "multi\nline"]]);
  });
  it("reads before → after in the usual spellings", () => {
    expect(parseBeforeAfter("12 → 31")).toEqual([12, 31]);
    expect(parseBeforeAfter("61% to 88%")).toEqual([61, 88]);
    expect(parseBeforeAfter("about 40 -> 10 minutes")).toEqual([40, 10]);
    expect(parseBeforeAfter("much better")).toBeUndefined();
  });
  it("counts a 'measured' report without numbers as anecdotal", () => {
    const o = parseOutcome(outcome({ idea: 1, by: 2, measured: true }), policy);
    expect("reason" in o ? o.reason : o.evidence).toBe("anecdotal");
  });
  it("signs gains so that positive is always better", () => {
    const up = parseOutcome(outcome({ idea: 1, by: 2, measured: true, nums: "10 → 15" }), policy);
    const down = parseOutcome(outcome({ idea: 1, by: 2, measured: true, metric: "Idle minutes per day", nums: "200 → 50" }), policy);
    expect("gain" in up && up.gain).toBe(0.5);
    expect("gain" in down && down.gain).toBe(0.75);
  });
  it("rejects answers that are not on the form", () => {
    expect(parseOutcome(outcome({ idea: 1, by: 2, result: "Amazing" }), policy)).toMatchObject({ reason: "unknown result" });
  });
});

describe("scoring", () => {
  it("shrinks a single anecdote toward no effect and puts the idea in trial", () => {
    const [s] = ideaPool([idea(1), outcome({ idea: 1, by: 2 })], policy).ideas;
    expect(s?.ring).toBe("trial");
    expect(s?.score).toBeCloseTo(0.3 / 2.3, 3);
  });
  it("never counts the idea author's own report, and counts each person once (latest wins)", () => {
    const [s] = ideaPool([
      idea(1, 7),
      outcome({ idea: 1, by: 7 }),
      outcome({ idea: 1, by: 2, result: "Made things worse", at: "2026-12-16T01:00:00Z" }),
      outcome({ idea: 1, by: 2, result: "Worked", at: "2026-12-16T02:00:00Z" }),
    ], policy).ideas;
    expect(s?.reporters).toBe(1);
    expect(s?.counts).toEqual({ worked: 1, partly: 0, "no-effect": 0, worse: 0 });
    expect(s?.not_counted).toEqual({ own: 1, superseded: 1 });
  });
  it("counts accounts in one conflicts cluster once", () => {
    const issues = [idea(1), outcome({ idea: 1, by: 2 }), outcome({ idea: 1, by: 3 })];
    expect(ideaPool(issues, policy).ideas[0]?.reporters).toBe(2);
    expect(ideaPool(issues, policy, { clusters: new Map([[2, "c1"], [3, "c1"]]) }).ideas[0]?.reporters).toBe(1);
  });
  it("adopts only with enough independent, measured reports", () => {
    const five = [2, 3, 4, 5, 6].map((by, i) => outcome({ idea: 1, by, measured: i < 2, nums: "10 → 20" }));
    const [s] = ideaPool([idea(1), ...five], policy).ideas;
    expect(s?.ring).toBe("adopt");
    expect(s?.measured).toBe(2);
    expect(s?.median_gain).toEqual({ "leases-per-day": 1 });
    const [weak] = ideaPool([idea(1), ...[2, 3, 4, 5, 6].map((by) => outcome({ idea: 1, by }))], policy).ideas;
    expect(weak?.ring).toBe("trial");
  });
  it("puts an idea that keeps making things worse on hold, and lists it last", () => {
    const bad = [2, 3, 4, 5].map((by) => outcome({ idea: 1, by, result: "Made things worse", measured: true, nums: "10 → 5" }));
    const pool = ideaPool([idea(1), idea(9), ...bad], policy).ideas;
    expect(pool.map((s) => [s.number, s.ring])).toEqual([[9, "proposed"], [1, "hold"]]);
  });
  it("drops ideas and reports a maintainer closed as not planned", () => {
    const removedIdea = { ...idea(2), state: "closed" as const, state_reason: "not_planned" };
    const pool = ideaPool([idea(1), removedIdea, outcome({ idea: 1, by: 2, closed: true })], policy).ideas;
    expect(pool.map((s) => s.number)).toEqual([1]);
    expect(pool[0]?.reporters).toBe(0);
  });
  it("flags an idea for retest once the protocol's minor version moves on", () => {
    const issues = [idea(1), outcome({ idea: 1, by: 2, pv: "0.3.9" })];
    expect(ideaPool(issues, policy, { protocolVersion: "0.3.12" }).ideas[0]?.retest).toBe(false);
    expect(ideaPool(issues, policy, { protocolVersion: "0.4.0" }).ideas[0]?.retest).toBe(true);
  });
  it("reports outcomes that point at something that is not an idea", () => {
    expect(ideaPool([idea(1), outcome({ idea: 42, by: 2 })], policy).errors).toMatchObject([{ reason: "idea #42 is not an idea issue" }]);
  });
});
