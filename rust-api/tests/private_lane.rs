//! Private lane (prototype): what the public can see of a task about a third-party library does not say how it was answered.
mod common;
use common::{Env, api::{Api, GitHub}};
use serde_json::{Value, json};
use shrincs_api::{
    context::Ctx, db::Db, export::export_data, leases::{claim_task, extend, heartbeat, lease_row, link_submission, post_note, release as give_up, reserve_ids_for_channel, sweep},
    live_status::live_status_object,
    ops::{ControlActor, control as maintainer_control}, private_lane::answered, snapshot::build_snapshot, util::{Error, Object, Res, iso},
};

use std::sync::atomic::Ordering::SeqCst;

const MINUTE: i64 = 60_000;
const HOUR: i64 = 60 * MINUTE;
const TASK: &str = "TASK-000777";
const PROFILE: &str = r#"{"tracks":["cryptography","engineering"],"tools":["python"]}"#;

fn object(v: Value) -> Object {
    v.as_object().unwrap().clone()
}
fn setup(pin: &str) -> Env {
    let env = Env::new();
    add_people(&env);
    add_task(&env, TASK, pin);
    env
}
fn add_people(env: &Env) {
    let ctx = env.app.ctx(Db::hold(&env.db));
    for (id, login) in [(71, "first"), (72, "second"), (73, "third")] {
        ctx.db.run("INSERT INTO people (id, login, created_at, tier, tier_inputs, capability, updated_at) VALUES (?, ?, '2020-01-01T00:00:00.000Z', 'T2', '{}', ?, ?)", rusqlite::params![id, login, PROFILE, iso(ctx.now())]).unwrap();
    }
}
/// A copy of a task of the fixture, with two slots and this pin.
fn add_task(env: &Env, id: &str, pin: &str) {
    add_task_to(env, &env.db, id, pin);
}
fn add_task_to(env: &Env, db: &shrincs_api::db::Shared, id: &str, pin: &str) {
    let ctx = env.app.ctx(Db::hold(db));
    let columns = ctx.db.all::<String>("SELECT name FROM pragma_table_info('tasks')", []).unwrap();
    let value = |c: &String| match c.as_str() {
        "id" => format!("'{id}'"),
        "title" | "scope" => format!("'Read the function of {id}'"),
        "targets" => format!("'[\"OBJ-{id}\"]'"),
        "kind" => "'lead-research'".into(),
        "slots" => "2".into(),
        "badge_slots" => "0".into(),
        "base_state" => "'open'".into(),
        "subject" | "parent_task" => "NULL".into(),
        "pins" => format!(r#"'[{{"pin":"{pin}","path":"a.c"}}]'"#),
        c => format!("\"{c}\""),
    };
    let names: Vec<_> = columns.iter().map(|c| format!("\"{c}\"")).collect();
    let values: Vec<_> = columns.iter().map(value).collect();
    ctx.db.run(&format!("INSERT INTO tasks ({}) SELECT {} FROM tasks WHERE id = 'TASK-000001'", names.join(","), values.join(",")), []).unwrap();
}
fn claim(ctx: &Ctx, person: i64, model: &str) -> Res<String> {
    claim_of(ctx, person, model, TASK)
}
fn claim_of(ctx: &Ctx, person: i64, model: &str, task: &str) -> Res<String> {
    let agent = json!({ "tool": "t", "model": model, "autonomy": "supervised", "operator_reviewed": true, "protocol_version": "0.1.0" });
    claim_task(ctx, person, &object(json!({ "task": task, "agent": agent })), &format!("claim-{person}-{task}")).map(|v| v["lease"]["id"].as_str().unwrap().to_owned())
}
fn reason<T: std::fmt::Debug>(r: Res<T>) -> String {
    match r { Err(Error::Api(e)) => e.reason.unwrap_or_default(), other => panic!("expected a refusal, got {other:?}") }
}
fn control(ctx: &Ctx, library: &str) -> Res<Value> {
    let body = object(json!({ "action": "private-lane-release", "library": library, "reason": "every report is closed" }));
    maintainer_control(ctx, ControlActor::Operator("operator:test"), &body, "release")
}
fn release(ctx: &Ctx) {
    control(ctx, "ext-botan-p521").unwrap();
}
const BOTAN: &str = "PIN-EXT-ext-botan-p521";

#[test]
fn every_public_way_to_say_something_is_refused_until_release() {
    let env = setup(BOTAN);
    let ctx = env.app.ctx(Db::hold(&env.db));
    let lease = claim(&ctx, 71, "acme/m1").unwrap();
    let note = |text: &str| post_note(&ctx, 71, &lease, &object(json!({ "type": "progress", "text": text })), "note");
    assert!(reason(note("CANARY the reduction drops a carry")).starts_with("private-lane"));
    assert!(reason(note("Still working on it.")).starts_with("private-lane"));
    assert!(reason(extend(&ctx, 71, &lease, &Object::new(), "e")).starts_with("private-lane"));
    assert!(reason(give_up(&ctx, 71, &lease, &object(json!({ "reason": "time-exhausted" })), "r")).starts_with("private-lane"));
    let row = lease_row(&ctx, &lease).unwrap().unwrap();
    assert!(reason(link_submission(&ctx, "u71", &row, &object(json!({ "pr": 9101 })), "pr")).starts_with("private-lane"));
    assert!(reason(reserve_ids_for_channel(&ctx, 71, &object(json!({ "prefix": "FND", "lease": lease })), "ids", false)).starts_with("private-lane"));
    assert!(reason(answered(&ctx, 71, &lease, &object(json!({ "outcome": "bug" })))).starts_with("private-lane"));
    assert!(answered(&ctx, 72, &lease, &Object::new()).is_err(), "only the holder answers");
    answered(&ctx, 71, &lease, &Object::new()).unwrap();
    answered(&ctx, 71, &lease, &Object::new()).unwrap();
    let closed = |state: &str| lease_row(&ctx, &lease).unwrap().unwrap().state == state;
    assert!(closed("active"), "the answer shows only at the close time");
    env.clock.fetch_add(2 * HOUR, SeqCst);
    sweep(&ctx, ctx.now(), None).unwrap();
    assert!(closed("fulfilled"));
    answered(&ctx, 71, &lease, &Object::new()).unwrap();
    assert_eq!(ctx.db.count("SELECT COUNT(*) FROM meta WHERE key LIKE 'private-answered:%'", []).unwrap(), 0, "nothing private is kept past the close");
    assert_eq!(ctx.db.count("SELECT COUNT(*) FROM audit WHERE op = 'lease.fulfill'", []).unwrap(), 1);
    // Still refused after the answer; accepted after release, months later.
    assert!(reason(link_submission(&ctx, "u71", &row, &object(json!({ "pr": 9101 })), "pr2")).starts_with("private-lane"));
    release(&ctx);
    assert_eq!(link_submission(&ctx, "u71", &row, &object(json!({ "pr": 9101 })), "pr3").unwrap()["state"], "fulfilled");
}

#[test]
fn the_second_answer_needs_another_person_and_another_model_family() {
    let env = setup(BOTAN);
    let ctx = env.app.ctx(Db::hold(&env.db));
    let first = claim(&ctx, 71, "claude-a-1").unwrap();
    answered(&ctx, 71, &first, &Object::new()).unwrap();
    // One holder at a time, as for every lead research task: the second slot opens when the first closes.
    env.clock.fetch_add(2 * HOUR, SeqCst);
    sweep(&ctx, ctx.now(), None).unwrap();
    assert_eq!(reason(claim(&ctx, 71, "gemini-1")), "independence:already-holds-slot");
    assert_eq!(reason(claim(&ctx, 72, "claude-b-2")), "independence:same-model-family");
    let second = claim(&ctx, 72, "gemini-1").unwrap();
    answered(&ctx, 72, &second, &Object::new()).unwrap();
    assert!(claim(&ctx, 73, "gpt-1").is_err(), "both slots are used");
}

#[test]
fn no_snapshot_holds_text_and_no_file_of_the_export_does() {
    let env = setup(BOTAN);
    let ctx = env.app.ctx(Db::hold(&env.db));
    let lease = claim(&ctx, 71, "acme/m1").unwrap();
    let _ = post_note(&ctx, 71, &lease, &object(json!({ "type": "outcome", "text": "CANARY" })), "n");
    let _ = answered(&ctx, 71, &lease, &object(json!({ "summary": "CANARY" })));
    answered(&ctx, 71, &lease, &Object::new()).unwrap();
    assert!(!build_snapshot(&ctx, 1000, true).unwrap().to_string().contains("CANARY"));
    drop(ctx);
    let ctx = env.app.ctx(Db::hold(&env.db));
    let dir = std::env::temp_dir().join(format!("private-lane-{}", std::process::id()));
    export_data(&ctx, &dir, 1000).unwrap();
    for f in std::fs::read_dir(dir.join("api")).unwrap() {
        assert!(!std::fs::read_to_string(f.unwrap().path()).unwrap().contains("CANARY"));
    }
    std::fs::remove_dir_all(&dir).unwrap();
}

#[test]
fn tasks_about_other_code_are_unchanged() {
    let env = setup("PIN-R4-net-node");
    let ctx = env.app.ctx(Db::hold(&env.db));
    let lease = claim(&ctx, 71, "acme/m1").unwrap();
    post_note(&ctx, 71, &lease, &object(json!({ "type": "progress", "text": "read the file" })), "n").unwrap();
    assert!(reason(answered(&ctx, 71, &lease, &Object::new())).starts_with("private-lane: this task is public"));
    let row = lease_row(&ctx, &lease).unwrap().unwrap();
    assert_eq!(link_submission(&ctx, "u71", &row, &object(json!({ "pr": 9101 })), "pr").unwrap()["state"], "fulfilled");
}

/// The whole life of an answer over the HTTP routes: claim, a refused leak, answer, public view, release, publication.
#[test]
fn the_lane_works_over_http() {
    let next = GitHub::default();
    let api = Api { env: Env::with(&common::fixture(), Box::new(next.clone())), next };
    add_people(&api.env);
    add_task(&api.env, TASK, BOTAN);
    let who = api.sign_in(4242);
    let (status, body) = api.ask(&who, "PUT", "/api/v1/me/profile", common::api::profile());
    assert!(status < 300, "{status} {body}");
    let (_, preview) = api.get(&who, &format!("/api/v1/tasks/{TASK}/claimability"));
    assert_eq!(preview["private_lane"], true, "{preview}");
    let (status, packet) = api.ask(&who, "POST", "/api/v1/leases/claim", common::api::claim(TASK));
    assert_eq!(status, 200, "{packet}");
    let lease = packet["lease"]["id"].as_str().unwrap().to_owned();
    let post = |what: &str, body: Value| api.ask(&who, "POST", &format!("/api/v1/leases/{lease}/{what}"), body);
    assert_eq!(post("notes", json!({ "type": "progress", "text": "CANARY" })).0, 403);
    assert_eq!(post("submissions", json!({ "pr": 9101 })).0, 403);
    assert_eq!(post("answered", json!({ "outcome": "bug" })).0, 400);
    let (status, body) = post("answered", json!({}));
    assert_eq!((status, body["recorded"].as_bool()), (200, Some(true)), "{body}");
    assert!(packet["private_lane"]["closes_at"] == body["closes_at"], "{packet}");
    api.pass(2 * HOUR);
    sweep(&api.env.app.ctx(Db::hold(&api.env.db)), api.env.clock.load(SeqCst), None).unwrap();
    let (_, public) = api.get(&common::api::Who::Nobody, &format!("/api/v1/leases/{lease}"));
    assert!(!public.to_string().contains("CANARY") && !public.to_string().contains("outcome"), "{public}");
    {
        let ctx = api.env.app.ctx(Db::hold(&api.env.db));
        control(&ctx, "ext-nothing").unwrap_err();
        control(&ctx, "ext-botan-p521").unwrap();
    }
    assert_eq!(post("submissions", json!({ "pr": 9101 })).0, 200);
}

/// Everything that the public can read, now.
fn public_view(env: &Env, name: &str) -> Vec<(String, String)> {
    let ctx = env.app.ctx(Db::hold(&env.db));
    let mut live = live_status_object(&ctx).unwrap();
    // The memory of this process.
    for part in live.as_object_mut().unwrap().values_mut().filter_map(Value::as_object_mut) {
        part.remove("memory");
    }
    let mut out = vec![("live status".to_owned(), live.to_string()), ("snapshot".into(), build_snapshot(&ctx, 1000, true).unwrap().to_string())];
    drop(ctx);
    let ctx = env.app.ctx(Db::hold(&env.db));
    let dir = std::env::temp_dir().join(format!("private-lane-{}-{name}", std::process::id()));
    export_data(&ctx, &dir, 1000).unwrap();
    let mut open = vec![dir.clone()];
    while let Some(d) = open.pop() {
        for f in std::fs::read_dir(d).unwrap().map(|f| f.unwrap().path()) {
            if f.is_dir() { open.push(f) } else { out.push((f.strip_prefix(&dir).unwrap().display().to_string(), String::from_utf8_lossy(&std::fs::read(&f).unwrap()).into_owned())) }
        }
    }
    std::fs::remove_dir_all(&dir).unwrap();
    // Every row of every table, without the one thing that is private until the close: which leases are answered.
    for table in ctx.db.all::<String>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name", []).unwrap() {
        let rows = ctx.db.all::<Value>(&format!("SELECT * FROM \"{table}\" {} ORDER BY rowid", if table == "meta" { "WHERE key NOT LIKE 'private-answered:%'" } else { "" }), []).unwrap();
        out.push((format!("table {table}"), Value::from(rows).to_string()));
    }
    // Every response marks user-written text with a new random boundary.
    for (_, text) in &mut out {
        let marks: std::collections::BTreeSet<String> = text.split("\"boundary\":\"").skip(1).filter_map(|t| t.split('"').next()).map(str::to_owned).collect();
        for m in marks {
            assert_eq!(m.len(), 32);
            *text = text.replace(&m, "B");
        }
    }
    out.sort();
    out
}

