import { Application } from './model.js';
import { makeTelegramMessage } from './core.js';

const deliverableStatus={$in:['pending','failed']};
const legacyOrUnsetStatus={$exists:false};

export async function sendApplicationNotification(reference,settings){
 // Atomically claim a notification so concurrent requests and retries cannot send it twice.
 const application=await Application.findOneAndUpdate({reference,$or:[{telegramStatus:deliverableStatus},{telegramStatus:legacyOrUnsetStatus}]},{$set:{telegramStatus:'sending',telegramClaimedAt:new Date()}},{new:true});
 if(!application)return false;
 try{
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),settings.telegram.timeoutMs);
  let response;
  try{
   response=await fetch('https://api.telegram.org/bot'+settings.telegram.botToken+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:settings.telegram.chatId,text:makeTelegramMessage(application)}),signal:controller.signal});
  }finally{clearTimeout(timeout);}
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result?.ok)throw new Error('Telegram API rejected the notification');
 }catch(error){
  // Do not log the token, chat ID, or applicant data.
  console.error('Telegram delivery failed for '+reference+':',error.name);
  await Application.updateOne({reference,telegramStatus:'sending'},{$set:{telegramStatus:'failed'}});
  return false;
 }
 await Application.updateOne({reference,telegramStatus:'sending'},{$set:{telegramStatus:'sent',telegramSentAt:new Date()}});
 return true;
}
