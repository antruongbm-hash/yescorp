#!/usr/bin/env python3
"""Poller riêng của bot @tieude_aicorp_bot: long-poll getUpdates qua connector CLI,
lọc tin dành cho Tiểu Đệ (mention / reply bot / callback nút bấm), ghi inbox.jsonl.
Token không bao giờ rời vault — mọi call đi qua telegram_cli.py của connector.

VÁ CHỊU LỖI 04/12/2026 (Founder duyệt 21:00 — chi tiết: PATCH-2026-12-04-poller-resilience.md):
- getUpdates lỗi hạ tầng (timeout / stdout rỗng / JSON hỏng / Telegram trả
  ok=false trừ 401) -> RETRY TẠI CHỖ với backoff lũy thừa 5->10->20->40->60s,
  TUYỆT ĐỐI không exit. Trước đây lỗi bị nuốt thành "0 update" + sleep cố định
  5s và lỗi chỉ ghi throttle 1 dòng/phút vào poll.log.
- Mọi lỗi hạ tầng ghi vào infra-errors.log (mốc giờ + loại lỗi + số lần lỗi
  liên tiếp), kèm dòng "recovered" khi thông trở lại. Nội dung log được lọc
  bỏ mẫu giống token bot.
- Heartbeat do 1 thread riêng ghi mỗi 5s (kèm fail_streak) — heartbeat vẫn
  tươi khi vòng chính đang backoff hoặc đang kẹt trong 1 call 30s, phân biệt
  được "sống nhưng mạng lỗi" với "chết thật".
- Chỉ exit khi lỗi CHẾT NGƯỜI: Telegram/CLI báo 401 Unauthorized (token sai)
  — ghi dòng FATAL rõ ràng vào poll.log + infra-errors.log trước khi exit(1).
- state.json ghi nguyên tử (tmp + os.replace), load_state hỏng file thì về
  offset 0 kèm log thay vì crash trước vòng lặp."""
import json, os, re, subprocess, sys, threading, time, traceback, fcntl

DIR = os.path.dirname(os.path.abspath(__file__))
CLI = os.path.expanduser("~/workspace/custom-connectors/custom.telegram-tieude/bin/telegram_cli.py")
INBOX = os.path.join(DIR, "inbox.jsonl")
STATE = os.path.join(DIR, "state.json")
HEARTBEAT = os.path.join(DIR, "heartbeat.json")
LOCKFILE = os.path.join(DIR, "poll_loop.lock")
POLL_LOG = os.path.join(DIR, "poll.log")
INFRA_LOG = os.path.join(DIR, "infra-errors.log")
CLI_TIMEOUT = int(os.environ.get("POLL_CLI_TIMEOUT", "30"))
BOT_USERNAME = "tieude_aicorp_bot"
BOT_ID = 9243318121

_TOKEN_LIKE = re.compile(r"bot\d+:[A-Za-z0-9_-]{10,}|\d{6,}:[A-Za-z0-9_-]{20,}")

def _scrub(text):
    """Lọc mọi chuỗi giống token bot khỏi nội dung sắp ghi log."""
    return _TOKEN_LIKE.sub("bot<TOKEN>", text or "")

def _ts():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())

def log_poll(msg):
    try:
        with open(POLL_LOG, "a", encoding="utf-8") as f:
            f.write(_scrub(msg) + "\n")
    except Exception:
        pass

def log_infra(kind, detail, streak):
    """Log riêng lỗi hạ tầng: mốc giờ UTC + loại lỗi + số lần lỗi liên tiếp.
    Không throttle — mỗi chu kỳ lỗi tối đa 1 dòng, nhịp lỗi chậm nhất ~35s."""
    try:
        with open(INFRA_LOG, "a", encoding="utf-8") as f:
            f.write(f"{_ts()} kind={kind} streak={streak} detail={_scrub(detail)[:300]}\n")
    except Exception:
        pass

def load_state():
    try:
        if os.path.exists(STATE):
            return json.load(open(STATE, encoding="utf-8"))
    except Exception as e:
        log_poll(f"load_state FAIL ({type(e).__name__}: {str(e)[:120]}) -> fallback offset=0")
    return {"offset": 0}

def save_state(st):
    tmp = STATE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(st, f)
    os.replace(tmp, STATE)

