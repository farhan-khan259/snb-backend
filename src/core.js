import { randomBytes } from 'node:crypto';
export function generateReference(){return 'FIN-'+randomBytes(8).toString('hex').toUpperCase();}
export const escapeHtml = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function maskName(name){return name.trim().split(/\s+/u).map(part=>Array.from(part)[0]+'•••').join(' ');}
export function maskPhone(number){return '••••••'+number.slice(-4);}
export function maskIqama(iqama){return '••••••'+iqama.slice(-4);}
export function makeEmail(application){
 const {reference,fullName,iqama,basicSalary,mobile,createdAt,language}=application;
 const amount=new Intl.NumberFormat('en-SA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(basicSalary)+' SAR';
 const date=new Date(createdAt).toISOString();
 const fields=[['Application reference',reference],['Full name',maskName(fullName)],['Iqama number',iqama?maskIqama(iqama):'Not provided'],['Basic salary',amount],['Mobile number',maskPhone(mobile)],['Language',language==='ar'?'Arabic':'English'],['Submitted (UTC)',date],['Status','New inquiry']];
 const html='<div style="font-family:Arial,sans-serif;background:#f2f7f4;padding:24px;color:#183c32"><div style="max-width:620px;margin:auto;background:#fff;border:1px solid #dfece4;border-radius:12px;overflow:hidden"><div style="background:#075344;color:#fff;padding:24px"><h1 style="font-size:23px;margin:0 0 8px">General Finance Inquiry</h1><p style="margin:0">New application received</p></div><div style="padding:24px"><table style="width:100%;border-collapse:collapse;font-size:14px">'+fields.map(([k,v])=>'<tr><th scope="row" style="text-align:left;padding:12px 8px;border-bottom:1px solid #e4ede7">'+escapeHtml(k)+'</th><td style="padding:12px 8px;border-bottom:1px solid #e4ede7">'+escapeHtml(v)+'</td></tr>').join('')+'</table><p style="font-size:12px;color:#60756e;line-height:1.6">Contact details are masked for privacy. Authorized staff can retrieve the record from the protected database using the application reference.</p></div></div></div>';
 return {subject:'New finance inquiry | '+reference,html,text:fields.map(([k,v])=>k+': '+v).join('\n')+'\nContact details are masked for privacy.'};
}
