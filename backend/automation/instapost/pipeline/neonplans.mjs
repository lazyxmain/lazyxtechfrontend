/**
 * "Neon" reels: cinematic 3D motion-graphics story in Hinglish, problem first, then the system we would build.
 * "Agar main aapka <business> online chalata, toh sabse pehle ye band karwata..." -> problem (red X) -> 4 steps -> CTA.
 * Our own writing. The dashboards/mockups are labelled examples, not claims about real clients.
 * vo = what the Hindi voice reads, cap = Roman Hinglish caption. kw = words highlighted in captions.
 */
export const NEON = [
  {
    id: 'restaurant', business: 'restaurant', keyword: 'RESTAURANT', accent: '#04CFA5', cta: 'WEBSITE',
    lines: [
      { vo: 'अगर मैं आपका restaurant online चलाता, तो सबसे पहले ये सब बंद करवाता।', cap: 'Agar main aapka restaurant online chalata, toh sabse pehle ye sab band karwata.' },
      { kind: 'problem', vo: 'Register में orders, phone पर बार बार वही सवाल, और हर order पर apps का भारी commission।', cap: 'Register mein orders, phone par baar baar wahi sawaal, aur har order pe bhaari commission.', title: 'Manual kaam', items: ['Register', 'Calls', 'Commission'] },
      { vo: 'उसकी जगह, आपकी अपनी website, photo वाले menu के साथ, जहाँ customer सीधा order करे।', cap: 'Uski jagah, aapki apni website, photo wale menu ke saath, jahan customer seedha order kare.', title: 'Apni website', widget: 'menu', data: { title: 'Menu', items: ['Paneer tikka|🍢', 'Veg biryani|🍛', 'Butter naan|🫓', 'Lassi|🥛'] } },
      { vo: 'Order सीधा आपके WhatsApp पर, बिना किसी commission के।', cap: 'Order seedha aapke WhatsApp par, bina kisi commission ke.', title: 'Zero commission', widget: 'whatsapp', data: { chat: ['2 veg biryani, 1 lassi', 'Ji! 25 min mein delivery', 'Order confirmed ✅'] } },
      { vo: 'फिर एक simple dashboard, जिसमें आज के orders, revenue और top dishes, एक नज़र में।', cap: 'Phir ek simple dashboard, jismein aaj ke orders, revenue aur top dishes, ek nazar mein.', title: 'Live dashboard', widget: 'dashboard', data: { title: 'Today', items: ['Orders|128', 'Revenue|₹38,920', 'Top dish|Biryani'] } },
      { vo: 'और Google पर सही location, ताकि restaurant near me में आप सबसे पहले दिखो।', cap: 'Aur Google par sahi location, taaki "restaurant near me" mein aap sabse pehle dikho.', title: 'Near me mein top', widget: 'map', data: { query: 'restaurant near me', items: ['Your Restaurant'] } },
      { vo: 'मतलब, no paperwork, no confusion. अपने restaurant के लिए ऐसा setup चाहिए? Comment करो, WEBSITE।', cap: 'Matlab no paperwork, no confusion. Aisa setup chahiye? Comment karo WEBSITE.', title: 'Restaurant system' },
    ],
    caption: 'Agar main aapka restaurant online chalata, toh sabse pehle ye band karwata 👇\n\n❌ Register mein orders\n❌ Same sawaal wali calls\n❌ Har order pe commission\n\n✅ Apni website + photo menu\n✅ WhatsApp orders, zero commission\n✅ Live dashboard\n✅ "Near me" mein top\n\nAisa setup chahiye? Comment karo WEBSITE ya visit lazyx.in',
    tags: '#restaurant #restaurantowner #foodbusiness #websitedesign #smallbusinessindia #businessideas #digitalmarketing #lazyxtech',
  },
  {
    id: 'coaching', business: 'coaching institute', keyword: 'COACHING', accent: '#4DA3FF', cta: 'WEBSITE',
    lines: [
      { vo: 'अगर मैं आपका coaching institute online चलाता, तो सबसे पहले ये सब बंद करवाता।', cap: 'Agar main aapka coaching institute online chalata, toh sabse pehle ye sab band karwata.' },
      { kind: 'problem', vo: 'Register में attendance, fees के लिए बार बार reminder calls, और parents के endless सवाल।', cap: 'Register mein attendance, fees ke liye baar baar reminder calls, aur parents ke endless sawaal.', title: 'Manual kaam', items: ['Attendance', 'Fee calls', 'Parents'] },
      { vo: 'उसकी जगह, एक website जहाँ students free demo class खुद book करें।', cap: 'Uski jagah, ek website jahan students free demo class khud book karein.', title: 'Demo class booking', widget: 'booking', data: { title: 'Free demo class', items: ['Mon 5 PM', 'Tue 5 PM', 'Wed 6 PM', 'Thu 5 PM', 'Sat 11 AM', 'Sun 11 AM'] } },
      { vo: 'Fees का पूरा हिसाब एक dashboard पर, कौन paid, कौन pending, सब साफ।', cap: 'Fees ka poora hisaab ek dashboard par, kaun paid, kaun pending, sab saaf.', title: 'Fee tracker', widget: 'dashboard', data: { title: 'Fees', items: ['Students|212', 'Collected|₹4,86,000', 'Pending|9'] } },
      { vo: 'Pending fees का reminder, अपने आप WhatsApp पर। आपको call ही नहीं करना।', cap: 'Pending fees ka reminder, apne aap WhatsApp par. Aapko call hi nahi karna.', title: 'Auto reminder', widget: 'whatsapp', data: { chat: ['Reminder: fees due on 10th', 'Paid via UPI ✅', 'Thank you! Receipt sent'] } },
      { vo: 'और website पर students के results और reviews, ताकि नए parents को भरोसा हो।', cap: 'Aur website par students ke results aur reviews, taaki naye parents ko bharosa ho.', title: 'Results + reviews', widget: 'reviews', data: { items: ['Teaching is top class', 'Doubts clear in minutes', 'Best batch in town'] } },
      { vo: 'मतलब, no register, no reminder calls. अपने institute के लिए ऐसा setup चाहिए? Comment करो, WEBSITE।', cap: 'Matlab no register, no reminder calls. Aisa setup chahiye? Comment karo WEBSITE.', title: 'Coaching system' },
    ],
    caption: 'Agar main aapka coaching institute online chalata, toh sabse pehle ye band karwata 👇\n\n❌ Register wali attendance\n❌ Fees ke reminder calls\n❌ Parents ke endless sawaal\n\n✅ Demo class booking\n✅ Fee dashboard\n✅ Auto WhatsApp reminder\n✅ Results + reviews\n\nAisa setup chahiye? Comment karo WEBSITE ya visit lazyx.in',
    tags: '#coaching #coachinginstitute #education #websitedesign #smallbusinessindia #businessideas #lazyxtech',
  },
];
