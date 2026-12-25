#!/usr/bin/env python3
"""Cockpit Hermes — tableau de bord local (coûts, agents en direct, mémoire Obsidian).

Lit en LECTURE SEULE les bases de Hermes (state.db, kanban.db) et le coffre Obsidian.
Aucune dépendance externe : bibliothèque standard Python uniquement.

Usage :
  python cockpit.py            # serveur + ouvre le navigateur sur http://127.0.0.1:8765
  python cockpit.py --no-open  # serveur seulement
  python cockpit.py --text     # résumé texte dans la console (sans serveur)
  python cockpit.py --port 9000
"""
from __future__ import annotations

import argparse
import ctypes
import html
import json
import os
import re
import shutil
import socket
import sqlite3
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
PORT = 8765


# --------------------------------------------------------------------------- utils

def hermes_home() -> Path:
    """Racine Hermes. HERMES_HOME peut désigner un profil (…/profiles/<nom>) : on remonte à la racine."""
    cands: list[Path] = []
    env_db = os.environ.get("HERMES_KANBAN_DB")
    if env_db:
        cands.append(Path(env_db).parent)
    env = os.environ.get("HERMES_HOME")
    if env:
        p = Path(env)
        if p.parent.name == "profiles":
            p = p.parent.parent
        cands.append(p)
    cands.append(Path(os.environ.get("LOCALAPPDATA", "")) / "hermes")
    cands.append(Path.home() / ".hermes")
    for cand in cands:
        if cand.is_dir() and ((cand / "kanban.db").exists() or (cand / "gateway.pid").exists()):
            return cand
    for cand in cands:
        if cand.is_dir():
            return cand
    return Path.home() / ".hermes"


def vault_path(hermes: Path) -> Path | None:
    """Coffre Obsidian : variable d'environnement, .env Hermes, puis chemin par défaut."""
    candidates = []
    if os.environ.get("OBSIDIAN_VAULT_PATH"):
        candidates.append(os.environ["OBSIDIAN_VAULT_PATH"])
    env_file = hermes / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8", errors="replace").splitlines():
            if line.strip().startswith("OBSIDIAN_VAULT_PATH="):
                candidates.append(line.split("=", 1)[1].strip().strip('"').strip("'"))
    candidates.append(str(Path.home() / "Documents" / "Obsidian Vault"))
    for c in candidates:
        if c and Path(c).expanduser().is_dir():
            return Path(c).expanduser()
    return None


def connect_ro(path: Path) -> sqlite3.Connection | None:
    if not path.exists():
        return None
    try:
        con = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True, timeout=3)
        con.row_factory = sqlite3.Row
        return con
    except sqlite3.Error:
        return None


def rows(con, sql, params=()):
    if con is None:
        return []
    try:
        return [dict(r) for r in con.execute(sql, params)]
    except sqlite3.Error:
        return []


def get_task_record(hermes: Path, task_id: str) -> dict | None:
    """Une tâche + son dernier run (pour le suivi depuis le chantier)."""
    con = connect_ro(hermes / "kanban.db")
    if con is None:
        return None
    try:
        found = rows(con, "select * from tasks where id=?", (task_id,))
        if not found:
            return None
        t = found[0]
        runs = rows(con, "select id, status, outcome, summary, error, started_at, ended_at "
                        "from task_runs where task_id=? order by id desc limit 1", (task_id,))
    finally:
        con.close()
    latest = runs[0] if runs else {}
    return {
        "id": t.get("id"),
        "title": t.get("title"),
        "assignee": t.get("assignee"),
        "status": t.get("status"),
        "created_at": t.get("created_at"),
        "started_at": t.get("started_at"),
        "completed_at": t.get("completed_at"),
        "result": t.get("result") or "",
        "error": t.get("last_failure_error") or "",
        "run_status": latest.get("status") or "",
        "run_summary": latest.get("summary") or "",
        "run_error": latest.get("error") or "",
    }


def pid_alive(pid) -> bool:
    try:
        pid = int(pid)
    except (TypeError, ValueError):
        return False
    if pid <= 0:
        return False
    if os.name == "nt":
        PROCESS_QUERY_LIMITED_INFORMATION = 0x1000
        handle = ctypes.windll.kernel32.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, False, pid)
        if not handle:
            return False
        code = ctypes.c_ulong()
        ctypes.windll.kernel32.GetExitCodeProcess(handle, ctypes.byref(code))
        ctypes.windll.kernel32.CloseHandle(handle)
        return code.value == 259  # STILL_ACTIVE
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def norm_title(text: str | None) -> str:
    t = (text or "").replace("…", "").replace("...", "").split(" · ")[0]
    return " ".join(t.lower().split())[:48]


def parse_model(config: Path) -> dict:
    if not config.exists():
        return {}
    txt = config.read_text(encoding="utf-8", errors="replace")
    model = re.search(r"^\s*default:\s*[\"']?([^\s\"'#]+)", txt, re.M)
    provider = re.search(r"^\s*provider:\s*[\"']?([^\s\"'#]+)", txt, re.M)
    return {"model": model.group(1) if model else "", "provider": provider.group(1) if provider else ""}


# --------------------------------------------------------------------------- data

