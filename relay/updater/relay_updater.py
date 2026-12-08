#!/usr/bin/env python3
"""
RELAY UPDATER — tiến trình cập nhật TỰ ĐỘNG cho Trạm Relay, chạy tại NUC cạnh trạm.
(Founder duyệt hướng 02:18, 08/12/2026: sau 1 lần cài tay duy nhất, mọi lần cập
nhật trạm về sau đi từ xa 100% — hết cảnh Founder thay file tay ở NUC.)

CÁCH CHẠY: nằm CÙNG thư mục với relay.py + config.json của trạm.
    py -3 relay_updater.py            (hoặc START-UPDATER.bat)
Tự khởi động cùng Windows: chạy TU-KHOI-DONG-UPDATER.bat 1 lần (cùng pattern trạm).

VÒNG LẶP (mặc định 30 giây/lượt):
  1. Có file cờ UPDATER-OFF trong thư mục trạm → updater ngủ yên (chỉ ghi log 1 lần).
  2. Quét sổ job của trạm (relay-data/jobs/): job type "tram-update" đã "xong"
     mà updater chưa xử lý → ứng viên cập nhật.
  3. Trạm đang xử lý dở gói khác (job "dang_xu_ly") hoặc /health không trả lời
     → HOÃN, lượt sau xét lại. Không bao giờ giật trạm giữa chừng.
  4. Tải gói cập nhật qua chính trạm (GET /file?md5=, token ghế "updater"),
     kiểm md5 gói → giải nén vào updater-staging/<job_id>/.
  5. Kiểm update-manifest.json: md5 + size TỪNG file · chữ ký HMAC-SHA256
     (khóa = token của ghế phát hành trong config.json — cùng cơ chế token theo
     ghế của trạm, KHÔNG có khóa riêng, KHÔNG in token ra log/báo cáo) ·
     version đích phải MỚI HƠN version trạm đang chạy · đường file chỉ là tên
     file trơn (chặn path traversal) · cấm đè file nhạy cảm
     (config.json / token.json / client_secrets.json / file trạng thái updater).
     → Sai bất kỳ điểm nào: TỪ CHỐI, ghi sổ + báo về ghế chính qua Relay, trạm
       không bị đụng vào.
  6. Sao lưu bản đang chạy vào updater-backups/<version>_<giờ>/ (giữ 3 bản gần
     nhất — luôn giữ tối thiểu bản N-1) → thay file → khởi động lại trạm →
     chờ /health lật ĐÚNG version đích (mặc định tối đa 120 giây).
     - PASS: ghi sổ + gửi tin Relay [UPDATER] DA AP cho ghế muse.
     - FAIL (trạm không lên / version sai / quá giờ): TỰ ROLLBACK — dừng trạm,
       chép lại bản sao lưu, khởi động lại, chờ /health về version cũ; ghi sổ +
       gửi tin Relay [UPDATER] LOI kèm kết quả rollback. Gói lỗi bị đánh dấu
       failed — updater KHÔNG tự thử lại gói đó (chờ bản phát hành mới).

AN TOÀN:
  - Chỉ nhận gói qua kênh Relay của nhà + chữ ký HMAC + md5. TUYỆT ĐỐI không
    tự tải "bản mới nhất" từ internet.
  - Mọi sự kiện ghi updater.log tại NUC + tin Relay về ghế chính (tin gửi
    không được thì xếp hàng trong updater-state.json, gửi bù khi trạm sống lại).
  - Công tắc tắt: tạo file UPDATER-OFF cạnh relay.py → updater dừng áp mọi gói.

Chỉ dùng thư viện chuẩn Python — cùng chuẩn với relay.py.
Biến môi trường (chỉ để test trên bản sao): RELAY_UPDATER_POLL (giây/lượt),
RELAY_UPDATER_HEALTH_TIMEOUT (giây chờ /health).
"""
import hashlib
import hmac
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
import zipfile

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_PATH = os.path.join(BASE_DIR, "config.json")
DATA_DIR = os.path.join(BASE_DIR, "relay-data")
JOBS_DIR = os.path.join(DATA_DIR, "jobs")
RECEIPTS_DIR = os.path.join(DATA_DIR, "receipts")
STATE_PATH = os.path.join(BASE_DIR, "updater-state.json")
LOG_PATH = os.path.join(BASE_DIR, "updater.log")
BACKUP_DIR = os.path.join(BASE_DIR, "updater-backups")
STAGING_DIR = os.path.join(BASE_DIR, "updater-staging")
OFF_FILE = os.path.join(BASE_DIR, "UPDATER-OFF")
CONSOLE_LOG = os.path.join(BASE_DIR, "relay-console.log")

