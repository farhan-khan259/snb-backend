import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 reference:{type:String,required:true,unique:true},requestId:{type:String,required:true,unique:true,select:false},
 productType:{type:String,enum:['personal-loan','credit-card'],required:true,default:'personal-loan'},
 fullName:{type:String,required:true,maxlength:100}, iqama:{type:String,required:true,match:/^[12]\d{9}$/}, basicSalary:{type:Number,required:true,min:0.01,max:10000000},
 mobile:{type:String,required:true}, country:{type:String,required:true}, language:{type:String,enum:['en','ar'],required:true},
 telegramStatus:{type:String,enum:['pending','sending','sent','failed'],default:'pending',index:true},telegramClaimedAt:Date,telegramSentAt:Date,
 expiresAt:{type:Date,required:true}
},{timestamps:true,strict:'throw',versionKey:false});
schema.index({expiresAt:1},{expireAfterSeconds:0});
export const Application=mongoose.model('Application',schema);
export async function connectDatabase(settings){
 await mongoose.connect(settings.mongoUri,{serverSelectionTimeoutMS:10000});
 await Application.init();
}