def collect(hermes: Path | None = None) -> dict:
    hermes = hermes or hermes_home()
    now = time.time()
    state = connect_ro(hermes / "state.db")
    kanban = connect_ro(hermes / "kanban.db")

    sessions = rows(
        state,
        """select id, source, profile_name, model, billing_provider,
                  coalesce(input_tokens,0) as input_tokens, coalesce(output_tokens,0) as output_tokens,
                  coalesce(cache_read_tokens,0) as cache_read_tokens, coalesce(cache_write_tokens,0) as cache_write_tokens,
                  coalesce(reasoning_tokens,0) as reasoning_tokens,
                  coalesce(actual_cost_usd, estimated_cost_usd, 0) as cost,
                  cost_status, started_at, coalesce(last_activity_at, started_at) as last_activity_at,
                  title, source, coalesce(message_count,0) as message_count,
                  coalesce(tool_call_count,0) as tool_call_count, coalesce(api_call_count,0) as api_call_count
           from sessions order by started_at desc limit 800""",
    )
    tasks = rows(
        kanban,
        """select id, title, assignee, status, priority, created_by, created_at, started_at, completed_at,
                  worker_pid, last_heartbeat_at, current_run_id, session_id, model_override, last_failure_error,
                  consecutive_failures, block_kind
           from tasks order by coalesce(created_at, 0) desc""",
    )
    runs = rows(
        kanban,
        """select id, task_id, profile, status, outcome, started_at, ended_at, last_heartbeat_at,
                  worker_pid, error, summary
           from task_runs order by coalesce(started_at, 0) desc limit 60""",
    )
    events = rows(
        kanban,
        "select task_id, kind, payload, created_at from task_events order by id desc limit 400",
    )

    # --- rattachement session -> tâche (les workers kanban reprennent le titre de la tâche)
    task_by_title = {}
    for t in tasks:
        key = norm_title(t["title"])
        if key and key not in task_by_title:
            task_by_title[key] = t

    def task_for(session):
        if session["source"] not in ("kanban", "cron"):
            return None
        key = norm_title(session.get("title"))
        if not key:
            return None
        if key in task_by_title:
            return task_by_title[key]
        for k, t in task_by_title.items():
            if k.startswith(key[:28]) or key.startswith(k[:28]):
                return t
        return None

    for s in sessions:
        t = task_for(s)
        s["agent"] = (t["assignee"] if t else None) or s.get("profile_name") or "default"
        s["task_title"] = t["title"] if t else s.get("title") or ""

    # --- KPI de dépense
    day0 = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0).timestamp()

    def total(pred):
        sel = [s for s in sessions if pred(s)]
        return {
            "cost": round(sum(float(s["cost"] or 0) for s in sel), 4),
            "sessions": len(sel),
            "input": sum(int(s["input_tokens"] or 0) for s in sel),
            "output": sum(int(s["output_tokens"] or 0) for s in sel),
            "cache_read": sum(int(s["cache_read_tokens"] or 0) for s in sel),
            "api_calls": sum(int(s["api_call_count"] or 0) for s in sel),
        }

    kpis = {
        "today": total(lambda s: (s["started_at"] or 0) >= day0),
        "week": total(lambda s: (s["started_at"] or 0) >= now - 7 * 86400),
        "month": total(lambda s: (s["started_at"] or 0) >= now - 30 * 86400),
        "total": total(lambda s: True),
    }

    # --- agrégations
    def group(keyfn):
        acc = {}
        for s in sessions:
            k = keyfn(s) or "—"
            a = acc.setdefault(k, {"key": k, "cost": 0.0, "sessions": 0, "tokens": 0, "calls": 0})
            a["cost"] += float(s["cost"] or 0)
            a["sessions"] += 1
            a["tokens"] += int(s["input_tokens"] or 0) + int(s["output_tokens"] or 0)
            a["calls"] += int(s["api_call_count"] or 0)
        out = sorted(acc.values(), key=lambda x: -x["cost"])
        for a in out:
            a["cost"] = round(a["cost"], 4)
        return out

    by_agent = group(lambda s: s["agent"])
    by_model = group(lambda s: s.get("model"))
    by_source = group(lambda s: s.get("source"))

    # --- agents en direct
    active_states = ("running", "ready", "scheduled", "todo", "review", "blocked")
    runs_by_task = {}
    for r in runs:
        runs_by_task.setdefault(r["task_id"], []).append(r)

    live = []
    for t in tasks:
        if t["status"] not in active_states:
            continue
        last_run = (runs_by_task.get(t["id"]) or [None])[0]
        pid = t.get("worker_pid") or (last_run or {}).get("worker_pid")
        hb = t.get("last_heartbeat_at") or (last_run or {}).get("last_heartbeat_at")
        live.append(
            {
                "id": t["id"],
                "title": t["title"],
                "agent": t["assignee"] or "—",
                "status": t["status"],
                "priority": t["priority"],
                "created_at": t["created_at"],
                "started_at": t["started_at"],
                "heartbeat_age": round(now - float(hb)) if hb else None,
                "worker_alive": pid_alive(pid) if pid else False,
                "worker_pid": pid,
                "last_error": t.get("last_failure_error"),
                "run_status": (last_run or {}).get("status"),
                "run_outcome": (last_run or {}).get("outcome"),
                "model_override": t.get("model_override"),
            }
        )
    live.sort(key=lambda x: (0 if x["status"] == "running" else 1, -(x["created_at"] or 0)))

    kanban_summary = {
        "by_status": {},
        "by_assignee": {},
        "total": len(tasks),
    }
    for t in tasks:
        kanban_summary["by_status"][t["status"]] = kanban_summary["by_status"].get(t["status"], 0) + 1
        a = t["assignee"] or "—"
        kanban_summary["by_assignee"][a] = kanban_summary["by_assignee"].get(a, 0) + 1

    # --- profils
    profiles = []
    prof_dir = hermes / "profiles"
    roots = [("default", hermes)] + [(d.name, d) for d in sorted(prof_dir.iterdir()) if d.is_dir() and d.name != "default"] if prof_dir.exists() else [("default", hermes)]
    for name, d in roots:
        info = parse_model(d / "config.yaml")
        profiles.append({"name": name, "model": info.get("model", ""), "provider": info.get("provider", "")})

    # --- gateway
    gw_pid = None
    pid_file = hermes / "gateway.pid"
    if pid_file.exists():
        raw = pid_file.read_text(encoding="utf-8", errors="replace").strip()
        try:
            gw_pid = int(json.loads(raw).get("pid"))
        except (ValueError, TypeError, json.JSONDecodeError):
            m = re.search(r"\d+", raw)
            gw_pid = int(m.group()) if m else None

    # --- Obsidian
    vault = vault_path(hermes)
    notes = []
    vault_info = {"path": str(vault) if vault else "", "found": bool(vault), "notes": 0, "recent": []}
    if vault:
        md = []
        for p in vault.rglob("*.md"):
            if any(part.startswith(".") for part in p.relative_to(vault).parts):
                continue
            try:
                st = p.stat()
            except OSError:
                continue
            md.append((st.st_mtime, p.relative_to(vault).as_posix(), st.st_size))
        md.sort(reverse=True)
        vault_info["notes"] = len(md)
        vault_info["recent"] = [
            {"path": rel, "mtime": mtime, "size": size} for mtime, rel, size in md[:12]
        ]

    recent_sessions = []
    for s in sessions[:18]:
        start = s.get("started_at") or 0
        last = s.get("last_activity_at") or start
        recent_sessions.append(
            {
                "id": s["id"],
                "title": (s.get("task_title") or s.get("title") or "(sans titre)")[:90],
                "agent": s["agent"],
                "model": s.get("model") or "—",
                "source": s.get("source") or "—",
                "cost": round(float(s["cost"] or 0), 4),
                "tokens_in": int(s["input_tokens"] or 0),
                "tokens_out": int(s["output_tokens"] or 0),
                "started_at": start,
                "duration": max(0, round(float(last) - float(start))) if start else 0,
                "messages": int(s.get("message_count") or 0),
                "calls": int(s.get("api_call_count") or 0),
            }
        )

    # --- bureau : un poste par agent + flux de communications
    roles = {
        "default": ("Orchestrateur Dev · fullstack", "dev"),
        "architecte": ("Conception & découpage", "dev"),
        "dev-web": ("API + front web", "dev"),
        "dev-mobile": ("App Expo / React Native", "dev"),
        "qa": ("Tests & bugs", "dev"),
        "devops": ("Déploiement & CI/CD", "dev"),
        "secu": ("Audit sécurité", "dev"),
        "maintenance": ("Santé de l'équipe", "dev"),
        "media-lead": ("Orchestrateur Média", "media"),
        "video": ("Scripts & storyboards", "media"),
        "marketing": ("Copy & stratégie", "media"),
        "enseignant": ("Formateur personnel", "autre"),
    }
    task_by_id = {t["id"]: t for t in tasks}
    last_session_by_agent = {}
    for s in sessions:
        a = s.get("agent")
        if a and (a not in last_session_by_agent or (s["started_at"] or 0) > last_session_by_agent[a]):
            last_session_by_agent[a] = s["started_at"] or 0

    cost_by_agent = {a["key"]: a for a in by_agent}
    desks = []
    for p in profiles:
        name = p["name"]
        mine = [t for t in tasks if t["assignee"] == name]
        running = [t for t in mine if t["status"] == "running"]
        queued = [t for t in mine if t["status"] in ("ready", "scheduled", "todo", "review")]
        blocked = [t for t in mine if t["status"] == "blocked"]
        current = (running or queued or blocked or [None])[0]
        if running:
            desk_state = "working"
        elif queued:
            desk_state = "queued"
        elif blocked:
            desk_state = "blocked"
        else:
            desk_state = "idle"
        stamps = [float(v) for v in [last_session_by_agent.get(name)] if v]
        for t in mine:
            for f in ("last_heartbeat_at", "started_at", "completed_at"):
                if t.get(f):
                    stamps.append(float(t[f]))
        desc, unit = roles.get(name, ("Agent", "autre"))
        hb = None
        if current is not None:
            hb = current.get("last_heartbeat_at") or current.get("started_at")
        desks.append(
            {
                "name": name,
                "role": desc,
                "unit": unit,
                "model": p.get("model", ""),
                "provider": p.get("provider", ""),
                "state": desk_state,
                "current": {
                    "id": current["id"],
                    "title": current["title"],
                    "status": current["status"],
                    "heartbeat_age": round(now - float(hb)) if hb and current["status"] == "running" else None,
                    "worker_alive": pid_alive(current.get("worker_pid")) if current and current["status"] == "running" else False,
                }
                if current
                else None,
                "counts": {
                    "running": len(running),
                    "queued": len(queued),
                    "blocked": len(blocked),
                    "done": sum(1 for t in mine if t["status"] == "done"),
                },
                "active_tasks": [
                    {"id": t["id"], "title": t["title"], "status": t["status"]}
                    for t in (running + queued + blocked)[:8]
                ],
                "last_activity_at": max(stamps) if stamps else None,
                "cost": round((cost_by_agent.get(name) or {}).get("cost", 0), 4),
                "sessions": (cost_by_agent.get(name) or {}).get("sessions", 0),
            }
        )

    comms = []

    def short(text, n=220):
        return " ".join(str(text or "").split())[:n]

    for c in rows(kanban, "select task_id, author, body, created_at from task_comments order by id desc limit 120"):
        t = task_by_id.get(c["task_id"]) or {}
        comms.append(
            {
                "ts": float(c["created_at"] or 0),
                "kind": "comment",
                "from": c["author"] or "?",
                "to": t.get("assignee") if t.get("assignee") != c["author"] else None,
                "task": t.get("title", c["task_id"]),
                "text": short(c["body"]),
            }
        )
    for t in tasks:
        if t.get("status") == "archived":
            continue
        if t.get("created_at"):
            comms.append(
                {
                    "ts": float(t["created_at"]),
                    "kind": "task",
                    "from": t.get("created_by") or "?",
                    "to": t.get("assignee"),
                    "task": t["title"],
                    "text": short(t["title"]),
                }
            )
        if t.get("completed_at"):
            comms.append(
                {
                    "ts": float(t["completed_at"]),
                    "kind": "done",
                    "from": t.get("assignee") or "?",
                    "to": t.get("created_by"),
                    "task": t["title"],
                    "text": short(t.get("result") or t["title"]),
                }
            )
    for r in runs:
        if r.get("error"):
            t = task_by_id.get(r["task_id"]) or {}
            comms.append(
                {
                    "ts": float(r.get("ended_at") or r.get("started_at") or 0),
                    "kind": "error",
                    "from": r.get("profile") or "?",
                    "to": t.get("created_by"),
                    "task": t.get("title", r["task_id"]),
                    "text": short(r["error"]),
                }
            )
    for l in rows(kanban, "select parent_id, child_id from task_links"):
        parent = task_by_id.get(l["parent_id"]) or {}
        child = task_by_id.get(l["child_id"]) or {}
        comms.append(
            {
                "ts": float(child.get("created_at") or 0),
                "kind": "link",
                "from": parent.get("assignee") or "?",
                "to": child.get("assignee"),
                "task": child.get("title", ""),
                "text": f"dépend de « {short(parent.get('title', ''), 80)} »",
            }
        )
    for m in load_direct_messages(hermes):
        comms.append(
            {
                "ts": float(m.get("ts") or 0),
                "kind": "direct",
                "from": m.get("from") or "?",
                "to": m.get("to"),
                "task": None,
                "text": short(m.get("text")),
            }
        )
    comms.sort(key=lambda c: -c["ts"])
    comms = comms[:90]

    for con in (state, kanban):
        if con:
            con.close()

    return {
        "generated_at": now,
        "hermes_home": str(hermes),
        "gateway": {"pid": gw_pid, "alive": pid_alive(gw_pid) if gw_pid else False},
        "kpis": kpis,
        "by_agent": by_agent[:12],
        "by_model": by_model[:10],
        "by_source": by_source,
        "live": live[:20],
        "recent_runs": [
            {
                "task_id": r["task_id"],
                "profile": r["profile"],
                "status": r["status"],
                "outcome": r["outcome"],
                "started_at": r["started_at"],
                "ended_at": r["ended_at"],
                "error": (r.get("error") or "")[:160],
                "summary": (r.get("summary") or "")[:200],
            }
            for r in runs[:10]
        ],
        "kanban": kanban_summary,
        "profiles": profiles,
        "desks": desks,
        "comms": comms,
        "sessions": recent_sessions,
        "vault": vault_info,
    }


