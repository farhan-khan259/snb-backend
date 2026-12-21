import { randomBytes } from 'node:crypto';
export function generateReference(){return 'FIN-'+randomBytes(8).toString('hex').toUpperCase();}
const labels={reference:'Application reference',productType:'Product type',fullName:'Full name',iqama:'Iqama number',basicSalary:'Basic salary',mobile:'Mobile number',country:'Country',language:'Language'};
const internalFields=new Set(['_id','id','__v','requestId','telegramStatus','telegramClaimedAt','telegramSentAt','expiresAt','createdAt','updatedAt']);
function displayValue(key,value){
 if(key==='productType')return value==='credit-card'?'Credit card inquiry':'Personal loan inquiry';
 if(key==='basicSalary')return new Intl.NumberFormat('en-SA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+' SAR';
 if(key==='language')return value==='ar'?'Arabic':'English';
 if(value instanceof Date)return value.toISOString();
 return String(value);
}
function displayLabel(key){return labels[key]||key.replace(/([A-Z])/g,' $1').replace(/^./,letter=>letter.toUpperCase());}
export function makeTelegramMessage(application){
 const values=typeof application.toObject==='function'?application.toObject():application;
 const fields=Object.entries(values).filter(([key,value])=>!internalFields.has(key)&&value!==undefined&&value!==null&&value!=='').map(([key,value])=>[displayLabel(key),displayValue(key,value)]);
 const submittedAt=new Date(values.createdAt||Date.now());
 const text=['🔔 NEW FORM SUBMISSION','','📋 Form Details','',...fields.map(([label,value])=>label+': '+value),'','📅 Date: '+submittedAt.toISOString().slice(0,10),'⏰ Time: '+submittedAt.toISOString().slice(11,19)+' UTC'].join('\n');
 if(text.length>4096)throw new Error('Telegram message exceeds the 4096-character limit');
 return text;
}