UPDATE_TYPE = "tram-update"
UPDATER_AGENT = "updater"
REPORT_TO = "muse"
POLL_SEC = int(os.environ.get("RELAY_UPDATER_POLL", "30"))
HEALTH_TIMEOUT = int(os.environ.get("RELAY_UPDATER_HEALTH_TIMEOUT", "120"))
KEEP_BACKUPS = 3
DENY_FILES = {"config.json", "token.json", "client_secrets.json",
              "updater-state.json", "updater.log", "relay_updater.py"}
SIGN_FIELDS = ("version", "files", "released_by", "created_at")


# ---------------- tiện ích ----------------

def now_str():
    return time.strftime("%Y-%m-%d %H:%M:%S", time.localtime())


def ulog(msg):
    line = "[%s] %s" % (now_str(), msg)
    print(line, flush=True)
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def md5_bytes(data):
    return hashlib.md5(data).hexdigest()


def read_json(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def write_json_atomic(path, obj):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)
    os.replace(tmp, path)


def load_state():
    st = read_json(STATE_PATH, {})
    for k in ("applied", "rejected", "failed"):
        st.setdefault(k, {})
    st.setdefault("pending_reports", [])
    return st


def load_config():
    cfg = read_json(CONFIG_PATH, None)
    if cfg is None:
        ulog("LOI: không đọc được config.json của trạm — updater chờ lượt sau")
    return cfg


def version_tuple(v):
    m = re.match(r"\s*(\d+)\.(\d+)\.(\d+)", str(v or ""))
    if not m:
        return None
    return tuple(int(x) for x in m.groups())


def version_in_file():
    """Đọc VERSION ngay trong relay.py (dự phòng khi trạm đang tắt)."""
    try:
        with open(os.path.join(BASE_DIR, "relay.py"), encoding="utf-8") as f:
            for line in f:
                m = re.match(r'\s*VERSION\s*=\s*"([^"]+)"', line)
                if m:
                    return m.group(1)
    except OSError:
        pass
    return None


# ---------------- HTTP tới trạm (localhost) ----------------

def http_json(cfg, method, path, token=None, payload=None, timeout=30):
    url = "http://127.0.0.1:%d%s" % (cfg.get("port", 8765), path)
    headers = {}
    data = None
    if token:
        headers["X-Relay-Token"] = token
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))


def health(cfg):
    try:
        return http_json(cfg, "GET", "/health", timeout=10)
    except Exception:
        return None


def current_version(cfg):
    h = health(cfg)
    if h and h.get("version"):
        return h["version"]
    return version_in_file()


def report(cfg, state, topic, body):
    """Gửi tin Relay về ghế chính bằng token ghế 'updater'. Gửi không được thì
    xếp hàng trong state (gửi bù ở lượt sau, khi trạm sống lại)."""
    token = (cfg.get("tokens") or {}).get(UPDATER_AGENT)
    if not token:
        ulog("không gửi được tin '%s': config.json chưa có token ghế '%s'"
             % (topic, UPDATER_AGENT))
        state["pending_reports"].append({"topic": topic, "body": body, "at": now_str()})
        return False
    try:
        http_json(cfg, "POST", "/msg", token=token,
                  payload={"to": REPORT_TO, "topic": topic, "body": body,
                           "deadline_min": 0})
        ulog("đã báo Relay: %s" % topic)
        return True
    except Exception as e:
        ulog("gửi tin '%s' lỗi (%s) — xếp hàng gửi bù" % (topic, e))
        state["pending_reports"].append({"topic": topic, "body": body, "at": now_str()})
        return False


