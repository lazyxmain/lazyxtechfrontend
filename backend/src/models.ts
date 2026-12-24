import mongoose,{Schema} from 'mongoose';
const common={timestamps:true};
const c=(name:string)=>'lazytech_'+name;
export const User=mongoose.model('User',new Schema({email:{type:String,unique:true,index:true,required:true},name:String,passwordHash:String,googleId:String,verified:{type:Boolean,default:false},role:{type:String,default:'owner'}},common),c('users'));
export const Website=mongoose.model('Website',new Schema({url:{type:String,required:true,index:true},name:String,active:{type:Boolean,default:true}},common),c('websites'));
export const SEOAudit=mongoose.model('SEOAudit',new Schema({websiteId:Schema.Types.ObjectId,startedAt:Date,completedAt:Date,score:Number,summary:Schema.Types.Mixed,issues:[Schema.Types.Mixed]},common),c('seo_audits'));
export const Keyword=mongoose.model('Keyword',new Schema({keyword:{type:String,index:true},source:String,intent:String,targetUrl:String,active:{type:Boolean,default:true}},common),c('keywords'));
export const KeywordHistory=mongoose.model('KeywordHistory',new Schema({keywordId:Schema.Types.ObjectId,date:Date,averagePosition:Number,clicks:Number,impressions:Number,ctr:Number},common),c('keyword_history'));
export const Blog=mongoose.model('Blog',new Schema({slug:{type:String,unique:true,index:true},title:String,excerpt:String,content:String,status:{type:String,enum:['draft','approved','published'],default:'draft'},publishedAt:Date,seo:Schema.Types.Mixed},common),c('blogs'));
export const Competitor=mongoose.model('Competitor',new Schema({domain:{type:String,unique:true,index:true,required:true},url:String,title:String,description:String,status:{type:String,default:'tracking'},lastCheckedAt:Date,lastError:String},common),c('competitors'));
export const Lead=mongoose.model('Lead',new Schema({name:String,email:String,phone:String,company:String,budget:String,service:String,message:String,sourcePage:String,status:{type:String,default:'new'},createdAt:{type:Date,default:Date.now}},common),c('leads'));
export const Notification=mongoose.model('Notification',new Schema({type:String,title:String,message:String,read:{type:Boolean,default:false},metadata:Schema.Types.Mixed},common),c('notifications'));
export const AutomationSchedule=mongoose.model('AutomationSchedule',new Schema({key:{type:String,unique:true},label:String,cron:String,enabled:{type:Boolean,default:true},lastStartedAt:Date,lastRunAt:Date,lastStatus:{type:String,enum:['running','success','error'],default:'running'},lastError:String,nextRunAt:Date},common),c('automation_schedules'));
export const ActivityLog=mongoose.model('ActivityLog',new Schema({action:String,entity:String,entityId:Schema.Types.ObjectId,metadata:Schema.Types.Mixed},common),c('activity_logs'));
export const Prospect=mongoose.model('Prospect',new Schema({
 businessName:{type:String,required:true,index:true},industry:{type:String,required:true,index:true},
 city:{type:String,required:true,index:true},state:{type:String,default:'Madhya Pradesh'},
 website:String,contactName:String,publicEmail:String,publicPhone:String,
 contactSource:String,sourceUrl:String,sourceType:{type:String,default:'manual'},
 auditStatus:{type:String,enum:['not_started','queued','completed','failed'],default:'not_started'},
 audit:Schema.Types.Mixed,opportunities:[String],recommendedServices:[String],
 leadScore:{type:Number,default:0,min:0,max:100},
 status:{type:String,enum:['new','qualified','drafted','contacted','replied','interested','meeting','won','lost','do_not_contact'],default:'new',index:true},
 emailStatus:{type:String,enum:['not_ready','needs_review','approved','sent','bounced','replied','opted_out'],default:'not_ready'},
 lastContactedAt:Date,nextFollowUpAt:Date,outreachStep:{type:Number,default:0},notes:String,createdBy:String,
 whatsapp:String,instagram:String,
 /** verified = the address was seen on the business's own live website. */
 emailCheck:{type:String,enum:['unchecked','verified','unverified'],default:'unchecked'},emailCheckedAt:Date,
 lastReply:{type:new Schema({from:String,snippet:String,at:Date,kind:String},{_id:false}),default:undefined}
},common),c('prospects'));
Prospect.schema.index({businessName:1,city:1},{unique:true});

export const AutomationReport=mongoose.model('AutomationReport',new Schema({workflowName:{type:String,default:'LazyXTech n8n automation'},reportDate:{type:Date,default:Date.now,index:true},status:{type:String,default:'success'},summary:String,payload:Schema.Types.Mixed,executionId:String,executionUrl:String},common),c('automation_reports'));

export const OutreachLog=mongoose.model('OutreachLog',new Schema({prospectId:{type:Schema.Types.ObjectId,index:true},email:{type:String,index:true},businessName:String,step:{type:Number,default:0},subject:String,body:String,status:{type:String,enum:['pending','approved','skipped','sent','failed','preview'],index:true},error:String,messageId:String,day:{type:String,index:true},sentAt:Date,approvedAt:Date,source:String,priority:Number},common),c('outreach_logs'));
/** Never email these again: unsubscribes, bounces, and addresses or domains blocked by hand. */
export const Suppression=mongoose.model('Suppression',new Schema({value:{type:String,unique:true,index:true},kind:{type:String,enum:['email','domain'],default:'email'},reason:String},common),c('suppressions'));
export const Setting=mongoose.model('Setting',new Schema({key:{type:String,unique:true,index:true},value:Schema.Types.Mixed},common),c('settings'));
export const InstaPost=mongoose.model('InstaPost',new Schema({kind:{type:String,enum:['post','reel']},topic:String,caption:String,media:[String],status:{type:String,enum:['publishing','published','failed'],index:true},igMediaId:String,permalink:String,error:String,publishedAt:Date},common),c('insta_posts'));
export const LinkedInPost=mongoose.model('LinkedInPost',new Schema({topic:String,text:String,imageUrl:String,status:{type:String,enum:['publishing','published','failed'],index:true},postUrn:String,permalink:String,error:String,publishedAt:Date},common),c('linkedin_posts'));
/** Daily LinkedIn prospects with a DM draft. Sent by hand only (never automated). */
export const LinkedInLead=mongoose.model('LinkedInLead',new Schema({day:{type:String,index:true},businessName:String,industry:String,city:String,country:String,website:String,problems:[String],score:Number,linkedinSearch:String,companySearch:String,dm:String,status:{type:String,enum:['new','sent','replied','skipped'],default:'new',index:true}},common),c('linkedin_leads'));
/** Daily sales list: weak-site businesses with WhatsApp / Instagram drafts. Sent by hand only (never automated). */
export const SalesLead=mongoose.model('SalesLead',new Schema({day:{type:String,index:true},prospectId:{type:Schema.Types.ObjectId,unique:true,index:true},businessName:String,industry:String,city:String,phone:String,whatsapp:String,instagram:String,email:String,website:String,mapUrl:String,need:String,problems:[String],score:Number,messages:Schema.Types.Mixed,status:{type:String,enum:['new','sent','replied','interested','won','not_interested','skipped'],default:'new',index:true},channel:String,sentAt:Date,followUpAt:Date,followUps:{type:Number,default:0},notes:String},common),c('sales_leads'));
/** One row per day: our Google position for each target keyword (SEO agent). */
export const SeoRankDay=mongoose.model('SeoRankDay',new Schema({day:{type:String,unique:true,index:true},rows:[Schema.Types.Mixed]},common),c('seo_rank_days'));
