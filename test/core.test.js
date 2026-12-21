import test from 'node:test';
import assert from 'node:assert/strict';
import {generateReference,escapeHtml,makeEmail} from '../src/core.js';
test('reference is opaque and unique',()=>{const refs=Array.from({length:500},generateReference);assert.equal(new Set(refs).size,500);assert.ok(refs.every(x=>/^FIN-[A-F0-9]{16}$/.test(x)));});
test('HTML is escaped',()=>assert.equal(escapeHtml('<&"'), '&lt;&amp;&quot;'));
test('email contains complete inquiry details',()=>{
 const email=makeEmail({reference:'FIN-ABC123',fullName:'Demo Applicant',iqama:'2123456788',basicSalary:5000,mobile:'+966500000123',createdAt:'2026-01-01T00:00:00Z',language:'ar'});
 for(const value of [email.html,email.text]){assert.ok(value.includes('FIN-ABC123'));assert.ok(value.includes('Demo Applicant'));assert.ok(value.includes('2123456788'));assert.ok(value.includes('+966500000123'));assert.ok(value.includes('5,000.00 SAR'));}
});
test('email identifies the selected application type',()=>{
 const email=makeEmail({reference:'FIN-ABC123',fullName:'Demo Applicant',basicSalary:5000,mobile:'+966500000123',createdAt:'2026-01-01T00:00:00Z',language:'en',productType:'credit-card'});
 assert.ok(email.subject.startsWith('Credit card inquiry'));
 assert.ok(email.text.includes('Product type: Credit card inquiry'));
});
