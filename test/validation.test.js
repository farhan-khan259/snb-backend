import test from 'node:test';
import assert from 'node:assert/strict';
import {validateApplication} from '../src/validation.js';
const valid={fullName:'Demo Applicant',iqama:'2123456788',basicSalary:5000,mobile:'+966501234567',country:'SA',language:'en',requestId:'b43cf2ab-54ad-4bde-a55e-58be221b5880'};
test('valid request and allow-listed fields',()=>{const result=validateApplication({...valid,unexpected:1});assert.equal(result?.mobile,valid.mobile);assert.equal(result?.unexpected,undefined);});
test('accepts both application types and defaults existing clients to personal loan',()=>{assert.equal(validateApplication(valid)?.productType,'personal-loan');assert.equal(validateApplication({...valid,productType:'credit-card'})?.productType,'credit-card');});
test('Arabic name',()=>assert.ok(validateApplication({...valid,fullName:'محمد أحمد',language:'ar'})));
test('reject invalid fields',()=>{for(const bad of [{iqama:'2123456789'},{iqama:'123456789'},{basicSalary:-1},{basicSalary:1.001},{mobile:'123'},{country:'GB'},{fullName:'<script>'},{requestId:'abc'},{language:'xx'},{productType:'unsupported'},{productType:null}])assert.equal(validateApplication({...valid,...bad}),null);});
