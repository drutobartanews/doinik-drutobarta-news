import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";
const $=id=>document.getElementById(id);
const configured=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("PASTE_")&&!SUPABASE_ANON_KEY.includes("PASTE_");
let db=null,editing=null;
function msg(id,t,err=false){$(id).textContent=t;$(id).className="status "+(err?"error":"");}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function bnDate(s){return new Date(s).toLocaleDateString("bn-BD",{day:"numeric",month:"short",year:"numeric"});}
function showUser(user){$("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");$("whoami").textContent=user.email||"";loadNews();loadLiveSettings();}
async function init(){if(!configured){msg("loginMsg","প্রথমে config.js-এ Supabase URL ও anon key বসান, তারপর SETUP.md অনুসরণ করুন।",true);$("loginForm").querySelector("button").disabled=true;return;}db=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data:{session}}=await db.auth.getSession();if(session)showUser(session.user);db.auth.onAuthStateChange((_event,session)=>{if(session)showUser(session.user);else{$("dashboard").classList.add("hidden");$("loginPanel").classList.remove("hidden");}});}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();msg("loginMsg","লগইন হচ্ছে...");const {error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});msg("loginMsg",error?error.message:"লগইন সফল",!!error);});
$("logout").addEventListener("click",async()=>{await db.auth.signOut();});
async function uploadNewsImage(file){
 if(!file)return null;
 const allowed=["image/jpeg","image/png","image/webp","image/gif"];
 if(!allowed.includes(file.type))throw new Error("শুধু JPG, PNG, WEBP বা GIF ছবি আপলোড করা যাবে।");
 if(file.size>5*1024*1024)throw new Error("ছবির সাইজ ৫ MB-এর বেশি। ছোট ছবি নির্বাচন করুন।");
 const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}[file.type];
 const path=`${Date.now()}-${crypto.randomUUID()}.${ext}`;
 const {error}=await db.storage.from("news-images").upload(path,file,{contentType:file.type,upsert:false});
 if(error)throw new Error("ছবি আপলোড হয়নি: "+error.message);
 return db.storage.from("news-images").getPublicUrl(path).data.publicUrl;
}
function reset(){editing=null;$("newsForm").reset();$("imageFile").value="";$("imageUploadMsg").textContent="URL অথবা একটি ছবি দিন। দুটো দিলে URL ব্যবহার হবে।";$("newsId").value="";$("author").value="দ্রুতবার্তা নিউজ ডেস্ক";$("formTitle").textContent="নতুন সংবাদ প্রকাশ";$("saveBtn").textContent="প্রকাশ করুন";msg("formMsg","");}
$("resetBtn").addEventListener("click",reset);
$("newsForm").addEventListener("submit",async e=>{e.preventDefault();if(!db)return;try{const manualUrl=$("image").value.trim();const selectedFile=$("imageFile").files[0];const uploadedUrl=manualUrl?null:await uploadNewsImage(selectedFile);$("imageUploadMsg").textContent=manualUrl?"দেওয়া Image URL ব্যবহার হবে।":(uploadedUrl?"ছবি আপলোড হয়েছে।":"কোনো ছবি দেওয়া হয়নি।");const payload={title:$("title").value.trim(),category:$("category").value,author:$("author").value.trim(),excerpt:$("excerpt").value.trim(),content:$("body").value.trim(),image_url:manualUrl||uploadedUrl||null,is_breaking:$("breaking").checked,is_featured:$("featured").checked,status:"published",updated_at:new Date().toISOString()};
$("saveBtn").disabled=true;msg("formMsg","সংরক্ষণ হচ্ছে...");
let result=editing?await db.from("news").update(payload).eq("id",editing):await db.from("news").insert(payload);
$("saveBtn").disabled=false;if(result.error){msg("formMsg",result.error.message,true);return;}msg("formMsg","সংবাদ সফলভাবে প্রকাশিত হয়েছে।");reset();await loadNews();}catch(err){msg("formMsg",err.message||String(err),true);$("saveBtn").disabled=false;}});
async function loadNews(){const {data,error}=await db.from("news").select("*").order("created_at",{ascending:false});if(error){$("adminNews").textContent=error.message;return;}const rows=data||[];$("totalCount").textContent=rows.length;$("publishedCount").textContent=rows.filter(x=>x.status==="published").length;$("draftCount").textContent=rows.filter(x=>x.status==="draft").length;$("adminNews").innerHTML=rows.map(n=>`<div class="admin-news-item"><div><b>${esc(n.title)}</b><small>${esc(n.category)} · ${bnDate(n.created_at)} · ${n.status==="draft"?"ড্রাফট":"প্রকাশিত"}</small></div><div class="item-actions"><button data-edit="${n.id}" class="secondary">সম্পাদনা</button><button data-delete="${n.id}" class="danger">মুছুন</button></div></div>`).join("")||"<p>এখনো কোনো সংবাদ যোগ করা হয়নি।</p>";}
$("adminNews").addEventListener("click",async e=>{const edit=e.target.closest("[data-edit]");const del=e.target.closest("[data-delete]");if(edit){const {data,error}=await db.from("news").select("*").eq("id",edit.dataset.edit).single();if(error){msg("formMsg",error.message,true);return;}editing=data.id;$("newsId").value=data.id;$("title").value=data.title;$("category").value=data.category;$("author").value=data.author||"";$("excerpt").value=data.excerpt||"";$("body").value=data.content;$("image").value=data.image_url||"";$("imageFile").value="";$("breaking").checked=!!data.is_breaking;$("featured").checked=!!data.is_featured;$("formTitle").textContent="সংবাদ সম্পাদনা";$("saveBtn").textContent="পরিবর্তন সংরক্ষণ";window.scrollTo({top:0,behavior:"smooth"});}if(del){if(!confirm("এই সংবাদটি স্থায়ীভাবে মুছে ফেলবেন?"))return;const {error}=await db.from("news").delete().eq("id",del.dataset.delete);if(error)alert(error.message);else loadNews();}});
$("refresh").addEventListener("click",loadNews);
init();


