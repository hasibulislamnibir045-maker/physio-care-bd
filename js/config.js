/* ফিজিও কেয়ার – মূল কনফিগ। এখানে শুধু ডিফল্ট মান; লাইভ সাইটের লেখা/ছবি অ্যাডমিন প্যানেল থেকে (site_content টেবিলে) বদলায়। */
window.PC_CONFIG = {
  supabaseUrl: 'https://slqetjujdewmpxaavhvh.supabase.co',
  supabaseKey: 'sb_publishable_EmONOJmuIrWFFP8dR5KOtQ_q36zep2r', // publishable key – service_role কখনো নয়
  portalUrl: '', // Blogger থেকে পোর্টালের লিংক: যেমন 'https://আপনার-সাইট.vercel.app/portal.html' (ফাঁকা থাকলে টেমপ্লেটের লিংকই থাকবে)
  bucket: 'media',
  tz: 'Asia/Dhaka',
  statBase: {patients: 80000, recovered: 75500}, // ওয়েবসাইটের স্থির শুরুর সংখ্যা; নতুন রোগী/রিকভারি এর সাথে যোগ হয়
  dayHours: 8,
  defaults: {
    siteName: 'ফিজিও কেয়ার বাংলাদেশ',
    logo: '',
    whatsapp: '8801XXXXXXXXX',
    email: 'info@example.com',
    footerAbout: 'সুস্থ ও সচল জীবনের পথে আপনার সঙ্গী।',
    hero: {chip: 'অভিজ্ঞ ফিজিওথেরাপি সেবা', title: 'ব্যথামুক্ত <em>চলাফেরায়</em> ফিরে আসুন',
           text: 'আধুনিক মেশিন ও যত্নশীল থেরাপিস্টের তত্ত্বাবধানে আপনার প্রয়োজন অনুযায়ী চিকিৎসা পরিকল্পনা।'},
    doctor: {name: 'ডা. বাদল হালদার (PT)', title: 'BPT (DU), MSS-GGW (DU)', photo: ''},
    about: 'Physio Care Bangladesh একটি আধুনিক ফিজিওথেরাপি ও পুনর্বাসন চিকিৎসা কেন্দ্র। ব্যথা, প্যারালাইসিস, স্নায়বিক সমস্যা ও অটিজমসহ বিশেষ চাহিদাসম্পন্ন শিশুদের মানসম্মত থেরাপি ও যত্ন প্রদান আমাদের লক্ষ্য।',
    aboutPhoto: '',
    statsSub: 'আমাদের সেবার ধারাবাহিক পথচলা',
    pay: {fee: 500, bkash: '01XXXXXXXXX', nagad: '01XXXXXXXXX'},
    dev: {top: 'ডিজাইন ও ডেভেলপমেন্ট', lines: ['ভালোবাসা দিয়ে', 'কোড করা,', 'আপনার সেবায়।'], name: 'Nibir', link: 'https://www.facebook.com/rsnibirkhalifa'}
  }
};