# --------------------------------------------------------------------------- vault

def vault_list(hermes: Path) -> list[dict]:
    v = vault_path(hermes)
    if not v:
        return []
    out = []
    for p in v.rglob("*.md"):
        if any(part.startswith(".") for part in p.relative_to(v).parts):
            continue
        try:
            st = p.stat()
        except OSError:
            continue
        out.append({"path": p.relative_to(v).as_posix(), "mtime": st.st_mtime, "size": st.st_size})
    out.sort(key=lambda x: -x["mtime"])
    return out


def vault_search(hermes: Path, query: str) -> list[dict]:
    v = vault_path(hermes)
    if not v or not query.strip():
        return []
    needle = query.lower()
    hits = []
    for item in vault_list(hermes):
        p = v / item["path"]
        try:
            text = p.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        low = text.lower()
        idx = low.find(needle)
        if idx >= 0 or needle in item["path"].lower():
            snippet = text[max(0, idx - 60): idx + 140].replace("\n", " ") if idx >= 0 else ""
            hits.append({"path": item["path"], "snippet": snippet.strip()})
        if len(hits) >= 25:
            break
    return hits


def vault_graph(hermes: Path) -> dict:
    """Graphe du coffre : notes = neurones, wikilinks [[...]] / liens .md = connexions."""
    v = vault_path(hermes)
    if not v:
        return {"ok": False, "error": "coffre introuvable", "nodes": [], "links": []}
    notes = {}
    for item in vault_list(hermes):
        rel = item["path"]
        try:
            notes[rel] = (v / rel).read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue

    def stem_of(rel: str) -> str:
        stem = rel.rsplit("/", 1)[-1]
        return stem[:-3] if stem.lower().endswith(".md") else stem

    by_stem = {stem_of(rel).lower(): rel for rel in notes}
    wiki = re.compile(r"\[\[([^\]|#]+)(?:[#|][^\]]*)?\]\]")
    md = re.compile(r"\]\(([^)#]+?\.md)(?:[)#][^)]*)?\)")
    links, seen = [], set()
    for rel, text in notes.items():
        targets = []
        for m in wiki.finditer(text):
            t = m.group(1).strip()
            tgt = by_stem.get(t.lower()) or by_stem.get(t.lower()[:-3]) if t.lower().endswith(".md") else by_stem.get(t.lower())
            if tgt:
                targets.append(tgt)
        for m in md.finditer(text):
            t = m.group(1).strip()
            tgt = by_stem.get(stem_of(t).lower())
            if tgt:
                targets.append(tgt)
        for tgt in targets:
            if tgt == rel:
                continue
            key = tuple(sorted((rel, tgt)))
            if key in seen:
                continue
            seen.add(key)
            links.append({"source": rel, "target": tgt})

    deg = {}
    for l in links:
        deg[l["source"]] = deg.get(l["source"], 0) + 1
        deg[l["target"]] = deg.get(l["target"], 0) + 1
    nodes = []
    for rel, text in notes.items():
        head = next((ln.lstrip("# ").strip() for ln in text.splitlines() if ln.startswith("# ")), stem_of(rel))
        nodes.append({"id": rel, "label": stem_of(rel), "title": head, "words": len(text.split()),
                      "degree": deg.get(rel, 0)})
    return {"ok": True, "path": str(v), "nodes": nodes, "links": links}


def vault_read(hermes: Path, rel: str) -> str:
    v = vault_path(hermes)
    if not v:
        return ""
    target = (v / rel).resolve()
    if not str(target).startswith(str(v.resolve())) or target.suffix.lower() != ".md" or not target.exists():
        return ""
    return target.read_text(encoding="utf-8", errors="replace")[:20000]


# --------------------------------------------------------------------------- création de tâche

def valid_assignees(hermes: Path) -> set[str]:
    names = {"default"}
    prof_dir = hermes / "profiles"
    if prof_dir.exists():
        names |= {d.name for d in prof_dir.iterdir() if d.is_dir() and d.name != "default"}
    return names


def find_hermes() -> str | None:
    exe = shutil.which("hermes")
    if exe:
        return exe
    local = Path(os.environ.get("LOCALAPPDATA", "")) / "hermes" / "hermes-agent" / ".hermes" / "bin"
    for cand in (local / "hermes.exe", local / "hermes.cmd", Path.home() / ".local" / "bin" / "hermes"):
        if cand.exists():
            return str(cand)
    return None


_task_stamps: list[float] = []
_task_lock = threading.Lock()
TASK_RATE = (20, 60.0)   # 20 tâches max par minute


def create_task(hermes: Path, payload: dict) -> tuple[int, dict]:
    """Crée une vraie tâche dans le board kanban (dispatchée par le gateway)."""
    assignee = str(payload.get("assignee") or "").strip()
    title = " ".join(str(payload.get("title") or "").split())
    body = str(payload.get("body") or "").strip()
    if not title or len(title) < 3:
        return 400, {"ok": False, "error": "titre requis (3 caractères minimum)"}
    if len(title) > 200:
        return 400, {"ok": False, "error": "titre trop long (200 caractères max)"}
    if len(body) > 8000:
        return 400, {"ok": False, "error": "description trop longue (8000 caractères max)"}
    if assignee not in valid_assignees(hermes):
        return 400, {"ok": False, "error": f"agent inconnu : {assignee!r}"}

    now = time.time()
    with _task_lock:
        _task_stamps[:] = [s for s in _task_stamps if now - s < TASK_RATE[1]]
        if len(_task_stamps) >= TASK_RATE[0]:
            return 429, {"ok": False, "error": "trop de tâches créées — patiente une minute"}
        _task_stamps.append(now)

    exe = find_hermes()
    if not exe:
        return 500, {"ok": False, "error": "commande hermes introuvable"}

    creator = str(payload.get("created_by") or "").strip()
    if creator not in valid_assignees(hermes):
        creator = "chantier"
    cmd = [exe, "kanban", "create", "--assignee", assignee, "--created-by", creator, "--json"]
    if body:
        cmd += ["--body", body]
    cmd.append(title)
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
    except subprocess.TimeoutExpired:
        return 504, {"ok": False, "error": "hermes kanban create trop lent (60 s)"}
    except OSError as exc:
        return 500, {"ok": False, "error": f"lancement impossible : {exc}"}

    if proc.returncode != 0:
        err = (proc.stderr or proc.stdout or "").strip().splitlines()
        return 500, {"ok": False, "error": err[-1][:300] if err else f"hermes a renvoyé le code {proc.returncode}"}
    try:
        task = json.loads(proc.stdout)
    except ValueError:
        return 500, {"ok": False, "error": "sortie hermes illisible"}

    return 201, {
        "ok": True,
        "task": {
            "id": task.get("id"),
            "title": task.get("title"),
            "assignee": task.get("assignee"),
            "status": task.get("status"),
            "priority": task.get("priority"),
            "created_at": task.get("created_at"),
        },
    }


