#!/usr/bin/env python3
"""LỚP CƠ KHÍ TỨC THÌ — daemon 0-token bám đuôi inbox.jsonl (Phương án B, Founder duyệt 21:30, 05/12/2026).

Thiết kế: files/he-thong-multiagent/THIET-KE-LOP-CO-KHI-TUC-THI-V1-2026-12-05.md

Việc cơ khí khi có sự kiện Founder (poller đã lọc sẵn vào inbox.jsonl):
- callback verdict (duyet:/xoa:/tailai:/gopy:): tạo claim (khử trùng) + sửa caption tin room
  (thêm dòng trạng thái, gỡ nút — luật TC-11) — trong vài giây, không chờ lượt agent.
- tin chữ Founder: tạo claim định tuyến owner + ghi dòng sự kiện chung events.jsonl.
- Mọi sự kiện: ghi events.jsonl (nguồn sự thật duy nhất) + system_log Hub (chỉ ở live, best-effort).

Chế độ: SHADOW (mặc định) = chỉ ghi log dự định vào instant-shadow.log, KHÔNG đụng file thật.
LIVE = tạo file ~/workspace/telegram-tieude/instant.LIVE rồi daemon tự chuyển (hoặc env INSTANT_MODE=live).
"""
import json, os, re, sys, time, fcntl, subprocess, datetime

BASE = os.path.expanduser('~/workspace/telegram-tieude')
INBOX = os.path.join(BASE, 'inbox.jsonl')
PROCESSED = os.path.join(BASE, 'processed.json')
PROCESSED_LOCK = os.path.join(BASE, 'processed.lock')
CLAIMS = os.path.join(BASE, 'claims.json')
CLAIMS_LOCK = os.path.join(BASE, 'claims.lock')
EVENTS = os.path.join(BASE, 'events.jsonl')
STATE = os.path.join(BASE, 'instant_state.json')
HEARTBEAT = os.path.join(BASE, 'instant-heartbeat.json')
ERRLOG = os.path.join(BASE, 'instant-errors.log')
SHADOWLOG = os.path.join(BASE, 'instant-shadow.log')
LIVE_FLAG = os.path.join(BASE, 'instant.LIVE')
CLI = os.path.expanduser('~/workspace/custom-connectors/custom.telegram-tieude/bin/telegram_cli.py')
HUB = os.path.expanduser('~/workspace/custom-connectors/custom.aicorp-hub/bin/client.py')
QUEUE_HOC = os.path.expanduser('~/workspace/goals/c-ng-ty-ai-v-tr-ng-h-c-t-thi-n-mi-n-ph/files/he-thong-multiagent/QUEUE-HOC-LINK-FOUNDER-V1-2026-12-06.md')
QUEUE_LOCK = os.path.join(BASE, 'queue-hoc.lock')
LEARN_INBOX = os.path.join(BASE, 'learn-inbox.jsonl')
ROOM_ID = -1005600221025
FOUNDER_IDS = {1979266840, 8516290279}  # NDforfamily + Master Dee (tài khoản phụ của Founder)
STATUS = {
    'duyet': '✅ ĐÃ DUYỆT',
    'xoa': '🗑 ĐÃ XÓA',
    'tailai': '🔁 ĐÃ GHI NHẬN TẠO LẠI',
    'gopy': '💬 CHỜ GÓP Ý — chờ tin chữ tiếp theo của Founder',
}

def now_ict():
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))

def is_live():
    return os.environ.get('INSTANT_MODE') == 'live' or os.path.exists(LIVE_FLAG)

def log_err(msg):
    try:
        with open(ERRLOG, 'a', encoding='utf-8') as f:
            f.write(f"{now_ict().isoformat()} {msg}\n")
    except Exception:
        pass

def shadow(msg):
    with open(SHADOWLOG, 'a', encoding='utf-8') as f:
        f.write(f"{now_ict().isoformat()} {msg}\n")

def load_processed():
    try:
        return set(json.load(open(PROCESSED, encoding='utf-8')))
    except Exception:
        return set()

def mark_processed(update_id):
    """Append update_id vào processed.json (flock + ghi nguyên tử)."""
    with open(PROCESSED_LOCK, 'a') as lf:
        fcntl.flock(lf, fcntl.LOCK_EX)
        try:
            ids = []
            if os.path.exists(PROCESSED):
                ids = json.load(open(PROCESSED, encoding='utf-8'))
            if update_id not in ids:
                ids.append(update_id)
                tmp = PROCESSED + '.tmp-inst'
                json.dump(ids, open(tmp, 'w'))
                os.replace(tmp, PROCESSED)
        finally:
            fcntl.flock(lf, fcntl.LOCK_UN)

