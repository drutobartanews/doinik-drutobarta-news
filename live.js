import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";
const statusEl=document.getElementById("liveStatus");
const content=document.getElementById("liveContent");
const configured=SUPABASE_URL.startsWith("https://")&&!SUPABASE_URL.includes("PASTE_")&&!SUPABASE_ANON_KEY.includes("PASTE_");
function offline(title="এই মুহূর্তে কোনো লাইভ সম্প্রচার চলছে না",desc="পরবর্তী লাইভ সংবাদ দেখতে পরে আবার এখানে আসুন।"){statusEl.classList.add("hidden");content.innerHTML=`<div class="live-offline"><h2>${title}</h2><p>${desc}</p></div>`;}
function getEmbed(platform,url){
 let u;try{u=new URL(url);}catch{return null;}
 const host=u.hostname.toLowerCase().replace(/^www\./,"");
 if(platform==="youtube"){
  let id="";if(host==="youtu.be")id=u.pathname.split("/").filter(Boolean)[0]||"";
  else if(host.endsWith("youtube.com")){const parts=u.pathname.split("/").filter(Boolean);if(u.searchParams.get("v"))id=u.searchParams.get("v");else if(["live","embed","shorts"].includes(parts[0]))id=parts[1]||"";}
  return id?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&mute=1&rel=0`:null;
 }
 if(platform==="facebook"&&(host==="facebook.com"||host.endsWith(".facebook.com")||host==="fb.watch")){
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true`;
 }
 return null;
}
async function load(){
 if(!configured){offline("লাইভ টিভি এখনো সেটআপ করা হয়নি","অ্যাডমিন প্যানেল থেকে Supabase সেটিংস সম্পন্ন করুন।");return;}
 const db=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 const {data,error}=await db.from("site_settings").select("platform,stream_url,is_live").eq("id","live").maybeSingle();
 if(error){offline("লাইভ সম্প্রচার লোড করা যায়নি","কিছুক্ষণ পর আবার চেষ্টা করুন।");return;}
 if(!data||!data.is_live||!data.stream_url){offline();return;}
 const src=getEmbed(data.platform,data.stream_url);if(!src){offline("লাইভ লিংকটি সঠিক নয়","অ্যাডমিন প্যানেল থেকে YouTube বা Facebook-এর সঠিক ভিডিও লিংক দিন।");return;}
 statusEl.innerHTML='<span class="live-dot"></span>সরাসরি সম্প্রচার চলছে';
 content.innerHTML=`<div class="live-player"><iframe src="${src}" title="দৈনিক দ্রুতবার্তা নিউজ লাইভ" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div>`;
}
load();
