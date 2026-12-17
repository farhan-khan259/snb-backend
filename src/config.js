export function config(){
 const env=process.env;
 const demo=env.DEMO_MODE==='true';
 const host=env.HOST||'127.0.0.1';
 if(demo&&(env.NODE_ENV==='production'||!['127.0.0.1','localhost','::1'].includes(host)))throw new Error('Demo mode is limited to loopback development.');
 if(!demo){
  for(const name of ['MONGODB_URI','SMTP_USER','SMTP_PASS','MAIL_FROM_EMAIL','MAIL_TO_EMAIL'])if(!env[name])throw new Error('Missing configuration: '+name);
 }
 const retentionDays=Number(env.RETENTION_DAYS||90);
 if(!Number.isInteger(retentionDays)||retentionDays<1||retentionDays>3650)throw new Error('Invalid RETENTION_DAYS');
 const port=Number(env.PORT||5000), smtpPort=Number(env.SMTP_PORT||587);
 if(!Number.isInteger(port)||port<1||port>65535||![465,587,2525].includes(smtpPort))throw new Error('Invalid port');
 const trustProxy=Number(env.TRUST_PROXY||0);
 if(!Number.isInteger(trustProxy)||trustProxy<0||trustProxy>5)throw new Error('Invalid TRUST_PROXY');
 return {demo,host,port,retentionDays,trustProxy,mongoUri:env.MONGODB_URI,origins:(env.FRONTEND_ORIGINS||'http://localhost:5173,http://127.0.0.1:5173').split(',').map(s=>s.trim()).filter(Boolean),smtp:{host:env.SMTP_HOST||'smtp-relay.brevo.com',port:smtpPort,secure:smtpPort===465,requireTLS:smtpPort!==465,auth:{user:env.SMTP_USER,pass:env.SMTP_PASS},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000},from:{name:env.MAIL_FROM_NAME||'Wadi Horizon',address:env.MAIL_FROM_EMAIL},to:env.MAIL_TO_EMAIL};
}
