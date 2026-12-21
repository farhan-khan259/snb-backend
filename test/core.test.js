import test from 'node:test';
import assert from 'node:assert/strict';
import {generateReference,makeTelegramMessage} from '../src/core.js';
test('reference is opaque and unique',()=>{const refs=Array.from({length:500},generateReference);assert.equal(new Set(refs).size,500);assert.ok(refs.every(x=>/^FIN-[A-F0-9]{16}$/.test(x)));});
test('Telegram message contains complete inquiry details',()=>{
 const message=makeTelegramMessage({reference:'FIN-ABC123',fullName:'Demo Applicant',iqama:'2123456788',basicSalary:5000,mobile:'+966500000123',country:'SA',preferredContact:'WhatsApp',createdAt:'2026-01-01T00:00:00Z',language:'ar'});
 for(const value of ['FIN-ABC123','Demo Applicant','2123456788','+966500000123','5,000.00 SAR','Country: SA','Preferred Contact: WhatsApp','2026-01-01','00:00:00 UTC'])assert.ok(message.includes(value));
});
test('Telegram message identifies the selected application type',()=>{
 const message=makeTelegramMessage({reference:'FIN-ABC123',fullName:'Demo Applicant',basicSalary:5000,mobile:'+966500000123',createdAt:'2026-01-01T00:00:00Z',language:'en',productType:'credit-card'});
 assert.ok(message.includes('Product type: Credit card inquiry'));
});
