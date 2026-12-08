/**
 * Value-first "website plan" reels in Hinglish. Each plan is our own writing.
 * `vo` is what the voice reads (Devanagari Hindi + English words, so the Hindi voice sounds natural),
 * `cap` is the on-screen caption in Roman Hinglish (how people type on Instagram).
 * No invented numbers about real clients: the mockups are examples of what we would build.
 */
export const EXPLAINERS = [
  {
    id: 'cafe', set: 'cafe', business: 'cafe',
    hook: ['Agar main ek cafe ki', 'website banata', 'toh aise banata'],
    lines: [
      { vo: 'अगर मुझे एक cafe की website बनानी हो, तो मैं ऐसे बनाता।', cap: 'Agar mujhe ek cafe ki website banani ho, toh main aise banata.' },
      { vo: 'Step one: photo वाला menu. Customer को पहले ही दिख जाए कि क्या मिलेगा।', cap: 'Step 1: photo wala menu. Customer ko pehle hi dikh jaye ki kya milega.', title: 'Photo wala menu', widget: 'menu', data: { title: 'Menu', items: ['Cappuccino|☕', 'Cold coffee|🧋', 'Paneer sandwich|🥪', 'Brownie|🍫'] } },
      { vo: 'Step two: WhatsApp order button. एक tap, और order सीधा आपके phone पर।', cap: 'Step 2: WhatsApp order button. Ek tap, aur order seedha aapke phone par.', title: 'WhatsApp order', widget: 'whatsapp', data: { chat: ['2 cold coffee please', 'Ji! 10 min mein ready', 'Order confirmed ✅'] } },
      { vo: 'Step three: Google reviews सबसे ऊपर। नया customer पहले भरोसा ढूंढता है।', cap: 'Step 3: Google reviews sabse upar. Naya customer pehle bharosa dhoondhta hai.', title: 'Reviews sabse upar', widget: 'reviews', data: { items: ['Best cold coffee!', 'Cozy vibe, fast service', 'Weekend spot ❤️'] } },
      { vo: 'Step four: table booking. Weekend पर line नहीं, पहले से seat pakki।', cap: 'Step 4: table booking. Weekend par line nahi, pehle se seat pakki.', title: 'Table booking', widget: 'booking', data: { items: ['5:00', '6:00', '7:00', '7:30', '8:00', '9:00'] } },
      { vo: 'Step five: Google Maps पर सही location, ताकि "cafe near me" में आप सबसे पहले दिखो।', cap: 'Step 5: Google Maps par sahi location, taaki "cafe near me" mein aap pehle dikho.', title: 'Near me mein top', widget: 'map', data: { query: 'cafe near me', items: ['Your Cafe'] } },
      { vo: 'Result? Website खुद customers लाएगी। ऐसी website चाहिए? LazyXTech को DM करो, PROJECT।', cap: 'Result? Website khud customers layegi. Aisi website chahiye? DM karo PROJECT.', title: 'Cafe website plan' },
    ],
    caption: 'Agar mujhe ek cafe ki website banani ho, toh main aise banata ☕\n\n1️⃣ Photo wala menu\n2️⃣ WhatsApp order button\n3️⃣ Google reviews sabse upar\n4️⃣ Table booking\n5️⃣ "Cafe near me" mein top\n\nKaunsa step aapke cafe mein missing hai? Comment karo 👇\nAisi website chahiye? DM karo PROJECT ya visit lazyx.in',
    tags: '#cafe #cafeowner #restaurantbusiness #websitedesign #smallbusinessindia #businessideas #digitalmarketing #lazyxtech',
  },
  {
    id: 'gym', set: 'gym', business: 'gym',
    hook: ['Agar main ek gym ki', 'website banata', 'toh aise banata'],
    lines: [
      { vo: 'अगर मुझे एक gym की website बनानी हो, तो मैं ऐसे बनाता।', cap: 'Agar mujhe ek gym ki website banani ho, toh main aise banata.' },
      { vo: 'Step one: साफ membership plans. Price छुपाओ मत, compare करना आसान बनाओ।', cap: 'Step 1: saaf membership plans. Price chhupao mat, compare karna aasaan banao.', title: 'Clear plans', widget: 'pricing', data: { title: 'Membership', items: ['Monthly', 'Quarterly', 'Yearly'] } },
      { vo: 'Step two: free trial booking. पहले try, फिर join. Slot चुनो और हो गया।', cap: 'Step 2: free trial booking. Pehle try, phir join. Slot chuno aur ho gaya.', title: 'Free trial booking', widget: 'booking', data: { title: 'Free trial', items: ['6 AM', '7 AM', '8 AM', '5 PM', '6 PM', '7 PM'] } },
      { vo: 'Step three: trainers की profiles. लोग machine नहीं, इंसान से जुड़ते हैं।', cap: 'Step 3: trainers ki profiles. Log machine nahi, insaan se judte hain.', title: 'Trainer profiles', widget: 'team', data: { title: 'Trainers', items: ['Coach Arjun|Strength', 'Coach Riya|Fat loss', 'Coach Sam|Mobility'] } },
      { vo: 'Step four: members की real transformation photos, उनकी permission के साथ।', cap: 'Step 4: members ki real transformation photos, unki permission ke saath.', title: 'Transformations', widget: 'gallery', data: { title: 'Transformations', items: ['💪', '🏋️', '🔥', '🥇', '🏃', '⚡'] } },
      { vo: 'Step five: WhatsApp button, ताकि सवाल पूछना एक second का काम हो।', cap: 'Step 5: WhatsApp button, taaki sawaal poochna ek second ka kaam ho.', title: 'WhatsApp pe sawaal', widget: 'whatsapp', data: { chat: ['Trial kab le sakte hain?', 'Kal 7 AM free hai!', 'Done, aa raha hoon 💪'] } },
      { vo: 'Result? Website आपका best salesman बनेगी। ऐसी website चाहिए? LazyXTech को DM करो, PROJECT।', cap: 'Result? Website aapka best salesman banegi. DM karo PROJECT.', title: 'Gym website plan' },
    ],
    caption: 'Agar mujhe ek gym ki website banani ho, toh main aise banata 💪\n\n1️⃣ Clear membership plans\n2️⃣ Free trial booking\n3️⃣ Trainer profiles\n4️⃣ Real transformations\n5️⃣ WhatsApp button\n\nAapke gym mein kaunsa missing hai? Comment karo 👇\nAisi website chahiye? DM karo PROJECT ya visit lazyx.in',
    tags: '#gym #gymowner #fitnessbusiness #websitedesign #smallbusinessindia #businessideas #lazyxtech',
  },
  {
    id: 'clinic', set: 'clinic', business: 'clinic',
    hook: ['Agar main ek clinic ki', 'website banata', 'toh aise banata'],
    lines: [
      { vo: 'अगर मुझे एक clinic की website बनानी हो, तो मैं ऐसे बनाता।', cap: 'Agar mujhe ek clinic ki website banani ho, toh main aise banata.' },
      { vo: 'Step one: online appointment. Patient को call करके wait नहीं करना पड़े।', cap: 'Step 1: online appointment. Patient ko call karke wait nahi karna pade.', title: 'Online appointment', widget: 'booking', data: { title: 'Appointment', items: ['10:00', '10:30', '11:00', '5:00', '5:30', '6:00'] } },
      { vo: 'Step two: doctors की profile, उनकी speciality के साथ।', cap: 'Step 2: doctors ki profile, unki speciality ke saath.', title: 'Doctor profiles', widget: 'team', data: { title: 'Doctors', items: ['Doctor 1|General physician', 'Doctor 2|Skin', 'Doctor 3|Child care'] } },
      { vo: 'Step three: patients के reviews. Health में भरोसा सबसे ज़रूरी है।', cap: 'Step 3: patients ke reviews. Health mein bharosa sabse zaroori hai.', title: 'Patient reviews', widget: 'reviews', data: { items: ['Very caring doctor', 'No waiting, on time', 'Clean and calm clinic'] } },
      { vo: 'Step four: mobile पर fast. ज़्यादातर patients phone से ही ढूंढते हैं।', cap: 'Step 4: mobile par fast. Zyadatar patients phone se hi dhoondhte hain.', title: 'Mobile par fast', widget: 'speed', data: { items: ['Mobile', 'Fast', 'Secure'] } },
      { vo: 'Step five: Google Maps और "clinic near me", ताकि emergency में आप पहले मिलो।', cap: 'Step 5: Google Maps aur "clinic near me", taaki zaroorat mein aap pehle milo.', title: 'Near me mein top', widget: 'map', data: { query: 'clinic near me', items: ['Your Clinic'] } },
      { vo: 'ऐसी website चाहिए? LazyXTech को DM करो, PROJECT।', cap: 'Aisi website chahiye? DM karo PROJECT.', title: 'Clinic website plan' },
    ],
    caption: 'Agar mujhe ek clinic ki website banani ho, toh main aise banata 🩺\n\n1️⃣ Online appointment\n2️⃣ Doctor profiles\n3️⃣ Patient reviews\n4️⃣ Mobile par fast\n5️⃣ "Clinic near me" mein top\n\nAapke clinic mein kaunsa missing hai? 👇\nDM karo PROJECT ya visit lazyx.in',
    tags: '#clinic #doctor #healthcarebusiness #websitedesign #smallbusinessindia #lazyxtech',
  },
  {
    id: 'salon', set: 'salon', business: 'salon',
    hook: ['Agar main ek salon ki', 'website banata', 'toh aise banata'],
    lines: [
      { vo: 'अगर मुझे एक salon की website बनानी हो, तो मैं ऐसे बनाता।', cap: 'Agar mujhe ek salon ki website banani ho, toh main aise banata.' },
      { vo: 'Step one: before after gallery. काम खुद बोलेगा।', cap: 'Step 1: before-after gallery. Kaam khud bolega.', title: 'Before-after gallery', widget: 'gallery', data: { title: 'Our work', items: ['💇‍♀️', '💅', '✨', '💄', '🌸', '🪞'] } },
      { vo: 'Step two: services और prices एक जगह। कोई confusion नहीं।', cap: 'Step 2: services aur prices ek jagah. Koi confusion nahi.', title: 'Services + prices', widget: 'menu', data: { title: 'Services', items: ['Haircut|✂️', 'Hair spa|💆', 'Nails|💅', 'Bridal|👰'] } },
      { vo: 'Step three: online slot booking, ताकि chair कभी खाली ना रहे।', cap: 'Step 3: online slot booking, taaki chair kabhi khaali na rahe.', title: 'Slot booking', widget: 'booking', data: { items: ['11:00', '12:00', '1:30', '3:00', '4:30', '6:00'] } },
      { vo: 'Step four: Instagram और reviews website पर। लोग पहले vibe देखते हैं।', cap: 'Step 4: Instagram aur reviews website par. Log pehle vibe dekhte hain.', title: 'Reviews + Insta', widget: 'reviews', data: { items: ['Loved my new look!', 'Super friendly staff', 'Best hair spa 💜'] } },
      { vo: 'Step five: WhatsApp button, एक message में booking pakki।', cap: 'Step 5: WhatsApp button, ek message mein booking pakki.', title: 'WhatsApp booking', widget: 'whatsapp', data: { chat: ['Sunday hair spa?', '4:30 free hai 💜', 'Booked ✅'] } },
      { vo: 'ऐसी website चाहिए? LazyXTech को DM करो, PROJECT।', cap: 'Aisi website chahiye? DM karo PROJECT.', title: 'Salon website plan' },
    ],
    caption: 'Agar mujhe ek salon ki website banani ho, toh main aise banata 💇‍♀️\n\n1️⃣ Before-after gallery\n2️⃣ Services + prices\n3️⃣ Online slot booking\n4️⃣ Reviews + Instagram\n5️⃣ WhatsApp booking\n\nKaunsa step sabse zaroori laga? 👇\nDM karo PROJECT ya visit lazyx.in',
    tags: '#salon #salonowner #beautybusiness #websitedesign #smallbusinessindia #lazyxtech',
  },
];

