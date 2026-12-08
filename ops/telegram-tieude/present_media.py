#!/usr/bin/env python3
"""Trình media lên room Telegram kèm 4 nút verdict — BẢN ĐÃ SỬA 07/12/2026.

⚠️ BÀI HỌC 16:54, 07/12: bản cũ gửi qua bot Bé Đẹp (@bedepsayyes_bot,
connector custom.telegram) → Founder bấm nút verdict bị báo "Thẻ cũ, không
còn hiệu lực" vì KHÔNG có handler callback nào nghe bot đó. Bot đúng là
@tieude_aicorp_bot (connector custom.telegram-tieude) — instant_layer nghe
callback của bot này, tự tạo claim + edit trạng thái.
Bản này chỉ là wrapper gọi telegram_cli.py của custom.telegram-tieude.

Cách dùng:
  python3 present_media.py --code HL-KV-04-b --photo /path/anh.jpg --caption-file cap.txt \
      --producer "Tiểu Đệ"

⚠️ LUẬT KHAI BÁO SẢN XUẤT (Founder chốt 18:28, 07/12/2026): mọi order trình
lên Telegram phải khai báo rõ ai sản xuất. Caption tự chèn dòng
"Sản xuất: <producer>" từ tham số --producer. Thiếu --producer → chèn
"Sản xuất: (chưa khai báo)" + cảnh báo ra stderr để người gọi sửa.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

CLI = os.path.expanduser("~/workspace/custom-connectors/custom.telegram-tieude/bin/telegram_cli.py")
ROOM = "-1005600221025"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--code", required=True)
    ap.add_argument("--photo", required=True)
    ap.add_argument("--caption-file", required=True)
    ap.add_argument("--producer", default=None,
                    help="Chủ thể sản xuất thật — khai báo bắt buộc trong caption (Founder 18:28, 07/12/2026)")
    ap.add_argument("--chat-id", default=ROOM)
    args = ap.parse_args()
    with open(args.caption_file, encoding="utf-8") as f:
        caption = f.read().strip()
    # Khai báo sản xuất (Founder chốt 18:28, 07/12/2026): caption phải có dòng
    # "Sản xuất: <producer>". Nếu caption đã có dòng khai báo thì giữ nguyên.
    if any(line.strip().startswith("Sản xuất:") for line in caption.splitlines()):
        if args.producer:
            print("CẢNH BÁO: caption đã có dòng 'Sản xuất:' — giữ nguyên caption, bỏ qua --producer.",
                  file=sys.stderr)
    elif args.producer:
        caption = f"{caption}\nSản xuất: {args.producer}"
    else:
        caption = f"{caption}\nSản xuất: (chưa khai báo)"
        print("CẢNH BÁO: thiếu --producer — caption đã chèn 'Sản xuất: (chưa khai báo)'. "
              "Hãy gọi lại với --producer '<chủ thể sản xuất thật>' (luật Founder 18:28, 07/12/2026).",
              file=sys.stderr)
    buttons = [[
        {"text": "✅ Duyệt", "data": f"duyet:{args.code}"},
        {"text": "🔁 Tạo lại", "data": f"tailai:{args.code}"},
        {"text": "💬 Góp ý", "data": f"gopy:{args.code}"},
        {"text": "🗑 Xóa", "data": f"xoa:{args.code}"},
    ]]
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as tf:
        json.dump(buttons, tf, ensure_ascii=False)
        btn_path = tf.name
    try:
        r = subprocess.run([sys.executable, CLI, "send-photo", "--chat-id", args.chat_id,
                            "--file", args.photo, "--caption", caption,
                            "--buttons-file", btn_path],
                           capture_output=True, text=True, timeout=180)
        print(r.stdout)
        if r.returncode != 0:
            print(r.stderr, file=sys.stderr)
        return r.returncode
    finally:
        os.unlink(btn_path)


if __name__ == "__main__":
    sys.exit(main())