_chat_locks: dict[str, threading.Lock] = {}
_chat_sessions: dict[str, str] = {}
_chat_guard = threading.Lock()


# ---------- message direct rapide : proxy local Hermes (modèle seul, 2–6 s) ----------

PROXY_PORT = 8645
PROXY_URL = f"http://127.0.0.1:{PROXY_PORT}"
FAST_MODEL = "deepseek/deepseek-v4.1-flash-1017"   # modèle le plus rapide mesuré (~1,3 s) pour le chat direct
_proxy_proc = None
_snap_lock = threading.Lock()
_snap = {"t": 0.0, "desks": {}}
_fast_history: dict[str, list[dict]] = {}


def proxy_up() -> bool:
    try:
        with socket.create_connection(("127.0.0.1", PROXY_PORT), timeout=0.4):
            return True
    except OSError:
        return False


def ensure_proxy() -> bool:
    """Démarre `hermes proxy start` en tâche de fond si le port 8645 ne répond pas."""
    global _proxy_proc
    if proxy_up():
        return True
    exe = find_hermes()
    if not exe:
        return False
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0
    try:
        _proxy_proc = subprocess.Popen(
            [exe, "proxy", "start", "--port", str(PROXY_PORT)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=flags,
        )
    except OSError:
        return False
    for _ in range(48):
        time.sleep(0.25)
        if proxy_up():
            return True
    return False


def desk_snapshot(hermes: Path, name: str) -> dict:
    now = time.time()
    with _snap_lock:
        if now - _snap["t"] > 12 or name not in _snap["desks"]:
            try:
                d = collect(hermes)
                desks = {x["name"]: x for x in d["desks"]}
                state_code = {"working": "travail", "queued": "attente", "blocked": "bloqué", "idle": "repos"}
                team = []
                for x in d["desks"]:
                    cur = (x.get("current") or {}).get("title")
                    extra = f"({cur[:40]})" if cur else ""
                    team.append(f"{x['name']}:{state_code.get(x.get('state'), '?')}{extra}")
                comms = [f"- {c.get('from')}→{c.get('to') or '?'} : {str(c.get('text', ''))[:80]}"
                         for c in (d.get("comms") or [])[:10]]
                _snap["desks"] = desks
                _snap["team"] = " ; ".join(team)
                _snap["comms"] = "\n".join(comms)
                _snap["t"] = now
            except Exception:
                pass
        return dict(_snap["desks"].get(name, {}))


STATE_FR = {"working": "au travail", "queued": "en attente", "blocked": "bloqué", "idle": "au repos"}


_proj_cache = {"t": 0.0, "text": ""}


def project_context(hermes: Path) -> str:
    """Extrait la mémoire projets : coffre Obsidian (Projets.md) + MEMORY.md de l'équipe."""
    now = time.time()
    if now - _proj_cache["t"] < 60:
        return _proj_cache["text"]
    parts = []
    v = vault_path(hermes)
    if v and (v / "Projets.md").exists():
        try:
            parts.append((v / "Projets.md").read_text(encoding="utf-8", errors="replace").strip()[:900])
        except OSError:
            pass
    mem = hermes / "memories" / "MEMORY.md"
    if mem.exists():
        try:
            body = mem.read_text(encoding="utf-8", errors="replace").replace("\r", "").strip()
            parts.append("Mémoire de l'équipe :\n" + body[:1900])
        except OSError:
            pass
    text = "\n\n".join(parts)
    _proj_cache["t"] = now
    _proj_cache["text"] = text
    return text


def build_fast_prompt(name: str, desk: dict, hermes: Path) -> str:
    lines = [
        f"Tu es « {name} », {desk.get('role') or 'Agent'} de l'équipe d'agents Hermes (dev web/mobile/backend, média, formation). "
        f"État cockpit : {STATE_FR.get(desk.get('state'), 'inconnu')}.",
    ]
    if name == "default":
        lines.append(
            "Tu es le chef de projet et l'orchestrateur : tu coordonnes les agents et tu réponds à l'utilisateur."
        )
    lines += [
        "Réponds en français, direct : une réponse courte suffit si c'est évident, développe si l'utilisateur demande des détails ou une action.",
        "Outil `confier_tache` (assignee, title, body) : crée une vraie tâche kanban pour un agent (noms exacts : "
        "default, architecte, dev-web, dev-mobile, qa, devops, secu, maintenance, media-lead, video, marketing, enseignant). "
        "Dès qu'on demande de faire faire quelque chose à un agent (vérifier, corriger, créer, tester, chercher, auditer…), "
        "appelle TOUJOURS `confier_tache` : c'est ce qui réveille réellement l'agent (son écran s'allume et il travaille). "
        "N'utilise `envoyer_message` que pour une simple question d'information sans travail réel : un message direct ne crée aucune tâche et ne réveille pas l'agent.",
        "N'écris jamais toi-même de ligne [action cockpit] ni d'identifiant t_… : ces lignes sont ajoutées par le système quand une vraie action est exécutée. Si tu n'as pas appelé d'outil, ne prétends pas avoir créé de tâche.",
    ]
    team = _snap.get("team")
    if team:
        lines.append("Équipe : " + team)
    comms = _snap.get("comms")
    if comms:
        lines.append("Derniers échanges :\n" + comms)
    ctx = project_context(hermes)
    if ctx:
        lines.append("Projets et mémoire de l'équipe (à utiliser pour répondre précisément) :\n" + ctx)
    return "\n".join(lines)


TASK_TOOL = [{
    "type": "function",
    "function": {
        "name": "confier_tache",
        "description": (
            "Crée une vraie tâche dans le board kanban Hermes et l'assigne à un agent de l'équipe : "
            "l'agent se réveille, travaille réellement et son écran s'allume sur le chantier. "
            "À utiliser par défaut dès qu'on demande à un agent de faire quelque chose (vérifier, créer, corriger, tester, chercher…)."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "assignee": {"type": "string", "description": "Nom exact du profil agent (ex : maintenance, dev-web, video, qa…)"},
                "title": {"type": "string", "description": "Titre court et actionnable de la tâche"},
                "body": {"type": "string", "description": "Description / consignes détaillées (optionnel)"},
            },
            "required": ["assignee", "title"],
        },
    },
}]


def _proxy_completion(payload: dict) -> tuple[int, dict]:
    req = urllib.request.Request(
        PROXY_URL + "/v1/chat/completions", data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": "Bearer cockpit"},
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            return 200, json.loads(resp.read().decode("utf-8"))
    except Exception as exc:  # noqa: BLE001
        return 502, {"error": str(exc)}


_chat_store_lock = threading.Lock()


def _chat_store_path(hermes: Path) -> Path:
    return hermes / "chantier_chat.json"


def load_chat_history(hermes: Path, agent: str) -> list[dict]:
    with _chat_store_lock:
        try:
            data = json.loads(_chat_store_path(hermes).read_text(encoding="utf-8"))
        except (OSError, ValueError):
            data = {}
        return list(data.get(agent) or [])


def append_chat_history(hermes: Path, agent: str, entries: list[dict]) -> None:
    if not entries:
        return
    with _chat_store_lock:
        path = _chat_store_path(hermes)
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            data = {}
        hist = data.setdefault(agent, [])
        now = round(time.time(), 1)
        for e in entries:
            item = dict(e)
            item.setdefault("ts", now)
            hist.append(item)
        if len(hist) > 400:
            del hist[:-400]
        try:
            path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        except OSError:
            pass


AGENT_MESSAGE_TOOL = {
    "type": "function",
    "function": {
        "name": "envoyer_message",
        "description": (
            "Message direct (dialogue rapide) à un autre agent : il répond par chat mais NE fait AUCUN travail réel "
            "et ne crée aucune tâche (son écran reste au repos). Pour confier un vrai travail, utiliser confier_tache."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "to": {"type": "string", "description": "Nom exact de l'agent destinataire"},
                "message": {"type": "string", "description": "Message court à envoyer"},
            },
            "required": ["to", "message"],
        },
    },
}


def _direct_store_path(hermes: Path) -> Path:
    return hermes / "chantier_direct.json"


def load_direct_messages(hermes: Path) -> list[dict]:
    """Messages directs échangés entre agents (journal du chantier)."""
    with _chat_store_lock:
        try:
            data = json.loads(_direct_store_path(hermes).read_text(encoding="utf-8"))
        except (OSError, ValueError):
            data = []
        return list(data) if isinstance(data, list) else []


