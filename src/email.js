import nodemailer from 'nodemailer';
import { Application } from './model.js';
import { makeEmail } from './core.js';
export function createMailer(settings){return nodemailer.createTransport(settings.smtp);}
export async function sendApplicationNotification(reference,mailer,settings){
 // Atomic claim avoids simultaneous duplicate sends. SMTP cannot guarantee exactly-once delivery.
 const application=await Application.findOneAndUpdate({reference,emailStatus:{$in:['pending','failed']}},{$set:{emailStatus:'sending',emailClaimedAt:new Date()}},{new:true});
 if(!application)return false;
 try{
  const result=await mailer.sendMail({from:settings.from,to:settings.to,...makeEmail(application)});
  if(!result.accepted?.length)throw new Error('Recipient rejected');
 }catch(error){
  // Keep diagnostics useful without logging credentials or submitted fields.
  console.error('Email delivery failed for '+reference+':',error.responseCode||error.code||error.name,error.message);
  await Application.updateOne({reference,emailStatus:'sending'},{$set:{emailStatus:'failed'}});
  return false;
 }
 await Application.updateOne({reference,emailStatus:'sending'},{$set:{emailStatus:'sent',emailSentAt:new Date()}});
 return true;
}