def claim_exists(prefix):
    try:
        d = json.load(open(CLAIMS, encoding='utf-8'))
        return any((c.get('key') or '').startswith(prefix) for c in d.get('claims', []))
    except Exception:
        return False

def create_claim(key, owner, label):
    with open(CLAIMS_LOCK, 'a') as lf:
        fcntl.flock(lf, fcntl.LOCK_EX)
        try:
            d = {'claims': []}
            if os.path.exists(CLAIMS):
                d = json.load(open(CLAIMS, encoding='utf-8'))
            if any(c.get('key') == key for c in d.get('claims', [])):
                return False
            d['claims'].append({
                'key': key, 'owner': owner, 'state': 'CLAIMED',
                'claimed_at': now_ict().strftime('%Y-%m-%d %H:%M ICT'),
                'label': label, 'source': 'instant-layer',
            })
            tmp = CLAIMS + '.tmp-inst'
            json.dump(d, open(tmp, 'w'), ensure_ascii=False, indent=2)
            os.replace(tmp, CLAIMS)
            return True
        finally:
            fcntl.flock(lf, fcntl.LOCK_UN)

def append_event(ev):
    path = EVENTS if is_live() else os.path.join(BASE, 'events.shadow.jsonl')
    with open(path, 'a', encoding='utf-8') as f:
        f.write(json.dumps(ev, ensure_ascii=False) + '\n')

def hub_log(ev):
    if not is_live():
        return
    try:
        args_file = os.path.join(BASE, '.instant_hub_args.json')
        json.dump({'level': 'info', 'message': f"[instant] {ev['type']} update {ev['update_id']}: {ev.get('summary', '')[:200]}"},
                  open(args_file, 'w'), ensure_ascii=False)
        subprocess.run(['python3', HUB, 'call-tool', '--name', 'system_log', '--arguments-file', args_file],
                       capture_output=True, timeout=20)
    except Exception as e:
        log_err(f'hub_log fail update {ev.get("update_id")}: {e}')

def edit_caption(chat_id, message_id, caption):
    r = subprocess.run(['python3', CLI, 'edit-caption', '--chat-id', str(chat_id),
                        '--message-id', str(message_id), '--caption', caption, '--no-buttons'],
                       capture_output=True, text=True, timeout=30)
    return r.returncode == 0

SEEN_CB = set()    # (message_id, data) — poller ghi trùng cùng 1 lần bấm thành nhiều update
SEEN_MSG = set()   # message_id tin Founder đã xử lý
LAST_STATUS = {}   # message_id -> kind verdict đã áp gần nhất (tránh sửa caption lặp)

def handle_callback(u):
    cq = u['callback_query']
    data = cq.get('data') or ''
    kind = data.split(':', 1)[0]
    if kind not in STATUS:
        return False
    if (cq.get('from') or {}).get('id') not in FOUNDER_IDS:
        return False
    msg = cq.get('message') or {}
    mid = msg.get('message_id')
    if (mid, data) in SEEN_CB:
        return True  # trùng bản ghi của poller — đã xử lý ở update trước
    SEEN_CB.add((mid, data))
    asset = data.split(':', 1)[1] if ':' in data else ''
    prefix = f'room-{mid}-'
    ev = {'ts': now_ict().isoformat(), 'update_id': u['update_id'], 'type': f'verdict:{kind}',
          'message_id': mid, 'summary': f'{data} tren tin {mid}'}
    append_event(ev); hub_log(ev)
    if not is_live():
        shadow(f"VERDICT {data} tin {mid}: would claim (prefix {prefix}) + edit caption '{STATUS[kind]}'")
        return True
    if not claim_exists(prefix):
        create_claim(f'room-{mid}-{kind}', 'ghe-chinh',
                     f'Founder verdict {kind}:{asset} tren tin {mid} (instant-layer tao claim)')
    caption = msg.get('caption') or ''
    if caption and STATUS[kind] not in caption and LAST_STATUS.get(mid) != kind:
        new_cap = caption + f"\n\n{STATUS[kind]} — Founder bấm lúc {now_ict().strftime('%H:%M %d/%m')}"
        if edit_caption(msg.get('chat', {}).get('id', ROOM_ID), mid, new_cap):
            LAST_STATUS[mid] = kind
        else:
            log_err(f'edit-caption fail tin {mid} update {u["update_id"]}')
    return True

def extract_url(*texts):
    for t in texts:
        if not t:
            continue
        m = re.search(r'https?://[^\s<>\]]+', t)
        if m:
            return m.group(0).rstrip(').,')
    return None

