#!/usr/bin/env python3
"""CỔNG QC RELAY — 1 cổng duy nhất cho gói SẢN PHẨM qua Relay (Founder chốt
WhatsApp 01:31, 08/12/2026: "QC Xích Long và Bạch Long cùng cổng relay").

Nguyên tắc 1 trụ logic: MỌI gói sản phẩm (type = "san-pham") của muse-2 ·
bachlong-1 (và mọi ghế sau) phải qua ĐÚNG cổng này trước khi được chuyển
tiếp/giao: kiểm manifest + md5 + trạng thái QC nội dung + chuẩn format.
PASS → chuyển tiếp/giao. FAIL → chặn, không chuyển, lý do ghi vào biên nhận.

Phạm vi thi công TỐI 08/12/2026 = lớp client/gói (ghế chính kiểm soát):
  - relay_client.py gọi validate_product_manifest() trước khi POST /ingest
    cho gói type "san-pham"; FAIL thì client dừng, không gọi trạm.
  - Script này cũng chạy độc lập để kiểm 1 manifest có sẵn (vd manifest của
    gói nhận từ ghế khác trước khi chuyển tiếp):
      python3 qc_gate.py check <manifest.json> [--verify-dir <thư mục chứa file>]
Lớp ép buộc phía TRẠM (server tự từ chối gói FAIL) = hạng mục Forge
(BUG-QC-RELAY-01 trong BUG-VA-UPDATE-TU-BUG-2026-12-08.md) — trạm hiện tại
chưa có cổng này, không nói quá phạm vi đã thi công.

Gói KHÔNG phải sản phẩm (backup · snapshot) KHÔNG qua cổng — luồng cũ giữ nguyên.

Manifest gói sản phẩm hợp lệ:
  {date, agent, type: "san-pham", task: <mã việc nếu có>,
   files: [{path, bytes, md5}] (≥1 file, md5 32-hex, bytes > 0),
   md5: <md5 của zip gói, 32-hex>,
   qc: {status: "QC-PASS", by: <ghế/người đã QC>, standard: <chuẩn áp dụng>,
        at: <thời điểm QC>, note: <ghi chú tùy chọn>}}
"""
import hashlib
import json
import os
import re
import sys

PRODUCT_TYPE = "san-pham"
MD5_RE = re.compile(r"^[0-9a-f]{32}$")


def md5_bytes(b):
    return hashlib.md5(b).hexdigest()


def validate_product_manifest(manifest, file_data=None):
    """Kiểm 1 manifest gói sản phẩm. Trả (verdict, reasons):
    verdict = "PASS" | "FAIL" | "NOT-APPLICABLE" (không phải gói sản phẩm).
    file_data: dict {path_trong_manifest: bytes} — nếu có thì đối chiếu md5
    + bytes thật của từng file; không có thì chỉ kiểm cấu trúc manifest."""
    if not isinstance(manifest, dict):
        return "FAIL", ["manifest không phải JSON object"]
    if manifest.get("type") != PRODUCT_TYPE:
        return "NOT-APPLICABLE", []
    reasons = []
    agent = str(manifest.get("agent") or "").strip()
    if not agent:
        reasons.append("thiếu trường agent (ghế gửi)")
    files = manifest.get("files")
    if not isinstance(files, list) or not files:
        reasons.append("manifest không có file nào (files rỗng)")
        files = []
    for i, fe in enumerate(files):
        if not isinstance(fe, dict):
            reasons.append("files[%d] không phải object" % i)
            continue
        p = str(fe.get("path") or "")
        if not p:
            reasons.append("files[%d] thiếu path" % i)
        b = fe.get("bytes")
        if not isinstance(b, int) or b <= 0:
            reasons.append("files[%d] (%s) bytes không hợp lệ: %r" % (i, p, b))
        m = str(fe.get("md5") or "")
        if not MD5_RE.match(m):
            reasons.append("files[%d] (%s) md5 không đúng định dạng 32-hex" % (i, p))
        elif file_data is not None and p in file_data:
            data = file_data[p]
            if md5_bytes(data) != m:
                reasons.append("files[%d] (%s) md5 LỆCH với nội dung thật" % (i, p))
            elif isinstance(b, int) and len(data) != b:
                reasons.append("files[%d] (%s) bytes LỆCH với nội dung thật" % (i, p))
    pkg_md5 = str(manifest.get("md5") or "")
    if not MD5_RE.match(pkg_md5):
        reasons.append("thiếu/lệch md5 của gói (trường md5, 32-hex)")
    qc = manifest.get("qc")
    if not isinstance(qc, dict):
        reasons.append("THIẾU khối qc — gói sản phẩm bắt buộc có trạng thái QC nội dung")
    else:
        if qc.get("status") != "QC-PASS":
            reasons.append("qc.status = %r — cổng chỉ cho qua QC-PASS" % (qc.get("status"),))
        if not str(qc.get("by") or "").strip():
            reasons.append("thiếu qc.by (ghế/người đã QC)")
        if not str(qc.get("standard") or "").strip():
            reasons.append("thiếu qc.standard (chuẩn QC đã áp dụng)")
    return ("FAIL", reasons) if reasons else ("PASS", [])


def gate_receipt(manifest, verdict, reasons, forwarded):
    """Biên nhận của cổng — FAIL luôn có reasons, không chuyển tiếp (forwarded=False)."""
    import time
    return {
        "status": "ok" if verdict == "PASS" else "fail",
        "gate": "QC-RELAY",
        "verdict": verdict,
        "reasons": reasons,
        "forwarded": forwarded,
        "agent": manifest.get("agent") if isinstance(manifest, dict) else None,
        "type": manifest.get("type") if isinstance(manifest, dict) else None,
        "task": manifest.get("task") if isinstance(manifest, dict) else None,
        "files": [f.get("path") for f in manifest.get("files", [])
                  if isinstance(f, dict)] if isinstance(manifest, dict) else [],
        "checked_at": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime()),
    }


def main():
    if len(sys.argv) < 3 or sys.argv[1] != "check":
        print("Cách dùng: python3 qc_gate.py check <manifest.json> [--verify-dir <dir>]",
              file=sys.stderr)
        return 2
    with open(sys.argv[2], encoding="utf-8") as f:
        manifest = json.load(f)
    file_data = None
    if "--verify-dir" in sys.argv:
        d = sys.argv[sys.argv.index("--verify-dir") + 1]
        file_data = {}
        for fe in manifest.get("files", []):
            p = os.path.join(d, fe.get("path", ""))
            if os.path.exists(p):
                with open(p, "rb") as f:
                    file_data[fe["path"]] = f.read()
    verdict, reasons = validate_product_manifest(manifest, file_data)
    print(json.dumps(gate_receipt(manifest, verdict, reasons, False),
                     indent=2, ensure_ascii=False))
    return 0 if verdict == "PASS" else 4


if __name__ == "__main__":
    sys.exit(main())