def get_updates(offset):
    """Trả về (updates, error). error=None khi Telegram trả ok (kể cả danh
    sách rỗng thật). error={"kind","detail","fatal"} khi lỗi hạ tầng —
    KHÔNG bao giờ raise, KHÔNG nuốt lỗi thành "0 update" nữa: vòng lặp
    chính dựa vào error để retry tại chỗ kèm backoff + log infra riêng.
    fatal=True chỉ khi 401 Unauthorized (token sai — lỗi cấu hình chết
    người, retry vô ích)."""
    try:
        out = subprocess.run(["python3", CLI, "get-updates", "--offset", str(offset), "--timeout", "0"],
                             capture_output=True, text=True, timeout=CLI_TIMEOUT)
    except subprocess.TimeoutExpired:
        return None, {"kind": "timeout",
                      "detail": f"CLI khong tra loi sau {CLI_TIMEOUT}s (proxy/Telegram treo)",
                      "fatal": False}
    except Exception as e:
        return None, {"kind": type(e).__name__, "detail": str(e)[:200], "fatal": False}
    if not out.stdout.strip():
        err_txt = _scrub(out.stderr or "")
        fatal = ("401" in err_txt) or ("Unauthorized" in err_txt)
        return None, {"kind": "unauthorized" if fatal else "empty_stdout",
                      "detail": f"rc={out.returncode} stderr_tail={err_txt[-200:]}",
                      "fatal": fatal}
    try:
        d = json.loads(out.stdout)
    except Exception as e:
        return None, {"kind": "bad_json", "detail": str(e)[:200], "fatal": False}
    if not d.get("ok"):
        code = d.get("error_code")
        fatal = (code == 401)
        return None, {"kind": "unauthorized" if fatal else f"telegram_{code}",
                      "detail": str(d.get("description") or d)[:200],
                      "fatal": fatal}
    return d.get("result", []), None

# Trạng thái dùng chung cho thread heartbeat: vòng chính cập nhật, thread chỉ đọc.
HB = {"offset": 0, "fail_streak": 0}

def _heartbeat_loop(pid):
    """Ghi heartbeat mỗi 5s bất kể vòng chính đang làm gì (đang backoff,
    đang kẹt trong call getUpdates 30s, đang xử lý callback...)."""
    while True:
        try:
            with open(HEARTBEAT, "w", encoding="utf-8") as f:
                json.dump({"pid": pid, "offset": HB["offset"], "ts": int(time.time()),
                           "fail_streak": HB["fail_streak"]}, f)
        except Exception:
            pass
        time.sleep(5)

def write_heartbeat(pid, offset):
    """Giữ lại cho tương thích cũ: cập nhật offset dùng chung; thread
    heartbeat là nơi ghi file duy nhất."""
    HB["offset"] = offset

BOT_COMMANDS = ("/learn", "/hethong", "/baocao")
HUYNH_ID = 1979266840
MASTER_DEE_ID = 8516290279  # Tài khoản phụ của Founder (xác nhận 12:20, 05/12/2026) — tin trơn của tài khoản này cũng là Founder, phải vào inbox như tin Huynh (vá 17:05, 05/12: poller từng lọc mất tin Master Dee, suýt miss việc thêm Bui Viet vào room)
ROOMLOG = os.path.join(DIR, "roomlog.jsonl")

TOASTS = {
    "chon": "✅ Đã ghi nhận: CHỌN ảnh này",
    "xoa": "🗑 Đã ghi nhận: XÓA ảnh này",
    "gopy": "💬 Huynh reply vào ảnh này và gõ góp ý giúp đệ nhé",
}

STATUS_LINE = {
    "chon": "\n\n✅ TRẠNG THÁI: ĐÃ CHỌN",
    "xoa": "\n\n🗑 TRẠNG THÁI: ĐÃ XÓA",
}

def answer_callback(u):
    cq = u.get("callback_query") or {}
    qid = cq.get("id")
    if not qid:
        return
    data = cq.get("data") or ""
    kind = data.split(":")[0]
    toast = TOASTS.get(kind, "Đã ghi nhận")
    try:
        subprocess.run(["python3", CLI, "answer-callback", "--query-id", str(qid), "--text", toast],
                       capture_output=True, text=True, timeout=20)
    except Exception:
        pass
    # Góp ý: phải có ACTION thật (Huynh lệnh 01:40, 03/12) — bot đăng tin reply
    # vào đúng ảnh, tag Huynh (việc cần huynh xem thì cc/tag huynh), mời huynh
    # reply tin đó để góp ý; tin reply của huynh tự vào inbox theo reply chain.
    if kind == "gopy":
        msg = cq.get("message") or {}
        chat_id = (msg.get("chat") or {}).get("id")
        mid = msg.get("message_id")
        caption = (msg.get("caption") or "").split("\n")[0]
        if chat_id and mid:
            # Flow rút gọn (Huynh lệnh 01:46, 03/12): bấm Góp ý -> ô nhập tự mở
            # (force_reply) -> huynh gõ text -> xong. Map prompt->slug để lượt
            # xử lý sau gắn góp ý vào đúng ảnh.
            prompt = f"💬 Góp ý cho: {caption} — huynh gõ ngay tại đây 👇"
            try:
                out = subprocess.run(["python3", CLI, "send", "--chat-id", str(chat_id),
                                      "--reply-to", str(mid), "--text", prompt,
                                      "--force-reply", "--placeholder", "Gõ góp ý cho ảnh này..."],
                                     capture_output=True, text=True, timeout=30)
                res = json.loads(out.stdout)
                prompt_id = ((res.get("result") or {}).get("message_id"))
                if prompt_id:
                    slug = data.split(":", 1)[1] if ":" in data else data
                    with open(os.path.join(DIR, "gopy_pending.jsonl"), "a", encoding="utf-8") as f:
                        f.write(json.dumps({"prompt_id": prompt_id, "photo_id": mid, "slug": slug},
                                           ensure_ascii=False) + "\n")
            except Exception:
                pass
    # Chọn/Xóa: ẩn nút + đổi caption thành status (Huynh lệnh 01:23, 03/12)
    if kind in STATUS_LINE:
        msg = cq.get("message") or {}
        chat_id = (msg.get("chat") or {}).get("id")
        mid = msg.get("message_id")
        caption = msg.get("caption") or ""
        if chat_id and mid and "TRẠNG THÁI:" not in caption:
            try:
                subprocess.run(["python3", CLI, "edit-caption", "--chat-id", str(chat_id),
                                "--message-id", str(mid),
                                "--caption", caption + STATUS_LINE[kind], "--no-buttons"],
                               capture_output=True, text=True, timeout=30)
            except Exception:
                pass

