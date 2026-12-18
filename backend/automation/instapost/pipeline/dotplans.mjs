/**
 * Plans for the "dot" format (minimal Swiss motion design, 60 fps). vo = what the Indian voice speaks
 * (Hindi script + English words), cap = Roman Hinglish captions. Scene kinds are fixed by the design.
 */
export const DOT = [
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
