import {naverApi,receiveBooking} from './lib/server/naver-mail';
import {runAnniversaryCoupons} from './lib/server/anniversary-coupons';
import {cleanupMemberAuth} from './lib/server/kakao-login';
import {runAnniversaryJobs} from './lib/server/anniversary-reminders';
import application from 'vinext/server/fetch-handler';
import { runDeliveryJobs } from './lib/server/delivery-notifications';
import type { Env } from './lib/server/types';
import {dispatchAdminOrderPush, handleAdminOrderPush} from './lib/server/admin-order-push';

import {loadContent} from './lib/server/content'
import {sitemap} from './lib/server/search-index'
export default {
  email:receiveBooking,
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const path = new URL(request.url).pathname;
    if(path==='/api/admin/naver-bookings')return naverApi(request,env);
    if(path==='/sitemap.xml' && ['GET','HEAD'].includes(request.method)){
      try{
        const xml=sitemap(await loadContent(env))
        return new Response(request.method==='HEAD'?null:xml,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'no-cache'}})
      }catch{
        return new Response(null,{status:503,headers:{'Retry-After':'120'}})
      }
    }
    if (path.startsWith('/api/admin/order-push/')) return handleAdminOrderPush(request, env, path);
    const response = await application.fetch(request, env, ctx);
    if (response.ok && request.method === 'POST' && (path === '/api/payments/confirm' || path === '/api/payments/webhook')) {
      ctx.waitUntil(dispatchAdminOrderPush(env).catch(() => console.error('ADMIN_ORDER_PUSH_DISPATCH_FAILED')));
    }
    if (response.ok && (request.method === 'PATCH' && /^\/api\/admin\/orders\/\d+\/status$/.test(path) ||
      request.method === 'POST' && /^\/api\/admin\/delivery-notifications\/[a-f0-9]+\/retry$/.test(path))) {
      ctx.waitUntil(runDeliveryJobs(env).catch(() => console.error('DELIVERY_JOB_FAILED')));
    }
    return response;
  },
  scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(dispatchAdminOrderPush(env, true).catch(() => console.error('ADMIN_ORDER_PUSH_RETRY_FAILED')));
    ctx.waitUntil(cleanupMemberAuth(env).catch(() => console.error('MEMBER_SESSION_CLEANUP_FAILED')));
    ctx.waitUntil(runAnniversaryCoupons(env).catch(() => console.error('ANNIVERSARY_COUPON_JOB_FAILED')));
    ctx.waitUntil(runAnniversaryJobs(env).catch(() => console.error('ANNIVERSARY_JOB_FAILED')));
    ctx.waitUntil(runDeliveryJobs(env).catch(() => console.error('DELIVERY_JOB_FAILED')));
  }
};
