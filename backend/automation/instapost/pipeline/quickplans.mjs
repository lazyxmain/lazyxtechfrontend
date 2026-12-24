/**
 * Plans for the "quick" format: no voice, readable with the sound off, 11-20 s, cut on the beat (120 BPM).
 * `s` = seconds of a scene (steps of 0.5). In a chat, each message has its own time in seconds.
 * QUICK = organic reels (one save / send / comment goal each). ADS = paid-ad reels, never auto-posted (FORMAT=ad PLAN=<id>).
 * Facts used here come from the website: prices, what is included, and the live projects.
 */
export const QUICK = [
  {
    id: 'dm-for-price', goal: 'send', music: 'funny instrumental beat',
    scenes: [
      { kind: 'chat', s: 8, theme: 'night', lines: ['POV: customer ne', '*price* poochha'], name: 'Naya customer', msgs: [
        { t: 'Hi! Iska price kya hai?', at: 0 }, { me: true, t: 'Ji aap call kar lijiye', at: 1.5 }, { t: 'Bas price bata do', at: 3 }, { me: true, t: 'Kal batate hain 🙏', at: 4.5 }, { t: 'Rehne do, dusri jagah mil gaya 👍', at: 6 }] },
      { kind: 'text', s: 2.5, theme: 'teal', lines: ['Customer', '*wait* nahi', 'karta'], sub: 'Woh agli website khol leta hai.' },
      { kind: 'list', s: 4, theme: 'paper', lines: ['Website pe', 'ye 3 daalo'], items: ['Price ya starting range', 'Asli photos', '1-tap WhatsApp button'] },
      { kind: 'cta', s: 3, theme: 'night', lines: ['Us dost ko', '*bhejo*'], sub: 'jo har baar “DM for price” likhta hai' },
    ],
    caption: 'Website par price likhna chahiye ya nahi? 👀\n\nCustomer price poochhta hai kyunki usse jaldi decide karna hai. Jawab late mila, toh woh dusri jagah chala jaata hai.\n\nExact price nahi likh sakte? Starting range likho: “₹999 se shuru”.\n\nUs dost ko bhejo jo har post pe “DM for price” likhta hai 😅',
    tags: '#smallbusinessindia #businesstips #websitedesign #shopowner #lazyxtech',
  },
  {
    id: 'google-check', goal: 'save', music: 'upbeat instrumental beat',
    scenes: [
      { kind: 'text', s: 2.5, theme: 'teal', lines: ['Google pe', 'apni *dukaan*', 'search karo'], sub: 'Abhi. Main wait karta hoon.' },
      { kind: 'list', s: 5, theme: 'paper', lines: ['Ye 4 cheezein', 'dikhi?'], items: ['Sahi phone number', 'Asli photos', 'Naye reviews', 'Apni website'] },
      { kind: 'text', s: 2.5, theme: 'night', lines: ['Ek bhi', '*missing?*'], sub: 'Toh customer ko competitor dikh raha hai.' },
      { kind: 'cta', s: 3, theme: 'teal', lines: ['*Save* karo', 'aaj hi theek', 'karo'], sub: 'Google Business Profile free hai.' },
    ],
    caption: 'Google par business kaise dikhaye? Pehle ye 1 minute ka check karo 👇\n\nApni dukaan ka naam search karo aur dekho:\n1. Phone number sahi hai?\n2. Photos asli aur nayi hain?\n3. Reviews pichhle 3 mahine ke hain?\n4. Website ka button hai?\n\nGoogle Business Profile free hai, aaj hi theek kar lo.\n\nSave karo, baad mein kaam aayega. Kitne mile, 4 mein se? Comment mein batao.',
    tags: '#googlebusinessprofile #localseo #smallbusinessindia #shopowner #lazyxtech',
  },
  {
    id: 'five-second-test', goal: 'comment', music: 'tension instrumental beat',
    scenes: [
      { kind: 'text', s: 2.5, theme: 'night', lines: ['Apni website', 'kholo. *5 second*', 'ka test hai.'] },
      { kind: 'count', s: 7.5, theme: 'night', items: ['Ready?', 'Kya bechte ho, turant samajh aaya?', 'Phone number dikha?', 'Button dikha?', 'Page khul gaya?'] },
      { kind: 'text', s: 2.5, theme: 'paper', lines: ['Nahi dikha?', 'Customer ko', '*bhi nahi* dikha'] },
      { kind: 'cta', s: 3, theme: 'teal', lines: ['Kitne sahi', '*nikle?*'], sub: 'Comment mein score likho: 0 se 4' },
    ],
    caption: 'Website enquiry kyun nahi la rahi? 5 second ka test karo ⏱️\n\nPhone pe apni website kholo aur dekho:\n1. Kya bechte ho, turant samajh aaya?\n2. Phone number dikha?\n3. Button dikha?\n4. Page khul gaya?\n\nJo aapko 5 second mein nahi dikha, customer ko bhi nahi dikhega.\n\nApna score comment karo: 0 se 4 👇',
    tags: '#websitetips #websitedesign #smallbusinessindia #businessgrowth #lazyxtech',
  },
  {
    id: 'register-chat', goal: 'send', music: 'funny instrumental beat',
    scenes: [
      { kind: 'chat', s: 9.5, theme: 'paper', lines: ['POV: business', '*register* pe chalta hai'], name: 'Staff', msgs: [
        { me: true, t: 'Kal ka total kitna tha?', at: 0 }, { t: 'Sir register ghar pe reh gaya 😅', at: 1.5 }, { me: true, t: 'Stock kitna bacha hai?', at: 3 }, { t: 'Gin ke batata hoon', at: 4.5 }, { me: true, t: 'Order kisne liya tha?', at: 6 }, { t: 'Raju ne. Raju chhutti pe hai 🙃', at: 7.5 }] },
      { kind: 'text', s: 2.5, theme: 'night', lines: ['Business', 'Raju se nahi', '*system* se', 'chalta hai'] },
      { kind: 'list', s: 4, theme: 'teal', lines: ['Phone pe', 'live dikhe'], items: ['Aaj ki sale', 'Bacha hua stock', 'Kisne kya kiya'] },
      { kind: 'cta', s: 3, theme: 'night', lines: ['Apne *Raju* ko', 'tag karo'], sub: 'ya us dost ko jiska register hamesha ghar pe hota hai' },
    ],
    caption: 'Billing software kab lena chahiye? Jab ye chat aapki lage 😅\n\nSale, stock aur orders register mein ho, toh har sawal ka jawab “Raju se poochh ke batata hoon” hota hai.\n\nEk simple system mein teeno phone pe live dikhte hain: aaj ki sale, bacha stock, aur kisne kya kiya.\n\nApne Raju ko tag karo 👇',
    tags: '#billingsoftware #smallbusinessindia #retailbusiness #customsoftware #lazyxtech',
  },
  {
    id: 'three-projects', goal: 'follow', music: 'cinematic instrumental beat',
    scenes: [
      { kind: 'text', s: 2, theme: 'teal', lines: ['3 business', '3 problem', '*3 solution*'], sub: 'Sab hamne banaye hain. Sab live hain.' },
      { kind: 'shot', s: 3, theme: 'night', label: 'US medical experts', lines: ['Website jispe', '*bharosa* ho'], img: 'neuro.jpg' },
      { kind: 'shot', s: 3, theme: 'paper', label: 'Hotels', lines: ['Booking aur billing', '*ek jagah*'], img: 'hotel.jpg' },
      { kind: 'shot', s: 3, theme: 'night', label: 'HR teams', lines: ['Attendance, payroll', '*bina Excel*'], img: 'hrm.jpg' },
      { kind: 'cta', s: 3, theme: 'teal', lines: ['Aapka business', '*kaunsa* hai?'], sub: 'Comment karo, batate hain hum kya banate' },
    ],
    caption: 'Custom software aur website design ke 3 live examples 👇\n\n1. NeuroExperts Group: US ke medical experts ki website\n2. Bakhul Hospitality: hotel booking, billing aur front desk\n3. Bakhul HRM: attendance, payroll aur employee records\n\nAapka business kaunsa hai? Comment karo, hum batayenge ki uske liye kya banate.',
    tags: '#websitedesign #customsoftware #hotelsoftware #webdevelopment #lazyxtech',
  },
];