// three-person cast per reel, rotated so faces change too
export const CASTS = [
  [{ skin: '#C68642', hair: '#1b1410', shirt: '#04CFA5', pants: '#22324a', shoes: '#f5f5f5', hairStyle: 'short' }, { skin: '#E0AC69', hair: '#2a1a12', shirt: '#FF7A59', pants: '#3b2a4a', shoes: '#222', hairStyle: 'long' }, { skin: '#8D5524', hair: '#111', shirt: '#7C5CFF', pants: '#1d2a3a', shoes: '#fff', hairStyle: 'curly' }],
  [{ skin: '#E0AC69', hair: '#2a1a12', shirt: '#04CFA5', pants: '#1d2a3a', shoes: '#fff', hairStyle: 'bun' }, { skin: '#A0663C', hair: '#18120f', shirt: '#FFD23F', pants: '#22324a', shoes: '#222', hairStyle: 'cap', accent: '#3B6BFF' }, { skin: '#F1C27D', hair: '#3b2416', shirt: '#FF7AB6', pants: '#2a2a3a', shoes: '#fff', hairStyle: 'long' }],
  [{ skin: '#8D5524', hair: '#0f0d12', shirt: '#04CFA5', pants: '#2a2a3a', shoes: '#fff', hairStyle: 'curly' }, { skin: '#F1C27D', hair: '#3b2416', shirt: '#3B6BFF', pants: '#1d2a3a', shoes: '#222', hairStyle: 'short' }, { skin: '#C68642', hair: '#1b1410', shirt: '#FF7A59', pants: '#3b2a4a', shoes: '#fff', hairStyle: 'bun' }],
];
