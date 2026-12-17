import mongoose from 'mongoose';
import {config} from './config.js';
import {Application,connectDatabase} from './model.js';
import {createMailer,sendApplicationNotification} from './email.js';
const settings=config();
if(settings.demo)throw new Error('Email retry is unavailable in demo mode.');
await connectDatabase(settings);
const mailer=createMailer(settings);
try{
 const records=await Application.find({emailStatus:{$in:['pending','failed']}}).sort({createdAt:1}).limit(100).select('reference');
 let sent=0;
 for(const {reference} of records)if(await sendApplicationNotification(reference,mailer,settings))sent++;
 console.log('Confirmed sent: '+sent+' / '+records.length);
 const stuck=await Application.countDocuments({emailStatus:'sending',emailClaimedAt:{$lt:new Date(Date.now()-600000)}});
 if(stuck)console.warn(stuck+' interrupted sends require manual reconciliation with SMTP activity before resetting to failed.');
}finally{mailer.close();await mongoose.disconnect();}
