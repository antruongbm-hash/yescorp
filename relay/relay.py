#!/usr/bin/env python3
"""
TRẠM RELAY V3 — app trung gian + TRUNG TÂM HIỂN THỊ + KÊNH LIÊN LẠC cho Nhà Rồng
(đệ xây theo lệnh Founder 15:54, 07/12/2026; V2 theo chốt Founder 19:56–20:15 + 20:04 cùng ngày;
 V3 theo chốt Founder 21:38, 07/12/2026 — build dạng UPDATE trên V2, giữ nguyên mọi endpoint V2)
- V3 THÊM MODULE LIÊN LẠC (vá đúng 4 lỗ của kênh TL/Hub mà Founder chỉ ra 21:38):
  * POST /msg — hộp thư store-and-forward: tin nằm ở relay-data/messages/<ghế>.jsonl, trạm giữ hộ
    tới khi ghế kia mở máy lấy → ghế thay máy/sập nguồn KHÔNG mất tin (hòm thư hết mù).
  * GET /inbox?wait=<giây> — long-poll: có tin là trạm đẩy xuống gần như tức thì, không polling tốn dữ liệu.
  * POST /ack — xác nhận đã nhận/đang làm/kẹt kèm mốc giờ → gửi xong biết tin chết ở đâu.
  * GET /hotline — bảng Hotline V2: mọi tin kèm trạng thái SENT/ACKED/DOING/DONE/BLOCKED/OVERDUE
    (quá hạn trả lời, mặc định 30 phút) + danh sách leo thang + ghế mất dấu >15 phút trong giờ
    vận hành bị gắn cờ NGOẠI TUYẾN — ghế bị chặn KHÔNG được im lặng, trạm tự báo.
  * POST /heartbeat — ghế điểm danh; GET /have?md5= — client hỏi trước khi gửi file (dedupe, tiết kiệm dữ liệu).
- 1 file duy nhất, CHỈ dùng thư viện chuẩn Python (không pip) — chạy được trên máy local yếu (Windows/Linux).
- LÕI RELAY (giữ nguyên V1): ghế gửi 1 file .zip kèm manifest.json (md5) qua POST /ingest → trạm kiểm tra
  → mirror lên Google Drive vào folder SNAPSHOT-<ngày> trong BACKUP-GHE-MUSE → trả receipt.json.
- V2 THÊM:
  * Sổ job (relay-data/jobs/<job_id>.json): mọi gói qua trạm đều có hồ sơ (ghế · loại · trạng thái
    CHỜ/ĐANG XỬ LÝ/XONG/LỖI · tiến độ file · lỗi) — là nguồn số THẬT cho Dashboard Việc.
  * Loại gói "snapshot": ghế đẩy company_snapshot.json / knowledge_snapshot.json qua chính đường /ingest
    (manifest thêm "type": "snapshot") → trạm lưu bản mới nhất ở relay-data/snapshots/ để render dashboard.
    Khối nào chưa có snapshot thì dashboard hiện "CHƯA NỐI DỮ LIỆU" — không vẽ số giả.
  * Giao diện web (đăng nhập bằng token ghế):  / = Dashboard VIỆC · /cong-ty = Dashboard CÔNG TY
    (ghế + trạng thái · luồng task · Page/kho asset · sản xuất · tri thức tóm tắt) · /tri-thuc = Dashboard
    TRI THỨC (thẻ theo domain/kind · trạng thái · quá hạn · thiếu trường · nhịp nạp theo ngày).
- Trạm giữ credential Drive RIÊNG và gọi Drive API trực tiếp bằng urllib → KHÔNG đi qua cổng duyệt
  thẻ của Muse (cổng đó nằm ở lớp công cụ, không nằm ở Google).
- Chạy:  python3 relay.py            (đọc config.json cạnh file; mặc định port 8765)
        python3 relay.py --auth       (lấy token Drive lần đầu: in URL → dán code → lưu token.json)
        python3 relay.py --gen-tokens (in token mẫu cho từng ghế, chép vào config.json)
        python3 relay.py --selftest   (kiểm config + token Drive còn sống không)
- Bảo mật: token riêng từng ghế (header X-Relay-Token; web dùng cookie sau đăng nhập) · whitelist folder
  đích + whitelist tên file snapshot · giới hạn dung lượng · chặn path traversal trong zip · kiểm md5
  từng file · log mọi job vào relay.log + receipts/ + jobs/.
- Phạm vi (theo spec THIET-KE-TRAM-RELAY mục 5): GĐ1 backup daily + hiển thị. Chưa làm: update-in-place
  giữ nguyên Drive id, phân phối liên ghế (GĐ2), process khác (GĐ3), failover 2 máy (mục 3B — giao thức
  gói đã tương thích: job_id duy nhất + kiểm md5 trước khi ghi).
"""
import hashlib
import html
import io
import json
import os
import secrets
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSION = "3.1.2"  # + 2 tab mới: /so-do (Sơ đồ rồng + panel TRỰC TIẾP) · /mapping (Sơ đồ kỹ thuật) — Founder duyệt 03:22, 08/12/2026
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_PATH = os.path.join(BASE_DIR, "config.json")
CONFIG_BAK_PATH = CONFIG_PATH + ".bak"
CONFIG_ERROR_EXIT = 78  # EX_CONFIG — config lỗi cú pháp: thoát mã riêng, không traceback thô
TOKEN_PATH = os.path.join(BASE_DIR, "token.json")
SECRETS_PATH = os.path.join(BASE_DIR, "client_secrets.json")
DATA_DIR = os.path.join(BASE_DIR, "relay-data")
JOBS_DIR = os.path.join(DATA_DIR, "jobs")
SNAPSHOT_DIR = os.path.join(DATA_DIR, "snapshots")
MSG_DIR = os.path.join(DATA_DIR, "messages")
ACKS_PATH = os.path.join(DATA_DIR, "acks.json")
DEDUPE_PATH = os.path.join(DATA_DIR, "dedupe_index.json")
AGENTS_PATH = os.path.join(DATA_DIR, "agents.json")
MSG_SEQ_PATH = os.path.join(DATA_DIR, "msg-seq.txt")
SAMPLE_DIR = os.path.join(BASE_DIR, "snapshots-mau")
LOG_PATH = os.path.join(BASE_DIR, "relay.log")
DRIVE_FILES = "https://www.googleapis.com/drive/v3/files"
DRIVE_UPLOAD = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart"
DRIVE_ABOUT = "https://www.googleapis.com/drive/v3/about?fields=user"
TOKEN_URL = "https://oauth2.googleapis.com/token"
AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
SCOPES = ["https://www.googleapis.com/auth/drive"]  # mirror vào folder do app khác tạo; thu hẹp được sau.
SNAPSHOT_WHITELIST = ("company_snapshot.json", "knowledge_snapshot.json")

DEFAULT_CONFIG = {
    "host": "0.0.0.0",
    "port": 8765,
    "backup_parent_id": "1F7p1-3rpR16PGjpslKWUtDO4lojm4-T-",  # BACKUP-GHE-MUSE (Drive chung nhà)
    "max_zip_bytes": 500 * 1024 * 1024,
    "max_uncompressed_bytes": 2 * 1024 * 1024 * 1024,
    "max_files": 5000,
    "dashboard_refresh_seconds": 15,
    "tokens": {},  # {"muse": "token...", "muse-2": "...", "bachlong-1": "..."} — tạo bằng --gen-tokens
}

_jobs_done = 0
_jobs_lock = threading.Lock()
_started_at = time.time()


def now_str():
    return time.strftime("%Y-%m-%d %H:%M:%S", time.localtime())


def log(msg):
    line = time.strftime("[%Y-%m-%d %H:%M:%S] ", time.localtime()) + msg
    print(line, flush=True)
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def _atomic_write_json(path, obj):
    """Ghi JSON NGUYÊN TỬ: file tạm cùng thư mục → os.replace → parse lại kiểm chứng.
    Không bao giờ để lại file ghi dở / lỗi cú pháp trên đĩa (BUG-RL-11)."""
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)
    with open(path, encoding="utf-8") as f:
        json.load(f)  # kiểm chứng bản vừa ghi parse được trước khi dùng


def _load_config_file(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def _config_syntax_report(err, text):
    """Báo lỗi cú pháp config bằng TIẾNG VIỆT dễ hiểu — thay traceback thô (BUG-RL-11)."""
    lines = text.splitlines()
    bad = lines[err.lineno - 1] if 0 < err.lineno <= len(lines) else ""
    prev = lines[err.lineno - 2] if err.lineno >= 2 else ""
    print("\n=== CONFIG.JSON LỖI CÚ PHÁP — TRẠM CHƯA KHỞI ĐỘNG ===")
    print("Lỗi ở dòng %d, cột %d: %s" % (err.lineno, err.colno, err.msg))
    if prev:
        print("  Dòng %d: %s" % (err.lineno - 1, prev))
    if bad:
        print("  Dòng %d: %s" % (err.lineno, bad))
        print("  " + " " * (len("  Dòng %d: " % err.lineno) + max(err.colno - 1, 0)) + "^ lỗi ở khoảng vị trí này")
    if "delimiter" in err.msg and err.lineno >= 2:
        print("Gợi ý: khả năng cao THIẾU DẤU PHẨY ở cuối dòng %d (dòng ngay trên dòng báo lỗi)." % (err.lineno - 1))
        print("Cách sửa 1 dòng: thêm ký tự , vào cuối dòng %d trong config.json rồi chạy lại START-RELAY.bat." % (err.lineno - 1))
    else:
        print("Cách sửa: sửa dòng %d theo vị trí lỗi ở trên rồi chạy lại START-RELAY.bat." % err.lineno)
    print("Trạm KHÔNG sửa/xóa file config của bạn. (Nếu có config.json.bak tốt, trạm đã tự thử khôi phục trước khi báo lỗi này.)")
    print("========================================================\n", flush=True)


def _recover_config_from_backup():
    """Thử khôi phục config.json từ config.json.bak (bản tốt gần nhất). Trả cfg hoặc None."""
    if not os.path.exists(CONFIG_BAK_PATH):
        return None
    try:
        with open(CONFIG_BAK_PATH, encoding="utf-8") as f:
            raw = f.read()
        cfg = json.loads(raw)
    except (OSError, json.JSONDecodeError):
        return None
    tmp = CONFIG_PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(raw)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, CONFIG_PATH)
    try:
        _load_config_file(CONFIG_PATH)
    except (OSError, json.JSONDecodeError):
        return None
    log("đã khôi phục config từ bản sao lưu (config.json.bak) — bản config.json vừa rồi lỗi cú pháp")
    return cfg


def _backup_config_now(cfg):
    """Mỗi lần nạp config THÀNH CÔNG: làm mới config.json.bak bằng ghi nguyên tử."""
    try:
        _atomic_write_json(CONFIG_BAK_PATH, cfg)
    except OSError as e:
        log("không ghi được config.json.bak: %s" % e)