export const ADS = [
  {
    id: 'ad-website', goal: 'WhatsApp message', music: 'upbeat instrumental beat',
    scenes: [
      { kind: 'text', s: 2.5, theme: 'teal', lines: ['Business hai', 'website', '*nahi?*'] },
      { kind: 'text', s: 2.5, theme: 'night', lines: ['Customer Google', 'karta hai. Milta', 'hai *competitor.*'] },
      { kind: 'list', s: 5, theme: 'paper', lines: ['Aapko milega'], items: ['5 page tak ki website', 'Mobile pe fast', 'WhatsApp + enquiry form', 'Basic Google SEO'] },
      { kind: 'text', s: 3, theme: 'night', lines: ['Starting', '*₹14,999*'], sub: 'Price pehle likhit mein. Kaam baad mein.' },
      { kind: 'cta', s: 4, theme: 'teal', lines: ['Free quote', '*24 ghante* mein'], sub: 'Business ka naam bhejo, baaki hum poochh lenge.', button: 'WhatsApp karo' },
    ],
    caption: 'Business ke liye website, ₹14,999 se shuru.\n\n5 page tak, mobile pe fast, WhatsApp aur enquiry form, basic Google SEO. Price pehle likhit mein milta hai.\n\nWhatsApp karo, 24 ghante mein free quote.', tags: '',
  },
  {
    id: 'ad-redesign', goal: 'website form', music: 'tension instrumental beat',
    scenes: [
      { kind: 'text', s: 2.5, theme: 'night', lines: ['Website hai', 'par *enquiry*', 'nahi aati?'] },
      { kind: 'list', s: 4, theme: 'paper', bad: true, lines: ['Aksar wajah ye'], items: ['Phone pe slow', 'Button nahi dikhta', 'Google pe nahi milti'] },
      { kind: 'shot', s: 3.5, theme: 'night', label: 'Hamara live project', lines: ['Saaf, fast', '*bharosemand*'], img: 'neuro.jpg' },
      { kind: 'text', s: 3, theme: 'teal', lines: ['6 mahine', '*support*', 'saath mein'], sub: 'Business Website plan, ₹34,999 se' },
      { kind: 'cta', s: 4, theme: 'night', lines: ['Apni website', 'ka link *bhejo*'], sub: 'Free consultation aur likhit quote.', button: 'Quote lo' },
    ],
    caption: 'Website hai par enquiry nahi aati?\n\nAksar wajah: phone pe slow, button nahi dikhta, Google pe nahi milti. Hum teeno theek karte hain, 6 mahine support ke saath.\n\nApni website ka link bhejo, free consultation aur likhit quote milega.', tags: '',
  },
  {
    id: 'ad-software', goal: 'WhatsApp message', music: 'cinematic instrumental beat',
    scenes: [
      { kind: 'text', s: 2.5, theme: 'night', lines: ['Abhi bhi sab', '*register* aur', 'Excel mein?'] },
      { kind: 'shot', s: 3.5, theme: 'paper', label: 'Hotel ke liye banaya', lines: ['Booking aur billing', '*ek jagah*'], img: 'hotel.jpg' },
      { kind: 'shot', s: 3.5, theme: 'night', label: 'HR team ke liye banaya', lines: ['Attendance, payroll', '*bina Excel*'], img: 'hrm.jpg' },
      { kind: 'list', s: 4, theme: 'teal', lines: ['Aapke hisaab se'], items: ['Aapka kaam karne ka tareeka', 'Phone aur computer dono pe', 'Price pehle likhit mein'] },
      { kind: 'cta', s: 4, theme: 'night', lines: ['Apni *problem*', 'batao'], sub: 'Free consultation. Hum batayenge kya banega.', button: 'WhatsApp karo' },
    ],
    caption: 'Business abhi bhi register aur Excel pe chal raha hai?\n\nHum aapke kaam ke hisaab se software banate hain: hotel, HR, billing, orders. Phone aur computer dono pe chalta hai.\n\nWhatsApp karo, free consultation.', tags: '',
  },
];