def append_direct_messages(hermes: Path, entries: list[dict]) -> None:
    if not entries:
        return
    with _chat_store_lock:
        path = _direct_store_path(hermes)
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(data, list):
                data = []
        except (OSError, ValueError):
            data = []
        now = round(time.time(), 1)
        for e in entries:
            item = dict(e)
            item.setdefault("ts", now)
            data.append(item)
        data = data[-300:]
        try:
            path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        except OSError:
            pass


def agent_message(hermes: Path, sender: str, target: str, message: str) -> tuple[int, dict]:
    """Message direct d'un agent à un autre : le destinataire répond via le chat rapide (sans outils)."""
    sender = str(sender or "").strip()
    target = str(target or "").strip()
    message = str(message or "").strip()
    if sender not in valid_assignees(hermes):
        return 400, {"ok": False, "error": f"agent inconnu : {sender!r}"}
    if target not in valid_assignees(hermes):
        return 400, {"ok": False, "error": f"agent inconnu : {target!r}"}
    if sender == target:
        return 400, {"ok": False, "error": "émetteur = destinataire"}
    if not message:
        return 400, {"ok": False, "error": "message vide"}
    if len(message) > 2000:
        return 400, {"ok": False, "error": "message trop long (2000 caractères max)"}
    code, res = fast_chat(hermes, {"assignee": target, "message": f"[Message direct de {sender}] {message}",
                                   "fast": True, "tools": False})
    if code != 200 or not res.get("ok"):
        return (code if code != 200 else 502), {"ok": False, "error": res.get("error", "échec du destinataire")}
    reply = res.get("reply", "")
    append_chat_history(hermes, sender, [{"role": "action",
                                          "content": f"Message envoyé à {target} : {message} — réponse : {reply}"}])
    t_now = round(time.time(), 1)
    append_direct_messages(hermes, [
        {"ts": t_now, "from": sender, "to": target, "text": message},
        {"ts": t_now + 0.1, "from": target, "to": sender, "text": reply},
    ])
    return 200, {"ok": True, "reply": reply, "elapsed": res.get("elapsed"), "from": sender, "to": target}


_ACTION_HINT = re.compile(
    r"\b(v[ée]rifi\w*|demande\w*|dis\b|dit\b|donne\w*|fais\w*|fait\w*|cr[ée]\w*|corrige\w*|teste\w*|cherche\w*|"
    r"trouve\w*|audit\w*|envoie\w*|lance\w*|relance\w*|pr[ée]pare\w*|r[ée]sume\w*|rappelle\w*|ajoute\w*|supprime\w*|"
    r"migre\w*|d[ée]ploie\w*|installe\w*|occupe\w*|g[èe]re\w*|assure\w*|ordre|mission|rapport|bug|erreur|explique\w*|"
    r"check\w*|verifi\w*)\b", re.I)


def _looks_like_action(text: str) -> bool:
    return bool(_ACTION_HINT.search(text or ""))


def _profile_env_key(hermes: Path, name: str) -> str:
    """Clé DeepSeek du profil, sinon celle de la racine."""
    for envp in (PROFILES_DIR / name / ".env", ROOT_ENV):
        try:
            for line in envp.read_text(encoding="utf-8", errors="replace").splitlines():
                if line.startswith("DEEPSEEK_API_KEY"):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
        except OSError:
            pass
    return ""


def _root_provider() -> str:
    try:
        txt = ROOT_CONFIG.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return "nous"
    m = re.search(r"^\s*provider:\s*['\"]?([A-Za-z0-9_-]+)", txt, re.M)
    return m.group(1) if m else "nous"


