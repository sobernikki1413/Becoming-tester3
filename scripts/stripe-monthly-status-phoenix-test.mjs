import assert from 'node:assert/strict';
import {createPhoenixMonthlyStatusReader} from '../membership/stripe-monthly-status-phoenix.mjs';
const user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const id='sub_synthetic123';
const now=new Date('2026-12-17T12:00:00.000Z');
const start=Math.floor(Date.parse('2026-12-01T00:00:00Z')/1000);
const end=Math.floor(Date.parse('2027-01-01T00:00:00Z')/1000);
let subscription,invoice,subReads=0,invoiceReads=0;
const stripe={
 subscriptions:{retrieve:async actual=>{subReads++;assert.equal(actual,id);return subscription}},
 invoices:{retrieve:async actual=>{invoiceReads++;assert.equal(actual,'in_synthetic123');return invoice}}
};
function reset(){
 subscription={id,livemode:false,status:'active',cancel_at_period_end:false,
  metadata:{becoming_account_id:user,becoming_plan:'monthly'},
  latest_invoice:'in_synthetic123',
  items:{has_more:false,data:[{current_period_start:start,current_period_end:end,quantity:1,
    price:{id:'price_1UngymJ8wZEvAppjUx7el9ZO',currency:'usd',unit_amount:699,
     recurring:{interval:'month',interval_count:1}}}]}};
 invoice={id:'in_synthetic123',livemode:false,subscription:id,status:'paid',
  paid:true,currency:'usd',amount_paid:699,amount_remaining:0,billing_reason:'subscription_cycle'};
}
const read=createPhoenixMonthlyStatusReader({stripe});
reset();
let result=await read({subscriptionId:id,userId:user,now});
assert.equal(result.active,true);
assert.equal(result.premiumUntil,'2027-01-01T00:00:00.000Z');
assert.equal(result.autoRenew,true);
assert.equal(result.entitlementGranted,false);
subscription.cancel_at_period_end=true;
result=await read({subscriptionId:id,userId:user,now});
assert.equal(result.autoRenew,false,'Cancellation retains paid period, not future renewal');
async function reject(edit){
 reset();edit();
 await assert.rejects(()=>read({subscriptionId:id,userId:user,now}));
}
await reject(()=>subscription.livemode=true);
await reject(()=>subscription.status='past_due');
await reject(()=>subscription.status='trialing');
await reject(()=>subscription.metadata.becoming_account_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
await reject(()=>subscription.metadata.becoming_plan='annual');
await reject(()=>subscription.items.has_more=true);
await reject(()=>subscription.items.data.push({...subscription.items.data[0]}));
await reject(()=>subscription.items.data[0].price.id='price_1UlsZDJ8wZEvAppjm3iYD58E');
await reject(()=>subscription.items.data[0].price.unit_amount=399);
await reject(()=>subscription.items.data[0].price.recurring.interval='year');
await reject(()=>subscription.items.data[0].quantity=2);
await reject(()=>subscription.items.data[0].current_period_end=start);
await reject(()=>subscription.items.data[0].current_period_end=Math.floor(now.valueOf()/1000)-1);
await reject(()=>invoice.status='open');
await reject(()=>invoice.paid=false);
await reject(()=>invoice.amount_paid=0);
await reject(()=>invoice.amount_remaining=699);
await reject(()=>invoice.currency='eur');
await reject(()=>invoice.subscription='sub_another');
await reject(()=>invoice.livemode=true);
await reject(()=>invoice.billing_reason='manual');
reset();
const before=subReads;
await assert.rejects(()=>read({subscriptionId:'sub_bad',userId:user,now}));
await assert.rejects(()=>read({subscriptionId:id,userId:'bad',now}));
assert.equal(subReads,before,'Invalid identities must not query Stripe');
console.log('PASS: synthetic monthly paid-through period, cancellation behavior, strict paid invoice and account validation. No Premium activation.');
