#!/usr/bin/env python3
"""Gửi tin Relay /msg từ ghế muse.
Dùng: python3 send_relay_msg.py <to> <topic>  (body đọc từ stdin)
Token đọc từ relay-muse.env (RELAY_TOKEN_MUSE) — không in ra.
"""
import json
import os
import sys
import urllib.request

BASE = "https://desktop-ekqajp3.tailaa618c.ts.net"
ENV_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "relay-muse.env")


def load_token():
    with open(ENV_PATH, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line.startswith("RELAY_TOKEN_MUSE="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("không tìm thấy RELAY_TOKEN_MUSE trong relay-muse.env")


def main():
    to = sys.argv[1]
    topic = sys.argv[2] if len(sys.argv) > 2 else ""
    body = sys.stdin.read()
    payload = {"from": "muse", "to": to, "topic": topic, "body": body}
    req = urllib.request.Request(
        BASE + "/msg",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json", "X-Relay-Token": load_token()},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        print(resp.read().decode("utf-8"))


if __name__ == "__main__":
    main()