// Live TV settings are stored in Supabase so every visitor sees the same stream.
async function loadLiveSettings(){
 const {data,error}=await db.from("site_settings").select("platform,stream_url,is_live").eq("id","live").maybeSingle();
 if(error){msg("liveMsg","লাইভ সেটিংস পড়া যায়নি: "+error.message,true);return;}
 if(data){$("livePlatform").value=data.platform||"youtube";$("liveUrl").value=data.stream_url||"";$("liveEnabled").checked=!!data.is_live;}
}
$("liveForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!db)return;
 const url=$("liveUrl").value.trim();let parsed;try{parsed=new URL(url);}catch{msg("liveMsg","সঠিক ভিডিও লিংক দিন।",true);return;}
 const host=parsed.hostname.toLowerCase().replace(/^www\./,"");
 const platform=$("livePlatform").value;
 const valid=platform==="youtube"?(host==="youtube.com"||host==="m.youtube.com"||host==="youtu.be"):(host==="facebook.com"||host.endsWith(".facebook.com")||host==="fb.watch");
 if(!valid){msg("liveMsg",platform==="youtube"?"YouTube-এর ভিডিও বা Live লিংক দিন।":"Facebook-এর পাবলিক Live লিংক দিন।",true);return;}
 $("liveSaveBtn").disabled=true;msg("liveMsg","সংরক্ষণ হচ্ছে...");
 const {error}=await db.from("site_settings").upsert({id:"live",platform,stream_url:url,is_live:$("liveEnabled").checked,updated_at:new Date().toISOString()},{onConflict:"id"});
 $("liveSaveBtn").disabled=false;
 if(error){msg("liveMsg",error.message,true);return;}
 msg("liveMsg",$("liveEnabled").checked?"লাইভ সেটিংস সংরক্ষিত। ওয়েবসাইটে লাইভ চালু হয়েছে।":"লাইভ সেটিংস সংরক্ষিত। ওয়েবসাইটে লাইভ বন্ধ আছে।");
});


