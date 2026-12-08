import mongoose from "mongoose";
const schema=new mongoose.Schema({
 memberId:{type:String,unique:true,sparse:true,index:true},name:{type:String,required:true,trim:true},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},phone:{type:String,default:""},
 passwordHash:{type:String,required:true,select:false},role:{type:String,enum:["admin","member"],default:"member"},
 token:{type:String,unique:true,sparse:true},tier:{type:String,enum:["Basic","Pro","Elite"],default:"Basic"},
 goal:{type:String,default:"General wellness"},joined:{type:String,default:()=>new Date().toISOString().slice(0,10)},
 expiry:{type:String,default:""},status:{type:String,enum:["Active","Expired","Suspended"],default:"Active"},
 trainer:{type:String,default:"Unassigned"},weight:{type:Number,default:70},streak:{type:Number,default:0}
},{timestamps:true});
schema.methods.toPublic=function(){const x=this.toObject();delete x.passwordHash;delete x.__v;return x};
export default mongoose.model("User",schema);
