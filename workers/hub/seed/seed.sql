-- Dữ liệu khởi tạo AI CORP OS (chạy sau migrations). Thời gian: 1764547200000 = 2025-12-01T00:00Z (giá trị mốc, không quan trọng).

-- Luật dạng máy đọc. Founder sửa qua /api/admin/policies hoặc trực tiếp bằng wrangler d1 execute.
INSERT INTO policies (key, value, updated_by, updated_at) VALUES
 ('lease_minutes',        '30', 'seed', 1764547200000),
 ('qc_sla_minutes',       '120', 'seed', 1764547200000),
 ('nudge_ratio',          '0.5', 'seed', 1764547200000),
 ('max_revisions',        '2', 'seed', 1764547200000),
 ('max_reclaims',         '2', 'seed', 1764547200000),
 ('heartbeat_stale_min',  '15', 'seed', 1764547200000),
 ('risk_min_trust',       '{"T0":"probation","T1":"member","T2":"member","T3":"trusted"}', 'seed', 1764547200000),
 ('score_weights',        '{"skill":0.4,"on_time":0.25,"quality":0.2,"load":0.1,"cost":0.05}', 'seed', 1764547200000),
 ('outfit_repeat_days',   '7', 'seed', 1764547200000),
 ('daily_target_usd',     '2950', 'seed', 1764547200000),
 ('digest_time_vn',       '"21:57"', 'seed', 1764547200000),
 ('coverage_time_vn',     '"06:00"', 'seed', 1764547200000),
 ('promotion',            '{"member":{"tasks":20,"quality":0.85,"on_time":0.9},"trusted":{"tasks":60,"incidents":0}}', 'seed', 1764547200000),
 ('max_subtasks',         '8', 'seed', 1764547200000),
 ('trend_ttl_days',       '14', 'seed', 1764547200000),
 ('radar_cadence_days',   '1', 'seed', 1764547200000),
 ('knowledge_vocab',      '{"domain":["ai-kol","kol-dong-vat","k31","doan-mon","trading","multiagent"],"format":["feed","story","reel","cover","avatar","ad"],"hook":["H1","H2","H3","H4","H5","H6","H7","H8","H9"]}', 'seed', 1764547200000),
 ('onboarding_trials_per_cap', '1', 'seed', 1764547200000);

-- Danh mục năng lực
INSERT INTO capabilities (id, family, description) VALUES
 ('coordinate',          'coord',    'Giữ lease Coordinator: plan, chia việc lớn, xử lý leo thang'),
 ('plan.weekly',         'strategy', 'Lập plan nội dung tuần và tách slot'),
 ('analyze.metrics',     'strategy', 'Phân tích số liệu kinh doanh và vận hành'),
 ('research.market',     'strategy', 'Nghiên cứu thị trường (Q6), dữ liệu và mô phỏng'),
 ('improve.process',     'strategy', 'Retro, đề xuất cải tiến theo khuôn thí nghiệm'),
 ('write.caption.vi',    'content',  'Viết caption tiếng Việt theo khung K-39/K-40/K-42'),
 ('design.brief',        'content',  'Viết brief thiết kế, đồng thiết kế với bên sản xuất'),
 ('art.direct',          'content',  'Art Director: giữ DNA hình ảnh, duyệt look/bối cảnh/khuôn, khóa phiên bản'),
 ('produce.image',       'content',  'Sinh ảnh từ gói DNA (Snapgen hoặc công cụ khác)'),
 ('produce.video',       'content',  'Sinh video từ gói DNA'),
 ('publish.facebook',    'social',   'Đăng bài, đổi avatar/bìa trên Facebook Page'),
 ('community.inbox',     'social',   'Trả lời inbox và bình luận'),
 ('analyze.social',      'social',   'Đo số Social và báo cáo'),
 ('qc.visual',           'quality',  'QC hình lớp 2 theo checklist của gói DNA'),
 ('qc.text',             'quality',  'QC nội dung chữ'),
 ('qc.compliance',       'quality',  'Kiểm tra nhãn AI, nhãn quảng cáo, câu cấm'),
 ('qc.technical',        'quality',  'QC kỹ thuật lớp 1 (ANTI-QC)'),
 ('review.crossvendor',  'quality',  'Duyệt chéo T2 bởi agent khác hãng'),
 ('engineering',         'platform', 'Code, hạ tầng, tự động hóa, dashboard'),
 ('knowledge.curate',    'strategy', 'Knowledge Keeper: duyệt, gộp, phân loại tri thức'),
 ('radar.scan',          'strategy', 'Quét Page cùng ngách / look-alike bằng cách được phép, rút ra mẫu hook/format');