def is_for_bot(u):
    if "callback_query" in u:
        return True
    m = u.get("message") or {}
    if (m.get("from") or {}).get("id") in (HUYNH_ID, MASTER_DEE_ID):
        return True
    if (m.get("reply_to_message") or {}).get("from", {}).get("id") == BOT_ID:
        return True
    text = m.get("text") or ""
    if f"@{BOT_USERNAME}" in text:
        return True
    # Lệnh Huynh chốt 02/12 (/learn, /hethong, /baocao): bắt cả khi gõ trơn
    # không kèm mention, kể cả dạng /lenh@tieude_aicorp_bot.
    first = text.strip().split(None, 1)[0] if text.strip() else ""
    cmd = first.split("@")[0]
    return cmd in BOT_COMMANDS

def _backoff(streak):
    """Backoff lũy thừa cho lỗi hạ tầng: 5 -> 10 -> 20 -> 40 -> 60 (cap)."""
    return min(5 * (2 ** (streak - 1)), 60)

def main():
    # Khóa đơn-instance (03/12/2026 — vá lỗi chết lặp): poll.log từng ghi
    # nhiều "poll_loop started" chồng nhau; 2 poller cùng offset tranh nhau
    # getUpdates + ghi đè state.json. Instance thứ hai thoát ngay.
    lock_f = open(LOCKFILE, "w")
    try:
        fcntl.flock(lock_f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        return
    st = load_state()
    HB["offset"] = st.get("offset") or 0
    log_poll(f"poll_loop started pid={os.getpid()} offset={st.get('offset')}")
    threading.Thread(target=_heartbeat_loop, args=(os.getpid(),), daemon=True).start()
    fail_streak = 0
    while True:
        try:
            updates, err = get_updates(st["offset"])
            if err is not None:
                if err["fatal"]:
                    # Lỗi cấu hình chết người (token sai 401): ghi FATAL rõ
                    # ràng rồi exit — retry tại chỗ vô ích, phải người xử lý.
                    log_poll(f"FATAL getUpdates {err['kind']}: {err['detail']} "
                             f"-> exit(1), can kiem tra token bot trong connector/vault")
                    log_infra("FATAL-" + err["kind"], err["detail"], fail_streak + 1)
                    sys.exit(1)
                # Lỗi hạ tầng: retry TẠI CHỖ kèm backoff, không exit.
                fail_streak += 1
                HB["fail_streak"] = fail_streak
                log_infra(err["kind"], err["detail"], fail_streak)
                time.sleep(_backoff(fail_streak))
                continue
            if fail_streak:
                log_infra("recovered", f"getUpdates OK lai sau {fail_streak} lan loi lien tiep", 0)
                fail_streak = 0
                HB["fail_streak"] = 0
            for u in updates:
                st["offset"] = u["update_id"] + 1
                HB["offset"] = st["offset"]
                if "callback_query" in u:
                    answer_callback(u)
                with open(ROOMLOG, "a", encoding="utf-8") as f:
                    f.write(json.dumps(u, ensure_ascii=False) + "\n")
                if is_for_bot(u):
                    with open(INBOX, "a", encoding="utf-8") as f:
                        f.write(json.dumps(u, ensure_ascii=False) + "\n")
            save_state(st)
        except SystemExit:
            raise
        except Exception:
            # Lỗi bất ngờ khi xử lý (không phải lỗi kết nối): ghi traceback,
            # backoff theo cùng thang, KHÔNG chết.
            try:
                log_poll("loop exception:\n" + traceback.format_exc())
            except Exception:
                pass
            fail_streak += 1
            HB["fail_streak"] = fail_streak
            time.sleep(_backoff(fail_streak))
            continue
        time.sleep(5)

if __name__ == "__main__":
    main()