def flush_reports(cfg, state):
    if not state["pending_reports"]:
        return
    token = (cfg.get("tokens") or {}).get(UPDATER_AGENT)
    if not token:
        return
    remain = []
    for item in state["pending_reports"]:
        try:
            http_json(cfg, "POST", "/msg", token=token,
                      payload={"to": REPORT_TO, "topic": item["topic"],
                               "body": item["body"], "deadline_min": 0})
            ulog("đã gửi bù tin: %s" % item["topic"])
        except Exception:
            remain.append(item)
    state["pending_reports"] = remain


def heartbeat(cfg):
    token = (cfg.get("tokens") or {}).get(UPDATER_AGENT)
    if not token:
        return
    try:
        http_json(cfg, "POST", "/heartbeat", token=token, payload={}, timeout=10)
    except Exception:
        pass


# ---------------- chữ ký gói cập nhật ----------------

def normalize_files(files):
    out = []
    for f in files or []:
        out.append({"path": f.get("path"), "md5": f.get("md5"),
                    "bytes": f.get("bytes")})
    return sorted(out, key=lambda x: x.get("path") or "")


def manifest_signature(manifest, key_token):
    """HMAC-SHA256 trên phần lõi của update-manifest (không gồm chính chữ ký).
    Khóa = token của ghế phát hành (released_by) trong config.json của trạm —
    cùng cơ chế token theo ghế, không thêm bí mật mới."""
    payload = {k: (normalize_files(manifest.get("files"))
                   if k == "files" else manifest.get(k)) for k in SIGN_FIELDS}
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"),
                           ensure_ascii=False).encode("utf-8")
    return hmac.new(key_token.encode("utf-8"), canonical, hashlib.sha256).hexdigest()


# ---------------- vòng đời trạm: dừng / khởi động / chờ health ----------------

def _pids_by_port_windows(port):
    pids = set()
    try:
        out = subprocess.run(["netstat", "-ano", "-p", "TCP"],
                             capture_output=True, text=True, timeout=20).stdout
    except Exception:
        return pids
    for line in out.splitlines():
        parts = line.split()
        if len(parts) >= 5 and parts[3].upper() == "LISTENING" \
                and parts[1].endswith(":%d" % port):
            try:
                pids.add(int(parts[4]))
            except ValueError:
                pass
    return pids


def _pids_by_port_posix(port):
    inodes = set()
    for proc_file in ("/proc/net/tcp", "/proc/net/tcp6"):
        try:
            with open(proc_file) as f:
                lines = f.read().splitlines()[1:]
        except OSError:
            continue
        for line in lines:
            parts = line.split()
            if len(parts) > 9 and parts[3] == "0A":  # LISTEN
                try:
                    if int(parts[1].rsplit(":", 1)[1], 16) == port:
                        inodes.add(parts[9])
                except (ValueError, IndexError):
                    pass
    pids = set()
    if not inodes:
        return pids
    for pid in os.listdir("/proc"):
        if not pid.isdigit():
            continue
        fd_dir = os.path.join("/proc", pid, "fd")
        try:
            fds = os.listdir(fd_dir)
        except OSError:
            continue
        for fd in fds:
            try:
                link = os.readlink(os.path.join(fd_dir, fd))
            except OSError:
                continue
            if link.startswith("socket:[") and link[8:-1] in inodes:
                pids.add(int(pid))
                break
    return pids


def station_pids(port):
    if os.name == "nt":
        return _pids_by_port_windows(port)
    return _pids_by_port_posix(port)