def _deepseek_completion(payload: dict, api_key: str) -> tuple[int, dict]:
    """Appel direct à l'API DeepSeek (le cockpit ne passe pas par le proxy Nous)."""
    req = urllib.request.Request(
        "https://api.deepseek.com/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + api_key},
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            return 200, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        try:
            return exc.code, json.loads(body)
        except ValueError:
            return exc.code, {"error": body[:300]}
    except Exception as exc:  # noqa: BLE001
        return 502, {"error": str(exc)}


def _apply_root_provider(provider: str) -> dict:
    """Passe aussi la config racine (profil 'default' = racine) au fournisseur choisi."""
    if not ROOT_CONFIG.exists():
        return {"ok": False, "error": "config racine absente"}
    try:
        txt = ROOT_CONFIG.read_text(encoding="utf-8")
    except OSError as exc:
        return {"ok": False, "error": str(exc)}
    if provider == "deepseek":
        txt, n1 = re.subn(r"^(\s*)provider:.*$", r'\1provider: "deepseek"', txt, count=1, flags=re.M)
        txt, n2 = re.subn(r"^(\s*)base_url:.*$", r"\1base_url: https://api.deepseek.com/v1", txt, count=1, flags=re.M)
        txt, n3 = re.subn(r"^(\s*)default:.*$", r'\1default: "deepseek-flash"', txt, count=1, flags=re.M)
    else:
        txt, n1 = re.subn(r"^(\s*)provider:.*$", r'\1provider: "nous"', txt, count=1, flags=re.M)
        txt, n2 = re.subn(r"^(\s*)base_url:.*$", r"\1base_url: https://inference-api.nousresearch.com/v1", txt, count=1, flags=re.M)
        txt, n3 = re.subn(r"^(\s*)default:.*$", r'\1default: "anthropic/claude-sonnet-5.5"', txt, count=1, flags=re.M)
    if not (n1 and n2):
        return {"ok": False, "error": "bloc model du config racine introuvable"}
    try:
        ROOT_CONFIG.write_text(txt, encoding="utf-8")
    except OSError as exc:
        return {"ok": False, "error": str(exc)}
    return {"ok": True, "provider": provider, "default_model_set": bool(n3)}


def fast_chat(hermes: Path, payload: dict) -> tuple[int, dict]:
    assignee = str(payload.get("assignee") or "").strip()
    message = str(payload.get("message") or "").strip()
    reset = bool(payload.get("reset"))
    if not message:
        return 400, {"ok": False, "error": "message vide"}
    if len(message) > 4000:
        return 400, {"ok": False, "error": "message trop long (4000 caractères max)"}
    if assignee not in valid_assignees(hermes):
        return 400, {"ok": False, "error": f"agent inconnu : {assignee!r}"}
    prof = _profile_config(assignee) or {}
    provider = str(prof.get("provider") or _root_provider() or "nous")
    if provider == "deepseek":
        key = _profile_env_key(hermes, assignee) or _root_deepseek_key()
        if not key:
            return 503, {"ok": False, "error": "clé DEEPSEEK_API_KEY absente"}
        model = str(prof.get("model") or ("deepseek-v4-pro" if assignee == "architecte" else "deepseek-flash"))
        def complete(req):
            return _deepseek_completion(req, key)
    else:
        if not ensure_proxy():
            return 503, {"ok": False, "error": "proxy modèle indisponible (hermes proxy start)"}
        model = FAST_MODEL
        def complete(req):
            return _proxy_completion(req)

    desk = desk_snapshot(hermes, assignee)
    stored = [] if reset else load_chat_history(hermes, assignee)
    # budget de contexte : on remonte l'historique complet depuis la fin tant que ça tient dans ~8000 caractères
    budget = 8000
    ctx_msgs = []
    for m in reversed(stored):
        role = "user" if m.get("role") == "user" else "assistant"
        content = str(m.get("content") or "").strip()
        if not content:
            continue
        if m.get("role") == "action":
            content = "[action cockpit] " + content
        if len(content) + 12 > budget:
            break
        budget -= len(content) + 12
        ctx_msgs.append({"role": role, "content": content})
    ctx_msgs.reverse()
    messages = [{"role": "system", "content": build_fast_prompt(assignee, desk, hermes)}]
    messages += ctx_msgs
    messages.append({"role": "user", "content": message})
    t0 = time.time()
    actions: list[dict] = []
    reply = ""
    allow_tools = bool(payload.get("tools", True))
    tool_list = (TASK_TOOL + [AGENT_MESSAGE_TOOL]) if allow_tools else []
    nudged = False
    for _round in range(4):
        req_payload = {"model": model, "messages": messages, "max_tokens": 1200, "temperature": 0.4}
        if tool_list:
            req_payload["tools"] = tool_list
        code, data = complete(req_payload)
        if code != 200:
            return code, {"ok": False, "error": f"modèle indisponible : {data.get('error')}"}
        try:
            msg = data["choices"][0]["message"]
        except (KeyError, IndexError, TypeError):
            return 502, {"ok": False, "error": "réponse du modèle illisible"}
        calls = msg.get("tool_calls") or []
        if not calls:
            reply = (msg.get("content") or "").strip()
            # relance unique : demande d'action mais le modèle a répondu en texte sans appeler d'outil
            if (not actions) and (not nudged) and allow_tools and _looks_like_action(message):
                nudged = True
                messages.append({
                    "role": "system",
                    "content": "ACTION REQUISE : cette demande attend un vrai travail d'agent. "
                               "Appelle maintenant l'outil confier_tache (ou envoyer_message si c'est juste une question) ; ne réponds pas en texte seul.",
                })
                reply = ""
                continue
            break
        messages.append({"role": "assistant", "content": msg.get("content") or "", "tool_calls": calls})
        for call in calls:
            fn = call.get("function") or {}
            name = fn.get("name")
            try:
                args = json.loads(fn.get("arguments") or "{}")
            except ValueError:
                args = {}
            if name == "confier_tache":
                c, res = create_task(hermes, {"assignee": args.get("assignee"), "title": args.get("title"),
                                              "body": args.get("body") or "", "created_by": assignee})
                if c == 201 and res.get("ok"):
                    t = res["task"]
                    actions.append({"type": "task", "assignee": t.get("assignee"), "id": t.get("id"),
                                    "title": t.get("title"), "status": t.get("status")})
                    tool_content = json.dumps({"ok": True, "id": t.get("id"), "assignee": t.get("assignee"),
                                                "status": t.get("status")}, ensure_ascii=False)
                else:
                    tool_content = json.dumps({"ok": False, "error": res.get("error", "échec de création")}, ensure_ascii=False)
            elif name == "envoyer_message":
                to = str(args.get("to") or "").strip()
                msg_txt = str(args.get("message") or "").strip()
                c2, res2 = agent_message(hermes, assignee, to, msg_txt)
                if c2 == 200 and res2.get("ok"):
                    actions.append({"type": "message", "to": to, "message": msg_txt, "reply": res2.get("reply", "")})
                    tool_content = json.dumps({"ok": True, "reply": res2.get("reply", "")}, ensure_ascii=False)
                else:
                    tool_content = json.dumps({"ok": False, "error": res2.get("error", "échec")}, ensure_ascii=False)
            else:
                tool_content = json.dumps({"ok": False, "error": f"outil inconnu : {name}"}, ensure_ascii=False)
            messages.append({"role": "tool", "tool_call_id": call.get("id"), "name": str(name or ""), "content": tool_content})
        # relance si le modèle s'est contenté d'un message direct pour une vraie demande de travail
        if (actions and all(a.get("type") == "message" for a in actions) and not nudged
                and allow_tools and _looks_like_action(message)):
            nudged = True
            messages.append({
                "role": "system",
                "content": "Un message direct n'accomplit aucun travail réel (l'écran de l'agent reste au repos). "
                           "Crée maintenant une vraie tâche avec confier_tache pour cette demande.",
            })
            reply = ""
    if not reply:
        reply = "C'est fait." if actions else "(pas de réponse)"
    if reply:
        # garde-fou : le modèle ne doit pas fabriquer de fausses lignes d'action / faux identifiants
        cleaned = []
        for ln in reply.splitlines():
            if re.match(r"^\s*\[action", ln):
                continue
            ids = re.findall(r"\bt_[0-9a-f]{8}\b", ln)
            if ids and not any(a.get("id") in ids for a in actions):
                continue
            cleaned.append(ln)
        cleaned_txt = "\n".join(cleaned).strip()
        if cleaned_txt:
            reply = cleaned_txt
        elif not actions:
            reply = "Aucune action réelle n'a été exécutée."
    entries = [{"role": "user", "content": message}]
    for act in actions:
        if act.get("type") == "message":
            continue  # déjà journalisé par agent_message côté émetteur
        entries.append({"role": "action",
                        "content": f"Tâche {act.get('id')} confiée à {act.get('assignee')} ({act.get('status')}) : {act.get('title')}"})
    entries.append({"role": "assistant", "content": reply})
    append_chat_history(hermes, assignee, entries)
    return 200, {
        "ok": True, "reply": reply, "elapsed": round(time.time() - t0, 1),
        "mode": "rapide", "model": model, "resumed": True, "actions": actions,
    }


def chat_with_agent(hermes: Path, payload: dict) -> tuple[int, dict]:
    """Message direct à un agent : lance `hermes -p <agent> chat -Q -q <msg>` et renvoie sa réponse.
    La session est reprise au message suivant (--resume) pour garder le fil de la conversation."""
    assignee = str(payload.get("assignee") or "").strip()
    message = str(payload.get("message") or "").strip()
    reset = bool(payload.get("reset"))
    if not message:
        return 400, {"ok": False, "error": "message vide"}
    if len(message) > 4000:
        return 400, {"ok": False, "error": "message trop long (4000 caractères max)"}
    if assignee not in valid_assignees(hermes):
        return 400, {"ok": False, "error": f"agent inconnu : {assignee!r}"}
    exe = find_hermes()
    if not exe:
        return 500, {"ok": False, "error": "commande hermes introuvable"}

    with _chat_guard:
        lock = _chat_locks.setdefault(assignee, threading.Lock())
    if not lock.acquire(timeout=1):
        return 429, {"ok": False, "error": f"{assignee} est déjà en train de répondre — patiente"}
    try:
        sid = None if reset else _chat_sessions.get(assignee)
        cmd = [exe, "-p", assignee, "chat", "-Q", "-q", message]
        if sid:
            cmd += ["--resume", sid]
        t0 = time.time()
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=240)
        except subprocess.TimeoutExpired:
            return 504, {"ok": False, "error": "l'agent n'a pas répondu en 240 secondes"}
        except OSError as exc:
            return 500, {"ok": False, "error": f"lancement impossible : {exc}"}
        elapsed = round(time.time() - t0, 1)
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "").strip().splitlines()
            return 500, {"ok": False, "error": err[-1][:300] if err else f"hermes a renvoyé le code {proc.returncode}"}
        lines = proc.stdout.strip().splitlines()
        err_lines = proc.stderr.strip().splitlines()
        new_sid = None
        for src in (lines, err_lines):
            for i in range(len(src) - 1, -1, -1):
                if src[i].startswith("session_id:"):
                    new_sid = src[i].split(":", 1)[1].strip()
                    del src[i]
                    break
            if new_sid:
                break
        reply = "\n".join(lines).strip() or "\n".join(err_lines).strip()
        if new_sid:
            _chat_sessions[assignee] = new_sid
        append_chat_history(hermes, assignee, [
            {"role": "user", "content": message},
            {"role": "assistant", "content": reply},
        ])
        return 200, {"ok": True, "reply": reply, "session_id": new_sid, "elapsed": elapsed, "resumed": bool(sid)}
    finally:
        lock.release()


# ---------- boucle de retour : commentaires et livraisons réveillent le créateur ----------

_watch = {"init": False, "comment_id": 0, "done_ts": 0.0, "reactions": {}, "recent": [], "lock": threading.Lock()}


def _notify_agent(hermes: Path, target: str, author: str, title: str, text: str, task_id: str, kind: str) -> None:
    emoji = "💬" if kind == "comment" else "✅"
    line = f"{emoji} {author} — « {title} » : {text}"
    now = time.time()
    with _watch["lock"]:
        _watch["recent"] = [x for x in _watch["recent"] if now - x < 60]
        count = _watch["reactions"].get(task_id, 0)
        can_react = len(_watch["recent"]) < 12 and count < 4
        if can_react:
            _watch["reactions"][task_id] = count + 1
            _watch["recent"].append(now)
    if not can_react:
        append_chat_history(hermes, target, [{"role": "action", "content": line}])
        return
    verb = "a commenté" if kind == "comment" else "a livré"
    prompt = (
        f"[Notification du board] {author} {verb} la tâche « {title} » : {text}\n"
        "Réagis en une ou deux phrases (accusé, décision ou consigne). "
        "Tu peux utiliser confier_tache si une action est nécessaire, ou envoyer_message pour lui répondre directement."
    )
    try:
        fast_chat(hermes, {"assignee": target, "message": prompt, "fast": True, "tools": True})
    except Exception:
        append_chat_history(hermes, target, [{"role": "action", "content": line}])


