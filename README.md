# ফিজিও কেয়ার বাংলাদেশ - ওয়েবসাইট

## ফাইল
- `style.css` - সব ডিজাইন
- `config.js` - নাম, ছবি, সেন্টার, ফোন, টাকার নম্বর (এখানেই বেশি এডিট)
- `app.js` - সাইট ও ড্যাশবোর্ডের লজিক
- `Code.gs` - Apps Script (আপনার আগের ফাইলটাই এখানে ব্যাকআপ হিসেবে রাখুন)
- `blogger-template.xml` - Blogger-এ বসানোর ছোট টেমপ্লেট
- `images/` - সব ছবি

## images/ ফোল্ডারে যে নামে ছবি দিন
logo.jpg, doctor.jpg, about.jpg, tens.jpg, ultrasound.jpg, ift.jpg, video1.jpg, gallery1.jpg, gallery2.jpg

## সেটআপ
1. GitHub-এ public repo বানান, সব ফাইল আপলোড করুন।
2. `config.js`, `blogger-template.xml` - সব জায়গায় `USERNAME/REPO` বদলান।
3. Blogger > Theme > Backup, তারপর Edit HTML-এ `blogger-template.xml` পেস্ট করে Save।
4. আপডেট দিলে GitHub-এ Release/tag (v2, v3) বানিয়ে টেমপ্লেটে `@main` এর জায়গায় `@v2` লিখুন (cache এড়াতে)।
5. Apps Script বদলালে: Deploy > Manage deployments > New version।