def stop_station(cfg):
    port = cfg.get("port", 8765)
    pids = station_pids(port)
    if not pids:
        ulog("dừng trạm: không thấy tiến trình nào giữ cổng %d" % port)
        return True
    ulog("dừng trạm: tắt tiến trình %s (cổng %d)" % (sorted(pids), port))
    for pid in pids:
        try:
            if os.name == "nt":
                subprocess.run(["taskkill", "/F", "/PID", str(pid)],
                               capture_output=True, timeout=20)
            else:
                os.kill(pid, 15)  # SIGTERM
        except Exception as e:
            ulog("tắt pid %d lỗi: %s" % (pid, e))
    deadline = time.time() + 20
    while time.time() < deadline:
        if not station_pids(port):
            return True
        time.sleep(0.5)
    for pid in station_pids(port):  # ép tắt
        try:
            if os.name == "nt":
                subprocess.run(["taskkill", "/F", "/PID", str(pid)],
                               capture_output=True, timeout=20)
            else:
                os.kill(pid, 9)  # SIGKILL
        except Exception:
            pass
    time.sleep(1)
    return not station_pids(port)


def start_station():
    if os.name == "nt":
        flags = 0x00000008 | 0x00000200  # DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
        with open(CONSOLE_LOG, "ab") as out:
            subprocess.Popen(["cmd", "/c", "START-RELAY.bat"], cwd=BASE_DIR,
                             stdin=subprocess.DEVNULL, stdout=out, stderr=out,
                             creationflags=flags)
    else:
        with open(CONSOLE_LOG, "ab") as out:
            subprocess.Popen([sys.executable, "relay.py", "--run"], cwd=BASE_DIR,
                             stdin=subprocess.DEVNULL, stdout=out, stderr=out,
                             start_new_session=True)
    ulog("đã khởi động lại trạm")


def wait_health_version(cfg, want_version, timeout):
    deadline = time.time() + timeout
    last = None
    while time.time() < deadline:
        h = health(cfg)
        if h and h.get("status") == "ok":
            last = h.get("version")
            if want_version is None or last == want_version:
                return h
        time.sleep(1.5)
    ulog("chờ /health quá %ds (version thấy lần cuối: %s, cần: %s)"
         % (timeout, last, want_version))
    return None


# ---------------- xử lý 1 gói cập nhật ----------------

class Reject(Exception):
    pass


class Defer(Exception):
    """Hoãn (không từ chối): điều kiện tạm thời chưa cho tải gói — vd trạm còn
    ở bản cũ chưa có route /file, token updater chưa được trạm nạp (401 sau khi
    sửa config mà trạm chưa khởi động lại), trạm chập chờn. Gói giữ nguyên
    trạng thái chờ, lượt quét sau xét lại — cấm đánh dấu rejected oan."""


def station_busy():
    """Trạm đang xử lý dở gói nào không? (job 'dang_xu_ly' trong sổ job).
    Đọc không được sổ job = coi như bận (an toàn trước)."""
    if not os.path.isdir(JOBS_DIR):
        return False
    for name in os.listdir(JOBS_DIR):
        if not name.endswith(".json"):
            continue
        job = read_json(os.path.join(JOBS_DIR, name), None)
        if job is None:
            return True
        if job.get("status") == "dang_xu_ly":
            return True
    return False


def find_candidates(state):
    out = []
    if not os.path.isdir(JOBS_DIR):
        return out
    for name in sorted(os.listdir(JOBS_DIR)):
        if not name.endswith(".json"):
            continue
        job = read_json(os.path.join(JOBS_DIR, name), None)
        if not job or job.get("type") != UPDATE_TYPE or job.get("status") != "xong":
            continue
        jid = job.get("job_id")
        if jid in state["applied"] or jid in state["rejected"] or jid in state["failed"]:
            continue
        out.append(job)
    return out