def board_watch_tick(hermes: Path) -> None:
    path = hermes / "kanban.db"
    if not path.exists():
        return
    try:
        con = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)
    except sqlite3.Error:
        return
    con.row_factory = sqlite3.Row
    try:
        if not _watch["init"]:
            row = con.execute("select coalesce(max(id),0) m from task_comments").fetchone()
            _watch["comment_id"] = int(row["m"] or 0)
            row = con.execute("select coalesce(max(completed_at),0) m from tasks where status='done'").fetchone()
            _watch["done_ts"] = float(row["m"] or 0)
            _watch["init"] = True
            return
        agents = valid_assignees(hermes)
        rows = con.execute(
            """select c.id, c.task_id, c.author, c.body, t.title, t.assignee, t.created_by
               from task_comments c left join tasks t on t.id = c.task_id
               where c.id > ? order by c.id limit 20""", (_watch["comment_id"],)).fetchall()
        for r in rows:
            _watch["comment_id"] = max(_watch["comment_id"], int(r["id"]))
            author = str(r["author"] or "").strip()
            creator = str(r["created_by"] or "").strip()
            if not author or not creator or author == creator:
                continue
            if creator not in agents or author not in agents:
                continue
            body_txt = " ".join(str(r["body"] or "").split())[:350]
            _notify_agent(hermes, creator, author, r["title"] or r["task_id"], body_txt, r["task_id"], "comment")
        rows = con.execute(
            """select id, title, assignee, created_by, completed_at, coalesce(result,'') as res
               from tasks where status='done' and coalesce(completed_at,0) > ? order by completed_at limit 10""",
            (_watch["done_ts"],)).fetchall()
        for r in rows:
            _watch["done_ts"] = max(_watch["done_ts"], float(r["completed_at"] or 0))
            creator = str(r["created_by"] or "").strip()
            assignee = str(r["assignee"] or "").strip()
            if creator not in agents or not assignee or creator == assignee:
                continue
            res_text = " ".join(str(r["res"] or "").split())[:300] or "(livré)"
            _notify_agent(hermes, creator, assignee, r["title"] or str(r["id"]), res_text, r["id"], "done")
    finally:
        con.close()


def board_watch_loop(hermes: Path) -> None:
    while True:
        try:
            board_watch_tick(hermes)
        except Exception:
            pass
        time.sleep(2.5)


# --------------------------------------------------------------------------- HTTP