def _finalize_config(cfg):
    """Hoàn chỉnh config đã nạp: setdefault khóa thiếu · tự cấp token ghế 'updater'
    nếu thiếu (ghi bằng json.dump nguyên tử + parse kiểm chứng — không ghi chuỗi tay) ·
    làm mới config.json.bak. Token MỚI cấp in ra console 1 lần; token cũ KHÔNG in."""
    for k, v in DEFAULT_CONFIG.items():
        cfg.setdefault(k, v)
    tokens = cfg.get("tokens")
    if not isinstance(tokens, dict):
        tokens = {}
        cfg["tokens"] = tokens
    if not tokens.get("updater"):
        tokens["updater"] = secrets.token_urlsafe(32)
        _atomic_write_json(CONFIG_PATH, cfg)
        _load_config_file(CONFIG_PATH)  # parse lại kiểm chứng trước khi dùng
        print("\n=== ĐÃ TỰ CẤP TOKEN GHẾ 'updater' (in 1 lần — trạm tự ghi vào config.json) ===")
        print('  "updater": "%s"' % tokens["updater"])
        print("===============================================================================\n", flush=True)
    _backup_config_now(cfg)
    return cfg


def _read_existing_config():
    """Đọc + parse config.json hiện có. Lỗi cú pháp → khôi phục .bak; không khôi phục
    được → báo lỗi tiếng Việt + SystemExit(CONFIG_ERROR_EXIT). Không traceback thô."""
    try:
        with open(CONFIG_PATH, encoding="utf-8") as f:
            text = f.read()
        return json.loads(text)
    except json.JSONDecodeError as e:
        cfg = _recover_config_from_backup()
        if cfg is not None:
            return cfg
        _config_syntax_report(e, text)
        raise SystemExit(CONFIG_ERROR_EXIT)
    except OSError as e:
        print("Không đọc được config.json: %s" % e, flush=True)
        raise SystemExit(CONFIG_ERROR_EXIT)


def load_config():
    if not os.path.exists(CONFIG_PATH):
        _atomic_write_json(CONFIG_PATH, dict(DEFAULT_CONFIG))
        log("config.json chưa có — đã tạo mẫu, điền tokens rồi chạy lại")
        return None
    return _finalize_config(_read_existing_config())


def md5_bytes(b):
    return hashlib.md5(b).hexdigest()


def safe_join(base, name):
    """Chặn path traversal: mọi path trong zip phải nằm trong base."""
    target = os.path.normpath(os.path.join(base, name))
    if not target.startswith(os.path.normpath(base) + os.sep):
        raise ValueError("path ngoài staging: %s" % name)
    return target


# ---------------- Google Drive (urllib thuần, không cần google-api-python-client) ----------------

class DriveClient:
    def __init__(self):
        if not os.path.exists(TOKEN_PATH):
            raise RuntimeError("chưa có token.json — chạy: python3 relay.py --auth")
        with open(TOKEN_PATH, encoding="utf-8") as f:
            self.token = json.load(f)
        with open(SECRETS_PATH, encoding="utf-8") as f:
            sec = json.load(f)["installed"]
        self.client_id = sec["client_id"]
        self.client_secret = sec["client_secret"]

    def _headers(self):
        return {"Authorization": "Bearer " + self.token["access_token"]}

    def _request(self, method, url, data=None, headers=None, retry=True):
        h = dict(self._headers())
        if headers:
            h.update(headers)
        req = urllib.request.Request(url, data=data, headers=h, method=method)
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                raw = r.read()
                return json.loads(raw.decode("utf-8")) if raw else {}
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "replace")
            if e.code == 401 and retry:
                self._refresh()
                return self._request(method, url, data, headers, retry=False)
            raise RuntimeError("Drive %s %s -> %s %s" % (method, url, e.code, body[:400]))

    def _refresh(self):
        payload = urllib.parse.urlencode({
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "refresh_token": self.token["refresh_token"],
            "grant_type": "refresh_token",
        }).encode()
        req = urllib.request.Request(TOKEN_URL, data=payload,
                                     headers={"Content-Type": "application/x-www-form-urlencoded"})
        with urllib.request.urlopen(req, timeout=60) as r:
            new = json.loads(r.read().decode("utf-8"))
        self.token["access_token"] = new["access_token"]
        with open(TOKEN_PATH, "w", encoding="utf-8") as f:
            json.dump(self.token, f, indent=2)
        log("Drive token đã refresh")

    def about(self):
        return self._request("GET", DRIVE_ABOUT)

    def list_children(self, parent_id):
        q = "'%s' in parents and trashed=false" % parent_id
        url = DRIVE_FILES + "?" + urllib.parse.urlencode({
            "q": q, "fields": "files(id,name,md5Checksum,size)", "pageSize": 1000})
        return self._request("GET", url).get("files", [])

    def ensure_folder(self, name, parent_id):
        for f in self.list_children(parent_id):
            if f["name"] == name:
                return f["id"]
        meta = {"name": name, "mimeType": "application/vnd.google-apps.folder",
                "parents": [parent_id]}
        body = json.dumps(meta).encode()
        created = self._request("POST", DRIVE_FILES, data=body,
                                headers={"Content-Type": "application/json"})
        log("Đã tạo folder Drive: %s (%s)" % (name, created["id"]))
        return created["id"]

    def upload_bytes(self, name, data, parent_id):
        meta = {"name": name, "parents": [parent_id]}
        boundary = "relay-" + secrets.token_hex(8)
        parts = []
        parts.append(("--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"
                      + json.dumps(meta)).encode())
        parts.append(("\r\n--" + boundary + "\r\nContent-Type: application/octet-stream\r\n\r\n").encode()
                     + data + ("\r\n--" + boundary + "--").encode())
        body = b"".join(parts)
        res = self._request("POST", DRIVE_UPLOAD, data=body,
                            headers={"Content-Type": "multipart/related; boundary=" + boundary})
        if res.get("md5Checksum") and res["md5Checksum"] != md5_bytes(data):
            raise RuntimeError("md5 trên Drive lệch cho %s" % name)
        return res


# ---------------- Sổ job (nguồn số thật cho Dashboard Việc) ----------------

JOB_STATUS_LABEL = {
    "cho": "CHỜ",
    "dang_xu_ly": "ĐANG XỬ LÝ",
    "xong": "XONG",
    "loi": "LỖI",
}
JOB_TYPE_LABEL = {
    "backup": "Backup",
    "snapshot": "Đẩy dữ liệu hiển thị",
    "phan-phoi": "Phân phối liên ghế",
    "process": "Process",
}


def job_save(job):
    os.makedirs(JOBS_DIR, exist_ok=True)
    p = os.path.join(JOBS_DIR, job["job_id"] + ".json")
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(job, f, indent=2, ensure_ascii=False)
    os.replace(tmp, p)


def job_load_all(limit=100):
    jobs = []
    if os.path.isdir(JOBS_DIR):
        for name in os.listdir(JOBS_DIR):
            if not name.endswith(".json"):
                continue
            try:
                with open(os.path.join(JOBS_DIR, name), encoding="utf-8") as f:
                    jobs.append(json.load(f))
            except (OSError, ValueError):
                continue
    jobs.sort(key=lambda j: j.get("received_at", ""), reverse=True)
    return jobs[:limit]


def job_new(job_id, agent, job_type, total_files):
    job = {"job_id": job_id, "agent": agent, "type": job_type,
           "status": "dang_xu_ly", "received_at": now_str(), "finished_at": None,
           "total_files": total_files, "done_files": 0, "errors": []}
    job_save(job)
    return job


def job_finish(job, status, errors=None):
    job["status"] = status
    job["finished_at"] = now_str()
    if errors:
        job["errors"] = errors
    job_save(job)


# ---------------- Snapshot hiển thị (Dashboard Công ty + Tri thức) ----------------

def load_snapshot(name):
    """Trả (data, la_mau) — data None nếu chưa có bản nào. Bản thật ở relay-data/snapshots/;
    nếu chưa có, dùng bản MẪU trong snapshots-mau/ cạnh relay.py (luôn gắn nhãn MẪU trên UI)."""
    for base, la_mau in ((SNAPSHOT_DIR, False), (SAMPLE_DIR, True)):
        p = os.path.join(base, name)
        if os.path.exists(p):
            try:
                with open(p, encoding="utf-8") as f:
                    data = json.load(f)
                return data, (la_mau or bool(data.get("mau")))
            except (OSError, ValueError):
                return None, la_mau
    return None, False


def save_snapshot(name, data_bytes):
    os.makedirs(SNAPSHOT_DIR, exist_ok=True)
    p = os.path.join(SNAPSHOT_DIR, name)
    tmp = p + ".tmp"
    with open(tmp, "wb") as f:
        f.write(data_bytes)
    os.replace(tmp, p)


# ---------------- Ingest: nhận zip + manifest, kiểm chứng, mirror / lưu snapshot ----------------

def _extract_verified(zip_bytes, manifest, receipt):
    """Giải nén trong bộ nhớ + kiểm md5/size từng file theo manifest. Trả {path: bytes}."""
    if len(zip_bytes) > 0 and manifest.get("md5") and manifest["md5"] != md5_bytes(zip_bytes):
        raise ValueError("md5 của zip không khớp manifest")
    zf = zipfile.ZipFile(io.BytesIO(zip_bytes))
    total = sum(i.file_size for i in zf.infolist())
    manifest_files = {f["path"]: f for f in manifest.get("files", [])}
    extracted = {}
    for info in zf.infolist():
        if info.is_dir():
            continue
        data = zf.read(info.filename)
        if info.filename not in manifest_files:
            receipt["errors"].append("file ngoài manifest (bỏ qua): %s" % info.filename)
            continue
        want = manifest_files[info.filename]
        if len(data) != want.get("bytes", len(data)) or md5_bytes(data) != want.get("md5"):
            raise ValueError("md5/size lệch: %s" % info.filename)
        extracted[info.filename] = data
    missing = set(manifest_files) - set(extracted)
    if missing:
        raise ValueError("thiếu file trong zip: %s" % ", ".join(sorted(missing)))
    return extracted, total


