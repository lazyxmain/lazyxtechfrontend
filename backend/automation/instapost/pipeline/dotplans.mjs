/**
 * Plans for the "dot" format (minimal Swiss motion design, 60 fps). vo = what the Indian voice speaks
 * (Hindi script + English words), cap = Roman Hinglish captions. Scene kinds are fixed by the design.
 */
export const DOT = [
  {
    // viral angle: shocking stat in frame 1 (Google/SOASTA mobile study, 2016), silent loss, "save these 3 fixes", comment bait
    id: 'stat53', business: 'speed', cta: 'SPEED',
    lines: [
      { kind: 'hook', t2: '53%', t1: 'log chale jaate hain', t3: 'agar website 3 second mein nahi khuli', vo: 'तिरपन percent लोग, आपकी website से भाग जाते हैं, अगर वो तीन second में नहीं खुली।', cap: 'Tirpan percent log, aapki website se bhaag jaate hain, agar woh teen second mein nahi khuli.' },
      { kind: 'gone', t1: 'aur sabse bura?', t2: 'pata bhi nahi chalta.', vo: 'और सबसे बुरा? आपको पता भी नहीं चलता।', cap: 'Aur sabse bura? Aapko pata bhi nahi chalta.' },
      { kind: 'intro', t1: 'save kar lo', t2: '3 fixes', vo: 'तो ये तीन fix save कर लो।', cap: 'Toh ye teen fix save kar lo.' },
      { kind: 'words', t1: 'fix karo', vo: 'पहला speed, दूसरा बड़ा booking button, तीसरा whatsapp पे एक tap।', cap: 'Pehla speed, doosra bada booking button, teesra WhatsApp pe ek tap.', words: ['speed', 'button', 'whatsapp'] },
      { kind: 'ui', t1: 'ye teeno ho, toh', t2: 'customer rukta hai', t3: 'aur enquiry karta hai', vo: 'ये तीनों हों, तो customer रुकता है, और enquiry करता है।', cap: 'Ye teeno hon, toh customer rukta hai, aur enquiry karta hai.' },
      { kind: 'grid', t1: 'cafe ho ya clinic', t2: 'rule same hai', vo: 'Cafe हो या clinic, rule same है।', cap: 'Cafe ho ya clinic, rule same hai.' },
      { kind: 'outro', t1: 'aapki website', t2: 'kitni fast?', t3: 'comment karo', vo: 'आपकी website कितनी fast है? Comment करो SPEED, हम check करके बताएँगे।', cap: 'Aapki website kitni fast hai? Comment karo SPEED, hum check karke batayenge.' },
    ],
    caption: '53% log website chhod dete hain agar woh 3 second mein nahi khulti 😳 (Google mobile study)\n\nAur aapko pata bhi nahi chalta.\n\nSave karo ye 3 fixes:\n1. Speed\n2. Bada booking button\n3. WhatsApp pe 1 tap\n\nAapki website kitni fast hai? Comment karo SPEED, hum check karke batayenge 👇',
    tags: '#websitespeed #webdesign #smallbusinessindia #businesstips #digitalmarketingindia #websitetips #startupindia #lazyxtech',
  },
  {
    // viral angle: contrarian ("Insta page is not a website"), relatable loss to a competitor, comment bait
    id: 'insta', business: 'insta', cta: 'WEBSITE',
    lines: [
      { kind: 'hook', t2: 'Insta page', t1: 'website nahi hai.', t3: 'aur Google pe aap ho hi nahi', vo: 'सिर्फ़ Instagram page है, website नहीं? तो Google पे आप exist ही नहीं करते।', cap: 'Sirf Instagram page hai, website nahi? Toh Google pe aap exist hi nahi karte.' },
      { kind: 'gone', t1: 'customer ne Google kiya', t2: 'kuchh nahi mila.', vo: 'Customer आपका नाम Google करता है, और मिलता है, कुछ नहीं।', cap: 'Customer aapka naam Google karta hai, aur milta hai, kuchh nahi.' },
      { kind: 'intro', t1: 'phir order gaya', t2: 'competitor ko.', vo: 'फिर वो order देता है, आपके competitor को।', cap: 'Phir woh order deta hai, aapke competitor ko.' },
      { kind: 'words', t1: 'website se milta hai', vo: 'Website से मिलता है google, trust, और सीधे orders।', cap: 'Website se milta hai Google, trust, aur seedhe orders.', words: ['google', 'trust', 'orders'] },
      { kind: 'ui', t1: 'aap so rahe ho', t2: 'enquiry aa rahi hai', t3: '24x7, bina call ke', vo: 'आप सो रहे हो, तब भी enquiry आती रहती है।', cap: 'Aap so rahe ho, tab bhi enquiry aati rehti hai.' },
      { kind: 'grid', t1: 'chhota ho ya bada', t2: 'website zaroori hai', vo: 'Business छोटा हो या बड़ा, website ज़रूरी है।', cap: 'Business chhota ho ya bada, website zaroori hai.' },
      { kind: 'outro', t1: 'aapki website', t2: 'kab banegi?', t3: 'comment karo', vo: 'Website बनवानी है? Comment करो WEBSITE।', cap: 'Website banwani hai? Comment karo WEBSITE.' },
    ],
    caption: 'Sirf Instagram page hai, website nahi? 👀\n\nCustomer aapka naam Google karta hai, kuchh nahi milta, aur order competitor ko chala jaata hai.\n\nWebsite = Google + trust + seedhe orders, 24x7.\n\nWebsite banwani hai? Comment karo WEBSITE ya visit lazyx.in',
    tags: '#instagrambusiness #website #googlesearch #smallbusinessindia #localbusiness #webdesign #startupindia #lazyxtech',
  },
  {
    id: 'agency', business: 'agency',
    lines: [
      { kind: 'hook', vo: 'तीन second. बस इतना time है आपकी website के पास।', cap: 'Teen second. Bas itna time hai aapki website ke paas.' },
      { kind: 'gone', vo: 'उसके बाद customer, scroll करके चला जाता है।', cap: 'Uske baad customer, scroll karke chala jaata hai.' },
      { kind: 'intro', vo: 'इसीलिए हम हैं, LazyXTech।', cap: 'Isiliye hum hain, LazyXTech.' },
      { kind: 'words', vo: 'हम design करते हैं websites, apps, और brands।', cap: 'Hum design karte hain websites, apps, aur brands.', words: ['websites', 'apps', 'brands'] },
      { kind: 'ui', vo: 'Fast, clean, और ऐसे interfaces जो customer को रोक लें।', cap: 'Fast, clean, aur aise interfaces jo customer ko rok lein.' },
      { kind: 'grid', vo: 'हर business के लिए, एक अलग design।', cap: 'Har business ke liye, ek alag design.' },
      { kind: 'outro', vo: 'अगली website आपकी हो सकती है। Comment करो WEBSITE।', cap: 'Agli website aapki ho sakti hai. Comment karo WEBSITE.' },
    ],
    caption: 'Teen second. Bas itna time hai aapki website ke paas ⏳\n\nUske baad customer scroll karke chala jaata hai.\n\nHum design karte hain websites, apps aur brands: fast, clean, aur aise jo customer ko rok lein.\n\nAgli website aapki ho sakti hai. Comment karo WEBSITE ya visit lazyx.in',
    tags: '#webdesign #motiondesign #uiux #websitedesign #appdesign #branding #smallbusinessindia #startupindia #lazyxtech',
  },
];