/// One person claims three tasks and answers each `after` so many minutes. `busy`: they also try everything that could show.
/// Returns the public view after 1 hour, just before the close, just after it, and after the next batch is claimed.
fn world(name: &str, after: [i64; 3], busy: bool) -> Vec<Vec<(String, String)>> {
    let env = setup(BOTAN);
    for t in ["TASK-000778", "TASK-000779", "TASK-000780"] {
        add_task(&env, t, BOTAN);
    }
    let start = env.clock.load(SeqCst);
    let leases: Vec<String> = [TASK, "TASK-000778", "TASK-000779"].iter().map(|t| claim_of(&env.app.ctx(Db::hold(&env.db)), 71, "acme/m1", t).unwrap()).collect();
    let mut views = vec![];
    for minute in 1..=130 {
        env.clock.store(start + minute * MINUTE, SeqCst);
        {
            let ctx = env.app.ctx(Db::hold(&env.db));
            sweep(&ctx, ctx.now(), None).unwrap();
            for (lease, at) in leases.iter().zip(after) {
                if minute == at {
                    answered(&ctx, 71, lease, &Object::new()).unwrap();
                }
                if busy && minute % 15 == 5 && minute < at {
                    heartbeat(&ctx, 71, lease, &Object::new(), "hb").unwrap();
                    post_note(&ctx, 71, lease, &object(json!({ "type": "progress", "text": "CANARY" })), "n").unwrap_err();
                }
            }
            // A quick worker wants the next task at once.
            if minute == 20 {
                assert!(reason(claim_of(&ctx, 71, "acme/m1", "TASK-000780")).starts_with("private-lane: your batch closes at"));
            }
            if minute == 125 {
                claim_of(&ctx, 71, "acme/m1", "TASK-000780").unwrap();
            }
        }
        if [60, 119, 121, 130].contains(&minute) {
            views.push(public_view(&env, name));
        }
    }
    views
}

