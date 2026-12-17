import assert from 'node:assert/strict';
import {createPhoenixCheckoutVerifier} from '../membership/stripe-checkout-verification-phoenix.mjs';
const user='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const sid='cs_test_synthetic123';
let current,items,payment,charge,reads=0,paymentReads=0,chargeReads=0;
const stripe={checkout:{sessions:{
 retrieve:async id=>{reads++;assert.equal(id,sid);return current},
 listLineItems:async id=>{assert.equal(id,sid);return items}
}},paymentIntents:{retrieve:async id=>{paymentReads++;assert.equal(id,'pi_synthetic123');return payment}},
 charges:{retrieve:async id=>{chargeReads++;assert.equal(id,'ch_synthetic123');return charge}}};
const verify=createPhoenixCheckoutVerifier({stripe});
function fixture(plan){
 const monthly=plan==='monthly';
 const amount=monthly?699:5999;
 current={id:sid,livemode:false,status:'complete',payment_status:'paid',
  currency:'usd',client_reference_id:user,
  metadata:{becoming_plan:plan,becoming_account_id:user},
  mode:monthly?'subscription':'payment',amount_total:amount,
  subscription:monthly?'sub_synthetic':null,
  payment_intent:monthly?null:'pi_synthetic123'};
 payment={id:'pi_synthetic123',livemode:false,status:'succeeded',currency:'usd',amount:5999,amount_received:5999,latest_charge:'ch_synthetic123',metadata:{becoming_account_id:user,becoming_plan:'annual'}};
 charge={id:'ch_synthetic123',livemode:false,payment_intent:'pi_synthetic123',
 paid:true,status:'succeeded',currency:'usd',amount:5999,refunded:false,amount_refunded:0,disputed:false};
 items={has_more:false,data:[{price:{id:monthly?
  'price_1UngymJ8wZEvAppjUx7el9ZO':'price_1UngyoJ8wZEvAppjWuM4KGXy'},
  quantity:1,amount_total:amount}]};
}
fixture('monthly');
let result=await verify({sessionId:sid,expectedUserId:user});
assert.equal(result.verifiedPayment,true);assert.equal(result.entitlementGranted,false);
assert.equal(result.subscriptionId,'sub_synthetic');
assert.equal(paymentReads,0,'Monthly verification must not treat Checkout as paid-through subscription');
assert.equal(chargeReads,0,'Monthly checkout must not invoke annual charge verification');
fixture('annual');
result=await verify({sessionId:sid,expectedUserId:user});
assert.equal(result.plan,'annual');assert.equal(result.subscriptionId,null);
assert.equal(result.entitlementGranted,false);
assert.equal(result.paymentIntentId,'pi_synthetic123');
assert.equal(paymentReads,1,'Annual verification must reread Stripe payment intent');
assert.equal(chargeReads,1,'Annual verification must reread Stripe charge');
async function reject(edit){
 fixture('annual');edit();
 await assert.rejects(()=>verify({sessionId:sid,expectedUserId:user}));
}
await reject(()=>current.livemode=true);
await reject(()=>current.payment_status='unpaid');
await reject(()=>current.status='open');
await reject(()=>current.currency='eur');
await reject(()=>current.amount_total=1);
await reject(()=>current.metadata.becoming_account_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
await reject(()=>current.mode='subscription');
await reject(()=>current.subscription='sub_illegal');
await reject(()=>current.payment_intent=null);
await reject(()=>current.payment_intent='pi_bad');
await reject(()=>items.data[0].price.id='price_1Ulsd0J8wZEvAppjwv5meBPa');
await reject(()=>items.data[0].quantity=2);
await reject(()=>items.data[0].amount_total=1);
await reject(()=>items.has_more=true);
await reject(()=>items.data.push({...items.data[0]}));
await reject(()=>payment.status='requires_payment_method');
await reject(()=>payment.livemode=true);
await reject(()=>payment.amount_received=0);
await reject(()=>payment.amount=1);
await reject(()=>payment.currency='eur');
await reject(()=>payment.metadata.becoming_account_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
await reject(()=>payment.metadata.becoming_plan='monthly');
await reject(()=>payment.latest_charge=null);
await reject(()=>charge.livemode=true);
await reject(()=>charge.payment_intent='pi_anothercharge');
await reject(()=>charge.paid=false);
await reject(()=>charge.status='failed');
await reject(()=>charge.currency='eur');
await reject(()=>charge.amount=1);
await reject(()=>charge.refunded=true);
await reject(()=>charge.amount_refunded=100);
await reject(()=>charge.disputed=true);
fixture('monthly');
current.subscription='sub_bad';
await assert.rejects(()=>verify({sessionId:sid,expectedUserId:user}));
fixture('annual');
const before=reads;
await assert.rejects(()=>verify({sessionId:'cs_live_fake123',expectedUserId:user}));
await assert.rejects(()=>verify({sessionId:sid,expectedUserId:'bad'}));
assert.equal(reads,before,'Untrusted IDs must never query Stripe');
console.log('PASS: synthetic paid Checkout evidence, monthly/annual separation, account/price/amount checks, unpaid/replay-prone claims denied; no entitlement granted or payments.');
