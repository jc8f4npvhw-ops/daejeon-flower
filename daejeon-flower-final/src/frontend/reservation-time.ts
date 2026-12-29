export function shopDate(now=Date.now()){return new Date(now+9*3600000).toISOString().slice(0,10)}
export const reservationDays = 60;
export function lastReservationDate(now=Date.now()){
  return shopDate(now + reservationDays * 86400000);
}
export function validReservationDate(date:string, now=Date.now()){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || date<shopDate(now) || date>lastReservationDate(now))return false;
  const day=Date.parse(date+'T00:00:00+09:00');
  return Number.isFinite(day) && shopDate(day)===date;
}
export function pastReservationTime(date:string,time:string,now=Date.now()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time||''))return false;
 return Date.parse(date+'T'+time+':00+09:00')<=now;
}

export type ScheduledFulfillment = '픽업' | '배송';

const preparationMinutes: Record<ScheduledFulfillment, number> = {
  픽업: 45,
  배송: 120,
};

export const preparationNotice: Record<ScheduledFulfillment, string> = {
  픽업: '픽업은 주문 시점부터 최소 45분 뒤에 가능합니다.',
  배송: '배송은 주문 시점부터 최소 2시간 뒤에 가능합니다.',
};

export function reservationTimeUnavailable(date: string, time: string, now = Date.now(), mode?: ScheduledFulfillment) {
  if (!mode) return pastReservationTime(date, time, now);
  if (!date || !time) return false;
  if (!validReservationDate(date,now)) return true;
  const scheduledAt = Date.parse(date + 'T' + time + ':00+09:00');
  return scheduledAt < now + preparationMinutes[mode] * 60_000;
}
