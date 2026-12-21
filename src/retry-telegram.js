import mongoose from 'mongoose';
import {config} from './config.js';
import {Application,connectDatabase} from './model.js';
import {sendApplicationNotification} from './telegram.js';
const settings=config();
if(settings.demo)throw new Error('Telegram retry is unavailable in demo mode.');
await connectDatabase(settings);
try{
 const records=await Application.find({$or:[{telegramStatus:{$in:['pending','failed']}},{telegramStatus:{$exists:false}}]}).sort({createdAt:1}).limit(100).select('reference');
 let sent=0;
 for(const {reference} of records)if(await sendApplicationNotification(reference,settings))sent++;
 console.log('Confirmed Telegram deliveries: '+sent+' / '+records.length);
 const stuck=await Application.countDocuments({telegramStatus:'sending',telegramClaimedAt:{$lt:new Date(Date.now()-600000)}});
 if(stuck)console.warn(stuck+' interrupted Telegram deliveries require manual reconciliation before resetting to failed.');
}finally{await mongoose.disconnect();}
