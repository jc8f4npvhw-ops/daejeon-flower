import {movedSql} from './admin-reschedule';
import {approvedOrder} from './approved-order';
import {admin} from './auth';
import {type Env, json} from './types';
import {shopDate} from '../../src/frontend/reservation-time';

export async function productionToday(req: Request, env: Env) {
  await admin(req, env);
  const now = Date.now();
  const date = shopDate(now);
  const nextDay = shopDate(now + 86400000);
  const {results} = await env.DB.prepare(`SELECT ${movedSql} schedule_changed,o.id,o.order_no,o.fulfillment_type,o.fulfillment_at,o.status,o.request_note,
      i.id AS item_id,i.product_name_snapshot,i.style_name_snapshot,i.variant_name_snapshot,i.quantity,
      i.customization_json,m.card_message,m.ribbon_left,m.ribbon_right
    FROM orders o JOIN order_items i ON i.order_id=o.id LEFT JOIN order_item_messages m ON m.order_item_id=i.id
    WHERE ${approvedOrder} AND o.status IN ('NEW','IN_PRODUCTION')
      AND ((o.fulfillment_at>=? AND o.fulfillment_at<?)
        OR (o.fulfillment_at IS NULL AND o.fulfillment_type='DELIVERY'))
    ORDER BY o.fulfillment_at IS NULL,o.fulfillment_at,o.id,i.id`).bind(date, nextDay).all();
  const rows = results.map(({customization_json,...row})=>{
    let bag = false, graduationBear = false;
    let graduationPick: 'included'|'paid'|null = null;
    try {
      const options = JSON.parse(String(customization_json));
      bag = options.bag === true; graduationBear = options.graduationBear === true;
      if(options.graduationPick==='included'||options.graduationPick==='paid')graduationPick=options.graduationPick;
    } catch {}
    return {...row,bag,graduationPick,graduationBear};
  });
  return json({date,rows});
}
