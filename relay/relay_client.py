#!/usr/bin/env python3
"""Client gửi gói lên Trạm Relay — dùng cho các ghế (chạy ở máy ghế, không cần Drive).
Cách dùng (backup — mặc định):
  python3 relay_client.py --relay http://<IP-may-Huynh>:8765 --token <token-ghe> \
      --date 2026-12-07 file1.md file2.md ...
Cách dùng (đẩy snapshot cho dashboard V2 — trạm lưu bản mới nhất, không mirror Drive):
  python3 relay_client.py --relay http://<IP-may-Huynh>:8765 --token <token-ghe> \
      --type snapshot company_snapshot.json knowledge_snapshot.json
Cách dùng (gói SẢN PHẨM — qua CỔNG QC RELAY, Founder chốt 01:31, 08/12/2026):
  python3 relay_client.py --relay <url> --agent muse-2 --type san-pham --task <mã-việc> \
      --qc-status QC-PASS --qc-by <ghế-đã-QC> --qc-standard <chuẩn-đã-áp> file...
  Gói san-pham BẮT BUỘC qua cổng qc_gate.validate_product_manifest TRƯỚC khi gọi
  trạm: manifest + md5 + khối qc (status QC-PASS · by · standard). FAIL → client
  dừng, KHÔNG gọi trạm, biên nhận FAIL ghi vào qc-gate-receipt-<date>.json +
  qc-gate-log-<date>.jsonl, thoát mã 4. Gói backup/snapshot KHÔNG qua cổng.
Trả về receipt.json (in ra stdout + lưu receipt-<date>.json). Thoát 0 = trạm đã nhận + xử lý xong.
Manifest tự tạo: {date, agent, type, files: [{path, bytes, md5}], md5: md5(zip)}.
V3.1-client (vá BUG-RL-01, 08/12/2026): manifest gắn thêm `dedupe_key` ổn định theo
nội dung gói + gửi qua hàm chung send_with_verify() — POST mất phản hồi (trạm giữ
response suốt thời gian mirror Drive, Funnel cắt ngẫu nhiên) thì client TỰ verify
từng file qua /have: đủ file = thành công (receipt ghi verified_via), thiếu mới gửi
lại. CẤM retry mù. Đọc /hotline dùng relay_hotline.py (có cứu dữ liệu khi bị cắt).
V3 — tiết kiệm dữ liệu: thêm --check-first (gói backup) → client hỏi trạm trước từng file
(GET /have?md5=...); file trạm đã có (md5 trùng trong biên nhận) thì BỎ QUA không gửi lại.
Trạm đời cũ chưa có /have thì client tự lùi về gửi như thường (không lỗi).

TOKEN (vá 22:2x, 07/12/2026 — hết cảnh truyền tay rồi mất): --token KHÔNG còn bắt buộc.
Thứ tự lấy token: (1) --token truyền tay · (2) biến môi trường RELAY_TOKEN_MUSE ·
(3) file cấu hình bảo vệ ~/workspace/telegram-tieude/relay-muse.env (dòng RELAY_TOKEN_MUSE=<token>,
quyền 0600). Giá trị rỗng/placeholder (CHUA-CO...) = coi như CHƯA CÓ token → client dừng và
báo "chờ Founder cấp token", KHÔNG gọi trạm bằng token giả. Token không bao giờ được in ra.
Kiểm tra nhanh không gửi file: python3 relay_client.py --relay <url> --health
"""
import argparse
import hashlib
import http.client
import io
import json
import os
import sys
import time
import urllib.error
import urllib.request
import zipfile


TOKEN_ENV_FILE = os.path.expanduser("~/workspace/telegram-tieude/relay-muse.env")
PLACEHOLDER_PREFIXES = ("CHUA-CO", "TODO", "<", "xxx")


def _clean_token(v):
    """Trả token thật hoặc None nếu rỗng/placeholder. Không in giá trị ra bất cứ đâu."""
    if not v:
        return None
    v = v.strip().strip('"').strip("'")
    if not v or v.startswith(PLACEHOLDER_PREFIXES):
        return None
    return v