def process_ingest(cfg, agent, zip_bytes, manifest, job):
    """Trả receipt dict (format giữ nguyên V1). Cập nhật tiến độ vào sổ job khi chạy.
    Ném ValueError/RuntimeError khi fail — handler ghi job LỖI + trả 500 như V1."""
    global _jobs_done
    job_id = job["job_id"]
    job_type = job["type"]
    receipt = {"job_id": job_id, "agent": agent, "status": "ok",
               "files": [], "skipped": [], "errors": []}
    if len(zip_bytes) > cfg["max_zip_bytes"]:
        raise ValueError("zip vượt giới hạn %d byte" % cfg["max_zip_bytes"])
    extracted, total = _extract_verified(zip_bytes, manifest, receipt)
    if total > cfg["max_uncompressed_bytes"] or len(extracted) > cfg["max_files"]:
        raise ValueError("zip vượt giới hạn giải nén")

    if job_type == "snapshot":
        bad = [os.path.basename(p) for p in extracted
               if os.path.basename(p) not in SNAPSHOT_WHITELIST]
        if bad:
            raise ValueError("file snapshot không thuộc whitelist (%s): %s"
                             % (", ".join(SNAPSHOT_WHITELIST), ", ".join(sorted(bad))))
        for path, data in extracted.items():
            name = os.path.basename(path)
            try:
                json.loads(data.decode("utf-8"))
            except (ValueError, UnicodeDecodeError):
                raise ValueError("snapshot không phải JSON hợp lệ: %s" % name)
            save_snapshot(name, data)
            receipt["files"].append({"path": path, "bytes": len(data),
                                     "md5": md5_bytes(data), "snapshot": name})
            job["done_files"] += 1
            job_save(job)
            log("[%s] nhận snapshot %s từ %s" % (job_id, name, agent))
    else:
        date_str = manifest.get("date") or time.strftime("%Y-%m-%d", time.localtime())
        staging = os.path.join(DATA_DIR, "staging", job_id)
        os.makedirs(staging, exist_ok=True)
        drive = DriveClient()
        snap_name = "SNAPSHOT-" + date_str
        folder_id = drive.ensure_folder(snap_name, cfg["backup_parent_id"])
        existing = {f["name"]: f.get("md5Checksum") for f in drive.list_children(folder_id)}
        for path, data in extracted.items():
            name = os.path.basename(path)
            if existing.get(name) == md5_bytes(data):
                receipt["skipped"].append({"path": path, "reason": "đã có trên Drive, md5 trùng"})
            else:
                res = drive.upload_bytes(name, data, folder_id)
                receipt["files"].append({"path": path, "drive_id": res["id"],
                                         "bytes": len(data), "md5": md5_bytes(data)})
                log("[%s] up %s -> %s" % (job_id, path, res["id"]))
            job["done_files"] += 1
            job_save(job)
        receipt["snapshot_folder_id"] = folder_id
        receipt["snapshot_folder"] = snap_name

    os.makedirs(os.path.join(DATA_DIR, "receipts"), exist_ok=True)
    with open(os.path.join(DATA_DIR, "receipts", job_id + ".json"), "w", encoding="utf-8") as f:
        json.dump(receipt, f, indent=2, ensure_ascii=False)
    with _jobs_lock:
        _jobs_done += 1
    return receipt


# ---------------- VÁ V3.1: dedupe_key + cổng QC phía trạm + ingest bất đồng bộ ----------------
# Nguồn: BUG-RL-01 (mất phản hồi POST → gửi lại phải an toàn tuyệt đối) + BUG-QC-RELAY-01
# (trạm tự kiểm khối qc cho gói san-pham). Xem patch-v3.1/GOI-VA-TIEN-TRINH.md.

_dedupe_lock = threading.Lock()


def _dedupe_load():
    return _read_json_file(DEDUPE_PATH, {})


def dedupe_receipt(dedupe_key):
    """Có biên nhận cũ cho dedupe_key này không? Trả receipt dict hoặc None."""
    if not dedupe_key:
        return None
    with _dedupe_lock:
        idx = _dedupe_load()
    job_id = idx.get(dedupe_key)
    if not job_id:
        return None
    p = os.path.join(DATA_DIR, "receipts", job_id + ".json")
    rec = _read_json_file(p, None)
    if rec:
        rec = dict(rec)
        rec["deduped"] = True
    return rec


def dedupe_record(dedupe_key, job_id):
    if not dedupe_key:
        return
    with _dedupe_lock:
        idx = _dedupe_load()
        idx[dedupe_key] = job_id
        _write_json_file(DEDUPE_PATH, idx)


def qc_gate_reasons(manifest):
    """Kiểm khối qc của gói san-pham NGAY PHÍA TRẠM (cùng chuẩn qc_gate.py phía
    client): manifest đủ trường · khối qc có status QC-PASS + by + standard.
    md5/size từng file vẫn do _extract_verified kiểm trong process_ingest.
    Trả list lý do FAIL; rỗng = PASS."""
    reasons = []
    if not manifest.get("files"):
        reasons.append("manifest thiếu danh sách files")
    qc = manifest.get("qc")
    if not isinstance(qc, dict):
        reasons.append("thiếu khối qc (Cổng QC Relay: gói san-pham bắt buộc có qc)")
        return reasons
    if qc.get("status") != "QC-PASS":
        reasons.append("qc.status phải là QC-PASS (đang là: %s)" % qc.get("status"))
    if not qc.get("by"):
        reasons.append("thiếu qc.by (ghế/người đã QC)")
    if not qc.get("standard"):
        reasons.append("thiếu qc.standard (chuẩn QC đã áp dụng)")
    return reasons


# ---------------- Module liên lạc V3: hộp thư ghế + ACK/SLA + heartbeat ----------------
# Store-and-forward: tin nằm ở relay-data/messages/<người nhận>.jsonl — trạm giữ hộ tới khi ghế
# kia mở máy lấy (ghế thay máy/sập nguồn không mất tin). ACK + hạn trả lời (SLA) biến hòm thư
# thành hotline: gửi xong biết tin đang ở trạng thái nào; quá hạn trạm tự nêu lên /hotline.

DEFAULT_DEADLINE_MIN = 30
OFFLINE_AFTER_SEC = 15 * 60
OP_HOURS = ((6, 30), (23, 30))  # khung giờ vận hành: ngoài khung, im lặng không bị gắn cờ NGOẠI TUYẾN
ACK_STATES = ("received", "doing", "done", "blocked")

_msg_lock = threading.Lock()
_msg_cond = threading.Condition()
_ack_lock = threading.Lock()
_agents_lock = threading.Lock()