// Video news manager: stores only public YouTube/Facebook links (no paid file storage).
function videoEmbed(platform,url){
 let u;try{u=new URL(url);}catch{return null;}
 const host=u.hostname.toLowerCase().replace(/^www\./,"");
 if(platform==="youtube"){
  let id="";if(host==="youtu.be")id=u.pathname.split("/").filter(Boolean)[0]||"";
  else if(host==="youtube.com"||host==="m.youtube.com"||host==="youtube-nocookie.com"){const parts=u.pathname.split("/").filter(Boolean);if(u.searchParams.get("v"))id=u.searchParams.get("v");else if(["live","embed","shorts"].includes(parts[0]))id=parts[1]||"";}
  return id?{embed:`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`,thumb:`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`}:null;
 }
 if(platform==="facebook"&&(host==="facebook.com"||host.endsWith(".facebook.com")||host==="fb.watch")){return {embed:`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`,thumb:""};}
 return null;
}
function resetVideo(){editingVideo=null;$("videoForm").reset();$("videoId").value="";$("videoSaveBtn").textContent="ভিডিও প্রকাশ করুন";msg("videoMsg","");}
let editingVideo=null;
$("videoResetBtn").addEventListener("click",resetVideo);
$("videoForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!db)return;
 const platform=$("videoPlatform").value,url=$("videoUrl").value.trim();const parsed=videoEmbed(platform,url);
 if(!parsed){msg("videoMsg",platform==="youtube"?"সঠিক YouTube ভিডিও লিংক দিন।":"সঠিক Facebook ভিডিও লিংক দিন।",true);return;}
 const payload={title:$("videoTitle").value.trim(),category:$("videoCategory").value,platform,video_url:url,description:$("videoDescription").value.trim(),thumbnail_url:$("videoThumbnail").value.trim()||parsed.thumb||null,status:$("videoStatus").value,updated_at:new Date().toISOString()};
 $("videoSaveBtn").disabled=true;msg("videoMsg","সংরক্ষণ হচ্ছে...");
 const result=editingVideo?await db.from("videos").update(payload).eq("id",editingVideo):await db.from("videos").insert(payload);
 $("videoSaveBtn").disabled=false;if(result.error){msg("videoMsg",result.error.message,true);return;}
 msg("videoMsg",payload.status==="published"?"ভিডিও প্রকাশিত হয়েছে।":"ভিডিও ড্রাফট হিসেবে সংরক্ষিত হয়েছে।");resetVideo();await loadVideos();
});
async function loadVideos(){
 if(!db)return;const {data,error}=await db.from("videos").select("*").order("created_at",{ascending:false});
 if(error){$("adminVideos").textContent="ভিডিও তালিকা লোড হয়নি: "+error.message;return;}
 $("adminVideos").innerHTML=(data||[]).map(v=>`<div class="admin-news-item"><div><b>${esc(v.title)}</b><small>${esc(v.category)} · ${v.platform==="youtube"?"YouTube":"Facebook"} · ${v.status==="draft"?"ড্রাফট":"প্রকাশিত"}</small></div><div class="item-actions"><button class="secondary" data-video-edit="${v.id}">সম্পাদনা</button><button class="danger" data-video-delete="${v.id}">মুছুন</button></div></div>`).join("")||"<p>এখনো কোনো ভিডিও যোগ করা হয়নি।</p>";
}
$("adminVideos").addEventListener("click",async e=>{
 const edit=e.target.closest("[data-video-edit]"),del=e.target.closest("[data-video-delete]");
 if(edit){const {data,error}=await db.from("videos").select("*").eq("id",edit.dataset.videoEdit).single();if(error){msg("videoMsg",error.message,true);return;}editingVideo=data.id;$("videoId").value=data.id;$("videoTitle").value=data.title;$("videoCategory").value=data.category;$("videoPlatform").value=data.platform;$("videoUrl").value=data.video_url;$("videoDescription").value=data.description||"";$("videoThumbnail").value=data.thumbnail_url||"";$("videoStatus").value=data.status;$("videoSaveBtn").textContent="পরিবর্তন সংরক্ষণ";document.querySelector(".video-admin-panel").scrollIntoView({behavior:"smooth"});}
 if(del){if(!confirm("এই ভিডিওটি মুছে ফেলবেন?"))return;const {error}=await db.from("videos").delete().eq("id",del.dataset.videoDelete);if(error)alert(error.message);else loadVideos();}
});
$("videoRefresh").addEventListener("click",loadVideos);
const originalShowUser=showUser;
showUser=function(user){originalShowUser(user);loadVideos();};
