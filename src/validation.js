import { getCountries, parsePhoneNumberFromString } from 'libphonenumber-js/max';
const countries=new Set(getCountries());
function isValidIqama(iqama){
 if(!/^[12]\d{9}$/.test(iqama))return false;
 const sum=[...iqama].reduce((total,digit,index)=>{
  let value=Number(digit);
  if(index%2===0)value=value*2>9?value*2-9:value*2;
  return total+value;
 },0);
 return sum%10===0;
}
export function validateApplication(body){
 if(!body||typeof body!=='object'||Array.isArray(body))return null;
 const {fullName,iqama,basicSalary,mobile,country,language,requestId}=body;
 const productType=body.productType===undefined?'personal-loan':body.productType;
 if(!['personal-loan','credit-card'].includes(productType))return null;
 if(typeof fullName!=='string'||fullName.length>150)return null;
 const name=fullName.trim().replace(/\s+/gu,' ');
 if(name.length<2||name.length>100||!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’\-]*$/u.test(name))return null;
 if(typeof iqama!=='string'||!isValidIqama(iqama))return null;
 if(typeof basicSalary!=='number'||!Number.isFinite(basicSalary)||basicSalary<=0||basicSalary>10000000||Math.abs(basicSalary*100-Math.round(basicSalary*100))>0.00001)return null;
 if(typeof mobile!=='string'||!/^\+[1-9]\d{6,14}$/.test(mobile)||!countries.has(country))return null;
 const phone=parsePhoneNumberFromString(mobile);
 if(!phone?.isValid()||phone.country!==country||!['MOBILE','FIXED_LINE_OR_MOBILE'].includes(phone.getType()))return null;
 if(!['en','ar'].includes(language)||typeof requestId!=='string'||! /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))return null;
 return {fullName:name,iqama,basicSalary,mobile:phone.number,country,language,requestId,productType};
}
