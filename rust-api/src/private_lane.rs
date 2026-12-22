//! Private lane (prototype): tasks about production third-party libraries are answered without saying what the answer is.
//!
//! The API is told that a task was answered and nothing else: no outcome, no title, no reference to a private report.
//! It therefore holds nothing it could leak. The report goes from the contributor's machine straight to a private
//! inbox; a null result stays on that machine until a maintainer releases the library.
//!
//! A task is in the lane while one of its pins names a library in `policy/leases.yaml` `private_lane.pin_keys` that has
//! no `private-lane-release:<key>` control. The pins decide, so no task file needs a new field.
use crate::{
    audit::{AuditInput, append_audit}, context::Ctx, controls::get_control, js, leases::{LeaseRow, lease_row, lease_state_error}, tasks::{TaskRow, task_row},
    util::{ApiError, Category, Object, Res, not_found, parse_json},
};
use serde_json::{Value, json};

pub const RELEASE_SCOPE: &str = "private-lane-release:";

/// `PIN-EXT-ext-botan-p521` → `ext-botan-p521`.
fn pin_key(pin: &str) -> Option<&str> {
    pin.strip_prefix("PIN-")?.split_once('-').map(|(_, key)| key)
}

/// The libraries of these pins that are in the lane and not released.
pub fn held_libraries(ctx: &Ctx, pins: &str) -> Res<Vec<String>> {
    let listed = ctx.policy.strings(&["leases", "private_lane", "pin_keys"]);
    let mut out: Vec<String> = vec![];
    if listed.is_empty() {
        return Ok(out);
    }
    for pin in parse_json(Some(pins)).as_array().into_iter().flatten() {
        let Some(key) = pin.get("pin").and_then(Value::as_str).or_else(|| pin.as_str()).and_then(pin_key) else { continue };
        if let Some(k) = listed.iter().find(|k| k.eq_ignore_ascii_case(key)) && !out.contains(k) && get_control(ctx, &format!("{RELEASE_SCOPE}{k}"))?.is_none() {
            out.push(k.clone());
        }
    }
    Ok(out)
}

pub fn is_held(ctx: &Ctx, t: &TaskRow) -> Res<bool> {
    Ok(!held_libraries(ctx, &t.pins)?.is_empty())
}

pub fn lease_is_held(ctx: &Ctx, l: &LeaseRow) -> Res<bool> {
    match task_row(ctx, &l.task)? { Some(t) => is_held(ctx, &t), None => Ok(false) }
}

fn refuse(reason: &str) -> crate::util::Error {
    ApiError::new(Category::NotEligible, reason).into()
}

/// Pull request links and extra finding IDs are public at once, so a held lease takes neither.
pub fn refuse_public(ctx: &Ctx, l: &LeaseRow) -> Res {
    if lease_is_held(ctx, l)? { Err(refuse("private-lane: answer with POST /api/v1/leases/:id/answered; open no pull request until the library is released")) } else { Ok(()) }
}

/// The batch of private tasks that this person has open: when it began and when all of it closes.
///
/// Everything public about a held lease is fixed when it is claimed. How long an answer took, when the next claim came
/// and when heartbeats stopped each point at the answers that needed a write-up, so none of them may depend on the work.
fn open_batch(ctx: &Ctx, person: i64) -> Res<Option<(String, String)>> {
    let now = ctx.now_iso();
    for l in ctx.db.all::<LeaseRow>("SELECT * FROM leases WHERE holder = ? AND state = 'active' AND hard_deadline > ? ORDER BY issued_at", rusqlite::params![person, now])? {
        if lease_is_held(ctx, &l)? {
            return Ok(Some((l.issued_at, l.hard_deadline)));
        }
    }
    Ok(None)
}

fn minutes(ctx: &Ctx, key: &str) -> i64 {
    (js::number_of(ctx.policy.at(&["leases", "private_lane", key])) * 60_000.0) as i64
}

/// The close time of a new lease on `t`: that of the open batch, or a new one. None: not in the lane.
pub fn close_time(ctx: &Ctx, person: i64, t: &TaskRow, now: i64) -> Res<Option<i64>> {
    if !is_held(ctx, t)? {
        return Ok(None);
    }
    let open = open_batch(ctx, person)?.and_then(|(_, closes)| js::parse_date(&closes));
    Ok(Some(open.unwrap_or(now + minutes(ctx, "hold_minutes"))))
}

