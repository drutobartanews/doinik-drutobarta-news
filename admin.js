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
function reset(){editing=null;$("newsForm").reset();$("newsId").value="";$("author").value="দ্রুতবার্তা নিউজ ডেস্ক";$("formTitle").textContent="নতুন সংবাদ প্রকাশ";$("saveBtn").textContent="প্রকাশ করুন";msg("formMsg","");}
$("resetBtn").addEventListener("click",reset);
$("newsForm").addEventListener("submit",async e=>{e.preventDefault();if(!db)return;const payload={title:$("title").value.trim(),category:$("category").value,author:$("author").value.trim(),excerpt:$("excerpt").value.trim(),content:$("body").value.trim(),image_url:$("image").value.trim()||null,is_breaking:$("breaking").checked,is_featured:$("featured").checked,status:"published",updated_at:new Date().toISOString()};
$("saveBtn").disabled=true;msg("formMsg","সংরক্ষণ হচ্ছে...");
let result=editing?await db.from("news").update(payload).eq("id",editing):await db.from("news").insert(payload);
$("saveBtn").disabled=false;if(result.error){msg("formMsg",result.error.message,true);return;}msg("formMsg","সংবাদ সফলভাবে প্রকাশিত হয়েছে।");reset();await loadNews();});
async function loadNews(){const {data,error}=await db.from("news").select("*").order("created_at",{ascending:false});if(error){$("adminNews").textContent=error.message;return;}const rows=data||[];$("totalCount").textContent=rows.length;$("publishedCount").textContent=rows.filter(x=>x.status==="published").length;$("draftCount").textContent=rows.filter(x=>x.status==="draft").length;$("adminNews").innerHTML=rows.map(n=>`<div class="admin-news-item"><div><b>${esc(n.title)}</b><small>${esc(n.category)} · ${bnDate(n.created_at)} · ${n.status==="draft"?"ড্রাফট":"প্রকাশিত"}</small></div><div class="item-actions"><button data-edit="${n.id}" class="secondary">সম্পাদনা</button><button data-delete="${n.id}" class="danger">মুছুন</button></div></div>`).join("")||"<p>এখনো কোনো সংবাদ যোগ করা হয়নি।</p>";}
$("adminNews").addEventListener("click",async e=>{const edit=e.target.closest("[data-edit]");const del=e.target.closest("[data-delete]");if(edit){const {data,error}=await db.from("news").select("*").eq("id",edit.dataset.edit).single();if(error){msg("formMsg",error.message,true);return;}editing=data.id;$("newsId").value=data.id;$("title").value=data.title;$("category").value=data.category;$("author").value=data.author||"";$("excerpt").value=data.excerpt||"";$("body").value=data.content;$("image").value=data.image_url||"";$("breaking").checked=!!data.is_breaking;$("featured").checked=!!data.is_featured;$("formTitle").textContent="সংবাদ সম্পাদনা";$("saveBtn").textContent="পরিবর্তন সংরক্ষণ";window.scrollTo({top:0,behavior:"smooth"});}if(del){if(!confirm("এই সংবাদটি স্থায়ীভাবে মুছে ফেলবেন?"))return;const {error}=await db.from("news").delete().eq("id",del.dataset.delete);if(error)alert(error.message);else loadNews();}});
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