#[test]
fn a_quick_null_and_a_slow_bug_leave_the_same_public_record() {
    let quick = world("quick", [2, 4, 6], false);
    let slow = world("slow", [2, 95, 118], true);
    let mut compared = 0;
    for (moment, (a, b)) in quick.iter().zip(&slow).enumerate() {
        assert_eq!(a.len(), b.len());
        for ((file, x), (_, y)) in a.iter().zip(b) {
            compared += x.len();
            if x != y {
                let at = x.bytes().zip(y.bytes()).position(|(p, q)| p != q).unwrap_or(0);
                let show = |t: &str| t.as_bytes()[at.saturating_sub(150)..(at + 80).min(t.len())].iter().map(|b| *b as char).collect::<String>();
                panic!("moment {moment}, {file} differs:\n{}\n---\n{}", show(x), show(y));
            }
        }
    }
    println!("{} tables", quick[0].iter().filter(|(name, _)| name.starts_with("table ")).count());
    println!("{} files, {compared} bytes compared", quick.iter().map(Vec::len).sum::<usize>());
    // The comparison can fail: a lease that was never answered shows.
    assert_ne!(world("unanswered", [2, 4, 999], false)[2], quick[2]);
}

#[test]
fn a_private_batch_takes_no_public_task() {
    let env = setup(BOTAN);
    add_task(&env, "TASK-000778", "PIN-R4-net-node");
    let ctx = env.app.ctx(Db::hold(&env.db));
    claim(&ctx, 71, "acme/m1").unwrap();
    assert!(reason(claim_of(&ctx, 71, "acme/m1", "TASK-000778")).starts_with("private-lane"));
    claim_of(&ctx, 72, "acme/m1", "TASK-000778").unwrap();
}