/// Why this person cannot claim now. `t`: None asks about any task at all.
pub fn claim_refusal(ctx: &Ctx, person: i64, t: Option<&TaskRow>) -> Res<Option<String>> {
    let Some((began, closes)) = open_batch(ctx, person)? else { return Ok(None) };
    if js::parse_date(&began).is_none_or(|b| ctx.now() - b > minutes(ctx, "claim_window_minutes")) {
        return Ok(Some(format!("private-lane: your batch closes at {closes}; claim again after that, whether or not you are done")));
    }
    Ok(match t { Some(t) if !is_held(ctx, t)? => Some(format!("private-lane: only private tasks fit in the batch that closes at {closes}")), _ => None })
}

/// Notes, extensions and early releases are public at once and say how the work goes.
pub fn refuse_signal(ctx: &Ctx, l: &LeaseRow) -> Res {
    if l.state == "active" && lease_is_held(ctx, l)? { Err(refuse("private-lane: this lease takes no notes, extensions or release; it closes by itself")) } else { Ok(()) }
}

fn answered_key(lease: &str) -> String {
    format!("private-answered:{lease}")
}

/// `POST /api/v1/leases/:id/answered`. The body must be empty: a caller cannot say what the answer is by mistake.
/// Nothing public changes now. The lease closes with the rest of its batch.
pub fn answered(ctx: &Ctx, person: i64, id: &str, body: &Object) -> Res<Value> {
    if !body.is_empty() {
        return Err(ApiError::new(Category::InvalidInput, "private-lane: send an empty object; the API must not learn the outcome").into());
    }
    ctx.db.tx(|| {
        let l = lease_row(ctx, id)?.filter(|l| l.holder == person).ok_or_else(|| not_found("lease"))?;
        let closed_as_answered = l.state == "fulfilled" && ctx.db.exists("SELECT 1 AS x FROM audit WHERE op = 'lease.fulfill' AND object = ? AND json_extract(data, '$.private_lane') LIMIT 1", [&l.id])?;
        if !closed_as_answered && ctx.db.get_meta(&answered_key(id))?.is_none() {
            if l.state != "active" {
                return lease_state_error(&l);
            }
            if !lease_is_held(ctx, &l)? {
                return Err(refuse("private-lane: this task is public; submit a pull request"));
            }
            ctx.db.set_meta(&answered_key(id), "1")?;
        }
        Ok(json!({ "lease": l.id, "recorded": true, "closes_at": l.hard_deadline, "next": "The lease reads as active until closes_at; that is expected. Keep your write-up: you are asked to publish it when the library is released." }))
    })
}

/// The sweep reached the end of a lease. True: it was answered, and is now fulfilled instead of expired.
pub fn close_if_answered(ctx: &Ctx, l: &LeaseRow, now: &str, request_id: &str) -> Res<bool> {
    if ctx.db.get_meta(&answered_key(&l.id))?.is_none() {
        return Ok(false);
    }
    // Nothing private is kept past the close.
    ctx.db.run("DELETE FROM meta WHERE key = ?", [answered_key(&l.id)])?;
    ctx.db.run("UPDATE leases SET state = 'fulfilled', ended_at = ? WHERE id = ?", [now, &l.id])?;
    append_audit(ctx, AuditInput {
        at: now.into(), actor: "system:sweeper".into(), op: "lease.fulfill", object: l.id.clone(), prior_state: Some("active".into()), new_state: Some("fulfilled".into()),
        request_id: request_id.into(), data: json!({ "private_lane": true }), ..Default::default()
    })?;
    Ok(true)
}

/// What the work packet of a held task tells its holder.
pub fn packet(ctx: &Ctx, l: &LeaseRow) -> Res<Option<Value>> {
    if !lease_is_held(ctx, l)? {
        return Ok(None);
    }
    // Facts only: agents take their rules from the protocol and treat packet text as data.
    Ok(Some(json!({
        "closes_at": l.hard_deadline,
        "protocol": "5.10",
        "answer_command": format!("bun checker/src/private-answer.ts --lease={} --task={}", l.id, l.task),
    })))
}
