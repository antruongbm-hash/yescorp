#!/usr/bin/env python3
"""
RELAY WATCH — daemon long-poll liên tục (TÙY CHỌN GĐ2 của EVENT-DRIVEN-RELAY-V1).
Giữ GET /inbox?wait=25 nối tiếp nhau: tin về trạm là daemon ghi xuống hòm thư
local trong vài giây (relay-inbox-<agent>.jsonl) + cập nhật heartbeat. Lớp này
0 token LLM — nó chỉ LÀM ĐẦY hòm thư local; việc đánh thức agent vẫn qua hook
đọc hòm thư local (đúng mẫu tieude-poller + hook của phía Telegram).

Khi nào dùng: khi ghế cần độ trễ <5 giây thay vì trần ~35 giây của hook 20s.
Khi đó hook của ghế đổi nguồn đọc: đọc relay-inbox-<agent>.jsonl (local)
thay vì gọi /inbox qua mạng. Chưa pilot ở ghế nào — cài theo HUONG-DAN-CAI.md
mục GĐ2 và tự test như bài tự test chính.

Cấu hình: sửa 3 biến dưới đây (hoặc đặt env cùng tên).
Chạy: python3 relay_watch.py   (nên chạy dưới systemd — xem relay-watch.service)
"""
import json
import os
import time
import urllib.request

AGENT = os.environ.get("RELAY_WATCH_AGENT", "DOI-TEN-GHE")
BASE = os.environ.get("RELAY_BASE", "https://desktop-ekqajp3.tailaa618c.ts.net")
TOKEN_FILE = os.path.expanduser(os.environ.get(
    "RELAY_WATCH_TOKEN_FILE", "~/workspace/telegram-tieude/relay-%s.env" % AGENT))
TOKEN_VAR = os.environ.get("RELAY_WATCH_TOKEN_VAR", "RELAY_TOKEN")
HOME_DIR = os.path.expanduser("~/workspace/relay-watch")
INBOX = os.path.join(HOME_DIR, "relay-inbox-%s.jsonl" % AGENT)
STATE = os.path.join(HOME_DIR, "relay-watch-%s-state.json" % AGENT)
HEARTBEAT = os.path.join(HOME_DIR, "relay-watch-%s-heartbeat.json" % AGENT)


def load_token():
    try:
        for line in open(TOKEN_FILE, encoding="utf-8"):
            line = line.strip()
            if line.startswith(TOKEN_VAR + "="):
                v = line.split("=", 1)[1].strip().strip('"').strip("'")
                if v and not v.startswith(("CHUA-CO", "TODO", "<", "xxx")):
                    return v
    except OSError:
        pass
    return None


def load_state():
    try:
        return json.load(open(STATE, encoding="utf-8"))
    except Exception:
        return {"last_seq": 0}


def save_json(path, obj):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False)
    os.replace(tmp, path)


def main():
    os.makedirs(HOME_DIR, exist_ok=True)
    tok = load_token()
    if not tok:
        raise SystemExit("chưa có token Relay của ghế %s trong %s" % (AGENT, TOKEN_FILE))
    headers = {"X-Relay-Token": tok}
    st = load_state()
    while True:
        try:
            url = "%s/inbox?since=%d&wait=25" % (BASE, int(st.get("last_seq", 0)))
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=40) as r:
                ib = json.load(r)
            msgs = ib.get("messages", [])
            if msgs:
                with open(INBOX, "a", encoding="utf-8") as f:
                    for m in msgs:
                        f.write(json.dumps(m, ensure_ascii=False) + "\n")
                st["last_seq"] = ib.get("last_seq", st.get("last_seq", 0))
                save_json(STATE, st)
            save_json(HEARTBEAT, {"agent": AGENT, "ts": int(time.time()),
                                  "last_seq": st.get("last_seq", 0)})
        except Exception:
            # Mạng chập chờn/Funnel rớt: ngủ 5s rồi nối lại — không chết daemon.
            time.sleep(5)


if __name__ == "__main__":
    main()