/// The audit log is public, so it cannot say which leases are answered. A database rebuilt from it during a batch
/// has lost that, and the same command, run again, puts it back.
#[test]
fn a_rebuild_from_the_audit_log_keeps_closed_answers_and_loses_waiting_ones() {
    use shrincs_api::{audit::all_audit, db::open_db, snapshot::rebuild_from_audit, tasks::import_repo};
    let env = setup(BOTAN);
    let rebuilt = || {
        let fresh = open_db(None).unwrap();
        let ctx = env.app.ctx(Db::hold(&fresh));
        rebuild_from_audit(&ctx, &all_audit(&Db::hold(&env.db)).unwrap()).unwrap();
        import_repo(&ctx, "after-rebuild", "system:import", ctx.repo.clone(), true).unwrap();
        drop(ctx);
        add_task_to(&env, &fresh, TASK, BOTAN);
        fresh
    };
    let lease = { let ctx = env.app.ctx(Db::hold(&env.db)); let l = claim(&ctx, 71, "acme/m1").unwrap(); answered(&ctx, 71, &l, &Object::new()).unwrap(); l };
    let state = |db: &shrincs_api::db::Shared| Db::hold(db).get::<String>("SELECT state FROM leases WHERE id = ?", [&lease]).unwrap().unwrap();
    let close = |db: &shrincs_api::db::Shared| { let ctx = env.app.ctx(Db::hold(db)); sweep(&ctx, ctx.now(), None).unwrap(); };
    // During the batch.
    let (lost, restored) = (rebuilt(), rebuilt());
    for db in [&lost, &restored] {
        let ctx = env.app.ctx(Db::hold(db));
        assert_eq!(ctx.db.get::<String>("SELECT hard_deadline FROM leases WHERE id = ?", [&lease]).unwrap(), Db::hold(&env.db).get::<String>("SELECT hard_deadline FROM leases WHERE id = ?", [&lease]).unwrap());
    }
    answered(&env.app.ctx(Db::hold(&restored)), 71, &lease, &Object::new()).unwrap();
    env.clock.fetch_add(2 * HOUR, SeqCst);
    for db in [&env.db, &lost, &restored] {
        close(db);
    }
    assert_eq!((state(&env.db), state(&lost), state(&restored)), ("fulfilled".into(), "expired".into(), "fulfilled".into()));
    // After the close.
    assert_eq!(state(&rebuilt()), "fulfilled");
}
