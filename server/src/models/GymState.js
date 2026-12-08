import mongoose from "mongoose";
const schema=new mongoose.Schema({key:{type:String,default:"primary",unique:true},data:{type:mongoose.Schema.Types.Mixed,required:true}},{timestamps:true,minimize:false});
export default mongoose.model("GymState",schema);
