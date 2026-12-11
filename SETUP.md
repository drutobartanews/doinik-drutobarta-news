# দৈনিক দ্রুতবার্তা নিউজ — সেটআপ গাইড (ফ্রি)

এই প্রজেক্টে আছে:
- বাংলা নিউজ হোমপেজ, বিভাগভিত্তিক ফিল্টার ও সার্চ
- ব্রেকিং নিউজ টিকার
- নিউজের আলাদা বিস্তারিত পেজ
- লগইন-সুরক্ষিত Admin Panel: নিউজ যোগ, সম্পাদনা, মুছে ফেলা
- Supabase database ও authentication integration

## কী কী ফ্রি থাকবে?
শুরুতে GitHub Pages / Netlify / Cloudflare Pages-এর ফ্রি সাবডোমেইন এবং Supabase-এর Free plan ব্যবহার করা যায়। ফ্রি প্ল্যানের সীমা ও শর্ত সময়ের সঙ্গে বদলাতে পারে। নিজের `.com` ডোমেইন বাধ্যতামূলক নয়।

## ধাপ ১: Supabase database তৈরি
1. https://supabase.com এ গিয়ে ফ্রি অ্যাকাউন্ট খুলুন।
2. New project তৈরি করুন।
3. Project-এর SQL Editor খুলুন।
4. এই ফোল্ডারের `supabase-schema.sql` ফাইলের সব SQL কপি করে Run করুন।
5. Authentication > Providers-এ Email provider চালু রাখুন।
6. Authentication > Users থেকে নিজের অ্যাডমিন ইমেইল দিয়ে user তৈরি করুন এবং password সেট করুন।
7. Authentication > Settings-এ Email confirmation চালু থাকলে নিজের অ্যাকাউন্ট confirm করুন।

**নিরাপত্তা:** Admin account কাউকে দেবেন না। Public sign-up বন্ধ রাখুন, যাতে অপরিচিত কেউ নিজে অ্যাকাউন্ট খুলতে না পারে। শুধু Supabase Dashboard থেকে বিশ্বস্ত অ্যাডমিন তৈরি করবেন। এই starter-এ authenticated user-দের admin permission আছে; বহু সাংবাদিকের আলাদা role দরকার হলে পরের ধাপে role-based access control যোগ করতে হবে।

## ধাপ ২: Supabase key যুক্ত করুন
1. Supabase Dashboard > Project Settings > API খুলুন।
2. Project URL এবং `anon` / publishable key কপি করুন।
3. `config.js`-এ বসান:

```js
export const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
export const SUPABASE_ANON_KEY = "YOUR_PUBLIC_ANON_KEY";
```

এখানে কখনো `service_role` বা secret key বসাবেন না। `anon` key ব্রাউজারে ব্যবহারের জন্য, আর database নিরাপত্তা RLS policy দিয়ে নিয়ন্ত্রিত।

## ধাপ ৩: ওয়েবসাইট ফ্রি হোস্ট করুন (GitHub Pages)
1. https://github.com এ অ্যাকাউন্ট খুলুন।
2. New repository তৈরি করুন, যেমন `drutobarta-news`।
3. এই প্রজেক্টের সব ফাইল repository-তে upload করুন।
4. Repository Settings > Pages খুলুন।
5. Deploy from a branch নির্বাচন করুন, branch `main`, folder `/root` সিলেক্ট করে Save করুন।
6. কিছুক্ষণ পর GitHub একটি ফ্রি ঠিকানা দেবে, যেমন `https://YOUR-USERNAME.github.io/drutobarta-news/`।
7. Supabase Authentication > URL Configuration-এ Site URL এবং Redirect URLs-এ ওই ওয়েবসাইটের URL যোগ করুন।

বিকল্প: Netlify বা Cloudflare Pages-এ GitHub repository connect করেও ফ্রি সাবডোমেইন পাওয়া যায়।

## ধাপ ৪: Admin Panel ব্যবহার
- ওয়েবসাইটের শেষে `/admin.html` যোগ করে খুলুন।
- Supabase-এ তৈরি করা অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।
- শিরোনাম, বিভাগ, সংক্ষিপ্ত বিবরণ, বিস্তারিত, ছবির URL দিন।
- ব্রেকিং নিউজ বা প্রধান সংবাদ checkbox নির্বাচন করুন।
- প্রকাশ করুন।
- একই প্যানেল থেকে সংবাদ সম্পাদনা বা মুছতে পারবেন।

## গুরুত্বপূর্ণ সীমাবদ্ধতা ও পরবর্তী কাজ
- এই সংস্করণে ছবি সরাসরি আপলোড নয়, ছবির URL দিতে হয়। Supabase Storage upload পরের সংস্করণে যুক্ত করা যেতে পারে।
- Admin Panel-এ এখন সব authenticated user-কে admin ধরা হয়েছে। একাধিক রিপোর্টার/এডিটরের আলাদা অনুমতি চাইলে role system যোগ করতে হবে।
- নিউজের সত্যতা, কপিরাইট, ছবি ব্যবহারের অনুমতি, সংশোধনী এবং যোগাযোগ/সম্পাদকীয় নীতিমালা প্রকাশকের দায়িত্ব।
- ডেমো সংবাদ বাস্তব সংবাদ নয়; প্রকাশের আগে নিজের যাচাইকৃত সংবাদ দিয়ে বদলাবেন।
- এটি তৈরি করা source project; আপনার হয়ে তৃতীয় পক্ষের অ্যাকাউন্ট খোলা, credentials বসানো বা hosting account-এ deploy করা হয়নি।

## স্থানীয়ভাবে চালানো
ES module হওয়ায় সরাসরি file double-click না করে VS Code Live Server বা অন্য static local server দিয়ে চালান।
