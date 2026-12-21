export function config(){
 const env=process.env;
 const demo=env.DEMO_MODE==='true';
 const host=env.HOST||'127.0.0.1';
 if(demo&&(env.NODE_ENV==='production'||!['127.0.0.1','localhost','::1'].includes(host)))throw new Error('Demo mode is limited to loopback development.');
 if(!demo){
  for(const name of ['MONGODB_URI','TELEGRAM_BOT_TOKEN','TELEGRAM_CHAT_ID'])if(!env[name])throw new Error('Missing configuration: '+name);
 }
 const retentionDays=Number(env.RETENTION_DAYS||90);
 if(!Number.isInteger(retentionDays)||retentionDays<1||retentionDays>3650)throw new Error('Invalid RETENTION_DAYS');
 const port=Number(env.PORT||5000);
 if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid port');
 const trustProxy=Number(env.TRUST_PROXY||0);
 if(!Number.isInteger(trustProxy)||trustProxy<0||trustProxy>5)throw new Error('Invalid TRUST_PROXY');
 if(!demo&&(!/^-?\d+$/.test(env.TELEGRAM_CHAT_ID)||env.TELEGRAM_BOT_TOKEN.length>256))throw new Error('Invalid Telegram configuration');
 return {demo,host,port,retentionDays,trustProxy,mongoUri:env.MONGODB_URI,origins:(env.FRONTEND_ORIGINS||'http://localhost:5173,http://127.0.0.1:5173').split(',').map(s=>s.trim()).filter(Boolean),telegram:{botToken:env.TELEGRAM_BOT_TOKEN,chatId:env.TELEGRAM_CHAT_ID,timeoutMs:10000}};
}