INSERT INTO style_families (code, name, description) VALUES
 ('PHOTO-LIFE', 'Ảnh đời thường chân thực', 'KOL người: feed, story'),
 ('PHOTO-PET',  'Ảnh động vật chân thực',   'KOL động vật'),
 ('CINE-AD',    'Điện ảnh quảng cáo',       'TVC, món ăn, khách hàng'),
 ('MV-MUSIC',   'Hình ảnh MV và âm nhạc',   'MV, ảnh bìa nhạc'),
 ('BRAND-GFX',  'Đồ họa thương hiệu',       'Avatar, bìa Page, poster, chữ trên ảnh'),
 ('STYLIZED',   'Minh họa, 3D, 2D',         'Dự phòng cho dòng nội dung mới');

-- Agent khởi điểm. Token cấp sau qua POST /api/admin/agents/<id>/token (chỉ hiện một lần).
-- Trust của đội hiện có do Founder chỉ định; agent mới gia nhập sau này bắt đầu ở 'probation'.
INSERT INTO agents (id, name, vendor, runtime, trust_tier, max_concurrent, card_json, created_at) VALUES
 ('founder',     'Huynh Đài',            'human',     'human',             'founder', 99, '{}', 1764547200000),
 ('claude',      'Claude CEO',           'anthropic', 'scheduled-session', 'trusted', 4,  '{}', 1764547200000),
 ('muse',        'Tiểu Đệ (Muse)',       'muse',      'scheduled-session', 'trusted', 4,  '{}', 1764547200000),
 ('antigravity', 'Antigravity',          'google',    'ide',               'trusted', 4,  '{}', 1764547200000),
 ('chatgpt',     'ChatGPT (Red team)',   'openai',    'scheduled-session', 'member',  2,  '{}', 1764547200000);

INSERT INTO agent_capabilities (agent_id, capability_id, declared, quality, on_time) VALUES
 ('claude','coordinate',.8,.8,.8), ('claude','plan.weekly',.8,.8,.8), ('claude','analyze.metrics',.8,.8,.8),
 ('claude','research.market',.8,.8,.8), ('claude','improve.process',.8,.8,.8), ('claude','qc.text',.8,.8,.8),
 ('claude','qc.compliance',.8,.8,.8), ('claude','review.crossvendor',.8,.8,.8), ('claude','qc.visual',.7,.7,.7),
 ('claude','write.caption.vi',.7,.7,.7), ('claude','knowledge.curate',.8,.8,.8),
 ('muse','publish.facebook',.9,.9,.9), ('muse','community.inbox',.8,.8,.8), ('muse','write.caption.vi',.9,.9,.9),
 ('muse','art.direct',.8,.8,.8), ('muse','qc.visual',.85,.85,.85), ('muse','analyze.social',.8,.8,.8),
 ('muse','design.brief',.8,.8,.8), ('muse','radar.scan',.8,.8,.8),
 ('antigravity','produce.image',.9,.9,.9), ('antigravity','produce.video',.8,.8,.8), ('antigravity','engineering',.9,.9,.9),
 ('antigravity','qc.technical',.9,.9,.9), ('antigravity','design.brief',.7,.7,.7), ('antigravity','research.market',.7,.7,.7), ('antigravity','radar.scan',.7,.7,.7),
 ('chatgpt','review.crossvendor',.8,.8,.8), ('chatgpt','qc.text',.7,.7,.7), ('chatgpt','research.market',.7,.7,.7);

INSERT INTO agent_credentials (agent_id, credential) VALUES
 ('muse','fb:page:*'), ('muse','drive:hub:rw'), ('muse','sheet:ledger:rw'),
 ('antigravity','drive:hub:rw'), ('antigravity','snapgen:render'), ('antigravity','cloudflare:deploy'), ('antigravity','sheet:ledger:rw'),
 ('claude','drive:hub:rw'), ('claude','sheet:ledger:rw'),
 ('chatgpt','drive:hub:read');