def _read_json_file(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def _write_json_file(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)
    os.replace(tmp, path)


def touch_agent(agent):
    """Ghi nhận dấu hiệu sống của ghế (heartbeat tường minh, hoặc gửi tin/ack cũng tính)."""
    with _agents_lock:
        agents = _read_json_file(AGENTS_PATH, {})
        agents[agent] = {"last_seen": int(time.time()), "last_seen_str": now_str()}
        _write_json_file(AGENTS_PATH, agents)


def _msg_file(to):
    safe = "".join(c if (c.isalnum() or c in "-_") else "_" for c in str(to))
    return os.path.join(MSG_DIR, safe + ".jsonl")


def _next_seq():
    try:
        with open(MSG_SEQ_PATH, encoding="utf-8") as f:
            seq = int((f.read() or "0").strip() or "0")
    except (OSError, ValueError):
        seq = 0
    seq += 1
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(MSG_SEQ_PATH, "w", encoding="utf-8") as f:
        f.write(str(seq))
    return seq


def msg_store(frm, to, topic, body, deadline_min):
    with _msg_lock:
        now = int(time.time())
        msg = {"msg_id": "msg-" + time.strftime("%Y%m%d-%H%M%S", time.localtime())
               + "-" + secrets.token_hex(3),
               "seq": _next_seq(), "from": frm, "to": to,
               "topic": topic or "", "body": body or "",
               "ts": now, "ts_str": now_str(),
               "deadline_min": deadline_min, "deadline_ts": now + deadline_min * 60}
        os.makedirs(MSG_DIR, exist_ok=True)
        with open(_msg_file(to), "a", encoding="utf-8") as f:
            f.write(json.dumps(msg, ensure_ascii=False) + "\n")
    with _msg_cond:
        _msg_cond.notify_all()
    return msg


def _msg_read_file(to):
    out = []
    p = _msg_file(to)
    if os.path.exists(p):
        with open(p, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    out.append(json.loads(line))
                except ValueError:
                    continue
    return out


def msg_all():
    msgs = []
    if os.path.isdir(MSG_DIR):
        for name in os.listdir(MSG_DIR):
            if name.endswith(".jsonl"):
                msgs.extend(_msg_read_file(name[:-len(".jsonl")]))
    msgs.sort(key=lambda m: m.get("seq", 0))
    return msgs


def msg_inbox(agent, since):
    mine = _msg_read_file(agent) + _msg_read_file("all")
    mine = [m for m in mine if m.get("seq", 0) > since]
    mine.sort(key=lambda m: m.get("seq", 0))
    return mine


def acks_load():
    return _read_json_file(ACKS_PATH, {})


def ack_save(msg_id, agent, state, note):
    with _ack_lock:
        acks = acks_load()
        acks.setdefault(msg_id, {})[agent] = {
            "state": state, "ts": int(time.time()), "ts_str": now_str(), "note": note or ""}
        _write_json_file(ACKS_PATH, acks)


def msg_recipients(msg, cfg):
    if msg.get("to") == "all":
        return [a for a in cfg.get("tokens", {}) if a != msg.get("from")]
    return [msg.get("to")]


def msg_state(msg, acks, cfg, now=None):
    """Trả (trạng thái hiển thị, trạng thái ack gốc, bảng ack, danh sách người nhận).
    Quá hạn mà chưa DONE/BLOCKED → OVERDUE (để leo thang)."""
    now = now or int(time.time())
    recips = msg_recipients(msg, cfg)
    per = acks.get(msg["msg_id"], {})
    states = [per.get(r, {}).get("state") for r in recips]
    if any(s == "blocked" for s in states):
        base = "BLOCKED"
    elif recips and all(s == "done" for s in states):
        base = "DONE"
    elif any(s in ("doing", "done") for s in states):
        base = "DOING"
    elif any(s == "received" for s in states):
        base = "ACKED"
    else:
        base = "SENT"
    overdue = now > msg.get("deadline_ts", 0) and base not in ("DONE", "BLOCKED")
    return ("OVERDUE" if overdue else base), base, per, recips


def in_operating_hours(now=None):
    lt = time.localtime(now)
    cur = lt.tm_hour * 60 + lt.tm_min
    return OP_HOURS[0][0] * 60 + OP_HOURS[0][1] <= cur <= OP_HOURS[1][0] * 60 + OP_HOURS[1][1]


def hotline_board(cfg, summary=False, limit=None, offset=0):
    """Bảng Hotline V2 (GET /hotline): mọi tin + trạng thái + leo thang + ghế mất dấu.
    VÁ V3.1: summary=True → chỉ counts + agents (payload nhỏ, ổn định);
    limit/offset → phân trang mảng messages (kèm total_messages). Không truyền
    tham số = hành vi V3 cũ, tương thích ngược hoàn toàn."""
    now = int(time.time())
    acks = acks_load()
    entries, counts, escalations = [], {}, []
    for m in msg_all():
        state, base, per, recips = msg_state(m, acks, cfg, now)
        counts[state] = counts.get(state, 0) + 1
        e = dict(m)
        e.update({"state": state, "ack_state": base, "recipients": recips, "acks": per,
                  "age_min": int((now - m.get("ts", now)) // 60)})
        entries.append(e)
        if state in ("OVERDUE", "BLOCKED"):
            escalations.append(e)
    agents = _read_json_file(AGENTS_PATH, {})
    op = in_operating_hours(now)
    agent_rows = []
    for name in cfg.get("tokens", {}):
        info = agents.get(name) or {}
        last = info.get("last_seen")
        if last is None:
            status, age = "CHUA_KET_NOI", None
        else:
            age = now - last
            if age > OFFLINE_AFTER_SEC:
                status = "NGOAI_TUYEN" if op else "IM_LANG_NGOAI_GIO"
            else:
                status = "ONLINE"
        agent_rows.append({"agent": name, "last_seen": last,
                           "last_seen_str": info.get("last_seen_str"),
                           "age_sec": age, "status": status})
    total = len(entries)
    if summary:
        return {"version": VERSION, "time": now_str(), "operating_hours": op,
                "counts": counts, "total_messages": total, "agents": agent_rows,
                "summary": True}
    if limit is not None:
        entries = entries[offset:offset + limit] if limit >= 0 else entries[offset:]
        esc_ids = {e["msg_id"] for e in entries}
        escalations = [e for e in escalations if e["msg_id"] in esc_ids]
    return {"version": VERSION, "time": now_str(), "operating_hours": op,
            "counts": counts, "messages": entries, "escalations": escalations,
            "agents": agent_rows, "total_messages": total}


def station_have(md5):
    """Trạm đã có file với md5 này chưa? (quét biên nhận đã lưu + snapshot đã nhận)
    — phục vụ client --check-first: có rồi thì khỏi gửi lại, tiết kiệm dữ liệu."""
    rdir = os.path.join(DATA_DIR, "receipts")
    if os.path.isdir(rdir):
        for name in os.listdir(rdir):
            if not name.endswith(".json"):
                continue
            rec = _read_json_file(os.path.join(rdir, name), None)
            if not rec:
                continue
            for fe in rec.get("files", []):
                if fe.get("md5") == md5:
                    return {"have": True, "md5": md5, "job_id": rec.get("job_id"),
                            "drive_id": fe.get("drive_id"), "path": fe.get("path"),
                            "snapshot": fe.get("snapshot")}
    if os.path.isdir(SNAPSHOT_DIR):
        for name in os.listdir(SNAPSHOT_DIR):
            p = os.path.join(SNAPSHOT_DIR, name)
            if os.path.isfile(p):
                with open(p, "rb") as f:
                    if md5_bytes(f.read()) == md5:
                        return {"have": True, "md5": md5, "snapshot": name}
    return {"have": False, "md5": md5}


def drive_download(drive_id):
    """Tải bytes của 1 file Drive bằng credential của trạm (cho GET /file).
    Tách thành hàm module-level để test ngoài thay bằng bản giả lập."""
    drive = DriveClient()
    url = DRIVE_FILES + "/" + drive_id + "?alt=media"
    req = urllib.request.Request(url, headers=drive._headers(), method="GET")
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        if e.code == 401:
            drive._refresh()
            req = urllib.request.Request(url, headers=drive._headers(), method="GET")
            with urllib.request.urlopen(req, timeout=300) as r:
                return r.read()
        raise


# ---------------- Giao diện web: 3 dashboard (chỉ đọc, số truy ngược về nguồn) ----------------

CSS = """
* { box-sizing: border-box; }
body { margin: 0; font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
       background: #f4f6f8; color: #1c2733; font-size: 15px; }
header { background: #123a5c; color: #fff; padding: 12px 16px; }
header .t { font-size: 19px; font-weight: 700; }
header .s { font-size: 12.5px; opacity: .85; margin-top: 2px; }
nav { display: flex; gap: 8px; flex-wrap: wrap; padding: 10px 16px 0; }
nav a { text-decoration: none; color: #123a5c; background: #dde7f0; padding: 8px 14px;
        border-radius: 8px; font-weight: 600; }
nav a.on { background: #123a5c; color: #fff; }
main { padding: 14px 16px 30px; max-width: 1100px; margin: 0 auto; }
.card { background: #fff; border: 1px solid #dde3e8; border-radius: 10px;
        padding: 14px 16px; margin-bottom: 14px; }
.card h2 { margin: 0 0 10px; font-size: 16.5px; }
.mut { color: #68737d; font-size: 12.5px; }
.live-row { padding: 6px 0; border-bottom: 1px dashed #e3e9ee; font-size: 14px; line-height: 1.5; }
.live-row:last-child { border-bottom: none; }
.live-t { color: #68737d; font-size: 12px; white-space: nowrap; }
table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
th, td { text-align: left; padding: 7px 8px; border-bottom: 1px solid #edf0f2; vertical-align: top; }
th { color: #68737d; font-weight: 600; }
.badge { display: inline-block; padding: 2px 9px; border-radius: 20px; color: #fff;
         font-size: 12px; font-weight: 700; white-space: nowrap; }
.b-cho { background: #e8a13a; } .b-dang { background: #2b7bbb; }
.b-xong { background: #3d9970; } .b-loi { background: #d9534f; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.stat { background: #f7fafc; border: 1px solid #e3ebf2; border-radius: 8px; padding: 10px 12px; }
.stat .n { font-size: 22px; font-weight: 700; }
.stat .l { font-size: 12.5px; color: #68737d; }
.alert { background: #fdecea; border: 1px solid #f2b8b5; color: #8c2f2a;
         border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; }
.sample { background: #fff6d8; border: 1px solid #e8d27a; color: #6b5b12;
          border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; font-weight: 600; }
.nodata { border: 1.5px dashed #b9c4cd; border-radius: 8px; padding: 14px;
          color: #68737d; text-align: center; }
.bar-row { display: flex; align-items: center; gap: 8px; margin: 5px 0; font-size: 13.5px; }
.bar-row .lb { width: 150px; flex: none; }
.bar-row .vl { width: 44px; flex: none; text-align: right; font-weight: 700; }
.bar { flex: 1; background: #edf2f6; border-radius: 6px; height: 16px; overflow: hidden; }
.bar > div { background: #2b7bbb; height: 100%; }
.flow { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.flow .step { background: #f0f5fa; border: 1px solid #d5e2ee; border-radius: 8px;
              padding: 8px 10px; text-align: center; min-width: 86px; }
.flow .step .n { font-size: 19px; font-weight: 700; }
.flow .step .l { font-size: 11.5px; color: #68737d; }
.flow .arr { color: #9db4c8; font-weight: 700; }
input[type=text], input[type=password] { width: 100%; padding: 11px; font-size: 15px;
  border: 1px solid #c3ced7; border-radius: 8px; margin: 8px 0 12px; }
button { background: #123a5c; color: #fff; border: 0; padding: 11px 20px; font-size: 15px;
  border-radius: 8px; font-weight: 700; cursor: pointer; }
a { color: #2b7bbb; }
.wrap { overflow-x: auto; }
"""


def esc(x):
    return html.escape(str(x if x is not None else ""), quote=True)


def page_shell(title, active, body, refresh=0):
    meta = ""
    if refresh:
        meta = '<meta http-equiv="refresh" content="%d">' % refresh
    nav = "".join(
        '<a href="%s"%s>%s</a>' % (href, ' class="on"' if key == active else "", label)
        for key, href, label in (("viec", "/", "Việc đang làm"),
                                 ("cong-ty", "/cong-ty", "Công ty"),
                                 ("tri-thuc", "/tri-thuc", "Thẻ tri thức"),
                                 ("so-do", "/so-do", "🌀 Sơ đồ rồng"),
                                 ("mapping", "/mapping", "🗺 Sơ đồ kỹ thuật")))
    return ("<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            + meta + "<title>" + esc(title) + " — Trạm Relay</title><style>" + CSS
            + "</style></head><body><header><div class=\"t\">🐉 Trạm Relay — Nhà Rồng</div>"
            "<div class=\"s\">Trung tâm hiển thị của hệ · " + esc(title) + " · V" + VERSION
            + "</div></header><nav>" + nav + "</nav><main>" + body
            + "</main></body></html>")


def login_page(err=""):
    body = ("<div class=\"card\" style=\"max-width:420px;margin:30px auto;\">"
            "<h2>Đăng nhập xem dashboard</h2>"
            "<p class=\"mut\">Dán token của ghế (token trạm cấp trong config.json). "
            "Token nào cũng xem được toàn cảnh của trạm.</p>"
            + ("<div class=\"alert\">" + esc(err) + "</div>" if err else "")
            + "<form method=\"post\" action=\"/dang-nhap\">"
            "<label>Token ghế</label>"
            "<input type=\"password\" name=\"token\" autocomplete=\"off\">"
            "<button type=\"submit\">Vào xem</button></form></div>")
    return ("<!DOCTYPE html><html lang=\"vi\"><head><meta charset=\"utf-8\">"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            "<title>Đăng nhập — Trạm Relay</title><style>" + CSS + "</style></head>"
            "<body><main>" + body + "</main></body></html>")


def nodata_block(nguon):
    return ("<div class=\"nodata\"><b>CHƯA NỐI DỮ LIỆU</b><br>"
            "Khối này đang chờ dữ liệu thật từ: " + esc(nguon)
            + "<br>Khi ghế phụ trách đẩy snapshot về trạm, số sẽ hiện ở đây — trạm không vẽ số giả.</div>")


def sample_banner():
    return ("<div class=\"sample\">⚠️ ĐANG HIỂN THỊ DỮ LIỆU MẪU — chỉ để xem giao diện. "
            "Số thật sẽ thay vào khi các ghế đẩy snapshot về trạm.</div>")


def bars_html(d, suffix=""):
    if not d:
        return nodata_block("snapshot chưa có mục này")
    mx = max([v for v in d.values() if isinstance(v, (int, float))] or [0]) or 1
    rows = []
    for k in sorted(d, key=lambda k: -(d[k] if isinstance(d[k], (int, float)) else 0)):
        v = d[k]
        pct = int(100 * v / mx) if isinstance(v, (int, float)) else 0
        rows.append("<div class=\"bar-row\"><div class=\"lb\">" + esc(k)
                    + "</div><div class=\"bar\"><div style=\"width:%d%%\"></div></div>"
                    "<div class=\"vl\">%s%s</div></div>" % (pct, esc(v), esc(suffix)))
    return "".join(rows)


def render_jobs_page(cfg):
    jobs = job_load_all(100)
    counts = {"cho": 0, "dang_xu_ly": 0, "xong": 0, "loi": 0}
    for j in jobs:
        if j.get("status") in counts:
            counts[j["status"]] += 1
    up_min = int((time.time() - _started_at) // 60)
    last = jobs[0]["received_at"] if jobs else "—"
    health = ("<div class=\"card\"><h2>Sức khỏe trạm</h2><div class=\"grid\">"
              "<div class=\"stat\"><div class=\"n\">🟢 Đang sống</div><div class=\"l\">Trạm Relay V"
              + VERSION + "</div></div>"
              "<div class=\"stat\"><div class=\"n\">" + esc(up_min) + " phút</div>"
              "<div class=\"l\">Thời gian chạy liên tục</div></div>"
              "<div class=\"stat\"><div class=\"n\">" + esc(counts["dang_xu_ly"]) + "</div>"
              "<div class=\"l\">Gói đang xử lý (hàng đợi)</div></div>"
              "<div class=\"stat\"><div class=\"n\">" + esc(_jobs_done) + "</div>"
              "<div class=\"l\">Job xong trong phiên chạy này</div></div>"
              "<div class=\"stat\"><div class=\"n\" style=\"font-size:15px\">" + esc(last) + "</div>"
              "<div class=\"l\">Job gần nhất</div></div></div></div>")
    if not jobs:
        table = nodata_block("sổ job của trạm — chưa có gói nào qua trạm trong dữ liệu hiện tại")
    else:
        badge_cls = {"cho": "b-cho", "dang_xu_ly": "b-dang", "xong": "b-xong", "loi": "b-loi"}
        rows = []
        for j in jobs:
            st = j.get("status", "")
            err = ""
            if st == "loi" and j.get("errors"):
                err = "<div class=\"mut\" style=\"color:#b03a36\">" + esc(j["errors"][0]) + "</div>"
            rows.append(
                "<tr><td><a href=\"/receipt/" + esc(j["job_id"]) + "\">" + esc(j["job_id"])
                + "</a>" + err + "</td>"
                "<td>" + esc(j.get("agent", "")) + "</td>"
                "<td>" + esc(JOB_TYPE_LABEL.get(j.get("type", ""), j.get("type", ""))) + "</td>"
                "<td><span class=\"badge " + badge_cls.get(st, "b-dang") + "\">"
                + esc(JOB_STATUS_LABEL.get(st, st)) + "</span></td>"
                "<td>" + esc(j.get("done_files", 0)) + "/" + esc(j.get("total_files", 0)) + "</td>"
                "<td>" + esc(j.get("received_at", "")) + "</td>"
                "<td>" + esc(j.get("finished_at") or "—") + "</td></tr>")
        table = ("<div class=\"wrap\"><table><tr><th>Mã gói (bấm xem biên nhận)</th><th>Ghế gửi</th>"
                 "<th>Loại việc</th><th>Trạng thái</th><th>Tiến độ file</th><th>Nhận lúc</th>"
                 "<th>Xong lúc</th></tr>" + "".join(rows) + "</table></div>")
    body = (health + render_live_panel(cfg)
            + "<div class=\"card\"><h2>Việc đang làm — các gói qua trạm</h2>"
            "<p class=\"mut\">Tự làm mới mỗi " + esc(cfg.get("dashboard_refresh_seconds", 15))
            + " giây · Số đọc thẳng từ sổ job + biên nhận của trạm.</p>" + table + "</div>")
    return page_shell("Việc đang làm", "viec", body,
                      refresh=int(cfg.get("dashboard_refresh_seconds", 15)))


def render_company_page(cfg):
    data, la_mau = load_snapshot("company_snapshot.json")
    if data is None:
        body = ("<div class=\"card\"><h2>Toàn cảnh công ty</h2>"
                + nodata_block("company_snapshot.json — các ghế đẩy về trạm qua gói snapshot") + "</div>")
        return page_shell("Công ty", "cong-ty", body)
    parts = []
    if la_mau:
        parts.append(sample_banner())
    parts.append("<p class=\"mut\">Số liệu as_of: " + esc(data.get("as_of", "—"))
                 + " · Nguồn: snapshot các ghế đẩy về trạm</p>")
    ghe = data.get("ghe")
    if ghe:
        rows = "".join(
            "<tr><td><b>" + esc(g.get("ten", "")) + "</b></td><td>" + esc(g.get("trang_thai", ""))
            + "</td><td>" + esc(g.get("viec_dang_giu", "")) + "</td><td>"
            + esc(g.get("heartbeat", "—")) + "</td><td>" + esc(g.get("quota", "—")) + "</td></tr>"
            for g in ghe)
        parts.append("<div class=\"card\"><h2>Các ghế + trạng thái làm việc</h2>"
                     "<div class=\"wrap\"><table><tr><th>Ghế</th><th>Trạng thái</th>"
                     "<th>Việc đang giữ</th><th>Heartbeat gần nhất</th><th>Quota</th></tr>"
                     + rows + "</table></div></div>")
    else:
        parts.append("<div class=\"card\"><h2>Các ghế + trạng thái làm việc</h2>"
                     + nodata_block("heartbeat Hub trong snapshot") + "</div>")
    luong = (data.get("luong_task") or {}).get("theo_trang_thai")
    if luong is not None:
        steps = []
        keys = ["NEW", "CLAIMED", "DOING", "DELIVERED", "QC", "DONE"]
        for i, k in enumerate(keys):
            steps.append("<div class=\"step\"><div class=\"n\">" + esc(luong.get(k, 0))
                         + "</div><div class=\"l\">" + k + "</div></div>")
            if i < len(keys) - 1:
                steps.append("<div class=\"arr\">➜</div>")
        recent = (data.get("luong_task") or {}).get("gan_nhat") or []
        rec_html = ""
        if recent:
            rec_html = ("<div class=\"wrap\"><table><tr><th>Task</th><th>Chuyển</th><th>Ghế</th>"
                        "<th>Lúc</th></tr>" + "".join(
                            "<tr><td>" + esc(r.get("ma", "")) + "</td><td>"
                            + esc(r.get("tu", "")) + " ➜ " + esc(r.get("sang", "")) + "</td><td>"
                            + esc(r.get("ghe", "")) + "</td><td>" + esc(r.get("luc", ""))
                            + "</td></tr>" for r in recent) + "</table></div>")
        parts.append("<div class=\"card\"><h2>Luồng task đang lưu thông</h2><div class=\"flow\">"
                     + "".join(steps) + "</div>" + rec_html + "</div>")
    else:
        parts.append("<div class=\"card\"><h2>Luồng task đang lưu thông</h2>"
                     + nodata_block("TASK-LEDGER / Hub trong snapshot") + "</div>")
    pa = data.get("page_asset")
    if pa:
        rows = "".join(
            "<tr><td><b>" + esc(p.get("ten", "")) + "</b></td><td>" + esc(p.get("trang_thai", ""))
            + "</td><td>" + esc(p.get("asset", "—")) + "</td><td>" + esc(p.get("slot_hom_nay", "—"))
            + "</td></tr>" for p in (pa.get("pages") or []))
        parts.append("<div class=\"card\"><h2>Page + kho asset</h2>"
                     "<p class=\"mut\">Tổng asset: " + esc(pa.get("tong_asset", "—")) + "</p>"
                     "<div class=\"wrap\"><table><tr><th>Page / tuyến</th><th>Trạng thái</th>"
                     "<th>Số asset</th><th>Slot đăng hôm nay</th></tr>" + rows
                     + "</table></div></div>")
    else:
        parts.append("<div class=\"card\"><h2>Page + kho asset</h2>"
                     + nodata_block("sổ asset + Sổ link hires trong snapshot") + "</div>")
    sx = data.get("san_xuat")
    if sx:
        parts.append("<div class=\"card\"><h2>Sản xuất</h2><div class=\"grid\">"
                     "<div class=\"stat\"><div class=\"n\">" + esc(sx.get("order_dang_chay", "—"))
                     + "</div><div class=\"l\">Order đang chạy</div></div>"
                     "<div class=\"stat\"><div class=\"n\">" + esc(sx.get("xong_hom_nay", "—"))
                     + "</div><div class=\"l\">Sản phẩm xong hôm nay</div></div>"
                     "<div class=\"stat\"><div class=\"n\">" + esc(sx.get("cho_qc", "—"))
                     + "</div><div class=\"l\">Đang chờ QC</div></div>"
                     "<div class=\"stat\"><div class=\"n\">" + esc(sx.get("cho_verdict", "—"))
                     + "</div><div class=\"l\">Đang chờ verdict</div></div></div></div>")
    else:
        parts.append("<div class=\"card\"><h2>Sản xuất</h2>"
                     + nodata_block("Hub + OUTBOX trong snapshot") + "</div>")
    tt = data.get("tri_thuc_tom_tat")
    if tt:
        parts.append("<div class=\"card\"><h2>Tri thức (tóm tắt — chi tiết ở tab Thẻ tri thức)</h2>"
                     "<div class=\"grid\">"
                     "<div class=\"stat\"><div class=\"n\">" + esc(tt.get("tong_the", "—"))
                     + "</div><div class=\"l\">Tổng thẻ</div></div>"
                     "<div class=\"stat\"><div class=\"n\">" + esc(tt.get("canonical", "—"))
                     + "</div><div class=\"l\">Canonical</div></div>"
                     "<div class=\"stat\"><div class=\"n\">" + esc(tt.get("draft_ton", "—"))
                     + "</div><div class=\"l\">Draft tồn &gt;24h</div></div>"
                     "<div class=\"stat\"><div class=\"n\">" + esc(tt.get("thieu_truong", "—"))
                     + "</div><div class=\"l\">Thẻ thiếu trường/domain</div></div></div></div>")
    else:
        parts.append("<div class=\"card\"><h2>Tri thức (tóm tắt)</h2>"
                     + nodata_block("knowledge_snapshot.json") + "</div>")
    return page_shell("Công ty", "cong-ty", "".join(parts))


def render_knowledge_page(cfg):
    data, la_mau = load_snapshot("knowledge_snapshot.json")
    if data is None:
        body = ("<div class=\"card\"><h2>Kho thẻ tri thức</h2>"
                + nodata_block("knowledge_snapshot.json — Tổ Admin/Bạch Long đẩy về trạm") + "</div>")
        return page_shell("Thẻ tri thức", "tri-thuc", body)
    parts = []
    if la_mau:
        parts.append(sample_banner())
    parts.append("<p class=\"mut\">Số liệu as_of: " + esc(data.get("as_of", "—"))
                 + " · Nguồn: Hub (knowledge) + sổ phân loại Tổ Admin</p>")
    alerts = ""
    if data.get("the_thieu_truong"):
        alerts += ("<div class=\"alert\">🔴 <b>" + esc(data["the_thieu_truong"])
                   + " thẻ thiếu trường/domain</b> — cần bổ sung trước khi vào INDEX.</div>")
    if data.get("the_qua_han"):
        alerts += ("<div class=\"alert\">🟠 <b>" + esc(data["the_qua_han"])
                   + " thẻ quá hạn rà lại</b> (qua mốc han_ra_lai chưa rà).</div>")
    parts.append(alerts)
    tt = data.get("trang_thai") or {}
    parts.append("<div class=\"card\"><h2>Trạng thái thẻ</h2><div class=\"grid\">"
                 "<div class=\"stat\"><div class=\"n\">" + esc(tt.get("draft", "—"))
                 + "</div><div class=\"l\">Draft</div></div>"
                 "<div class=\"stat\"><div class=\"n\">" + esc(tt.get("cho_duyet_cheo", "—"))
                 + "</div><div class=\"l\">Chờ duyệt chéo</div></div>"
                 "<div class=\"stat\"><div class=\"n\">" + esc(tt.get("canonical", "—"))
                 + "</div><div class=\"l\">Canonical</div></div>"
                 "<div class=\"stat\"><div class=\"n\">" + esc(data.get("draft_ton_tren_24h", "—"))
                 + "</div><div class=\"l\">Draft tồn &gt;24h</div></div></div></div>")
    parts.append("<div class=\"card\"><h2>Số thẻ theo phân vùng / domain</h2>"
                 + bars_html(data.get("theo_domain") or {}) + "</div>")
    parts.append("<div class=\"card\"><h2>Số thẻ theo loại (kind)</h2>"
                 + bars_html(data.get("theo_kind") or {}) + "</div>")
    nhip = data.get("nhip_nap_theo_ngay") or []
    if nhip:
        d = {}
        for row in nhip:
            if isinstance(row, dict) and row.get("ngay"):
                d[row["ngay"]] = row.get("so_the", 0)
        parts.append("<div class=\"card\"><h2>Nhịp nạp thẻ theo ngày</h2>"
                     + bars_html(d, " thẻ") + "</div>")
    else:
        parts.append("<div class=\"card\"><h2>Nhịp nạp thẻ theo ngày</h2>"
                     + nodata_block("mốc ngày nạp thẻ trong snapshot") + "</div>")
    return page_shell("Thẻ tri thức", "tri-thuc", "".join(parts))


# ---------------- Panel TRỰC TIẾP + tab file tĩnh (V3.1.2) ----------------
# Founder lệnh 03:22, 08/12/2026: panel "Các AI đang trao đổi gì" bằng ngôn ngữ
# thường, trạm tự dựng từ hotline thật (không chờ snapshot) + 2 tab phục vụ file
# HTML đặt cạnh relay.py: /so-do (Sơ đồ rồng) · /mapping (Sơ đồ kỹ thuật).

AGENT_LABEL = {"muse": "Tiểu Đệ", "muse-2": "Xích Long", "bachlong-1": "Bạch Long",
               "updater": "Bộ tự cập nhật", "all": "tất cả các ghế"}
STATE_LABEL = {"SENT": "vừa gửi, đang chờ xác nhận",
               "ACKED": "đã xác nhận nhận được", "DOING": "đang làm",
               "DONE": "đã xong", "BLOCKED": "đang kẹt",
               "OVERDUE": "quá hạn, vẫn chưa xong"}
FILEREQ_STATE_LABEL = {"SENT": "đang chờ cấp",
                       "ACKED": "đã nhận yêu cầu, đang chờ cấp",
                       "DOING": "đang cấp file", "DONE": "đã cấp xong",
                       "BLOCKED": "đang kẹt", "OVERDUE": "quá hạn, chưa cấp xong"}


def _agent_label(a):
    return AGENT_LABEL.get(a or "", a or "?")


def _is_syntax_line(line):
    """Dòng cú pháp KEY:VALUE của chuẩn kênh (toàn chữ hoa trước dấu :) → ẩn."""
    if ":" not in line:
        return False
    key = line.split(":", 1)[0].strip()
    if not key or len(key) > 26:
        return False
    return all(c.isupper() or c.isdigit() or c in "_- " for c in key)


def _plain_summary(topic, body, maxlen=90):
    """Rút 1 câu nội dung dễ hiểu: bỏ các dòng cú pháp KEY:VALUE (riêng NOI-DUNG
    thì lấy phần giá trị), không có body thì rút từ topic."""
    text = ""
    for raw in (body or "").splitlines():
        line = raw.strip()
        if not line:
            continue
        if _is_syntax_line(line):
            key, _, val = line.partition(":")
            if key.strip() == "NOI-DUNG" and val.strip():
                line = val.strip()
            else:
                continue
        text = line
        break
    if not text:
        t = (topic or "").strip().strip("[]")
        for tok in ("FILE-REQ", "INFO-REQ", "TRA-LOI", "BAO-LOI"):
            t = t.replace(tok, " ")
        text = t.strip(" -—·")
    text = " ".join(text.split())
    if len(text) > maxlen:
        text = text[:maxlen].rstrip() + "…"
    return text


def _msg_loai(body):
    for raw in (body or "").splitlines():
        s = raw.strip()
        if s.upper().startswith("LOAI:"):
            return s.split(":", 1)[1].strip().upper()
    return ""


def _plain_action(m):
    """1 tin Relay → (câu ngôn ngữ thường, loại để chọn nhãn trạng thái)."""
    frm = _agent_label(m.get("from"))
    to = _agent_label(m.get("to"))
    topic = m.get("topic") or ""
    t_up = topic.upper()
    body = m.get("body") or ""
    loai = _msg_loai(body)
    summ = _plain_summary(topic, body)
    if m.get("from") == "updater":
        b_up = (topic + " " + body).upper()
        if "ROLLBACK" in b_up:
            return frm + " gặp lỗi khi cập nhật nên đã quay về bản cũ an toàn", "thuong"
        if "ONLINE" in b_up:
            return frm + " đã bật và đang chạy tại máy trạm", "thuong"
        if "DA AP" in b_up or "ĐÃ ÁP" in body:
            return frm + " đã tự cập nhật trạm xong", "thuong"
        return frm + " báo: " + summ, "thuong"
    if "FILE-REQ" in t_up or loai == "FILE-REQ":
        return "%s xin %s file: %s" % (frm, to, summ), "filereq"
    if "BAO-LOI" in t_up or loai == "BAO-LOI":
        return "%s báo lỗi — %s" % (frm, summ), "thuong"
    if "TEST" in t_up:
        if loai == "TRA-LOI":
            return "%s trả lời kiểm tra thử — %s" % (frm, summ), "thuong"
        return "%s kiểm tra thử — %s" % (frm, summ), "thuong"
    if loai == "TRA-LOI" or "TRA-LOI" in t_up:
        return "%s trả lời %s — %s" % (frm, to, summ), "thuong"
    if loai == "INFO-REQ":
        return "%s hỏi %s — %s" % (frm, to, summ), "thuong"
    if "HEARTBEAT" in t_up:
        return frm + " báo còn hoạt động", "thuong"
    if loai == "FILE" or t_up.startswith("[FILE") or t_up.startswith("FILE "):
        return "%s gửi file cho %s — %s" % (frm, to, summ), "thuong"
    if m.get("to") == "all":
        return "%s thông báo — %s" % (frm, summ), "thuong"
    return "%s nhắn %s — %s" % (frm, to, summ), "thuong"


def _rel_time(ts, now):
    d = max(0, now - int(ts))
    if d < 90:
        return "vừa xong"
    if d < 3600:
        return "%d phút trước" % max(1, d // 60)
    if d < 86400:
        return "%d giờ trước" % (d // 3600)
    return "%d ngày trước" % (d // 86400)


def plain_feed_rows(cfg, limit=20):
    """~20 tin Relay gần nhất → dòng ngôn ngữ thường (đọc từ hotline của trạm)."""
    board = hotline_board(cfg)
    msgs = board.get("messages", [])[-limit:][::-1]
    now = int(time.time())
    rows = []
    for m in msgs:
        text, kind = _plain_action(m)
        st = m.get("state", "SENT")
        status = (FILEREQ_STATE_LABEL if kind == "filereq"
                  else STATE_LABEL).get(st, st)
        ts = m.get("ts", now)
        rows.append({"hhmm": time.strftime("%H:%M", time.localtime(ts)),
                     "rel": _rel_time(ts, now), "text": text, "status": status})
    return rows


def render_live_panel(cfg):
    rows = plain_feed_rows(cfg)
    if rows:
        items = "".join(
            "<div class=\"live-row\"><span class=\"live-t\">" + esc(r["hhmm"])
            + " · " + esc(r["rel"]) + "</span> " + esc(r["text"])
            + " — <b>" + esc(r["status"]) + "</b></div>" for r in rows)
    else:
        items = ("<p class=\"mut\">Chưa có tin trao đổi nào trong dữ liệu "
                 "trạm hiện tại.</p>")
    return ("<div class=\"card\"><h2>🔴 TRỰC TIẾP — Các AI đang trao đổi gì</h2>"
            "<p class=\"mut\">Diễn biến mới nhất giữa các ghế, dịch sang ngôn ngữ "
            "thường — trạm đọc thẳng từ sổ tin của mình, trang tự làm mới.</p>"
            + items + "</div>")


def _live_panel_inject(cfg):
    """Bản panel tự chứa (inline style, tông tối) để chèn vào file Sơ đồ rồng."""
    rows = plain_feed_rows(cfg)
    if rows:
        items = "".join(
            "<div style=\"padding:5px 0;border-bottom:1px dashed "
            "rgba(160,190,255,.25);font-size:14.5px;line-height:1.5\">"
            "<span style=\"color:#9db8dd;font-size:12px;white-space:nowrap\">"
            + esc(r["hhmm"]) + " · " + esc(r["rel"]) + "</span> " + esc(r["text"])
            + " — <b style=\"color:#ffd98a\">" + esc(r["status"]) + "</b></div>"
            for r in rows)
    else:
        items = ("<p style=\"color:#9db8dd;font-size:13px\">Chưa có tin trao đổi "
                 "nào trong dữ liệu trạm hiện tại.</p>")
    return ("<section style=\"max-width:1100px;margin:14px auto;padding:14px 18px;"
            "background:rgba(10,16,30,.85);border:1px solid rgba(140,180,255,.35);"
            "border-radius:14px;color:#eaf2ff;"
            "font-family:system-ui,-apple-system,'Segoe UI',sans-serif\">"
            "<h2 style=\"margin:0 0 4px;font-size:17px\">🔴 TRỰC TIẾP — Các AI "
            "đang trao đổi gì</h2>"
            "<p style=\"margin:0 0 8px;color:#9db8dd;font-size:12.5px\">Diễn biến "
            "mới nhất giữa các ghế, bằng ngôn ngữ thường — trạm tự dựng từ sổ tin "
            "của mình, trang tự làm mới.</p>" + items + "</section>")


def render_static_tab(cfg, filename, active, title, live=False):
    """Phục vụ 1 file HTML đặt cạnh relay.py (/so-do · /mapping). Đọc file lúc
    chạy; thiếu file → trang báo nhẹ trong khung trạm, KHÔNG crash. Trang được
    chèn meta refresh theo dashboard_refresh_seconds; live=True thì chèn thêm
    panel TRỰC TIẾP ngay sau thẻ <body>."""
    refresh = int(cfg.get("dashboard_refresh_seconds", 15))
    p = os.path.join(BASE_DIR, filename)
    if not os.path.exists(p):
        body = ""
        if live:
            body += render_live_panel(cfg)
        body += ("<div class=\"card\"><h2>" + esc(title) + "</h2>"
                 + nodata_block("file " + filename + " đặt cạnh relay.py tại trạm")
                 + "</div>")
        return page_shell(title, active, body, refresh=refresh)
    try:
        with open(p, encoding="utf-8", errors="replace") as f:
            doc = f.read()
    except OSError:
        body = ("<div class=\"card\"><h2>" + esc(title) + "</h2>"
                + nodata_block("đọc file " + filename + " tại trạm") + "</div>")
        return page_shell(title, active, body, refresh=refresh)
    meta = "<meta http-equiv=\"refresh\" content=\"%d\">" % refresh
    if "</head>" in doc:
        doc = doc.replace("</head>", meta + "</head>", 1)
    elif "<head>" in doc:
        doc = doc.replace("<head>", "<head>" + meta, 1)
    else:
        doc = meta + doc
    if live:
        panel = _live_panel_inject(cfg)
        i = doc.lower().find("<body")
        if i >= 0:
            j = doc.find(">", i)
            if j >= 0:
                doc = doc[:j + 1] + panel + doc[j + 1:]
            else:
                doc = panel + doc
        else:
            doc = panel + doc
    return doc


# ---------------- HTTP server ----------------

def parse_multipart(body, content_type):
    """Parser multipart/form-data tối giản (binary-safe) cho 2 trường file + manifest.
    Tự viết để trạm chạy trên MỌI bản Python 3.8+ (cgi đã bị gỡ ở Python 3.13)."""
    boundary = None
    for part in content_type.split(";"):
        part = part.strip()
        if part.startswith("boundary="):
            boundary = part[len("boundary="):].strip().strip('"')
    if not boundary:
        raise ValueError("thiếu boundary trong Content-Type")
    fields = {}
    for chunk in body.split(("--" + boundary).encode()):
        if not chunk or chunk.startswith(b"--"):
            continue
        chunk = chunk.lstrip(b"\r\n")
        if chunk.endswith(b"\r\n"):
            chunk = chunk[:-2]  # \r\n ngay trước boundary là dải phân cách, không thuộc data
        head, sep, data = chunk.partition(b"\r\n\r\n")
        if not sep:
            continue
        name = None
        for token in head.decode("utf-8", "replace").split(";"):
            token = token.strip()
            if token.startswith('name="') and token.endswith('"'):
                name = token[len('name="'):-1]
        if name:
            fields[name] = data
    return fields


class RelayHandler(BaseHTTPRequestHandler):
    cfg = None  # gán ở main()

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _html(self, code, text, extra_headers=None):
        body = text.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _read_body_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b""
        return json.loads(raw.decode("utf-8")) if raw else {}

    def _agent_for_token(self, token):
        if not token:
            return None
        for name, tok in self.cfg.get("tokens", {}).items():
            if tok and secrets.compare_digest(tok, token):
                return name
        return None

    def _web_token(self, parsed):
        qs = urllib.parse.parse_qs(parsed.query)
        if qs.get("token"):
            return qs["token"][0]
        cookie = self.headers.get("Cookie", "")
        for part in cookie.split(";"):
            part = part.strip()
            if part.startswith("relay_token="):
                return part[len("relay_token="):]
        return self.headers.get("X-Relay-Token", "")

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path == "/health":
            self._json(200, {"status": "ok", "version": VERSION,
                             "jobs_done": _jobs_done, "time": now_str(),
                             "uptime_seconds": int(time.time() - _started_at)})
            return
        if path in ("/inbox", "/hotline", "/have", "/file"):
            qs = urllib.parse.parse_qs(parsed.query)
            agent = self._agent_for_token(self.headers.get("X-Relay-Token", "")
                                          or (qs.get("token") or [""])[0])
            if not agent:
                self._json(401, {"error": "token sai hoặc thiếu (header X-Relay-Token)"})
                return
            if path == "/file":
                # VÁ V3.1 — ĐƯỜNG TẢI FILE VỀ GHẾ (BUG-RL-08): ghế tra md5 → trạm
                # trả bytes (snapshot lưu tại trạm: đọc đĩa; file backup: trạm tải
                # từ Drive bằng credential của trạm rồi chuyển tiếp). Trước bản vá
                # trạm CHỈ có /receipt (metadata) — ghế Hub-first không tải được gói.
                md5 = (qs.get("md5") or [""])[0].strip().lower()
                if not md5:
                    self._json(400, {"error": "thiếu tham số md5"})
                    return
                info = station_have(md5)
                if not info.get("have"):
                    self._json(404, {"error": "trạm không có file md5 này", "md5": md5})
                    return
                try:
                    if info.get("snapshot"):
                        with open(os.path.join(SNAPSHOT_DIR, info["snapshot"]), "rb") as f:
                            data = f.read()
                        fname = info["snapshot"]
                    elif info.get("drive_id"):
                        data = drive_download(info["drive_id"])
                        fname = os.path.basename(info.get("path") or "file")
                    else:
                        self._json(404, {"error": "có biên nhận nhưng thiếu nguồn tải", "md5": md5})
                        return
                except Exception as e:
                    self._json(502, {"error": "tải từ Drive lỗi: %s" % e, "md5": md5})
                    return
                if md5_bytes(data) != md5:
                    self._json(502, {"error": "bytes tải về lệch md5", "md5": md5})
                    return
                self.send_response(200)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Length", str(len(data)))
                self.send_header("Content-Disposition",
                                 "attachment; filename=\"%s\"" % fname.replace('"', ""))
                self.send_header("X-Relay-Md5", md5)
                self.end_headers()
                self.wfile.write(data)
                return
            if path == "/have":
                md5 = (qs.get("md5") or [""])[0].strip().lower()
                if not md5:
                    self._json(400, {"error": "thiếu tham số md5"})
                    return
                self._json(200, station_have(md5))
                return
            if path == "/hotline":
                # VÁ V3.1: ?summary=1 (chỉ counts+agents) · ?limit=N&offset=M (phân trang)
                summary = (qs.get("summary") or ["0"])[0] in ("1", "true")
                try:
                    limit = int((qs.get("limit") or [None])[0]) if qs.get("limit") else None
                except ValueError:
                    limit = None
                try:
                    offset = max(0, int((qs.get("offset") or ["0"])[0]))
                except ValueError:
                    offset = 0
                self._json(200, hotline_board(self.cfg, summary=summary,
                                               limit=limit, offset=offset))
                return
            # /inbox — long-poll: có tin mới thì trả ngay, chưa có thì treo tối đa `wait` giây.
            target = (qs.get("agent") or [agent])[0]
            if target != agent:
                self._json(403, {"error": "chỉ đọc được hộp thư của chính ghế"})
                return
            try:
                since = int((qs.get("since") or ["0"])[0])
            except ValueError:
                since = 0
            try:
                wait = max(0, min(25, int((qs.get("wait") or ["0"])[0])))
            except ValueError:
                wait = 0
            deadline = time.time() + wait
            while True:
                msgs = msg_inbox(agent, since)
                if msgs or time.time() >= deadline:
                    break
                with _msg_cond:
                    _msg_cond.wait(timeout=min(5.0, max(0.1, deadline - time.time())))
            self._json(200, {"agent": agent, "messages": msgs,
                             "last_seq": msgs[-1]["seq"] if msgs else since,
                             "time": now_str()})
            return
        if path.startswith("/receipt/"):
            job_id = path.split("/", 2)[2].split("?")[0]
            p = os.path.join(DATA_DIR, "receipts", job_id + ".json")
            if os.path.exists(p):
                with open(p, encoding="utf-8") as f:
                    self._json(200, json.load(f))
            else:
                self._json(404, {"error": "không có receipt " + job_id})
            return
        if path in ("/", "/cong-ty", "/tri-thuc", "/so-do", "/mapping", "/dang-nhap"):
            if path == "/dang-nhap":
                self._html(200, login_page())
                return
            if not self._agent_for_token(self._web_token(parsed)):
                self._html(200, login_page())
                return
            if path == "/":
                self._html(200, render_jobs_page(self.cfg))
            elif path == "/cong-ty":
                self._html(200, render_company_page(self.cfg))
            elif path == "/tri-thuc":
                self._html(200, render_knowledge_page(self.cfg))
            elif path == "/so-do":
                self._html(200, render_static_tab(
                    self.cfg, "SO-DO-VAN-HANH-RONG-V1.html", "so-do",
                    "🌀 Sơ đồ rồng", live=True))
            else:
                self._html(200, render_static_tab(
                    self.cfg, "SO-DO-KY-THUAT-HE-THONG-V2.html", "mapping",
                    "🗺 Sơ đồ kỹ thuật"))
            return
        self._json(404, {"error": "đường không có: " + path})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/dang-nhap":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                form = urllib.parse.parse_qs(self.rfile.read(length).decode("utf-8", "replace"))
            except Exception:
                form = {}
            token = (form.get("token") or [""])[0].strip()
            if self._agent_for_token(token):
                self._html(303, "", {"Location": "/",
                                     "Set-Cookie": "relay_token=" + token + "; Path=/; HttpOnly"})
            else:
                self._html(200, login_page("Token không đúng — kiểm tra lại token ghế."))
            return
        if parsed.path in ("/msg", "/ack", "/heartbeat"):
            agent = self._agent_for_token(self.headers.get("X-Relay-Token", ""))
            if not agent:
                self._json(401, {"error": "token sai hoặc thiếu (header X-Relay-Token)"})
                return
            try:
                payload = self._read_body_json()
            except Exception as e:
                self._json(400, {"error": "body không phải JSON hợp lệ: %s" % e})
                return
            if parsed.path == "/heartbeat":
                touch_agent(agent)
                self._json(200, {"ok": True, "agent": agent, "time": now_str()})
                return
            if parsed.path == "/msg":
                frm = payload.get("from") or agent
                if frm != agent:
                    self._json(403, {"error": "from phải là chính ghế gửi (theo token)"})
                    return
                to = str(payload.get("to") or "").strip()
                if not to:
                    self._json(400, {"error": "thiếu trường to (agent nhận hoặc 'all')"})
                    return
                if to != "all" and to not in self.cfg.get("tokens", {}):
                    self._json(400, {"error": "ghế nhận không có trong config: " + to})
                    return
                try:
                    dl = int(payload.get("deadline_min", DEFAULT_DEADLINE_MIN))
                except (TypeError, ValueError):
                    dl = DEFAULT_DEADLINE_MIN
                msg = msg_store(agent, to, payload.get("topic"), payload.get("body"),
                                max(0, dl))
                touch_agent(agent)
                log("[msg] %s -> %s: %s" % (agent, to, payload.get("topic") or ""))
                self._json(200, {"ok": True, "msg_id": msg["msg_id"], "seq": msg["seq"],
                                 "deadline_ts": msg["deadline_ts"]})
                return
            # /ack
            state = str(payload.get("state") or "").strip().lower()
            if state not in ACK_STATES:
                self._json(400, {"error": "state phải thuộc: " + " | ".join(ACK_STATES)})
                return
            msg_id = str(payload.get("msg_id") or "").strip()
            if not msg_id:
                self._json(400, {"error": "thiếu msg_id"})
                return
            if msg_id not in {m["msg_id"] for m in msg_all()}:
                self._json(404, {"error": "không có tin " + msg_id})
                return
            ack_save(msg_id, agent, state, payload.get("note"))
            touch_agent(agent)
            self._json(200, {"ok": True, "msg_id": msg_id, "agent": agent, "state": state})
            return
        if parsed.path != "/ingest":
            self._json(404, {"error": "đường POST không có: " + parsed.path})
            return
        agent = self._agent_for_token(self.headers.get("X-Relay-Token", ""))
        if not agent:
            self._json(401, {"error": "token sai hoặc thiếu (header X-Relay-Token)"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            fields = parse_multipart(self.rfile.read(length),
                                     self.headers.get("Content-Type", ""))
        except Exception as e:
            self._json(400, {"error": "đọc multipart lỗi: %s" % e})
            return
        if "file" not in fields or "manifest" not in fields:
            self._json(400, {"error": "thiếu trường file (zip) hoặc manifest (json)"})
            return
        try:
            zip_bytes = fields["file"]
            manifest = json.loads(fields["manifest"].decode("utf-8"))
        except Exception as e:
            self._json(400, {"error": "manifest không phải JSON hợp lệ: %s" % e})
            return
        # VÁ V3.1 — CỔNG QC PHÍA TRẠM (BUG-QC-RELAY-01): gói san-pham thiếu qc
        # đạt chuẩn → 422 + reasons, KHÔNG tạo job, KHÔNG mirror.
        job_type = str(manifest.get("type") or "backup")
        if job_type == "san-pham":
            reasons = qc_gate_reasons(manifest)
            if reasons:
                self._json(422, {"error": "QC-GATE-FAIL", "reasons": reasons,
                                 "agent": agent})
                return
        # VÁ V3.1 — DEDUPE (BUG-RL-01): manifest mang dedupe_key đã xử lý rồi →
        # trả lại biên nhận gốc, không xử lý trùng, không tạo job mới.
        dedupe_key = manifest.get("dedupe_key")
        if dedupe_key:
            old = dedupe_receipt(dedupe_key)
            if old:
                log("[dedupe] %s -> job %s (trả biên nhận cũ)" % (agent, old.get("job_id")))
                self._json(200, old)
                return
        job_id = time.strftime("%Y%m%d-%H%M%S", time.localtime()) + "-" + secrets.token_hex(4)
        job = job_new(job_id, agent, job_type, len(manifest.get("files", [])))
        # VÁ V3.1 — INGEST BẤT ĐỒNG BỘ (BUG-RL-01): client xin async (header
        # X-Relay-Async: 1 hoặc manifest.async) → trạm nhận gói, trả 202 + job_id
        # NGAY, mirror Drive chạy nền; client poll GET /receipt/<job_id>.
        # Phản hồi không còn bị giữ suốt thời gian mirror → hết mất phản hồi.
        want_async = self.headers.get("X-Relay-Async") == "1" or bool(manifest.get("async"))
        if want_async:
            def _run_async():
                try:
                    rec = process_ingest(self.cfg, agent, zip_bytes, manifest, job)
                    dedupe_record(dedupe_key, job_id)
                    job_finish(job, "xong")
                except Exception as e2:
                    log("ingest async lỗi (%s): %s" % (agent, e2))
                    job_finish(job, "loi", [str(e2)])
                    os.makedirs(os.path.join(DATA_DIR, "receipts"), exist_ok=True)
                    with open(os.path.join(DATA_DIR, "receipts", job_id + ".json"),
                              "w", encoding="utf-8") as f:
                        json.dump({"job_id": job_id, "agent": agent, "status": "error",
                                   "files": [], "skipped": [], "errors": [str(e2)]},
                                  f, indent=2, ensure_ascii=False)
            threading.Thread(target=_run_async, daemon=True).start()
            self._json(202, {"job_id": job_id, "agent": agent, "status": "dang_xu_ly",
                             "async": True})
            return
        try:
            receipt = process_ingest(self.cfg, agent, zip_bytes, manifest, job)
            dedupe_record(dedupe_key, job_id)
            job_finish(job, "xong")
            self._json(200, receipt)
        except Exception as e:
            log("ingest lỗi (%s): %s" % (agent, e))
            job_finish(job, "loi", [str(e)])
            self._json(500, {"error": str(e), "agent": agent, "job_id": job_id})

    def log_message(self, *args):
        pass


# ---------------- Lệnh phụ: --auth / --gen-tokens / --selftest ----------------

def cmd_gen_tokens():
    print("Chép 3 dòng này vào config.json (mục tokens), rồi gửi MỖI token cho đúng ghế qua kênh riêng:")
    for name in ("muse", "muse-2", "bachlong-1"):
        print('  "%s": "%s",' % (name, secrets.token_urlsafe(32)))


def do_auth():
    """Chạy flow OAuth (cần client_secrets.json). Trả True nếu lấy được token."""
    if not os.path.exists(SECRETS_PATH):
        return False
    with open(SECRETS_PATH, encoding="utf-8") as f:
        sec = json.load(f)["installed"]
    params = {"client_id": sec["client_id"], "redirect_uri": "urn:ietf:wg:oauth:2.0:oob",
              "response_type": "code", "scope": " ".join(SCOPES), "access_type": "offline",
              "prompt": "consent"}
    url = AUTH_URL + "?" + urllib.parse.urlencode(params)
    print("\n1) Mở link này bằng tài khoản Google đang cầm Drive chung của nhà:\n   " + url)
    try:
        import webbrowser
        webbrowser.open(url)
        print("   (đã thử mở sẵn trong trình duyệt)")
    except Exception:
        pass
    code = input("\n2) Dán mã code Google trả về rồi Enter: ").strip()
    if not code:
        return False
    payload = urllib.parse.urlencode({
        "code": code, "client_id": sec["client_id"], "client_secret": sec["client_secret"],
        "redirect_uri": "urn:ietf:wg:oauth:2.0:oob", "grant_type": "authorization_code"}).encode()
    req = urllib.request.Request(TOKEN_URL, data=payload,
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=60) as r:
        tok = json.loads(r.read().decode("utf-8"))
    with open(TOKEN_PATH, "w", encoding="utf-8") as f:
        json.dump(tok, f, indent=2)
    print("Đã lưu token.json (có refresh_token — trạm tự refresh, không cần làm lại).")
    return True


def cmd_auth():
    if not os.path.exists(SECRETS_PATH):
        print("Thiếu client_secrets.json — tạo ở Google Cloud Console: "
              "Project → APIs & Services → Credentials → Create OAuth client ID (Desktop app) "
              "→ tải JSON về, đặt tên client_secrets.json cạnh relay.py rồi chạy lại.")
        return 1
    return 0 if do_auth() else 1


GUIDE_SECRETS = """
=== TRẠM CHƯA KẾT NỐI GOOGLE DRIVE — làm 1 lần, khoảng 5 phút ===
1. Trang Google Cloud Console vừa mở (hoặc vào: https://console.cloud.google.com/apis/credentials)
2. Tạo Project mới (tên tùy ý, vd: aicorp-relay) → mục APIs & Services → Library → bật "Google Drive API".
3. Credentials → Create Credentials → OAuth client ID → chọn loại "Desktop app" → Create.
4. Bấm nút tải xuống (Download JSON) → đổi tên file thành  client_secrets.json
   → để file đó CÙNG THƯ MỤC với relay.py (chỗ đang mở cửa sổ này).
"""


def ensure_config_with_tokens():
    """Tạo config.json kèm token mới cho các ghế nếu chưa có. Trả config dict.
    Config đã có mà lỗi cú pháp → tự khôi phục từ config.json.bak; không khôi phục
    được → báo lỗi tiếng Việt + thoát mã CONFIG_ERROR_EXIT (78), KHÔNG traceback thô
    (BUG-RL-11). Config hợp lệ mà thiếu token ghế 'updater' → tự cấp qua _finalize_config."""
    if os.path.exists(CONFIG_PATH):
        return _finalize_config(_read_existing_config())
    cfg = dict(DEFAULT_CONFIG)
    cfg["tokens"] = {name: secrets.token_urlsafe(32)
                     for name in ("muse", "muse-2", "bachlong-1", "updater")}
    _atomic_write_json(CONFIG_PATH, cfg)
    print("\n=== ĐÃ TẠO config.json — TOKEN CỦA TỪNG GHẾ (gửi mỗi token cho đúng ghế) ===")
    for name, tok in cfg["tokens"].items():
        print("  %-12s %s" % (name, tok))
    print("===========================================================================\n")
    _backup_config_now(cfg)
    return cfg


def cmd_init():
    """Cài đặt lần đầu: config + token ghế + kết nối Drive. Không khởi động server."""
    ensure_config_with_tokens()
    if not os.path.exists(SECRETS_PATH):
        print(GUIDE_SECRETS)
        return 1
    if not os.path.exists(TOKEN_PATH):
        return 0 if do_auth() else 1
    print("Đã có đủ: config.json + client_secrets.json + token.json — chạy START-RELAY.bat là trạm lên.")
    return 0


def cmd_run():
    """Bật-là-chạy: thiếu bước cài nào thì hướng dẫn + chờ ngay tại chỗ, đủ thì khởi động server."""
    cfg = ensure_config_with_tokens()
    if not os.path.exists(SECRETS_PATH):
        print(GUIDE_SECRETS)
        try:
            import webbrowser
            webbrowser.open("https://console.cloud.google.com/apis/credentials")
        except Exception:
            pass
        input("Để file client_secrets.json vào thư mục này xong, nhấn Enter để tiếp tục... ")
        if not os.path.exists(SECRETS_PATH):
            print("Vẫn chưa thấy client_secrets.json — đóng cửa sổ này, làm xong bước trên rồi mở lại START-RELAY.bat.")
            return 1
    if not os.path.exists(TOKEN_PATH):
        if not do_auth():
            print("Chưa lấy được token Drive — chạy lại START-RELAY.bat để thử lại.")
            return 1
    return serve(cfg)


def cmd_selftest():
    cfg = load_config()
    if cfg is None:
        return 1
    print("config: OK (port %s, %d token ghế)" % (cfg["port"], len(cfg.get("tokens", {}))))
    print("giao diện web: / (Việc) · /cong-ty (Công ty) · /tri-thuc (Tri thức) — đăng nhập bằng token ghế")
    print("liên lạc V3: POST /msg · GET /inbox (long-poll) · POST /ack · GET /hotline · "
          "POST /heartbeat · GET /have — %d tin trong hộp thư trạm" % len(msg_all()))
    for name in SNAPSHOT_WHITELIST:
        data, la_mau = load_snapshot(name)
        if data is None:
            print("snapshot %s: chưa có (dashboard hiện CHƯA NỐI DỮ LIỆU)" % name)
        else:
            print("snapshot %s: có%s (as_of %s)" % (name, " — bản MẪU" if la_mau else "",
                                                   data.get("as_of", "?")))
    try:
        info = DriveClient().about()
        print("Drive: OK — tài khoản:", info.get("user", {}).get("emailAddress", "?"))
    except Exception as e:
        print("Drive: LỖI —", e)
        return 1
    return 0


def serve(cfg):
    os.makedirs(DATA_DIR, exist_ok=True)
    os.makedirs(JOBS_DIR, exist_ok=True)
    os.makedirs(SNAPSHOT_DIR, exist_ok=True)
    os.makedirs(MSG_DIR, exist_ok=True)
    RelayHandler.cfg = cfg
    server = ThreadingHTTPServer((cfg["host"], cfg["port"]), RelayHandler)
    log("Trạm Relay V%s chạy ở %s:%s — /health · POST /ingest · liên lạc: /msg /inbox /ack "
        "/hotline /heartbeat /have · web: / /cong-ty /tri-thuc /so-do /mapping"
        % (VERSION, cfg["host"], cfg["port"]))
    log("Folder đích: BACKUP-GHE-MUSE (%s)" % cfg["backup_parent_id"])
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log("Dừng trạm.")
    return 0


def main():
    if "--gen-tokens" in sys.argv:
        return cmd_gen_tokens()
    if "--auth" in sys.argv:
        return cmd_auth()
    if "--init" in sys.argv:
        return cmd_init()
    if "--run" in sys.argv:
        return cmd_run()
    cfg = load_config()
    if cfg is None:
        return 1
    if "--selftest" in sys.argv:
        return cmd_selftest()
    return serve(cfg)


if __name__ == "__main__":
    sys.exit(main())
