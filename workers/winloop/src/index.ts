// aicorp-winloop: Worker chỉ có cron, không có route công khai.
// 15:00 UTC hằng ngày (22:00 VN) chạy vòng học WIN; Chủ nhật thêm bảng xếp hạng tuần.
import { runWinLoop, weeklyRanking } from './winloop';

interface Env { DB: D1Database }

export default {
  async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil((async () => {
      const now = event.scheduledTime || Date.now();
      try {
        await runWinLoop(env.DB, now);
        const vnDay = new Date(now + 7 * 3600_000).getUTCDay();
        if (vnDay === 0) await weeklyRanking(env.DB, now);
      } catch (e) {
        await env.DB.prepare('INSERT INTO events (ts, actor, type, task_id, payload) VALUES (?, ?, ?, NULL, ?)')
          .bind(now, 'winloop', 'WIN_LOOP_ERROR', JSON.stringify({ error: String((e as Error)?.message ?? e).slice(0, 500) })).run();
      }
    })());
  },
  async fetch(): Promise<Response> {
    return new Response('aicorp-winloop: cron only', { status: 404 });
  },
};
