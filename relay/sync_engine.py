#!/usr/bin/env python3
"""ENGINE ĐỒNG BỘ HUB ↔ RELAY — prototype phía ghế muse (V1, 08/12/2026).

Thiết kế: files/he-thong-multiagent/relay/ENGINE-DONG-BO-HUB-RELAY-V1-2026-12-08.md

Việc của engine (chỉ ĐỌC 2 nguồn + ĐẨY snapshot — không sửa Hub, không sửa trạm):
  1. Đọc Hub qua client MCP của ghế muse: agent_heartbeat (task mình giữ + việc mới
     được giao) · task_list_eligible (bảng NEW đủ điều kiện) · daily_stats (task
     chạm trong ngày theo mọi ghế + nhịp agent).
  2. Đọc Relay: GET /health + GET /hotline (mọi tin + trạng thái ack theo ghế).
  3. Hợp nhất theo ghế: cờ tải tính từ CẢ 2 nguồn (task Hub CLAIMED/DOING + việc
     Relay đang chạy/chưa ack, khử trùng theo task-id trích từ tin Relay) và
     phát hiện MỤC LỆCH (Relay báo done mà Hub chưa đóng · Relay blocked mà Hub
     còn mở · tin Relay quá hạn chưa ack · ghế có việc Relay chờ mà Hub hiện 0
     = "idle giả" như ca Bạch Long 00:47, 08/12).
  4. Sinh company_snapshot.json đúng schema dashboard (README-RELAY-V2) + khối
     `social` nhúng từ social_snapshot.json (trạm chỉ whitelist company +
     knowledge — đường vòng trong đêm, xem thiết kế mục 6) + khối `dong_bo`
     chứa số liệu chính lượt chạy này.
  5. Đẩy lên trạm qua relay_client.py --type snapshot, có check-first md5
     (/have): snapshot không đổi thì KHÔNG đẩy lại (idempotent, chống trùng).

State lượt chạy: sync_engine_state.json cạnh script (watermark seq Relay cao
nhất đã thấy + md5 snapshot gần nhất + số lượt chạy). Token Relay đọc theo đúng
thứ tự của relay_client (không in giá trị). Token Hub do client.py tự lo.

Chạy: python3 sync_engine.py [--dry-run] [--relay <url>]
  --dry-run: hợp nhất + ghi file local, không đẩy trạm.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
HUB_CLIENT = os.path.expanduser("~/workspace/custom-connectors/custom.aicorp-hub/bin/client.py")
STATE_PATH = os.path.join(HERE, "sync_engine_state.json")
SNAPSHOT_PATH = os.path.join(HERE, "company_snapshot.json")
SOCIAL_PATH = os.path.join(HERE, "social_snapshot.json")
ICT = timezone(timedelta(hours=7))
DEFAULT_RELAY = "https://desktop-ekqajp3.tailaa618c.ts.net"

SEAT_NAMES = {
    "muse": "Tiểu Đệ (muse)",
    "muse-2": "Xích Long (muse-2)",
    "bachlong-1": "Bạch Long 1 (bachlong-1)",
    "claude": "Claude CEO (claude)",
    "antigravity": "Antigravity (antigravity)",
}
CORE_SEATS = ["muse", "muse-2", "bachlong-1"]
HUB_ACTIVE = ("CLAIMED", "DOING")
HUB_TERMINAL = ("DONE", "DELIVERED", "CANCELLED")
TASK_ID_RE = re.compile(r"\b(20\d{6}-[a-z0-9][a-z0-9\-]{2,})\b")


def now_ict():
    return datetime.now(ICT)


def now_str():
    return now_ict().strftime("%Y-%m-%d %H:%M:%S")


# ---------------------------------------------------------------- Hub (đọc)
def hub_call(tool, args=None):
    """Gọi 1 tool Hub qua client.py; trả structuredContent (dict) hoặc raise."""
    args = args or {}
    tmp = os.path.join("/tmp", "sync_engine_args.json")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(args, f)
    out = subprocess.run(
        [sys.executable, HUB_CLIENT, "call-tool", "--name", tool,
         "--arguments-file", tmp],
        capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise RuntimeError("hub %s lỗi: %s" % (tool, (out.stderr or out.stdout)[:300]))
    d = json.loads(out.stdout)
    sc = d.get("structuredContent")
    if sc is None:
        sc = json.loads(d["content"][0]["text"])
    return sc


# -------------------------------------------------------------- Relay (đọc)
def _load_relay_token():
    sys.path.insert(0, HERE)
    import relay_client
    return relay_client.load_token(None)


def relay_get(relay, token, path, timeout=60):
    """GET trạm kèm retry (bài học BUG-RL-01: phản hồi POST/GET qua Funnel có
    thể mất dù trạm đã xử lý — đọc thì retry an toàn). Lần cuối lùi về curl."""
    url = relay.rstrip("/") + path
    last_err = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"X-Relay-Token": token},
                                         method="GET")
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.loads(r.read().decode())
        except Exception as e:  # RemoteDisconnected / IncompleteRead / timeout
            last_err = e
            time.sleep(1 + attempt)
    # lùi về curl (đường đã kiểm chứng đọc trọn /hotline 129KB tối 08/12)
    out = subprocess.run(
        ["curl", "-s", "--max-time", str(timeout), url,
         "-H", "X-Relay-Token: " + token],
        capture_output=True, text=True, timeout=timeout + 15)
    if out.returncode == 0 and out.stdout:
        return json.loads(out.stdout)
    raise RuntimeError("relay GET %s thất bại: %s" % (path, last_err))


# ------------------------------------------------------------- Hợp nhất
def extract_task_ids(msg):
    text = (msg.get("topic") or "") + "\n" + (msg.get("body") or "")
    return set(TASK_ID_RE.findall(text))


def merge(hub, hot):
    """hub: dict các kết quả tool Hub · hot: payload /hotline.
    Trả (snapshot_dict, stats_dict)."""
    stats = {"hub_tasks": 0, "relay_msgs": 0, "lech": []}
    daily_tasks = hub["daily_stats"].get("tasks") or []
    stats["hub_tasks"] = len(daily_tasks)
    hub_by_id = {t["id"]: t for t in daily_tasks}
    msgs = hot.get("messages") or []
    stats["relay_msgs"] = len(msgs)
    relay_agents = {a["agent"]: a for a in hot.get("agents") or []}
    hub_agents = {a["id"]: a for a in hub["daily_stats"].get("agents") or []}

    # Việc Hub của riêng muse (heartbeat đầy đủ hơn daily_stats ở lease/overdue)
    my_claimed = {t["id"]: t for t in hub["heartbeat"].get("claimed") or []}
    for tid, t in my_claimed.items():
        if tid not in hub_by_id:
            hub_by_id[tid] = {"id": tid, "state": t.get("state"),
                              "owner": t.get("owner") or "muse",
                              "deliver_by": t.get("deliver_by"),
                              "title": t.get("title")}
    stats["hub_tasks_hop_nhat"] = len(hub_by_id)

    seats = list(dict.fromkeys(CORE_SEATS +
                               [s for s in relay_agents if s not in CORE_SEATS]))
    ghe = []
    for seat in seats:
        h_active = [t for t in hub_by_id.values()
                    if t.get("owner") == seat and t.get("state") in HUB_ACTIVE]
        h_active_ids = {t["id"] for t in h_active}
        h_over = [t for t in h_active
                  if t.get("deliver_by") and t["deliver_by"] < now_str()]
        # Relay theo ghế — ngữ nghĩa ack 4 chặng (đo thật tối 08/12: received
        # chỉ nghĩa là "đã nhận tin", KHÔNG đếm là đầu việc; chỉ ack `doing`
        # mới là việc Relay đang chạy thật. Tin quá hạn chưa chốt done/blocked
        # đếm vào quá hạn + sinh mục lệch ACK_KHONG_CHOT riêng.)
        r_doing, r_cho, r_over, r_done, r_refs_doing = 0, 0, 0, 0, set()
        for m in msgs:
            if seat not in (m.get("recipients") or []):
                continue
            st = (m.get("acks") or {}).get(seat, {}).get("state")
            if st == "doing":
                r_doing += 1
                r_refs_doing |= extract_task_ids(m)
            elif st == "done":
                r_done += 1
            elif st == "blocked":
                pass
            elif m.get("state") == "OVERDUE":
                r_over += 1
            else:
                r_cho += 1
        gui_di = sum(1 for m in msgs if m.get("from") == seat)
        # Khử trùng: tin Relay ack doing trỏ task Hub đang active → đã đếm ở Hub
        trung = len(r_refs_doing & h_active_ids)
        so_dau_viec = len(h_active) + max(0, r_doing - trung)
        qua_han = len(h_over) + r_over
        viec = []
        if h_active:
            viec.append("Hub: %d task đang giữ (%s)"
                        % (len(h_active),
                           ", ".join(sorted(t["id"] for t in h_active)[:3])))
        if r_doing or r_cho or r_over:
            viec.append("Relay: %d đang làm (ack doing) · %d tin chờ · %d quá hạn chưa chốt"
                        % (r_doing, r_cho, r_over))
        hb = ""
        if seat in relay_agents:
            hb = relay_agents[seat].get("last_seen_str") or ""
        if seat in hub_agents and hub_agents[seat].get("last_heartbeat"):
            hb = hub_agents[seat]["last_heartbeat"]
        ghe.append({
            "ten": SEAT_NAMES.get(seat, seat),
            "agent_id": seat,
            "trang_thai": "đang làm" if so_dau_viec > 0 else "rảnh",
            "viec_dang_giu": " · ".join(viec) if viec else "—",
            "heartbeat": hb,
            "tai": {"so_dau_viec": so_dau_viec, "qua_han": qua_han},
            "chi_tiet": {"hub_active": len(h_active), "hub_qua_han": len(h_over),
                         "relay_doing": r_doing, "relay_tin_cho": r_cho,
                         "relay_qua_han_chua_chot": r_over,
                         "relay_da_chot_done": r_done,
                         "tin_ghe_gui_di": gui_di,
                         "trung_hub_relay": trung},
        })
        # Lệch IDLE-GIA: Hub hiện 0 task active nhưng Relay có việc đang chạy
        # hoặc ghế có sản lượng gửi đi — bảng chỉ đếm Hub sẽ báo idle sai
        if len(h_active) == 0 and (r_doing > 0 or gui_di > 0):
            stats["lech"].append({
                "loai": "IDLE_GIA",
                "ghe": seat,
                "chi_tiet": "Hub: 0 task active · Relay: %d ack doing · %d tin ghế gửi đi — "
                            "bảng tải chỉ đếm Hub sẽ báo idle sai"
                            % (r_doing, gui_di)})
        # Lệch ACK_KHONG_CHOT: tin quá hạn đã nhận nhưng không chốt done/blocked
        # → board không phân biệt được việc sống/chết (đo thật: muse 35 tin)
        if r_over >= 5:
            stats["lech"].append({
                "loai": "ACK_KHONG_CHOT",
                "ghe": seat,
                "chi_tiet": "%d tin Relay quá hạn chưa chốt done/blocked — kỷ luật "
                            "ack 4 chặng chưa đủ; engine V2 phải tự ánh xạ từ Hub"
                            % r_over})

    # Lệch theo từng task: đối chiếu tin Relay ↔ trạng thái Hub
    for m in msgs:
        refs = extract_task_ids(m)
        if not refs:
            continue
        per_all = m.get("acks") or {}
        done_by = [a for a, v in per_all.items() if v.get("state") == "done"]
        blocked_by = [a for a, v in per_all.items() if v.get("state") == "blocked"]
        for tid in refs:
            t = hub_by_id.get(tid)
            if t is None:
                continue
            if done_by and t.get("state") not in HUB_TERMINAL:
                stats["lech"].append({
                    "loai": "RELAY_DONE_HUB_OPEN", "task": tid,
                    "ghe": ",".join(done_by),
                    "chi_tiet": "Relay ack done (%s) nhưng Hub state=%s"
                                % (",".join(done_by), t.get("state"))})
            if blocked_by and t.get("state") in HUB_ACTIVE + ("NEW",):
                stats["lech"].append({
                    "loai": "RELAY_BLOCKED_HUB_OPEN", "task": tid,
                    "ghe": ",".join(blocked_by),
                    "chi_tiet": "Relay ack blocked nhưng Hub state=%s"
                                % t.get("state")})
    # Tin Relay quá hạn chưa ai ack (top theo seq giảm dần)
    unacked = [m for m in msgs if m.get("state") == "OVERDUE"
               and not any(v.get("state") in ("done", "blocked")
                           for v in (m.get("acks") or {}).values())]
    stats["relay_unacked_overdue"] = len(unacked)
    stats["relay_unacked_top"] = [m["msg_id"] for m in unacked[-5:]]

    theo_tt = {}
    for t in hub_by_id.values():
        theo_tt[t.get("state") or "?"] = theo_tt.get(t.get("state") or "?", 0) + 1
    stats["theo_trang_thai"] = theo_tt
    stats["watermark_seq"] = max([m.get("seq", 0) for m in msgs], default=0)
    return ghe, stats


def build_snapshot(ghe, stats, duration_s):
    snap = {
        "mau": False,
        "as_of": now_str(),
        "ghe": ghe,
        "luong_task": {
            "theo_trang_thai": stats["theo_trang_thai"],
            "gan_nhat": [],
        },
        "dong_bo": {
            "engine": "sync_engine.py V1 (prototype phía muse)",
            "chay_luc": now_str(),
            "thoi_gian_chay_giay": round(duration_s, 1),
            "hub_task_hop_nhat": stats.get("hub_tasks_hop_nhat", stats["hub_tasks"]),
            "relay_tin": stats["relay_msgs"],
            "watermark_seq": stats["watermark_seq"],
            "relay_unacked_overdue": stats["relay_unacked_overdue"],
            "muc_lech": stats["lech"],
            "tong_lech": len(stats["lech"]),
        },
    }
    # Nhúng Social (đường vòng qua whitelist — thiết kế mục 6)
    if os.path.exists(SOCIAL_PATH):
        try:
            with open(SOCIAL_PATH, encoding="utf-8") as f:
                snap["social"] = json.load(f)
        except Exception as e:
            snap["social"] = {"loi_doc": str(e)}
    lech_nang = [l for l in stats["lech"]
                 if l["loai"] in ("RELAY_DONE_HUB_OPEN", "RELAY_BLOCKED_HUB_OPEN")]
    snap["bao_cao"] = {
        "ky": now_ict().strftime("%Y-%m-%d"),
        "trang_thai_tong": "do" if lech_nang else ("vang" if stats["lech"] else "xanh"),
        "next_action": [
            {"viec": "Đối chiếu %d mục lệch Hub↔Relay của engine ở lượt rà sáng "
                     "(chi tiết trong khối dong_bo.muc_lech)" % len(stats["lech"]),
             "owner": "muse",
             "han": now_ict().strftime("%Y-%m-%d") + " 08:00",
             "kiem_chung": "Lượt engine kế: tong_lech giảm hoặc từng mục có ghi chú giải thích"},
            {"viec": "Forge nới whitelist trạm cho social_snapshot.json + render thẻ Social "
                     "riêng (hiện nhúng trong company_snapshot)",
             "owner": "Forge (khi về 10/12)",
             "han": "2026-12-10 13:00",
             "kiem_chung": "Đẩy social_snapshot.json riêng → trạm nhận 200 thay vì 500"},
        ],
    }
    return snap


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--relay", default=DEFAULT_RELAY)
    args = ap.parse_args()
    t0 = time.time()
    report = {"chay_luc": now_str()}

    token = _load_relay_token()
    if token is None:
        print("CHƯA CÓ TOKEN RELAY — dừng.", file=sys.stderr)
        return 3

    hub = {
        "heartbeat": hub_call("agent_heartbeat",
                              {"note": "sync-engine V1 %s" % now_str()}),
        "eligible": hub_call("task_list_eligible", {}),
        "daily_stats": hub_call("daily_stats", {}),
    }
    hot = relay_get(args.relay, token, "/hotline")
    health = relay_get(args.relay, token, "/health")
    report["tram"] = {"version": health.get("version"),
                      "jobs_done": health.get("jobs_done")}

    ghe, stats = merge(hub, hot)
    duration = time.time() - t0
    snap = build_snapshot(ghe, stats, duration)
    with open(SNAPSHOT_PATH, "w", encoding="utf-8") as f:
        json.dump(snap, f, ensure_ascii=False, indent=1)

    import hashlib
    md5 = hashlib.md5(json.dumps(snap, ensure_ascii=False, sort_keys=True)
                      .encode()).hexdigest()
    # md5 theo file thật trên đĩa (relay_client / trạm tính theo bytes file)
    with open(SNAPSHOT_PATH, "rb") as f:
        file_md5 = hashlib.md5(f.read()).hexdigest()

    state = {}
    if os.path.exists(STATE_PATH):
        try:
            state = json.load(open(STATE_PATH, encoding="utf-8"))
        except Exception:
            state = {}
    pushed = "dry-run"
    if not args.dry_run:
        sys.path.insert(0, HERE)
        import relay_client
        have = relay_client.station_have(args.relay, token, file_md5)
        if have is True:
            pushed = "bo-qua-md5-trung"
        else:
            out = subprocess.run(
                [sys.executable, os.path.join(HERE, "relay_client.py"),
                 "--relay", args.relay, "--type", "snapshot",
                 "company_snapshot.json"],
                cwd=HERE, capture_output=True, text=True, timeout=300)
            pushed = "da-day" if out.returncode == 0 else \
                "day-loi: %s" % (out.stderr or out.stdout)[-300:]
            report["receipt_tail"] = (out.stdout or "")[-300:]
    state.update({"last_run": now_str(), "last_seq": stats["watermark_seq"],
                  "last_snapshot_md5": file_md5,
                  "runs": state.get("runs", 0) + 1})
    with open(STATE_PATH, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=1)

    report.update({
        "thoi_gian_chay_giay": round(time.time() - t0, 1),
        "hub_task_daily_stats": stats["hub_tasks"],
        "hub_task_hop_nhat": stats.get("hub_tasks_hop_nhat"),
        "relay_tin": stats["relay_msgs"],
        "watermark_seq": stats["watermark_seq"],
        "ghe": [{"ghe": g["agent_id"], "so_dau_viec": g["tai"]["so_dau_viec"],
                 "qua_han": g["tai"]["qua_han"]} for g in ghe],
        "tong_lech": len(stats["lech"]),
        "lech_theo_loai": {},
        "relay_unacked_overdue": stats["relay_unacked_overdue"],
        "social_nhung": "social" in snap,
        "day_tram": pushed,
    })
    for l in stats["lech"]:
        report["lech_theo_loai"][l["loai"]] = \
            report["lech_theo_loai"].get(l["loai"], 0) + 1
    print(json.dumps(report, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
