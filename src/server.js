import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { config } from './config.js';
import { validateApplication } from './validation.js';
import { generateReference } from './core.js';
import { Application,connectDatabase } from './model.js';
import { createMailer,sendApplicationNotification } from './email.js';
const settings=config();
const demoRecords=new Map();
let mailer;
if(!settings.demo){await connectDatabase(settings);mailer=createMailer(settings);}
const app=express();
app.disable('x-powered-by');
app.set('trust proxy',settings.trustProxy);
app.use(helmet());
app.use(cors({origin:(origin,callback)=>callback(null,!origin||settings.origins.includes(origin)),methods:['GET','POST'],allowedHeaders:['Content-Type']}));
app.use(express.json({limit:'8kb'}));
app.use('/api',(_,res,next)=>{res.set('Cache-Control','no-store');next();});
app.get('/api/health',(_,res)=>{
 const ready=settings.demo||mongoose.connection.readyState===1;
 res.status(ready?200:503).json({status:ready?'ok':'unavailable',mode:settings.demo?'demo':'live'});
});
app.post('/api/applications',rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'RATE_LIMIT'}}),async(req,res)=>{
 if(!req.is('application/json'))return res.status(415).json({error:'UNSUPPORTED_MEDIA_TYPE'});
 const data=validateApplication(req.body);
 if(!data)return res.status(400).json({error:'INVALID_APPLICATION'});
 if(settings.demo){
  // Demo stores only request IDs and generated references in memory, never personal details.
  if(demoRecords.size>=1000&&!demoRecords.has(data.requestId))return res.status(503).json({error:'DEMO_LIMIT'});
  if(!demoRecords.has(data.requestId))demoRecords.set(data.requestId,generateReference());
  return res.status(201).json({reference:demoRecords.get(data.requestId)});
 }
 let record;
 try{
  record=await Application.create({...data,reference:generateReference(),expiresAt:new Date(Date.now()+settings.retentionDays*86400000)});
 }catch(error){
  if(error.code!==11000)throw error;
  record=await Application.findOne({requestId:data.requestId});
  if(!record)throw error;
  return res.status(200).json({reference:record.reference});
 }
 // A successful submission means MongoDB has accepted it. Notification state is tracked independently.
 res.status(201).json({reference:record.reference});
 sendApplicationNotification(record.reference,mailer,settings).then(sent=>{if(!sent)console.warn('Email not confirmed for '+record.reference+'; inspect notification status.');}).catch(()=>console.error('Notification update failed for '+record.reference));
});
app.use((_,res)=>res.status(404).json({error:'NOT_FOUND'}));
app.use((err,req,res,next)=>{
 if(res.headersSent)return next(err);
 const status=err.type==='entity.too.large'?413:err instanceof SyntaxError?400:500;
 if(status===500)console.error('Internal application error:',err.name);
 res.status(status).json({error:status===500?'SERVER_ERROR':'INVALID_REQUEST'});
});
const server=app.listen(settings.port,settings.host,()=>console.log('Finance inquiry API ready on '+settings.host+':'+settings.port+' ('+(settings.demo?'demo':'live')+')'));
const shutdown=()=>server.close(async()=>{mailer?.close();await mongoose.disconnect();process.exit(0);});
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