class Handler(BaseHTTPRequestHandler):
    hermes = hermes_home()

    def log_message(self, *args):  # silence
        pass

    def _send(self, code: int, body: bytes, ctype: str):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "600")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path not in ("/api/task", "/api/chat", "/api/agent-message", "/api/config/switch"):
            self._send(404, b"not found", "text/plain")
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > 64 * 1024:
            self._send(400, json.dumps({"ok": False, "error": "corps JSON requis (64 Ko max)"}).encode(), "application/json; charset=utf-8")
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            self._send(400, json.dumps({"ok": False, "error": "JSON invalide"}).encode(), "application/json; charset=utf-8")
            return
        if not isinstance(payload, dict):
            self._send(400, json.dumps({"ok": False, "error": "objet JSON attendu"}).encode(), "application/json; charset=utf-8")
            return
        if parsed.path == "/api/config/switch":
            result = apply_switch(str(payload.get("provider") or ""))
            code = 200 if result.get("ok") else 400
        elif parsed.path == "/api/chat":
            if payload.get("fast", True):
                code, result = fast_chat(self.hermes, payload)
            else:
                code, result = chat_with_agent(self.hermes, payload)
        elif parsed.path == "/api/agent-message":
            code, result = agent_message(self.hermes, str(payload.get("from") or ""), str(payload.get("to") or ""), str(payload.get("message") or ""))
        else:
            code, result = create_task(self.hermes, payload)
        self._send(code, json.dumps(result, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        if parsed.path.startswith("/api/task/"):
            task_id = parsed.path[len("/api/task/"):]
            rec = get_task_record(self.hermes, task_id)
            if not rec:
                self._send(404, json.dumps({"ok": False, "error": "tâche introuvable"}).encode(), "application/json; charset=utf-8")
                return
            self._send(200, json.dumps({"ok": True, "task": rec}, ensure_ascii=False).encode(), "application/json; charset=utf-8")
            return
        if parsed.path in ("/", "/index.html", "/cockpit"):
            page = (HERE / "cockpit.html").read_bytes()
            self._send(200, page, "text/html; charset=utf-8")
        elif parsed.path in ("/bureau", "/bureau.html"):
            page = (HERE / "bureau.html").read_bytes()
            self._send(200, page, "text/html; charset=utf-8")
        elif parsed.path in ("/chantier", "/chantier.html", "/chantier-3d"):
            target = HERE.parent.parent / "sandbox" / "chantier-3d" / "chantier.html"
            if target.exists():
                self._send(200, target.read_bytes(), "text/html; charset=utf-8")
            else:
                self._send(404, b"chantier-3d introuvable (sandbox/chantier-3d/chantier.html)", "text/plain")
        elif parsed.path == "/api/data":
            self._send(200, json.dumps(collect(self.hermes)).encode(), "application/json; charset=utf-8")
        elif parsed.path == "/api/chat/history":
            agent = qs.get("agent", [""])[0]
            hist = load_chat_history(self.hermes, agent)
            msgs = []
            for m in hist:
                role = m.get("role")
                text = str(m.get("content") or "")
                ts = m.get("ts")
                if role == "user":
                    mm = re.match(r"^\[Message direct de ([^\]]+)\]\s*(.*)$", text, re.S)
                    if mm:
                        msgs.append({"who": "from", "from": mm.group(1), "text": mm.group(2), "ts": ts})
                    else:
                        msgs.append({"who": "me", "text": text, "ts": ts})
                elif role == "action":
                    mm = re.match(r"^Message envoyé à (.+?) : (.*?) — réponse : (.*)$", text, re.S)
                    if mm:
                        msgs.append({"who": "to", "from": agent, "to": mm.group(1), "text": mm.group(2), "ts": ts})
                        msgs.append({"who": "from", "from": mm.group(1), "text": mm.group(3), "ts": ts})
                    else:
                        msgs.append({"who": "action", "text": text, "ts": ts})
                else:
                    msgs.append({"who": "agent", "text": text, "ts": ts})
            self._send(200, json.dumps({"ok": True, "agent": agent, "messages": msgs}, ensure_ascii=False).encode(), "application/json; charset=utf-8")
        elif parsed.path in ("/graphe", "/graph", "/neurones"):
            target = HERE / "graphe.html"
            if target.exists():
                self._send(200, target.read_bytes(), "text/html; charset=utf-8")
            else:
                self._send(404, b"graphe.html introuvable", "text/plain")
        elif parsed.path in ("/config", "/fournisseur"):
            target = HERE / "config.html"
            if target.exists():
                self._send(200, target.read_bytes(), "text/html; charset=utf-8")
            else:
                self._send(404, b"config.html introuvable", "text/plain")
        elif parsed.path == "/api/config":
            self._send(200, json.dumps(config_snapshot()).encode(), "application/json; charset=utf-8")
        elif parsed.path == "/api/vault/graph":
            self._send(200, json.dumps(vault_graph(self.hermes), ensure_ascii=False).encode(), "application/json; charset=utf-8")
        elif parsed.path == "/api/vault/search":
            q = qs.get("q", [""])[0]
            self._send(200, json.dumps(vault_search(self.hermes, q)).encode(), "application/json; charset=utf-8")
        elif parsed.path == "/api/vault/note":
            rel = qs.get("path", [""])[0]
            self._send(200, json.dumps({"path": rel, "content": vault_read(self.hermes, rel)}).encode(), "application/json; charset=utf-8")
        else:
            self._send(404, b"not found", "text/plain")


# --------------------------------------------------------------------------- texte

def fmt_usd(v: float) -> str:
    return f"{v:,.2f} $".replace(",", " ")


def print_text(data: dict):
    k = data["kpis"]
    print("COCKPIT HERMES —", datetime.fromtimestamp(data["generated_at"]).strftime("%d/%m/%Y %H:%M:%S"))
    print(f"Gateway : {'actif (pid %s)' % data['gateway']['pid'] if data['gateway']['alive'] else 'arrêté'}")
    print(f"Aujourd'hui : {fmt_usd(k['today']['cost'])} · {k['today']['sessions']} session(s) · {k['today']['api_calls']} appels API")
    print(f"7 jours     : {fmt_usd(k['week']['cost'])} · {k['week']['sessions']} session(s)")
    print(f"30 jours    : {fmt_usd(k['month']['cost'])} · {k['month']['sessions']} session(s)")
    print(f"Total       : {fmt_usd(k['total']['cost'])} · {k['total']['sessions']} session(s) · "
          f"{k['total']['input']:,} tokens in / {k['total']['output']:,} out".replace(",", " "))
    print("\nDépense par agent :")
    for a in data["by_agent"]:
        print(f"  {a['key']:<14} {fmt_usd(a['cost']):>10}  {a['sessions']:>3} session(s)")
    print("\nDépense par modèle :")
    for a in data["by_model"]:
        print(f"  {a['key']:<34} {fmt_usd(a['cost']):>10}  {a['sessions']:>3} session(s)")
    print("\nAgents en direct :")
    if not data["live"]:
        print("  aucun")
    for t in data["live"]:
        hb = f"heartbeat il y a {t['heartbeat_age']}s" if t["heartbeat_age"] is not None else "pas de heartbeat"
        print(f"  [{t['status']:<8}] {t['agent']:<12} {t['title'][:60]:<60} {hb}{' · worker vivant' if t['worker_alive'] else ''}")
    v = data["vault"]
    print(f"\nMémoire Obsidian : {v['notes']} note(s) — {v['path'] if v['found'] else 'coffre introuvable'}")


# --------------------------------------------------------------------------- fournisseurs

HERMES_HOME = hermes_home()
PROFILES_DIR = HERMES_HOME / "profiles"
ROOT_ENV = HERMES_HOME / ".env"
ROOT_CONFIG = HERMES_HOME / "config.yaml"

NOUS_MODELS = {
    "architecte": "anthropic/claude-opus-5.5",
    "default": "anthropic/claude-sonnet-5.5",
    "dev-web": "anthropic/claude-sonnet-5.5",
    "dev-mobile": "google/gemini-4-argon",
    "qa": "anthropic/claude-sonnet-5.5",
    "devops": "openai/gpt-6-luna",
    "secu": "anthropic/claude-sonnet-5.5",
    "maintenance": "anthropic/claude-sonnet-5.5",
    "media-lead": "anthropic/claude-sonnet-5.5",
    "video": "google/gemini-4-argon",
    "marketing": "openai/gpt-6-luna",
    "enseignant": "anthropic/claude-sonnet-5.5",
}


def _root_deepseek_key() -> str:
    try:
        for line in ROOT_ENV.read_text(encoding="utf-8").splitlines():
            if line.startswith("DEEPSEEK_API_KEY"):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        pass
    return ""


def _profile_config(name: str) -> dict:
    cp = PROFILES_DIR / name / "config.yaml"
    if not cp.exists():
        return {}
    txt = cp.read_text(encoding="utf-8", errors="replace")
    m = re.search(r"^\s*default:\s*(\S+)\s*$", txt, re.M)
    p = re.search(r"^\s*provider:\s*(\S+)\s*$", txt, re.M)
    return {"model": m.group(1) if m else None, "provider": p.group(1) if p else None}


def _write_profile_model(name: str, model: str, provider: str) -> None:
    d = PROFILES_DIR / name
    d.mkdir(parents=True, exist_ok=True)
    cp = d / "config.yaml"
    txt = cp.read_text(encoding="utf-8") if cp.exists() else ""
    if not txt.strip():
        txt = f"model:\n  default: {model}\n  provider: {provider}\n_config_version: 53\n"
    else:
        txt, n1 = re.subn(r"^(\s*)default:\s*\S+\s*$", lambda m: f"{m.group(1)}default: {model}", txt, count=1, flags=re.M)
        txt, n2 = re.subn(r"^(\s*)provider:\s*\S+\s*$", lambda m: f"{m.group(1)}provider: {provider}", txt, count=1, flags=re.M)
        if n1 == 0:
            if re.search(r"^model:\s*$", txt, re.M):
                txt = re.sub(r"^model:\s*$", f"model:\n  default: {model}\n  provider: {provider}", txt, count=1, flags=re.M)
            else:
                txt = f"model:\n  default: {model}\n  provider: {provider}\n" + txt
        elif n2 == 0:
            if re.search(r"^model:\s*$", txt, re.M):
                txt = re.sub(r"^model:\s*$", f"model:\n  provider: {provider}", txt, count=1, flags=re.M)
            else:
                txt = txt.replace("default:", f"provider: {provider}\ndefault:", 1)
    cp.write_text(txt, encoding="utf-8", newline="\n")
    if provider == "deepseek":
        key = _root_deepseek_key()
        if key:
            envp = d / ".env"
            lines = envp.read_text(encoding="utf-8").splitlines() if envp.exists() else []
            out, seen = [], False
            for ln in lines:
                if ln.startswith("DEEPSEEK_API_KEY"):
                    out.append("DEEPSEEK_API_KEY=" + key); seen = True
                else:
                    out.append(ln)
            if not seen:
                out.append("DEEPSEEK_API_KEY=" + key)
            envp.write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")


def _backup_switch(provider: str) -> Path:
    b = HERMES_HOME / "backups" / f"cockpit-switch-{provider}-{datetime.now().strftime('%Y%m%d-%H%M%S')}"
    b.mkdir(parents=True, exist_ok=True)
    if PROFILES_DIR.exists():
        shutil.copytree(PROFILES_DIR, b / "profiles", dirs_exist_ok=True)
    if ROOT_ENV.exists():
        shutil.copy2(ROOT_ENV, b / "env")
    if ROOT_CONFIG.exists():
        shutil.copy2(ROOT_CONFIG, b / "config")
    return b


def apply_switch(provider: str) -> dict:
    if provider not in ("nous", "deepseek"):
        return {"ok": False, "error": "provider doit être 'nous' ou 'deepseek'"}
    if not PROFILES_DIR.exists():
        return {"ok": False, "error": "dossier profiles introuvable"}
    names = sorted(p.name for p in PROFILES_DIR.iterdir() if p.is_dir() and (p / "config.yaml").exists())
    if not names:
        return {"ok": False, "error": "aucun profil configuré"}
    _backup_switch(provider)
    changes = []
    for name in names:
        if provider == "deepseek":
            model = "deepseek-v4-pro" if name == "architecte" else "deepseek-flash"
        else:
            model = NOUS_MODELS.get(name, "anthropic/claude-sonnet-5.5")
        _write_profile_model(name, model, provider)
        changes.append({"name": name, "model": model, "provider": provider})
    root = _apply_root_provider(provider)
    warnings = ["workers en cours : ancien modèle conservé ; redémarrer le gateway pour la session principale"]
    if not root.get("ok"):
        warnings.append("config racine non mise à jour : " + str(root.get("error")))
    return {
        "ok": True,
        "provider": provider,
        "profiles": changes,
        "root": root,
        "warning": " · ".join(warnings),
    }


def _nous_gauges(timeout: float = 8.0) -> dict:
    try:
        from concurrent.futures import ThreadPoolExecutor
        sys.path.insert(0, str(HERMES_HOME / "hermes-agent"))
        from hermes_cli.nous_account import get_nous_portal_account_info
        with ThreadPoolExecutor(max_workers=1) as ex:
            info = ex.submit(lambda: get_nous_portal_account_info(force_fresh=True)).result(timeout=timeout)
    except Exception as e:
        return {"ok": False, "error": str(e)[:200]}

    def g(o, *attrs):
        for a in attrs:
            o = getattr(o, a, None)
            if o is None:
                return None
        return o

    gauges = []
    for x in (g(info, "usage_window", "gauges") or g(info, "gauges") or []):
        gauges.append({
            "label": getattr(x, "label", str(x)),
            "used_bp": getattr(x, "used_bp", 0),
            "resets_at_ms": getattr(x, "resets_at_ms", None),
        })
    return {
        "ok": True,
        "plan": g(info, "plan"),
        "gauges": gauges,
        "keep_going": g(info, "keep_going_on_credits"),
        "credits": g(info, "purchased_credits_remaining"),
        "subscription_credits": g(info, "subscription_credits_remaining"),
        "paid_access": g(info, "paid_service_access"),
    }


def _deepseek_models(timeout: float = 8.0) -> dict:
    key = _root_deepseek_key()
    if not key:
        return {"ok": False, "error": "clé DEEPSEEK_API_KEY absente"}
    try:
        req = urllib.request.Request("https://api.deepseek.com/v1/models", headers={"Authorization": "Bearer " + key})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            d = json.load(r)
        return {"ok": True, "models": [m.get("id") for m in d.get("data", [])]}
    except Exception as e:
        return {"ok": False, "error": str(e)[:200]}


def config_snapshot() -> dict:
    profiles = []
    if PROFILES_DIR.exists():
        for p in sorted(PROFILES_DIR.iterdir()):
            if p.is_dir() and (p / "config.yaml").exists():
                c = _profile_config(p.name)
                profiles.append({"name": p.name, "model": c.get("model"), "provider": c.get("provider")})
    return {"ok": True, "profiles": profiles, "nous": _nous_gauges(), "deepseek": _deepseek_models()}


# --------------------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser(description="Cockpit Hermes (lecture seule)")
    ap.add_argument("--port", type=int, default=PORT)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--no-open", action="store_true")
    ap.add_argument("--text", action="store_true", help="résumé texte puis sortie")
    args = ap.parse_args()

    if args.text:
        print_text(collect())
        return

    server = ThreadingHTTPServer((args.host, args.port), Handler)
    url = f"http://{args.host}:{args.port}/"
    print(f"Cockpit Hermes prêt : {url}")
    print(f"  hermes_home = {Handler.hermes}")
    print("  Ctrl+C pour arrêter")
    threading.Thread(target=ensure_proxy, daemon=True).start()
    threading.Thread(target=board_watch_loop, args=(Handler.hermes,), daemon=True).start()
    if not args.no_open:
        threading.Thread(target=lambda: (time.sleep(0.6), webbrowser.open(url)), daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\narrêt")


if __name__ == "__main__":
    main()