def fetch_package(cfg, job):
    """Tải bytes gói cập nhật qua GET /file của chính trạm. Trả (zip_bytes, entry)."""
    jid = job["job_id"]
    receipt = read_json(os.path.join(RECEIPTS_DIR, jid + ".json"), None)
    if not receipt:
        raise Reject("không có biên nhận (receipt) cho job %s" % jid)
    entries = [f for f in receipt.get("files", [])
               if str(f.get("path", "")).lower().endswith(".zip")]
    if not entries:
        raise Reject("biên nhận job %s không có file gói .zip nào" % jid)
    entry = entries[0]
    token = (cfg.get("tokens") or {}).get(UPDATER_AGENT)
    if not token:
        raise Reject("config.json chưa có token ghế '%s' — updater chưa được cấp quyền tải"
                     % UPDATER_AGENT)
    url = "http://127.0.0.1:%d/file?md5=%s" % (cfg.get("port", 8765), entry["md5"])
    req = urllib.request.Request(url, headers={"X-Relay-Token": token}, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        body = ""
        try:
            body = e.read().decode("utf-8", "replace")
        except Exception:
            pass
        if e.code == 401:
            raise Defer("trạm chưa nhận token ghế '%s' (401) — trạm cần khởi động "
                        "lại sau khi thêm token vào config" % UPDATER_AGENT)
        if e.code == 404 and "đường không có" in body:
            raise Defer("trạm chưa có route /file (bản trạm cũ) — chờ trạm lên "
                        "bản có /file rồi áp")
        raise Reject("tải gói qua /file lỗi HTTP %d: %s" % (e.code, body[:200]))
    except Exception as e:
        raise Defer("tải gói qua /file chưa được (trạm chập chờn?): %s" % e)
    if md5_bytes(data) != entry["md5"]:
        raise Reject("md5 gói tải về lệch biên nhận (gói hỏng trên đường tải)")
    return data, entry


def verify_package(zip_bytes):
    """Giải nén vào bộ nhớ + kiểm manifest/chữ ký/md5 từng file.
    Trả (manifest, {path: bytes}). Ném Reject kèm lý do khi sai."""
    try:
        zf = zipfile.ZipFile(io.BytesIO(zip_bytes))
    except zipfile.BadZipFile:
        raise Reject("gói không phải file zip hợp lệ")
    names = [n for n in zf.namelist() if not n.endswith("/")]
    if "update-manifest.json" not in names:
        raise Reject("gói thiếu update-manifest.json")
    try:
        manifest = json.loads(zf.read("update-manifest.json").decode("utf-8"))
    except (ValueError, UnicodeDecodeError) as e:
        raise Reject("update-manifest.json không đọc được: %s" % e)
    files = manifest.get("files")
    if not files:
        raise Reject("manifest không có danh sách files")
    data = {}
    for entry in normalize_files(files):
        path = entry.get("path") or ""
        if path != os.path.basename(path) or path in ("", ".", ".."):
            raise Reject("đường file không an toàn trong manifest: %r" % path)
        if path in DENY_FILES:
            raise Reject("gói đòi đè file bị cấm: %s" % path)
        if path not in names:
            raise Reject("thiếu file trong gói: %s" % path)
        raw = zf.read(path)
        if len(raw) != entry.get("bytes") or md5_bytes(raw) != entry.get("md5"):
            raise Reject("md5/size lệch: %s" % path)
        data[path] = raw
    return manifest, data


def verify_signature(cfg, manifest):
    by = manifest.get("released_by")
    tokens = cfg.get("tokens") or {}
    key = tokens.get(by or "")
    if not key:
        raise Reject("không có token của ghế phát hành %r trong config để kiểm chữ ký" % by)
    sig = str(manifest.get("signature") or "")
    if not sig or not hmac.compare_digest(sig, manifest_signature(manifest, key)):
        raise Reject("chữ ký HMAC không khớp (gói không phải bản phát hành của %s)" % by)


def make_backup(files, from_version):
    stamp = time.strftime("%Y%m%d-%H%M%S", time.localtime())
    dest = os.path.join(BACKUP_DIR, "%s_%s" % (from_version or "unknown", stamp))
    os.makedirs(dest, exist_ok=False)
    info = {"from_version": from_version, "created_at": now_str(), "files": []}
    for path in files:
        src = os.path.join(BASE_DIR, path)
        existed = os.path.exists(src)
        if existed:
            shutil.copy2(src, os.path.join(dest, path))
        info["files"].append({"path": path, "existed": existed})
    write_json_atomic(os.path.join(dest, "backup-info.json"), info)
    return dest, info


def prune_backups():
    if not os.path.isdir(BACKUP_DIR):
        return
    dirs = sorted(d for d in os.listdir(BACKUP_DIR)
                  if os.path.isdir(os.path.join(BACKUP_DIR, d)))
    for d in dirs[:-KEEP_BACKUPS] if len(dirs) > KEEP_BACKUPS else []:
        shutil.rmtree(os.path.join(BACKUP_DIR, d), ignore_errors=True)
        ulog("dọn bản sao lưu cũ: %s (giữ %d bản gần nhất)" % (d, KEEP_BACKUPS))


def restore_backup(backup_dir):
    info = read_json(os.path.join(backup_dir, "backup-info.json"), None)
    if not info:
        return False
    for entry in info.get("files", []):
        path = entry["path"]
        target = os.path.join(BASE_DIR, path)
        if entry.get("existed"):
            shutil.copy2(os.path.join(backup_dir, path), target)
        elif os.path.exists(target):
            os.remove(target)
    return True


def apply_files(data):
    for path, raw in data.items():
        target = os.path.join(BASE_DIR, path)
        tmp = target + ".upd-tmp"
        with open(tmp, "wb") as f:
            f.write(raw)
        os.replace(tmp, target)


def process_job(cfg, state, job):
    jid = job["job_id"]
    ulog("thấy gói cập nhật job %s (từ ghế %s)" % (jid, job.get("agent")))
    stage = os.path.join(STAGING_DIR, jid)
    try:
        zip_bytes, _entry = fetch_package(cfg, job)
    except Defer as e:
        ulog("HOÃN job %s: %s" % (jid, e))
        return
    try:
        manifest, data = verify_package(zip_bytes)
        verify_signature(cfg, manifest)
        target_version = manifest.get("version")
        if not version_tuple(target_version):
            raise Reject("version đích không hợp lệ: %r" % target_version)
        from_version = current_version(cfg)
        if version_tuple(target_version) <= (version_tuple(from_version) or (0, 0, 0)):
            raise Reject("version đích %s không mới hơn bản đang chạy %s"
                         % (target_version, from_version))
    except Reject as e:
        reason = str(e)
        ulog("TỪ CHỐI job %s: %s" % (jid, reason))
        state["rejected"][jid] = {"reason": reason, "at": now_str()}
        write_json_atomic(STATE_PATH, state)
        report(cfg, state,
               "[UPDATER] TU CHOI GOI %s" % jid,
               "Gói cập nhật job %s bị TỪ CHỐI: %s\nTrạm không bị đụng vào, "
               "vẫn chạy %s." % (jid, reason, current_version(cfg)))
        write_json_atomic(STATE_PATH, state)
        return

    # tới đây gói đã hợp lệ — sao lưu rồi mới thay
    os.makedirs(stage, exist_ok=True)
    with open(os.path.join(stage, "update-manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    backup_dir, _info = make_backup(list(data.keys()), from_version)
    ulog("đã sao lưu bản %s vào %s" % (from_version, os.path.basename(backup_dir)))
    t0 = time.time()
    ok = False
    try:
        stop_station(cfg)
        apply_files(data)
        start_station()
        ok = wait_health_version(cfg, target_version, HEALTH_TIMEOUT) is not None
    except Exception as e:
        ulog("áp gói lỗi giữa chừng: %s" % e)
        ok = False

    if ok:
        state["applied"][jid] = {"version": target_version, "from": from_version,
                                  "at": now_str(), "backup": os.path.basename(backup_dir),
                                  "seconds": round(time.time() - t0, 1)}
        write_json_atomic(STATE_PATH, state)
        prune_backups()
        ulog("ĐÃ ÁP %s -> %s (job %s)" % (from_version, target_version, jid))
        report(cfg, state,
               "[UPDATER] DA AP %s" % target_version,
               "Trạm Relay đã tự cập nhật %s -> %s (job %s, phát hành bởi %s).\n"
               "/health đã lật đúng version đích. Sao lưu bản cũ: %s "
               "(rollback được khi cần)." % (from_version, target_version, jid,
                                             manifest.get("released_by"),
                                             os.path.basename(backup_dir)))
        write_json_atomic(STATE_PATH, state)
        shutil.rmtree(stage, ignore_errors=True)
        return

    # FAIL → tự rollback
    ulog("ÁP THẤT BẠI job %s — bắt đầu rollback về %s" % (jid, from_version))
    rb_ok = False
    try:
        stop_station(cfg)
        rb_ok = restore_backup(backup_dir)
        start_station()
        rb_ok = rb_ok and wait_health_version(cfg, from_version, HEALTH_TIMEOUT) is not None
    except Exception as e:
        ulog("rollback lỗi: %s" % e)
        rb_ok = False
    state["failed"][jid] = {"version": target_version, "from": from_version,
                            "at": now_str(), "backup": os.path.basename(backup_dir),
                            "rolled_back": rb_ok}
    write_json_atomic(STATE_PATH, state)
    ulog("rollback %s (job %s)" % ("XONG — trạm về bản cũ" if rb_ok else "CŨNG LỖI", jid))
    report(cfg, state,
           "[UPDATER] LOI AP %s — %s" % (target_version,
                                         "DA ROLLBACK" if rb_ok else "ROLLBACK CUNG LOI"),
           "Áp gói cập nhật %s (job %s) THẤT BẠI: /health không lật đúng version "
           "trong %ds.\nRollback: %s.\nTrạm hiện chạy: %s. Updater KHÔNG tự thử "
           "lại gói này — chờ bản phát hành mới."
           % (target_version, jid, HEALTH_TIMEOUT,
              "đã khôi phục bản sao lưu %s, trạm sống lại ở bản cũ"
              % os.path.basename(backup_dir) if rb_ok else
              "KHÔNG khôi phục được — CẦN NGƯỜI TỚI NUC",
              current_version(cfg)))
    write_json_atomic(STATE_PATH, state)
    shutil.rmtree(stage, ignore_errors=True)


# ---------------- vòng lặp chính ----------------

def main():
    os.makedirs(BACKUP_DIR, exist_ok=True)
    os.makedirs(STAGING_DIR, exist_ok=True)
    state = load_state()
    ulog("Relay Updater khởi động — thư mục trạm: %s · lượt quét %ds"
         % (BASE_DIR, POLL_SEC))
    announced = False
    off_logged = False
    while True:
        try:
            cfg = load_config()
            if cfg is not None:
                if os.path.exists(OFF_FILE):
                    if not off_logged:
                        ulog("thấy file cờ UPDATER-OFF — updater TẮT, không áp gói nào")
                        off_logged = True
                else:
                    off_logged = False
                    heartbeat(cfg)
                    flush_reports(cfg, state)
                    if not announced and health(cfg):
                        ver = current_version(cfg)
                        # gửi được hay đã xếp hàng gửi bù đều tính là đã thông báo
                        # (tránh trùng tin) — flush_reports sẽ chuyển đi khi trạm sống.
                        report(cfg, state, "[UPDATER] ONLINE",
                               "Relay Updater đã chạy tại NUC. Trạm hiện tại: %s. "
                               "Updater quét gói 'tram-update' mỗi %ds, tự áp + "
                               "tự rollback khi lỗi." % (ver, POLL_SEC))
                        announced = True
                        write_json_atomic(STATE_PATH, state)
                    candidates = find_candidates(state)
                    if candidates and not (cfg.get("tokens") or {}).get(UPDATER_AGENT):
                        ulog("có %d gói chờ nhưng config.json chưa có token ghế '%s' "
                             "— hoãn (không từ chối oan gói)" % (len(candidates), UPDATER_AGENT))
                        candidates = []
                    if candidates:
                        if health(cfg) is None:
                            ulog("có %d gói chờ nhưng trạm không trả lời /health — hoãn"
                                 % len(candidates))
                        elif station_busy():
                            ulog("trạm đang xử lý dở gói khác — hoãn áp cập nhật")
                        else:
                            process_job(cfg, state, candidates[0])
        except Exception as e:  # updater không được chết vì 1 lượt lỗi
            ulog("lượt quét lỗi (bỏ qua, chạy tiếp): %s" % e)
        time.sleep(POLL_SEC)


if __name__ == "__main__":
    sys.exit(main())
