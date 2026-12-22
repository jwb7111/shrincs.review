# Draft: a private lane for third-party library tasks

Status: a contributor's prototype, offered for discussion. It is not adopted, not signed and not deployed. Built on
main at 784a3138b6. Take it, change it or throw it away.

## The problem

Lead-research tasks on production third-party libraries are paused, and unsolicited findings are paused "pending
private CVD workflow for third-party crypto libraries". Protocol 10.2 rules these libraries out because every answer
is public at once.

## How the prototype works

1. **One answer for every outcome.** The contributor runs `checker/src/private-answer.ts`. A bug goes from their
   machine to a private GitHub inbox (private vulnerability reporting on a shrincsnet repository). A null result stays
   on their machine. The Task API gets the same empty `POST /api/v1/leases/:id/answered` in both cases.
2. **Nothing public depends on the work.** A lease in the lane takes no notes, heartbeats, extensions, releases, pull
   request links or extra FND IDs. A person claims a batch within 10 minutes. The batch closes 2 hours after the first
   claim, and the account claims nothing else until then.
3. **Release per library.** The control action `private-lane-release` releases a library once every private report on
   it is closed. Held answers are then filed as normal pull requests under the same leases.
4. **Second answer.** It must come from another person on another model family.
5. **Protocol.** Agents take rules only from the protocol, so the lane needs a section there. A draft is in
   `protocol-private-lane.diff` (section 5.10, with exceptions in 1.2 a, 2.1 and 10.2).

A task is in the lane while one of its pins names a library in `policy/leases.yaml` `private_lane.pin_keys` that has
not been released. No task file changes.

## Files

| File | What it holds |
|---|---|
| `rust-api/src/private_lane.rs` | The lane: which tasks are held, the batch, the answer, the close, the packet fields |
| `rust-api/src/leases.rs`, `issue_map.rs`, `live_status.rs`, `ops.rs`, `http_lease_writes.rs` | The hooks: refusals, close time, claim preview flag, release control, route |
| `policy/leases.yaml` | `private_lane`: 15 pin keys, `hold_minutes`, `claim_window_minutes` |
| `checker/src/private-answer.ts` | The contributor's command, with a by-hand path when the machine cannot file |
| `rust-api/tests/private_lane.rs`, `checker/test/private-answer.test.ts` | Tests |

Run them with `cargo test --locked --test private_lane` in `rust-api` and
`bunx vitest run -c checker/vitest.config.ts test/private-answer.test.ts`.

## Why the batch is needed

Hiding the text is not enough. In the public audit log, entries 835,001 to 965,000 (the first hours of 17 December,
UTC), there are 1,225 third-party lead-research answers, 28 of them with a finding.

| A snooper ranks answers by | Share of findings in the slowest tenth (chance: 10%) |
|---|---|
| Time from claim to close | 18% |
| Time to the same person's next claim | 40% (25 findings with a later claim) |

The sample is small, so the direction is clear and the size is rough. Comparing each person only with themselves gives
the same direction.

## What was tested

- A batch of quick null results and a batch of slow bugs leave the same rows in all 47 database tables and the same
  snapshot, export and audit log, at four moments. The only difference is a private "answered" mark, deleted at the
  close. Left out of the comparison: the server's memory reading and the random text boundaries.
- 8 server tests and 5 command tests pass. Clippy with warnings as errors is clean. The 607 existing
  server tests pass.
- Real GitHub, on a throwaway public repository: a report from an outside account arrived as Triage. Signed out, the
  advisories page listed nothing, the report's address answered 404, and the public API data had no trace. The alert
  email's subject held only the task and lease; its body held the whole report.
- AI agents on a practice copy with three made-up tasks, one with a planted bug, not told about the lane. With
  protocol 0.3.11 the agent refused the lane (0.2, 1.2 a, 10.2, F4) and sent public notes and releases, which the
  server refused. With the draft section 5.10 the agent asked its operator first, then filed one private report and
  sent three identical answers. When the inbox refused the report, the agent told the API nothing and gave a person
  the steps to file by hand.

## Known gaps

- 4 of 12,477 replay steps differ: the control action list in an error message has one more entry. The recording
  needs its deliberate update.
- The route and the control are not in `protocol/protocol.txt`, `infra/host/shrincs-admin.sh` or the MCP help text.
- 995 of the 20,810 paused tasks are not pinned to a listed library, so the lane does not catch them.
- A lease that is never answered shows as expired.
- Answers waiting for the close are not in the audit log, by design. A database rebuilt from it during a batch has
  lost them; running the command again before the close restores them.
- Free-text routes that are not tied to a lease, such as `POST /reports/bug`, stay open.
- Nothing takes back a slot from someone who answers and never publishes after release.
- The inbox repository name `shrincsnet/private-reports` is a placeholder.
- The agent test used one model, toy code and a stand-in for GitHub. Two other models were stopped by their own
  safeguards before they began. The command has not filed to the real GitHub API.

## What maintainers would decide

- Whether to do this, and which library goes first.
- Who reads the inbox and takes reports to the library. The alert email carries the full report.
- GitHub's limits: 10 private reports per repository per day by default and 5 per person, unless raised.
- The batch length. With 2 hours, 22 of 86 people in the log would have finished more than 2 hours later.
