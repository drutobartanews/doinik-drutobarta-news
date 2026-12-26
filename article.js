
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const root = document.getElementById("article");
const id = new URLSearchParams(location.search).get("id");

const configured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_") &&
  !SUPABASE_ANON_KEY.includes("PASTE_");

const demo = {
  d1: {
    title: "দৈনিক দ্রুতবার্তা নিউজে আপনাকে স্বাগতম",
    category: "জাতীয়",
    excerpt: "বাংলাদেশ ও বিশ্বের গুরুত্বপূর্ণ সংবাদ জানতে আমাদের সঙ্গে থাকুন।",
    content: "এটি ওয়েবসাইটের নমুনা সংবাদ। অ্যাডমিন প্যানেলে লগইন করে নিজের যাচাইকৃত সংবাদ প্রকাশ করুন।",
    author: "দ্রুতবার্তা নিউজ ডেস্ক",
    created_at: new Date().toISOString()
  }
};

const esc = s =>
  String(s || "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

async function run() {
  try {
    if (!id) {
      root.innerHTML = `
        <h1>সংবাদটি পাওয়া যায়নি</h1>
        <a href="index.html">প্রচ্ছদে ফিরুন</a>
      `;
      return;
    }

    let n = demo[id];

    if (configured && !n) {
      const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

      const { data, error } = await db
        .from("news")
        .select("*")
        .eq("id", id)
        .eq("status", "published")
        .maybeSingle();

      if (error) {
        console.error("Supabase error:", error);

        root.innerHTML = `
          <h2>সংবাদ লোড করতে সমস্যা হয়েছে</h2>
          <p>${esc(error.message)}</p>
          <a href="index.html">প্রচ্ছদে ফিরুন</a>
        `;
        return;
      }

      n = data;
    }

    if (!n) {
      root.innerHTML = `
        <h1>সংবাদটি পাওয়া যায়নি</h1>
        <a href="index.html">প্রচ্ছদে ফিরুন</a>
      `;
      return;
    }

    root.innerHTML = `
      <span class="cat">${esc(n.category)}</span>
      <h1>${esc(n.title)}</h1>

      <p class="article-meta">
        ${esc(n.author || "নিউজ ডেস্ক")} ·
        ${new Date(n.created_at).toLocaleDateString("bn-BD", {
          dateStyle: "long"
        })}
      </p>

      ${n.image_url ? `
        <img
          class="article-image"
          src="${esc(n.image_url)}"
          alt="${esc(n.title)}"
          loading="lazy"
        >
      ` : ""}

      <p class="article-excerpt">${esc(n.excerpt || "")}</p>

      <div class="article-copy">
        ${esc(n.content).replace(/\n/g, "<br>")}
      </div>

      <p class="source-note">
        প্রতিবেদন: দৈনিক দ্রুতবার্তা নিউজ
      </p>
    `;

  } catch (err) {
    console.error("Article loading error:", err);

    root.innerHTML = `
      <h2>সংবাদ লোড করতে সমস্যা হয়েছে</h2>
      <p>${esc(err.message || "অজানা সমস্যা")}</p>
      <a href="index.html">প্রচ্ছদে ফিরুন</a>
    `;
  }
}

run();
