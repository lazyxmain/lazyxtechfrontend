/**
 * "Glow-up" reels: cinematic before -> after website transformation (fast, ~20 s).
 * Hook in frame 1 (cold open, the problem), 3 quick punch-ins on what's wrong, a snap reveal,
 * then the redesign's features, a result line and "Comment WEBSITE".
 * The sites are illustrative examples (labelled "Example redesign"), not real clients.
 * vo = Hindi voice text (Devanagari + English words), cap = Roman Hinglish caption.
 */
export const GLOW = [
  {
    id: 'clinic', business: 'clinic',
    site: { name: 'CityCare Clinic', emoji: '🩺', color: '#14B8A6', tagline: 'Doctor se milna, ab ek tap door', services: ['General checkup', 'Dental care', 'Lab tests'], cta: 'Book appointment' },
    hookText: ['YE WEBSITE', 'ROZ PATIENTS', 'BHAGA RAHI THI'],
    lines: [
      { kind: 'hook', vo: 'ये clinic की website रोज़ patients भगा रही थी।', cap: 'Ye clinic ki website roz patients bhaga rahi thi.' },
      { kind: 'problem', vo: 'छोटा text, slow loading, और appointment का button ही नहीं।', cap: 'Chhota text, slow loading, aur appointment ka button hi nahi.', issues: ['Chhota text', 'Slow loading', 'No booking button'] },
      { kind: 'reveal', vo: 'तो हमने इसे पूरा बदल दिया।', cap: 'Toh humne ise poora badal diya.' },
      { kind: 'feature', vo: 'साफ़ design, एक tap में appointment, और WhatsApp पर सीधी बात।', cap: 'Saaf design, ek tap mein appointment, aur WhatsApp par seedhi baat.', focus: 'cta', labels: ['Clean design', '1-tap booking', 'WhatsApp'] },
      { kind: 'result', vo: 'Mobile पर तेज़, Google पर ready।', cap: 'Mobile par tez, Google par ready.' },
      { kind: 'outro', vo: 'आपकी website को भी glow up चाहिए? Comment करो, WEBSITE।', cap: 'Aapki website ko bhi glow up chahiye? Comment karo WEBSITE.' },
    ],
    caption: 'Ye clinic ki website roz patients bhaga rahi thi 😬\n\nBefore: chhota text, slow loading, booking button hi nahi.\nAfter: clean design, 1-tap appointment, WhatsApp, mobile-first.\n\n(Example redesign by LazyXTech)\n\nAapki website ko bhi glow up chahiye? Comment karo WEBSITE ya visit lazyx.in',
    tags: '#websiteredesign #beforeandafter #clinic #doctor #webdesign #smallbusinessindia #glowup #lazyxtech',
  },
  {
    id: 'salon', business: 'salon',
    site: { name: 'Velvet Salon', emoji: '💇', color: '#EC4899', tagline: 'Your glow-up starts here', services: ['Hair styling', 'Bridal makeup', 'Skin care'], cta: 'Book a slot' },
    hookText: ['RUKO!', 'AISI WEBSITE PE CUSTOMER', '3 SEC MEIN BHAAGTA HAI'],
    lines: [
      { kind: 'hook', vo: 'रुको! अगर आपकी website भी ऐसी है, तो customer तीन second में भाग जाता है।', cap: 'Ruko! Agar aapki website bhi aisi hai, toh customer 3 second mein bhaag jaata hai.' },
      { kind: 'problem', vo: 'धुंधली photos, prices गायब, और booking button? ढूंढते रह जाओ।', cap: 'Dhundhli photos, prices gaayab, aur booking button? Dhoondhte reh jao.', issues: ['Dhundhli photos', 'No prices', 'No booking button'] },
      { kind: 'reveal', vo: 'अब देखो, हमने क्या किया।', cap: 'Ab dekho, humne kya kiya.' },
      { kind: 'feature', vo: 'Premium look, साफ़ prices, और एक tap में booking।', cap: 'Premium look, saaf prices, aur ek tap mein booking.', focus: 'cta', labels: ['Premium look', 'Clear prices', '1-tap booking'] },
      { kind: 'result', vo: 'Salon वही, पर अब website खुद customers लाती है।', cap: 'Salon wahi, par ab website khud customers laati hai.' },
      { kind: 'outro', vo: 'आपको भी चाहिए? Comment करो WEBSITE, बाकी हम सम्भाल लेंगे।', cap: 'Aapko bhi chahiye? Comment karo WEBSITE, baaki hum sambhaal lenge.' },
    ],
    caption: 'Ruko! Aapki website bhi aisi hai? 😬\n\nBefore: dhundhli photos, no prices, booking button gayab.\nAfter: premium look, clear prices, 1-tap booking.\n\n(Example redesign by LazyXTech)\n\nAapki website ko bhi glow up chahiye? Comment karo WEBSITE ya visit lazyx.in',
    tags: '#websiteredesign #beforeandafter #salon #salonowner #webdesign #smallbusinessindia #glowup #lazyxtech',
  },
  {
    id: 'bakery', business: 'bakery',
    site: { name: 'Crumb & Co. Bakery', emoji: '🥐', color: '#F59E0B', tagline: 'Fresh bakes, delivered warm', services: ['Custom cakes', 'Fresh bread', 'Party orders'], cta: 'Order on WhatsApp' },
    hookText: ['ITNA ACHHA CAKE', 'PAR WEBSITE?', 'BILKUL BEKAAR'],
    lines: [
      { kind: 'hook', vo: 'इतना अच्छा cake, पर website? बिल्कुल बेकार।', cap: 'Itna achha cake, par website? Bilkul bekaar.' },
      { kind: 'problem', vo: 'Menu का pdf, धुंधली photos, और order करने का कोई तरीका नहीं।', cap: 'Menu ka PDF, dhundhli photos, aur order karne ka koi tareeka nahi.', issues: ['PDF menu', 'Dhundhli photos', 'No order button'] },
      { kind: 'reveal', vo: 'तो हमने इसे पूरा बदल दिया।', cap: 'Toh humne ise poora badal diya.' },
      { kind: 'feature', vo: 'मुंह में पानी लाने वाली photos, और WhatsApp पर सीधा order।', cap: 'Munh mein paani laane wali photos, aur WhatsApp par seedha order.', focus: 'cta', labels: ['Tasty photos', 'Live menu', 'WhatsApp order'] },
      { kind: 'result', vo: 'Cake जितनी अच्छी, उतनी ही अच्छी website।', cap: 'Cake jitni achhi, utni hi achhi website.' },
      { kind: 'outro', vo: 'आपकी website को भी glow up चाहिए? Comment करो, WEBSITE।', cap: 'Aapki website ko bhi glow up chahiye? Comment karo WEBSITE.' },
    ],
    caption: 'Itna achha cake, par website? Bilkul bekaar 😬\n\nBefore: PDF menu, dhundhli photos, order ka koi tareeka nahi.\nAfter: tasty photos, live menu, WhatsApp order.\n\n(Example redesign by LazyXTech)\n\nAapki website ko bhi glow up chahiye? Comment karo WEBSITE ya visit lazyx.in',
    tags: '#websiteredesign #beforeandafter #bakery #homebaker #webdesign #smallbusinessindia #glowup #lazyxtech',
  },
];
