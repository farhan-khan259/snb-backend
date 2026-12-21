import { randomBytes } from 'node:crypto';
export function generateReference(){return 'FIN-'+randomBytes(8).toString('hex').toUpperCase();}
export const escapeHtml = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function makeEmail(application){
 const {reference,fullName,iqama,basicSalary,mobile,createdAt,language}=application;
 const productType=application.productType==='credit-card'?'Credit card inquiry':'Personal loan inquiry';
 const amount=new Intl.NumberFormat('en-SA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(basicSalary)+' SAR';
 const date=new Date(createdAt).toISOString();
 const fields=[['Application reference',reference],['Product type',productType],['Full name',fullName],['Iqama number',iqama||'Not provided'],['Basic salary',amount],['Mobile number',mobile],['Language',language==='ar'?'Arabic':'English'],['Submitted (UTC)',date],['Status','New inquiry']];
 const html='<div style="font-family:Arial,sans-serif;background:#f2f7f4;padding:24px;color:#183c32"><div style="max-width:620px;margin:auto;background:#fff;border:1px solid #dfece4;border-radius:12px;overflow:hidden"><div style="background:#075344;color:#fff;padding:24px"><h1 style="font-size:23px;margin:0 0 8px">'+escapeHtml(productType)+'</h1><p style="margin:0">New application received</p></div><div style="padding:24px"><table style="width:100%;border-collapse:collapse;font-size:14px">'+fields.map(([k,v])=>'<tr><th scope="row" style="text-align:left;padding:12px 8px;border-bottom:1px solid #e4ede7">'+escapeHtml(k)+'</th><td style="padding:12px 8px;border-bottom:1px solid #e4ede7">'+escapeHtml(v)+'</td></tr>').join('')+'</table><p style="font-size:12px;color:#60756e;line-height:1.6">This notification contains the complete inquiry details. Restrict access to this mailbox to authorized staff only.</p></div></div></div>';
 return {subject:productType+' | '+reference,html,text:fields.map(([k,v])=>k+': '+v).join('\n')+'\nContains complete inquiry details. Restrict mailbox access to authorized staff only.'};
}
