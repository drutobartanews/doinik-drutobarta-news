
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const categories = ["জাতীয়","রাজনীতি","সারাদেশ","আন্তর্জাতিক","খেলাধুলা","বিনোদন","অর্থনীতি","শিক্ষা","প্রযুক্তি"];

const demo = [
 {id:"d1",title:"দৈনিক দ্রুতবার্তা নিউজে আপনাকে স্বাগতম",category:"জাতীয়",excerpt:"বাংলাদেশ ও বিশ্বের গুরুত্বপূর্ণ সংবাদ জানতে আমাদের সঙ্গে থাকুন।",content:"এটি ওয়েবসাইটের নমুনা সংবাদ। অ্যাডমিন প্যানেলে লগইন করে নিজের যাচাইকৃত সংবাদ প্রকাশ করুন।",image_url:"",author:"দ্রুতবার্তা নিউজ ডেস্ক",created_at:new Date().toISOString(),is_breaking:true,is_featured:true},
 {id:"d2",title:"রাজনীতি বিভাগের সংবাদ এখানে প্রকাশিত হবে",category:"রাজনীতি",excerpt:"রাজনীতি, সংসদ, নির্বাচন ও নীতিনির্ধারণী বিষয়ে তথ্যভিত্তিক প্রতিবেদন।",content:"এটি একটি ডেমো কনটেন্ট।",created_at:new Date().toISOString(),author:"নিউজ ডেস্ক"},
 {id:"d3",title:"ক্রিকেট ও ফুটবলের সর্বশেষ আপডেট",category:"খেলাধুলা",excerpt:"দেশি-বিদেশি খেলাধুলার খবর ও বিশ্লেষণ।",content:"এটি একটি ডেমো কনটেন্ট।",created_at:new Date().toISOString(),author:"স্পোর্টস ডেস্ক"},
 {id:"d4",title:"দেশ-বিদেশের গুরুত্বপূর্ণ খবর",category:"আন্তর্জাতিক",excerpt:"বিশ্বের নানা প্রান্তের উল্লেখযোগ্য ঘটনাবলি।",content:"এটি একটি ডেমো কনটেন্ট।",created_at:new Date().toISOString(),author:"আন্তর্জাতিক ডেস্ক"},
 {id:"d5",title:"চলচ্চিত্র ও বিনোদন জগতের খবর",category:"বিনোদন",excerpt:"সিনেমা, নাটক, সংগীত ও তারকাদের খবর।",content:"এটি একটি ডেমো কনটেন্ট।",created_at:new Date().toISOString(),author:"বিনোদন ডেস্ক"}
];

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured ? createClient(SUPABASE_URL,SUPABASE_ANON_KEY) : null;

let allNews = [];
const $ = id => document.getElementById(id);

$("today").textContent = new Date().toLocaleDateString("bn-BD",{weekday:"long",year:"numeric",month:"long",day:"numeric"});
$("year").textContent = new Date().getFullYear();

function esc(s=""){
 return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function date(s){
 return new Date(s).toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"});
}

function card(n){
 return `<article class="news-card"><a href="article.html?id=${encodeURIComponent(n.id)}">${n.image_url?`<img class="card-photo" src="${esc(n.image_url)}" alt="">`:`<div class="photo-placeholder">${esc(n.category)}</div}`}<div class="card-content"><span class="cat">${esc(n.category)}</span><h3>${esc(n.title)}</h3><p>${esc(n.excerpt||"")}</p><small>${esc(n.author||"নিউজ ডেস্ক")} · ${date(n.created_at)}</small></div></a></article>`;
}

function render(){
 const published=allNews.filter(n=>n.status==="published"||n.status==null);
 const lead=published.find(n=>n.is_featured)||published[0];

 $("lead").innerHTML=lead?`<a class="lead-card" href="article.html?id=${encodeURIComponent(lead.id)}">${lead.image_url?`<img src="${esc(lead.image_url)}" alt="">`:""}<div class="lead-overlay"><span class="cat">${esc(lead.category)}</span><h1>${esc(lead.title)}</h1><p>${esc(lead.excerpt||"")}</p><small>${date(lead.created_at)}</small></div></a>`:`<div class="placeholder">এখনো কোনো সংবাদ প্রকাশিত হয়নি</div>`;

 const latest=published.slice(0,4);
 $("latestMini").innerHTML=latest.map(n=>`<a href="article.html?id=${encodeURIComponent(n.id)}"><b>${esc(n.title)}</b><small>${esc(n.category)} · ${date(n.created_at)}</small></a>`).join("");

 $("feed").innerHTML=published.map(card).join("");
 $("feedCount").textContent=published.length+"টি সংবাদ";

 $("popular").innerHTML=published.slice(0,5).map(n=>`<li><a href="article.html?id=${encodeURIComponent(n.id)}">${esc(n.title)}</a></li>`).join("");

 $("categoryTags").innerHTML=categories.map(c=>`<button data-cat="${c}">${c}</button>`).join("");

 // Continuous Breaking News ticker
 const breaking=published.filter(n=>n.is_breaking);
 const ticker=$("tickerText");
 const tickerMessage=document.createElement("div");
 tickerMessage.className="ticker-message";

 const message=breaking.length
  ? breaking.map(n=>n.title).join("  •  ")
  : "সর্বশেষ সংবাদ জানতে চোখ রাখুন দৈনিক দ্রুতবার্তা নিউজে";

 const first=document.createElement("span");
 first.textContent=message;

 const second=document.createElement("span");
 second.textContent=message;
 second.setAttribute("aria-hidden","true");

 tickerMessage.append(first,second);
 ticker.replaceChildren(tickerMessage);

 $("notice").classList.toggle("hidden",configured);
 $("notice").textContent=configured?"":"ডেমো মোড চলছে। লাইভ সংবাদ ও Admin Panel চালু করতে SETUP.md অনুসরণ করে Supabase যুক্ত করুন।";
}

function filter(cat){
 document.querySelectorAll("#feed .news-card").forEach(el=>el.classList.toggle("hidden",cat!=="সব"&&!el.innerText.includes(cat)));
 $("feedTitle").textContent=cat==="সব"?"সর্বশেষ সংবাদ":cat+" সংবাদ";
}

$("nav").addEventListener("click",e=>{
 const a=e.target.closest("[data-cat]");
 if(a){
  e.preventDefault();
  document.querySelectorAll("#nav a").forEach(x=>x.classList.remove("selected"));
  a.classList.add("selected");
  filter(a.dataset.cat);
 }
});

$("categoryTags").addEventListener("click",e=>{
 const b=e.target.closest("[data-cat]");
 if(b)filter(b.dataset.cat);
});

function search(){
 const q=$("search").value.trim().toLowerCase();
 document.querySelectorAll("#feed .news-card").forEach(el=>el.classList.toggle("hidden",!el.innerText.toLowerCase().includes(q)));
}

$("searchBtn").addEventListener("click",search);
$("search").addEventListener("keydown",e=>{
 if(e.key==="Enter")search();
});

async function load(){
 if(!db){
  allNews=demo;
  render();
  return;
 }

 const {data,error}=await db.from("news").select("*").eq("status","published").order("created_at",{ascending:false});

 if(error){
  allNews=demo;
  $("notice").classList.remove("hidden");
  $("notice").textContent="ডেটাবেস থেকে সংবাদ আনা যায়নি। Supabase সেটআপ পরীক্ষা করুন।";
 }else{
  allNews=data||[];
 }

 render();
}

load();
