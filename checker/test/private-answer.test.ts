import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { type Answer, answer, BUG_SECTIONS, type Settings } from "../src/private-answer.ts";

interface Seen { url: string; body: string; headers: string }
let seen: Seen[] = [];
let inboxStatus = 201;
let server: Server;
let s: Settings;

beforeEach(async () => {
  seen = [];
  inboxStatus = 201;
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      const { "content-length": _, ...headers } = req.headers;
      seen.push({ url: req.url ?? "", body, headers: JSON.stringify(headers) });
      res.writeHead(req.url?.includes("security-advisories") ? inboxStatus : 200).end("CANARY echoed");
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  s = { api: `${base}/platform`, github: `${base}/github`, inbox: "o/inbox", keep: mkdtempSync(join(tmpdir(), "lane-")), apiToken: "a", githubToken: "g" };
});
afterEach(() => {
  server.close();
  rmSync(s.keep, { recursive: true });
});

const bug: Answer = { lease: "LSE-000001", task: "TASK-000777", outcome: "bug", text: BUG_SECTIONS.map((h) => `## ${h}\nCANARY made-up text\n`).join("\n") };
const nothing: Answer = { ...bug, outcome: "null", text: "## What was checked\nCANARY\n\n## Result\nNothing found.\n" };
const platform = () => seen.filter((r) => r.url.startsWith("/platform"));

test("the platform gets the same request for a bug and for a null result", async () => {
  await answer(bug, s);
  const forBug = platform();
  seen = [];
  await answer(nothing, s);
  expect(platform()).toEqual(forBug);
  expect(forBug).toHaveLength(1);
  expect(forBug[0]?.body).toBe("{}");
  expect(JSON.stringify(forBug)).not.toContain("CANARY");
  expect(seen).toHaveLength(1); // A null result goes nowhere else.
});

test("a bug reaches the inbox whole, under a title that says nothing", async () => {
  await answer(bug, s);
  const report = JSON.parse(seen[0]?.body ?? "{}");
  expect(seen[0]?.url).toBe("/github/repos/o/inbox/security-advisories/reports");
  expect(report).toEqual({ summary: "Private report for TASK-000777 (LSE-000001)", description: bug.text });
  expect(readFileSync(join(s.keep, "LSE-000001.md"), "utf8")).toBe(bug.text);
});

test("a report that cannot be filed does not count as an answer, and the error repeats nothing", async () => {
  inboxStatus = 403;
  const refusal = await answer(bug, s).then(() => "", (e: Error) => e.message);
  expect(refusal).toContain("answered 403");
  expect(refusal).toContain("https://github.com/o/inbox/security/advisories/new");
  expect(refusal).not.toContain("CANARY");
  for (const box of ["Summary", "Details", "Proof of concept", "Impact"]) expect(refusal).toContain(`${box}: `);
  expect(platform()).toHaveLength(0);
  expect(readFileSync(join(s.keep, "LSE-000001.md"), "utf8")).toBe(bug.text);
});

test("a report that a person filed by hand is answered like every other, and not sent twice", async () => {
  await answer(nothing, s);
  const forNull = platform();
  seen = [];
  await answer(bug, { ...s, filed: true });
  expect(seen).toEqual(forNull);
});

test("an incomplete report is stopped on this machine", async () => {
  await expect(answer({ ...bug, text: bug.text.replace("## How to reproduce", "## Other") }, s)).rejects.toThrow("How to reproduce");
  expect(seen).toHaveLength(0);
});
