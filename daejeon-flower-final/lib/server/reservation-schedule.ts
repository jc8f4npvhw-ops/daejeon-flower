import {admin} from './auth';
import {type Env, assert, body, json} from './types';
import {shopDate} from '../../src/frontend/reservation-time';

const slot = /^(?:[01]\d|2[0-3]):(?:00|30)$/;
export const slotClosedMessage = '선택한 수령 시간의 예약이 마감되었습니다. 다른 시간을 선택해주세요.';
function checkedDate(value: unknown) {
  assert(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value), 400, '날짜를 확인해주세요.');
  const date = new Date(value + 'T00:00:00Z');
  assert(Number.isFinite(+date) && date.toISOString().slice(0, 10) === value, 400, '날짜를 확인해주세요.');
  return value;
}
export async function checkReservationBlackout(env: Env, date: string, time: string, mode: string) {
  const blocked = await env.DB.prepare(`SELECT 1 FROM reservation_blackouts
    WHERE date_key=? AND mode IN (?, 'BOTH') AND start_time<=? AND end_time>? LIMIT 1`)
    .bind(date, mode === '픽업' ? 'PICKUP' : 'DELIVERY', time, time).first();
  assert(!blocked, 409, slotClosedMessage);
}
export async function reservationScheduleApi(req: Request, env: Env, path: string) {
  const url = new URL(req.url);
  if (path === '/public/reservation-schedule' && req.method === 'GET') {
    const date = checkedDate(url.searchParams.get('date'));
    const mode = url.searchParams.get('mode');
    assert(mode === 'PICKUP' || mode === 'DELIVERY', 400, '수령 방식을 확인해주세요.');
    const data = await env.DB.batch<{start_time?:string;end_time?:string;is_closed?:number;is_accepting_orders?:number}>([
      env.DB.prepare(`SELECT start_time,end_time FROM reservation_blackouts WHERE date_key=? AND mode IN (?, 'BOTH') ORDER BY start_time`).bind(date, mode),
      env.DB.prepare('SELECT is_closed FROM store_closures WHERE closure_date=?').bind(date),
      env.DB.prepare('SELECT is_accepting_orders FROM daily_capacity WHERE capacity_date=?').bind(date),
    ]);
    return json({blocks:data[0].results, closed:data[1].results[0]?.is_closed === 1 || data[2].results[0]?.is_accepting_orders === 0});
  }
  if (path === '/admin/reservation-blackouts' && req.method === 'GET') {
    await admin(req, env);
    const date = checkedDate(url.searchParams.get('date'));
    const rows = await env.DB.prepare('SELECT id,mode,start_time,end_time,reason FROM reservation_blackouts WHERE date_key=? ORDER BY start_time,end_time,id').bind(date).all();
    return json({blocks:rows.results});
  }
  if (path === '/admin/reservation-blackouts' && req.method === 'POST') {
    const user = await admin(req, env);
    const input = await body(req, 2048);
    const date = checkedDate(input.date);
    assert(date >= shopDate(), 400, '오늘 이후의 날짜를 선택해주세요.');
    const {mode,start,end,reason} = input;
    assert(['PICKUP','DELIVERY','BOTH'].includes(mode) && typeof start === 'string' && typeof end === 'string'
      && slot.test(start) && (slot.test(end) || end === '24:00') && start < end, 400, '수령 방식과 시작·종료 시간을 확인해주세요.');
    assert(typeof reason === 'string' && reason.length <= 100, 400, '메모는 100자까지 입력할 수 있습니다.');
    const statements = await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO reservation_blackouts(date_key,mode,start_time,end_time,reason) VALUES(?,?,?,?,?)').bind(date,mode,start,end,reason.trim()),
      env.DB.prepare("INSERT INTO admin_activity(admin_user_id,action,target_type,target_id) SELECT ?,'시간대 예약 마감','reservation_blackout',last_insert_rowid() WHERE changes()=1").bind(user.id),
    ]);
    assert(statements[0].meta.changes === 1, 409, '이미 등록된 마감 시간입니다.');
    return json({ok:true},201);
  }
  const match = path.match(/^\/admin\/reservation-blackouts\/(\d+)$/);
  if (match && req.method === 'DELETE') {
    const user = await admin(req, env);
    const id = Number(match[1]);
    const statements = await env.DB.batch([
      env.DB.prepare('DELETE FROM reservation_blackouts WHERE id=?').bind(id),
      env.DB.prepare("INSERT INTO admin_activity(admin_user_id,action,target_type,target_id) SELECT ?,'시간대 예약 재개','reservation_blackout',? WHERE changes()=1").bind(user.id, String(id)),
    ]);
    assert(statements[0].meta.changes === 1, 404, '이미 해제된 마감 시간입니다.');
    return json({ok:true});
  }
  return null;
}