def load_token(cli_token=None):
    """Thứ tự: --token > env RELAY_TOKEN_MUSE > file relay-muse.env. None = chưa có token thật."""
    t = _clean_token(cli_token)
    if t:
        return t
    t = _clean_token(os.environ.get("RELAY_TOKEN_MUSE"))
    if t:
        return t
    try:
        with open(TOKEN_ENV_FILE, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line.startswith("RELAY_TOKEN_MUSE="):
                    return _clean_token(line.split("=", 1)[1])
    except OSError:
        pass
    return None


def md5_bytes(b):
    return hashlib.md5(b).hexdigest()


def build_zip(paths):
    buf = io.BytesIO()
    files = []
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for p in paths:
            with open(p, "rb") as f:
                data = f.read()
            arc = os.path.basename(p)
            zf.writestr(arc, data)
            files.append({"path": arc, "bytes": len(data), "md5": md5_bytes(data)})
    return buf.getvalue(), files


def station_have(relay, token, md5):
    """Hỏi trạm đã có file md5 này chưa. Trả True/False; None = không hỏi được
    (trạm đời cũ/lỗi mạng) → client lùi về hành vi cũ là gửi như thường."""
    url = relay.rstrip("/") + "/have?md5=" + md5
    req = urllib.request.Request(url, headers={"X-Relay-Token": token}, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return bool(json.loads(r.read().decode()).get("have"))
    except Exception:
        return None


def station_have_info(relay, token, md5):
    """Như station_have nhưng trả nguyên dict của trạm (có job_id/drive_id/path)
    hoặc None nếu không hỏi được."""
    url = relay.rstrip("/") + "/have?md5=" + md5
    req = urllib.request.Request(url, headers={"X-Relay-Token": token}, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode())
    except Exception:
        return None


def dedupe_key_for(manifest):
    """Khóa idempotency ỔN ĐỊNH của 1 gói: cùng nội dung → cùng khóa, kể cả gửi
    lại sau mất phản hồi. sha256(agent | type | date | các cặp path+md5 đã sắp).
    Trạm đời mới dùng khóa này để trả lại biên nhận gốc thay vì xử lý trùng;
    trạm đời cũ bỏ qua trường lạ — an toàn 2 chiều."""
    parts = [manifest.get("agent", ""), manifest.get("type", ""),
             manifest.get("date", "")]
    for f in sorted(manifest.get("files", []), key=lambda x: x.get("path", "")):
        parts.append("%s:%s" % (f.get("path", ""), f.get("md5", "")))
    return hashlib.sha256("|".join(parts).encode()).hexdigest()


def verify_package(relay, token, manifest):
    """Kiểm từng file của gói qua /have. Trả (so_file_co, tong_so, chi_tiet).
    File nào /have không hỏi được (None) tính là CHƯA XÁC MINH — không coi là có."""
    detail = []
    have_count = 0
    for f in manifest.get("files", []):
        info = station_have_info(relay, token, f.get("md5", ""))
        has = bool(info and info.get("have"))
        if has:
            have_count += 1
        detail.append({"path": f.get("path"), "md5": f.get("md5"), "have": has,
                       "job_id": (info or {}).get("job_id"),
                       "drive_id": (info or {}).get("drive_id")})
    return have_count, len(manifest.get("files", [])), detail


def post_ingest(relay, token, body, boundary):
    """POST /ingest 1 lần. Trả receipt dict khi biên nhận sạch; ném
    _ResponseLost khi phản hồi bị mất giữa đường (trạm có thể ĐÃ xử lý xong)."""
    req = urllib.request.Request(relay.rstrip("/") + "/ingest", data=body,
                                 headers={"X-Relay-Token": token,
                                          "Content-Type": "multipart/form-data; boundary=" + boundary},
                                 method="POST")
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError:
        raise
    except (http.client.RemoteDisconnected, http.client.IncompleteRead,
            ConnectionError, TimeoutError, urllib.error.URLError) as e:
        raise _ResponseLost(type(e).__name__)


class _ResponseLost(Exception):
    pass


def send_with_verify(relay, token, manifest, zip_bytes, max_attempts=3):
    """GỬI CÓ KIỂM CHỨNG — hàm chung cho mọi ghế (vá BUG-RL-01 phía client,
    08/12/2026): POST mất phản hồi KHÔNG gửi lại mù. Quy trình mỗi lần mất:
    chờ 3s → verify từng file qua /have → đủ file = coi như THÀNH CÔNG
    (biên nhận tổng hợp, ghi rõ verified_via) → thiếu file mới gửi lại cả gói
    (trạm tự bỏ qua file trùng tên+md5 trong folder snapshot nên gửi lại an
    toàn). Tối đa max_attempts lần POST. Trả (receipt, so_lan_post, so_lan_mat)."""
    boundary = "client-" + os.urandom(8).hex()
    body = b""
    body += ("--" + boundary + '\r\nContent-Disposition: form-data; name="manifest"\r\n\r\n'
             + json.dumps(manifest)).encode()
    body += ("\r\n--" + boundary + '\r\nContent-Disposition: form-data; name="file"; '
             'filename="backup.zip"\r\nContent-Type: application/zip\r\n\r\n').encode()
    body += zip_bytes + ("\r\n--" + boundary + "--").encode()

    posts, lost = 0, 0
    last_err = None
    for attempt in range(1, max_attempts + 1):
        posts += 1
        try:
            receipt = post_ingest(relay, token, body, boundary)
            receipt["transport"] = {"posts": posts, "lost_responses": lost,
                                    "verified_via": "receipt"}
            return receipt, posts, lost
        except _ResponseLost as e:
            lost += 1
            last_err = str(e)
            time.sleep(3)
            have_count, total, detail = verify_package(relay, token, manifest)
            if total and have_count == total:
                receipt = {"job_id": detail[0].get("job_id"), "agent": manifest.get("agent"),
                           "status": "ok", "files": detail, "skipped": [], "errors": [],
                           "verified_via": "have-after-lost-response",
                           "transport": {"posts": posts, "lost_responses": lost,
                                         "verified_via": "have"}}
                return receipt, posts, lost
            # thiếu file (hoặc chưa xác minh được) → vòng sau gửi lại cả gói.
    raise RuntimeError("gửi %d lần vẫn mất phản hồi (lỗi cuối: %s) — đã verify /have "
                       "nhưng gói chưa đủ file ở trạm" % (posts, last_err))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--relay", required=True)
    ap.add_argument("--token", default=None,
                    help="token ghế (không bắt buộc — xem thứ tự lấy token ở đầu file)")
    ap.add_argument("--health", action="store_true",
                    help="chỉ kiểm tra /health + đường nạp token, không gửi file")
    ap.add_argument("--agent", default="muse")
    ap.add_argument("--type", default="backup",
                    help="loại gói: backup (mặc định, mirror Drive) · snapshot (lưu cho dashboard) · "
                         "san-pham (sản phẩm media/nội dung — bắt buộc qua Cổng QC Relay)")
    ap.add_argument("--task", default=None, help="mã việc của gói sản phẩm (ghi vào manifest)")
    ap.add_argument("--qc-status", default=None,
                    help="trạng thái QC nội dung của gói sản phẩm — cổng chỉ cho qua QC-PASS")
    ap.add_argument("--qc-by", default=None, help="ghế/người đã QC gói sản phẩm")
    ap.add_argument("--qc-standard", default=None, help="chuẩn QC đã áp dụng cho gói sản phẩm")
    ap.add_argument("--qc-note", default=None, help="ghi chú QC (tùy chọn)")
    ap.add_argument("--date", default=None, help="YYYY-MM-DD — ngày snapshot trên Drive (gói backup)")
    ap.add_argument("--check-first", action="store_true",
                    help="V3: hỏi trạm trước từng file (gói backup) — file đã có, md5 trùng thì bỏ qua không gửi lại")
    ap.add_argument("files", nargs="*")
    args = ap.parse_args()

    args.token = load_token(args.token)
    if args.token is None:
        print("CHƯA CÓ TOKEN THẬT của ghế muse — chờ Founder cấp token. "
              "Khi có: ghi vào %s (dòng RELAY_TOKEN_MUSE=<token>, quyền 0600) "
              "hoặc đặt biến môi trường RELAY_TOKEN_MUSE. Client KHÔNG gọi trạm khi chưa có token."
              % TOKEN_ENV_FILE, file=sys.stderr)
        return 3
    if args.health:
        req = urllib.request.Request(args.relay.rstrip("/") + "/health",
                                     headers={"X-Relay-Token": args.token}, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                h = json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            print("Trạm trả lỗi %s khi gọi /health kèm header token." % e.code, file=sys.stderr)
            return 1
        except Exception as e:
            print("Không gọi được /health: %s" % type(e).__name__, file=sys.stderr)
            return 1
        print("/health OK · status=%s · version=%s · jobs_done=%s · uptime=%ss · token: đã nạp (không in giá trị)"
              % (h.get("status"), h.get("version"), h.get("jobs_done"), h.get("uptime_seconds")))
        return 0
    if not args.files:
        print("Thiếu file cần gửi (hoặc dùng --health để chỉ kiểm tra).", file=sys.stderr)
        return 2

    import time
    date_str = args.date or time.strftime("%Y-%m-%d", time.localtime())
    if args.check_first and args.type == "backup":
        kept, skipped = [], []
        for p in args.files:
            with open(p, "rb") as f:
                md5 = md5_bytes(f.read())
            if station_have(args.relay, args.token, md5) is True:
                skipped.append(p)
                print("BỎ QUA (trạm đã có, md5 trùng): " + p)
            else:
                kept.append(p)
        if skipped:
            print("Đã bỏ qua %d/%d file trạm đã có — chỉ gửi %d file mới."
                  % (len(skipped), len(args.files), len(kept)))
        if not kept:
            print("Trạm đã có đủ mọi file — không gửi gì thêm. Xong.")
            return 0
        args.files = kept
    zip_bytes, files = build_zip(args.files)
    manifest = {"date": date_str, "agent": args.agent, "type": args.type,
                "files": files, "md5": md5_bytes(zip_bytes)}
    manifest["dedupe_key"] = dedupe_key_for(manifest)

    gate = None
    if args.type == "san-pham":
        # CỔNG QC RELAY (Founder chốt 01:31, 08/12/2026) — kiểm TRƯỚC khi gọi trạm.
        import time as _time
        manifest["task"] = args.task
        manifest["qc"] = {"status": args.qc_status, "by": args.qc_by,
                          "standard": args.qc_standard, "note": args.qc_note,
                          "at": _time.strftime("%Y-%m-%d %H:%M:%S", _time.localtime())}
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from qc_gate import validate_product_manifest, gate_receipt
        file_data = {}
        for p in args.files:
            with open(p, "rb") as f:
                file_data[os.path.basename(p)] = f.read()
        verdict, reasons = validate_product_manifest(manifest, file_data)
        gate = gate_receipt(manifest, verdict, reasons, forwarded=(verdict == "PASS"))
        with open("qc-gate-log-%s.jsonl" % date_str, "a", encoding="utf-8") as f:
            f.write(json.dumps(gate, ensure_ascii=False) + "\n")
        if verdict != "PASS":
            out_gate = "qc-gate-receipt-%s.json" % date_str
            with open(out_gate, "w", encoding="utf-8") as f:
                json.dump(gate, f, indent=2, ensure_ascii=False)
            print(json.dumps(gate, indent=2, ensure_ascii=False))
            print("CỔNG QC RELAY: FAIL — gói KHÔNG được gửi lên trạm. "
                  "Biên nhận FAIL đã lưu " + out_gate, file=sys.stderr)
            return 4
        print("CỔNG QC RELAY: PASS — gói sản phẩm đạt cổng, chuyển tiếp lên trạm.")

    try:
        receipt, _posts, _lost = send_with_verify(args.relay, args.token, manifest, zip_bytes)
    except urllib.error.HTTPError as e:
        print("Trạm trả lỗi %s: %s" % (e.code, e.read().decode()[:500]), file=sys.stderr)
        return 1
    except RuntimeError as e:
        print("GỬI THẤT BẠI SAU KIỂM CHỨNG: %s" % e, file=sys.stderr)
        return 1
    if _lost:
        print("Đã mất phản hồi %d lần — gói được xác minh qua /have, không gửi trùng mù."
              % _lost, file=sys.stderr)
    if gate is not None:
        receipt["qc_gate"] = gate
    out = "receipt-%s.json" % date_str
    with open(out, "w", encoding="utf-8") as f:
        json.dump(receipt, f, indent=2, ensure_ascii=False)
    print(json.dumps(receipt, indent=2, ensure_ascii=False))
    print("Đã lưu " + out)
    return 0 if receipt.get("status") == "ok" and not receipt.get("errors") else 2


if __name__ == "__main__":
    sys.exit(main())