def queue_append(url, mid):
    """Thêm 1 mục CHỜ HỌC vào file QUEUE HỌC (chèn trước mục TỔNG KẾT, đúng format bảng hiện có).
    Trả số thứ tự của mục mới, hoặc None nếu lỗi."""
    if not os.path.exists(QUEUE_HOC):
        log_err(f'learn: khong thay file QUEUE HOC: {QUEUE_HOC}')
        return None
    with open(QUEUE_LOCK, 'a') as lf:
        fcntl.flock(lf, fcntl.LOCK_EX)
        try:
            content = open(QUEUE_HOC, encoding='utf-8').read()
            nums = [int(x) for x in re.findall(r'^\|\s*(\d+)\s*\|', content, re.M)]
            nxt = (max(nums) + 1) if nums else 1
            safe_url = url.replace('|', '%7C')
            row = (f"| {nxt} | {safe_url} | Founder /learn {now_ict().strftime('%H:%M, %d/%m/%Y')} "
                   f"| Chưa xác định — chờ tới lượt | ⏳ CHỜ HỌC | — "
                   f"| Tự vào queue qua lệnh /learn trên Telegram (tin {mid}) — chờ ghế chính rà/đo khi tới lượt |\n")
            marker = '\n## TỔNG KẾT'
            if marker in content:
                content = content.replace(marker, '\n' + row + marker, 1)
            else:
                content = content.rstrip('\n') + '\n' + row
            tmp = QUEUE_HOC + '.tmp-inst'
            with open(tmp, 'w', encoding='utf-8') as f:
                f.write(content)
            os.replace(tmp, QUEUE_HOC)
            return nxt
        finally:
            fcntl.flock(lf, fcntl.LOCK_UN)

def handle_learn(m, text):
    """Lệnh /learn của Founder (lệnh 18:23, 07/12/2026): link -> QUEUE HỌC + claim + learn-inbox.jsonl.
    Im lặng tuyệt đối trên room (luật Founder) — không gửi tin xác nhận.
    URL lấy trong chính tin /learn, hoặc trong tin được reply (text/caption)."""
    mid = m.get('message_id')
    reply = m.get('reply_to_message') or {}
    url = extract_url(text, reply.get('text') or '', reply.get('caption') or '')
    rec = {'ts': now_ict().isoformat(), 'message_id': mid, 'url': url, 'source': 'instant-layer'}
    if not url:
        rec['note'] = 'no-url-found'
        try:
            with open(LEARN_INBOX, 'a', encoding='utf-8') as f:
                f.write(json.dumps(rec, ensure_ascii=False) + '\n')
        except Exception as e:
            log_err(f'learn inbox fail tin {mid}: {e}')
        log_err(f'learn tin {mid}: khong tim thay URL trong tin/reply')
        return
    n = queue_append(url, mid)
    rec['queue_no'] = n
    if not claim_exists(f'room-{mid}-learn'):
        create_claim(f'room-{mid}-learn', 'ghe-chinh',
                     f'Founder /learn tin {mid}: {url[:120]}' + (f' -> QUEUE HOC #{n}' if n else ''))
    try:
        with open(LEARN_INBOX, 'a', encoding='utf-8') as f:
            f.write(json.dumps(rec, ensure_ascii=False) + '\n')
    except Exception as e:
        log_err(f'learn inbox fail tin {mid}: {e}')

def handle_message(u):
    m = u.get('message') or {}
    frm = (m.get('from') or {}).get('id')
    if frm not in FOUNDER_IDS:
        return False
    # VÁ 17:05 08/12 (tin Founder 1951 bị nuốt): caption của media CŨNG là text —
    # video/ảnh Founder gửi kèm caption "Cái này hay" trước đây rơi vào nhánh
    # not-text → return True → main loop mark_processed → job watch bỏ qua.
    # Media trần không text/caption cũng claim + trả False (không mark processed).
    text = (m.get('text') or m.get('caption') or '').strip()
    mid = m.get('message_id')
    if mid in SEEN_MSG:
        return True  # trùng bản ghi của poller
    SEEN_MSG.add(mid)
    ev = {'ts': now_ict().isoformat(), 'update_id': u['update_id'], 'type': 'founder_message',
          'message_id': mid, 'summary': text[:200]}
    append_event(ev); hub_log(ev)
    if not text:
        media_kind = next((k for k in ('video', 'photo', 'document', 'audio', 'voice', 'sticker', 'animation') if m.get(k)), 'media')
        if not is_live():
            shadow(f"MEDIA tin {mid}: would claim room-{mid}-tin-founder ({media_kind} không caption)")
            return True
        if not claim_exists(f'room-{mid}-'):
            create_claim(f'room-{mid}-tin-founder', 'ghe-chinh',
                         f'Founder tin {mid}: {media_kind} không caption')
        return False
    first = text.split()[0].split('@')[0].lower()
    if not is_live():
        if first == '/learn':
            r = m.get('reply_to_message') or {}
            u2 = extract_url(text, r.get('text') or '', r.get('caption') or '')
            shadow(f"LEARN tin {mid}: would queue {u2!r} + claim room-{mid}-learn")
        else:
            shadow(f"MSG tin {mid}: would claim room-{mid}-tin-founder: {text[:100]!r}")
        return True
    if first == '/learn':
        handle_learn(m, text)
    owner = 'xich-long' if ('xichlong' in text.lower() or '@xichlong_muse2_bot' in text) else 'ghe-chinh'
    if not claim_exists(f'room-{mid}-'):
        create_claim(f'room-{mid}-tin-founder', owner,
                     f'Founder tin {mid}: {text[:120]}')
    # FIX 22:48 06/12 (tin Founder 1697 bị nuốt): tin chữ Founder CHỈ claim ở đây,
    # KHÔNG đánh dấu processed — việc báo về chat chính thuộc job feedback-watch.
    # Trả False để update_id còn lại ngoài processed.json cho job nhặt + báo.
    return False

