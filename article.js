
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const root = document.getElementById("article");
const id = new URLSearchParams(location.search).get("id");

const configured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_") &&
  !SUPABASE_ANON_KEY.includes("PASTE_");

const esc = s => String(s || "").replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[c]));

const safeImage = url =>
  /^https?:\/\//i.test(url || "") ? esc(url) : "";

function formatDate(date) {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("bn-BD", { dateStyle: "long" });
}

function addDesign() {
  const style = document.createElement("style");
  style.textContent = `
    .article-main {
      max-width: 1160px !important;
    }
    .article-page-layout {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(270px, 1fr);
      gap: 28px;
      align-items: start;
    }
    .article-page-layout > .article {
      min-width: 0;
    }
    .article-sidebar {
      position: sticky;
      top: 15px;
      min-width: 0;
    }
    .article-side-box {
      border: 1px solid #e7e7e7;
      border-radius: 5px;
      padding: 14px;
      margin: 10px 0 18px;
      background: #fff;
    }
    .article-side-heading {
      font-size: 19px;
      margin: 0 0 12px;
      padding: 7px 10px;
      border-left: 4px solid #c8102e;
      background: #f5f5f5;
    }
    .article-side-item {
      display: flex;
      gap: 10px;
      padding: 11px 0;
      border-bottom: 1px solid #eee;
      text-decoration: none;
      color: #181818;
      align-items: flex-start;
    }
    .article-side-item:last-child {
      border-bottom: 0;
    }
    .article-side-item img {
      width: 92px;
      height: 68px;
      flex: 0 0 92px;
      object-fit: cover;
      border-radius: 4px;
      background: #eee;
    }
    .article-side-item b {
      display: block;
      font-size: 15px;
      line-height: 1.45;
    }
    .article-side-item small {
      display: block;
      color: #888;
      font-size: 11px;
      margin-top: 5px;
    }
    .article-side-item:hover b {
      color: #c8102e;
    }
    .article-breaking-tag {
      display: inline-block;
      background: #c8102e;
      color: white;
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 3px;
      margin-bottom: 4px;
    }
    .article-side-empty {
      color: #777;
      font-size: 13px;
    }
    @media(max-width:760px) {
      .article-page-layout {
        grid-template-columns: 1fr;
        gap: 10px;
      }
      .article-sidebar {
        position: static;
      }
      .article-side-item img {
        width: 105px;
        height: 76px;
        flex-basis: 105px;
      }
    }
  `;
  document.head.appendChild(style);

  const main = root.closest("main");
  if (main) main.classList.add("article-main");

  const sidebar = document.createElement("aside");
  sidebar.id = "articleSidebar";
  sidebar.className = "article-sidebar";
  sidebar.innerHTML = `
    <div class="article-side-box">
      <h2 class="article-side-heading">সর্বশেষ সংবাদ</h2>
      <p class="article-side-empty">সংবাদ লোড হচ্ছে...</p>
    </div>
  `;

  root.classList.add("article");
  const layout = document.createElement("div");
  layout.className = "article-page-layout";

  root.parentNode.insertBefore(layout, root);
  layout.appendChild(root);
  layout.appendChild(sidebar);

  return sidebar;
}

function newsItem(n) {
  const link = "article.html?id=" + encodeURIComponent(n.id);
  const img = safeImage(n.image_url);

  return `
    <a class="article-side-item" href="${link}">
      ${img
        ? `<img src="${img}" alt="${esc(n.title)}" loading="lazy">`
        : `<div style="width:92px;height:68px;flex:0 0 92px;background:#eee;border-radius:4px"></div>`
      }
      <span>
        ${n.is_breaking ? `<span class="article-breaking-tag">ব্রেকিং</span>` : ""}
        <b>${esc(n.title)}</b>
        <small>${esc(n.category)} · ${esc(formatDate(n.created_at))}</small>
      </span>
    </a>
  `;
}

function renderSection(title, items) {
  return `
    <section class="article-side-box">
      <h2 class="article-side-heading">${title}</h2>
      ${items.length
        ? items.map(newsItem).join("")
        : `<p class="article-side-empty">এখন কোনো সংবাদ নেই।</p>`
      }
    </section>
  `;
}

function renderSidebar(sidebar, allNews, current) {
  const others = allNews.filter(n => n.id !== current.id);

  const related = others
    .filter(n => n.category === current.category)
    .slice(0, 5);

  const breaking = others
    .filter(n => n.is_breaking === true)
    .slice(0, 5);

  const latest = others.slice(0, 7);

  sidebar.innerHTML =
    renderSection("এই বিভাগের আরও সংবাদ", related) +
    renderSection("ব্রেকিং নিউজ", breaking) +
    renderSection("সর্বশেষ সংবাদ", latest);
}

async function run() {
  const sidebar = addDesign();

  try {
    if (!configured) {
      throw new Error("Supabase configuration পাওয়া যায়নি।");
    }

    if (!id) {
      root.innerHTML = `
        <h1>সংবাদটি পাওয়া যায়নি</h1>
        <a href="index.html">প্রচ্ছদে ফিরুন</a>
      `;
      sidebar.innerHTML = "";
      return;
    }

    const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const { data: current, error: articleError } = await db
      .from("news")
      .select("*")
      .eq("id", id)
      .eq("status", "published")
      .maybeSingle();

    if (articleError) throw articleError;

    if (!current) {
      root.innerHTML = `
        <h1>সংবাদটি পাওয়া যায়নি</h1>
        <a href="index.html">প্রচ্ছদে ফিরুন</a>
      `;
      sidebar.innerHTML = "";
      return;
    }

    root.innerHTML = `
      <span class="cat">${esc(current.category)}</span>
      <h1>${esc(current.title)}</h1>

      <p class="article-meta">
        ${esc(current.author || "নিউজ ডেস্ক")} ·
        ${esc(formatDate(current.created_at))}
      </p>

      ${safeImage(current.image_url)
        ? `<img class="article-image" src="${safeImage(current.image_url)}" alt="${esc(current.title)}">`
        : ""
      }

      <p class="article-excerpt">${esc(current.excerpt || "")}</p>

      <div class="article-copy">
        ${esc(current.content).replace(/\n/g, "<br>")}
      </div>

      <p class="source-note">
        প্রতিবেদন: দৈনিক দ্রুতবার্তা নিউজ
      </p>
    `;

    const { data: allNews, error: listError } = await db
      .from("news")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(30);

    if (listError) throw listError;

    renderSidebar(sidebar, allNews || [], current);

  } catch (err) {
    console.error("Article loading error:", err);

    sidebar.innerHTML = `
      <div class="article-side-box">
        <h2 class="article-side-heading">অন্যান্য সংবাদ</h2>
        <p class="article-side-empty">সংবাদ লোড করা যায়নি।</p>
      </div>
    `;

    if (!root.innerHTML || root.innerHTML.includes("সংবাদ লোড হচ্ছে")) {
      root.innerHTML = `
        <h2>সংবাদ লোড করতে সমস্যা হয়েছে</h2>
        <p>${esc(err.message || "অজানা সমস্যা")}</p>
        <a href="index.html">প্রচ্ছদে ফিরুন</a>
      `;
    }
  }
}

run();
