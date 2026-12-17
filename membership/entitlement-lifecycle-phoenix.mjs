/**
 * Phoenix Test: deterministic paid-access ledger calculations.
 * This module DOES NOT authenticate incoming data, verify store receipts, write to a database,
 * charge, issue refunds, or authorize Premium use on its own. The server must do those steps.
 * Only externally verified records may be supplied; client claims are never evidence.
 */
const validUuid = s => typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);
const validIso = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(s) && Number.isFinite(Date.parse(s));
const ms = s => Date.parse(s);
const iso = timestamp => new Date(timestamp).toISOString();
const assert = (ok, message) => { if (!ok) throw Error(message); };
export function addUtcMonths(timestamp, months) {
  assert(validIso(timestamp) && Number.isInteger(months) && months > 0 && months <= 120, 'Invalid UTC timestamp or term');
  const d = new Date(timestamp);
  const y = d.getUTCFullYear(), m = d.getUTCMonth(), day = d.getUTCDate();
  const targetFirst = new Date(Date.UTC(y, m + months, 1, d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds()));
  const lastDay = new Date(Date.UTC(targetFirst.getUTCFullYear(), targetFirst.getUTCMonth() + 1, 0)).getUTCDate();
  targetFirst.setUTCDate(Math.min(day, lastDay));
  return targetFirst.toISOString();
}
/**
 * Records are authoritative *only after external store/webhook verification by trusted backend*.
 * event shape: {id, userId, transactionId, kind:'monthly'|'annual', type:'purchase'|'refund',
 *   purchasedAt, providerEndsAt? (monthly only), amountCents?}.
 * A refund must reference the original transaction, regardless of event arrival order.
 * An annual repurchase starts after the active prepaid term, preserving all purchased time.
 */
export function summarizeVerifiedLedger(events, {userId, now}) {
  assert(validUuid(userId) && validIso(now), 'Invalid account or calculation time');
  assert(Array.isArray(events) && events.length <= 10000, 'Invalid or excessive billing records');
  const eventIds = new Map(), purchased = new Map(), refunded = new Map();
  for (const e of events) {
    assert(e && typeof e.id === 'string' && e.id.length > 0 && e.id.length < 256, 'Invalid event ID');
    assert(e.userId === userId, 'Cross-account billing event rejected');
    assert(typeof e.transactionId === 'string' && e.transactionId.length > 0 && e.transactionId.length < 256, 'Invalid transaction ID');
    assert(['purchase', 'refund'].includes(e.type) && ['monthly','annual'].includes(e.kind), 'Unknown billing event type');
    assert(validIso(e.purchasedAt), 'Invalid purchase timestamp');
    const signature=JSON.stringify(e);
    if (eventIds.has(e.id)) { assert(eventIds.get(e.id) === signature, 'Conflicting duplicate event ID'); continue; }
    eventIds.set(e.id,signature);
    if (e.type === 'refund') {
      // Duplicate refund delivery is fine; contradictory plan/type for the
      // same transaction must fail, even when refund arrives before purchase.
      if(refunded.has(e.transactionId))
        assert(refunded.get(e.transactionId)===e.kind,'Conflicting refund for transaction');
      refunded.set(e.transactionId,e.kind);
      continue;
    }
    assert(e.amountCents === (e.kind === 'monthly' ? 699 : 5999), 'Amount does not match Phoenix plan');
    if (e.kind === 'monthly') assert(validIso(e.providerEndsAt) && ms(e.providerEndsAt) > ms(e.purchasedAt), 'Verified monthly expiration required');
    else assert(e.providerEndsAt === undefined || e.providerEndsAt === null, 'Annual pass cannot have provider auto-renewal term');
    if (purchased.has(e.transactionId)) {
      // Providers may retry a purchase with a different event ID. Compare
      // financial facts, not delivery/event identity, to prevent extra terms.
      const prior=purchased.get(e.transactionId);
      const details=x=>JSON.stringify({
        userId:x.userId,transactionId:x.transactionId,kind:x.kind,
        type:x.type,purchasedAt:x.purchasedAt,
        providerEndsAt:x.providerEndsAt??null,amountCents:x.amountCents
      });
      assert(details(prior)===details(e),'Duplicate transaction with mismatched details');
      continue;
    }
    purchased.set(e.transactionId,e);
  }
  for(const [transactionId,kind] of refunded){
    if(purchased.has(transactionId))
      assert(purchased.get(transactionId).kind===kind,'Refund purchase kind mismatch');
  }
  let annualUntil=0;
  const intervals=[];
  const ordered=[...purchased.values()].sort((a,b)=>ms(a.purchasedAt)-ms(b.purchasedAt) || a.transactionId.localeCompare(b.transactionId));
  for(const e of ordered) {
    if(refunded.has(e.transactionId)) continue;
    if(e.kind==='annual') {
      const from=Math.max(ms(e.purchasedAt),annualUntil);
      // Calendar month arithmetic is based on the term start, not fixed 365 days.
      annualUntil=ms(addUtcMonths(iso(from),12));
      intervals.push({start:from,end:annualUntil,source:'annual'});
    } else {
      intervals.push({start:ms(e.purchasedAt),end:ms(e.providerEndsAt),source:'monthly'});
    }
  }
  // A verified FUTURE purchase cannot unlock Premium before its effective date.
  const at=ms(now), active=intervals.filter(x=>x.start<=at && at<x.end);
  let currentUntil=active.length ? Math.max(...active.map(x=>x.end)) : null;
  // Continuous adjacent prepaid periods count as part of the same paid-through term.
  if(currentUntil!==null){
    let changed=true;
    while(changed){
      changed=false;
      for(const span of intervals){
        if(span.start<=currentUntil && span.end>currentUntil){currentUntil=span.end;changed=true;}
      }
    }
  }
  const source=active.sort((a,b)=>b.end-a.end)[0]?.source ?? null;
  return Object.freeze({ premiumActive:currentUntil!==null, premiumUntil:currentUntil===null?null:iso(currentUntil),
    premiumSource:source, uniqueTransactions:purchased.size,
    refundedTransactions:refunded.size, // Audit only; not permission to access private data.
  });
}