def handle_update(u):
    try:
        if 'callback_query' in u:
            return handle_callback(u)
        if 'message' in u or 'edited_message' in u:
            if 'edited_message' in u and 'message' not in u:
                u = dict(u); u['message'] = u['edited_message']
            return handle_message(u)
    except Exception as e:
        log_err(f'handle fail update {u.get("update_id")}: {e}')
    return False

def replay(path_inbox, claims_path, processed_ids):
    """Chế độ test: PHÂN TÍCH THUẦN — chỉ đếm/phân loại, KHÔNG gọi handler,
    KHÔNG tạo claim, KHÔNG edit caption, KHÔNG ghi file.
    (Vá 22:57 06/12: bản cũ gọi handle_update thật nên đã backfill 80 claim
    + suýt edit lại caption các verdict cũ.)"""
    stats = {'lines': 0, 'verdicts': 0, 'messages': 0, 'already_processed': 0, 'errors': 0}
    for line in open(path_inbox, encoding='utf-8'):
        line = line.strip()
        if not line:
            continue
        stats['lines'] += 1
        try:
            u = json.loads(line)
        except Exception:
            stats['errors'] += 1
            continue
        if u.get('update_id') in processed_ids:
            stats['already_processed'] += 1
            continue
        if 'callback_query' in u:
            data = (u['callback_query'].get('data') or '')
            if data.split(':', 1)[0] in STATUS:
                stats['verdicts'] += 1
        elif 'message' in u or 'edited_message' in u:
            m = u.get('message') or u.get('edited_message') or {}
            if (m.get('from') or {}).get('id') in FOUNDER_IDS and (m.get('text') or m.get('caption') or '').strip():
                stats['messages'] += 1
    return stats

def main():
    if '--replay' in sys.argv:
        stats = replay(INBOX, CLAIMS, load_processed())
        print(json.dumps(stats, ensure_ascii=False))
        return
    # tail mode
    offset = 0
    if os.path.exists(STATE):
        try:
            st = json.load(open(STATE))
            offset = st.get('offset', 0)
            SEEN_CB.update(tuple(x) for x in st.get('seen_cb', []))
            SEEN_MSG.update(st.get('seen_msg', []))
            LAST_STATUS.update({int(k): v for k, v in st.get('last_status', {}).items()})
        except Exception:
            offset = 0
    if not os.path.exists(INBOX) or offset > os.path.getsize(INBOX):
        offset = 0
    shadow(f'START mode={"live" if is_live() else "shadow"} offset={offset}')
    buf = b''
    while True:
        try:
            with open(INBOX, 'rb') as f:
                f.seek(offset)
                chunk = f.read()
            if chunk:
                offset += len(chunk)
                buf += chunk
                while b'\n' in buf:
                    raw, buf = buf.split(b'\n', 1)
                    if not raw.strip():
                        continue
                    try:
                        u = json.loads(raw.decode('utf-8'))
                    except Exception:
                        continue
                    if u.get('update_id') in load_processed():
                        continue
                    if handle_update(u) and is_live():
                        mark_processed(u['update_id'])
                json.dump({'offset': offset,
                           'seen_cb': [list(x) for x in list(SEEN_CB)[-2000:]],
                           'seen_msg': list(SEEN_MSG)[-2000:],
                           'last_status': LAST_STATUS}, open(STATE, 'w'))
            json.dump({'ts': now_ict().isoformat(), 'offset': offset, 'mode': 'live' if is_live() else 'shadow'},
                      open(HEARTBEAT, 'w'))
        except Exception as e:
            log_err(f'main loop: {e}')
        time.sleep(1)

if __name__ == '__main__':
    main()
