#!/usr/bin/env python3
"""Đọc /hotline của Trạm Relay CÓ PHÂN ĐOẠN + CỨU DỮ LIỆU KHI BỊ CẮT —
vá phía client cho BUG-RL-01 (08/12/2026).

Vấn đề: /hotline trả TOÀN BỘ bảng trong 1 response (đo 08/12: 264.718 byte /
103 tin và còn phình tiếp). Qua Funnel, luồng bị cắt giữa chừng (IncompleteRead)
thì urllib vứt toàn bộ — kể cả phần đầu đã nhận được. Trước đây: 8/8 lần đọc
hỏng ở payload ~30KB, 4/4 ở ~95KB (nhật ký ca đêm 07/12).

Cách đọc của module này:
  1. Đọc trọn (tối đa `retries` lần). Được trọn → trả nguyên.
  2. Bị cắt → GIỮ phần partial đã nhận: trích `counts` + các tin HOÀN CHỈNH
     trong mảng messages (quét ngoặc cân bằng), đóng dấu truncated=True +
     recovered_messages. Đầu payload chứa counts nên gần như luôn cứu được
     số tổng; phần đuôi (tin mới nhất) có thể thiếu — ghế bổ sung bằng /inbox
     của chính mình (phân trang theo seq, không qua /hotline).

Dùng:
  python3 relay_hotline.py [--relay <url>] [--full] [--json]
    mặc định: in bản SUMMARY (counts · ghế · số tin cứu được).
    --full: in cả các tin đã đọc/cứu được. --json: xuất JSON thô.
Token: cùng thứ tự nạp như relay_client (không bao giờ in giá trị).
"""
import argparse
import http.client
import json
import sys
import urllib.error
import urllib.request

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from relay_client import load_token  # noqa: E402


def _extract_counts(text):
    """Trích object counts ở đầu payload (nằm trước mảng messages)."""
    i = text.find('"counts"')
    if i < 0:
        return None
    j = text.find("{", i)
    if j < 0:
        return None
    depth = 0
    for k in range(j, len(text)):
        c = text[k]
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                try:
                    return json.loads(text[j:k + 1])
                except ValueError:
                    return None
    return None


def _extract_complete_objects(text, array_key):
    """Quét các object JSON hoàn chỉnh {...} ở tầng 1 của mảng `array_key`
    trong payload có thể đã bị cắt. Bỏ qua object dở dang ở cuối."""
    i = text.find('"%s"' % array_key)
    if i < 0:
        return []
    j = text.find("[", i)
    if j < 0:
        return []
    out = []
    depth = 0
    start = None
    in_str = False
    esc = False
    for k in range(j + 1, len(text)):
        c = text[k]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
            continue
        if c == '"':
            in_str = True
        elif c == "{":
            if depth == 0:
                start = k
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0 and start is not None:
                try:
                    out.append(json.loads(text[start:k + 1]))
                except ValueError:
                    pass
                start = None
        elif c == "]" and depth == 0:
            break
    return out


def read_hotline(relay, token, retries=3, timeout=30):
    """Trả dict bảng hotline. Khi bị cắt: dict cứu được kèm
    _truncated=True, _recovered_messages, _bytes_got. Ném lỗi cuối nếu
    mọi lần thử đều hỏng mà không cứu được gì."""
    url = relay.rstrip("/") + "/hotline"
    last_partial = b""
    last_err = None
    for _ in range(retries):
        req = urllib.request.Request(url, headers={"X-Relay-Token": token}, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                raw = r.read()
            board = json.loads(raw.decode("utf-8"))
            board["_truncated"] = False
            board["_bytes_got"] = len(raw)
            return board
        except http.client.IncompleteRead as e:
            last_partial = e.partial or b""
            last_err = "IncompleteRead"
        except Exception as e:  # RemoteDisconnected, URLError, timeout...
            last_err = type(e).__name__
    if last_partial:
        text = last_partial.decode("utf-8", "replace")
        counts = _extract_counts(text)
        msgs = _extract_complete_objects(text, "messages")
        agents = _extract_complete_objects(text, "agents")
        if counts is not None or msgs:
            return {"counts": counts, "messages": msgs, "agents": agents,
                    "_truncated": True, "_recovered_messages": len(msgs),
                    "_bytes_got": len(last_partial), "_last_error": last_err}
    raise RuntimeError("đọc /hotline hỏng %d lần (lỗi cuối: %s), không cứu được dữ liệu"
                       % (retries, last_err))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--relay", default="https://desktop-ekqajp3.tailaa618c.ts.net")
    ap.add_argument("--token", default=None)
    ap.add_argument("--full", action="store_true", help="in cả danh sách tin")
    ap.add_argument("--json", action="store_true", help="xuất JSON")
    args = ap.parse_args()
    token = load_token(args.token)
    if token is None:
        print("CHƯA CÓ TOKEN THẬT — xem relay_client.py.", file=sys.stderr)
        return 3
    try:
        board = read_hotline(args.relay, token)
    except RuntimeError as e:
        print(str(e), file=sys.stderr)
        return 1
    if args.json:
        print(json.dumps(board, ensure_ascii=False, indent=1))
        return 0
    counts = board.get("counts") or {}
    total = sum(counts.values()) if counts else len(board.get("messages", []))
    print("/hotline: %s · tổng tin trên bảng: %d · counts: %s"
          % ("ĐỌC TRỌN" if not board.get("_truncated") else
             "BỊ CẮT — đã cứu %d tin từ %d byte đầu" % (board.get("_recovered_messages", 0),
                                                        board.get("_bytes_got", 0)),
             total, json.dumps(counts, ensure_ascii=False)))
    for a in board.get("agents", []):
        print("  ghế %-12s %s (last_seen %s)" % (a.get("agent"), a.get("status"), a.get("last_seen_str")))
    if args.full:
        for m in board.get("messages", []):
            print("  #%s %s -> %s [%s] %s" % (m.get("seq"), m.get("from"), m.get("to"),
                                              m.get("state"), m.get("topic") or ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
