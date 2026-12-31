// Xayrullo Coin — server qismi (Cloudflare Pages, _worker.js + D1)
// Kerakli sozlamalar (Cloudflare panelida):
//   DB        — D1 ma'lumotlar bazasi bog'lanishi (binding)
//   BOT_TOKEN — BotFather bergan bot tokeni (Secret sifatida)
//   CHANNEL   — kanal: @username yoki -100... ko'rinishidagi ID (bot kanalda admin bo'lishi shart)

const INVITER_BONUS = 2500;   // taklif qilgan odamga
const NEWBIE_BONUS = 1000;    // taklif bilan kelgan yangi o'yinchiga
const DAILY_BONUS = 500;
const REGEN_PER_SEC = 2;
const MAX_TAPS_PER_SEC = 20;
const REFILLS_PER_DAY = 3;
const REFILL_MS = 3 * 3600e3; // "To'liq energiya" bonuslari ishlatilgandan 3 soat o'tib yana to'ladi
const CHANNEL_BONUS = 1000;  // kanalga obuna uchun (bir marta)
const OFFLINE_CAP_MS = 3 * 3600e3; // yo'qligingizda ko'pi bilan 3 soatlik daromad
const DAILY_REWARDS = [500, 1000, 2000, 3000, 5000, 7500, 10000, 15000, 25000, 50000];
const COMBO_REWARD = 20000;
const CARD_MAX_LV = 50;
const REF10_GOAL = 10, REF10_PRIZE = 100000; // 10 ta do'st — 100 000 tanga
const REF_TIERS = [{ k: "ref3", g: 3, p: 25000 }, { k: "ref5", g: 5, p: 50000 }, { k: "ref10", g: 10, p: 100000 }, { k: "ref15", g: 15, p: 300000 }, { k: "ref20", g: 20, p: 600000 }, { k: "ref21", g: 21, p: 800000 }, { k: "ref22", g: 22, p: 1000000 }, { k: "ref23", g: 23, p: 1500000 }, { k: "ref24", g: 24, p: 2000000 }, { k: "ref25", g: 25, p: 2500000 }, { k: "ref26", g: 26, p: 3000000 }, { k: "ref27", g: 27, p: 4000000 }, { k: "ref28", g: 28, p: 5000000 }, { k: "ref29", g: 29, p: 6000000 }, { k: "ref30", g: 30, p: 7000000 }];
const LATE_REF_MS = 14 * 24 * 3600e3; // yangi o'yinchi 48 soat ichida taklif havolasi bilan kirsa ham hisoblanadi

// Kartalar (Hamster "Mine" g'oyasi): bc — boshlang'ich narx, bp — 1-darajadagi soatlik daromad
const CARDS = [
  { id: "phone",   cat: "ijod",   ic: "📱", n: "Telefon kamera",    d: "Hamma narsa shundan boshlangan", bc: 500,   bp: 40 },
  { id: "edit",    cat: "ijod",   ic: "✂️", n: "Montaj",            d: "Videolarni kesib-ulash mahorati", bc: 1000,  bp: 80 },
  { id: "mobi",    cat: "ijod",   ic: "🎥", n: "Mobilografiya",     d: "Biznes uchun video kontent", bc: 2000, bp: 150 },
  { id: "insta",   cat: "ijod",   ic: "📸", n: "Instagram sahifa",  d: "12 000+ obunachi", bc: 5000, bp: 350, req: ["mobi", 1] },
  { id: "film",    cat: "ijod",   ic: "🎭", n: "Kino rollari",      d: "Film va ko'rsatuvlarda", bc: 10000, bp: 600, req: ["edit", 3] },
  { id: "clip",    cat: "ijod",   ic: "🎵", n: "\"Janze\" klipi",  d: "Birinchi musiqiy klip", bc: 25000, bp: 1300, req: ["film", 2] },
  { id: "osiyo",   cat: "biznes", ic: "🍜", n: "Osiyo oshxonasi",   d: "Mijoz: restoran", bc: 3000, bp: 200 },
  { id: "wedding", cat: "biznes", ic: "💍", n: "Yulduz Wedding",    d: "Mijoz: to'y saloni", bc: 6000, bp: 380 },
  { id: "parfum",  cat: "biznes", ic: "🌸", n: "Elite parfum",      d: "Mijoz: atir do'koni", bc: 8000, bp: 480 },
  { id: "almas",   cat: "biznes", ic: "🔧", n: "Almas texnika",     d: "Mijoz: santexnika va texnika", bc: 12000, bp: 700, req: ["osiyo", 2] },
  { id: "ads",     cat: "biznes", ic: "📣", n: "Shahrixon reklamasi", d: "Shahar bo'ylab reklama", bc: 20000, bp: 1100, req: ["almas", 2] },
  { id: "school",  cat: "hayot",  ic: "🏫", n: "25-maktab",         d: "2010-yildan boshlangan yo'l", bc: 800, bp: 60 },
  { id: "korean",  cat: "hayot",  ic: "🇰🇷", n: "Koreys tili",       d: "26-maktabda o'rganilgan", bc: 4000, bp: 280, req: ["school", 2] },
  { id: "abroriy", cat: "hayot",  ic: "🎓", n: "Ustoz Abroriy",     d: "San'atga ilk qadam (2019)", bc: 7000, bp: 450 },
  { id: "ahad",    cat: "hayot",  ic: "🎞️", n: "Ustoz Ahad Qayum",  d: "Toshkentdagi shogirdlik", bc: 15000, bp: 900, req: ["abroriy", 3] },
  { id: "tashkent",cat: "hayot",  ic: "🏙️", n: "Toshkent tajribasi", d: "2021–2023 yillar", bc: 30000, bp: 1600, req: ["ahad", 2] },
  // Yangi kartalar
  { id: "podcast", cat: "ijod",   ic: "🎙️", n: "Podkast",           d: "O'z ko'rsatuvim", bc: 40000, bp: 2000, req: ["clip", 2] },
  { id: "shop",    cat: "biznes", ic: "🛍️", n: "Onlayn do'kon",     d: "Telegram orqali savdo", bc: 50000, bp: 2500, req: ["ads", 2] },
  { id: "korea",   cat: "hayot",  ic: "✈️", n: "Koreyaga sayohat",  d: "Orzu qilingan safar", bc: 60000, bp: 3000, req: ["korean", 5] },
  // 2-to'plam: katta kartalar
  { id: "fans",    cat: "hayot",  ic: "❤️", n: "Muxlislar mehri",   d: "Minglab obunachilar", bc: 60000, bp: 2800, req: ["insta", 5] },
  { id: "youtube", cat: "ijod",   ic: "📺", n: "YouTube kanal",     d: "Katta auditoriya", bc: 70000, bp: 3200, req: ["podcast", 2] },
  { id: "studio",  cat: "biznes", ic: "🎚️", n: "Shaxsiy studiya",   d: "O'z studiyam", bc: 80000, bp: 3600, req: ["shop", 2] },
  { id: "serial",  cat: "ijod",   ic: "🎞️", n: "Serialda bosh rol", d: "Televizorda", bc: 90000, bp: 4000, req: ["film", 5] },
  { id: "car",     cat: "hayot",  ic: "🚗", n: "Birinchi mashina",  d: "Orzu ushaldi", bc: 100000, bp: 4500, req: ["korea", 2] },
  { id: "agency",  cat: "biznes", ic: "🏢", n: "SMM agentlik",      d: "O'z jamoam bilan", bc: 120000, bp: 5200, req: ["ads", 5] },
  { id: "concert", cat: "ijod",   ic: "🎤", n: "Yakkaxon konsert",  d: "To'la zal", bc: 150000, bp: 6500, req: ["clip", 5] },
  { id: "brand",   cat: "biznes", ic: "👕", n: "Shaxsiy brend",     d: "Kiyim va aksessuarlar", bc: 200000, bp: 8500, req: ["agency", 3] },
  { id: "album",   cat: "ijod",   ic: "💿", n: "Albom",             d: "Birinchi albomim", bc: 250000, bp: 10000, req: ["concert", 3] },
  { id: "house",   cat: "hayot",  ic: "🏡", n: "O'z uyim",          d: "Yangi uy", bc: 300000, bp: 12000, req: ["car", 5] },
  { id: "franchise", cat: "biznes", ic: "🌐", n: "Franchayzing",    d: "Butun O'zbekiston bo'ylab", bc: 350000, bp: 14000, req: ["brand", 3] },
  { id: "family",  cat: "hayot",  ic: "👨‍👩‍👧", n: "Oila baxti",   d: "Eng katta boylik", bc: 500000, bp: 20000, req: ["house", 3] },
  // 3-to'plam: eng katta kartalar
  { id: "sport",    cat: "hayot",  ic: "🏋️", n: "Sport zali",          d: "Sog'lom tana", bc: 50000, bp: 2400, req: ["school", 3] },
  { id: "tiktok",   cat: "ijod",   ic: "🎶", n: "TikTok sahifa",       d: "Millionlab ko'rishlar", bc: 45000, bp: 2200, req: ["insta", 3] },
  { id: "dubbing",  cat: "ijod",   ic: "🎧", n: "Dublyaj",             d: "Ovozim filmlarda", bc: 110000, bp: 4800, req: ["serial", 2] },
  { id: "course",   cat: "biznes", ic: "🧑‍🏫", n: "Mobilograflar kursi", d: "Shogirdlar tayyorlash", bc: 140000, bp: 6000, req: ["agency", 2] },
  { id: "cafe",     cat: "biznes", ic: "☕", n: "Kofexona",            d: "O'z kofexonam", bc: 180000, bp: 7500, req: ["studio", 3] },
  { id: "travel",   cat: "hayot",  ic: "🏝️", n: "Dubayga sayohat",     d: "Dam olish", bc: 220000, bp: 9000, req: ["korea", 5] },
  { id: "director", cat: "ijod",   ic: "🎭", n: "Rejissyorlik",        d: "O'z filmimni olaman", bc: 400000, bp: 15000, req: ["serial", 5] },
  { id: "app",      cat: "biznes", ic: "📲", n: "Mobil ilova",         d: "Play Market va App Store", bc: 450000, bp: 17000, req: ["franchise", 2] },
  { id: "charity",  cat: "hayot",  ic: "🤲", n: "Xayriya jamg'armasi", d: "Yaxshilik qilish", bc: 600000, bp: 22000, req: ["family", 2] },
  { id: "festival", cat: "ijod",   ic: "🏅", n: "Kinofestival mukofoti", d: "Eng yaxshi film", bc: 800000, bp: 28000, req: ["director", 3] },
  { id: "invest",   cat: "biznes", ic: "📈", n: "Investitsiya",        d: "Pul ishlaydi", bc: 1000000, bp: 35000, req: ["app", 3] },
  { id: "tour",     cat: "ijod",   ic: "🌍", n: "Gastrol safari",      d: "Dunyo bo'ylab konsertlar", bc: 1200000, bp: 40000, req: ["album", 3] },
  { id: "holding",  cat: "biznes", ic: "🏦", n: "Xolding",             d: "Kompaniyalar guruhi", bc: 2000000, bp: 65000, req: ["invest", 5] },
  { id: "legend",   cat: "hayot",  ic: "🌟", n: "Afsonaviy hayot",     d: "Orzular ro'yobi", bc: 3000000, bp: 90000, req: ["charity", 5] },
  // 4-to'plam: afsonaviy kartalar (yuqori darajadagilar uchun)
  { id: "drone", cat: "ijod", ic: "🚁", n: "Dron bilan suratga olish", d: "Osmondan kadrlar", bc: 1500000, bp: 42000, req: ["festival", 2] },
  { id: "cinema", cat: "ijod", ic: "🎬", n: "Kinoteatr premyerasi", d: "Filmim katta ekranda", bc: 2200000, bp: 61600, req: ["festival", 3] },
  { id: "anime", cat: "ijod", ic: "🖌️", n: "Multfilm studiyasi", d: "O'z multfilmim", bc: 3000000, bp: 84000, req: ["drone", 3] },
  { id: "vfx", cat: "ijod", ic: "🪄", n: "VFX effektlar", d: "Hollivud darajasida", bc: 4000000, bp: 112000, req: ["cinema", 3] },
  { id: "netflix", cat: "ijod", ic: "📡", n: "Striming platformasi", d: "Serialim dunyo bo'ylab", bc: 6000000, bp: 168000, req: ["vfx", 3] },
  { id: "oscar", cat: "ijod", ic: "🏆", n: "Xalqaro mukofot", d: "Dunyo tan oldi", bc: 9000000, bp: 252000, req: ["netflix", 3] },
  { id: "stadium", cat: "ijod", ic: "🏟️", n: "Stadion konserti", d: "50 000 tomoshabin", bc: 13000000, bp: 364000, req: ["tour", 5] },
  { id: "worldtour", cat: "ijod", ic: "🗺️", n: "Jahon gastroli", d: "30 ta davlat", bc: 18000000, bp: 504000, req: ["stadium", 3] },
  { id: "academy", cat: "ijod", ic: "🎓", n: "Kino akademiyasi", d: "Yosh rejissyorlar uchun", bc: 25000000, bp: 700000, req: ["oscar", 3] },
  { id: "legacy", cat: "ijod", ic: "📜", n: "Ijodiy meros", d: "Avlodlarga qoladigan asarlar", bc: 35000000, bp: 980000, req: ["academy", 3] },
  { id: "mall", cat: "biznes", ic: "🏬", n: "Savdo markazi", d: "Shahrixonda eng kattasi", bc: 1600000, bp: 44800, req: ["invest", 2] },
  { id: "factory", cat: "biznes", ic: "🏭", n: "Padosh fabrikasi", d: "O'zbekiston bo'ylab yetkazib berish", bc: 2400000, bp: 67200, req: ["mall", 2] },
  { id: "logistics", cat: "biznes", ic: "🚚", n: "Logistika kompaniyasi", d: "Yuk tashish parki", bc: 3200000, bp: 89600, req: ["factory", 3] },
  { id: "export", cat: "biznes", ic: "🚢", n: "Eksport", d: "Mahsulot chet elga", bc: 4500000, bp: 126000, req: ["logistics", 3] },
  { id: "bankx", cat: "biznes", ic: "💳", n: "Shaxsiy bank", d: "Moliya imperiyasi", bc: 6500000, bp: 182000, req: ["holding", 3] },
  { id: "techpark", cat: "biznes", ic: "💻", n: "IT park", d: "Dasturchilar jamoasi", bc: 9000000, bp: 252000, req: ["app", 5] },
  { id: "airline", cat: "biznes", ic: "✈️", n: "Aviakompaniya", d: "O'z samolyotlarim", bc: 13000000, bp: 364000, req: ["export", 3] },
  { id: "tower", cat: "biznes", ic: "🏙️", n: "Biznes markaz", d: "Toshkent City'da", bc: 18000000, bp: 504000, req: ["bankx", 3] },
  { id: "global", cat: "biznes", ic: "🌐", n: "Xalqaro korporatsiya", d: "10 ta davlatda filial", bc: 26000000, bp: 728000, req: ["airline", 3] },
  { id: "empire", cat: "biznes", ic: "👑", n: "Biznes imperiyasi", d: "Forbes ro'yxatida", bc: 38000000, bp: 1064000, req: ["global", 3] },
  { id: "villa", cat: "hayot", ic: "🏰", n: "Villa", d: "Tog' bag'rida", bc: 1500000, bp: 42000, req: ["legend", 2] },
  { id: "yacht", cat: "hayot", ic: "🛥️", n: "Yaxta", d: "Dengiz sayohati", bc: 2200000, bp: 61600, req: ["villa", 2] },
  { id: "jet", cat: "hayot", ic: "🛩️", n: "Shaxsiy samolyot", d: "Istalgan joyga", bc: 3200000, bp: 89600, req: ["yacht", 3] },
  { id: "mosque", cat: "hayot", ic: "🕌", n: "Masjid qurish", d: "Savob ishlar", bc: 4500000, bp: 126000, req: ["charity", 5] },
  { id: "schoolx", cat: "hayot", ic: "🏫", n: "Maktab qurish", d: "25-maktabga sovg'a", bc: 6000000, bp: 168000, req: ["mosque", 2] },
  { id: "hospital", cat: "hayot", ic: "🏥", n: "Shifoxona", d: "Xalq salomatligi uchun", bc: 8500000, bp: 238000, req: ["schoolx", 3] },
  { id: "space", cat: "hayot", ic: "🚀", n: "Kosmik sayohat", d: "Yulduzlar orasida", bc: 12000000, bp: 336000, req: ["jet", 3] },
  { id: "island", cat: "hayot", ic: "🏝️", n: "Shaxsiy orol", d: "Jannat go'shasi", bc: 17000000, bp: 476000, req: ["space", 3] },
  { id: "hero", cat: "hayot", ic: "🎖️", n: "Xalq qahramoni", d: "Xalq mehrini qozongan", bc: 25000000, bp: 700000, req: ["hospital", 3] },
  { id: "eternal", cat: "hayot", ic: "✨", n: "Abadiy shon-sharaf", d: "Tarixda qolgan nom", bc: 36000000, bp: 1008000, req: ["hero", 3] },
  // Do'st taklif qilganlar uchun maxsus kartalar (fr — kerakli do'stlar soni)
  { id: "team3",   cat: "dost",   ic: "🤝", n: "Jamoa",              d: "3 ta do'st taklif qilganlarga", bc: 15000, bp: 1500, fr: 3, img: "xayrullo.jpg" },
  { id: "team5",   cat: "dost",   ic: "🎬", n: "Suratga olish guruhi", d: "5 ta do'st taklif qilganlarga", bc: 40000, bp: 3500, fr: 5, img: "xayrullo2.jpg" },
  { id: "team10",  cat: "dost",   ic: "🏆", n: "Prodyuserlik markazi", d: "10 ta do'st taklif qilganlarga", bc: 100000, bp: 9000, fr: 10, img: "xayrullo3.jpg" },
  { id: "team25",  cat: "dost",   ic: "👑", n: "Xayrullo jamoasi", d: "25 ta do'st taklif qilganlarga", bc: 300000, bp: 25000, fr: 25, img: "xayrullo.jpg" },
  { id: "team50",  cat: "dost",   ic: "💎", n: "Xayrullo oilasi",   d: "50 ta do'st taklif qilganlarga", bc: 1000000, bp: 80000, fr: 50, img: "xayrullo2.jpg" },
];
const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
const cardCost = (c, lv) => Math.round((c.bc * 1.6 ** lv) / 10) * 10;          // keyingi darajaga narx
const cardGain = (c, lv) => Math.round(c.bp * 1.18 ** lv); // 30-dek 2026: kamaytirish bekor qilindi, asl holiga qaytdi                     // keyingi daraja qo'shadigan soatlik daromad
const cardPph = (c, lv) => { let s = 0; for (let k = 0; k < lv; k++) s += cardGain(c, k); return s; };

const maxEnergy = (u) => 250 + u.en_lv * 250;
const tapCost = (lv) => Math.round((200 * 1.7 ** (lv - 1)) / 10) * 10; // cheksiz daraja, narx sekin oshadi
const enCost = (lv) => Math.round((300 * 1.55 ** (lv - 1)) / 10) * 10;
const day = (ms = Date.now()) => new Date(ms + 5 * 3600e3).toISOString().slice(0, 10); // Toshkent vaqti
const yesterday = () => day(Date.now() - 86400e3);

// Bugungi combo: kun sanasiga qarab har kuni boshqa 3 ta karta
function comboFor(d) {
  let h = 2166136261;
  for (const ch of "xayrullo:" + d) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const pool = CARDS.slice(0, 16).map((c) => c.id), out = []; // combo faqat asosiy 16 kartadan
  while (out.length < 3) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const id = pool.splice(h % pool.length, 1)[0];
    out.push(id);
  }
  return out;
}
// Eski foydalanuvchilar uchun: sotib olingan kuchaytirish va kartalardan sarflanganini hisoblash
function calcSpent(u) {
  let s = 0;
  for (let l = 1; l < (u.tap_lv || 1); l++) s += tapCost(l);
  for (let l = 1; l < (u.en_lv || 1); l++) s += enCost(l);
  const own = parseCards(u);
  for (const id in own) { const c = CARD_BY_ID[id]; if (c) for (let l = 0; l < own[id]; l++) s += cardCost(c, l); }
  return s;
}
function parseCards(u) { try { const o = JSON.parse(u.cards || "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; } }
function totalPph(cards) { let s = 0; for (const [id, lv] of Object.entries(cards)) if (CARD_BY_ID[id]) s += cardPph(CARD_BY_ID[id], lv); return s; }

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT,
      photo TEXT,
      bal INTEGER NOT NULL DEFAULT 0,
      tap_lv INTEGER NOT NULL DEFAULT 1,
      en_lv INTEGER NOT NULL DEFAULT 1,
      energy REAL NOT NULL DEFAULT 500,
      t INTEGER NOT NULL,
      refills INTEGER NOT NULL DEFAULT 3,
      refill_day TEXT,
      bonus_day TEXT,
      ref_by INTEGER,
      invited INTEGER NOT NULL DEFAULT 0,
      sub INTEGER NOT NULL DEFAULT 0,
      created INTEGER NOT NULL
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS users_bal ON users (bal DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS users_ref ON users (ref_by)`),
  ]);
  // 2-versiya ustunlari (eski bazaga ham xavfsiz qo'shiladi)
  const cols = new Set(((await db.prepare(`PRAGMA table_info(users)`).all()).results || []).map((r) => r.name));
  const add = [
    ["cards", "TEXT NOT NULL DEFAULT '{}'"],
    ["pph", "INTEGER NOT NULL DEFAULT 0"],
    ["hv", "INTEGER NOT NULL DEFAULT 0"],
    ["pmul", "REAL NOT NULL DEFAULT 1"],
    ["pt", "INTEGER NOT NULL DEFAULT 0"],
    ["streak", "INTEGER NOT NULL DEFAULT 0"],
    ["streak_day", "TEXT"],
    ["combo_day", "TEXT"],
    ["combo_got", "TEXT NOT NULL DEFAULT ''"],
    ["spent", "INTEGER"], // jami sarflangan tanga (liga tushmasligi uchun)
    ["bank", "TEXT NOT NULL DEFAULT '{}'"], // Xayrullo Bank mini-o'yini
    ["ref3", "INTEGER NOT NULL DEFAULT 0"], // 3 do'st uchun 25 000 tanga olinganmi
    ["ref5", "INTEGER NOT NULL DEFAULT 0"], // 5 do'st uchun 50 000 tanga olinganmi
    ["ref10", "INTEGER NOT NULL DEFAULT 0"], // 10 do'st uchun 100 000 tanga olinganmi
    ["ref15", "INTEGER NOT NULL DEFAULT 0"], // 15 do'st uchun 300 000 tanga olinganmi
    ["ref20", "INTEGER NOT NULL DEFAULT 0"], // 20 do'st uchun 600 000 tanga olinganmi
    ["ref21", "INTEGER NOT NULL DEFAULT 0"],
    ["ref22", "INTEGER NOT NULL DEFAULT 0"],
    ["ref23", "INTEGER NOT NULL DEFAULT 0"],
    ["ref24", "INTEGER NOT NULL DEFAULT 0"],
    ["ref25", "INTEGER NOT NULL DEFAULT 0"],
    ["ref26", "INTEGER NOT NULL DEFAULT 0"],
    ["ref27", "INTEGER NOT NULL DEFAULT 0"],
    ["ref28", "INTEGER NOT NULL DEFAULT 0"],
    ["ref29", "INTEGER NOT NULL DEFAULT 0"],
    ["ref30", "INTEGER NOT NULL DEFAULT 0"],
    ["skins", "TEXT NOT NULL DEFAULT ''"], // sotib olingan tanga dizaynlari
    ["skin", "TEXT NOT NULL DEFAULT ''"], // tanlangan dizayn
    ["vip", "INTEGER NOT NULL DEFAULT 0"], // VIP tugash vaqti (ms)
    ["tilla", "INTEGER NOT NULL DEFAULT 0"], // 🟡 Tilla (premium valyuta, pulga almashtirilmaydi)
    ["homiy", "INTEGER NOT NULL DEFAULT 0"], // ❤️ Stars bilan qilingan donat (Stars)
    ["homiy_som", "INTEGER NOT NULL DEFAULT 0"], // ❤️ Kartaga qilingan donat (so'm)
  ].filter(([n]) => !cols.has(n));
  for (const [n, def] of add) {
    try { await db.prepare(`ALTER TABLE users ADD COLUMN ${n} ${def}`).run(); } catch { /* allaqachon bor */ }
  }
  schemaReady = true;
}

// ---- 📱 Brauzer / PWA uchun kirish: Telegram bot orqali tasdiqlanadigan sessiya ----
const SESS_DAYS = 180;
async function plTable(db) { await db.prepare(`CREATE TABLE IF NOT EXISTS plog (nonce TEXT PRIMARY KEY, uid INTEGER, info TEXT, t INTEGER)`).run(); }
async function sessMake(env, uid) {
  const exp = Math.floor(Date.now() / 1000) + SESS_DAYS * 86400;
  const sig = hex(await hmac(await hmac("PWASession", env.BOT_TOKEN), `${uid}.${exp}`));
  return `${uid}.${exp}.${sig}`;
}
async function sessVerify(env, db, tok) {
  const m = /^(\d{1,20})\.(\d{9,12})\.([0-9a-f]{64})$/.exec(String(tok || ""));
  if (!m || Number(m[2]) < Date.now() / 1000) return null;
  const sig = hex(await hmac(await hmac("PWASession", env.BOT_TOKEN), `${m[1]}.${m[2]}`));
  if (sig !== m[3]) return null;
  const u = await db.prepare(`SELECT name, username FROM users WHERE id=?`).bind(Number(m[1])).first();
  return { user: { id: Number(m[1]), first_name: u?.name || "O'yinchi", username: u?.username || undefined }, start: "" };
}

// ---- 🚫 Tilla o'yindan olib tashlandi: bir martalik ko'chirish ----
// Auksiondagi ochiq tikishlar qaytariladi, keyin hammaning tillasi tangaga aylantiriladi (1 tilla = 10 mln, reytingga ta'sir qilmaydi)
// ---- 30-dek 2026: hamma o'yinchilar tangasi, reyting soni va soatlik daromadi 50% ga kamaytirildi (bir marta) ----
// Avval nusxa: bak_halve_20261230 (id, bal, spent, pph). hv=1 — eski o'qilgan holat ustiga yozib yubormasligi uchun.
async function halveMigrate(db) {
  await ensureSchema(db);
  await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
  if ((await db.prepare(`SELECT v FROM kv WHERE k='halve_20261230'`).first())?.v) { globalThis.__halve1 = true; return; }
  const lock = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('halve_20261230', ?)`).bind(String(Date.now())).run();
  if (!lock.meta?.changes) { globalThis.__halve1 = true; return; }
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS bak_halve_20261230 AS SELECT id, bal, spent, pph FROM users`),
    db.prepare(`UPDATE users SET bal = CAST(bal / 2 AS INTEGER), spent = CAST(COALESCE(spent, 0) / 2 AS INTEGER), pph = CAST(COALESCE(pph, 0) / 2 AS INTEGER), hv = 1`),
  ]);
  globalThis.__halve1 = true;
}

// ---- 30-dek 2026, 2-marta: yana 50% (nusxa bak_halve2_20261230), hv=2 ----
async function halveMigrate2(db) {
  if ((await db.prepare(`SELECT v FROM kv WHERE k='halve2_20261230'`).first())?.v) { globalThis.__halve2 = true; return; }
  const lock = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('halve2_20261230', ?)`).bind(String(Date.now())).run();
  if (!lock.meta?.changes) { globalThis.__halve2 = true; return; }
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS bak_halve2_20261230 AS SELECT id, bal, spent, pph FROM users`),
    db.prepare(`UPDATE users SET bal = CAST(bal / 2 AS INTEGER), spent = CAST(COALESCE(spent, 0) / 2 AS INTEGER), pph = CAST(COALESCE(pph, 0) / 2 AS INTEGER), hv = 2`),
  ]);
  globalThis.__halve2 = true;
}

// ---- 30-dek 2026: ikkala 50% kamaytirish bekor qilindi — olingan tangalar qaytariladi (shu orada topilgani saqlanadi), hv=3 ----
async function unhalveMigrate(db) {
  if ((await db.prepare(`SELECT v FROM kv WHERE k='unhalve_20261230'`).first())?.v) { globalThis.__unhalve = true; return; }
  const lock = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('unhalve_20261230', ?)`).bind(String(Date.now())).run();
  if (!lock.meta?.changes) { globalThis.__unhalve = true; return; }
  const back = (c) => `COALESCE((SELECT COALESCE(b.${c}, 0) - CAST(COALESCE(b.${c}, 0) / 2 AS INTEGER) FROM bak_halve_20261230 b WHERE b.id = users.id), 0) + COALESCE((SELECT COALESCE(b.${c}, 0) - CAST(COALESCE(b.${c}, 0) / 2 AS INTEGER) FROM bak_halve2_20261230 b WHERE b.id = users.id), 0)`;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS bak_unhalve_20261230 AS SELECT id, bal, spent, pph FROM users`),
    db.prepare(`UPDATE users SET bal = bal + ${back("bal")}, pph = COALESCE(pph, 0) + ${back("pph")},
      spent = CASE WHEN COALESCE(spent, 0) = 0 AND (SELECT b.spent FROM bak_halve_20261230 b WHERE b.id = users.id) IS NULL AND EXISTS (SELECT 1 FROM bak_halve_20261230 b WHERE b.id = users.id) THEN NULL ELSE COALESCE(spent, 0) + ${back("spent")} END, hv = 3`),
  ]);
  globalThis.__unhalve = true;
}

// ---- 30-dek 2026: faqat egasining (Creed Axi) akkaunti — tanga, reyting va soatlik daromad 50% (bir marta) ----
async function selfHalfMigrate(db, env) {
  if ((await db.prepare(`SELECT v FROM kv WHERE k='selfhalf_20261230'`).first())?.v) { globalThis.__selfHalf = true; return; }
  const rows = (await db.prepare(`SELECT id FROM users WHERE name LIKE '%Creed Axi%'`).all()).results || [];
  const admin = await getAdmin(env).catch(() => "");
  const hit = rows.find((r) => String(r.id) === String(admin)) || (rows.length === 1 ? rows[0] : null);
  if (!hit) { globalThis.__selfHalf = true; return; }
  const lock = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('selfhalf_20261230', ?)`).bind(JSON.stringify({ id: hit.id, t: Date.now() })).run();
  if (!lock.meta?.changes) { globalThis.__selfHalf = true; return; }
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS bak_selfhalf_20261230 AS SELECT id, bal, spent, pph, pmul FROM users WHERE id = ?`).bind(hit.id),
    db.prepare(`UPDATE users SET bal = CAST(bal / 2 AS INTEGER), spent = CAST(COALESCE(spent, 0) / 2 AS INTEGER), pph = CAST(COALESCE(pph, 0) / 2 AS INTEGER), pmul = 0.5, hv = 4 WHERE id = ?`).bind(hit.id),
  ]);
  globalThis.__selfHalf = true;
}

// ---- 30-dek 2026, 2-marta: o'sha akkaunt yana 50% (id birinchi lockdan olinadi) ----
async function selfHalfMigrate2(db) {
  if ((await db.prepare(`SELECT v FROM kv WHERE k='selfhalf2_20261230'`).first())?.v) { globalThis.__selfHalf2 = true; return; }
  const first = (await db.prepare(`SELECT v FROM kv WHERE k='selfhalf_20261230'`).first())?.v;
  const id = first ? JSON.parse(first).id : null;
  if (!id) return; // birinchisi hali bajarilmagan
  const lock = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('selfhalf2_20261230', ?)`).bind(JSON.stringify({ id, t: Date.now() })).run();
  if (!lock.meta?.changes) { globalThis.__selfHalf2 = true; return; }
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS bak_selfhalf2_20261230 AS SELECT id, bal, spent, pph, pmul FROM users WHERE id = ?`).bind(id),
    db.prepare(`UPDATE users SET bal = CAST(bal / 2 AS INTEGER), spent = CAST(COALESCE(spent, 0) / 2 AS INTEGER), pph = CAST(COALESCE(pph, 0) / 2 AS INTEGER), pmul = COALESCE(pmul, 1) * 0.5, hv = 5 WHERE id = ?`).bind(id),
  ]);
  globalThis.__selfHalf2 = true;
}

async function noTillaMigrate(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
  if ((await db.prepare(`SELECT v FROM kv WHERE k='no_tilla'`).first())?.v) { globalThis.__noTilla = true; return; }
  const lock = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('no_tilla', ?)`).bind(String(Date.now())).run();
  if (!lock.meta?.changes) { globalThis.__noTilla = true; return; }
  try {
    await aucTables(db);
    await db.prepare(`UPDATE users SET tilla = COALESCE(tilla, 0) + (SELECT COALESCE(SUM(b.amount), 0) FROM bids b JOIN lots l ON l.id=b.lot WHERE l.status='open' AND b.user=users.id) WHERE id IN (SELECT b.user FROM bids b JOIN lots l ON l.id=b.lot WHERE l.status='open')`).run();
    await db.prepare(`UPDATE lots SET status='cancel' WHERE status='open'`).run();
  } catch {}
  await db.prepare(`UPDATE users SET bal = bal + COALESCE(tilla, 0) * ?, spent = COALESCE(spent, 0) - COALESCE(tilla, 0) * ?, tilla = 0 WHERE COALESCE(tilla, 0) > 0`).bind(TILLA_RATE, TILLA_RATE).run();
  globalThis.__noTilla = true;
}

// --- Telegram initData tekshiruvi (rasmiy usul) ---
async function hmac(key, data) {
  const k = await crypto.subtle.importKey(
    "raw",
    typeof key === "string" ? new TextEncoder().encode(key) : key,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data)));
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

async function verify(initData, token) {
  if (!initData || !token) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get("hash");
  if (!hash) return null;
  p.delete("hash");
  const check = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = await hmac("WebAppData", token);
  if (hex(await hmac(secret, check)) !== hash) return null;
  const age = Date.now() / 1000 - Number(p.get("auth_date") || 0);
  if (!(age < 86400 * 2)) return null;
  let user;
  try { user = JSON.parse(p.get("user") || "null"); } catch { return null; }
  if (!user || !user.id) return null;
  return { user, start: p.get("start_param") || "" };
}

function displayName(u) {
  const n = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
  return (n || u.username || "O'yinchi").slice(0, 40);
}

// Energiya tiklanishi va kunlik hisoblagichlar
function tick(u) {
  const now = Date.now();
  u.energy = Math.min(maxEnergy(u), u.energy + ((now - u.t) / 1000) * REGEN_PER_SEC);
  const d = day();
  // refill_day — birinchi bonus ishlatilgan vaqt (ms). 3 soat o'tsa, hammasi qayta to'ladi
  const rs = Number(u.refill_day);
  if (u.refills >= REFILLS_PER_DAY) u.refill_day = "";
  else if (!rs || now >= rs + REFILL_MS) { u.refills = REFILLS_PER_DAY; u.refill_day = ""; }
  if (u.combo_day !== d) { u.combo_day = d; u.combo_got = ""; }
  // Passiv (soatlik) daromad — ko'pi bilan 3 soat to'planadi
  { const own = parseCards(u); if (Object.keys(own).length) u.pph = Math.round(totalPph(own) * (u.pmul ?? 1)); }
  u.earned = 0;
  if (!u.pt) u.pt = now;
  else if (u.pph > 0) {
    const gap = now - u.pt;
    if (gap >= OFFLINE_CAP_MS) { u.earned = Math.floor((u.pph * OFFLINE_CAP_MS) / 3600e3); u.pt = now; }
    else {
      u.earned = Math.floor((u.pph * gap) / 3600e3);
      if (u.earned > 0) u.pt += Math.ceil((u.earned * 3600e3) / u.pph);
    }
    u.bal += u.earned;
  } else u.pt = now;
  return now;
}

function cardsState(u) {
  const own = parseCards(u);
  return CARDS.map((c) => {
    const lv = own[c.id] || 0;
    let lock = null;
    if (c.req && (own[c.req[0]] || 0) < c.req[1]) lock = `${CARD_BY_ID[c.req[0]].n} ${c.req[1]}-daraja kerak`;
    if (c.fr && (u.invited || 0) < c.fr) lock = `${c.fr} ta do'st taklif qiling (${u.invited || 0}/${c.fr})`;
    return { id: c.id, cat: c.cat, ic: c.ic, img: c.img || null, n: c.n, d: c.d, lv, max: lv >= CARD_MAX_LV,
      cost: cardCost(c, lv), gain: Math.round(cardGain(c, lv) * (u.pmul ?? 1)), pph: Math.round(cardPph(c, lv) * (u.pmul ?? 1)), lock };
  });
}
function dailyState(u) {
  const d = day();
  const claimed = u.streak_day === d;
  const alive = claimed || u.streak_day === yesterday();
  const cur = alive ? u.streak : 0;                       // ketma-ket olingan kunlar
  const next = Math.min(cur, DAILY_REWARDS.length - 1);    // bugun olinadigan kun indeksi
  return { claimed, streak: cur, today: claimed ? null : DAILY_REWARDS[next], rewards: DAILY_REWARDS };
}
function comboState(u) {
  const got = (u.combo_got || "").split(",").filter(Boolean);
  return { got: got.map((id) => ({ id, ic: CARD_BY_ID[id]?.ic, n: CARD_BY_ID[id]?.n })), done: got.length >= 3, reward: COMBO_REWARD };
}

// 🎮 Mini o'yinlar sozlamasi: max ball, soniyasiga max ball, ball→tanga, bir o'yinlik tanga chegarasi, kunlik mukofotli o'yinlar
// ---- 🚀 Jet Rush: tikishsiz crash-o'yin. Halokat nuqtasi serverda, yutuq faqat tangada (tillaga tegmaydi) ----
const JET = { daily: 20, freeK: 150, freeCap: 5000, k: 0.11, maxCrash: 50, grace: 1200, minStake: 1000, maxStake: 10000000 };
const jetMult = (ms) => Math.floor(Math.exp(JET.k * Math.max(0, ms) / 1000) * 100) / 100; // ko'paytiruvchi vaqtdan
const jetTime = (m) => (Math.log(m) / JET.k) * 1000; // ko'paytiruvchiga yetish vaqti (ms)
const jetPay = (stake, m) => Math.floor(stake * m);
function jetCrash() { // tasodifiy halokat nuqtasi: 1.00x … 50x (ko'pincha past, ba'zan baland)
  const r = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  return Math.min(JET.maxCrash, Math.max(1, Math.floor((0.97 / (1 - r)) * 100) / 100));
}
async function jetFeed(db, crash) {
  const f = JSON.parse((await db.prepare(`SELECT v FROM kv WHERE k='jr_feed'`).first())?.v || "[]");
  f.unshift(crash); await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('jr_feed', ?)`).bind(JSON.stringify(f.slice(0, 14))).run();
}

// ---- 🏡 Mening uyim: haqiqiy xarita (OpenStreetMap) ustida o'z uyini tanlab qurish ----
const UY = {
  stages: [
    { n: "Poydevor (beton)", e: "🧱", c: 1000000 },
    { n: "G'isht devorlar", e: "🧱", c: 3000000 },
    { n: "Tom", e: "🏠", c: 2500000 },
    { n: "Eshik va derazalar", e: "🚪", c: 2000000 },
    { n: "Suvoq va bo'yoq", e: "🎨", c: 2000000 },
    { n: "Ikkinchi qavat", e: "🏢", c: 6000000 },
  ],
  decor: {
    darvoza: { n: "Darvoza", e: "⛩", c: 1500000, max: 1, need: 2 },
    yolak: { n: "Tosh yo'lak", e: "🪨", c: 800000, max: 1, need: 1 },
    daraxt: { n: "Daraxt", e: "🌳", c: 300000, max: 8, need: 0 },
    gul: { n: "Gulzor", e: "🌷", c: 200000, max: 6, need: 0 },
    chiroq: { n: "Chiroq", e: "💡", c: 500000, max: 4, need: 2 },
    sori: { n: "So'ri", e: "🛏", c: 1200000, max: 1, need: 3 },
    panjara: { n: "Panjara", e: "🚧", c: 1000000, max: 1, need: 1 },
  },
  walls: ["#e9dcc4", "#f4f1ea", "#f2d7a6", "#cfe3f2", "#d9ead3", "#f6c9c9", "#e7d3f0", "#c8b29a"],
  roofs: ["#3b6db5", "#2f8f5b", "#a8432f", "#5b5f66"],
  oqoltin: [40.7128, 72.0570], // aniq markaz admin /oqoltin bilan qo'yiladi
};
const OSM_UA = { "User-Agent": "XayrulloCoinGame/1.0 (Telegram mini app; t.me/Xayrullo_akhmadjonov_bot)" };
async function osmArea(db, lat, lon) { // ko'chalar, binolar va muhim joylar; D1'da keshlanadi
  await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
  const g = 0.004, clat = Math.round(lat / g) * g, clon = Math.round(lon / g) * g, key = `osm3_${clat.toFixed(3)}_${clon.toFixed(3)}`;
  const hit = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(key).first())?.v;
  if (hit) return JSON.parse(hit);
  const R = 650, q = `[out:json][timeout:25];(way["building"](around:${R},${clat},${clon});way["highway"](around:${R},${clat},${clon});node["amenity"~"place_of_worship|school|marketplace|kindergarten|hospital|clinic|cafe|restaurant"](around:${R},${clat},${clon});node["shop"](around:${R},${clat},${clon}););out geom;`;
  let data = null;
  for (const host of ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
    try { const r = await fetch(host, { signal: AbortSignal.timeout(18000), method: "POST", headers: { ...OSM_UA, "content-type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q) }); if (r.ok) { data = await r.json(); break; } console.log("overpass", host, r.status); } catch (e) { console.log("overpass xato", host, String(e)); }
  }
  if (!data) { // Overpass javob bermasa — eski keshdagi xarita (bir tomonlama yo'l ma'lumotisiz)
    for (const pre of ["osm2_", "osm_"]) { const old = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(key.replace("osm3_", pre)).first())?.v; if (old) return JSON.parse(old); } return null; }
  const rd = (v) => Math.round(v * 1e6) / 1e6, b = [], r = [], p = [];
  for (const el of data.elements || []) {
    if (el.type === "way" && el.geometry?.length > 2 && el.tags?.building) { const T = el.tags, BT = { apartments: 5, residential: 3, office: 6, commercial: 4, hotel: 8, retail: 2, school: 3, university: 4, hospital: 4, college: 3, kindergarten: 2, mosque: 2, public: 3, government: 4, civic: 3, dormitory: 5, industrial: 1, warehouse: 1, garage: 1, garages: 1, house: 1, detached: 1, shed: 1, roof: 1 };
          b.push([el.id, el.geometry.map((x) => [rd(x.lat), rd(x.lon)]), Number(T["building:levels"]) || Math.round(parseFloat(T.height) / 3.1) || BT[T.building] || 0]); }
    else if (el.type === "way" && el.geometry?.length > 1 && el.tags?.highway) { const ow = el.tags.oneway, mx = parseInt(el.tags.maxspeed) || 0; r.push([el.tags.highway, el.geometry.map((x) => [rd(x.lat), rd(x.lon)]), (el.tags.name || "").slice(0, 40), ow === "yes" || ow === "1" || el.tags.junction === "roundabout" ? 1 : ow === "-1" ? -1 : 0, mx]); }
    else if (el.type === "node" && el.tags) p.push([el.tags.amenity || "shop", (el.tags.name || "").slice(0, 40), rd(el.lat), rd(el.lon)]);
  }
  const out = { c: [clat, clon], b: b.slice(0, 2500), r: r.slice(0, 1500), p: p.slice(0, 200), t: Date.now() };
  await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(key, JSON.stringify(out)).run();
  return out;
}
async function osmGeo(q) {
  try { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=6&accept-language=uz&q=${encodeURIComponent(q)}`, { headers: OSM_UA }); if (!r.ok) return []; return (await r.json()).map((x) => ({ name: String(x.display_name || "").split(",").slice(0, 3).join(","), lat: Number(x.lat), lon: Number(x.lon) })); } catch (e) { console.log("nominatim xato", String(e)); return []; }
}
async function uyHomes(db) { await db.prepare(`CREATE TABLE IF NOT EXISTS homes (uid INTEGER PRIMARY KEY, osm TEXT, lat REAL, lon REAL, w REAL, d REAL, ang REAL, place TEXT, stage INTEGER NOT NULL DEFAULT 0, decor TEXT NOT NULL DEFAULT '{}', wall TEXT, roof TEXT, created INTEGER)`).run(); }

// ---- 🎁 Tanga → Telegram sovg'asi: haftalik fond, cheklovlar, admin tasdiqlaydi ----
const GX_DEF = { weekly: 10, price: 50000000, stars: 15, age: 14, refs: 3, on: true };
const gxWeek = () => Math.floor((Date.now() + 5 * 3600e3 - 4 * 86400e3) / (7 * 86400e3)); // dushanbadan boshlanadigan hafta (Toshkent)
async function gxCfg(db) { await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run(); const v = (await db.prepare(`SELECT v FROM kv WHERE k='gx_cfg'`).first())?.v; return { ...GX_DEF, ...(v ? JSON.parse(v) : {}) }; }
async function gxGifts(env, maxStars) { const g = await tgApi(env, "getAvailableGifts", {}); return (g?.result?.gifts || []).filter((x) => x.star_count <= maxStars && !x.remaining_count && x.remaining_count !== 0).slice(0, 8).map((x) => ({ id: x.id, emoji: x.sticker?.emoji || "🎁", stars: x.star_count })); }

// ---- 🎰 Kazino (18+): ~105 o'yin, 13 mexanika. Natija serverda; faqat tanga; reytingga ta'sir qilmaydi ----
const CAS = { min: 1000, max: 10000000, daily: 500 };
const CAS_OFF = true; // tanga sovg'aga almashtiriladigan bo'lgani uchun tikishli o'yinlar yopiq
const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const pick = (w) => { let r = rnd(w.reduce((a, b) => a + b, 0)); for (let i = 0; i < w.length; i++) { if (r < w[i]) return i; r -= w[i]; } return w.length - 1; };
const CLS_PROF = {
  low: { w: [4, 6, 8, 10, 12, 3], p3: [34.1, 17, 10.2, 6.8, 5.1, 68.2], p2: [6.8, 5.1, 4.3, 3.4, 2.6, 10.2] },
  mid: { w: [3, 5, 7, 9, 11, 2], p3: [50, 20, 10, 6, 4, 100], p2: [9, 5.5, 4.5, 3.3, 2.2, 13] },
  high: { w: [2, 4, 6, 9, 13, 1], p3: [118, 39.3, 15.7, 6.3, 3.1, 393.5], p2: [9.4, 6.3, 3.9, 2.8, 1.9, 19.7] },
};
const CLS_THEMES = `slot|Mevali klassik|💎 👑 🔔 🍒 🍋 🪙
s_meva|Mevalar bozori|🍉 🍇 🍑 🍒 🍋 7️⃣
s_misr|Qadimgi Misr|🏺 🐍 🦂 👁️ 🌴 🔺
s_dengiz|Dengiz tubi|🐙 🦈 🐠 🐚 🫧 🔱
s_kosmos|Kosmos|🚀 🛸 🪐 🌙 ⭐ 🌌
s_qish|Qishki ertak|⛄ 🎄 🎁 ❄️ 🧣 🎅
s_dastur|O'zbek dasturxoni|🍲 🥟 🍢 🫓 🍵 🏆
s_ipak|Ipak yo'li|🐫 🏰 🧵 🏺 🪙 💰
s_tabiat|Yovvoyi tabiat|🦁 🐯 🐘 🦒 🦓 🌅
s_ajdar|Ajdarho|🐉 🔥 🏯 🏮 🧧 🀄
s_pirat|Piratlar|🏴‍☠️ 🦜 ⚓ 🗺️ 🍾 💰
s_futbol|Futbol|⚽ 🥅 👟 🧤 🏟️ 🏆
s_poyga|Avtopoyga|🏎️ 🏁 🛞 ⛽ 🔧 🏆
s_tort|Shirinlik do'koni|🎂 🍰 🧁 🍩 🍬 🍭
s_sehr|Sehrgar|🧙 🔮 📜 🕯️ 🪄 ✨
s_ritsar|Ritsarlar|🛡️ ⚔️ 🏰 🐎 👑 💎
s_olmos|Olmos koni|💍 👑 ⛏️ 🪨 🔦 💎
s_kovboy|Kovboy|🤠 🐎 💰 🌵 🥾 ⭐
s_halloween|Qovoq kechasi|🎃 👻 🦇 🕷️ 🕸️ 🌕
s_samuray|Samuray|🏯 🗡️ 🎎 🌸 🍵 ⛩️
s_bahor|Bahor bog'i|🌷 🌹 🌻 🌼 🍀 🦋
s_orol|Tropik orol|🏝️ 🥥 🍍 🦩 🐢 🌺
s_qutb|Shimoliy qutb|🐻‍❄️ 🐧 🦭 🧊 ❄️ 🌌
s_qahva|Qahva uyi|☕ 🥐 🍪 🧇 🥛 🫘
s_musiqa|Musiqa|🎸 🎹 🎺 🥁 🎷 🎤
s_kamalak|Kamalak|🦄 🌈 ☁️ ⭐ 🍀 🪙
s_dino|Dinozavrlar|🦖 🦕 🥚 🌋 🌿 🦴
s_robot|Robotlar|🤖 ⚙️ 🔋 💾 🔩 🧠
s_seyf|Bank seyfi|💵 💳 🔐 🪙 🏦 💰
s_sharq|Sharq bozori|🧿 🪔 🧺 🥭 🌶️ 🕌
s_qoziq|Qo'ziqorin o'rmoni|🍄 🦔 🐿️ 🌰 🍁 🦉
s_yulduz|Yulduzlar|🌟 💫 🌙 ☄️ ⭐ 🌠
s_marjon|Okean marjonlari|🐚 🦀 🦞 🐡 🐬 🧜‍♀️
s_ferma|Fermer|🐄 🐖 🐓 🌽 🥕 🚜
s_kristal|Kristallar|🔷 🔶 💠 🔺 🟣 💎
s_choy|Gul choy|🫖 🍵 🌼 🍯 🍋 🌸
s_ninja|Ninja|🥷 🌙 🎋 🪃 💨 🐉
s_vulqon|Vulqon|🌋 🔥 🪨 💥 ♨️ 💎
s_qala|Ertak qal'asi|🏰 👸 🤴 🐸 🪞 👑
s_qahramon|Super qahramon|🦸 ⚡ 🛡️ 💥 🌃 🏆
s_arktika|Arktika|🦌 🛷 🌲 ⛷️ ❄️ 🌌
s_sirk|Sirk|🎪 🤹 🦁 🎈 🍿 🎟️
s_sut|Pishloq va sut|🧀 🥛 🧈 🍳 🥞 🐄
s_baliq|Oltin baliq|🐟 🎣 🌊 🪝 🛶 👑
s_omad|Omad mashinasi|🎰 🎲 🃏 🎯 🎱 7️⃣
s_rim|Qadimgi Rim|🏛️ 🏺 🦅 🍇 🛡️ 👑
s_maya|Maya xazinasi|🗿 🐆 🌽 🪶 ☀️ 💰
s_shokolad|Shokolad|🍫 🍪 🥜 🍯 🥛 🎁
s_elektro|Elektro|⚡ 🔌 💡 🔋 📡 🌐
s_xayrullo|Xayrullo Coin|🎬 📱 🎥 🎤 ⭐ 🪙
s_samarqand|Ko'k gumbaz|🕌 🧿 🏺 🫓 🍇 ✨
s_bahodir|Bahodir|🐎 🏹 ⛺ 🦅 🔥 👑`.split("\n").map((l, i) => { const [id, name, s] = l.split("|"); return { id, name, e: "classic", sym: s.split(" "), prof: ["mid", "low", "high"][i % 3] }; });
const CASC_PAY = [[8.9, 22.3, 44.5], [4.5, 11.1, 22.3], [2.2, 4.5, 8.9], [1.3, 2.7, 5.3], [0.9, 1.8, 3.6], [0.5, 1.1, 2.2], [0.36, 0.67, 1.3], [0.22, 0.45, 0.89]];
const CASC_W = [2, 3, 4, 5, 6, 8, 10, 12];
const CASC_THEMES = `c_meva|Meva yomg'iri|🍉 🍍 🍇 🍑 🍓 🍏 🍊 🍌
c_shakar|Shakar bozori|🎂 🍭 🧁 🍩 🍪 🍬 🍮 🍡
c_gavhar|Gavhar g'ori|💎 💍 👑 🔮 🟣 🔷 🟢 🟡
c_marvarid|Okean marvaridlari|🧜‍♀️ 🐬 🐙 🦀 🐠 🐚 🦐 🫧
c_galaktika|Galaktika|🌌 🪐 🚀 🛸 🌙 ☄️ ⭐ ✨
c_ormon|Sehrli o'rmon|🦄 🧚 🍄 🦉 🦊 🌲 🍃 🌸
c_kristal|Qishki kristall|❄️ ⛄ 🎄 🎁 🧤 🧣 🍪 🔔
c_ziravor|Sharq ziravorlari|🫖 🌶️ 🧄 🧅 🥕 🍋 🌿 🫘
c_gulzor|Gulzor|🌹 🌷 🌺 🌻 🌼 💐 🪻 🍀
c_zoo|Hayvonot bog'i|🦁 🐘 🦒 🐼 🦓 🐒 🦜 🐢
c_qaroqchi|Dengiz qaroqchilari|💰 🦜 🗺️ ⚓ 🧭 🍾 🪙 🪝
c_tuxum|Ajdarho tuxumlari|🐉 🥚 🔥 🏮 🧧 🎋 🪭 🍥
c_tomchi|Kamalak tomchilari|🔴 🟠 🟡 🟢 🔵 🟣 🟤 ⚪
c_qahva|Qahva donalari|☕ 🥐 🧇 🍰 🥯 🍪 🥛 🫘
c_pazanda|Pazanda|🍕 🍔 🌮 🍜 🍣 🥗 🍟 🥪
c_sport|Sport|🏆 ⚽ 🏀 🎾 🏐 🏈 🏓 🏸
c_nota|Musiqa notalari|🎻 🎸 🎹 🎺 🥁 🎷 🎵 🎶
c_mushuk|Mushuklar dunyosi|🦁 🐯 🐆 🐈 🐱 🐾 🧶 🐟
c_it|It parki|🐕 🐶 🦮 🐩 🦴 🎾 🐾 🥩
c_kitob|Kitob javoni|📚 📖 🖋️ 📜 🔖 📕 📗 📘
c_maktab|Maktab sumkasi|🎓 📐 📏 ✏️ 🖍️ 📒 📎 🧮
c_obhavo|Ob-havo|🌈 ⚡ 🌪️ ☀️ 🌧️ ☁️ ❄️ 💨
c_bayram|Bayram|🎉 🎊 🎈 🎁 🥳 🍾 🎂 🪅
c_tropik|Tropik meva|🥭 🥥 🍍 🍌 🥝 🍈 🍋 🍒
c_sandiq|Qadimiy sandiq|👑 🏺 📿 🗝️ 💰 🪙 🧿 📜
c_neon|Neon shahar|🌃 🏙️ 🚕 🎆 💡 🎮 🕹️ 📱
c_bog|Bog'dorchilik|🌳 🍎 🍐 🍒 🥕 🌽 🥬 🐝
c_shaxmat|Shaxmat|♚ ♛ ♜ ♝ ♞ ♟️ 🏆 ⏱️
c_kema|Kosmik kemalar|🛸 🚀 🛰️ 👽 🌍 🌕 🌠 💫
c_asal|Asalarilar|👑 🍯 🐝 🌻 🌼 🌸 🌿 🪺`.split("\n").map((l) => { const [id, name, s] = l.split("|"); return { id, name, e: "casc", sym: s.split(" ") }; });
const PLINKO = {
  "8low": [4.24, 2.79, 1.6, 0.73, 0.3], "8mid": [10.25, 4.9, 1.77, 0.37, 0.09], "8high": [18.58, 6.6, 1.54, 0.14, 0.01],
  "12low": [6.15, 4.66, 3.33, 2.2, 1.26, 0.58, 0.25], "12mid": [17.34, 10.83, 6.1, 2.93, 1.08, 0.25, 0.09], "12high": [37.68, 19.55, 8.76, 3.12, 0.74, 0.07, 0.01],
  "16low": [8.01, 6.51, 5.13, 3.89, 2.78, 1.84, 1.06, 0.49, 0.21], "16mid": [25.23, 17.85, 11.98, 7.49, 4.23, 2.04, 0.77, 0.19, 0.08], "16high": [62.5, 38.65, 22.2, 11.52, 5.17, 1.84, 0.44, 0.05, 0.02],
};
const plinkoRow = (k) => { const h = PLINKO[k]; return [...h, ...h.slice(0, -1).reverse()]; };
const WHEEL = {
  low: [0, 0, 0, 0, 0, 0, ...Array(9).fill(1.2), 1.5, 1.5, 1.5, 2, 2],
  mid: [...Array(16).fill(0), ...Array(7).fill(1.5), 2, 2, 2, 2, 3, 3, 4.3],
  high: [...Array(44).fill(0), 2, 2, 3, 5, 10, 26.5],
};
const shuffleSeg = (a) => { const r = []; const z = a.filter((x) => !x), n = a.filter((x) => x).sort((x, y) => x - y); let i = 0; while (z.length || n.length) { if (n.length && (i % 2 || !z.length)) r.push(n.splice(i * 7 % n.length, 1)[0]); else r.push(z.pop()); i++; } return r; };
for (const k in WHEEL) WHEEL[k] = shuffleSeg(WHEEL[k]);
const KENO = { 1: { 1: 3.8 }, 2: { 1: 1.1, 2: 9.5 }, 3: { 2: 3.7, 3: 36.8 }, 4: { 2: 2, 3: 6.8, 4: 108.3 }, 5: { 3: 5.7, 4: 28.7, 5: 574 }, 6: { 3: 3.4, 4: 10.2, 5: 102, 6: 1360 }, 7: { 3: 2.4, 4: 4.8, 5: 31.7, 6: 316.8, 7: 3167 }, 8: { 4: 4.9, 5: 24.7, 6: 148.1, 7: 1480, 8: 5000 } };
const TOWERS = [{ cells: 4, step: 1.293, name: "oson" }, { cells: 3, step: 1.455, name: "o'rta" }, { cells: 2, step: 1.94, name: "qiyin" }];
const TFLOORS = 8;
const towerMult = (v, f) => Math.floor(Math.pow(TOWERS[v].step, f) * 100) / 100;
const ncr = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
const minesMult = (m, k) => (k ? Math.floor(0.97 * ncr(25, k) / ncr(25 - m, k) * 100) / 100 : 1);
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
function roulPay(bet, n) {
  const t = bet?.type, v = Number(bet?.val);
  if (t === "num") return n === v ? 36 : 0;
  if (n === 0) return 0;
  if (t === "red") return RED.has(n) ? 2 : 0;
  if (t === "black") return !RED.has(n) ? 2 : 0;
  if (t === "even") return n % 2 === 0 ? 2 : 0;
  if (t === "odd") return n % 2 === 1 ? 2 : 0;
  if (t === "low") return n <= 18 ? 2 : 0;
  if (t === "high") return n >= 19 ? 2 : 0;
  if (t === "dozen") return Math.ceil(n / 12) === v ? 3 : 0;
  return -1;
}
function bjDeck() { const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push(r * 4 + s); for (let i = d.length - 1; i > 0; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; } return d; }
function bjVal(h) { let t = 0, a = 0; for (const c of h) { const r = Math.floor(c / 4); if (r === 1) { a++; t += 11; } else t += Math.min(10, r); } while (t > 21 && a) { t -= 10; a--; } return t; }
const bjBJ = (h) => h.length === 2 && bjVal(h) === 21;
function cascPlay() { // 6 ustun x 5 qator; 8+ bir xil belgi yutadi, yutganlar o'chib yangilari tushadi
  let g = Array.from({ length: 6 }, () => Array.from({ length: 5 }, () => pick(CASC_W)));
  const steps = []; let mult = 0;
  for (let n = 0; n < 20; n++) {
    const cnt = Array(8).fill(0); g.forEach((c) => c.forEach((s) => cnt[s]++));
    const win = cnt.map((c, s) => (c >= 8 ? s : -1)).filter((s) => s >= 0);
    let m = 0; for (const s of win) { const p = CASC_PAY[s]; m += cnt[s] >= 12 ? p[2] : cnt[s] >= 10 ? p[1] : p[0]; }
    steps.push({ g: g.map((c) => c.slice()), win, m: Math.round(m * 100) / 100 }); mult += m;
    if (!win.length) break;
    g = g.map((c) => { const k = c.filter((x) => !win.includes(x)); return [...Array.from({ length: 5 - k.length }, () => pick(CASC_W)), ...k]; });
  }
  return { steps, mult: Math.round(mult * 100) / 100 };
}
const bacVal = (h) => h.reduce((a, r) => a + (r >= 10 ? 0 : r), 0) % 10;
function bacPlay() {
  const c = () => rnd(13) + 1, P = [c(), c()], B = [c(), c()];
  let pv = bacVal(P), bv = bacVal(B);
  if (pv < 8 && bv < 8) {
    let p3 = null;
    if (pv <= 5) { p3 = c(); P.push(p3); }
    const t = p3 == null ? null : (p3 >= 10 ? 0 : p3);
    let bd;
    if (p3 == null) bd = bv <= 5; else if (bv <= 2) bd = true; else if (bv === 3) bd = t !== 8; else if (bv === 4) bd = t >= 2 && t <= 7; else if (bv === 5) bd = t >= 4 && t <= 7; else if (bv === 6) bd = t === 6 || t === 7; else bd = false;
    if (bd) B.push(c());
    pv = bacVal(P); bv = bacVal(B);
  }
  return { P, B, pv, bv, w: pv > bv ? "p" : bv > pv ? "b" : "t" };
}
const CAS_CAT = [
  ...CLS_THEMES, ...CASC_THEMES,
  ...["8", "12", "16"].flatMap((r) => ["low", "mid", "high"].map((k) => ({ id: `plk${r}${k}`, name: `Plinko ${r} · ${{ low: "past", mid: "o'rta", high: "yuqori" }[k]}`, e: "plinko", rows: Number(r), risk: k }))),
  ...["low", "mid", "high"].map((k) => ({ id: `wh_${k}`, name: `Omad g'ildiragi · ${{ low: "past", mid: "o'rta", high: "yuqori" }[k]}`, e: "wheel", risk: k })),
  ...TOWERS.map((t, i) => ({ id: i === 1 ? "tw" : `tw${i}`, name: `Minora · ${t.name}`, e: "tower", v: i })),
  { id: "mines", name: "Minalar", e: "mines" }, { id: "dice", name: "Kubik", e: "dice" }, { id: "keno", name: "Keno", e: "keno" },
  { id: "coin", name: "Tanga tashlash", e: "coin" }, { id: "hilo", name: "Katta-kichik", e: "hilo" }, { id: "bacc", name: "Baccarat", e: "bacc" },
  { id: "roul", name: "Rulet", e: "roul" }, { id: "bj", name: "Blackjack 21", e: "bj" },
];
const CAS_BY = Object.fromEntries(CAS_CAT.map((g) => [g.id, g]));

const MINIGAMES = { // tanga topish qiyinlashtirilgan: bir o'yindan ko'pi bilan 3 000
  uch: { max: 20000, perSec: 400, k: 0.25, cap: 3000, daily: 20 },   // 💎 Uchtalik
  merge: { max: 40000, perSec: 600, k: 0.1, cap: 3000, daily: 20 },  // 🔀 Birlashtir
  tile: { max: 20000, perSec: 300, k: 0.25, cap: 3000, daily: 20 },  // 🧩 Plitka
  omad: { max: 20000, perSec: 500, k: 0.25, cap: 3000, daily: 20 },  // 🎲 Omad yo'li
  hosil: { max: 12000, perSec: 150, k: 0.5, cap: 3000, daily: 20 },  // 🌾 Hosil
};
// 🪙 Tanga dizaynlari (Do'kon)
const SKINS = [["klassik", 0], ["kumush", 50000], ["zumrad", 150000], ["yoqut", 300000], ["olmos", 600000], ["milliy", 1000000], ["kosmos", 2000000], ["olov", 3000000], ["neon", null], ["ajdar", null], ["brilliant", null], ["qirollik", null], ["muz", null], ["lola", null], ["kamalak", null], ["samarqand", null], ["galaktika", null]];
const isVip = (u) => (u.vip || 0) > Date.now();
const ownSkins = (u) => ["klassik", ...String(u.skins || "").split(",").filter(Boolean), ...(isVip(u) ? ["qirollik"] : [])];
// ⭐ Telegram Stars do'koni (faqat chiroy va maqom — reytingdagi tangaga ta'sir qilmaydi)
const STAR_ITEMS = {
  vip: { stars: 100, title: "👑 VIP — 30 kun", desc: "Reytingda 👑 toj va oltin ism, eksklyuziv «Qirollik» tanga dizayni. 30 kun amal qiladi." },
  neon: { stars: 50, title: "💜 Neon tanga", desc: "Eksklyuziv «Neon» tanga dizayni — abadiy sizniki.", skin: "neon" },
  ajdar: { stars: 75, title: "🐉 Oltin ajdar tanga", desc: "Eksklyuziv «Oltin ajdar» tanga dizayni — abadiy sizniki.", skin: "ajdar" },
  brilliant: { stars: 150, title: "💠 Brilliant tanga", desc: "Eng noyob «Brilliant» tanga dizayni — abadiy sizniki.", skin: "brilliant" },
  vip90: { stars: 250, title: "👑 VIP — 90 kun", desc: "VIP 3 oyga: reytingda 👑 toj, oltin ism va «Qirollik» dizayni. 30 kunlikdan arzonroq.", days: 90 },
  muz: { stars: 60, title: "❄️ Qishki muz tanga", desc: "Eksklyuziv «Qishki muz» tanga dizayni — abadiy sizniki.", skin: "muz" },
  lola: { stars: 60, title: "🌷 Lola tanga", desc: "Eksklyuziv «Lola» tanga dizayni — abadiy sizniki.", skin: "lola" },
  kamalak: { stars: 90, title: "🌈 Kamalak tanga", desc: "Eksklyuziv «Kamalak» tanga dizayni — abadiy sizniki.", skin: "kamalak" },
  samarqand: { stars: 120, title: "🕌 Ko'k gumbaz tanga", desc: "Samarqand naqshli eksklyuziv tanga dizayni — abadiy sizniki.", skin: "samarqand" },
  galaktika: { stars: 200, title: "🌌 Galaktika tanga", desc: "Eng sirli «Galaktika» tanga dizayni — abadiy sizniki.", skin: "galaktika" },
  d50: { stars: 50, title: "❤️ Qo'llab-quvvatlash", desc: "Loyihani qo'llab-quvvatlash. Evaziga ❤️ Homiy belgisi va Homiylar ro'yxatida ismingiz.", donate: true },
  d100: { stars: 100, title: "❤️ Qo'llab-quvvatlash", desc: "Loyihani qo'llab-quvvatlash. Evaziga ❤️ Homiy belgisi va Homiylar ro'yxatida ismingiz.", donate: true },
  d250: { stars: 250, title: "❤️ Qo'llab-quvvatlash", desc: "Loyihani qo'llab-quvvatlash. Evaziga ❤️ Homiy belgisi va Homiylar ro'yxatida ismingiz.", donate: true },
  d500: { stars: 500, title: "❤️ Qo'llab-quvvatlash", desc: "Loyihani qo'llab-quvvatlash. Evaziga ❤️ Homiy belgisi va Homiylar ro'yxatida ismingiz.", donate: true },
};
const DON = { min: 1000, max: 10000000 }; // kartaga donat chegarasi (so'm)
// 🟡 Tilla: 1 tilla = 10 000 000 tanga (150 mln tanga = 15 tilla). Tilla→tanga reytingni oshirmaydi.
const TILLA_RATE = 10000000;
const tillaPrice = (it) => Math.round(it.stars / 5); // VIP 20, Neon 10, Ajdar 15, Brilliant 30
async function grantStarItem(db, uid, key) {
  const it = STAR_ITEMS[key];
  if (it.tilla) return db.prepare(`UPDATE users SET tilla = COALESCE(tilla, 0) + ? WHERE id=?`).bind(it.tilla, uid).run();
  if (it.donate) return db.prepare(`UPDATE users SET homiy = COALESCE(homiy, 0) + ? WHERE id=?`).bind(it.stars, uid).run();
  if (key === "vip" || it.days) return db.prepare(`UPDATE users SET vip = MAX(COALESCE(vip, 0), ?) + ?, skin = 'qirollik' WHERE id=?`).bind(Date.now(), (it.days || 30) * 86400e3, uid).run();
  const u0 = await db.prepare(`SELECT skins FROM users WHERE id=?`).bind(uid).first();
  const list = String(u0?.skins || "").split(",").filter(Boolean);
  if (!list.includes(it.skin)) list.push(it.skin);
  return db.prepare(`UPDATE users SET skins=?, skin=? WHERE id=?`).bind(list.join(","), it.skin, uid).run();
}
// Bank/biznesda tanga yetmasa, yetishmaganini tilladan almashtirib to'ldirish
async function tillaCover(db, u, cost) {
  if (u.bal >= cost) return true;
  const need = Math.ceil((cost - u.bal) / TILLA_RATE);
  if ((u.tilla || 0) < need) return false;
  const r = await db.prepare(`UPDATE users SET tilla = tilla - ? WHERE id=? AND tilla >= ?`).bind(need, u.id, need).run();
  if (!r.meta?.changes) return false;
  u.tilla -= need; u.bal += need * TILLA_RATE; u.spent = (u.spent ?? calcSpent(u)) - need * TILLA_RATE;
  return true;
}
function publicState(u) {
  return {
    id: u.id, name: u.name, bal: u.bal, tap_lv: u.tap_lv, en_lv: u.en_lv,
    energy: Math.floor(u.energy), max_energy: maxEnergy(u), refills: u.refills, refill_next: Number(u.refill_day) ? Number(u.refill_day) + REFILL_MS : 0,
    bonus_today: u.bonus_day === day(), invited: u.invited, ref10: !!u.ref10, ref10_goal: REF10_GOAL, ref10_prize: REF10_PRIZE,
    tiers: REF_TIERS.map((t) => ({ g: t.g, p: t.p, got: !!u[t.k] })), sub: !!u.sub, channel_bonus: CHANNEL_BONUS,
    tap_cost: tapCost(u.tap_lv), en_cost: enCost(u.en_lv),
    pph: u.pph || 0, spent: u.spent ?? calcSpent(u), cards: cardsState(u), daily: dailyState(u), combo: comboState(u),
    homiy: u.homiy || 0, homiy_som: u.homiy_som || 0, skins: ownSkins(u), skin: (u.skin === "qirollik" && !isVip(u)) ? "klassik" : u.skin || "klassik", vip: u.vip || 0, tilla: u.tilla || 0, tilla_rate: TILLA_RATE,
    server_time: Date.now(),
  };
}

async function save(db, u) {
  await db.prepare(
    `UPDATE users SET bal=?, tap_lv=?, en_lv=?, energy=?, t=?, refills=?, refill_day=?, bonus_day=?,
       cards=?, pph=?, pt=?, streak=?, streak_day=?, combo_day=?, combo_got=?, spent=?, bank=? WHERE id=? AND COALESCE(hv, 0)=?`
  ).bind(u.bal, u.tap_lv, u.en_lv, u.energy, u.t, u.refills, u.refill_day, u.bonus_day,
    u.cards || "{}", u.pph || 0, u.pt || 0, u.streak || 0, u.streak_day || null, u.combo_day || null, u.combo_got || "", u.spent ?? calcSpent(u), u.bank || "{}", u.id, u.hv || 0).run();
}

async function login(db, tg) {
  const { user, start } = tg;
  const name = displayName(user);
  let u = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(user.id).first();
  let welcome = null;
  if (!u) {
    const now = Date.now();
    let refBy = null;
    const m = /^ref_(\d{1,20})$/.exec(start);
    if (m && Number(m[1]) !== user.id) {
      const inviter = await db.prepare(`SELECT id, name FROM users WHERE id=?`).bind(Number(m[1])).first();
      if (inviter) refBy = inviter.id;
      if (inviter) welcome = { from: inviter.name, bonus: NEWBIE_BONUS };
    }
    const start_bal = refBy ? NEWBIE_BONUS : 0;
    const stmts = [
      db.prepare(
        `INSERT INTO users (id, name, username, photo, bal, energy, t, refills, refill_day, ref_by, created)
         VALUES (?, ?, ?, ?, ?, 500, ?, ?, ?, ?, ?)`
      ).bind(user.id, name, user.username || null, user.photo_url || null, start_bal, now, REFILLS_PER_DAY, "", refBy, now),
    ];
    if (refBy) stmts.push(db.prepare(`UPDATE users SET bal = bal + ?, invited = invited + 1 WHERE id=?`).bind(INVITER_BONUS, refBy));
    await db.batch(stmts);
    u = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(user.id).first();
  } else {
    if (u.name !== name || u.username !== (user.username || null) || u.photo !== (user.photo_url || null)) {
      await db.prepare(`UPDATE users SET name=?, username=?, photo=? WHERE id=?`)
        .bind(name, user.username || null, user.photo_url || null, user.id).run();
      u.name = name;
    }
    // Kech kelgan taklif: do'st avval o'yinni oddiy ochib, keyin taklif havolasi bilan kirgan bo'lsa (48 soat ichida)
    const m = /^ref_(\d{1,20})$/.exec(start);
    if (m && !u.ref_by && Number(m[1]) !== user.id && Date.now() - u.created < LATE_REF_MS) {
      const inviter = await db.prepare(`SELECT id, name, ref_by FROM users WHERE id=?`).bind(Number(m[1])).first();
      if (inviter && inviter.ref_by !== user.id) {
        const r = await db.prepare(`UPDATE users SET ref_by=?, bal = bal + ? WHERE id=? AND ref_by IS NULL`).bind(inviter.id, NEWBIE_BONUS, user.id).run();
        if ((r?.meta?.changes ?? 1) > 0) {
          await db.prepare(`UPDATE users SET bal = bal + ?, invited = invited + 1 WHERE id=?`).bind(INVITER_BONUS, inviter.id).run();
          welcome = { from: inviter.name, bonus: NEWBIE_BONUS };
        }
        u = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(user.id).first();
      }
    }
  }
  const gap = Date.now() - (u.pt || Date.now());
  u.t = tick(u);
  await save(db, u);
  const offline = gap > 5 * 60e3 && u.earned > 0 ? { amount: u.earned, capped: gap >= OFFLINE_CAP_MS } : null;
  return { me: publicState(u), welcome, offline, bonus: { inviter: INVITER_BONUS, newbie: NEWBIE_BONUS } };
}

async function onRequest({ request, env, params }) {
  const path = (params.path || []).join("/");
  if (!env.DB) return json({ error: "DB ulanmagan" }, 500);
  if (!env.BOT_TOKEN) return json({ error: "BOT_TOKEN qo'shilmagan" }, 500);
  await ensureSchema(env.DB);
  const db = env.DB;

  if (request.method === "GET" && path === "health") return json({ ok: true });

  if (request.method !== "POST") return json({ error: "Faqat POST" }, 405);
  let body = {};
  try { body = await request.json(); } catch { /* bo'sh */ }
  if (path === "plogin_new" || path === "plogin_check") {
    await plTable(db);
    if (path === "plogin_new") {
      await db.prepare(`DELETE FROM plog WHERE t < ?`).bind(Date.now() - 20 * 60e3).run();
      const nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
      await db.prepare(`INSERT INTO plog (nonce, uid, info, t) VALUES (?, NULL, NULL, ?)`).bind(nonce, Date.now()).run();
      return json({ nonce, bot: BOT_UN(env) });
    }
    const nonce = String(body.nonce || "");
    if (!/^[0-9a-f]{32}$/.test(nonce)) return json({ error: "bad" }, 400);
    const row = await db.prepare(`SELECT * FROM plog WHERE nonce=?`).bind(nonce).first();
    if (!row || row.t < Date.now() - 15 * 60e3) return json({ expired: true });
    if (!row.uid) return json({ wait: true });
    await db.prepare(`DELETE FROM plog WHERE nonce=?`).bind(nonce).run(); // bir martalik
    let info = {}; try { info = JSON.parse(row.info || "{}"); } catch {}
    if (!(await db.prepare(`SELECT 1 FROM users WHERE id=?`).bind(row.uid).first())) await login(db, { user: { ...info, id: row.uid }, start: "" });
    return json({ sess: await sessMake(env, row.uid) });
  }
  if (!globalThis.__noTilla) await noTillaMigrate(db).catch(() => {});
  if (!globalThis.__halve1) await halveMigrate(db).catch(() => {});
  if (!globalThis.__halve2) await halveMigrate2(db).catch(() => {});
  if (!globalThis.__unhalve) await unhalveMigrate(db).catch(() => {});
  if (!globalThis.__selfHalf) await selfHalfMigrate(db, env).catch(() => {});
  if (!globalThis.__selfHalf2) await selfHalfMigrate2(db).catch(() => {});
  let tg = await verify(body.initData, env.BOT_TOKEN);
  if (!tg && /^sess:/.test(body.initData || "")) tg = await sessVerify(env, db, body.initData.slice(5));
  if (!tg) return json({ error: "Telegram orqali oching" }, 401);

  if (path === "login") {
    // Bot orqali kelgan taklif (t.me/bot?start=ref_ID) — mini ilovaga parametr kelmasa, saqlanganidan olamiz
    if (!/^ref_\d+$/.test(tg.start || "")) {
      try { const pr = await db.prepare(`SELECT v FROM kv WHERE k=?`).bind("ref_" + tg.user.id).first(); if (pr?.v) tg.start = "ref_" + pr.v; } catch {}
    }
    const res = await login(db, tg);
    checkMilestone(db, env).catch(() => {});
    return json(res);
  }

  const u = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(tg.user.id).first();
  if (!u) return json(await login(db, tg));
  if (u.spent == null) u.spent = calcSpent(u);
  const prevT = u.t;
  const now = tick(u);

  if (path === "tap") {
    // Bosishlar to'plami: energiya va tezlik bo'yicha cheklanadi
    const asked = Math.max(0, Math.min(5000, Math.floor(Number(body.taps) || 0)));
    const byRate = Math.ceil(((now - prevT) / 1000 + 1) * MAX_TAPS_PER_SEC);
    const byEnergy = Math.floor(u.energy / u.tap_lv);
    const ok = Math.min(asked, byRate, byEnergy);
    u.energy -= ok * u.tap_lv;
    u.bal += ok * u.tap_lv;
    u.t = now;
    // Faqat tanga/energiyani yozamiz — bir vaqtda kelgan kuchaytirish yoki karta xaridini o'chirib yubormaslik uchun
    await db.prepare(`UPDATE users SET bal = bal + ?, energy=?, t=?, pt=? WHERE id=?`)
      .bind(ok * u.tap_lv + (u.earned || 0), u.energy, u.t, u.pt || 0, u.id).run();
    const fresh = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first();
    tick(fresh);
    return json({ me: publicState(fresh), accepted: ok });
  }

  if (path === "boost") {
    const k = body.k;
    let msg = null;
    if (k === "refill" && u.refills > 0) { if (u.refills >= REFILLS_PER_DAY) u.refill_day = String(now); u.refills -= 1; u.energy = maxEnergy(u); msg = "Energiya to'ldi ⚡"; }
    else if (k === "tap" && u.bal >= tapCost(u.tap_lv)) { u.spent += tapCost(u.tap_lv); u.bal -= tapCost(u.tap_lv); u.tap_lv += 1; msg = `Endi har bosish +${u.tap_lv} 💪`; }
    else if (k === "en" && u.bal >= enCost(u.en_lv)) { u.spent += enCost(u.en_lv); u.bal -= enCost(u.en_lv); u.en_lv += 1; msg = "Energiya limiti oshdi 🔋"; }
    u.t = now;
    await save(db, u);
    return json({ me: publicState(u), msg });
  }

  if (path === "card") {
    const c = CARD_BY_ID[body.id];
    if (!c) return json({ me: publicState(u), msg: "Karta topilmadi" });
    const own = parseCards(u);
    const lv = own[c.id] || 0;
    let msg;
    if (lv >= CARD_MAX_LV) msg = "Bu karta eng yuqori darajada ✅";
    else if (c.req && (own[c.req[0]] || 0) < c.req[1]) msg = `Avval: ${CARD_BY_ID[c.req[0]].n} ${c.req[1]}-daraja`;
    else if (c.fr && (u.invited || 0) < c.fr) msg = `Bu karta ${c.fr} ta do'st taklif qilganlar uchun 🤝 (${u.invited || 0}/${c.fr})`;
    else if (u.bal < cardCost(c, lv)) msg = "Tanga yetmayapti 🪙";
    else {
      u.spent += cardCost(c, lv);
      u.bal -= cardCost(c, lv);
      own[c.id] = lv + 1;
      u.cards = JSON.stringify(own);
      u.pph = Math.round(totalPph(own) * (u.pmul ?? 1));
      msg = `${c.ic} ${c.n} ${lv + 1}-daraja! Soatiga +${Math.round(cardGain(c, lv) * (u.pmul ?? 1))}`;
      // Daily combo
      const got = (u.combo_got || "").split(",").filter(Boolean);
      if (got.length < 3 && comboFor(day()).includes(c.id) && !got.includes(c.id)) {
        got.push(c.id);
        u.combo_got = got.join(",");
        if (got.length === 3) { u.bal += COMBO_REWARD; msg = `🎉 Daily combo topildi! +${COMBO_REWARD.toLocaleString("ru-RU")} tanga`; }
        else msg += ` · Combo kartasi! (${got.length}/3)`;
      }
    }
    u.t = now;
    await save(db, u);
    return json({ me: publicState(u), msg });
  }

  // 🎮 Mini o'yinlar: boshlash va natija (kuniga cheklangan mukofot)
  if (path.startsWith("cas_")) {
    await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    const ck = `casd_${u.id}_${day()}`;
    const used = Number((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(ck).first())?.v || 0);
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    const kvGet = async (k) => { const v = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(k).first())?.v; return v ? JSON.parse(v) : null; };
    const kvSet = (k, o) => db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(k, JSON.stringify(o)).run();
    const close = async (k, o) => (await db.prepare(`UPDATE kv SET v=? WHERE k=? AND v NOT LIKE '%"done":true%'`).bind(JSON.stringify(o), k).run()).meta?.changes > 0;
    const pay = async (amt) => { amt = Math.floor(amt); if (amt > 0) await db.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(amt, amt, u.id).run(); return amt; };
    const take = async (stake) => { // tikishni atomik yechadi; xato bo'lsa matn qaytaradi
      stake = Math.floor(Number(stake) || 0);
      if (stake < CAS.min) return `Kamida ${CAS.min.toLocaleString("ru-RU")} tanga tiking`;
      if (stake > CAS.max) return `Ko'pi bilan ${CAS.max.toLocaleString("ru-RU")} tanga`;
      if (CAS_OFF) return "🎰 Kazino yopildi";
      if (used >= CAS.daily) return `Bugungi ${CAS.daily} ta o'yin tugadi. Ertaga qaytib keling 🌙`;
      await save(db, u);
      const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(stake, stake, u.id, stake).run();
      if (!r.meta?.changes) return "Tanga yetmaydi 🙂";
      await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(ck, String(used + 1)).run();
      return null;
    };
    const stake = Math.floor(Number(body.stake) || 0);
    const done = async (o) => json({ ...o, stake, me: await fresh() });
    if (path === "cas_info") {
      const bj = await kvGet("cbj_" + u.id), tw = await kvGet("ctw_" + u.id), mn = await kvGet("cmn_" + u.id), hl = await kvGet("chl_" + u.id);
      return json({ min: CAS.min, max: CAS.max, left: Math.max(0, CAS.daily - used), daily: CAS.daily, me: publicState(u),
        cat: CAS_CAT, cls: CLS_PROF, casc: CASC_PAY, plinko: PLINKO, wheel: WHEEL, keno: KENO, towers: TOWERS.map((t, i) => ({ ...t, mults: Array.from({ length: TFLOORS }, (_, f) => towerMult(i, f + 1)) })),
        bj: bj && !bj.done ? { id: bj.id, stake: bj.stake, p: bj.p, d: [bj.d[0], -1], pv: bjVal(bj.p), dv: null, done: false, canDouble: bj.p.length === 2 && !bj.doubled } : null,
        tw: tw && !tw.done ? { ...tw, v: tw.v ?? 1, bombs: undefined } : null, mn: mn && !mn.done ? { ...mn, bombs: undefined } : null, hl: hl && !hl.done ? hl : null });
    }
    if (path === "cas_slot") {
      const g = CAS_BY[body.g || "slot"]; if (!g || g.e !== "classic") return json({ msg: "O'yin topilmadi" });
      const P = CLS_PROF[g.prof]; const e = await take(stake); if (e) return json({ msg: e });
      const grid = [0, 1, 2].map(() => [pick(P.w), pick(P.w), pick(P.w)]);
      const [a, b, c] = grid.map((col) => col[1]);
      const mult = a === b && b === c ? P.p3[a] : a === b ? P.p2[a] : 0;
      return done({ grid, mult, win: await pay(stake * mult) });
    }
    if (path === "cas_casc") {
      const g = CAS_BY[body.g]; if (!g || g.e !== "casc") return json({ msg: "O'yin topilmadi" });
      const e = await take(stake); if (e) return json({ msg: e });
      const r = cascPlay(); return done({ ...r, win: await pay(stake * r.mult) });
    }
    if (path === "cas_plinko") {
      const g = CAS_BY[body.g]; if (!g || g.e !== "plinko") return json({ msg: "O'yin topilmadi" });
      const e = await take(stake); if (e) return json({ msg: e });
      const path2 = Array.from({ length: g.rows }, () => rnd(2)); const slot = path2.reduce((a, b) => a + b, 0);
      const mult = plinkoRow(g.rows + g.risk)[slot];
      return done({ path: path2, slot, mult, win: await pay(stake * mult) });
    }
    if (path === "cas_wheel") {
      const g = CAS_BY[body.g]; if (!g || g.e !== "wheel") return json({ msg: "O'yin topilmadi" });
      const e = await take(stake); if (e) return json({ msg: e });
      const seg = WHEEL[g.risk], i = rnd(seg.length);
      return done({ i, mult: seg[i], win: await pay(stake * seg[i]) });
    }
    if (path === "cas_dice") {
      const t = Math.floor(Number(body.t)); if (!(t >= 2 && t <= 95)) return json({ msg: "Chegarani 2–95 oralig'ida tanlang" });
      const e = await take(stake); if (e) return json({ msg: e });
      const roll = rnd(10000) / 100, mult = Math.floor(97 / t * 100) / 100, ok = roll < t;
      return done({ roll, t, ok, mult, win: await pay(ok ? stake * mult : 0) });
    }
    if (path === "cas_coin") {
      const side = Number(body.side); if (side !== 0 && side !== 1) return json({ msg: "Tomonni tanlang" });
      const e = await take(stake); if (e) return json({ msg: e });
      const r = rnd(2); return done({ r, ok: r === side, win: await pay(r === side ? stake * 1.94 : 0) });
    }
    if (path === "cas_keno") {
      const picks = [...new Set((Array.isArray(body.picks) ? body.picks : []).map(Number))].filter((x) => x >= 1 && x <= 40);
      if (picks.length < 1 || picks.length > 8) return json({ msg: "1 dan 8 tagacha raqam tanlang" });
      const e = await take(stake); if (e) return json({ msg: e });
      const pool = Array.from({ length: 40 }, (_, i) => i + 1); const draw = [];
      for (let i = 0; i < 10; i++) draw.push(pool.splice(rnd(pool.length), 1)[0]);
      const hits = picks.filter((x) => draw.includes(x)).length, mult = KENO[picks.length][hits] || 0;
      return done({ draw, hits, mult, win: await pay(stake * mult) });
    }
    if (path === "cas_bacc") {
      const side = body.side; if (!["p", "b", "t"].includes(side)) return json({ msg: "Tikish tomonini tanlang" });
      const e = await take(stake); if (e) return json({ msg: e });
      const r = bacPlay(); const mult = r.w === side ? { p: 2, b: 1.95, t: 9 }[side] : r.w === "t" ? 1 : 0;
      return done({ ...r, mult, win: await pay(stake * mult) });
    }
    if (path === "cas_roul") {
      const bet = body.bet || {}; if (roulPay(bet, 1) < 0 || (bet.type === "num" && !(Number(bet.val) >= 0 && Number(bet.val) <= 36)) || (bet.type === "dozen" && ![1, 2, 3].includes(Number(bet.val)))) return json({ msg: "Tikish turini tanlang" });
      const e = await take(stake); if (e) return json({ msg: e });
      const n = rnd(37), mult = roulPay(bet, n);
      return done({ n, red: RED.has(n), mult, win: await pay(stake * mult) });
    }
    if (path.startsWith("cas_tw_")) {
      const key = "ctw_" + u.id;
      if (path === "cas_tw_start") {
        const old = await kvGet(key); if (old && !old.done) return json({ msg: "Avvalgi minora o'yinini tugating", tw: { ...old, bombs: undefined } });
        const v = [0, 1, 2].includes(Number(body.v)) ? Number(body.v) : 1;
        const e = await take(stake); if (e) return json({ msg: e });
        const tw = { id: crypto.randomUUID(), v, stake, floor: 0, bombs: Array.from({ length: TFLOORS }, () => rnd(TOWERS[v].cells)), done: false, picks: [] };
        await kvSet(key, tw); return done({ tw: { ...tw, bombs: undefined } });
      }
      const tw = await kvGet(key); if (!tw || tw.done || tw.id !== body.id) return json({ msg: "O'yin topilmadi" });
      tw.v = tw.v ?? 1;
      if (path === "cas_tw_cash") {
        if (!tw.floor) return json({ msg: "Avval bitta qavat chiqing" });
        tw.done = true; if (!(await close(key, tw))) return json({ msg: "O'yin tugagan" });
        return done({ tw, win: await pay(tw.stake * towerMult(tw.v, tw.floor)) });
      }
      const col = Math.floor(Number(body.col)); if (!(col >= 0 && col < TOWERS[tw.v].cells)) return json({ msg: "Katakni tanlang" });
      const bomb = tw.bombs[tw.floor] === col; tw.picks.push(col);
      if (bomb) { tw.done = true; tw.lost = true; } else tw.floor++;
      const top = !bomb && tw.floor >= TFLOORS; if (top) tw.done = true;
      if (!(await close(key, tw))) return json({ msg: "O'yin tugagan" });
      return done({ tw: tw.done ? tw : { ...tw, bombs: undefined }, bomb, win: top ? await pay(tw.stake * towerMult(tw.v, tw.floor)) : 0 });
    }
    if (path.startsWith("cas_mn_")) {
      const key = "cmn_" + u.id;
      if (path === "cas_mn_start") {
        const old = await kvGet(key); if (old && !old.done) return json({ msg: "Avvalgi o'yinni tugating", mn: { ...old, bombs: undefined } });
        const m = Math.floor(Number(body.m)); if (!(m >= 1 && m <= 20)) return json({ msg: "Minalar soni 1–20" });
        const e = await take(stake); if (e) return json({ msg: e });
        const cells = Array.from({ length: 25 }, (_, i) => i), bombs = []; for (let i = 0; i < m; i++) bombs.push(cells.splice(rnd(cells.length), 1)[0]);
        const mn = { id: crypto.randomUUID(), stake, m, bombs, open: [], done: false };
        await kvSet(key, mn); return done({ mn: { ...mn, bombs: undefined } });
      }
      const mn = await kvGet(key); if (!mn || mn.done || mn.id !== body.id) return json({ msg: "O'yin topilmadi" });
      if (path === "cas_mn_cash") {
        if (!mn.open.length) return json({ msg: "Avval bitta katak oching" });
        mn.done = true; if (!(await close(key, mn))) return json({ msg: "O'yin tugagan" });
        return done({ mn, win: await pay(mn.stake * minesMult(mn.m, mn.open.length)) });
      }
      const c = Math.floor(Number(body.c)); if (!(c >= 0 && c < 25) || mn.open.includes(c)) return json({ msg: "Katakni tanlang" });
      const bomb = mn.bombs.includes(c); mn.open.push(c);
      if (bomb) { mn.done = true; mn.lost = c; }
      const all = !bomb && mn.open.length >= 25 - mn.m; if (all) mn.done = true;
      if (!(await close(key, mn))) return json({ msg: "O'yin tugagan" });
      return done({ mn: mn.done ? mn : { ...mn, bombs: undefined }, bomb, win: all ? await pay(mn.stake * minesMult(mn.m, mn.open.length)) : 0 });
    }
    if (path.startsWith("cas_hl_")) {
      const key = "chl_" + u.id, card = () => (rnd(13) + 1) * 4 + rnd(4);
      if (path === "cas_hl_start") {
        const old = await kvGet(key); if (old && !old.done) return json({ msg: "Avvalgi o'yinni tugating", hl: old });
        const e = await take(stake); if (e) return json({ msg: e });
        const hl = { id: crypto.randomUUID(), stake, cards: [card()], m: 1, done: false };
        await kvSet(key, hl); return done({ hl });
      }
      const hl = await kvGet(key); if (!hl || hl.done || hl.id !== body.id) return json({ msg: "O'yin topilmadi" });
      if (path === "cas_hl_cash") {
        if (hl.cards.length < 2) return json({ msg: "Avval bitta taxmin qiling" });
        hl.done = true; if (!(await close(key, hl))) return json({ msg: "O'yin tugagan" });
        return done({ hl, win: await pay(hl.stake * hl.m) });
      }
      const cur = Math.floor(hl.cards[hl.cards.length - 1] / 4), up = body.dir === "hi", n = up ? 13 - cur : cur - 1;
      if (!n) return json({ msg: up ? "Bundan kattasi yo'q" : "Bundan kichigi yo'q" });
      const nx = card(), r = Math.floor(nx / 4), ok = up ? r > cur : r < cur; hl.cards.push(nx);
      if (ok) hl.m = Math.min(5000, Math.floor(hl.m * 0.97 * 13 / n * 100) / 100); else { hl.done = true; hl.lost = true; }
      if (ok && hl.cards.length > 25) hl.done = true;
      if (!(await close(key, hl))) return json({ msg: "O'yin tugagan" });
      return done({ hl, ok, win: ok && hl.done ? await pay(hl.stake * hl.m) : 0 });
    }
    if (path.startsWith("cas_bj_")) {
      const key = "cbj_" + u.id; let g = await kvGet(key);
      const view = (g) => ({ id: g.id, stake: g.stake, p: g.p, d: g.done ? g.d : [g.d[0], -1], pv: bjVal(g.p), dv: g.done ? bjVal(g.d) : null, done: g.done, res: g.res || null, win: g.win || 0, canDouble: !g.done && g.p.length === 2 && !g.doubled });
      const finish = async (g) => {
        const pv = bjVal(g.p);
        if (pv <= 21) while (bjVal(g.d) < 17) g.d.push(g.deck.pop());
        const dv = bjVal(g.d), pBJ = bjBJ(g.p) && !g.doubled, dBJ = bjBJ(g.d);
        let m = 0, res;
        if (pv > 21) res = "bust"; else if (pBJ && !dBJ) { res = "bj"; m = 2.5; } else if (dBJ && !pBJ) res = "lose"; else if (dv > 21 || pv > dv) { res = "win"; m = 2; } else if (pv === dv) { res = "push"; m = 1; } else res = "lose";
        g.done = true; g.res = res; g.win = Math.floor(g.stake * m);
        if (await close(key, g)) await pay(g.win);
      };
      if (path === "cas_bj_start") {
        if (g && !g.done) return json({ msg: "Avvalgi qo'lni tugating", bj: view(g) });
        const e = await take(stake); if (e) return json({ msg: e });
        const deck = bjDeck(); g = { id: crypto.randomUUID(), stake, deck, p: [deck.pop(), deck.pop()], d: [deck.pop(), deck.pop()], done: false };
        await kvSet(key, g);
        if (bjBJ(g.p) || bjBJ(g.d)) await finish(g);
        return done({ bj: view(g) });
      }
      if (!g || g.done || g.id !== body.id) return json({ msg: "O'yin topilmadi" });
      if (path === "cas_bj_hit") { g.p.push(g.deck.pop()); if (bjVal(g.p) >= 21) await finish(g); else await kvSet(key, g); return done({ bj: view(g) }); }
      if (path === "cas_bj_stand") { await finish(g); return done({ bj: view(g) }); }
      if (path === "cas_bj_double") {
        if (CAS_OFF) return json({ msg: "🎰 Kazino yopildi" });
        if (g.p.length !== 2 || g.doubled) return json({ msg: "Faqat birinchi ikki kartada" });
        await save(db, u);
        const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(g.stake, g.stake, u.id, g.stake).run();
        if (!r.meta?.changes) return json({ msg: "Ikki barobar uchun tanga yetmaydi" });
        g.stake *= 2; g.doubled = true; g.p.push(g.deck.pop()); await finish(g);
        return done({ bj: view(g) });
      }
    }
    return json({ msg: "?" });
  }
  if (path.startsWith("jet_")) {
    await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    const ck = `jrc_${u.id}_${day()}`, rk = `jr_${u.id}`;
    const used = Number((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(ck).first())?.v || 0);
    const feed = async () => JSON.parse((await db.prepare(`SELECT v FROM kv WHERE k='jr_feed'`).first())?.v || "[]");
    const getR = async () => { const v = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(rk).first())?.v; return v ? JSON.parse(v) : null; };
    if (path === "jet_info") {
      const live = (await db.prepare(`SELECT COUNT(*) AS n FROM users WHERE t > ?`).bind(now - 5 * 60e3).first())?.n || 0;
      return json({ live, feed: await feed(), left: Math.max(0, JET.daily - used), daily: JET.daily, k: JET.k, minStake: JET.minStake, maxStake: JET.maxStake, me: publicState(u) });
    }
    if (path === "jet_start") {
      const old = await getR();
      if (old && !old.done && now < old.t0 + jetTime(old.crash) + 5000) return json({ msg: "Avvalgi raund hali tugamadi" });
      if (used >= JET.daily) return json({ msg: `Bugungi ${JET.daily} ta raund tugadi. Ertaga qaytib keling! 🌙`, left: 0 });
      const stake = 0; // bepul raund: tikish yo'q
      await save(db, u); // bosilgan tangalar avval saqlansin
      const r = { id: crypto.randomUUID(), t0: now + 1500, crash: jetCrash(), done: false, stake };
      await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(ck, String(used + 1)).run();
      await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(rk, JSON.stringify(r)).run();
      const f0 = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f0);
      return json({ id: r.id, wait: 1500, left: JET.daily - used - 1, stake, me: publicState(f0) });
    }
    const r = await getR();
    if (!r || r.id !== body.id) return json({ msg: "Raund topilmadi" });
    const crashAt = r.t0 + jetTime(r.crash);
    if (path === "jet_poll") {
      if (r.done) return json({ done: true, crash: r.crash, cashed: r.cashed || null });
      if (now >= crashAt) { // halokat bo'ldi — raund yopiladi, keyin yechib bo'lmaydi
        r.done = true; await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(rk, JSON.stringify(r)).run(); await jetFeed(db, r.crash);
        return json({ done: true, crash: r.crash });
      }
      return json({ done: false });
    }
    if (path === "jet_cash") {
      if (r.done) return json({ done: true, crash: r.crash, reward: 0, msg: "💥 Raund tugagan" });
      if (now < r.t0) return json({ msg: "Hali uchmadi 🙂" });
      const srvM = jetMult(now - r.t0);
      // Foydalanuvchi bosgan paytdagi ko'paytiruvchi (tarmoq kechikishi uchun) — lekin server vaqtidan katta bo'lmaydi va juda eski bo'lmaydi
      let m = Math.floor(Number(body.m) * 100) / 100;
      if (!(m >= 1) || m > srvM || jetTime(m) < (now - r.t0) - JET.grace) m = srvM;
      const won = m < r.crash && now - JET.grace < crashAt;
      r.done = true; r.cashed = won ? m : null;
      // Atomik: raundni faqat bir marta yopish
      const upd = await db.prepare(`UPDATE kv SET v=? WHERE k=? AND v NOT LIKE '%"done":true%'`).bind(JSON.stringify(r), rk).run();
      if (!upd.meta?.changes) return json({ done: true, crash: r.crash, reward: 0 });
      await jetFeed(db, r.crash);
      const reward = won ? (r.stake ? jetPay(r.stake, m) : Math.min(JET.freeCap, Math.floor(JET.freeK * m * m))) : 0;
      if (reward && r.stake) await db.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(reward, reward, u.id).run();
      else if (reward) await db.prepare(`UPDATE users SET bal = bal + ? WHERE id=?`).bind(reward, u.id).run();
      const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f);
      return json({ done: true, won, m, crash: r.crash, reward, stake: r.stake || 0, me: publicState(f) });
    }
    return json({ msg: "?" });
  }
  if (path === "mg_start" || path === "mg_end") {
    const G = MINIGAMES[body.g];
    if (!G) return json({ msg: "O'yin topilmadi" });
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    const ck = `mgc_${body.g}_${u.id}_${day()}`, sk = `mgs_${body.g}_${u.id}`;
    const used = Number((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(ck).first())?.v || 0);
    if (path === "mg_start") {
      await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(sk, String(now)).run();
      return json({ ok: true, left: Math.max(0, G.daily - used), daily: G.daily });
    }
    const t0 = Number((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(sk).first())?.v || 0);
    await db.prepare(`DELETE FROM kv WHERE k=?`).bind(sk).run();
    if (!t0) return json({ msg: "O'yin boshlanmagan" });
    const sec = (now - t0) / 1000;
    const score = Math.max(0, Math.min(Math.floor(Number(body.score) || 0), G.max, Math.floor(sec * G.perSec)));
    let coins = 0;
    if (used < G.daily) {
      coins = Math.min(G.cap, Math.floor(score * G.k));
      if (coins > 0) {
        await db.prepare(`UPDATE users SET bal = bal + ? WHERE id=?`).bind(coins, u.id).run();
        await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(ck, String(used + 1)).run();
      }
    }
    const bk = `mgb_${body.g}_${u.id}`;
    const best = Number((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(bk).first())?.v || 0);
    if (score > best) await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(bk, String(score)).run();
    return json({ me: await fresh(), score, coins, best: Math.max(best, score), left: Math.max(0, G.daily - used - (coins > 0 ? 1 : 0)) });
  }
  if (path === "star_inv") {
    const it = STAR_ITEMS[body.item];
    if (!it) return json({ msg: "Topilmadi" });
    if (it.skin && ownSkins(u).includes(it.skin)) return json({ msg: "Bu dizayn allaqachon sizda ✅" });
    const r = await tgApi(env, "createInvoiceLink", { title: it.title, description: it.desc, payload: `st_${body.item}_${u.id}`, currency: "XTR", prices: [{ label: it.title, amount: it.stars }] });
    if (!r?.ok) return json({ msg: "To'lovni ochib bo'lmadi, keyinroq urinib ko'ring" });
    return json({ link: r.result });
  }
  if (path === "tilla_x" || path === "tilla_item" || path.startsWith("cpay_") || path.startsWith("auc_")) {
    return json({ msg: "Bu bo'lim yopildi. Tanga endi faqat o'yin ichida ishlaydi 🙂", open: [], past: [], card: null });
  }
  if (false && (path === "tilla_x" || path === "tilla_item")) {
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    if (path === "tilla_item") {
      const it = STAR_ITEMS[body.item];
      if (!it || it.tilla) return json({ msg: "Topilmadi" });
      if (it.skin && ownSkins(u).includes(it.skin)) return json({ msg: "Bu dizayn allaqachon sizda ✅" });
      const c = tillaPrice(it);
      const r = await db.prepare(`UPDATE users SET tilla = tilla - ? WHERE id=? AND tilla >= ?`).bind(c, u.id, c).run();
      if (!r.meta?.changes) return json({ msg: "Tilla yetmaydi 🙂" });
      await grantStarItem(db, u.id, body.item);
      return json({ me: await fresh(), msg: `🎉 ${it.title} sizniki!` });
    }
    await save(db, u); // bosilgan tangalar saqlansin
    const n = Math.floor(Number(body.n) || 0);
    if (!(n >= 1 && n <= 100000)) return json({ msg: "Miqdorni tanlang" });
    const coins = n * TILLA_RATE;
    if (body.dir === "sell") { // tilla → tanga (reytingga qo'shilmaydi)
      const r = await db.prepare(`UPDATE users SET tilla = tilla - ?, bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=? AND tilla >= ?`).bind(n, coins, coins, u.id, n).run();
      return json({ me: await fresh(), msg: r.meta?.changes ? `✅ ${n} tilla → ${coins.toLocaleString("ru-RU")} tanga` : "Tilla yetmaydi 🙂" });
    }
    const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ?, tilla = COALESCE(tilla, 0) + ? WHERE id=? AND bal >= ?`).bind(coins, coins, n, u.id, coins).run();
    return json({ me: await fresh(), msg: r.meta?.changes ? `🟡 +${n} tilla! (${coins.toLocaleString("ru-RU")} tanga almashtirildi)` : `Tanga yetmaydi — ${n} tilla uchun ${coins.toLocaleString("ru-RU")} tanga kerak` });
  }
  if (path === "skin_buy" || path === "skin_set") {
    const sk = SKINS.find((x) => x[0] === body.id);
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    if (!sk) return json({ msg: "Dizayn topilmadi" });
    const own = ownSkins(u);
    if (path === "skin_buy" && !own.includes(sk[0]) && sk[1] == null) return json({ msg: "Bu dizayn faqat ⭐ Stars bilan olinadi" });
    if (path === "skin_buy" && !own.includes(sk[0])) {
      const list = own.filter((x) => x !== "klassik").concat(sk[0]).join(",");
      const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ?, skins = ?, skin = ? WHERE id=? AND bal >= ? AND skins = ?`).bind(sk[1], sk[1], list, sk[0], u.id, sk[1], u.skins || "").run();
      if (!r.meta?.changes) return json({ me: await fresh(), msg: "Tanga yetmaydi 🙂" });
      return json({ me: await fresh(), msg: "🎉 Yangi dizayn sizniki!" });
    }
    if (!own.includes(sk[0])) return json({ msg: "Avval sotib oling" });
    await db.prepare(`UPDATE users SET skin=? WHERE id=?`).bind(sk[0], u.id).run();
    return json({ me: await fresh(), msg: "✅ Dizayn tanlandi" });
  }
  // 🗺 Viloyatlar bellashuvi
  if (path === "regions" || path === "set_reg") {
    await db.prepare("CREATE TABLE IF NOT EXISTS bot_users (id INTEGER PRIMARY KEY, name TEXT, username TEXT, first INTEGER, last INTEGER)").run();
    await locCols(db);
    if (path === "set_reg") {
      const r = Number(body.r);
      if (!(r >= 0 && r < UZ.length)) return json({ msg: "Viloyatni tanlang" });
      await db.prepare(`INSERT INTO bot_users (id, name, first, last, reg) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET tum = CASE WHEN bot_users.reg = excluded.reg THEN bot_users.tum ELSE NULL END, reg = excluded.reg`).bind(u.id, u.name || "", now, now, r).run();
    }
    const rows = await cacheGet(env, "reg_board", 60e3, async () => ((await db.prepare(`SELECT b.reg AS r, COUNT(*) AS n, SUM(u.bal + COALESCE(u.spent, 0)) AS s FROM users u JOIN bot_users b ON b.id = u.id WHERE b.reg IS NOT NULL GROUP BY b.reg`).all()).results || []).map((x) => ({ r: x.r, n: x.n, s: x.s })));
    const mine = (await db.prepare(`SELECT reg FROM bot_users WHERE id=?`).bind(u.id).first())?.reg;
    if (path === "set_reg") { const i = rows.findIndex((x) => x.r === Number(body.r)); if (i < 0) rows.push({ r: Number(body.r), n: 1, s: u.bal + (u.spent || 0) }); }
    const list = UZ.map((x, i) => { const f = rows.find((y) => y.r === i) || { n: 0, s: 0 }; return { r: i, name: x[0], n: f.n, s: f.s }; }).sort((a, b) => b.s - a.s);
    return json({ list, mine: mine ?? null, regions: UZ.map((x) => x[0]), msg: path === "set_reg" ? "✅ Viloyatingiz saqlandi" : undefined });
  }
  if (path.startsWith("cpay_")) {
    await cpTables(db);
    const card = await cpCard(db);
    const act = async () => {
      const o = await db.prepare(`SELECT * FROM corders WHERE user=? AND status IN ('wait','sent') ORDER BY id DESC LIMIT 1`).bind(u.id).first();
      if (o && o.status === "wait" && now > o.t + CP_TTL) { await db.prepare(`UPDATE corders SET status='expired' WHERE id=? AND status='wait'`).bind(o.id).run(); return null; }
      return o;
    };
    if (path === "cpay_info") return json({ card: card ? { num: card.num, name: card.name } : null, packs: CPACKS, order: cpView(await act()), me: publicState(u) });
    if (!card) return json({ msg: "Karta orqali to'lov hozircha yopiq" });
    if (path === "cpay_new") {
      const pk = CPACKS[body.pack];
      if (!pk) return json({ msg: "Paket topilmadi" });
      if (await act()) return json({ msg: "Avvalgi to'lovingiz hali tugamagan", order: cpView(await act()) });
      const today = (await db.prepare(`SELECT COUNT(*) AS n FROM corders WHERE user=? AND t > ?`).bind(u.id, now - 86400e3).first())?.n || 0;
      if (today >= 6) return json({ msg: "Bugun juda ko'p urindingiz, ertaga qaytadan" });
      let amount = 0;
      for (let i = 0; i < 20 && !amount; i++) {
        const a = pk.som + 1 + Math.floor(Math.random() * 999);
        const busy = await db.prepare(`SELECT 1 FROM corders WHERE amount=? AND status IN ('wait','sent') AND t > ?`).bind(a, now - CP_TTL).first();
        if (!busy) amount = a;
      }
      if (!amount) return json({ msg: "Hozir band, birozdan keyin urinib ko'ring" });
      const r = await db.prepare(`INSERT INTO corders (user, pack, tilla, amount, status, t) VALUES (?,?,?,?,?,?)`).bind(u.id, body.pack, pk.tilla, amount, "wait", now).run();
      return json({ order: cpView(await db.prepare(`SELECT * FROM corders WHERE id=?`).bind(r.meta.last_row_id).first()) });
    }
    const o = await db.prepare(`SELECT * FROM corders WHERE id=? AND user=?`).bind(Number(body.id) || 0, u.id).first();
    if (!o) return json({ msg: "Topilmadi" });
    if (path === "cpay_cancel") {
      await db.prepare(`UPDATE corders SET status='cancel' WHERE id=? AND status='wait'`).bind(o.id).run();
      return json({ order: null });
    }
    if (path === "cpay_sent") {
      const r = await db.prepare(`UPDATE corders SET status='sent' WHERE id=? AND status='wait' AND t > ?`).bind(o.id, now - CP_TTL).run();
      if (!r.meta?.changes) return json({ msg: o.status === "sent" ? "Tekshirilmoqda…" : "Vaqt tugagan, qaytadan boshlang", order: cpView(await act()) });
      const admin = await getAdmin(env);
      if (admin) await tgApi(env, "sendMessage", { chat_id: admin, parse_mode: "HTML", text: `💳 <b>Karta to'lovi #${o.id}</b>\n\n👤 <a href="tg://user?id=${u.id}">${escHtml(u.name || "—")}</a> (id:${u.id})\n💰 Summa: <b>${o.amount.toLocaleString("ru-RU")} so'm</b>\n🟡 Oladi: ${o.tilla} tilla\n\nBank ilovangizda aynan shu summa tushganini tekshiring.`, reply_markup: { inline_keyboard: [[{ text: "✅ Tushdi — tilla berish", callback_data: "cp_ok:" + o.id }], [{ text: "❌ Tushmadi", callback_data: "cp_no:" + o.id }]] } });
      return json({ order: cpView({ ...o, status: "sent" }), msg: "✅ Qabul qilindi! Admin tekshirgach tilla tushadi" });
    }
    return json({ msg: "?" });
  }
  if (path.startsWith("auc_")) {
    await aucTables(db);
    const origin = new URL(request.url).origin;
    await aucFinish(env, origin).catch(() => {});
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    if (path === "auc_list") {
      const any = await db.prepare(`SELECT 1 FROM lots WHERE status='open' LIMIT 1`).first();
      await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
      if (!any && !(await db.prepare(`SELECT 1 FROM kv WHERE k='auc_seeded'`).first())) {
        for (const [i, [e, t, st, price, wn]] of LOT_PRESET.entries())
          await db.prepare(`INSERT INTO lots (title, emoji, gift, winners, minbid, ends, status, created, rep) VALUES (?,?,?,?,?,?,?,?,?)`).bind(t, e, `auto:${st}:${e}`, wn, price, now + 3 * 86400e3 + i * 3 * 3600e3, "open", now, 3).run();
        await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
        await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('auc_seeded', '1')`).run();
      }
      const open = (await db.prepare(`SELECT * FROM lots WHERE status='open' ORDER BY ends`).all()).results || [];
      const past = (await db.prepare(`SELECT * FROM lots WHERE status='done' ORDER BY ends DESC LIMIT 6`).all()).results || [];
      return json({ me: await fresh(), open: await Promise.all(open.map((l) => aucView(db, l, u.id))), past: await Promise.all(past.map((l) => aucView(db, l, u.id))) });
    }
    if (path === "auc_bid") {
      const l = await db.prepare(`SELECT * FROM lots WHERE id=?`).bind(Number(body.id) || 0).first();
      const amount = Math.floor(Number(body.amount) || 0);
      if (!l || l.status !== "open" || now >= l.ends) return json({ msg: "Bu auksion tugagan" });
      if (amount < l.minbid) return json({ msg: `Kamida ${l.minbid} tilla tiking` });
      const prev = (await db.prepare(`SELECT amount FROM bids WHERE lot=? AND user=?`).bind(l.id, u.id).first())?.amount || 0;
      if (amount <= prev) return json({ msg: `Yangi tikish avvalgisidan (${prev} tilla) ko'p bo'lsin` });
      const diff = amount - prev;
      const r = await db.prepare(`UPDATE users SET tilla = tilla - ? WHERE id=? AND tilla >= ?`).bind(diff, u.id, diff).run();
      if (!r.meta?.changes) return json({ msg: "Tilla yetmaydi 🙂 Do'kondan oling yoki tangani almashtiring" });
      await db.prepare(`INSERT INTO bids (lot, user, amount, t) VALUES (?,?,?,?) ON CONFLICT(lot, user) DO UPDATE SET amount=excluded.amount, t=excluded.t`).bind(l.id, u.id, amount, now).run();
      return json({ me: await fresh(), lot: await aucView(db, l, u.id), msg: "✅ Tikishingiz qabul qilindi!" });
    }
    return json({ msg: "?" });
  }
  if (path.startsWith("bash_")) {
    await bashTables(db);
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    if (path === "bash_list") {
      const up = (await db.prepare(`SELECT * FROM matches WHERE status='open' ORDER BY t LIMIT 20`).all()).results || [];
      const past = (await db.prepare(`SELECT * FROM matches WHERE status IN ('done','cancel') ORDER BY t DESC LIMIT 10`).all()).results || [];
      return json({ me: await fresh(), up: await Promise.all(up.map((m) => bashView(db, m, u.id))), past: await Promise.all(past.map((m) => bashView(db, m, u.id))) });
    }
    if (path === "bash_stake") {
      if (CAS_OFF) return json({ msg: "Tanga tikish yopildi. Bepul hisob bashorati ishlayapti ⚽" });
      const m = await db.prepare(`SELECT * FROM matches WHERE id=?`).bind(Number(body.id) || 0).first();
      const pick = ["1", "X", "2"].includes(body.pick) ? body.pick : null, stake = Math.floor(Number(body.stake) || 0);
      if (!m || m.status !== "open" || now >= m.t) return json({ msg: "Bu o'yinga tikish yopilgan" });
      if (!pick) return json({ msg: "1, X yoki 2 ni tanlang" });
      if (stake < BET.min) return json({ msg: `Kamida ${BET.min.toLocaleString("ru-RU")} tanga tiking` });
      if (stake > BET.max) return json({ msg: `Ko'pi bilan ${BET.max.toLocaleString("ru-RU")} tanga` });
      await save(db, u);
      const odd = oddsOf(m)[pick];
      const ins = await db.prepare(`INSERT OR IGNORE INTO bets (m, user, pick, stake, odd, win, t) VALUES (?,?,?,?,?,NULL,?)`).bind(m.id, u.id, pick, stake, odd, now).run();
      if (!ins.meta?.changes) return json({ msg: "Bu o'yinga allaqachon tikkansiz" });
      const pay = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(stake, stake, u.id, stake).run();
      if (!pay.meta?.changes) { await db.prepare(`DELETE FROM bets WHERE m=? AND user=? AND win IS NULL`).bind(m.id, u.id).run(); return json({ msg: "Tanga yetmaydi 🙂" }); }
      return json({ me: await fresh(), match: await bashView(db, m, u.id), msg: `✅ Tikildi: ${stake.toLocaleString("ru-RU")} × ${odd} = ${Math.floor(stake * odd).toLocaleString("ru-RU")} gacha` });
    }
    if (path === "bash_bet") {
      const m = await db.prepare(`SELECT * FROM matches WHERE id=?`).bind(Number(body.id) || 0).first();
      const ga = Math.floor(Number(body.ga)), gb = Math.floor(Number(body.gb));
      if (!m || m.status !== "open" || now >= m.t) return json({ msg: "Bu o'yinga bashorat yopilgan" });
      if (!(ga >= 0 && ga <= 20 && gb >= 0 && gb <= 20)) return json({ msg: "Hisobni tanlang" });
      const pick = ga > gb ? "1" : ga < gb ? "2" : "X";
      const ins = await db.prepare(`INSERT OR IGNORE INTO preds (m, user, pick, ga, gb, win) VALUES (?,?,?,?,?,NULL)`).bind(m.id, u.id, pick, ga, gb).run();
      if (!ins.meta?.changes) return json({ msg: "Siz bu o'yinga allaqachon bashorat qilgansiz" });
      return json({ match: await bashView(db, m, u.id), msg: "✅ Bashoratingiz qabul qilindi! Omad! ⚽" });
    }
    return json({ msg: "?" });
  }
  if (path.startsWith("arena_")) {
    await arTables(db);
    const origin = new URL(request.url).origin;
    await arExpire(db, env, origin).catch(() => {});
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    const getA = async (id) => await db.prepare(`SELECT * FROM arenas WHERE id=?`).bind(Number(id) || 0).first();
    const link = (id) => `https://t.me/${env.BOT_USERNAME || "Xayrullo_akhmadjonov_bot"}?start=r_${id}`;
    const joinIt = async (ar) => {
      const cnt = (await db.prepare(`SELECT COUNT(*) AS n FROM arena_p WHERE arena=?`).bind(ar.id).first()).n;
      if (cnt >= ar.size) return "Xona to'lgan";
      const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(ar.stake, ar.stake, u.id, ar.stake).run();
      if (!r.meta?.changes) return "Tanga yetmaydi 🙂";
      const ins = await db.prepare(`INSERT OR IGNORE INTO arena_p (arena, user, joined) VALUES (?,?,?)`).bind(ar.id, u.id, now).run();
      if (!ins.meta?.changes) { await duelPay(db, u.id, ar.stake, ar.stake); return "Siz allaqachon shu xonadasiz"; }
      const n2 = (await db.prepare(`SELECT COUNT(*) AS n FROM arena_p WHERE arena=?`).bind(ar.id).first()).n;
      if (n2 > ar.size) { await db.prepare(`DELETE FROM arena_p WHERE arena=? AND user=?`).bind(ar.id, u.id).run(); await duelPay(db, u.id, ar.stake, ar.stake); return "Xona to'lgan"; }
      if (n2 === ar.size) {
        const f = await db.prepare(`UPDATE arenas SET status='full', full_at=? WHERE id=? AND status='open'`).bind(now, ar.id).run();
        if (f.meta?.changes) {
          const ps = (await db.prepare(`SELECT user FROM arena_p WHERE arena=?`).bind(ar.id).all()).results || [];
          for (const p of ps) { try { await tgApi(env, "sendMessage", { chat_id: p.user, parse_mode: "HTML", text: `🏟 <b>Xona #${ar.id} to'ldi!</b> ${ar.size} kishi, jami <b>${(ar.stake * ar.size).toLocaleString("ru-RU")}</b> tanga 💰\n\n⏱ 1 soat ichida o'ynang — bitta g'olib hammasini oladi!`, reply_markup: { inline_keyboard: [[{ text: "⚔️ Jangga kirish", web_app: { url: origin + "/?arena=" + ar.id } }]] } }); } catch {} }
        }
      }
      return null;
    };
    if (CAS_OFF && (path === "arena_new" || path === "arena_join")) return json({ msg: "🏟 Tanga tikib arena yopildi" });
    if (path === "arena_new") {
      const size = Number(body.size), stake = Number(body.stake);
      if (!AR_SIZES.includes(size) || !AR_STAKES.includes(stake)) return json({ msg: "Noto'g'ri tanlov" });
      const cnt = (await db.prepare(`SELECT COUNT(*) AS n FROM arenas WHERE a=? AND created > ?`).bind(u.id, now - 86400e3).first())?.n || 0;
      if (cnt >= 30) return json({ msg: "Bir kunda 30 tadan ortiq xona ochib bo'lmaydi" });
      if (u.bal < stake) return json({ msg: "Tanga yetmaydi 🙂" });
      const ins = await db.prepare(`INSERT INTO arenas (a, size, stake, status, created) VALUES (?,?,?,?,?)`).bind(u.id, size, stake, "open", now).run();
      const ar = await getA(ins.meta.last_row_id);
      const err = await joinIt(ar);
      if (err) { await db.prepare(`DELETE FROM arenas WHERE id=?`).bind(ar.id).run(); return json({ msg: err }); }
      return json({ me: await fresh(), arena: await arView(db, await getA(ar.id), u.id), link: link(ar.id) });
    }
    if (path === "arena_join") {
      const ar = await getA(body.id);
      if (!ar || ar.status !== "open") return json({ msg: "Bu xona endi ochiq emas" });
      const err = await joinIt(ar);
      return json({ me: await fresh(), arena: await arView(db, await getA(ar.id), u.id), link: link(ar.id), msg: err || "✅ Xonaga qo'shildingiz!" });
    }
    if (path === "arena_get") { const ar = await getA(body.id); return json(ar ? { arena: await arView(db, ar, u.id), link: link(ar.id) } : { msg: "Xona topilmadi" }); }
    if (path === "arena_list") {
      const mine = (await db.prepare(`SELECT a.* FROM arenas a JOIN arena_p p ON p.arena=a.id WHERE p.user=? ORDER BY a.id DESC LIMIT 12`).bind(u.id).all()).results || [];
      const open = (await db.prepare(`SELECT * FROM arenas WHERE status='open' AND id NOT IN (SELECT arena FROM arena_p WHERE user=?) ORDER BY id DESC LIMIT 15`).bind(u.id).all()).results || [];
      return json({ me: await fresh(), mine: await Promise.all(mine.map((a) => arView(db, a, u.id))), open: await Promise.all(open.map((a) => arView(db, a, u.id))) });
    }
    if (path === "arena_start" || path === "arena_end") {
      const ar = await getA(body.id);
      const p = ar ? await db.prepare(`SELECT * FROM arena_p WHERE arena=? AND user=?`).bind(ar.id, u.id).first() : null;
      if (!ar || !p) return json({ msg: "Xona topilmadi" });
      if (ar.status !== "full") return json({ msg: ar.status === "open" ? "Xona hali to'lmagan — hamma yig'ilsin" : "Bu jang tugagan" });
      if (p.score != null) return json({ msg: "Siz allaqachon o'ynagansiz", arena: await arView(db, ar, u.id) });
      if (path === "arena_start") { await db.prepare(`UPDATE arena_p SET t0=? WHERE arena=? AND user=?`).bind(now, ar.id, u.id).run(); return json({ ok: true, sec: AR_SEC }); }
      if (!p.t0) return json({ msg: "Avval boshlang" });
      const el = Math.min(now - p.t0, (AR_SEC + 6) * 1000) / 1000;
      const score = Math.max(0, Math.min(Math.floor(Number(body.score) || 0), Math.floor(Math.min(el, AR_SEC + 1) * AR_MAX_RATE)));
      await db.prepare(`UPDATE arena_p SET score=? WHERE arena=? AND user=? AND score IS NULL`).bind(score, ar.id, u.id).run();
      const left = (await db.prepare(`SELECT COUNT(*) AS n FROM arena_p WHERE arena=? AND score IS NULL`).bind(ar.id).first()).n;
      if (!left) await arFinish(db, env, ar, origin);
      return json({ me: await fresh(), arena: await arView(db, await getA(ar.id), u.id), score });
    }
    return json({ msg: "?" });
  }
  if (path.startsWith("duel_")) {
    await duelTable(db);
    const origin = new URL(request.url).origin;
    await duelExpire(db, env, origin).catch(() => {});
    const fresh = async () => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return publicState(f); };
    const getD = async (id) => await db.prepare(`SELECT * FROM duels WHERE id=?`).bind(Number(id) || 0).first();
    if (CAS_OFF && (path === "duel_new" || path === "duel_join")) return json({ msg: "⚔️ Tanga tikib duel yopildi" });
    if (path === "duel_new") {
      const stake = Number(body.stake);
      if (!DUEL_STAKES.includes(stake)) return json({ msg: "Noto'g'ri tikish" });
      const cnt = (await db.prepare(`SELECT COUNT(*) AS n FROM duels WHERE a=? AND created > ?`).bind(u.id, now - 86400e3).first())?.n || 0;
      if (cnt >= DUEL_DAY_LIMIT) return json({ msg: `Bir kunda ${DUEL_DAY_LIMIT} tadan ortiq duel ochib bo'lmaydi` });
      if (u.bal < stake) return json({ msg: "Tanga yetmaydi 🙂", me: publicState(u) });
      const to = Number(body.to) || null;
      let target = null;
      if (to) {
        if (to === u.id) return json({ msg: "O'zingizni chaqira olmaysiz 🙂" });
        target = await db.prepare(`SELECT id, name FROM users WHERE id=?`).bind(to).first();
        if (!target) return json({ msg: "O'yinchi topilmadi" });
      }
      const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(stake, stake, u.id, stake).run();
      if (!r.meta?.changes) return json({ msg: "Tanga yetmaydi 🙂" });
      const ins = await db.prepare(`INSERT INTO duels (a, stake, status, created, t) VALUES (?,?,?,?,?)`).bind(u.id, stake, "open", now, target ? target.id : null).run();
      const d = await getD(ins.meta.last_row_id);
      if (target) { try { await tgApi(env, "sendMessage", { chat_id: target.id, parse_mode: "HTML", text: `⚔️ <b>${escHtml(u.name || "O'yinchi")}</b> sizni duelga chaqirdi!\n\n💰 Tikish: <b>${stake.toLocaleString("ru-RU")}</b> tanga\n⏱ 10 soniya — kim ko'p bossa, ikkala tikishni oladi!\n⌛ 1 soat ichida javob bering.`, reply_markup: { inline_keyboard: [[{ text: "⚔️ Qabul qilish", web_app: { url: origin + "/?duel=" + d.id } }]] } }); } catch {} }
      return json({ me: await fresh(), duel: await duelView(db, d, u.id), link: `https://t.me/${env.BOT_USERNAME || "Xayrullo_akhmadjonov_bot"}?start=d_${d.id}` });
    }
    if (path === "duel_players") { // chaqirish uchun o'yinchilar: oxirgi faollar, qidiruv bilan
      const q = String(body.q || "").trim().slice(0, 40);
      const rows = q
        ? (await db.prepare(`SELECT id, name, photo, bal + COALESCE(spent,0) AS s FROM users WHERE id<>? AND name LIKE ? ORDER BY t DESC LIMIT 30`).bind(u.id, "%" + q + "%").all()).results
        : (await db.prepare(`SELECT id, name, photo, bal + COALESCE(spent,0) AS s FROM users WHERE id<>? ORDER BY t DESC LIMIT 30`).bind(u.id).all()).results;
      return json({ players: (rows || []).map((p) => ({ id: p.id, name: p.name, photo: p.photo, s: p.s, on: false })) });
    }
    if (path === "duel_get") { const d = await getD(body.id); return json(d ? { duel: await duelView(db, d, u.id), link: `https://t.me/${env.BOT_USERNAME || "Xayrullo_akhmadjonov_bot"}?start=d_${d.id}` } : { msg: "Duel topilmadi" }); }
    if (path === "duel_list") {
      const rows = (await db.prepare(`SELECT * FROM duels WHERE a=? OR b=? OR (t=? AND status='open') ORDER BY id DESC LIMIT 15`).bind(u.id, u.id, u.id).all()).results || [];
      return json({ me: await fresh(), duels: await Promise.all(rows.map((d) => duelView(db, d, u.id))) });
    }
    if (path === "duel_join") {
      const d = await getD(body.id);
      if (!d || d.status !== "open") return json({ msg: "Bu duel endi faol emas" });
      if (d.a === u.id) return json({ msg: "O'z duelingizga qo'shila olmaysiz — havolani do'stingizga yuboring" });
      if (d.t && d.t !== u.id) return json({ msg: "Bu duel boshqa o'yinchi uchun ochilgan" });
      if (u.bal < d.stake) return json({ msg: `Duel uchun ${d.stake.toLocaleString("ru-RU")} tanga kerak. Avval tanga yig'ing 🙂`, me: publicState(u) });
      const r1 = await db.prepare(`UPDATE duels SET b=?, status='ready' WHERE id=? AND status='open' AND b IS NULL`).bind(u.id, d.id).run();
      if (!r1.meta?.changes) return json({ msg: "Bu duelga allaqachon kimdir qo'shilgan" });
      const r2 = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(d.stake, d.stake, u.id, d.stake).run();
      if (!r2.meta?.changes) { await db.prepare(`UPDATE duels SET b=NULL, status='open' WHERE id=?`).bind(d.id).run(); return json({ msg: "Tanga yetmaydi" }); }
      try { await tgApi(env, "sendMessage", { chat_id: d.a, parse_mode: "HTML", text: `⚔️ <b>${escHtml(u.name || "Do'stingiz")}</b> duelingizni qabul qildi! Tikish: ${d.stake.toLocaleString("ru-RU")} 🪙`, reply_markup: { inline_keyboard: [[{ text: "⚔️ Duelga kirish", web_app: { url: origin + "/?duel=" + d.id } }]] } }); } catch {}
      return json({ me: await fresh(), duel: await duelView(db, await getD(d.id), u.id) });
    }
    if (path === "duel_start" || path === "duel_end") {
      const d = await getD(body.id);
      if (!d || (d.a !== u.id && d.b !== u.id)) return json({ msg: "Duel topilmadi" });
      const role = d.a === u.id ? "a" : "b";
      if (d[role + "_score"] != null) return json({ msg: "Siz allaqachon o'ynagansiz", duel: await duelView(db, d, u.id) });
      if (path === "duel_start") {
        if (role === "b" && d.status !== "ready") return json({ msg: "Duel hali tayyor emas" });
        await db.prepare(`UPDATE duels SET ${role}_t0=? WHERE id=?`).bind(now, d.id).run();
        return json({ ok: true, sec: DUEL_SEC });
      }
      const t0 = d[role + "_t0"];
      if (!t0) return json({ msg: "Avval boshlang" });
      const el = Math.min(now - t0, (DUEL_SEC + 5) * 1000) / 1000;
      const score = Math.max(0, Math.min(Math.floor(Number(body.taps) || 0), Math.floor(Math.min(el, DUEL_SEC + 1) * DUEL_MAX_RATE)));
      await db.prepare(`UPDATE duels SET ${role}_score=? WHERE id=? AND ${role}_score IS NULL`).bind(score, d.id).run();
      let d2 = await getD(d.id);
      if (d2.a_score != null && d2.b_score != null && d2.status === "ready") {
        const fin = await db.prepare(`UPDATE duels SET status='done' WHERE id=? AND status='ready'`).bind(d2.id).run();
        if (fin.meta?.changes) {
          if (d2.a_score === d2.b_score) { await duelPay(db, d2.a, d2.stake, d2.stake); await duelPay(db, d2.b, d2.stake, d2.stake); }
          else { const w = d2.a_score > d2.b_score ? d2.a : d2.b; await duelPay(db, w, d2.stake * 2, d2.stake); }
          d2 = await getD(d.id);
          try { await duelNotify(env, origin, d2, db); } catch {}
        }
      }
      return json({ me: await fresh(), duel: await duelView(db, d2, u.id), score });
    }
    return json({ msg: "?" });
  }
  if (path === "ty" || path === "ty_up" || path === "ty_collect" || path === "ty_task") {
    const cfg = TYCOONS[body.g];
    if (!cfg) return json({ msg: "Topilmadi" });
    await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    const key = `ty_${body.g}_${u.id}`;
    const raw = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(key).first())?.v || "";
    if (path === "ty") return json({ me: publicState(u), ty: tyState(cfg, raw, now) });
    const b = tyTick(cfg, tyGet(raw), now);
    let msg = null, changed = false;
    if (path === "ty_up") {
      const st = cfg.st.find((x) => x.id === body.id), idx = cfg.st.indexOf(st);
      const lv = st ? b.lv[st.id] || 0 : 0, cost = st ? (lv === 0 ? st.open : bankUpCost(st, lv)) : 0;
      if (!st) msg = "Bunday bo'lim yo'q";
      else if (lv === 0 && idx > 0 && !(b.lv[cfg.st[idx - 1].id] > 0)) msg = `Avval ${cfg.st[idx - 1].n}ni oching`;
      else if (lv >= BANK_MAX_LV) msg = "Eng yuqori daraja ✅";
      else if (u.bal < cost && !(body.tilla && await tillaCover(db, u, cost))) msg = "Tanga yetmaydi 🙂";
      else { u.bal -= cost; u.spent = (u.spent ?? calcSpent(u)) + cost; b.lv[st.id] = lv + 1; changed = true; msg = lv === 0 ? `${st.ic} ${st.n} ochildi!` : `${st.n}: ${lv + 1}-daraja`; }
    } else if (path === "ty_collect") {
      const got = Math.floor(b.v);
      if (got <= 0) msg = "Kassa hozircha bo'sh";
      else { u.bal += got; b.coll += got; b.v -= got; changed = true; msg = `+${got.toLocaleString("ru-RU")} tanga yig'ildi 💰`; }
    } else {
      const t = tyTasks(cfg).find((x) => x.id === body.id);
      if (!t || b.done.includes(t.id)) msg = "Topshiriq topilmadi";
      else if (!tyTaskOk(cfg, b, t)) msg = "Topshiriq hali bajarilmagan";
      else { b.done.push(t.id); u.bal += t.r; changed = true; msg = `🎉 Topshiriq bajarildi: +${t.r.toLocaleString("ru-RU")}`; }
    }
    delete b.cap;
    const nb = JSON.stringify(b);
    await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(key, nb).run();
    if (changed) await save(db, u);
    return json({ me: publicState(u), ty: tyState(cfg, nb, now), msg });
  }
  if (path === "bank") return json({ me: publicState(u), bank: bankState(u, now) });
  if (path === "bank_up" || path === "bank_collect" || path === "bank_task") {
    const b = bankTick(bankGet(u), now);
    let msg = null;
    if (path === "bank_up") {
      const st = BANK_BY[body.id];
      const lv = st ? b.lv[st.id] || 0 : 0;
      const cost = st ? (lv === 0 ? st.open : bankUpCost(st, lv)) : 0;
      const idx = st ? BANK_ST.indexOf(st) : -1;
      if (!st) msg = "Bunday bo'lim yo'q";
      else if (lv === 0 && idx > 0 && !(b.lv[BANK_ST[idx - 1].id] > 0)) msg = `Avval ${BANK_ST[idx - 1].n} bo'limini oching`;
      else if (lv >= BANK_MAX_LV) msg = "Eng yuqori daraja ✅";
      else if (u.bal < cost && !(body.tilla && await tillaCover(db, u, cost))) msg = "Tanga yetmaydi 🙂";
      else { u.bal -= cost; u.spent = (u.spent ?? calcSpent(u)) + cost; b.lv[st.id] = lv + 1; msg = lv === 0 ? `${st.ic} ${st.n} ochildi!` : `${st.n}: ${lv + 1}-daraja`; }
    } else if (path === "bank_collect") {
      const got = Math.floor(b.v);
      if (got <= 0) msg = "Kassa hozircha bo'sh";
      else { u.bal += got; b.coll += got; b.v -= got; msg = `+${got.toLocaleString("ru-RU")} tanga yig'ildi 💰`; }
    } else {
      const t = BANK_TASKS.find((x) => x.id === body.id);
      if (!t || b.done.includes(t.id)) msg = "Topshiriq topilmadi";
      else if (!bankTaskOk(b, t)) msg = "Topshiriq hali bajarilmagan";
      else { b.done.push(t.id); u.bal += t.r; msg = `🎉 Topshiriq bajarildi: +${t.r.toLocaleString("ru-RU")}`; }
    }
    delete b.cap;
    u.bank = JSON.stringify(b);
    await save(db, u);
    return json({ me: publicState(u), bank: bankState(u, now), msg });
  }
  if (path === "ref10") {
    // Navbatdagi olinmagan bosqich (10 do'st — 100 000, 15 do'st — 300 000)
    const t = REF_TIERS.find((x) => !u[x.k]);
    let msg = null;
    if (!t) msg = "Barcha sovg'alar olingan ✅";
    else if ((u.invited || 0) < t.g) msg = `Yana ${t.g - (u.invited || 0)} ta do'st taklif qiling 🤝`;
    else {
      const r = await db.prepare(`UPDATE users SET bal = bal + ?, ${t.k} = 1 WHERE id=? AND ${t.k} = 0`).bind(t.p, u.id).run();
      if (r.meta?.changes) { u.bal += t.p; u[t.k] = 1; msg = `🎉 +${t.p.toLocaleString("ru-RU")} tanga!`; }
    }
    return json({ me: publicState(u), msg });
  }
  if (path === "daily") {
    const ds = dailyState(u);
    let msg = "Bugungi sovg'a olingan. Ertaga keling! 🌙";
    if (!ds.claimed) {
      u.streak = ds.streak + 1;
      u.streak_day = day();
      u.bal += ds.today;
      msg = `${u.streak}-kun sovg'asi: +${ds.today.toLocaleString("ru-RU")} tanga! 🎁`;
    }
    u.t = now;
    await save(db, u);
    return json({ me: publicState(u), msg });
  }

  if (path === "channel") {
    if (u.sub) return json({ me: publicState(u), msg: "Bonus allaqachon olingan ✅" });
    if (!env.CHANNEL) return json({ me: publicState(u), msg: "Kanal hali sozlanmagan" });
    let status = "";
    try {
      const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getChatMember?chat_id=${encodeURIComponent(env.CHANNEL)}&user_id=${u.id}`);
      const d = await r.json();
      status = d.ok ? d.result.status : "";
    } catch { /* tarmoq xatosi */ }
    if (["member", "administrator", "creator", "restricted"].includes(status)) {
      await db.prepare(`UPDATE users SET bal = bal + ?, sub = 1 WHERE id=? AND sub = 0`).bind(CHANNEL_BONUS, u.id).run();
      const fresh = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first();
      tick(fresh);
      return json({ me: publicState(fresh), msg: `+${CHANNEL_BONUS} tanga! Obuna uchun rahmat 💙` });
    }
    return json({ me: publicState(u), msg: status ? "Avval kanalga obuna bo'ling" : "Tekshirib bo'lmadi, birozdan keyin urinib ko'ring" });
  }

  if (path === "top") {
    // Reyting jami ishlab topilgan tanga bo'yicha (balans + sarflangan) — karta olgan o'yinchi pastga tushmaydi
    const top = await db.prepare(`SELECT id, name, photo, bal + COALESCE(spent, 0) AS bal, CASE WHEN COALESCE(vip, 0) > ? THEN 1 ELSE 0 END AS vip, CASE WHEN COALESCE(homiy, 0) + COALESCE(homiy_som, 0) > 0 THEN 1 ELSE 0 END AS homiy FROM users ORDER BY bal DESC, created ASC LIMIT 1000`).bind(now).all();
    const rank = await db.prepare(`SELECT COUNT(*) + 1 AS r FROM users WHERE bal + COALESCE(spent, 0) > ?`).bind(u.bal + (u.spent || 0)).first();
    const total = await db.prepare(`SELECT COUNT(*) AS n FROM users`).first();
    return json({ top: top.results, rank: rank.r, total: total.n, milestone: MILESTONE, prize: MILESTONE_PRIZE, me: publicState(u) });
  }

  if (path.startsWith("uy_")) {
    await uyHomes(db);
    const mine = async () => await db.prepare(`SELECT * FROM homes WHERE uid=?`).bind(u.id).first();
    const pub = (h) => h && { osm: h.osm, lat: h.lat, lon: h.lon, w: h.w, d: h.d, ang: h.ang, stage: h.stage, decor: JSON.parse(h.decor || "{}"), wall: h.wall, roof: h.roof };
    const spend = async (c) => { await save(db, u); const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(c, c, u.id, c).run(); return r.meta?.changes > 0; };
    const done = async (extra) => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return json({ ...extra, home: { ...pub(await mine()), place: (await mine())?.place || "" }, me: publicState(f) }); };
    if (path === "uy_sdw") { // 🚗 Shahrixon Drive hamyoni = asosiy o'yin tangasi; topish soatiga 100 000 bilan cheklangan
      const d = Math.round(Number(body.d) || 0); let cut = 0;
      if (d < 0) { const c = Math.min(-d, Math.max(0, u.bal)); if (c > 0 && !(await spend(c))) cut = 1; }
      else if (d > 0) { const K = `sdw_${u.id}`, hr = Math.floor(Date.now() / 3600000), st = JSON.parse((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(K).first())?.v || "null") || {};
        const used = st.h === hr ? st.a || 0 : 0, give = Math.max(0, Math.min(d, 100000 - used)); if (give < d) cut = 2;
        if (give > 0) { await save(db, u); await db.prepare(`UPDATE users SET bal = bal + ? WHERE id=?`).bind(give, u.id).run();
          await db.prepare(`INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(K, JSON.stringify({ h: hr, a: used + give })).run(); } }
      const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return json({ ok: true, bal: Math.floor(f.bal), cut, me: publicState(f) });
    }
    if (path === "uy_fine") { // 🚦 yo'l jarimasi: o'yin tangasidan yechiladi (balans 0 dan pastga tushmaydi), 7 soniyada bittadan ko'p emas
      const FINE = { speed: 250, oneway: 400, red: 500 }, amt = FINE[body.kind]; if (!amt) return json({ msg: "?" });
      const K = `finet_${u.id}`, last = Number((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(K).first())?.v || 0); if (Date.now() - last < 7000) return json({ ok: false });
      await db.prepare(`INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(K, String(Date.now())).run();
      await save(db, u); const f0 = await db.prepare(`SELECT bal FROM users WHERE id=?`).bind(u.id).first(); const take = Math.min(amt, Math.max(0, Math.floor(f0?.bal || 0)));
      if (take > 0) await db.prepare(`UPDATE users SET bal = bal - ? WHERE id=? AND bal >= ?`).bind(take, u.id, take).run();
      const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return json({ ok: true, take, me: publicState(f) }); }
    if (path === "uy_info") {
      const c = (await db.prepare(`SELECT v FROM kv WHERE k='oqoltin'`).first().catch(() => null))?.v;
      const h = await mine();
      return json({ cat: { stages: UY.stages, decor: UY.decor, walls: UY.walls, roofs: UY.roofs }, oqoltin: c ? JSON.parse(c) : UY.oqoltin, home: h ? { ...pub(h), place: h.place || "" } : null, me: publicState(u) });
    }
    if (path === "uy_geo") { const q = String(body.q || "").trim().slice(0, 80); if (q.length < 2) return json({ list: [] }); return json({ list: await osmGeo(q) }); }
    if (path === "uy_place") { // 📍 shahar/tuman joyi: OpenStreetMap Nominatim, keshlanadi
      const n = String(body.n || "").slice(0, 40), v = String(body.v || "").slice(0, 40), k = body.k === "t" ? "t" : "s"; if (!n) return json({ msg: "Joy nomi yo'q" });
      const key = `geo1_${k}_${v}_${n}`, c = await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(key).first(); if (c && c.v) { const o = JSON.parse(c.v); return json({ ok: true, ...o }); }
      const base = n.replace(/[ʻʼ‘’`]/g, "'"), vv = v.replace(/[ʻʼ‘’`]/g, "'").replace(/ viloyati$/, ""), qs = k === "t" ? [`${base} tumani, ${vv}`, `${base} district, Uzbekistan`, `${base}, ${vv}, Uzbekistan`] : [`${base}, ${vv}, Uzbekistan`, `${base}, Uzbekistan`];
      for (const q of qs) { try { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=uz&q=${encodeURIComponent(q)}`, { headers: OSM_UA, signal: AbortSignal.timeout(8000) }); if (!r.ok) continue; const a = await r.json(); if (a && a[0]) { const o = { lat: +(+a[0].lat).toFixed(5), lon: +(+a[0].lon).toFixed(5) }; await db.prepare(`INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(key, JSON.stringify(o)).run(); return json({ ok: true, ...o }); } } catch (e) {} }
      return json({ msg: "Joy topilmadi, keyinroq urinib ko'ring" });
    }
    if (path === "uy_area") {
      const lat = Number(body.lat), lon = Number(body.lon);
      if (!(Math.abs(lat) <= 85 && Math.abs(lon) <= 180)) return json({ msg: "Joy noto'g'ri" });
      const a = await osmArea(db, lat, lon);
      if (!a) return json({ msg: "Xaritani yuklab bo'lmadi, birozdan keyin qayta urinib ko'ring" });
      const hs = (await db.prepare(`SELECT uid, osm, lat, lon, w, d, ang, stage, decor, wall, roof FROM homes WHERE lat BETWEEN ? AND ? AND lon BETWEEN ? AND ? AND stage > 0 LIMIT 400`).bind(a.c[0] - 0.009, a.c[0] + 0.009, a.c[1] - 0.012, a.c[1] + 0.012).all()).results || [];
      return json({ ...a, homes: hs.filter((h) => h.uid !== u.id).map(pub) }); // egasining ismi yoki ID'si yuborilmaydi
    }
    if (path === "uy_claim") {
      const lat = Number(body.lat), lon = Number(body.lon), w = Number(body.w), d = Number(body.d), ang = Number(body.ang) || 0;
      if (!(Math.abs(lat) <= 85 && Math.abs(lon) <= 180) || !(w >= 4 && w <= 60 && d >= 4 && d <= 60)) return json({ msg: "Bu binoni tanlab bo'lmaydi" });
      const osm = String(body.osm || "").replace(/[^0-9a-z_-]/gi, "").slice(0, 24), place = String(body.place || "").slice(0, 60);
      const h = await mine();
      if (h) await db.prepare(`UPDATE homes SET osm=?, lat=?, lon=?, w=?, d=?, ang=?, place=? WHERE uid=?`).bind(osm, lat, lon, w, d, ang, place, u.id).run();
      else await db.prepare(`INSERT INTO homes (uid, osm, lat, lon, w, d, ang, place, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(u.id, osm, lat, lon, w, d, ang, place, now).run();
      return done({ ok: true });
    }
    if (path === "uy_life") { // 🧑‍💼 hayot yo'li: kasb va biznes (faqat o'yin tangalari)
      const getk = async (k) => { const v = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(k).first())?.v; return v ? JSON.parse(v) : null; };
      const putk = (k, v) => db.prepare(`INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(k, JSON.stringify(v)).run();
      const LK = `life_${u.id}`, L = (await getk(LK)) || { kasb: "", kn: 0, biz: {} }, KASB = ["haydovchi", "kuryer", "tadbirkor"];
      const BIZ = { choy: { c: 20000, h: 300 }, dokon: { c: 50000, h: 800 }, yuvish: { c: 120000, h: 2000 }, osh: { c: 250000, h: 4500 } }, now = Date.now();
      const inc = (id, b) => Math.floor(BIZ[id].h * (1 + .5 * (b.lv - 1)) * (L.kasb === "tadbirkor" ? 1.2 : 1) * Math.min(12, (now - b.t) / 36e5));
      const out = async (extra) => { const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); const ready = {}; for (const id in L.biz) ready[id] = inc(id, L.biz[id]); return json({ ok: true, life: L, ready, me: publicState(f), ...(extra || {}) }); };
      if (body.act === "kasb") { const k = String(body.k || ""); if (!KASB.includes(k)) return json({ msg: "Topilmadi" }); if (k === L.kasb) return json({ msg: "Siz shu kasbdasiz" });
        if (L.kn > 0 && !(await spend(5000))) return json({ msg: "Kasb almashtirish 5 000 tanga" }); L.kasb = k; L.kn = (L.kn || 0) + 1; await putk(LK, L); return out(); }
      if (body.act === "buy") { const id = String(body.id || ""), it = BIZ[id]; if (!it) return json({ msg: "Topilmadi" }); const b = L.biz[id], lv = b ? b.lv + 1 : 1; if (lv > 3) return json({ msg: "Eng yuqori daraja" });
        if (b) { const r = inc(id, b); if (r > 0) { await save(db, u); await db.prepare(`UPDATE users SET bal = bal + ? WHERE id=?`).bind(r, u.id).run(); } }
        if (!(await spend(it.c * lv))) return json({ msg: "Tanga yetmaydi 🙂 Ishlab topasiz" }); L.biz[id] = { lv, t: now }; await putk(LK, L); return out(); }
      if (body.act === "collect") { let s = 0; for (const id in L.biz) { const r = inc(id, L.biz[id]); if (r > 0) { s += r; L.biz[id].t = now; } } if (!s) return json({ msg: "Hali daromad yig'ilmadi — biroz kuting" });
        await save(db, u); await db.prepare(`UPDATE users SET bal = bal + ? WHERE id=?`).bind(s, u.id).run(); await putk(LK, L); return out({ got: s }); }
      return out();
    }
    if (path === "uy_garage" || path === "uy_job") { // 🚗 garaj (faqat o'yin tangalari) va 🚕 taksi/yetkazish ishi
      const getk = async (k) => { const v = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(k).first())?.v; return v ? JSON.parse(v) : null; };
      const putk = (k, v) => db.prepare(`INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v`).bind(k, JSON.stringify(v)).run();
      const GAR = { s0: { c: 0, t: 0 }, s1: { c: 5000, t: 1 }, s2: { c: 15000, t: 2 }, s3: { c: 30000, t: 2 }, s4: { c: 50000, t: 2 } }, GK = `gar_${u.id}`, gar = (await getk(GK)) || { own: ["s0"], sel: "s0" };
      if (path === "uy_garage") {
        const id = String(body.id || "");
        if (body.act === "buy") { const it = GAR[id]; if (!it) return json({ msg: "Topilmadi" }); if (gar.own.includes(id)) return json({ msg: "Bu mashina sizda bor" });
          if (!(await spend(it.c))) return json({ msg: "Tanga yetmaydi 🙂 Taksi va yetkazishda ishlang" }); gar.own.push(id); gar.sel = id; await putk(GK, gar);
          const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return json({ ok: true, gar, me: publicState(f) }); }
        if (body.act === "fix") { // 🔧 urilgan mashinani ta'mirlash — faqat o'yin tangasi (1% = 50 tanga)
          const d = Math.max(0, Math.min(100, Math.round(Number(body.dmg) || 0))); if (d < 1) return json({ msg: "Mashina butun 🙂" }); const cost = d * 50;
          if (!(await spend(cost))) return json({ msg: `Ta'mirlashga ${cost} tanga kerak 🙂 Taksi va yetkazishda ishlang` });
          const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return json({ ok: true, cost, me: publicState(f) }); }
        if (body.act === "sel") { if (!gar.own.includes(id)) return json({ msg: "Avval sotib oling" }); gar.sel = id; await putk(GK, gar); }
        if (body.act === "tune") { // 🔧 tuning: rang, dvigatel, turbo — faqat o'yin tangalariga
          if (!gar.own.includes(id)) return json({ msg: "Avval sotib oling" }); const k = String(body.k || ""), v = Math.floor(Number(body.v)); gar.tune = gar.tune || {}; const t = gar.tune[id] || { col: -1, eng: 0, tur: 0 };
          const LV = { eng: [5000, 12000, 25000], tur: [4000, 10000, 20000] }; let cost;
          if (k === "col") { if (!(v >= -1 && v < 10) || v === t.col) return json({ msg: "Bu rang tanlangan" }); cost = v === -1 ? 0 : 2000; }
          else if (k === "fin") { if (!(v === 0 || v === 1) || v === (t.fin || 0)) return json({ msg: "Bu sirt tanlangan" }); cost = v === 1 ? 1000 : 0; }
          else if (LV[k]) { if (v !== t[k] + 1 || v > 3) return json({ msg: "Eng yuqori daraja" }); cost = LV[k][v - 1]; }
          else return json({ msg: "Topilmadi" });
          if (cost && !(await spend(cost))) return json({ msg: "Tanga yetmaydi 🙂 Taksi va yetkazishda ishlang" });
          t[k] = v; gar.tune[id] = t; await putk(GK, gar); const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return json({ ok: true, gar, me: publicState(f) }); }
        return json({ ok: true, gar });
      }
      const K = `job_${u.id}`, day = new Date(Date.now() + 18e6).toISOString().slice(0, 10), DK = `jobd_${u.id}_${day}`;
      const cnt = (await getk(DK)) || 0, TAR = { eco: [1, 0], kom: [1.3, 1], prem: [1.7, 2], food: [1.2, 0] };
      if (body.act === "start") { if (cnt >= 15) return json({ msg: "Bugungi 15 ta buyurtma bajarildi 🙂 Ertaga davom etamiz" });
        const tr = TAR[body.tar] ? String(body.tar) : "eco"; if ((GAR[gar.sel] || GAR.s0).t < TAR[tr][1]) return json({ msg: "Bu tarif uchun boshqa mashina kerak — 🚗 Garajga qarang" });
        const dist = Math.max(100, Math.min(1500, Math.round(Number(body.dist) || 0))); await putk(K, { t: Date.now(), dist, m: TAR[tr][0], tr }); return json({ ok: true, left: 15 - cnt }); }
      if (body.act === "done") { const j = await getk(K); if (!j) return json({ msg: "Faol buyurtma yo'q" });
        const el = (Date.now() - j.t) / 1000; await db.prepare(`DELETE FROM kv WHERE k=?`).bind(K).run();
        if (el < Math.max(15, j.dist / 22)) return json({ msg: "Juda tez — buyurtma hisoblanmadi" }); if (el > 1500) return json({ msg: "Buyurtma muddati o'tdi" });
        if (cnt >= 15) return json({ msg: "Bugungi limit tugadi" });
        const lf = (await getk(`life_${u.id}`)) || {}, kb = (lf.kasb === "haydovchi" && j.tr !== "food") || (lf.kasb === "kuryer" && j.tr === "food") ? 1.25 : 1; const r = Math.round(Math.min(4000, 400 + Math.round(j.dist * 3)) * (j.m || 1) * kb); await save(db, u); await db.prepare(`UPDATE users SET bal = bal + ? WHERE id=?`).bind(r, u.id).run(); await putk(DK, cnt + 1);
        const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f); return json({ ok: true, reward: r, left: 14 - cnt, me: publicState(f) }); }
      if (body.act === "cancel") { await db.prepare(`DELETE FROM kv WHERE k=?`).bind(K).run(); return json({ ok: true }); }
      return json({ msg: "?" });
    }
    const h = await mine(); if (!h) return json({ msg: "Avval uyingizni tanlang" });
    if (path === "uy_build") {
      const st = UY.stages[h.stage]; if (!st) return json({ msg: "Uyingiz to'liq qurilgan 🎉" });
      if (!(await spend(st.c))) return json({ msg: "Tanga yetmaydi 🙂" });
      const r = await db.prepare(`UPDATE homes SET stage = stage + 1 WHERE uid=? AND stage=?`).bind(u.id, h.stage).run();
      if (!r.meta?.changes) { await db.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(st.c, st.c, u.id).run(); return json({ msg: "Qayta urinib ko'ring" }); }
      return done({ ok: true, built: st.n });
    }
    if (path === "uy_decor") {
      const k = String(body.k || ""), it = UY.decor[k]; if (!it) return json({ msg: "Topilmadi" });
      const dc = JSON.parse(h.decor || "{}"); if ((dc[k] || 0) >= it.max) return json({ msg: `${it.n}: ko'pi bilan ${it.max} ta` });
      if (h.stage < it.need) return json({ msg: `Avval «${UY.stages[it.need - 1].n}» bosqichini quring` });
      if (!(await spend(it.c))) return json({ msg: "Tanga yetmaydi 🙂" });
      dc[k] = (dc[k] || 0) + 1;
      await db.prepare(`UPDATE homes SET decor=? WHERE uid=?`).bind(JSON.stringify(dc), u.id).run();
      return done({ ok: true });
    }
    if (path === "uy_color") {
      if (h.stage < 5) return json({ msg: "Avval «Suvoq va bo'yoq» bosqichini quring" });
      const wall = UY.walls.includes(body.wall) ? body.wall : h.wall, roof = UY.roofs.includes(body.roof) ? body.roof : h.roof;
      await db.prepare(`UPDATE homes SET wall=?, roof=? WHERE uid=?`).bind(wall, roof, u.id).run();
      return done({ ok: true });
    }
    return json({ msg: "?" });
  }
  if (path === "gx_info" || path === "gx_req") {
    const C = await gxCfg(db), wk = gxWeek();
    const usedW = Number((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind("gxw_" + wk).first())?.v || 0);
    const mine = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind("gxu_" + u.id + "_" + wk).first())?.v;
    const pend = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind("gxp_" + u.id).first())?.v;
    const ageD = Math.floor((now - (u.created || now)) / 86400e3);
    const checks = [
      { t: `Akkaunt ${C.age} kundan eski`, ok: ageD >= C.age, v: `${ageD} kun` },
      { t: `Kamida ${C.refs} ta do'st taklif qilingan`, ok: (u.invited || 0) >= C.refs, v: `${u.invited || 0} ta` },
      { t: `Balansda ${C.price.toLocaleString("ru-RU")} tanga`, ok: u.bal >= C.price, v: u.bal.toLocaleString("ru-RU") },
      { t: "Bu hafta hali almashtirmagansiz", ok: !mine },
      { t: "Haftalik fondda sovg'a bor", ok: usedW < C.weekly, v: `${Math.max(0, C.weekly - usedW)}/${C.weekly}` },
    ];
    if (path === "gx_info") return json({ on: C.on, price: C.price, weekly: C.weekly, left: Math.max(0, C.weekly - usedW), checks, pending: pend ? JSON.parse(pend) : null, gifts: C.on ? await gxGifts(env, C.stars) : [], me: publicState(u) });
    if (!C.on) return json({ msg: "Almashtirish hozircha yopiq" });
    if (pend) return json({ msg: "Oldingi so'rovingiz hali ko'rib chiqilmoqda ⏳" });
    const bad = checks.find((c) => !c.ok); if (bad) return json({ msg: "Shart bajarilmagan: " + bad.t });
    const gift = (await gxGifts(env, C.stars)).find((x) => x.id === String(body.gift || ""));
    if (!gift) return json({ msg: "Sovg'ani tanlang" });
    await save(db, u);
    const r = await db.prepare(`UPDATE users SET bal = bal - ?, spent = COALESCE(spent, 0) + ? WHERE id=? AND bal >= ?`).bind(C.price, C.price, u.id, C.price).run();
    if (!r.meta?.changes) return json({ msg: "Tanga yetmaydi 🙂" });
    const slot = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)`).bind("gxu_" + u.id + "_" + wk, "1").run();
    if (!slot.meta?.changes) { await db.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(C.price, C.price, u.id).run(); return json({ msg: "Bu hafta allaqachon almashtirgansiz" }); }
    await db.prepare(`INSERT INTO kv (k, v) VALUES (?, '1') ON CONFLICT(k) DO UPDATE SET v = CAST(v AS INTEGER) + 1`).bind("gxw_" + wk).run();
    const id = now.toString(36) + u.id.toString(36);
    const q = { id, uid: u.id, name: u.name || "", gift: gift.id, emoji: gift.emoji, stars: gift.stars, price: C.price, wk, t: now };
    await db.prepare(`INSERT INTO kv (k, v) VALUES (?, ?)`).bind("gx_" + id, JSON.stringify(q)).run();
    await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind("gxp_" + u.id, JSON.stringify(q)).run();
    const admin = await getAdmin(env);
    if (admin) await tgApi(env, "sendMessage", { chat_id: admin, parse_mode: "HTML", text: `🎁 <b>Almashtirish so'rovi</b>\n\n👤 <a href="tg://user?id=${u.id}">${escHtml(u.name || "—")}</a> (id:${u.id})\n🪙 ${C.price.toLocaleString("ru-RU")} tanga → ${gift.emoji} (${gift.stars} ⭐)\n📅 Akkaunt: ${ageD} kun · 👥 Do'stlar: ${u.invited || 0}\n\n✅ bosilsa sovg'a botingiz Stars balansidan yuboriladi.`, reply_markup: { inline_keyboard: [[{ text: "✅ Yuborish", callback_data: "gx_ok:" + id }, { text: "❌ Rad etish", callback_data: "gx_no:" + id }]] } });
    const f = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first(); tick(f);
    return json({ ok: true, pending: q, me: publicState(f) });
  }
  if (path === "homiylar") {
    const list = await db.prepare(`SELECT id, name, photo, COALESCE(homiy, 0) AS stars, COALESCE(homiy_som, 0) AS som FROM users WHERE COALESCE(homiy, 0) + COALESCE(homiy_som, 0) > 0 ORDER BY COALESCE(homiy, 0) * 170 + COALESCE(homiy_som, 0) DESC LIMIT 50`).all();
    const pend = (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind("donp_" + u.id).first())?.v;
    return json({ list: list.results, card: { num: CP_DEFAULT.num, name: CP_DEFAULT.name }, min: DON.min, max: DON.max, pending: pend ? JSON.parse(pend) : null, me: publicState(u) });
  }
  if (path === "don_card") { // foydalanuvchi kartaga o'tkazdim deydi → admin tasdiqlaydi; evaziga faqat ❤️ Homiy belgisi
    const amount = Math.floor(Number(body.amount) || 0);
    if (amount < DON.min || amount > DON.max) return json({ msg: `Summa ${DON.min.toLocaleString("ru-RU")} – ${DON.max.toLocaleString("ru-RU")} so'm bo'lsin` });
    if ((await db.prepare(`SELECT v FROM kv WHERE k=?`).bind("donp_" + u.id).first())?.v) return json({ msg: "Oldingi o'tkazmangiz hali tekshirilmoqda ⏳" });
    const id = Date.now().toString(36) + u.id.toString(36);
    const d = { id, uid: u.id, name: u.name || "", amount, t: now };
    await db.prepare(`INSERT INTO kv (k, v) VALUES (?, ?)`).bind("don_" + id, JSON.stringify(d)).run();
    await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind("donp_" + u.id, JSON.stringify(d)).run();
    const admin = await getAdmin(env);
    if (admin) await tgApi(env, "sendMessage", { chat_id: admin, parse_mode: "HTML", text: `❤️ <b>Donat (karta)</b>\n\n👤 <a href="tg://user?id=${u.id}">${escHtml(u.name || "—")}</a> (id:${u.id})\n💰 Summa: <b>${amount.toLocaleString("ru-RU")} so'm</b>\n\nBank ilovangizda shu summa tushganini tekshiring. Evaziga faqat ❤️ Homiy belgisi beriladi, tanga berilmaydi.`, reply_markup: { inline_keyboard: [[{ text: "✅ Tushdi", callback_data: "dn_ok:" + id }, { text: "❌ Tushmadi", callback_data: "dn_no:" + id }]] } });
    return json({ ok: true, pending: d });
  }
  if (path === "friends") {
    const list = await db.prepare(`SELECT id, name, photo, bal FROM users WHERE ref_by=? ORDER BY created DESC LIMIT 100`).bind(u.id).all();
    return json({ friends: list.results, invited: u.invited, bonus: INVITER_BONUS });
  }

  return json({ error: "Topilmadi" }, 404);
}

// ===================== Telegram bot: chatdagi xabarlar (video yuklash) =====================
const VIDEO_SITES = [
  [/(^|\.)instagram\.com$/, "Instagram"], [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"], [/(^|\.)(facebook\.com|fb\.watch)$/, "Facebook"],
  [/(^|\.)(x\.com|twitter\.com)$/, "X (Twitter)"], [/(^|\.)pinterest\.[a-z.]+$|(^|\.)pin\.it$/, "Pinterest"],
  [/(^|\.)snapchat\.com$/, "Snapchat"], [/(^|\.)vk\.com$|(^|\.)vkvideo\.ru$/, "VK"],
  [/(^|\.)reddit\.com$/, "Reddit"], [/(^|\.)likee\.video$/, "Likee"], [/(^|\.)threads\.(net|com)$/, "Threads"],
];
function findVideoLink(text) {
  const m = (text || "").match(/https?:\/\/[^\s<>"]+/i);
  if (!m) return null;
  let u;
  try { u = new URL(m[0]); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^www\.|^m\./, "");
  const site = VIDEO_SITES.find(([re]) => re.test(host));
  return { url: u.toString(), site: site ? site[1] : null };
}
const tgApi = (...a) => tg(...a); // onRequest ichida "tg" nomi initData uchun band
// 👥 bot profilidagi qisqa tavsifda jami o'yinchilar soni (Telegram'ning oylik sonidan farqli, darhol yangilanadi; ko'pi bilan daqiqasiga 1 marta)
async function liveCount(env) {
  try { const db = env.DB; await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    const last = Number((await db.prepare(`SELECT v FROM kv WHERE k='cnt_last'`).first())?.v || 0); if (Date.now() - last < 60000) return;
    await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('cnt_last', ?)`).bind(String(Date.now())).run();
    const n = (await db.prepare(`SELECT COUNT(*) AS n FROM users`).first())?.n || 0;
    const cur = await tg(env, "getMyShortDescription", {}).catch(() => null); const old = (cur && cur.result && cur.result.short_description) || "";
    const tail = `👥 ${Number(n).toLocaleString("ru-RU")} o'yinchi`, base = old.replace(/\s*·?\s*👥 [\d\s\u00a0]+ o'yinchi\s*$/u, "").trim();
    const txt = (base ? base.slice(0, 118 - tail.length) + " · " : "") + tail; if (txt !== old) await tg(env, "setMyShortDescription", { short_description: txt });
  } catch (_) {}
}

async function tg(env, method, payload) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
    });
    return await r.json();
  } catch { return { ok: false }; }
}

// Video manzilini topish (RapidAPI "Social Download All In One"). Kalit Cloudflare'da: RAPIDAPI_KEY
async function fetchMedia(env, url, diag = {}) {
  if (!env.RAPIDAPI_KEY) return null;
  const host = env.RAPIDAPI_HOST || "social-download-all-in-one.p.rapidapi.com";
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
    const r = await fetch(`https://${host}/v1/social/autolink`, {
      method: "POST", signal: ctl.signal,
      headers: { "content-type": "application/json", "x-rapidapi-key": env.RAPIDAPI_KEY, "x-rapidapi-host": host },
      body: JSON.stringify({ url }),
    });
    clearTimeout(t);
    const raw = await r.text();
    diag.info = `HTTP ${r.status}: ${raw.slice(0, 300)}`;
    let d; try { d = JSON.parse(raw); } catch { return null; }
    if (d?.data && !d.medias) d = d.data;
    const list = Array.isArray(d?.medias) ? d.medias : Array.isArray(d?.links) ? d.links : [];
    const isVid = (m) => /video|mp4/i.test(`${m.type || ""} ${m.extension || ""} ${m.quality || ""}`);
    const withAudio = list.filter((m) => isVid(m) && !/no.?audio|video.?only/i.test(`${m.quality || ""} ${m.type || ""}`));
    const pick = withAudio[0] || list.find(isVid) || list[0];
    const mediaUrl = pick?.url || pick?.link || d?.url;
    const aud = list.find((m) => /audio|mp3|m4a/i.test(`${m.type || ""} ${m.extension || ""} ${m.quality || ""}`) && !/video/i.test(m.type || ""));
    return mediaUrl ? { url: mediaUrl, audio: aud?.url || aud?.link || null, title: (d?.title || "").slice(0, 200) } : null;
  } catch (e) { diag.info = "fetch xato: " + (e?.message || e); return null; }
}
// ---- Kanal obunasi ----
async function isSubscribed(env, uid) {
  if (!env.CHANNEL || !/^@/.test(env.CHANNEL)) return true;
  const r = await tg(env, "getChatMember", { chat_id: env.CHANNEL, user_id: uid });
  if (!r?.ok) return true; // bot kanalda admin bo'lmasa — foydalanuvchini to'smaymiz
  const st = r.result.status;
  return ["creator", "administrator", "member"].includes(st) || (st === "restricted" && r.result.is_member);
}
async function askSubscribe(env, chat) {
  await tg(env, "sendMessage", {
    chat_id: chat, parse_mode: "HTML",
    text: "📢 Botdan foydalanish uchun avval kanalimizga obuna bo'ling.\n\nObuna bo'lgach <b>✅ Obuna bo'ldim</b> tugmasini bosing.",
    reply_markup: { inline_keyboard: [[{ text: "📢 Kanalga obuna bo'lish", url: `https://t.me/${env.CHANNEL.slice(1)}` }], [{ text: "✅ Obuna bo'ldim", callback_data: "chk" }]] },
  });
}

// ---- Yuklangan videolar (musiqa tugmalari uchun) ----
let mediaReady = false;
async function mediaTable(env) {
  if (mediaReady || !env.DB) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS media (id INTEGER PRIMARY KEY AUTOINCREMENT, src TEXT, video TEXT, audio TEXT, title TEXT, song TEXT, created INTEGER)").run();
  mediaReady = true;
}
async function saveMedia(env, src, media) {
  if (!env.DB) return null;
  await mediaTable(env);
  const r = await env.DB.prepare("INSERT INTO media (src, video, audio, title, created) VALUES (?,?,?,?,?)")
    .bind(src, media.url, media.audio || null, media.title || "", Date.now()).run();
  return r.meta?.last_row_id || null;
}
async function getMedia(env, id) {
  if (!env.DB) return null;
  await mediaTable(env);
  return await env.DB.prepare("SELECT * FROM media WHERE id=?").bind(id).first();
}

// ---- ⚔️ Duel: ikki o'yinchi tanga tikib, 10 soniya bosadi ----
const DUEL_STAKES = [1000, 5000, 10000, 50000, 1000000], DUEL_SEC = 10, DUEL_MAX_RATE = 20, DUEL_TTL = 3600e3, DUEL_DAY_LIMIT = 30;
let duelReady = false;
async function duelTable(db) {
  if (duelReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS duels (id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, b INTEGER, stake INTEGER, a_score INTEGER, b_score INTEGER, a_t0 INTEGER, b_t0 INTEGER, status TEXT, created INTEGER)`).run();
  try { await db.prepare(`ALTER TABLE duels ADD COLUMN t INTEGER`).run(); } catch {} // t — chaqirilgan o'yinchi (bo'lsa)
  duelReady = true;
}
// tikish yo'qotilsa daraja tushmasin: tikilgan tanga "spent"ga yoziladi, qaytsa — ayiriladi
async function duelPay(db, uid, amount, unspend) {
  // MAX(0, …) yo'q: promo/admin tangalari spent'ni manfiy qiladi, uni nolga tushirsak reyting soxta ko'tariladi
  await db.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(amount, unspend, uid).run();
}
// 1 soat ichida tugamagan duellar: qabul qilinmagan — qaytariladi; bittasi o'ynagan — o'sha yutadi; hech kim — qaytariladi
async function duelExpire(db, env, origin) {
  const old = (await db.prepare(`SELECT * FROM duels WHERE status IN ('open','ready') AND created < ?`).bind(Date.now() - DUEL_TTL).all()).results || [];
  for (const d of old) {
    if (d.status === "open") {
      const r = await db.prepare(`UPDATE duels SET status='expired' WHERE id=? AND status='open'`).bind(d.id).run();
      if (r.meta?.changes) await duelPay(db, d.a, d.stake, d.stake);
      continue;
    }
    const a = d.a_score, b = d.b_score;
    const fin = await db.prepare(`UPDATE duels SET status='done', a_score=?, b_score=? WHERE id=? AND status='ready'`).bind(a ?? 0, b ?? 0, d.id).run();
    if (!fin.meta?.changes) continue;
    if (a == null && b == null) { await duelPay(db, d.a, d.stake, d.stake); await duelPay(db, d.b, d.stake, d.stake); }
    else { const w = (a ?? -1) > (b ?? -1) ? d.a : d.b; await duelPay(db, w, d.stake * 2, d.stake); }
    if (origin && (a != null || b != null)) { try { await duelNotify(env, origin, { ...d, a_score: a ?? 0, b_score: b ?? 0 }, db); } catch {} }
  }
}
async function duelView(db, d, me) {
  const nm = async (id) => (id ? (await db.prepare(`SELECT name, photo FROM users WHERE id=?`).bind(id).first()) || {} : {});
  const A = await nm(d.a), B = await nm(d.b), T = d.t && !d.b ? await nm(d.t) : null;
  const mine = me === d.a ? "a" : me === d.b ? "b" : null;
  const done = d.status === "done";
  return { id: d.id, stake: d.stake, status: d.status, role: mine,
    a: { name: A.name || "—", photo: A.photo || null, played: d.a_score != null, score: done || mine === "a" ? d.a_score : null },
    b: d.b ? { name: B.name || "—", photo: B.photo || null, played: d.b_score != null, score: done || mine === "b" ? d.b_score : null } : null,
    winner: done ? (d.a_score > d.b_score ? "a" : d.b_score > d.a_score ? "b" : "tie") : null, created: d.created,
    to: T ? { name: T.name || "—", photo: T.photo || null } : null, incoming: !!d.t && d.t === me && d.status === "open" };
}
async function duelInvite(env, chat, duelRow, origin) {
  if (!duelRow) { await tg(env, "sendMessage", { chat_id: chat, text: "Bu duel topilmadi 🤷" }); return; }
  const A = (await env.DB.prepare(`SELECT name FROM users WHERE id=?`).bind(duelRow.a).first())?.name || "Do'stingiz";
  const own = duelRow.a === chat, off = duelRow.status !== "open";
  await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML",
    text: own ? `⚔️ Bu sizning duelingiz. Havolani do'stingizga yuboring!` : off ? `⚔️ Bu duel endi faol emas. O'zingiz yangi duel oching!` :
      `⚔️ <b>${escHtml(A)}</b> sizni duelga chaqirdi!\n\n💰 Tikish: <b>${duelRow.stake.toLocaleString("ru-RU")}</b> tanga\n⏱ 10 soniya — kim ko'p bossa, ikkala tikishni oladi!\n⌛ Duel 1 soat ichida o'ynalishi kerak.`,
    reply_markup: { inline_keyboard: [[{ text: own || off ? "🎮 O'yinni ochish" : "⚔️ Duelni qabul qilish", web_app: { url: origin + "/?duel=" + duelRow.id } }]] } });
}
async function arInvite(env, chat, ar, origin) {
  if (!ar) { await tg(env, "sendMessage", { chat_id: chat, text: "Bu xona topilmadi 🤷" }); return; }
  const A = (await env.DB.prepare(`SELECT name FROM users WHERE id=?`).bind(ar.a).first())?.name || "Do'stingiz";
  const n = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM arena_p WHERE arena=?`).bind(ar.id).first())?.n || 0;
  const open = ar.status === "open";
  await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML",
    text: open ? `🏟 <b>${escHtml(A)}</b> sizni <b>Omon qolish</b> jangiga chaqirdi!\n\n👥 ${n} / ${ar.size} o'yinchi\n💰 Tikish: <b>${ar.stake.toLocaleString("ru-RU")}</b> · Jami yutuq: <b>${(ar.stake * ar.size).toLocaleString("ru-RU")}</b> tanga\n☠️ Bitta g'olib hammasini oladi!` : `🏟 Bu xona endi ochiq emas. O'zingiz yangi jang oching!`,
    reply_markup: { inline_keyboard: [[{ text: open ? "⚔️ Jangga qo'shilish" : "🎮 O'yinni ochish", web_app: { url: origin + "/?arena=" + ar.id } }]] } });
}
async function duelNotify(env, origin, d, db) {
  if (!env.BOT_TOKEN) return;
  const A = (await db.prepare(`SELECT name FROM users WHERE id=?`).bind(d.a).first())?.name || "O'yinchi";
  const B = (await db.prepare(`SELECT name FROM users WHERE id=?`).bind(d.b).first())?.name || "O'yinchi";
  const st = d.stake.toLocaleString("ru-RU");
  const res = (me, foe, my, his) => my > his ? `🏆 <b>G'alaba!</b> Siz ${escHtml(foe)}ni ${my} : ${his} hisobida yutdingiz va <b>+${(d.stake * 2).toLocaleString("ru-RU")}</b> tanga oldingiz!`
    : my < his ? `😔 Duelda ${escHtml(foe)} ${his} : ${my} hisobida yutdi. Tikilgan ${st} tanga unga o'tdi. Qasos olasizmi? ⚔️`
    : `🤝 Durang! ${my} : ${his}. Tikilgan ${st} tanga qaytarildi.`;
  const kb = { inline_keyboard: [[{ text: "⚔️ Yangi duel", web_app: { url: origin + "/?duel=new" } }]] };
  await tg(env, "sendMessage", { chat_id: d.a, parse_mode: "HTML", text: res(d.a, B, d.a_score, d.b_score), reply_markup: kb });
  await tg(env, "sendMessage", { chat_id: d.b, parse_mode: "HTML", text: res(d.b, A, d.b_score, d.a_score), reply_markup: kb });
}

// ---- 💳 Karta orqali tilla (qo'lda tasdiqlash: odam "To'ladim" bosadi → admin ✅/❌) ----
const CPACKS = { c15: { som: 15000, tilla: 15 }, c30: { som: 30000, tilla: 31 }, c60: { som: 60000, tilla: 66 }, c120: { som: 120000, tilla: 138 }, c250: { som: 250000, tilla: 300 } };
const CP_TTL = 40 * 60e3;
let cpReady = false;
async function cpTables(db) {
  if (cpReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS corders (id INTEGER PRIMARY KEY AUTOINCREMENT, user INTEGER, pack TEXT, tilla INTEGER, amount INTEGER, status TEXT, t INTEGER)`).run();
  cpReady = true;
}
const CP_DEFAULT = { num: "9860 1601 1926 2006", name: "Xayrullo Ahmadjonov" };
async function cpCard(db) { return null; try { const v = (await db.prepare(`SELECT v FROM kv WHERE k='pay_card'`).first())?.v; return v === "off" ? null : v ? JSON.parse(v) : CP_DEFAULT; } catch { return CP_DEFAULT; } }
const cpView = (o) => o && { id: o.id, tilla: o.tilla, amount: o.amount, status: o.status, ends: o.t + CP_TTL };

// ---- 🔨 Auksion: tilla tikib haqiqiy Telegram sovg'asi yutish. Yutqazganga tilla to'liq qaytadi ----
let aucReady = false;
async function aucTables(db) {
  if (aucReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS lots (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, emoji TEXT, gift TEXT, winners INTEGER, minbid INTEGER, ends INTEGER, status TEXT, created INTEGER)`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS bids (lot INTEGER, user INTEGER, amount INTEGER, t INTEGER, win INTEGER, PRIMARY KEY (lot, user))`).run();
  for (const c of ["img TEXT", "rep INTEGER"]) { try { await db.prepare(`ALTER TABLE lots ADD COLUMN ${c}`).run(); } catch {} }
  aucReady = true;
}
async function aucView(db, l, me) {
  const top = (await db.prepare(`SELECT b.user, b.amount, u.name FROM bids b LEFT JOIN users u ON u.id=b.user WHERE b.lot=? ORDER BY b.amount DESC, b.t ASC LIMIT ?`).bind(l.id, Math.max(l.winners, 10)).all()).results || [];
  const cnt = (await db.prepare(`SELECT COUNT(*) AS n FROM bids WHERE lot=?`).bind(l.id).first())?.n || 0;
  const mine = me ? await db.prepare(`SELECT amount, win FROM bids WHERE lot=? AND user=?`).bind(l.id, me).first() : null;
  let rank = null;
  if (mine) rank = ((await db.prepare(`SELECT COUNT(*) AS n FROM bids WHERE lot=? AND (amount > ? OR (amount = ? AND t < (SELECT t FROM bids WHERE lot=? AND user=?)))`).bind(l.id, mine.amount, mine.amount, l.id, me).first())?.n || 0) + 1;
  const full = top.length >= l.winners;
  const need = full ? top[l.winners - 1].amount + 1 : l.minbid; // g'oliblar qatoriga kirish uchun kerakli minimal tikish
  return { id: l.id, title: l.title, emoji: l.emoji, winners: l.winners, minbid: l.minbid, ends: l.ends, status: l.status, bidders: cnt, need,
    img: !!(l.img || /^auto:/.test(l.gift || "")), auto: /^auto:/.test(l.gift || ""), top: top.slice(0, l.winners).map((x) => ({ name: x.name || "—", amount: x.amount, me: x.user === me })), mine: mine ? { amount: mine.amount, rank, win: mine.win } : null };
}
// "auto:15:🧸" → Telegram'dagi oddiy sovg'aning ID'si (narx va emoji bo'yicha)
async function aucGift(env, spec) {
  const m = /^auto:(\d+):(.+)$/.exec(spec || "");
  if (!m) return null;
  const g = await tg(env, "getAvailableGifts", {});
  const list = g?.result?.gifts || [];
  return list.find((x) => x.star_count === Number(m[1]) && (x.sticker?.emoji || "").replace(/\uFE0F/g, "") === m[2].replace(/\uFE0F/g, "")) || list.find((x) => x.star_count === Number(m[1])) || null;
}
async function aucGiftId(env, spec) { if (!spec) return null; if (!/^auto:/.test(spec)) return spec; return (await aucGift(env, spec))?.id || null; }
// Lot rasmi: admin yuborgan rasm yoki Telegram sovg'asining rasmi
async function lotImg(env, id) {
  const db = env.DB; await aucTables(db);
  const l = await db.prepare(`SELECT img, gift FROM lots WHERE id=?`).bind(id).first();
  if (!l) return new Response("", { status: 404 });
  const ck = "lotimg_" + (l.img || l.gift);
  let fid = l.img || (await db.prepare(`SELECT v FROM kv WHERE k=?`).bind(ck).first())?.v;
  if (!fid && /^auto:/.test(l.gift || "")) {
    const g = await aucGift(env, l.gift);
    fid = g?.sticker?.thumbnail?.file_id || null;
    if (fid) await db.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(ck, fid).run();
  }
  if (!fid) return new Response("", { status: 404 });
  const f = await tg(env, "getFile", { file_id: fid });
  if (!f?.ok) return new Response("", { status: 404 });
  const r = await fetch(`https://api.telegram.org/file/bot${env.BOT_TOKEN}/${f.result.file_path}`);
  if (!r.ok) return new Response("", { status: 404 });
  return new Response(r.body, { headers: { "content-type": /\.webp$/.test(f.result.file_path) ? "image/webp" : "image/jpeg", "cache-control": "public, max-age=86400" } });
}
const LOT_PRESET = [
  ["🧸", "Ayiqcha", 15, 26, 10], ["💝", "Yurak", 15, 20, 10], ["🎁", "Sovg'a qutisi", 25, 32, 10], ["🌹", "Atirgul", 25, 32, 10],
  ["🎂", "Tort", 50, 56, 5], ["💐", "Guldasta", 50, 56, 5], ["🚀", "Raketa", 50, 64, 5], ["🍾", "Shampan", 50, 64, 5],
  ["🏆", "Kubok", 100, 111, 3], ["💍", "Uzuk", 100, 111, 3], ["💎", "Olmos", 100, 132, 3],
];
async function aucFinish(env, origin) {
  const db = env.DB, now = Date.now();
  const due = (await db.prepare(`SELECT * FROM lots WHERE status='open' AND ends <= ? LIMIT 3`).bind(now).all()).results || [];
  for (const l of due) {
    const r = await db.prepare(`UPDATE lots SET status='done' WHERE id=? AND status='open'`).bind(l.id).run();
    if (!r.meta?.changes) continue;
    await db.prepare(`UPDATE bids SET win=1 WHERE lot=? AND user IN (SELECT user FROM bids WHERE lot=? ORDER BY amount DESC, t ASC LIMIT ?)`).bind(l.id, l.id, l.winners).run();
    // Yutqazganlarga tanga to'liq qaytadi
    await db.prepare(`UPDATE users SET tilla = tilla + (SELECT amount FROM bids WHERE lot=? AND user=users.id) WHERE id IN (SELECT user FROM bids WHERE lot=? AND win IS NULL)`).bind(l.id, l.id).run();
    const ws = (await db.prepare(`SELECT b.user, b.amount, u.name, u.username FROM bids b LEFT JOIN users u ON u.id=b.user WHERE b.lot=? AND b.win=1 ORDER BY b.amount DESC`).bind(l.id).all()).results || [];
    const sent = [];
    const giftId = await aucGiftId(env, l.gift);
    if (l.rep) await db.prepare(`INSERT INTO lots (title, emoji, gift, winners, minbid, ends, status, created, img, rep) VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(l.title, l.emoji, l.gift, l.winners, l.minbid, Date.now() + l.rep * 86400e3, "open", Date.now(), l.img || null, l.rep).run();
    for (const w of ws) {
      let ok = false;
      if (giftId) { const g = await tg(env, "sendGift", { user_id: w.user, gift_id: giftId, text: `🔨 Xayrullo Coin auksioni g'olibi! ${l.title}` }); ok = !!g?.ok; }
      sent.push(ok);
      try { await tg(env, "sendMessage", { chat_id: w.user, parse_mode: "HTML", text: `🎉 <b>Tabriklaymiz!</b> Siz auksionda <b>${escHtml(l.emoji + " " + l.title)}</b> yutdingiz! 🏆\n\n` + (ok ? "🎁 Sovg'a sizga yuborildi — chatni tekshiring." : "🎁 Sovg'a tez orada sizga yuboriladi."), reply_markup: { inline_keyboard: [[{ text: "🎮 O'yinni ochish", web_app: { url: origin } }]] } }); } catch {}
    }
    const admin = await getAdmin(env);
    if (admin) await tg(env, "sendMessage", { chat_id: admin, parse_mode: "HTML", text: `🔨 <b>Auksion #${l.id} tugadi:</b> ${escHtml(l.emoji + " " + l.title)}\n\n` + (ws.length ? ws.map((w, i) => `${i + 1}. <a href="tg://user?id=${w.user}">${escHtml(w.name || "—")}</a>${w.username ? " @" + escHtml(w.username) : ""} — ${w.amount} 🟡 ${l.gift ? (sent[i] ? "✅ yuborildi" : "❌ yuborilmadi (bot hisobida Stars yetmagan bo'lishi mumkin)") : "— qo'lda yuboring"}`).join("\n") : "Hech kim tikmadi.") });
  }
}

// ---- 🌤 Ob-havo va 💵 Valyuta kursi (bepul ochiq manbalar: open-meteo.com, cbu.uz) ----
// Viloyatlar (markazi) va tumanlari. Tuman koordinatasi open-meteo geokodlash orqali topiladi, topilmasa — viloyat markazi.
const UZ = [
  ["Toshkent shahri", 41.311, 69.279, ["Bektemir", "Chilonzor", "Mirobod", "Mirzo Ulug'bek", "Olmazor", "Sergeli", "Shayxontohur", "Uchtepa", "Yakkasaroy", "Yangihayot", "Yashnobod", "Yunusobod"]],
  ["Toshkent viloyati", 41.040, 69.360, ["Nurafshon", "Angren", "Olmaliq", "Chirchiq", "Bekobod", "Bo'ka", "Bo'stonliq", "Chinoz", "Qibray", "Ohangaron", "Oqqo'rg'on", "Parkent", "Piskent", "Quyichirchiq", "O'rtachirchiq", "Yuqorichirchiq", "Yangiyo'l", "Zangiota"]],
  ["Andijon", 40.783, 72.344, ["Andijon", "Asaka", "Baliqchi", "Bo'ston", "Buloqboshi", "Izboskan", "Jalaquduq", "Xo'jaobod", "Qo'rg'ontepa", "Marhamat", "Oltinko'l", "Paxtaobod", "Shahrixon", "Ulug'nor", "Xonobod"]],
  ["Farg'ona", 40.389, 71.783, ["Farg'ona", "Qo'qon", "Marg'ilon", "Quvasoy", "Bag'dod", "Beshariq", "Buvayda", "Dang'ara", "Furqat", "Oltiariq", "Qo'shtepa", "Quva", "Rishton", "So'x", "Toshloq", "Uchko'prik", "O'zbekiston", "Yozyovon"]],
  ["Namangan", 40.998, 71.672, ["Namangan", "Chortoq", "Chust", "Kosonsoy", "Mingbuloq", "Norin", "Pop", "To'raqo'rg'on", "Uchqo'rg'on", "Uychi", "Yangiqo'rg'on", "Davlatobod"]],
  ["Samarqand", 39.654, 66.959, ["Samarqand", "Kattaqo'rg'on", "Bulung'ur", "Ishtixon", "Jomboy", "Narpay", "Nurobod", "Oqdaryo", "Paxtachi", "Payariq", "Pastdarg'om", "Qo'shrabot", "Toyloq", "Urgut"]],
  ["Buxoro", 39.768, 64.421, ["Buxoro", "Kogon", "G'ijduvon", "Jondor", "Olot", "Peshku", "Qorako'l", "Qorovulbozor", "Romitan", "Shofirkon", "Vobkent"]],
  ["Navoiy", 40.103, 65.374, ["Navoiy", "Zarafshon", "Karmana", "Konimex", "Navbahor", "Nurota", "Qiziltepa", "Tomdi", "Uchquduq", "Xatirchi"]],
  ["Qashqadaryo", 38.861, 65.789, ["Qarshi", "Shahrisabz", "Chiroqchi", "Dehqonobod", "G'uzor", "Kasbi", "Kitob", "Koson", "Ko'kdala", "Mirishkor", "Muborak", "Nishon", "Qamashi", "Yakkabog'"]],
  ["Surxondaryo", 37.224, 67.278, ["Termiz", "Angor", "Bandixon", "Boysun", "Denov", "Jarqo'rg'on", "Muzrabot", "Oltinsoy", "Qiziriq", "Qumqo'rg'on", "Sariosiyo", "Sherobod", "Sho'rchi", "Uzun"]],
  ["Jizzax", 40.116, 67.842, ["Jizzax", "Arnasoy", "Baxmal", "Do'stlik", "Forish", "G'allaorol", "Mirzacho'l", "Paxtakor", "Sharof Rashidov", "Yangiobod", "Zafarobod", "Zarbdor", "Zomin"]],
  ["Sirdaryo", 40.490, 68.780, ["Guliston", "Shirin", "Yangiyer", "Boyovut", "Mirzaobod", "Oqoltin", "Sardoba", "Sayxunobod", "Sirdaryo", "Xovos"]],
  ["Xorazm", 41.550, 60.631, ["Urganch", "Xiva", "Bog'ot", "Gurlan", "Hazorasp", "Xonqa", "Qo'shko'pir", "Shovot", "Tuproqqal'a", "Yangiariq", "Yangibozor"]],
  ["Qoraqalpog'iston", 42.460, 59.610, ["Nukus", "Amudaryo", "Beruniy", "Bo'zatov", "Chimboy", "Ellikqal'a", "Kegeyli", "Mo'ynoq", "Qanliko'l", "Qo'ng'irot", "Qorao'zak", "Shumanay", "Taxiatosh", "Taxtako'pir", "To'rtko'l", "Xo'jayli"]],
];
const WX_CODES = [[0, "☀️", "Ochiq osmon"], [1, "🌤", "Asosan ochiq"], [2, "⛅️", "Qisman bulutli"], [3, "☁️", "Bulutli"], [48, "🌫", "Tuman"], [55, "🌦", "Mayda yomg'ir"], [57, "🌧", "Muzli yomg'ir"], [65, "🌧", "Yomg'ir"], [67, "🌧", "Muzli yomg'ir"], [77, "❄️", "Qor"], [82, "🌧", "Jala"], [86, "🌨", "Qor yog'adi"], [99, "⛈", "Momaqaldiroq"]];
const wxCode = (c) => (WX_CODES.find(([m]) => c <= m) || WX_CODES[WX_CODES.length - 1]);
const sgn = (n) => (n > 0 ? "+" : "") + Math.round(n) + "°";
async function cacheGet(env, key, ttl, fn) {
  try {
    const r = await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind(key).first();
    if (r?.v) { const o = JSON.parse(r.v); if (Date.now() - o.t < ttl) return o.v; }
  } catch {}
  const v = await fn();
  try { await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(key, JSON.stringify({ t: Date.now(), v })).run(); } catch {}
  return v;
}
const kmApart = (a, b, c, d) => Math.hypot((a - c) * 111, (b - d) * 111 * Math.cos((a * Math.PI) / 180));
const latinize = (n) => n.replace(/[ʻʼ’']/g, "").replace(/x/g, "kh").replace(/X/g, "Kh").replace(/q/g, "k").replace(/Q/g, "K");
// Joy: { r, t } -> { name, lat, lon }
async function placeOf(env, r, t) {
  const R = UZ[r] || UZ[0];
  if (t == null || r === 0 || !R[3][t]) return { name: t != null && R[3][t] ? R[3][t] : R[0], full: R[0] + (t != null && R[3][t] ? ", " + R[3][t] : ""), lat: R[1], lon: R[2] };
  const tn = R[3][t];
  const g = await cacheGet(env, `geo_${r}_${t}`, 365 * 86400e3, async () => {
    for (const q of [tn, tn.replace(/[ʻʼ’']/g, ""), latinize(tn)]) {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=en&format=json&countryCode=UZ`);
        const j = await res.json();
        const hit = (j.results || []).find((x) => kmApart(x.latitude, x.longitude, R[1], R[2]) < 200);
        if (hit) return { lat: hit.latitude, lon: hit.longitude };
      } catch {}
    }
    return { lat: R[1], lon: R[2] };
  });
  return { name: tn, full: `${R[0]}, ${tn}`, lat: g.lat, lon: g.lon };
}
async function forecast(env, pl) {
  const key = `wx_${pl.lat.toFixed(2)}_${pl.lon.toFixed(2)}`;
  try {
    return await cacheGet(env, key, 60 * 60e3, async () => {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pl.lat}&longitude=${pl.lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTashkent&forecast_days=3&wind_speed_unit=ms`);
      if (!r.ok) throw 0; const d = await r.json(); if (!d.current) throw 0; return d;
    });
  } catch { return null; }
}
function wxText(pl, d) {
  const c = d.current, [, ic, tx] = wxCode(c.weather_code);
  const days = ["Bugun", "Ertaga", "Indinga"].map((n, k) => { const [, di, dt] = wxCode(d.daily.weather_code[k]); return `${di} <b>${n}:</b> ${sgn(d.daily.temperature_2m_min[k])}…${sgn(d.daily.temperature_2m_max[k])}, ${dt.toLowerCase()}${d.daily.precipitation_probability_max[k] >= 30 ? ` · ☔️ ${d.daily.precipitation_probability_max[k]}%` : ""}`; });
  return `${ic} <b>${escHtml(pl.full)}</b> — ob-havo\n\nHozir: <b>${sgn(c.temperature_2m)}</b>, ${tx.toLowerCase()}\nSezilishi: ${sgn(c.apparent_temperature)} · 💨 ${Math.round(c.wind_speed_10m)} m/s · 💧 ${c.relative_humidity_2m}%\n\n${days.join("\n")}`;
}
// Butun O'zbekiston: 14 hudud markazi bitta so'rovda
async function uzOverview(env) {
  let a;
  try {
    a = await cacheGet(env, "wx_uz", 60 * 60e3, async () => {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${UZ.map((x) => x[1]).join(",")}&longitude=${UZ.map((x) => x[2]).join(",")}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FTashkent&forecast_days=1`);
      if (!r.ok) throw 0; const j = await r.json(); const arr = Array.isArray(j) ? j : [j];
      if (arr.length !== UZ.length) throw 0; return arr.map((x) => [x.daily.weather_code[0], x.daily.temperature_2m_min[0], x.daily.temperature_2m_max[0]]);
    });
  } catch { a = null; }
  if (!a) return null;
  return `🇺🇿 <b>O'zbekiston bo'yicha ob-havo</b> (bugun)\n\n` + UZ.map((x, i) => `${wxCode(a[i][0])[1]} ${x[0]}: ${sgn(a[i][1])}…${sgn(a[i][2])}`).join("\n");
}
// Foydalanuvchi hududi (bot_users.reg, bot_users.tum)
let locCol = false;
async function locCols(db) { if (locCol) return; for (const c of ["reg", "tum", "nb"]) { try { await db.prepare(`ALTER TABLE bot_users ADD COLUMN ${c} INTEGER`).run(); } catch {} } locCol = true; }
async function getLoc(env, id) { try { await locCols(env.DB); const r = await env.DB.prepare(`SELECT reg, tum FROM bot_users WHERE id=?`).bind(id).first(); return r && r.reg != null ? { r: r.reg, t: r.tum } : null; } catch { return null; } }
const regKb = () => { const rows = []; for (let i = 0; i < UZ.length; i += 2) rows.push(UZ.slice(i, i + 2).map((x, k) => ({ text: x[0], callback_data: "rg:" + (i + k) }))); return { inline_keyboard: rows }; };
const tumKb = (r) => { const T = UZ[r][3], rows = []; for (let i = 0; i < T.length; i += 3) rows.push(T.slice(i, i + 3).map((x, k) => ({ text: x, callback_data: `tm:${r}:${i + k}` }))); rows.push([{ text: "⬅️ Viloyatlar", callback_data: "loc" }]); return { inline_keyboard: rows }; };
const wxKb = { inline_keyboard: [[{ text: "📍 Hududni o'zgartirish", callback_data: "loc" }, { text: "🇺🇿 O'zbekiston", callback_data: "wxuz" }]] };
async function weatherMsg(env, chat) {
  const loc = await getLoc(env, chat);
  if (!loc) {
    const o = await uzOverview(env);
    return { text: (o || "🌤 Ob-havo ma'lumotini hozir olib bo'lmadi.") + "\n\n📍 <b>Hududingizni tanlang</b> — viloyat va tumaningiz ob-havosini aniq ko'rsataman:", kb: regKb() };
  }
  const pl = await placeOf(env, loc.r, loc.t), d = await forecast(env, pl);
  return { text: d ? wxText(pl, d) : "🌤 Ob-havo ma'lumotini hozir olib bo'lmadi. Birozdan keyin qayta urinib ko'ring.", kb: wxKb };
}
async function kursMsg(env, short) {
  let a;
  try {
    a = await cacheGet(env, "cbu_rates", 60 * 60e3, async () => {
      const r = await fetch("https://cbu.uz/uz/arkhiv-kursov-valyut/json/");
      if (!r.ok) throw 0; const j = await r.json();
      return j.filter((x) => ["USD", "EUR", "RUB", "KZT", "CNY", "GBP", "TRY", "KRW", "AED"].includes(x.Ccy)).map((x) => ({ c: x.Ccy, r: Number(x.Rate), d: Number(x.Diff), n: Number(x.Nominal) || 1, dt: x.Date }));
    });
  } catch { a = null; }
  if (!a?.length) return short ? null : "💵 Valyuta kursini hozir olib bo'lmadi. Birozdan keyin qayta urinib ko'ring.";
  const fl = { USD: "🇺🇸", EUR: "🇪🇺", RUB: "🇷🇺", KZT: "🇰🇿", CNY: "🇨🇳", GBP: "🇬🇧", TRY: "🇹🇷", KRW: "🇰🇷", AED: "🇦🇪" };
  const order = short ? ["USD", "EUR", "RUB"] : ["USD", "EUR", "RUB", "KZT", "CNY", "GBP", "TRY", "KRW", "AED"];
  const rows = order.map((k) => a.find((x) => x.c === k)).filter(Boolean).map((x) => `${fl[x.c]} ${x.n > 1 ? x.n + " " : "1 "}${x.c} = <b>${x.r.toLocaleString("ru-RU", { maximumFractionDigits: 2 })}</b> so'm ${x.d > 0 ? "🔺" : x.d < 0 ? "🔻" : "▫️"}${x.d ? " " + Math.abs(x.d).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) : ""}`);
  if (short) return `💵 <b>Valyuta kursi</b> (Markaziy bank)\n${rows.join("\n")}`;
  return `💵 <b>Valyuta kursi</b> — Markaziy bank, ${a[0].dt}\n\n${rows.join("\n")}`;
}
// ---- ☀️ Har kuni ertalab barcha bot obunachilariga ob-havo + valyuta kursi ----
// Cloudflare Pages'da taymer yo'q, shuning uchun soat 08:00 dan keyin kelgan so'rovlar orqali kichik guruhlarda yuboriladi.
const BC_HOUR = 8;
let bcCol = false;
async function bcCols(db) { if (bcCol) return; await locCols(db); bcCol = true; }
async function bcText(env, loc) {
  let w = null;
  if (loc) { const pl = await placeOf(env, loc.r, loc.t), d = await forecast(env, pl); if (d) w = wxText(pl, d); }
  else { const o = await uzOverview(env); if (o) w = o + "\n\n📍 O'z viloyat va tumaningizni tanlang — ob-havoni aniq yuboraman 👇"; }
  const k = await kursMsg(env, true);
  if (!w && !k) return null;
  const d = new Date(Date.now() + 5 * 3600e3), M = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  return `☀️ <b>Xayrli tong!</b> Bugun ${d.getUTCDate()}-${M[d.getUTCMonth()]}\n\n` + (w ? w + "\n\n" : "") + (k || "");
}
const bcKb = (origin, hasLoc) => ({ inline_keyboard: [[{ text: hasLoc ? "📍 Hududni o'zgartirish" : "📍 Hududni tanlash", callback_data: "loc" }, { text: "💵 Barcha kurslar", callback_data: "kurs" }], [{ text: "🎮 O'yinga kirish", web_app: { url: origin } }], [{ text: "🔕 Kunlik xabarni o'chirish", callback_data: "bcoff" }]] });
// ---- 🎁 Hamma o'yinchiga tanga sovg'asi: xabarlar bo'laklab yuboriladi ----
async function giftTick(env, origin) {
  const db = env.DB, now = Date.now();
  if (globalThis.__gNext && now < globalThis.__gNext) return;
  globalThis.__gNext = now + 4000;
  const row = await db.prepare(`SELECT v FROM kv WHERE k='gift_bc'`).first().catch(() => null);
  if (!row?.v) { globalThis.__gNext = now + 60e3; return; }
  const st = JSON.parse(row.v);
  if (st.done) { globalThis.__gNext = now + 60e3; return; }
  const us = (await db.prepare(`SELECT id FROM users WHERE id > ? ORDER BY id LIMIT 15`).bind(st.c).all()).results || [];
  const nst = JSON.stringify({ ...st, c: us.length ? us[us.length - 1].id : st.c, done: us.length < 15, sent: (st.sent || 0) + us.length });
  const claim = await db.prepare(`UPDATE kv SET v=? WHERE k='gift_bc' AND v=?`).bind(nst, row.v).run();
  if (!claim.meta?.changes) return;
  for (const u of us) {
    try { await tg(env, "sendMessage", { chat_id: u.id, parse_mode: "HTML", text: `🎁 <b>Sovg'a!</b>\n\nSizga <b>+${Number(st.n).toLocaleString("ru-RU")}</b> tanga berildi 🪙\n\nO'yinni ochib ishlating!`, reply_markup: { inline_keyboard: [[{ text: "🎮 O'yinni ochish", web_app: { url: origin } }]] } }); } catch {}
  }
}

async function bcTick(env, origin, batch) {
  if (!env.DB || !env.BOT_TOKEN) return;
  const now = Date.now();
  if (globalThis.__bcNext && now < globalThis.__bcNext) return;
  globalThis.__bcNext = now + 20000;
  if (new Date(now + 5 * 3600e3).getUTCHours() < BC_HOUR) return;
  const db = env.DB, d = day(now);
  const row = await db.prepare(`SELECT v FROM kv WHERE k='bc_state'`).first();
  let st = row?.v ? JSON.parse(row.v) : null;
  if (st && st.d === d && st.done) { globalThis.__bcNext = now + 10 * 60e3; return; }
  if (!st || st.d !== d) {
    if (!(await kursMsg(env, true)) && !(await uzOverview(env))) return;
    const ns = JSON.stringify({ d, c: 0, done: false, n: 0 });
    const r = row ? await db.prepare(`UPDATE kv SET v=? WHERE k='bc_state' AND v=?`).bind(ns, row.v).run() : await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('bc_state', ?)`).bind(ns).run();
    if (!r.meta?.changes) return;
    return;
  }
  await bcCols(db);
  const us = (await db.prepare(`SELECT id, reg, tum FROM bot_users WHERE id > ? AND COALESCE(nb, 0) = 0 ORDER BY id LIMIT ?`).bind(st.c, batch).all()).results || [];
  // Bir xil hududdagilar uchun matn bir marta tuziladi; yangi hududlar soni cheklanadi (Cloudflare so'rov cheklovi)
  const texts = new Map(); let fresh = 0, take = [];
  for (const u of us) {
    const key = u.reg == null ? "uz" : `${u.reg}_${u.tum ?? ""}`;
    if (!texts.has(key)) { if (fresh >= 4) break; fresh++; texts.set(key, await bcText(env, u.reg == null ? null : { r: u.reg, t: u.tum })); }
    take.push({ ...u, key });
  }
  const last = take.length ? take[take.length - 1].id : st.c;
  const nst = JSON.stringify({ d, c: last, done: us.length < batch && take.length === us.length, n: st.n + take.length });
  const claim = await db.prepare(`UPDATE kv SET v=? WHERE k='bc_state' AND v=?`).bind(nst, row.v).run();
  if (!claim.meta?.changes || !take.length) return;
  const dead = [];
  for (const u of take) {
    const text = texts.get(u.key); if (!text) continue;
    const r = await tg(env, "sendMessage", { chat_id: u.id, parse_mode: "HTML", text, reply_markup: bcKb(origin, u.reg != null) });
    if (r && r.ok === false && (r.error_code === 403 || (r.error_code === 400 && /chat not found/i.test(r.description || "")))) dead.push(u.id);
  }
  if (dead.length) await db.prepare(`UPDATE bot_users SET nb = 2 WHERE id IN (${dead.map(() => "?").join(",")})`).bind(...dead).run();
}

// ---- 🤖 ChatGPT yordamchi (OpenAI API). Kalit Cloudflare'da: OPENAI_API_KEY ----
const AI_DAILY = 20, AI_TTL = 30 * 60e3;
const AI_SYS = "Sen Telegramdagi «Xayrullo Akhmadjonov» botining sun'iy intellekt yordamchisisan. Foydalanuvchiga o'zbek tilida (lotin yozuvida) do'stona, qisqa va aniq javob ber. Agar foydalanuvchi boshqa tilda yozsa, o'sha tilda javob ber. Javob Telegram uchun oddiy matn bo'lsin: markdown belgilari (**, #, ```) ishlatma, kerak bo'lsa emoji va oddiy ro'yxat ishlat. Bilmagan narsangni o'ylab topma — bilmasligingni ayt. Zararli, noqonuniy yoki odob-axloqqa zid so'rovlarga yordam berma.";
async function aiGet(env, chat) { try { const r = await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind("ai_" + chat).first(); if (!r?.v) return null; const o = JSON.parse(r.v); return Date.now() - o.t < AI_TTL ? o : null; } catch { return null; } }
async function aiSet(env, chat, o) { await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind("ai_" + chat, JSON.stringify(o)).run(); }
async function aiOff(env, chat) { try { await env.DB.prepare(`DELETE FROM kv WHERE k=?`).bind("ai_" + chat).run(); } catch {} }
const aiKb = { inline_keyboard: [[{ text: "🧹 Yangi suhbat", callback_data: "ainew" }, { text: "❌ Chiqish", callback_data: "aix" }]] };
async function aiStart(env, chat) {
  if (!env.OPENAI_API_KEY) { await tg(env, "sendMessage", { chat_id: chat, text: "🤖 ChatGPT yordamchi tez orada ishga tushadi!" }); return; }
  await aiSet(env, chat, { t: Date.now(), h: [] });
  await tg(env, "sendMessage", { chat_id: chat, text: "🤖 ChatGPT yoqildi!\n\nIstalgan savolingizni yozing — javob beraman. Masalan: «Ingliz tilini qanday tez o'rgansam bo'ladi?» yoki «Menga tug'ilgan kun tabrigi yozib ber».\n\n⏱ 30 daqiqa yozmasangiz, o'zi o'chadi.", reply_markup: aiKb });
}
async function aiAnswer(env, chat, text, isAdmin) {
  const st = (await aiGet(env, chat)) || { h: [] };
  const ck = `aicnt_${chat}_${day()}`;
  const used = Number((await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind(ck).first())?.v || 0);
  const lim = Number((await env.DB.prepare(`SELECT v FROM kv WHERE k='ai_limit'`).first())?.v || AI_DAILY);
  if (!isAdmin && used >= lim) { await tg(env, "sendMessage", { chat_id: chat, text: `⏳ Bugungi ${lim} ta savol limiti tugadi. Ertaga yana yozing! 🙂`, reply_markup: aiKb }); return; }
  await tg(env, "sendChatAction", { chat_id: chat, action: "typing" });
  const msgs = [{ role: "system", content: AI_SYS }, ...st.h.slice(-8), { role: "user", content: text.slice(0, 3000) }];
  let out = null;
  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + env.OPENAI_API_KEY },
      body: JSON.stringify({ model: env.OPENAI_MODEL || "gpt-5.4-mini", messages: msgs, max_completion_tokens: 1500 }),
    });
    const j = await r.json();
    out = j?.choices?.[0]?.message?.content?.trim() || null;
    if (!out && j?.error) { try { await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('ai_err', ?)`).bind(String(j.error.message || "").slice(0, 300)).run(); } catch {} }
  } catch {}
  if (!out) { await tg(env, "sendMessage", { chat_id: chat, text: "😔 Hozir javob bera olmadim. Birozdan keyin qayta urinib ko'ring.", reply_markup: aiKb }); return; }
  await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind(ck, String(used + 1)).run();
  st.h = [...st.h, { role: "user", content: text.slice(0, 1500) }, { role: "assistant", content: out.slice(0, 1500) }].slice(-8); st.t = Date.now();
  await aiSet(env, chat, st);
  for (let i = 0; i < out.length; i += 3900) await tg(env, "sendMessage", { chat_id: chat, text: out.slice(i, i + 3900), reply_markup: i + 3900 >= out.length ? aiKb : undefined });
}

// ---- ⚽ Futbol bashorati (BEPUL): admin o'yin qo'shadi, o'yinchilar hisobni taxmin qiladi. Hech narsa tikilmaydi. ----
const BASH_WIN = 5000, BASH_EXACT = 20000;
let bashReady = false;
async function bashTables(db) {
  if (bashReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS matches (id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT, b TEXT, t INTEGER, ga INTEGER, gb INTEGER, status TEXT, created INTEGER)`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS preds (m INTEGER, user INTEGER, pick TEXT, ga INTEGER, gb INTEGER, win INTEGER, PRIMARY KEY (m, user))`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS bets (m INTEGER, user INTEGER, pick TEXT, stake INTEGER, odd REAL, win INTEGER, t INTEGER, PRIMARY KEY (m, user))`).run();
  for (const c of ["o1 REAL", "ox REAL", "o2 REAL"]) { try { await db.prepare(`ALTER TABLE matches ADD COLUMN ${c}`).run(); } catch {} }
  bashReady = true;
}
const tashTime = (ms) => { const d = new Date(ms + 5 * 3600e3); const M = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"]; return `${d.getUTCDate()}-${M[d.getUTCMonth()]} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };
// ⚽ Tanga tikish (tanga faqat o'yin ichida; reytingga ta'sir qilmaydi)
const BET = { min: 1000, max: 10000000, def: { "1": 1.9, X: 3.3, "2": 1.9 } };
const oddsOf = (m) => ({ "1": m.o1 || BET.def["1"], X: m.ox || BET.def.X, "2": m.o2 || BET.def["2"] });
function parseOdds(s) { const o = String(s || "").replace(/,/g, ".").trim().split(/\s+/).map(Number); return o.length === 3 && o.every((x) => x >= 1.01 && x <= 100) ? o : null; }
function parseMatch(txt) {
  // "/match Real Madrid - Barcelona | 20.12 23:00"
  const odds = txt.match(/\|\s*([\d.,]+\s+[\d.,]+\s+[\d.,]+)\s*$/);
  if (odds && /\|.*\|/.test(txt)) txt = txt.slice(0, odds.index).trim();
  const m = txt.match(/^\/match\s+(.+?)\s+-\s+(.+?)\s*\|\s*(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?\s+(\d{1,2}):(\d{2})\s*$/);
  if (!m) return null;
  const now = new Date(Date.now() + 5 * 3600e3);
  let y = m[5] ? Number(m[5]) : now.getUTCFullYear();
  let t = Date.UTC(y, Number(m[4]) - 1, Number(m[3]), Number(m[6]), Number(m[7])) - 5 * 3600e3;
  if (!m[5] && t < Date.now() - 86400e3 * 30) t = Date.UTC(y + 1, Number(m[4]) - 1, Number(m[3]), Number(m[6]), Number(m[7])) - 5 * 3600e3;
  return { a: m[1].trim().slice(0, 40), b: m[2].trim().slice(0, 40), t, odds: odds ? parseOdds(odds[1]) : null };
}
async function bashView(db, m, me) {
  const ps = (await db.prepare(`SELECT pick, COUNT(*) AS n FROM preds WHERE m=? GROUP BY pick`).bind(m.id).all()).results || [];
  const mine = me ? await db.prepare(`SELECT pick, ga, gb, win FROM preds WHERE m=? AND user=?`).bind(m.id, me).first() : null;
  const by = (k) => (ps.find((x) => x.pick === k) || { n: 0 }).n;
  const myBet = me ? await db.prepare(`SELECT pick, stake, odd, win FROM bets WHERE m=? AND user=?`).bind(m.id, me).first() : null;
  const res = m.status === "done" ? (m.ga > m.gb ? "1" : m.ga < m.gb ? "2" : "X") : null;
  return { id: m.id, a: m.a, b: m.b, t: m.t, when: tashTime(m.t), status: m.status, open: m.status === "open" && Date.now() < m.t, ga: m.ga, gb: m.gb, res,
    pool: { "1": by("1"), X: by("X"), "2": by("2") }, mine: mine ? { pick: mine.pick, ga: mine.ga, gb: mine.gb, win: mine.win } : null, prize: { win: BASH_WIN, exact: BASH_EXACT },
    odds: oddsOf(m), bet: myBet ? { pick: myBet.pick, stake: myBet.stake, odd: myBet.odd, win: myBet.win } : null, bmin: BET.min, bmax: BET.max };
}
// Natija: natijani topganga +5 000, aniq hisobni topganga +20 000. Hech kim hech narsa yo'qotmaydi.
async function bashResolve(env, m, ga, gb, cancel) {
  const db = env.DB;
  const r = await db.prepare(`UPDATE matches SET status=?, ga=?, gb=? WHERE id=? AND status='open'`).bind(cancel ? "cancel" : "done", ga, gb, m.id).run();
  if (!r.meta?.changes) return null;
  const res = ga > gb ? "1" : ga < gb ? "2" : "X";
  const tot = (await db.prepare(`SELECT COUNT(*) AS n FROM preds WHERE m=?`).bind(m.id).first()) || { n: 0 };
  if (cancel) {
    await db.prepare(`UPDATE preds SET win = 0 WHERE m=?`).bind(m.id).run();
    await db.prepare(`UPDATE users SET bal = bal + (SELECT stake FROM bets WHERE m=? AND user=users.id), spent = COALESCE(spent, 0) - (SELECT stake FROM bets WHERE m=? AND user=users.id) WHERE id IN (SELECT user FROM bets WHERE m=? AND win IS NULL)`).bind(m.id, m.id, m.id).run();
    await db.prepare(`UPDATE bets SET win = stake WHERE m=? AND win IS NULL`).bind(m.id).run();
    return { total: tot, winners: 0, exact: 0 };
  }
  // Tikishlar: to'g'ri topganga tikish × koeffitsient
  await db.prepare(`UPDATE bets SET win = CASE WHEN pick=? THEN CAST(stake * odd AS INTEGER) ELSE 0 END WHERE m=? AND win IS NULL`).bind(res, m.id).run();
  await db.prepare(`UPDATE users SET bal = bal + (SELECT win FROM bets WHERE m=? AND user=users.id), spent = COALESCE(spent, 0) - (SELECT win FROM bets WHERE m=? AND user=users.id) WHERE id IN (SELECT user FROM bets WHERE m=? AND win > 0)`).bind(m.id, m.id, m.id).run();
  const bw = (await db.prepare(`SELECT user, win, stake FROM bets WHERE m=? AND win > 0 ORDER BY win DESC LIMIT 20`).bind(m.id).all()).results || [];
  for (const w of bw) { try { await tg(env, "sendMessage", { chat_id: w.user, parse_mode: "HTML", text: `⚽ <b>${escHtml(m.a)} ${ga}:${gb} ${escHtml(m.b)}</b>\n\n💰 Tikishingiz o'tdi! ${w.stake.toLocaleString("ru-RU")} → <b>+${w.win.toLocaleString("ru-RU")}</b> tanga` }); } catch {} }
  await db.prepare(`UPDATE preds SET win = CASE WHEN ga=? AND gb=? THEN ? WHEN pick=? THEN ? ELSE 0 END WHERE m=?`).bind(ga, gb, BASH_EXACT, res, BASH_WIN, m.id).run();
  await db.prepare(`UPDATE users SET bal = bal + (SELECT win FROM preds WHERE m=? AND user=users.id) WHERE id IN (SELECT user FROM preds WHERE m=? AND win > 0)`).bind(m.id, m.id).run();
  const cnt = (await db.prepare(`SELECT SUM(win > 0) AS w, SUM(win = ?) AS e FROM preds WHERE m=?`).bind(BASH_EXACT, m.id).first()) || {};
  // Xabarlar (Telegram cheklovi sababli birinchi 25 ta g'olibga; qolganlar ilovada ko'radi)
  const ws = (await db.prepare(`SELECT user, win FROM preds WHERE m=? AND win > 0 ORDER BY win DESC LIMIT 25`).bind(m.id).all()).results || [];
  for (const w of ws) { try { await tg(env, "sendMessage", { chat_id: w.user, parse_mode: "HTML", text: `⚽ <b>${escHtml(m.a)} ${ga}:${gb} ${escHtml(m.b)}</b>\n\n🎉 ${w.win === BASH_EXACT ? "Aniq hisobni topdingiz!" : "Natijani to'g'ri topdingiz!"} <b>+${w.win.toLocaleString("ru-RU")}</b> tanga!` }); } catch {} }
  return { total: tot, winners: cnt.w || 0, exact: cnt.e || 0 };
}

// ---- 🏟 Omon qolish (Arena): 5/10 kishi tikadi, "Tanga ushlash" o'ynaydi, bitta g'olib hammasini oladi ----
const AR_SIZES = [5, 10], AR_STAKES = [1000, 5000, 10000, 50000], AR_SEC = 20, AR_TTL = 3600e3, AR_MAX_RATE = 8;
let arReady = false;
async function arTables(db) {
  if (arReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS arenas (id INTEGER PRIMARY KEY AUTOINCREMENT, a INTEGER, size INTEGER, stake INTEGER, status TEXT, created INTEGER, full_at INTEGER, winner INTEGER)`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS arena_p (arena INTEGER, user INTEGER, score INTEGER, t0 INTEGER, joined INTEGER, PRIMARY KEY (arena, user))`).run();
  arReady = true;
}
async function arView(db, ar, me) {
  const ps = (await db.prepare(`SELECT p.user, p.score, p.joined, u.name, u.photo FROM arena_p p LEFT JOIN users u ON u.id = p.user WHERE p.arena=? ORDER BY p.joined`).bind(ar.id).all()).results || [];
  const done = ar.status === "done";
  const mine = ps.find((p) => p.user === me);
  return { id: ar.id, size: ar.size, stake: ar.stake, pot: ar.stake * ps.length, status: ar.status, created: ar.created, full_at: ar.full_at, winner: ar.winner, own: ar.a === me,
    joined: !!mine, played: !!mine && mine.score != null, myScore: mine ? mine.score : null,
    players: ps.map((p) => ({ id: p.user, name: p.name || "—", photo: p.photo || null, played: p.score != null, score: done || p.user === me ? p.score : null })) };
}
async function arFinish(db, env, ar, origin) {
  const r = await db.prepare(`UPDATE arenas SET status='done' WHERE id=? AND status='full'`).bind(ar.id).run();
  if (!r.meta?.changes) return;
  const ps = (await db.prepare(`SELECT p.user, p.score, u.name FROM arena_p p LEFT JOIN users u ON u.id=p.user WHERE p.arena=?`).bind(ar.id).all()).results || [];
  for (const p of ps) if (p.score == null) { p.score = -1; await db.prepare(`UPDATE arena_p SET score=-1 WHERE arena=? AND user=?`).bind(ar.id, p.user).run(); }
  ps.sort((x, y) => y.score - x.score);
  const pot = ar.stake * ps.length, best = ps[0].score, tops = ps.filter((p) => p.score === best);
  const share = Math.floor(pot / tops.length);
  for (const w of tops) await duelPay(db, w.user, share, ar.stake);
  await db.prepare(`UPDATE arenas SET winner=? WHERE id=?`).bind(tops[0].user, ar.id).run();
  if (!env.BOT_TOKEN) return;
  const list = ps.map((p, i) => `${i === 0 ? "👑" : "☠️"} ${escHtml(p.name || "—")} — ${p.score < 0 ? "o'ynamadi" : p.score}`).join("\n");
  for (const p of ps) {
    const won = tops.some((t) => t.user === p.user);
    try { await tg(env, "sendMessage", { chat_id: p.user, parse_mode: "HTML",
      text: (won ? `👑 <b>SIZ OMON QOLDINGIZ!</b> +${share.toLocaleString("ru-RU")} tanga sizniki! 🎉` : `☠️ Omon qolish tugadi. G'olib: <b>${escHtml(tops[0].name || "—")}</b>`) + `\n\n🏟 Xona #${ar.id} natijasi:\n${list}`,
      reply_markup: { inline_keyboard: [[{ text: "🏟 Yangi jang", web_app: { url: origin + "/?arena=new" } }]] } }); } catch {}
  }
}
async function arExpire(db, env, origin) {
  const now = Date.now();
  const open = (await db.prepare(`SELECT * FROM arenas WHERE status='open' AND created < ?`).bind(now - AR_TTL).all()).results || [];
  for (const ar of open) {
    const r = await db.prepare(`UPDATE arenas SET status='expired' WHERE id=? AND status='open'`).bind(ar.id).run();
    if (!r.meta?.changes) continue;
    const ps = (await db.prepare(`SELECT user FROM arena_p WHERE arena=?`).bind(ar.id).all()).results || [];
    for (const p of ps) { await duelPay(db, p.user, ar.stake, ar.stake); try { await tg(env, "sendMessage", { chat_id: p.user, text: `⌛ 🏟 Xona #${ar.id} 1 soatda to'lmadi — ${ar.stake.toLocaleString("ru-RU")} tanga qaytarildi.` }); } catch {} }
  }
  const full = (await db.prepare(`SELECT * FROM arenas WHERE status='full' AND full_at < ?`).bind(now - AR_TTL).all()).results || [];
  for (const ar of full) await arFinish(db, env, ar, origin);
}

// ---- 🏦 Xayrullo Bank (Idle Bank Tycoon uslubidagi mini-o'yin) ----
// Bo'limlar: ochiladi va darajasi oshiriladi; daromad bank kassasiga yig'iladi (3 soatlik sig'im), o'yinchi "Yig'ish" bosadi
const BANK_ST = [
  { id: "kassa",  ic: "💁", n: "Kassa",                 open: 0,       c0: 150,    inc: 120 },
  { id: "atm",    ic: "🏧", n: "Bankomat",              open: 5000,    c0: 1500,   inc: 450 },
  { id: "kredit", ic: "📝", n: "Kredit bo'limi",        open: 25000,   c0: 8000,   inc: 1600 },
  { id: "valyuta",ic: "💱", n: "Valyuta ayirboshlash",  open: 100000,  c0: 30000,  inc: 5200 },
  { id: "karta",  ic: "💳", n: "Plastik kartalar",      open: 300000,  c0: 90000,  inc: 13000 },
  { id: "seyf",   ic: "🔐", n: "Seyf xonasi",           open: 800000,  c0: 250000, inc: 32000 },
];
const BANK_BY = Object.fromEntries(BANK_ST.map((x) => [x.id, x]));
const BANK_CAP_MS = 3 * 3600e3; // kassa 3 soatlik daromadni sig'diradi
const BANK_MAX_LV = 100;
const bankUpCost = (st, lv) => Math.round((st.c0 * Math.pow(1.13, lv - 1)) / 10) * 10; // lv → lv+1
const bankStInc = (st, lv) => (lv > 0 ? Math.round(st.inc * lv * Math.pow(2, Math.floor(lv / 25))) : 0); // 25, 50, 75-darajada x2
const BANK_TASKS = [
  { id: "t1",  t: "Kassani 5-darajaga ko'tar",            k: "lv",   a: "kassa", n: 5,  r: 3000 },
  { id: "t2",  t: "Bankomatni och",                        k: "lv",   a: "atm", n: 1,    r: 5000 },
  { id: "t3",  t: "Bankdan jami 10 000 tanga yig'",       k: "coll", n: 10000,          r: 5000 },
  { id: "t4",  t: "Kassani 15-darajaga ko'tar",           k: "lv",   a: "kassa", n: 15, r: 10000 },
  { id: "t5",  t: "Kredit bo'limini och",                  k: "lv",   a: "kredit", n: 1, r: 15000 },
  { id: "t6",  t: "Bankomatni 10-darajaga ko'tar",        k: "lv",   a: "atm", n: 10,   r: 20000 },
  { id: "t7",  t: "Bankdan jami 100 000 tanga yig'",      k: "coll", n: 100000,         r: 30000 },
  { id: "t8",  t: "Valyuta ayirboshlashni och",            k: "lv",   a: "valyuta", n: 1, r: 50000 },
  { id: "t9",  t: "Kassani 25-darajaga ko'tar (x2 daromad)", k: "lv", a: "kassa", n: 25, r: 60000 },
  { id: "t10", t: "Plastik kartalar bo'limini och",        k: "lv",   a: "karta", n: 1,  r: 100000 },
  { id: "t11", t: "Bankdan jami 1 000 000 tanga yig'",    k: "coll", n: 1000000,        r: 150000 },
  { id: "t12", t: "Seyf xonasini och",                     k: "lv",   a: "seyf", n: 1,   r: 250000 },
  { id: "t13", t: "Barcha bo'limlarni 25-darajaga ko'tar", k: "all",  n: 25,             r: 1000000 },
];
function bankGet(u) { let b; try { b = JSON.parse(u.bank || "{}"); } catch { b = {}; } b.lv = b.lv || {}; b.done = b.done || []; b.coll = b.coll || 0; b.v = b.v || 0; b.vt = b.vt || Date.now(); return b; }
const bankIncH = (b) => BANK_ST.reduce((s, st) => s + bankStInc(st, b.lv[st.id] || 0), 0);
function bankTick(b, now) { // kassaga daromad tushadi (sig'imgacha)
  const inc = bankIncH(b), cap = Math.floor((inc * BANK_CAP_MS) / 3600e3);
  b.v = Math.min(cap, b.v + (inc * Math.max(0, now - b.vt)) / 3600e3); b.vt = now; b.cap = cap; return b;
}
function bankTaskOk(b, t) {
  if (t.k === "lv") return (b.lv[t.a] || 0) >= t.n;
  if (t.k === "coll") return b.coll >= t.n;
  if (t.k === "all") return BANK_ST.every((st) => (b.lv[st.id] || 0) >= t.n);
  return false;
}
function bankState(u, now = Date.now()) {
  const b = bankTick(bankGet(u), now);
  return {
    v: Math.floor(b.v), cap: b.cap, inc: bankIncH(b), coll: Math.floor(b.coll),
    st: BANK_ST.map((st) => { const lv = b.lv[st.id] || 0; return { id: st.id, ic: st.ic, n: st.n, lv, inc: bankStInc(st, lv), next: lv < BANK_MAX_LV ? bankStInc(st, lv + 1) - bankStInc(st, lv) : 0, cost: lv === 0 ? st.open : lv < BANK_MAX_LV ? bankUpCost(st, lv) : 0, max: lv >= BANK_MAX_LV }; }),
    tasks: BANK_TASKS.filter((t) => !b.done.includes(t.id)).slice(0, 3).map((t) => ({ id: t.id, t: t.t, r: t.r, ok: bankTaskOk(b, t),
      p: t.k === "coll" ? Math.min(1, b.coll / t.n) : t.k === "all" ? BANK_ST.reduce((s, st) => s + Math.min(t.n, b.lv[st.id] || 0), 0) / (t.n * BANK_ST.length) : Math.min(1, (b.lv[t.a] || 0) / t.n) })),
    done: b.done.length, total: BANK_TASKS.length,
  };
}

// ---- 💼 Biznes o'yinlari (Bank kabi): Osh markazi, Oltin koni, Bozor, Taksi parki ----
const TY_ST = (a) => a.map(([id, ic, n, open, c0, inc]) => ({ id, ic, n, open, c0, inc }));
const TYCOONS = {
  osh: { n: "Osh markazi", ic: "🍚", w: "👨‍🍳", st: TY_ST([["qozon", "🍲", "Osh qozoni", 0, 150, 110], ["somsa", "🥟", "Somsa tandiri", 5000, 1500, 420], ["choy", "🫖", "Choyxona", 25000, 8000, 1500], ["shashlik", "🍢", "Shashlikxona", 100000, 30000, 5000], ["shirin", "🎂", "Shirinliklar", 300000, 90000, 12500], ["toy", "💒", "To'yxona", 800000, 250000, 31000]]) },
  kon: { n: "Oltin koni", ic: "⛏", w: "👷", st: TY_ST([["shaxta", "⛏", "Shaxta", 0, 150, 115], ["burgu", "🔩", "Burg'ulash", 5000, 1500, 430], ["lift", "🛗", "Lift", 25000, 8000, 1550], ["yuk", "🚚", "Yuk mashinasi", 100000, 30000, 5100], ["eritish", "🔥", "Eritish zavodi", 300000, 90000, 12800], ["olmos", "💎", "Olmos koni", 800000, 250000, 31500]]) },
  bozor: { n: "Bozor", ic: "🏪", w: "🧑‍💼", st: TY_ST([["meva", "🍎", "Meva rastasi", 0, 150, 112], ["kiyim", "👗", "Kiyim do'koni", 5000, 1500, 425], ["telefon", "📱", "Telefon do'koni", 25000, 8000, 1520], ["poyabzal", "👟", "Poyabzal do'koni", 100000, 30000, 5050], ["zargar", "💍", "Zargarlik", 300000, 90000, 12600], ["savdo", "🏬", "Savdo markazi", 800000, 250000, 31200]]) },
  taksi: { n: "Taksi parki", ic: "🚕", w: "🧑‍✈️", st: TY_ST([["damas", "🚐", "Damas", 0, 150, 108], ["cobalt", "🚗", "Cobalt", 5000, 1500, 415], ["gentra", "🚙", "Gentra", 25000, 8000, 1480], ["malibu", "🚘", "Malibu", 100000, 30000, 4950], ["biznes", "🚖", "Biznes klass", 300000, 90000, 12400], ["elektro", "⚡", "Elektromobil", 800000, 250000, 30800]]) },
};
function tyTasks(cfg) {
  if (cfg.tasks) return cfg.tasks;
  const S = cfg.st, T = (id, t, k, a, n, r) => ({ id, t, k, a, n, r });
  cfg.tasks = [
    T("t1", `${S[0].n}ni 5-darajaga ko'tar`, "lv", S[0].id, 5, 1500), T("t2", `${S[1].n}ni och`, "lv", S[1].id, 1, 2500),
    T("t3", `Jami 10 000 tanga yig'`, "coll", null, 10000, 2500), T("t4", `${S[0].n}ni 15-darajaga ko'tar`, "lv", S[0].id, 15, 5000),
    T("t5", `${S[2].n}ni och`, "lv", S[2].id, 1, 7500), T("t6", `${S[1].n}ni 10-darajaga ko'tar`, "lv", S[1].id, 10, 10000),
    T("t7", `Jami 100 000 tanga yig'`, "coll", null, 100000, 15000), T("t8", `${S[3].n}ni och`, "lv", S[3].id, 1, 25000),
    T("t9", `${S[0].n}ni 25-darajaga ko'tar (x2 daromad)`, "lv", S[0].id, 25, 30000), T("t10", `${S[4].n}ni och`, "lv", S[4].id, 1, 50000),
    T("t11", `Jami 1 000 000 tanga yig'`, "coll", null, 1000000, 75000), T("t12", `${S[5].n}ni och`, "lv", S[5].id, 1, 125000),
    T("t13", `Barcha bo'limlarni 25-darajaga ko'tar`, "all", null, 25, 500000)];
  return cfg.tasks;
}
function tyGet(raw) { let b; try { b = JSON.parse(raw || "{}"); } catch { b = {}; } b.lv = b.lv || {}; b.done = b.done || []; b.coll = b.coll || 0; b.v = b.v || 0; b.vt = b.vt || Date.now(); return b; }
const tyIncH = (cfg, b) => cfg.st.reduce((s, st) => s + bankStInc(st, b.lv[st.id] || 0), 0);
function tyTick(cfg, b, now) { const inc = tyIncH(cfg, b), cap = Math.floor((inc * BANK_CAP_MS) / 3600e3); b.v = Math.min(cap, b.v + (inc * Math.max(0, now - b.vt)) / 3600e3); b.vt = now; b.cap = cap; return b; }
function tyTaskOk(cfg, b, t) { if (t.k === "lv") return (b.lv[t.a] || 0) >= t.n; if (t.k === "coll") return b.coll >= t.n; if (t.k === "all") return cfg.st.every((st) => (b.lv[st.id] || 0) >= t.n); return false; }
function tyState(cfg, raw, now = Date.now()) {
  const b = tyTick(cfg, tyGet(raw), now), TS = tyTasks(cfg);
  return { n: cfg.n, ic: cfg.ic, w: cfg.w, v: Math.floor(b.v), cap: b.cap, inc: tyIncH(cfg, b), coll: Math.floor(b.coll),
    st: cfg.st.map((st) => { const lv = b.lv[st.id] || 0; return { id: st.id, ic: st.ic, n: st.n, lv, inc: bankStInc(st, lv), next: lv < BANK_MAX_LV ? bankStInc(st, lv + 1) - bankStInc(st, lv) : 0, cost: lv === 0 ? st.open : lv < BANK_MAX_LV ? bankUpCost(st, lv) : 0, max: lv >= BANK_MAX_LV }; }),
    tasks: TS.filter((t) => !b.done.includes(t.id)).slice(0, 3).map((t) => ({ id: t.id, t: t.t, r: t.r, ok: tyTaskOk(cfg, b, t),
      p: t.k === "coll" ? Math.min(1, b.coll / t.n) : t.k === "all" ? cfg.st.reduce((s, st) => s + Math.min(t.n, b.lv[st.id] || 0), 0) / (t.n * cfg.st.length) : Math.min(1, (b.lv[t.a] || 0) / t.n) })),
    done: b.done.length, total: TS.length };
}

// ---- Har 1000 o'yinchida sovrin: admin'ga xabar ----
const MILESTONE = 1000, MILESTONE_PRIZE = 200000;
async function checkMilestone(db, env) {
  const n = (await db.prepare(`SELECT COUNT(*) AS n FROM users`).first())?.n || 0;
  if (!n || n % MILESTONE !== 0) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
  const ins = await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)`).bind("milestone_" + n, String(Date.now())).run();
  if (!ins.meta?.changes) return; // allaqachon xabar berilgan
  const admin = await getAdmin(env);
  if (!admin) return;
  const top = (await db.prepare(`SELECT id, name, username, bal + COALESCE(spent, 0) AS s FROM users ORDER BY s DESC LIMIT 20`).all()).results || [];
  const past = new Set(((await db.prepare(`SELECT v FROM kv WHERE k LIKE 'winner_%'`).all()).results || []).map((r) => String(r.v)));
  const win = top.find((p) => !past.has(String(p.id))); // oldin yutmagan eng yuqori o'yinchi
  if (win) await db.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)`).bind("winner_" + n, String(win.id)).run();
  const list = top.slice(0, 10).map((p, i) => `${i + 1}. ${escHtml(p.name || "—")} — ${Number(p.s).toLocaleString("ru-RU")} 🪙${past.has(String(p.id)) ? " (oldin yutgan)" : ""}`).join("\n");
  const w = win ? `🏆 <b>G'olib: ${escHtml(win.name || "—")}</b>${win.username ? " @" + escHtml(win.username) : ""} — <a href="tg://user?id=${win.id}">profilini ochish</a> (id:${win.id})\n\n` : "";
  await tg(env, "sendMessage", { chat_id: admin, parse_mode: "HTML",
    text: `🎉 <b>O'yinchilar soni ${n.toLocaleString("ru-RU")} ga yetdi!</b>\n${MILESTONE_PRIZE.toLocaleString("ru-RU")} so'mlik sovrin vaqti.\n\n${w}Reyting top-10:\n${list}` });
  if (win) await tg(env, "sendMessage", { chat_id: win.id, parse_mode: "HTML",
    text: `🎉 <b>Tabriklaymiz!</b> Siz Xayrullo Coin reytingi bo'yicha g'olib bo'ldingiz va <b>${MILESTONE_PRIZE.toLocaleString("ru-RU")} so'm</b> yutdingiz! 🏆\n\nSovrinni olish uchun tez orada siz bilan bog'lanamiz.` });
}

// ---- Takliflarni tekshirish va hisoblanmay qolganlarini tuzatish (faqat admin) ----
async function refInfo(env, chat, origin) {
  const db = env.DB;
  await ensureSchema(db);
  await db.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
  const pend = (await db.prepare(`SELECT k, v FROM kv WHERE k GLOB 'ref_[0-9]*'`).all()).results || [];
  let fixed = 0, already = 0, old = 0, nouser = 0, failed = 0;
  for (const p of pend) {
    const fid = Number(p.k.slice(4)), inv = Number(p.v);
    if (!fid || !inv || fid === inv) continue;
    const f = await db.prepare(`SELECT id, ref_by, created FROM users WHERE id=?`).bind(fid).first();
    const inviter = await db.prepare(`SELECT id, ref_by FROM users WHERE id=?`).bind(inv).first();
    if (!inviter) { failed++; continue; }
    if (!f) { // o'yin akkaunti yo'q — yaratib, hisoblaymiz
      try { await login(db, { user: { id: fid, first_name: "Do'st" }, start: "ref_" + inv }); fixed++; } catch { failed++; }
      continue;
    }
    if (f.ref_by) { already++; continue; }
    if (Date.now() - f.created > LATE_REF_MS) { old++; continue; }
    if (inviter.ref_by === fid) { failed++; continue; }
    const r = await db.prepare(`UPDATE users SET ref_by=?, bal = bal + ? WHERE id=? AND ref_by IS NULL`).bind(inv, NEWBIE_BONUS, fid).run();
    if (r.meta?.changes) { await db.prepare(`UPDATE users SET bal = bal + ?, invited = invited + 1 WHERE id=?`).bind(INVITER_BONUS, inv).run(); fixed++; }
  }
  // invited sonini haqiqiy ro'yxat bilan tenglashtirish
  await db.prepare(`UPDATE users SET invited = (SELECT COUNT(*) FROM users f WHERE f.ref_by = users.id) WHERE id IN (SELECT DISTINCT ref_by FROM users WHERE ref_by IS NOT NULL) OR invited > 0`).run();
  const one = async (q, ...b) => (await db.prepare(q).bind(...b).first()) || {};
  const tot = await one(`SELECT COUNT(*) AS n FROM users`);
  const refd = await one(`SELECT COUNT(*) AS n FROM users WHERE ref_by IS NOT NULL`);
  const mine = (await db.prepare(`SELECT name, created FROM users WHERE ref_by=? ORDER BY created DESC LIMIT 15`).bind(Number(chat)).all()).results || [];
  const myPend = pend.filter((p) => String(p.v) === String(chat)).length;
  const err = await one(`SELECT v FROM kv WHERE k='referr_last'`);
  const recent = (await db.prepare(`SELECT name, ref_by, created FROM users ORDER BY created DESC LIMIT 8`).all()).results || [];
  const tops = (await db.prepare(`SELECT f.ref_by AS ref_by, COUNT(*) AS n, (SELECT name FROM users u WHERE u.id = f.ref_by) AS name FROM users f WHERE f.ref_by IS NOT NULL GROUP BY f.ref_by ORDER BY n DESC LIMIT 10`).all()).results || [];
  const ago = (ms) => { const h = Math.floor((Date.now() - ms) / 3600e3); return h < 24 ? h + " soat" : Math.floor(h / 24) + " kun"; };
  await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text:
    `🔎 <b>Takliflar tekshiruvi</b>\n\n` +
    `👥 Jami o'yinchilar: ${tot.n || 0}\n🔗 Taklif bilan kelganlar: ${refd.n || 0}\n` +
    `📨 Yangi havola bosilgan (jami): ${pend.length}, shundan sizniki: ${myPend}\n\n` +
    `🛠 Hozir tuzatildi: <b>${fixed}</b>\n✅ Avvaldan hisoblangan: ${already}\n⌛ 14 kundan eski akkaunt: ${old}\n❌ Xato: ${failed}\n\n` +
    `🤝 <b>Sizning do'stlaringiz (${mine.length}):</b>\n${mine.map((m) => "• " + escHtml(m.name || "—") + " — " + ago(m.created) + " oldin").join("\n") || "—"}\n\n` +
    `🆕 Oxirgi qo'shilgan o'yinchilar:\n${recent.map((r) => "• " + escHtml(r.name || "—") + (r.ref_by ? " (taklif ✓)" : " (taklifsiz)") + " — " + ago(r.created)).join("\n")}` +
    `\n\n🏅 <b>Kim nechta taklif qilgan:</b>\n${tops.map((t) => "• " + escHtml(t.name || "—") + " (id:" + t.ref_by + ") — " + t.n + " ta").join("\n") || "—"}` +
    `\n\n🆔 Siz hozir yozayotgan akkaunt: ${chat}` +
    (err.v ? `\n\n⚠️ Oxirgi xato: ${escHtml(String(err.v).slice(0, 200))}` : ""),
  });
}

// ---- Admin (kanal egasi) va statistika ----
let adminCache = null;
async function getAdmin(env) {
  if (env.ADMIN_ID || ADMIN_ID) return String(env.ADMIN_ID || ADMIN_ID);
  if (adminCache) return adminCache;
  if (!env.CHANNEL) return "";
  const r = await tg(env, "getChatAdministrators", { chat_id: env.CHANNEL });
  const owner = r?.ok ? r.result.find((a) => a.status === "creator") : null;
  adminCache = owner ? String(owner.user.id) : "";
  return adminCache;
}
let botUsersReady = false;
async function trackUser(env, from) {
  if (!env.DB || !from?.id) return;
  if (!botUsersReady) {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS bot_users (id INTEGER PRIMARY KEY, name TEXT, username TEXT, first INTEGER, last INTEGER)").run();
    botUsersReady = true;
  }
  const now = Date.now();
  await env.DB.prepare("INSERT INTO bot_users (id, name, username, first, last) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, username=excluded.username, last=excluded.last")
    .bind(from.id, `${from.first_name || ""} ${from.last_name || ""}`.trim(), from.username || null, now, now).run();
}
async function userCount(env) {
  try {
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM (SELECT id FROM users UNION SELECT id FROM bot_users)").first();
    return r?.n || 0;
  } catch { try { return (await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first())?.n || 0; } catch { return 0; } }
}
// Bot profilidagi qisqa tavsifni yangilab turish (30 daqiqada bir marta)
async function refreshBotInfo(env, n) {
  if (globalThis.__infoAt && Date.now() - globalThis.__infoAt < 30 * 60e3) return;
  globalThis.__infoAt = Date.now();
  const f = Number(n).toLocaleString("ru-RU");
  await tg(env, "setMyShortDescription", { short_description: `📥 Video yuklash • 🎵 Musiqa • 💌 Anonim xabar • 🎮 O'yin` });
}
async function sendStats(env, chat) {
  const db = env.DB;
  const one = async (q, ...b) => { try { const r = await db.prepare(q).bind(...b).first(); return r ? Object.values(r)[0] || 0 : 0; } catch { return 0; } };
  const dayStart = new Date(); dayStart.setUTCHours(dayStart.getUTCHours() + 5); dayStart.setUTCHours(0, 0, 0, 0);
  const t0 = dayStart.getTime() - 5 * 3600e3; // Toshkent vaqti bilan bugun
  const f = (n) => Number(n).toLocaleString("ru-RU");
  const [bu, buNew, buAct, gu, guNew, vids, vidsT, anon] = await Promise.all([
    one("SELECT COUNT(*) FROM bot_users"), one("SELECT COUNT(*) FROM bot_users WHERE first>=?", t0), one("SELECT COUNT(*) FROM bot_users WHERE last>=?", t0),
    one("SELECT COUNT(*) FROM users"), one("SELECT COUNT(*) FROM users WHERE created>=?", t0),
    one("SELECT COUNT(*) FROM media"), one("SELECT COUNT(*) FROM media WHERE created>=?", t0),
    one("SELECT COUNT(*) FROM anon_msgs"),
  ]);
  await tg(env, "sendMessage", {
    chat_id: chat, parse_mode: "HTML",
    text: `📊 <b>Bot statistikasi</b>\n\n` +
      `🤖 <b>Bot foydalanuvchilari:</b> ${f(bu)}\n   • bugun yangi: +${f(buNew)}\n   • bugun faol: ${f(buAct)}\n\n` +
      `🎮 <b>O'yinchilar:</b> ${f(gu)}\n   • bugun yangi: +${f(guNew)}\n\n` +
      `📥 <b>Yuklangan videolar:</b> ${f(vids)} (bugun ${f(vidsT)})\n` +
      `💌 <b>Anonim xabarlar:</b> ${f(anon)}`,
  });
}

// ---- 🎥 Video-tabrik buyurtmalari (Telegram Stars) ----
const VT_OCC = ["🎂 Tug'ilgan kun", "💍 To'y", "🎓 Bitiruv", "💐 Bayram", "❤️ Sevgi izhori", "✍️ Boshqa"];
let vtReady = false;
async function vtTables(env) {
  if (vtReady) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, user INTEGER, uname TEXT, who TEXT, occ TEXT, wish TEXT, price INTEGER, status TEXT, charge TEXT, created INTEGER)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS ostate (chat INTEGER PRIMARY KEY, step TEXT, oid INTEGER, created INTEGER)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
  vtReady = true;
}
async function vtPrice(env) { await vtTables(env); const r = await env.DB.prepare(`SELECT v FROM kv WHERE k='vt_price'`).first(); return Number(r?.v) || 200; }
async function vtState(env, chat) { await vtTables(env); const r = await env.DB.prepare(`SELECT * FROM ostate WHERE chat=?`).bind(chat).first(); return r && Date.now() - r.created < 6 * 3600e3 ? r : null; }
async function vtSet(env, chat, step, oid) { await env.DB.prepare(`INSERT OR REPLACE INTO ostate (chat, step, oid, created) VALUES (?,?,?,?)`).bind(chat, step, oid, Date.now()).run(); }
async function vtClear(env, chat) { await vtTables(env); await env.DB.prepare(`DELETE FROM ostate WHERE chat=?`).bind(chat).run(); }
const vtCancelKb = { inline_keyboard: [[{ text: "❌ Bekor qilish", callback_data: "vtx" }]] };
async function vtBegin(env, chat, from) {
  await vtTables(env);
  const price = await vtPrice(env);
  const nm = `${from?.first_name || ""} ${from?.last_name || ""}`.trim() + (from?.username ? " @" + from.username : "");
  const r = await env.DB.prepare(`INSERT INTO orders (user, uname, price, status, created) VALUES (?,?,?,?,?)`).bind(chat, nm, price, "draft", Date.now()).run();
  await vtSet(env, chat, "who", r.meta.last_row_id);
  await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML",
    text: `🎥 <b>Xayrullo'dan shaxsiy video-tabrik!</b>\n\nXayrullo Akhmadjonov siz aytgan odamni ismi bilan video orqali tabriklaydi 🎬\n💰 Narxi: <b>${price} ⭐</b> (Telegram Stars)\n\n<b>1/3.</b> Kimni tabriklaymiz? Ismini yozing:`, reply_markup: vtCancelKb });
}
async function vtAskWish(env, chat) {
  await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `<b>3/3.</b> Qo'shimcha istaklaringiz bormi? Masalan: <i>"Aziz, sen eng zo'r do'stsan, 20 yoshing muborak!"</i>\n\nYozing yoki o'tkazib yuboring:`,
    reply_markup: { inline_keyboard: [[{ text: "⏭ O'tkazib yuborish", callback_data: "vtw" }], [{ text: "❌ Bekor qilish", callback_data: "vtx" }]] } });
}
async function vtInvoice(env, chat, oid) {
  const o = await env.DB.prepare(`SELECT * FROM orders WHERE id=?`).bind(oid).first();
  if (!o) return;
  await vtClear(env, chat);
  const desc = `Kimga: ${o.who}. ${o.occ || ""}${o.wish ? ". Istak: " + o.wish : ""}`.slice(0, 250);
  await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `📋 <b>Buyurtma #${o.id}</b>\n👤 Kimga: ${escHtml(o.who)}\n🎉 Munosabat: ${escHtml(o.occ || "—")}\n💬 Istak: ${escHtml(o.wish || "—")}\n\nTo'lovdan keyin video 1–3 kun ichida shu yerga keladi 👇` });
  const r = await tg(env, "sendInvoice", { chat_id: chat, title: "🎥 Video-tabrik", description: desc, payload: "vt_" + o.id, currency: "XTR", prices: [{ label: "Video-tabrik", amount: o.price }] });
  if (!r?.ok) await tg(env, "sendMessage", { chat_id: chat, text: "To'lov oynasini ochib bo'lmadi, birozdan keyin urinib ko'ring 🙏" });
}

// ---- Kod bilan video jadvali ----
let vidReady = false;
async function vidTable(env) {
  if (vidReady) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS vids (code INTEGER PRIMARY KEY AUTOINCREMENT, file_id TEXT, kind TEXT, title TEXT, views INTEGER NOT NULL DEFAULT 0, created INTEGER)`).run();
  vidReady = true;
}

// ---- Anonim xabarlar ----
const BOT_UN = (env) => env.BOT_USERNAME || "Xayrullo_akhmadjonov_bot";
const anonCode = (id) => "a_" + Number(id).toString(36);
const anonId = (code) => parseInt(code, 36);
const anonLink = (env, id) => `https://t.me/${BOT_UN(env)}?start=${anonCode(id)}`;
let anonReady = false;
async function anonTables(env) {
  if (anonReady || !env.DB) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS anon_state (chat INTEGER PRIMARY KEY, mode TEXT, target INTEGER, ref INTEGER, created INTEGER)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS anon_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, from_chat INTEGER, to_chat INTEGER, created INTEGER)").run();
  anonReady = true;
}
async function setAnon(env, chat, mode, target, ref = null) {
  await anonTables(env);
  await env.DB.prepare("INSERT OR REPLACE INTO anon_state (chat, mode, target, ref, created) VALUES (?,?,?,?,?)").bind(chat, mode, target, ref, Date.now()).run();
}
async function getAnon(env, chat) {
  if (!env.DB) return null;
  await anonTables(env);
  const r = await env.DB.prepare("SELECT * FROM anon_state WHERE chat=?").bind(chat).first();
  return r && Date.now() - r.created < 24 * 3600e3 ? r : null;
}
async function clearAnon(env, chat) { await anonTables(env); await env.DB.prepare("DELETE FROM anon_state WHERE chat=?").bind(chat).run(); }
async function showAnonLink(env, chat) {
  const link = anonLink(env, chat);
  const share = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent("💌 Menga anonim xabar yozing! Kimligingizni bilmayman 🤫");
  await tg(env, "sendMessage", {
    chat_id: chat, parse_mode: "HTML", disable_web_page_preview: true,
    text: `💌 <b>Anonim xabarlar</b>\n\nBu sizning shaxsiy havolangiz:\n${link}\n\nUni Instagram storis, Telegram yoki do'stlaringizga ulashing. Ular sizga <b>ismsiz</b> xabar yozadi — kimligini bilmaysiz 🤫\nXabarlarga javob ham qaytara olasiz.`,
    reply_markup: { inline_keyboard: [[{ text: "📤 Havolani ulashish", url: share }]] },
  });
}
async function promptAnonWrite(env, chat, target) {
  let name = "bu odam";
  const c = await tg(env, "getChat", { chat_id: target });
  if (c?.ok) name = c.result.first_name || name;
  await tg(env, "sendMessage", {
    chat_id: chat, parse_mode: "HTML",
    text: `✍️ <b>${escHtml(name)}</b>ga anonim xabar yozing.\n\nMatn, rasm, video yoki ovozli xabar yuborishingiz mumkin. U kimligingizni bilmaydi 🤫`,
    reply_markup: { inline_keyboard: [[{ text: "❌ Bekor qilish", callback_data: "x" }]] },
  });
}
// Holatdagi xabarni yetkazish (anonim xabar yoki javob)
async function deliverAnon(env, msg, st) {
  const chat = msg.chat.id;
  await anonTables(env);
  const r = await env.DB.prepare("INSERT INTO anon_msgs (from_chat, to_chat, created) VALUES (?,?,?)").bind(chat, st.target, Date.now()).run();
  const mid = r.meta?.last_row_id;
  const head = st.mode === "reply" ? "💬 Anonim xabaringizga javob keldi:" : "💌 Sizga yangi anonim xabar keldi:";
  const h = await tg(env, "sendMessage", { chat_id: st.target, text: head });
  const c = h?.ok ? await tg(env, "copyMessage", {
    chat_id: st.target, from_chat_id: chat, message_id: msg.message_id,
    reply_markup: { inline_keyboard: [[{ text: "↩️ Javob berish", callback_data: "r:" + mid }]] },
  }) : null;
  await clearAnon(env, chat);
  await tg(env, "sendMessage", {
    chat_id: chat,
    text: c?.ok ? "✅ Xabaringiz anonim tarzda yuborildi!" : "❌ Yuborilmadi — bu odam botni to'xtatgan bo'lishi mumkin.",
    reply_markup: { inline_keyboard: [[{ text: "💌 O'zimning anonim havolam", callback_data: "anon" }]] },
  });
}

// Qo'shiqni aniqlash (AudD). Kalit ixtiyoriy: Cloudflare'da AUDD_TOKEN
async function recognizeSong(env, mediaUrl) {
  try {
    const f = new FormData();
    f.append("url", mediaUrl); f.append("return", "deezer");
    if (env.AUDD_TOKEN) f.append("api_token", env.AUDD_TOKEN);
    const r = await fetch("https://api.audd.io/", { method: "POST", body: f });
    const d = await r.json();
    if (d?.status === "success" && d.result) return { artist: d.result.artist, title: d.result.title, preview: d.result.deezer?.preview || null };
    return d?.status === "error" ? { error: d.error?.error_message || "xato" } : null;
  } catch { return null; }
}
async function ytSearch(q) {
  try {
    const r = await fetch("https://www.youtube.com/results?hl=en&search_query=" + encodeURIComponent(q), {
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36", "accept-language": "en-US,en" },
    });
    const m = (await r.text()).match(/"videoId":"([\w-]{11})"/);
    return m ? m[1] : null;
  } catch { return null; }
}

async function onCallback(env, cq, origin) {
  const chat = cq.message?.chat?.id;
  const data = cq.data || "";
  await trackUser(env, cq.from).catch(() => {});
  const answer = (text, alert) => tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text, show_alert: !!alert });
  if (!chat) { await answer(); return; }
  const gameBtn = [{ text: "🎮 Xayrullo Coin o'ynash", web_app: { url: origin } }];

  if (/^rfx:\d+:\d+$/.test(data) && env.DB) {
    const admin = await getAdmin(env);
    if (String(cq.from.id) !== String(admin)) { await answer("Faqat admin uchun", true); return; }
    const [, id, target] = data.split(":").map(Number);
    await env.DB.prepare(`UPDATE users SET spent = ? - bal WHERE id=?`).bind(target, id).run();
    await answer("✅ Tuzatildi");
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML", text: (cq.message.text || "").slice(0, 3000) + `\n\n✅ Reyting endi: ${Number(target).toLocaleString("ru-RU")}` });
    return;
  }
  if ((/^gall:\d+$/.test(data) || data === "gno") && env.DB) {
    const admin = await getAdmin(env);
    if (String(cq.from.id) !== String(admin)) { await answer("Faqat admin uchun", true); return; }
    if (data === "gno") { await answer("Bekor qilindi"); await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, text: "❌ Bekor qilindi." }); return; }
    const n = Number(data.split(":")[1]);
    // Bir tugma ikki marta bosilsa ham bir marta beriladi
    const key = `gall_${cq.message.message_id}`;
    const lock = await env.DB.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, '1')`).bind(key).run();
    if (!lock.meta?.changes) { await answer("Allaqachon berilgan", true); return; }
    const r = await env.DB.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ?`).bind(n, n).run();
    await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('gift_bc', ?)`).bind(JSON.stringify({ n, c: 0, done: false, sent: 0, t: Date.now() })).run();
    globalThis.__gNext = 0;
    await answer("✅ Berildi");
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML", text: `✅ <b>${(r.meta?.changes || 0)} ta o'yinchiga +${n.toLocaleString("ru-RU")} tanga berildi!</b>\n\n📨 Hammaga xabar bo'laklab yuborilmoqda (bir necha daqiqa).` });
    return;
  }
  if (/^pl(ok|no):[0-9a-f]{32}$/.test(data) && env.DB) {
    await plTable(env.DB);
    const nonce = data.slice(5), f = cq.from || {};
    let txt;
    if (data.startsWith("plno")) { await env.DB.prepare(`DELETE FROM plog WHERE nonce=? AND uid IS NULL`).bind(nonce).run(); txt = "❌ Kirish bekor qilindi."; }
    else {
      const r = await env.DB.prepare(`UPDATE plog SET uid=?, info=? WHERE nonce=? AND uid IS NULL AND t > ?`).bind(f.id, JSON.stringify({ first_name: f.first_name, last_name: f.last_name, username: f.username }), nonce, Date.now() - 15 * 60e3).run();
      txt = r.meta?.changes ? "✅ <b>Kirish tasdiqlandi!</b>\n\nEndi Xayrullo Coin ilovasiga qayting — o'yin o'zi ochiladi 📱" : "⌛ Bu havola eskirgan yoki allaqachon ishlatilgan.";
    }
    await answer("OK");
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML", text: txt });
    return;
  }
  if (/^vchk:\d+$/.test(data)) {
    const g = await vgGet(env);
    if (!(await vgOk(env, g, cq.from.id))) { await answer("❌ Hali obuna bo'lmagansiz. Avval kanalga qo'shiling.", true); return; }
    await answer("✅ Rahmat!");
    try { await tg(env, "deleteMessage", { chat_id: chat, message_id: cq.message.message_id }); } catch {}
    await sendVid(env, chat, data.split(":")[1], gameBtn);
    return;
  }
  if (/^gx_(ok|no):[a-z0-9]+$/.test(data)) {
    const admin = await getAdmin(env);
    if (String(cq.from.id) !== String(admin)) { await answer("Faqat admin uchun", true); return; }
    const [, act, id] = data.match(/^gx_(ok|no):([a-z0-9]+)$/);
    const row = (await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind("gx_" + id).first())?.v;
    if (!row) { await answer("Bu so'rov allaqachon ko'rib chiqilgan", true); return; }
    const q = JSON.parse(row);
    if (act === "ok") {
      const g = await tg(env, "sendGift", { user_id: q.uid, gift_id: q.gift, text: "🎁 Xayrullo Coin: tangalaringiz sovg'aga almashtirildi!" });
      if (!g?.ok) { await answer("Yuborilmadi: " + String(g?.description || "botda Stars yetmaydi").slice(0, 150), true); return; }
    }
    const del = await env.DB.prepare(`DELETE FROM kv WHERE k=?`).bind("gx_" + id).run();
    if (!del.meta?.changes) { await answer("Allaqachon ko'rib chiqilgan", true); return; }
    await env.DB.prepare(`DELETE FROM kv WHERE k=?`).bind("gxp_" + q.uid).run();
    if (act === "no") {
      await env.DB.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(q.price, q.price, q.uid).run();
      await env.DB.prepare(`DELETE FROM kv WHERE k=?`).bind("gxu_" + q.uid + "_" + q.wk).run();
      await env.DB.prepare(`UPDATE kv SET v = MAX(0, CAST(v AS INTEGER) - 1) WHERE k=?`).bind("gxw_" + q.wk).run();
    }
    await tg(env, "sendMessage", { chat_id: q.uid, parse_mode: "HTML", text: act === "ok" ? `🎁 <b>Sovg'a yuborildi!</b>\n\n${q.emoji} profilingizga tushdi. Uni profilda saqlashingiz yoki Stars'ga aylantirishingiz mumkin.` : `❌ Almashtirish so'rovingiz rad etildi. ${q.price.toLocaleString("ru-RU")} tanga hisobingizga qaytarildi.` });
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML", text: (cq.message.text || "").slice(0, 3500) + (act === "ok" ? `\n\n✅ ${q.emoji} yuborildi` : "\n\n❌ Rad etildi, tanga qaytarildi") });
    await answer(act === "ok" ? "✅ Sovg'a yuborildi" : "Rad etildi");
    return;
  }
  if (/^dn_(ok|no):[a-z0-9]+$/.test(data)) {
    const admin = await getAdmin(env);
    if (String(cq.from.id) !== String(admin)) { await answer("Faqat admin uchun", true); return; }
    const [, act, id] = data.match(/^dn_(ok|no):([a-z0-9]+)$/);
    const del = await env.DB.prepare(`DELETE FROM kv WHERE k=? RETURNING v`).bind("don_" + id).first();
    if (!del?.v) { await answer("Bu donat allaqachon ko'rib chiqilgan", true); return; }
    const d = JSON.parse(del.v);
    await env.DB.prepare(`DELETE FROM kv WHERE k=?`).bind("donp_" + d.uid).run();
    if (act === "ok") await env.DB.prepare(`UPDATE users SET homiy_som = COALESCE(homiy_som, 0) + ? WHERE id=?`).bind(d.amount, d.uid).run();
    await tg(env, "sendMessage", { chat_id: d.uid, parse_mode: "HTML", text: act === "ok" ? `❤️ <b>Katta rahmat!</b>\n\n${d.amount.toLocaleString("ru-RU")} so'm qo'llab-quvvatlovingiz qabul qilindi. Endi siz <b>❤️ Homiysiz</b> — ismingiz Homiylar ro'yxatida va reytingda yurakcha bilan chiqadi.` : `❌ ${d.amount.toLocaleString("ru-RU")} so'mlik o'tkazma topilmadi. Agar haqiqatan o'tkazgan bo'lsangiz, chek rasmini shu botga yuboring.` });
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML", text: (cq.message.text || "").slice(0, 3500) + (act === "ok" ? "\n\n✅ Tasdiqlandi — Homiy belgisi berildi" : "\n\n❌ Rad etildi") });
    await answer(act === "ok" ? "✅ Homiy belgisi berildi" : "Rad etildi");
    return;
  }
  if (/^cp_(ok|no):\d+$/.test(data)) {
    const admin = await getAdmin(env);
    if (String(cq.from.id) !== String(admin)) { await answer("Faqat admin uchun", true); return; }
    await cpTables(env.DB);
    const [, act, idS] = data.match(/^cp_(ok|no):(\d+)$/), id = Number(idS);
    const o = await env.DB.prepare(`SELECT * FROM corders WHERE id=?`).bind(id).first();
    if (!o) { await answer("Topilmadi", true); return; }
    const r = await env.DB.prepare(`UPDATE corders SET status=? WHERE id=? AND status IN ('wait','sent','expired')`).bind(act === "ok" ? "paid" : "rejected", id).run();
    if (!r.meta?.changes) { await answer("Bu to'lov allaqachon ko'rib chiqilgan", true); return; }
    if (act === "ok") await env.DB.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(o.tilla * TILLA_RATE, o.tilla * TILLA_RATE, o.user).run();
    await tg(env, "sendMessage", { chat_id: o.user, parse_mode: "HTML", text: act === "ok" ? `✅ <b>To'lov tasdiqlandi!</b>\n\n🪙 +${(o.tilla * TILLA_RATE).toLocaleString("ru-RU")} tanga hisobingizga tushdi. Rahmat! 🎉` : `❌ To'lov #${o.id} (${o.amount.toLocaleString("ru-RU")} so'm) topilmadi.\n\nAgar pul o'tkazgan bo'lsangiz, chekni (skrinshot) shu botga yuboring.`, reply_markup: { inline_keyboard: [gameBtn] } });
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML", text: (cq.message.text || "").slice(0, 3500) + (act === "ok" ? `\n\n✅ Tasdiqlandi: +${(o.tilla * TILLA_RATE).toLocaleString("ru-RU")} tanga berildi` : "\n\n❌ Rad etildi") });
    await answer(act === "ok" ? "✅ Tilla berildi" : "Rad etildi");
    return;
  }
  if (data === "chk") {
    if (await isSubscribed(env, cq.from.id)) {
      await answer("✅ Rahmat!");
      try {
        const ap = await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind("arenap_" + chat).first();
        if (ap?.v) {
          await env.DB.prepare(`DELETE FROM kv WHERE k=?`).bind("arenap_" + chat).run();
          await arTables(env.DB);
          const arow = await env.DB.prepare(`SELECT * FROM arenas WHERE id=?`).bind(Number(ap.v)).first();
          await tg(env, "deleteMessage", { chat_id: chat, message_id: cq.message.message_id });
          await arInvite(env, chat, arow, origin);
          return;
        }
        const dp = await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind("duelp_" + chat).first();
        if (dp?.v) {
          await env.DB.prepare(`DELETE FROM kv WHERE k=?`).bind("duelp_" + chat).run();
          await duelTable(env.DB);
          const drow = await env.DB.prepare(`SELECT * FROM duels WHERE id=?`).bind(Number(dp.v)).first();
          await tg(env, "deleteMessage", { chat_id: chat, message_id: cq.message.message_id });
          await duelInvite(env, chat, drow, origin);
          return;
        }
      } catch {}
      const st = await getAnon(env, chat);
      if (st && st.mode === "write") {
        await tg(env, "deleteMessage", { chat_id: chat, message_id: cq.message.message_id });
        await promptAnonWrite(env, chat, st.target);
        return;
      }
      await tg(env, "editMessageText", {
        chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML",
        text: "✅ Rahmat! Endi botdan to'liq foydalanishingiz mumkin.\n\n📥 Menga Instagram, TikTok, YouTube yoki boshqa saytdagi video havolasini yuboring — videoni o'zim yuklab beraman.",
        reply_markup: { inline_keyboard: [gameBtn] },
      });
    } else await answer("Siz hali kanalga obuna bo'lmadingiz 🙂", true);
    return;
  }
  if (data === "bcoff" || data === "bcon") {
    const on = data === "bcon";
    try { await bcCols(env.DB); await env.DB.prepare(`UPDATE bot_users SET nb=? WHERE id=?`).bind(on ? 0 : 1, chat).run(); } catch {}
    await answer(on ? "🔔 Yoqildi" : "🔕 O'chirildi");
    await tg(env, "sendMessage", { chat_id: chat, text: on ? "🔔 Har kuni ertalab ob-havo va valyuta kursi yuboriladi." : "🔕 Kunlik xabar o'chirildi. Qayta yoqish uchun pastdagi tugmani bosing yoki /xabar deb yozing.", reply_markup: on ? undefined : { inline_keyboard: [[{ text: "🔔 Qayta yoqish", callback_data: "bcon" }]] } });
    return;
  }
  if (!(await isSubscribed(env, cq.from.id))) { await answer(); await askSubscribe(env, chat); return; }

  if (data === "anon") { await answer(); await showAnonLink(env, chat); return; }
  if (data === "vt") { await answer(); await vtBegin(env, chat, cq.from); return; }
  if (data === "ai") { await answer(); await aiStart(env, chat); return; }
  if (data === "aix") { await answer("Chiqildi"); await aiOff(env, chat); await tg(env, "sendMessage", { chat_id: chat, text: "👋 ChatGPT o'chirildi. Qayta yoqish: /ai" }); return; }
  if (data === "ainew") { await answer("Yangi suhbat"); if (await aiGet(env, chat)) await aiSet(env, chat, { t: Date.now(), h: [] }); await tg(env, "sendMessage", { chat_id: chat, text: "🧹 Yangi suhbat boshlandi. Savolingizni yozing!", reply_markup: aiKb }); return; }
  if (data === "loc") {
    await answer();
    await tg(env, "sendMessage", { chat_id: chat, text: "📍 Viloyatingizni tanlang:", reply_markup: regKb() });
    return;
  }
  if (/^rg:\d+$/.test(data)) {
    const r = Number(data.slice(3)); if (!UZ[r]) { await answer(); return; }
    await answer();
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, text: `📍 ${UZ[r][0]} — tumaningizni (shahringizni) tanlang:`, reply_markup: tumKb(r) });
    return;
  }
  if (/^tm:\d+:\d+$/.test(data)) {
    const [, r, t] = data.split(":").map(Number); if (!UZ[r] || !UZ[r][3][t]) { await answer(); return; }
    try { await trackUser(env, cq.from); await locCols(env.DB); await env.DB.prepare(`UPDATE bot_users SET reg=?, tum=? WHERE id=?`).bind(r, t, chat).run(); } catch {}
    await answer("✅ Saqlandi");
    await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, text: `✅ Hududingiz: ${UZ[r][0]}, ${UZ[r][3][t]}\n\nEndi har kuni ertalab shu yerning ob-havosini yuboraman ☀️` });
    const w = await weatherMsg(env, chat);
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: w.text, reply_markup: w.kb });
    return;
  }
  if (data === "wxuz" || /^wx:\d$/.test(data)) {
    await answer();
    if (data === "wxuz") { const o = await uzOverview(env); await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: o || "🌤 Ob-havo ma'lumotini hozir olib bo'lmadi.", reply_markup: { inline_keyboard: [[{ text: "📍 Hududni tanlash", callback_data: "loc" }]] } }); return; }
    const w = await weatherMsg(env, chat);
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: w.text, reply_markup: w.kb });
    return;
  }
  if (data === "kurs") {
    await answer(); const t = await kursMsg(env);
    const kb = { inline_keyboard: [[{ text: "🔄 Yangilash", callback_data: "kurs" }]] };
    if (cq.message?.text && /Valyuta kursi/.test(cq.message.text) && !/Xayrli tong/.test(cq.message.text)) { if (cq.message.text.trim() !== t.replace(/<[^>]+>/g, "").trim()) await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, parse_mode: "HTML", text: t, reply_markup: kb }); }
    else await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: t, reply_markup: kb });
    return;
  }
  if (data === "vtx") { await answer("Bekor qilindi"); await vtClear(env, chat); await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, text: "❌ Buyurtma bekor qilindi." }); return; }
  if (data.startsWith("vto:") || data === "vtw") {
    const st = await vtState(env, chat);
    if (!st) { await answer("Buyurtma eskirgan, qaytadan boshlang", true); return; }
    await answer();
    if (data.startsWith("vto:")) {
      await env.DB.prepare(`UPDATE orders SET occ=? WHERE id=?`).bind(VT_OCC[Number(data.slice(4))] || "", st.oid).run();
      await vtSet(env, chat, "wish", st.oid); await vtAskWish(env, chat);
    } else await vtInvoice(env, chat, st.oid);
    return;
  }
  if (data === "x") { await answer("Bekor qilindi"); await clearAnon(env, chat); await tg(env, "editMessageText", { chat_id: chat, message_id: cq.message.message_id, text: "❌ Bekor qilindi." }); return; }
  if (data.startsWith("r:")) {
    await anonTables(env);
    const m = await env.DB.prepare("SELECT * FROM anon_msgs WHERE id=?").bind(Number(data.slice(2))).first();
    if (!m || m.to_chat !== chat) { await answer("Bu xabar topilmadi", true); return; }
    await setAnon(env, chat, "reply", m.from_chat, m.id);
    await answer();
    await tg(env, "sendMessage", { chat_id: chat, text: "✍️ Javobingizni yozing — u anonim tarzda yetkaziladi.", reply_markup: { inline_keyboard: [[{ text: "❌ Bekor qilish", callback_data: "x" }]] } });
    return;
  }

  const [kind, idStr] = data.split(":");
  const row = idStr ? await getMedia(env, Number(idStr)) : null;
  if (!row) { await answer("Bu video eskirgan, havolani qaytadan yuboring", true); return; }

  if (kind === "a") { // MP3 yuklash
    await answer("🎵 Musiqa tayyorlanmoqda…");
    await tg(env, "sendChatAction", { chat_id: chat, action: "upload_voice" });
    const title = row.song || row.title || "Musiqa";
    let sent = row.audio ? await tg(env, "sendAudio", { chat_id: chat, audio: row.audio, title: title.slice(0, 60), caption: "🎵 @Xayrullo_akhmadjonov_bot" }) : null;
    if (!sent?.ok) sent = await tg(env, "sendAudio", { chat_id: chat, audio: row.video, title: title.slice(0, 60), caption: "🎵 @Xayrullo_akhmadjonov_bot" });
    if (!sent?.ok) await tg(env, "sendMessage", { chat_id: chat, text: "Bu videodan musiqani alohida olib bo'lmadi 😔\n🔎 «Qo'shiqni topish» tugmasini bosing — qo'shiqni aniqlab, to'liq versiyasini yuboraman.", reply_markup: { inline_keyboard: [[{ text: "🔎 Qo'shiqni topish", callback_data: "s:" + row.id }]] } });
    return;
  }
  if (kind === "s") { // Qo'shiqni topish
    await answer("🔎 Qo'shiq qidirilmoqda…");
    await tg(env, "sendChatAction", { chat_id: chat, action: "typing" });
    const song = await recognizeSong(env, row.video);
    if (!song || song.error) {
      await tg(env, "sendMessage", { chat_id: chat, text: song?.error ? "Hozir qo'shiq topish xizmati band 😔 Birozdan keyin urinib ko'ring." : "Bu videodagi qo'shiq topilmadi 😔 Videoda musiqa aniq eshitilishi kerak." });
      return;
    }
    const name = `${song.artist} — ${song.title}`;
    await env.DB.prepare("UPDATE media SET song=? WHERE id=?").bind(name, row.id).run();
    const rows = [[{ text: "📥 To'liq qo'shiqni yuklash", callback_data: "f:" + row.id }]];
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `🎵 Topildi!\n\n<b>${escHtml(song.artist)}</b> — ${escHtml(song.title)}`, reply_markup: { inline_keyboard: rows } });
    return;
  }
  if (kind === "f") { // To'liq qo'shiq
    if (!row.song) { await answer("Avval qo'shiqni toping", true); return; }
    await answer("📥 Qo'shiq yuklanmoqda…");
    await tg(env, "sendChatAction", { chat_id: chat, action: "upload_voice" });
    const vid = await ytSearch(row.song);
    const m = vid ? await fetchMedia(env, "https://www.youtube.com/watch?v=" + vid) : null;
    const [artist, ...rest] = row.song.split(" — ");
    const meta = { performer: artist, title: rest.join(" — ") || row.song, caption: "🎵 @Xayrullo_akhmadjonov_bot" };
    let sent = m?.audio ? await tg(env, "sendAudio", { chat_id: chat, audio: m.audio, ...meta }) : null;
    if (!sent?.ok && m?.url) sent = await tg(env, "sendAudio", { chat_id: chat, audio: m.url, ...meta });
    if (!sent?.ok) {
      const q = encodeURIComponent(row.song);
      await tg(env, "sendMessage", { chat_id: chat, text: `«${row.song}» qo'shig'ini avtomatik yuklab bo'lmadi 😔 Mana qidiruv havolalari:`, reply_markup: { inline_keyboard: [[{ text: "▶️ YouTube'da", url: "https://www.youtube.com/results?search_query=" + q }], [{ text: "🎧 Yandex Musiqa", url: "https://music.yandex.ru/search?text=" + q }]] } });
    }
    return;
  }
  await answer();
}

const webhookSecret = async (env) => hex(await hmac(env.BOT_TOKEN, "xayrullo-webhook")).slice(0, 40);

async function onTelegram(request, env, origin) {
  if (request.headers.get("x-telegram-bot-api-secret-token") !== (await webhookSecret(env))) return new Response("no", { status: 403 });
  let up;
  try { up = await request.json(); } catch { return new Response("ok"); }
  if (up.pre_checkout_query && /^st_/.test(up.pre_checkout_query.invoice_payload || "")) {
    const q = up.pre_checkout_query, m = /^st_(\w+?)_(\d+)$/.exec(q.invoice_payload || ""), it = m && STAR_ITEMS[m[1]];
    const ok = !!it && it.stars === q.total_amount && q.currency === "XTR" && String(q.from?.id) === m[2];
    await tg(env, "answerPreCheckoutQuery", ok ? { pre_checkout_query_id: q.id, ok: true } : { pre_checkout_query_id: q.id, ok: false, error_message: "Xarid topilmadi. Qaytadan urinib ko'ring." });
    return new Response("ok");
  }
  if (up.pre_checkout_query) {
    const q = up.pre_checkout_query, m = /^vt_(\d+)$/.exec(q.invoice_payload || "");
    let ok = false;
    if (m && env.DB) { await vtTables(env); const o = await env.DB.prepare(`SELECT * FROM orders WHERE id=?`).bind(Number(m[1])).first(); ok = !!o && o.status === "draft" && o.price === q.total_amount; }
    await tg(env, "answerPreCheckoutQuery", ok ? { pre_checkout_query_id: q.id, ok: true } : { pre_checkout_query_id: q.id, ok: false, error_message: "Buyurtma topilmadi yoki eskirgan. Qaytadan /tabrik bosing." });
    return new Response("ok");
  }
  if (up.my_chat_member && env.DB) {
    const m = up.my_chat_member, c = m.chat, admin = await getAdmin(env);
    if (c.type === "channel" && m.new_chat_member?.status === "administrator" && admin && String(m.from?.id) === String(admin)) {
      const old = (await vgGet(env)) || {};
      await vgSet(env, { ...old, id: c.id, title: c.title || "", on: true, link: old.link || (c.username ? "https://t.me/" + c.username : "https://t.imem.me/kiynochalar?inv=fIrjwg7oIIqvj9eZ") });
      await tg(env, "sendMessage", { chat_id: admin, parse_mode: "HTML", text: `✅ <b>${escHtml(c.title || "Kanal")}</b> ulandi!\n\nEndi kod bilan video olishdan oldin shu kanalga obuna tekshiriladi.\n\nObuna havolasini o'rnating:\n<code>/obuna https://t.me/+...</code>\nO'chirish: /obunaoff` });
    }
    return new Response("ok");
  }
  if (up.callback_query) { await onCallback(env, up.callback_query, origin); return new Response("ok"); }
  const msg = up.message;
  if (!msg || !msg.chat || msg.chat.type !== "private") return new Response("ok");
  const chat = msg.chat.id;
  const text = (msg.text || msg.caption || "").trim();
  if (msg.successful_payment && /^st_/.test(msg.successful_payment.invoice_payload || "")) {
    const sp = msg.successful_payment, m = /^st_(\w+?)_(\d+)$/.exec(sp.invoice_payload), it = m && STAR_ITEMS[m[1]], uid = m ? Number(m[2]) : 0;
    if (it && env.DB) {
      const dup = await env.DB.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)`).bind("pay_" + sp.telegram_payment_charge_id, JSON.stringify({ uid, item: m[1], stars: sp.total_amount, t: Date.now() })).run();
      if (dup.meta?.changes) {
        await grantStarItem(env.DB, uid, m[1]);
        if (it.donate) await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `❤️ <b>Katta rahmat!</b>\n\n${sp.total_amount} ⭐ qo'llab-quvvatlovingiz qabul qilindi. Endi siz <b>❤️ Homiysiz</b> — ismingiz Homiylar ro'yxatida va reytingda yurakcha bilan chiqadi.` });
        else await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `✅ <b>Rahmat!</b> ${it.title} ${it.tilla ? "hisobingizga tushdi" : "faollashdi"} 🎉\n\nO'yinni ochib ko'ring!`, reply_markup: { inline_keyboard: [[{ text: "🎮 O'yinni ochish", web_app: { url: origin } }]] } });
        const admin = await getAdmin(env);
        if (admin) await tg(env, "sendMessage", { chat_id: admin, text: `⭐ Yangi xarid: ${it.title} — ${sp.total_amount} ⭐\n👤 ${msg.from?.first_name || ""} (id:${uid})` });
      }
    }
    return new Response("ok");
  }
  if (msg.successful_payment) {
    const sp = msg.successful_payment, m = /^vt_(\d+)$/.exec(sp.invoice_payload || "");
    if (m && env.DB) {
      await vtTables(env);
      await env.DB.prepare(`UPDATE orders SET status='paid', charge=? WHERE id=?`).bind(sp.telegram_payment_charge_id, Number(m[1])).run();
      const o = await env.DB.prepare(`SELECT * FROM orders WHERE id=?`).bind(Number(m[1])).first();
      await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `✅ <b>To'lov qabul qilindi!</b> Buyurtma #${o.id}\n\nXayrullo videoni tayyorlab, 1–3 kun ichida shu yerga yuboradi 🎬 Rahmat!` });
      const admin = await getAdmin(env);
      if (admin) await tg(env, "sendMessage", { chat_id: admin, parse_mode: "HTML",
        text: `🎥 <b>Yangi video-tabrik buyurtma #${o.id}</b> (${o.price} ⭐ to'landi)\n\n👤 Kimga: <b>${escHtml(o.who)}</b>\n🎉 Munosabat: ${escHtml(o.occ || "—")}\n💬 Istak: ${escHtml(o.wish || "—")}\n🙋 Buyurtmachi: ${escHtml(o.uname || "—")}\n\n👉 Tayyor videoni <b>shu xabarga javob (Ответить)</b> qilib yuboring — bot uni buyurtmachiga yetkazadi.\nQaytarish: /refund ${o.id}` });
    }
    return new Response("ok");
  }
  const gameBtn = [{ text: "🎮 Xayrullo Coin o'ynash", web_app: { url: origin } }];
  const chanBtn = env.CHANNEL && /^@/.test(env.CHANNEL) ? [{ text: "📢 Kanalga obuna", url: `https://t.me/${env.CHANNEL.slice(1)}` }] : null;

  const admin = await getAdmin(env);
  await trackUser(env, msg.from).catch(() => {});
  const isAdmin = admin && String(chat) === admin;

  if (/^\/stat\b/.test(text)) {
    if (isAdmin) await sendStats(env, chat);
    else await tg(env, "sendMessage", { chat_id: chat, text: "Bu buyruq faqat bot egasi uchun 🙂" });
    return new Response("ok");
  }
  if (/^\/refinfo\b/.test(text) && isAdmin) { await refInfo(env, chat, origin); return new Response("ok"); }
  if (/^\/id\b/.test(text)) {
    await tg(env, "sendMessage", { chat_id: chat, text: `Sizning ID raqamingiz: ${chat}` });
    return new Response("ok");
  }
  // Admin xabarga "Javob berish" (reply) qilsa — javob o'sha odamga boradi
  if (isAdmin && msg.reply_to_message && /buyurtma #(\d+)/.test(msg.reply_to_message.text || "")) {
    await vtTables(env);
    const oid = Number(/buyurtma #(\d+)/.exec(msg.reply_to_message.text)[1]);
    const o = await env.DB.prepare(`SELECT * FROM orders WHERE id=?`).bind(oid).first();
    if (!o) { await tg(env, "sendMessage", { chat_id: chat, text: "Buyurtma topilmadi" }); return new Response("ok"); }
    await tg(env, "sendMessage", { chat_id: o.user, parse_mode: "HTML", text: `🎉 <b>Video-tabrikingiz tayyor!</b> (buyurtma #${o.id} — ${escHtml(o.who)} uchun)` });
    const r = await tg(env, "copyMessage", { chat_id: o.user, from_chat_id: chat, message_id: msg.message_id });
    if (r?.ok) await env.DB.prepare(`UPDATE orders SET status='done' WHERE id=?`).bind(oid).run();
    await tg(env, "sendMessage", { chat_id: chat, reply_to_message_id: msg.message_id, text: r?.ok ? `✅ #${oid} buyurtmachiga yuborildi` : "❌ Yuborilmadi (buyurtmachi botni to'xtatgan bo'lishi mumkin)" });
    return new Response("ok");
  }
  // 🎁 Promo: har kim botga "/tanga 100000000" deb yozsa — bir marta 100 mln tanga (reytingni oshirmaydi)
  // 🎁 Promo aksiyasi tugagan: hech kimga bonus berilmaydi
  if (!isAdmin && /^\/tanga\b/.test(text)) {
    await tg(env, "sendMessage", { chat_id: chat, text: "🎁 Tanga sovg'a qilish aksiyasi tugadi. Tangani o'yinda bosib, kartalar, bank va o'yinlar orqali yig'ing 🙂", reply_markup: { inline_keyboard: [gameBtn] } });
    return new Response("ok");
  }
  if (false && !isAdmin && env.DB && /^\/tanga\b/.test(text)) {
    const n = Number((text.replace(/^\/\S+/, "").match(/\d/g) || []).join(""));
    const PROMO = 100000000, PROMO_B = 1000000000;
    if (n === PROMO_B) { // 💎 1 milliard — har bir odamga faqat 1 marta
      const uid1 = msg.from?.id || chat;
      if (!(await env.DB.prepare(`SELECT 1 FROM users WHERE id=?`).bind(uid1).first())) await login(env.DB, { user: msg.from, start: "" });
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
      const lk = await env.DB.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)`).bind("promo1b_" + uid1, String(Date.now())).run();
      if (!lk.meta?.changes) { await tg(env, "sendMessage", { chat_id: chat, text: "✅ Siz 1 milliardlik sovg'ani allaqachon olgansiz. U faqat 1 marta beriladi 🙂", reply_markup: { inline_keyboard: [gameBtn] } }); return new Response("ok"); }
      await env.DB.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(PROMO_B, PROMO_B, uid1).run();
      await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: "💎 <b>Tabriklaymiz!</b>\n\nHisobingizga <b>+1 000 000 000</b> tanga tushdi 🪙\n\nBu sovg'a faqat 1 marta beriladi. O'yinni ochib ishlating!", reply_markup: { inline_keyboard: [gameBtn] } });
      return new Response("ok");
    }
    if (n !== PROMO) { await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: "🎁 Sovg'a olish uchun aynan shunday yozing:\n<code>/tanga 100000000</code> — 100 million (15 martagacha)\n<code>/tanga 1000000000</code> — 1 milliard (1 marta)" }); return new Response("ok"); }
    const uid = msg.from?.id || chat;
    if (!(await env.DB.prepare(`SELECT 1 FROM users WHERE id=?`).bind(uid).first())) await login(env.DB, { user: msg.from, start: "" });
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    // Har bir odam 15 marta oladi: hisoblagich kv'da "n:K" (eski yozuvlar 1 marta deb hisoblanadi)
    const pk = "promo100_" + uid, MAXP = 15, cntSql = `CASE WHEN v LIKE 'n:%' THEN CAST(substr(v, 3) AS INTEGER) ELSE 1 END`;
    let lock = await env.DB.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, 'n:1')`).bind(pk).run();
    if (!lock.meta?.changes) lock = await env.DB.prepare(`UPDATE kv SET v = 'n:' || (${cntSql} + 1) WHERE k=? AND ${cntSql} < ?`).bind(pk, MAXP).run();
    if (!lock.meta?.changes) { await tg(env, "sendMessage", { chat_id: chat, text: `✅ Siz bu sovg'ani ${MAXP} marta olib bo'lgansiz. Har bir odam faqat ${MAXP} marta oladi 🙂`, reply_markup: { inline_keyboard: [gameBtn] } }); return new Response("ok"); }
    const nth = Number(String((await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind(pk).first())?.v || "n:1").slice(2)) || 1;
    await env.DB.prepare(`UPDATE users SET bal = bal + ?, spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(PROMO, PROMO, uid).run();
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `🎉 <b>Tabriklaymiz!</b>\n\nHisobingizga <b>+100 000 000</b> tanga tushdi 🪙\n\n${nth < MAXP ? `🔁 Bu ${nth}-sovg'angiz. Yana ${MAXP - nth} marta olishingiz mumkin — shu buyruqni qayta yozing!` : `Bu sizning ${MAXP}-, oxirgi sovg'angiz edi.`}\n\nO'yinni ochib ishlating!`, reply_markup: { inline_keyboard: [gameBtn] } });
    return new Response("ok");
  }
  if (isAdmin && env.DB && /^\/reyting\b/.test(text)) {
    const say = (t, kb) => tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: t, ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });
    const f = (x) => Number(x || 0).toLocaleString("ru-RU");
    const promoOf = async (id) => { const v = (await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind("promo100_" + id).first().catch(() => null))?.v; return v ? (/^n:\d+$/.test(v) ? Number(v.slice(2)) : 1) : 0; };
    const tk = text.replace(/^\/\S+/, "").replace(/id\s*:?/gi, " ").trim().split(/\s+/).filter(Boolean);
    if (!tk.length) {
      const top = (await env.DB.prepare(`SELECT id, name, bal + COALESCE(spent, 0) AS sc FROM users ORDER BY sc DESC LIMIT 10`).all()).results || [];
      const L = [];
      for (const [i, u] of top.entries()) { const pc = await promoOf(u.id); L.push(`${i + 1}. ${escHtml(u.name || "—")} — <b>${f(u.sc)}</b>\n    ID: <code>${u.id}</code>${pc ? ` · 🎁 promo ${pc} marta` : ""}`); }
      await say("🏆 <b>Reyting (TOP-10)</b>\n\n" + L.join("\n") + "\n\nTekshirish: <code>/reyting ID</code>\nQo'lda qo'yish: <code>/reyting ID 1000000</code>");
      return new Response("ok");
    }
    const id = Number(tk[0]);
    const u = await env.DB.prepare(`SELECT id, name, bal, spent FROM users WHERE id=?`).bind(id).first();
    if (!u) { await say("❌ Bunday ID topilmadi. Ro'yxat: /reyting"); return new Response("ok"); }
    if (tk.length >= 2) {
      const target = Number(tk.slice(1).join("").replace(/\D/g, ""));
      await env.DB.prepare(`UPDATE users SET spent = ? - bal WHERE id=?`).bind(target, id).run();
      await say(`✅ ${escHtml(u.name || "—")}: reyting endi <b>${f(target)}</b>\n(balansiga tegilmadi: ${f(u.bal)} tanga)`);
      return new Response("ok");
    }
    const pc = await promoOf(id), pb = (await env.DB.prepare(`SELECT 1 FROM kv WHERE k=?`).bind("promo1b_" + id).first().catch(() => null)) ? 1 : 0, sc = u.bal + (u.spent || 0), fixed = Math.max(0, sc - pc * 100000000 - pb * 1000000000);
    await say(`👤 <b>${escHtml(u.name || "—")}</b> (ID <code>${id}</code>)\n\n🏆 Reyting: <b>${f(sc)}</b>\n🪙 Balans: ${f(u.bal)}\n🎁 Promo olgan: ${pc} marta (${f(pc * 100000000)})${pb ? "\n💎 1 milliardlik promo: olgan" : ""}`,
      [...((pc || pb) && sc > fixed ? [[{ text: `➖ Promo'ni ayirish → ${f(fixed)}`, callback_data: `rfx:${id}:${fixed}` }]] : []), [{ text: "⬇️ Reytingni 0 qilish", callback_data: `rfx:${id}:0` }]]);
    return new Response("ok");
  }
  if (isAdmin && env.DB && /^\/tangahammaga\b/.test(text)) {
    const n = Number((text.replace(/^\/\S+/, "").match(/\d/g) || []).join(""));
    if (!(n >= 1 && n <= 1e10)) { await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: "Format: <code>/tangahammaga 1000000</code>\n\nHar bir o'yinchiga shu miqdorda tanga beriladi (reytingni oshirmaydi) va hammaga xabar boradi." }); return new Response("ok"); }
    const cnt = (await env.DB.prepare(`SELECT COUNT(*) AS c FROM users`).first())?.c || 0;
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `🎁 <b>Hamma o'yinchiga +${n.toLocaleString("ru-RU")} tanga</b>\n\n👥 O'yinchilar: ${cnt} ta\n\nTasdiqlaysizmi? Bu ortga qaytarilmaydi.`, reply_markup: { inline_keyboard: [[{ text: "✅ Ha, hammaga berish", callback_data: "gall:" + n }], [{ text: "❌ Bekor", callback_data: "gno" }]] } });
    return new Response("ok");
  }
  if (isAdmin && env.DB && /^\/(tanga)\b/.test(text)) {
    const isT = /^\/tilla/.test(text);
    const tk = text.replace(/^\/\S+/, "").trim().split(/\s+/).filter((x) => /^-?\d+$/.test(x));
    const who = Number(chat), n = Number(tk.join("")); // faqat adminning o'ziga

    if (!n || Math.abs(n) > (isT ? 1e6 : 1e12)) {
      await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `Format:\n<code>/${isT ? "tilla 50" : "tanga 1000000"}</code> — faqat o'zingizga\n\nℹ️ Bu tanga reytingni oshirmaydi (adolat uchun).` });
      return new Response("ok");
    }
    const r = isT
      ? await env.DB.prepare(`UPDATE users SET tilla = MAX(0, COALESCE(tilla, 0) + ?) WHERE id=?`).bind(n, who).run()
      : await env.DB.prepare(`UPDATE users SET bal = MAX(0, bal + ?), spent = COALESCE(spent, 0) - ? WHERE id=?`).bind(n, n, who).run();
    const u2 = await env.DB.prepare(`SELECT name, bal, tilla FROM users WHERE id=?`).bind(who).first();
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: r.meta?.changes ? `✅ ${escHtml(u2?.name || String(who))}: ${n > 0 ? "+" : ""}${n.toLocaleString("ru-RU")} ${isT ? "🟡 tilla" : "tanga"}\n\nHozir: ${Number(u2?.bal || 0).toLocaleString("ru-RU")} tanga · ${u2?.tilla || 0} tilla\n\nO'yinni yopib qayta oching.` : "❌ O'yinchi topilmadi. Avval o'yinni bir marta ochgan bo'lsin." });
    return new Response("ok");
  }
  if (isAdmin && env.DB && /^\/(karta|kartaoff|tolovlar)\b/.test(text)) {
    await cpTables(env.DB);
    const say = (t) => tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: t });
    if (/^\/kartaoff/.test(text)) { await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('pay_card', 'off')`).run(); await say("⛔ Karta orqali to'lov o'chirildi."); return new Response("ok"); }
    if (/^\/tolovlar/.test(text)) {
      const l = (await env.DB.prepare(`SELECT * FROM corders WHERE status IN ('sent','paid','rejected') ORDER BY id DESC LIMIT 15`).all()).results || [];
      await say(l.length ? "💳 <b>Oxirgi to'lovlar:</b>\n\n" + l.map((o) => `#${o.id} · ${o.amount.toLocaleString("ru-RU")} so'm · ${o.tilla} 🟡 · id:${o.user} · ${o.status === "paid" ? "✅" : o.status === "sent" ? "⏳ tekshirilmagan" : "❌"}`).join("\n") : "Hali to'lov yo'q");
      return new Response("ok");
    }
    const p = text.replace(/^\/karta\s*/, "").split("|").map((x) => x.trim());
    const num = (p[0] || "").replace(/\D/g, "");
    if (num.length !== 16 || !p[1]) {
      const c = await cpCard(env.DB);
      await say((c ? `💳 Hozirgi karta: <code>${escHtml(c.num)}</code> · ${escHtml(c.name)}\n\n` : "Karta hali kiritilmagan.\n\n") + "Kiritish: <code>/karta 8600 1234 5678 9012 | Ism F.</code>\nO'chirish: /kartaoff\nTo'lovlar ro'yxati: /tolovlar");
      return new Response("ok");
    }
    const c = { num: num.replace(/(\d{4})(?=\d)/g, "$1 "), name: p[1].slice(0, 40) };
    await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('pay_card', ?)`).bind(JSON.stringify(c)).run();
    await say(`✅ Karta saqlandi: <code>${escHtml(c.num)}</code> · ${escHtml(c.name)}\n\nEndi o'yinda Do'kon → 🟡 Tilla → 💳 Karta orqali bo'limi ochiladi. Har bir to'lovda sizga ✅/❌ tugmali xabar keladi.`);
    return new Response("ok");
  }
  if (isAdmin && /^\/(tilla|lot|lotlar|lotbekor|sovgalar|lotnamuna|karta|kartaoff)\b/.test(text)) {
    await tg(env, "sendMessage", { chat_id: chat, text: "ℹ️ Tilla, auksion va karta orqali to'lov o'yindan olib tashlangan. Tanga endi faqat o'yin ichida ishlaydi.\n\nKutilayotgan eski to'lovlar: /tolovlar" });
    return new Response("ok");
  }
  if (false && isAdmin && env.DB && /^\/(lot|lotlar|lotbekor|sovgalar|lotnamuna)\b/.test(text)) {
    await aucTables(env.DB);
    const say = (t) => tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: t });
    if (/^\/lotnamuna/.test(text)) {
      const days = Math.min(30, Math.max(1, Number((text.match(/\d+/) || [])[0]) || 3));
      const now0 = Date.now(), L = [];
      for (const [i, [e, t, st, price, wn]] of LOT_PRESET.entries()) {
        const ex = await env.DB.prepare(`SELECT 1 FROM lots WHERE status='open' AND title=?`).bind(t).first();
        if (ex) continue;
        await env.DB.prepare(`INSERT INTO lots (title, emoji, gift, winners, minbid, ends, status, created, rep) VALUES (?,?,?,?,?,?,?,?,?)`).bind(t, e, `auto:${st}:${e}`, wn, price, now0 + days * 86400e3 + i * 3 * 3600e3, "open", now0, days).run();
        L.push(`${e} ${t} — ${price} 🟡 · ${wn} g'olib (Telegram'da ${st} ⭐)`);
      }
      await say(L.length ? `✅ <b>${L.length} ta auksion ochildi</b> (${days} kun, tugagach o'zi qayta ochiladi):\n\n${L.join("\n")}\n\n🤖 G'oliblarga bot sovg'ani o'zi yuboradi — buning uchun bot hisobida ⭐ Stars bo'lishi kerak.` : "Bu auksionlar allaqachon ochiq ✅ (/lotlar)");
      return new Response("ok");
    }
    if (/^\/sovgalar/.test(text)) {
      const g = await tg(env, "getAvailableGifts", {});
      const L = (g?.result?.gifts || []).slice(0, 40).map((x) => `${x.sticker?.emoji || "🎁"} ${x.star_count} ⭐ — <code>${x.id}</code>`);
      await say(L.length ? "🎁 <b>Bot yubora oladigan sovg'alar</b> (ID'ni nusxalab /lot'ga qo'shing):\n\n" + L.join("\n") : "Sovg'alar ro'yxatini olib bo'lmadi");
      return new Response("ok");
    }
    if (/^\/lotlar/.test(text)) {
      const l = (await env.DB.prepare(`SELECT l.*, (SELECT COUNT(*) FROM bids b WHERE b.lot=l.id) AS n FROM lots l WHERE status='open' ORDER BY ends`).all()).results || [];
      await say(l.length ? "🔨 <b>Ochiq auksionlar:</b>\n\n" + l.map((x) => `#${x.id} ${escHtml(x.emoji + " " + x.title)} · ${x.winners} g'olib · ${x.n} ta tikish · tugaydi ${tashTime(x.ends)}${x.gift ? " · 🤖 avtomatik" : " · ✋ qo'lda"}`).join("\n") + "\n\nBekor qilish: <code>/lotbekor ID</code>" : "Ochiq auksion yo'q");
      return new Response("ok");
    }
    if (/^\/lotbekor/.test(text)) {
      const id = Number((text.match(/\d+/) || [])[0]);
      const r = await env.DB.prepare(`UPDATE lots SET status='cancel' WHERE id=? AND status='open'`).bind(id).run();
      if (r.meta?.changes) await env.DB.prepare(`UPDATE users SET tilla = tilla + (SELECT amount FROM bids WHERE lot=? AND user=users.id) WHERE id IN (SELECT user FROM bids WHERE lot=?)`).bind(id, id).run();
      await say(r.meta?.changes ? `↩️ #${id} bekor qilindi, tikilgan tillalar qaytarildi.` : "Topilmadi");
      return new Response("ok");
    }
    // /lot 🧸 Ayiqcha | 10 | 15 | 7 | gift_id  (narx tillada)
    const p = text.replace(/^\/lot\s*/, "").split("|").map((x) => x.trim());
    const winners = Number(p[1]), minbid = Number(String(p[2] || "").replace(/\D/g, "")), days = Number(p[3]);
    if (!p[0] || !(winners >= 1 && winners <= 100) || !(minbid >= 1) || !(days > 0 && days <= 60)) {
      await say("Format:\n<code>/lot 🧸 Ayiqcha | 10 | 15 | 7</code>\n(nom | g'oliblar soni | boshlang'ich narx (tilla) | necha kun)\n\n📸 Rasm qo'shish: rasmni yuborib, izohiga shu buyruqni yozing.\n🎁 Tayyor to'plam: /lotnamuna\n\nBot o'zi yuborishi uchun oxiriga sovg'a ID'sini qo'shing: <code>| 5170233102089322756</code>\nID'lar: /sovgalar");
      return new Response("ok");
    }
    const m = p[0].match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
    const emoji = m ? m[1] : "🎁", title = (m ? m[2] : p[0]).slice(0, 40) || "Sovg'a";
    const photo = msg.photo?.length ? msg.photo[msg.photo.length - 1].file_id : null;
    const r = await env.DB.prepare(`INSERT INTO lots (title, emoji, gift, winners, minbid, ends, status, created, img) VALUES (?,?,?,?,?,?,?,?,?)`).bind(title, emoji, p[4] || null, winners, minbid, Date.now() + days * 86400e3, "open", Date.now(), photo).run();
    await say(`✅ Auksion #${r.meta.last_row_id} ochildi!\n\n${escHtml(emoji + " " + title)}\n🏆 ${winners} g'olib · boshlang'ich ${minbid} 🟡 tilla\n⏰ Tugaydi: ${tashTime(Date.now() + days * 86400e3)}\n${p[4] ? "🤖 G'oliblarga bot o'zi yuboradi (bot hisobida Stars bo'lsin)" : "✋ G'oliblar ro'yxati sizga keladi — qo'lda yuborasiz"}`);
    return new Response("ok");
  }
  if (isAdmin && env.DB && /^\/koef\b/.test(text)) {
    await bashTables(env.DB);
    const mk = text.match(/^\/koef\s+(\d+)\s+(.+)$/), od = mk ? parseOdds(mk[2]) : null;
    if (!od) { await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: "Format: <code>/koef 3 2.10 3.40 3.20</code> (1 · X · 2)\nFaqat yangi tikishlarga ta'sir qiladi." }); return new Response("ok"); }
    const r = await env.DB.prepare(`UPDATE matches SET o1=?, ox=?, o2=? WHERE id=? AND status='open'`).bind(od[0], od[1], od[2], Number(mk[1])).run();
    await tg(env, "sendMessage", { chat_id: chat, text: r.meta?.changes ? `✅ #${mk[1]} koeffitsient: 1 = ${od[0]} · X = ${od[1]} · 2 = ${od[2]}` : "❌ Ochiq o'yin topilmadi" });
    return new Response("ok");
  }
  if (isAdmin && env.DB && /^\/(match|natija|bekor|matchlar)\b/.test(text)) {
    await bashTables(env.DB);
    const say = (t) => tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: t });
    if (/^\/matchlar/.test(text)) {
      const l = (await env.DB.prepare(`SELECT m.*, (SELECT COUNT(*) FROM preds p WHERE p.m=m.id) AS n FROM matches m WHERE status='open' ORDER BY t`).all()).results || [];
      await say(l.length ? "⚽ <b>Ochiq o'yinlar:</b>\n\n" + l.map((m) => `#${m.id} ${escHtml(m.a)} — ${escHtml(m.b)} · ${tashTime(m.t)}\n   👥 ${m.n} ta bashorat`).join("\n") + "\n\nNatija: <code>/natija ID 2:1</code>\nBekor qilish: <code>/bekor ID</code>" : "Ochiq o'yin yo'q.\n\nQo'shish: <code>/match Real Madrid - Barcelona | 20.12 23:00</code>");
      return new Response("ok");
    }
    if (/^\/match\b/.test(text)) {
      const p = parseMatch(text);
      if (!p) { await say("Format:\n<code>/match Real Madrid - Barcelona | 20.12 23:00</code>\nKoeffitsient bilan:\n<code>/match Real Madrid - Barcelona | 20.12 23:00 | 2.10 3.40 3.20</code>\n(Toshkent vaqti; 1 · X · 2)"); return new Response("ok"); }
      if (p.t < Date.now()) { await say("Bu vaqt o'tib ketgan 🙂"); return new Response("ok"); }
      const od = p.odds || [BET.def["1"], BET.def.X, BET.def["2"]];
      const r = await env.DB.prepare(`INSERT INTO matches (a, b, t, status, created, o1, ox, o2) VALUES (?,?,?,?,?,?,?,?)`).bind(p.a, p.b, p.t, "open", Date.now(), od[0], od[1], od[2]).run();
      await say(`✅ O'yin qo'shildi — #${r.meta.last_row_id}\n\n⚽ <b>${escHtml(p.a)} — ${escHtml(p.b)}</b>\n🕘 ${tashTime(p.t)} (bashorat va tikish shu vaqtgacha)\n📊 Koeffitsient: 1 = ${od[0]} · X = ${od[1]} · 2 = ${od[2]}${p.odds ? "" : " (standart)"}\n\nKoeffitsientni o'zgartirish: <code>/koef ${r.meta.last_row_id} 2.10 3.40 3.20</code>\nNatija: <code>/natija ${r.meta.last_row_id} 2:1</code>`);
      return new Response("ok");
    }
    const mm = text.match(/^\/(natija|bekor)\s+(\d+)(?:\s+(\d+)\s*[:\-]\s*(\d+))?/);
    if (!mm || (mm[1] === "natija" && mm[3] == null)) { await say("Format: <code>/natija 3 2:1</code> yoki <code>/bekor 3</code>"); return new Response("ok"); }
    const m = await env.DB.prepare(`SELECT * FROM matches WHERE id=?`).bind(Number(mm[2])).first();
    if (!m || m.status !== "open") { await say("Bu o'yin topilmadi yoki yopilgan"); return new Response("ok"); }
    const r = await bashResolve(env, m, Number(mm[3] || 0), Number(mm[4] || 0), mm[1] === "bekor");
    await say(mm[1] === "bekor" ? `↩️ #${m.id} bekor qilindi.` : `✅ #${m.id} ${escHtml(m.a)} ${mm[3]}:${mm[4]} ${escHtml(m.b)}\n👥 Bashoratlar: ${r.total.n} · 🏆 Topganlar: ${r.winners} · 🎯 Aniq hisob: ${r.exact}`);
    return new Response("ok");
  }
  if (isAdmin && /^\/narx\s+\d+/.test(text)) {
    await vtTables(env); const n = Math.max(1, Math.min(10000, Number(text.match(/\d+/)[0])));
    await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('vt_price', ?)`).bind(String(n)).run();
    await tg(env, "sendMessage", { chat_id: chat, text: `✅ Video-tabrik narxi: ${n} ⭐` }); return new Response("ok");
  }
  if (isAdmin && /^\/buyurtmalar\b/.test(text)) {
    await vtTables(env);
    const rows = (await env.DB.prepare(`SELECT * FROM orders WHERE status='paid' ORDER BY id`).all()).results || [];
    await tg(env, "sendMessage", { chat_id: chat, text: rows.length ? "🎥 Bajarilmagan buyurtmalar:\n\n" + rows.map((o) => `#${o.id} — ${o.who} · ${o.occ || ""} · ${o.uname || ""}`).join("\n") + "\n\nVideo yuborish uchun bot yuborgan buyurtma xabariga javob qiling." : "Bajarilmagan buyurtma yo'q ✅" });
    return new Response("ok");
  }
  if (isAdmin && /^\/refund\s+\d+/.test(text)) {
    await vtTables(env); const oid = Number(text.match(/\d+/)[0]);
    const o = await env.DB.prepare(`SELECT * FROM orders WHERE id=?`).bind(oid).first();
    if (!o || !o.charge || o.status === "refunded") { await tg(env, "sendMessage", { chat_id: chat, text: "Qaytarib bo'lmaydi (topilmadi yoki to'lanmagan)" }); return new Response("ok"); }
    const r = await tg(env, "refundStarPayment", { user_id: o.user, telegram_payment_charge_id: o.charge });
    if (r?.ok) { await env.DB.prepare(`UPDATE orders SET status='refunded' WHERE id=?`).bind(oid).run(); await tg(env, "sendMessage", { chat_id: o.user, text: `↩️ Buyurtma #${oid} uchun ${o.price} ⭐ qaytarildi.` }); }
    await tg(env, "sendMessage", { chat_id: chat, text: r?.ok ? `✅ #${oid} uchun pul qaytarildi` : "❌ Qaytarilmadi: " + (r?.description || "") }); return new Response("ok");
  }
  // 💡 /taklif: foydalanuvchi g'oyasini yozadi, admin'ga boradi (admin javob qaytarsa — odamga yetadi)
  if (/^\/taklif\b/.test(text)) { const rest = text.replace(/^\/taklif(@\w+)?/, "").trim();
    if (!rest) { await tg(env, "sendMessage", { chat_id: chat, text: "💡 Taklifingizni shu xabarga javoban yozing.\nMasalan: «O'yinga qor ko'proq yog'sin ❄️»", reply_markup: { force_reply: true, input_field_placeholder: "Taklifingiz…" } }); return new Response("ok"); }
    msg._taklif = rest; }
  if (msg._taklif || (msg.reply_to_message && msg.reply_to_message.from?.is_bot && /^💡 Taklifingizni/.test(msg.reply_to_message.text || "") && text)) {
    const t = (msg._taklif || text).slice(0, 1500), who = [msg.from?.first_name, msg.from?.username && "@" + msg.from.username].filter(Boolean).join(" ");
    if (admin) await tg(env, "sendMessage", { chat_id: admin, text: `💡 Yangi taklif\nid:${msg.from?.id || chat} · ${who}\n\n${t}\n\n(Javob berish uchun shu xabarga reply qiling)` });
    await tg(env, "sendMessage", { chat_id: chat, reply_to_message_id: msg.message_id, text: "✅ Rahmat! Taklifingiz yetib bordi, albatta o'qiymiz 🙌" }); return new Response("ok"); }
  if (isAdmin && msg.reply_to_message) {
    const src = msg.reply_to_message.text || msg.reply_to_message.caption || "";
    const m = src.match(/id:(\d+)/);
    if (m) {
      const r = await tg(env, "copyMessage", { chat_id: m[1], from_chat_id: chat, message_id: msg.message_id });
      await tg(env, "sendMessage", { chat_id: chat, reply_to_message_id: msg.message_id, text: r?.ok ? "✅ Javob yuborildi" : "❌ Yuborilmadi (odam botni bloklagan bo'lishi mumkin)" });
      return new Response("ok");
    }
  }

  const plStart = text.match(/^\/start\s+pl_([0-9a-f]{32})$/);
  if (plStart && env.DB && msg.chat.type === "private") {
    await plTable(env.DB);
    const ok = await env.DB.prepare(`SELECT 1 FROM plog WHERE nonce=? AND uid IS NULL AND t > ?`).bind(plStart[1], Date.now() - 15 * 60e3).first();
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: ok ? "📱 <b>Xayrullo Coin ilovasiga kirish</b>\n\nTelefoningiz bosh ekranidagi ilova (yoki brauzer) sizning akkauntingiz bilan kirmoqchi.\n\n⚠️ Faqat <b>o'zingiz</b> hozir «Telegram orqali kirish» tugmasini bosgan bo'lsangiz tasdiqlang. Havolani boshqa birov yuborgan bo'lsa — bosmang!" : "⌛ Bu havola eskirgan. Ilovada «Telegram orqali kirish» tugmasini qayta bosing.",
      ...(ok ? { reply_markup: { inline_keyboard: [[{ text: "✅ Ha, bu men — kirish", callback_data: "plok:" + plStart[1] }], [{ text: "❌ Yo'q", callback_data: "plno:" + plStart[1] }]] } } : {}) });
    return new Response("ok");
  }
  const isStart = /^\/start\b/.test(text) || /^\/help\b/.test(text);
  const anonStart = text.match(/^\/start\s+a_([0-9a-z]+)/);
  const refStart0 = text.match(/^\/start\s+ref_(\d{1,20})/);
  const dStart = text.match(/^\/start\s+d_(\d{1,10})/);
  const rStart = text.match(/^\/start\s+r_(\d{1,10})/);
  let duelRow = null;
  if (rStart && env.DB) { try { await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run(); await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind("arenap_" + chat, rStart[1]).run(); } catch {} }
  if (dStart && env.DB) { try { await duelTable(env.DB); duelRow = await env.DB.prepare(`SELECT * FROM duels WHERE id=?`).bind(Number(dStart[1])).first(); } catch {} }
  let arRow = null;
  if (rStart && env.DB) { try { await arTables(env.DB); arRow = await env.DB.prepare(`SELECT * FROM arenas WHERE id=?`).bind(Number(rStart[1])).first(); } catch {} }
  // Duel / Arena havolasi ham taklif hisoblanadi (egasi — taklif qilgan)
  const refStart = refStart0 || (duelRow ? [null, String(duelRow.a)] : arRow ? [null, String(arRow.a)] : null);
  if (env.DB) await liveCount(env);
  if (refStart && Number(refStart[1]) !== chat && env.DB) {
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    await env.DB.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES (?, ?)`).bind("ref_" + chat, refStart[1]).run();
    // Darhol hisoblash: do'st o'yinga kirishini kutmasdan ro'yxatga qo'shamiz va taklif qilganga xabar beramiz
    try {
      const inviterId = Number(refStart[1]);
      const before = await env.DB.prepare(`SELECT ref_by FROM users WHERE id=?`).bind(chat).first();
      if (!before || !before.ref_by) {
        await ensureSchema(env.DB);
        await login(env.DB, { user: { id: chat, first_name: msg.from?.first_name, last_name: msg.from?.last_name, username: msg.from?.username }, start: "ref_" + inviterId });
        const after = await env.DB.prepare(`SELECT ref_by FROM users WHERE id=?`).bind(chat).first();
        if (after?.ref_by === inviterId) {
          const nm = `${msg.from?.first_name || ""} ${msg.from?.last_name || ""}`.trim() || "Do'stingiz";
          await tg(env, "sendMessage", { chat_id: inviterId, parse_mode: "HTML",
            text: `🎉 <b>${escHtml(nm)}</b> sizning havolangiz orqali qo'shildi!\n+${INVITER_BONUS.toLocaleString("ru-RU")} tanga hisobingizga tushdi 🪙`,
            reply_markup: { inline_keyboard: [[{ text: "🎮 O'yinni ochish", web_app: { url: origin } }]] } });
        }
      }
    } catch (e) {
      try { await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind("referr_last", new Date().toISOString() + " " + chat + ": " + (e?.message || e)).run(); } catch {}
    }
  }
  if (anonStart) {
    const target = anonId(anonStart[1]);
    if (target === chat) { await showAnonLink(env, chat); return new Response("ok"); }
    if (target > 0) await setAnon(env, chat, "write", target);
  } else if (isStart || /^\//.test(text)) await clearAnon(env, chat).catch(() => {});
  if (dStart && env.DB) { try { await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run(); await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)`).bind("duelp_" + chat, dStart[1]).run(); } catch {} }
  if (!isAdmin && !(await isSubscribed(env, msg.from?.id || chat))) {
    await askSubscribe(env, chat);
    return new Response("ok");
  }

  if (anonStart) {
    const target = anonId(anonStart[1]);
    if (target > 0) await promptAnonWrite(env, chat, target);
    return new Response("ok");
  }
  if (dStart) { await duelInvite(env, chat, duelRow, origin); return new Response("ok"); }
  if (rStart) { await arInvite(env, chat, arRow, origin); return new Response("ok"); }
  if (/^\/anon\b/.test(text) || text === "💌 Anonim xabarlar") { await showAnonLink(env, chat); return new Response("ok"); }
  if (/^\/tabrik\b/.test(text)) { await vtBegin(env, chat, msg.from); return new Response("ok"); }
  if (/^\//.test(text)) { try { await vtClear(env, chat); } catch {} }
  else if (env.DB) {
    const os = await vtState(env, chat);
    if (os && msg.text) {
      if (os.step === "who") {
        await env.DB.prepare(`UPDATE orders SET who=? WHERE id=?`).bind(text.slice(0, 80), os.oid).run();
        await vtSet(env, chat, "occ", os.oid);
        await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `<b>2/3.</b> Qanday munosabat bilan?`, reply_markup: { inline_keyboard: [...VT_OCC.map((o, i) => [{ text: o, callback_data: "vto:" + i }]), [{ text: "❌ Bekor qilish", callback_data: "vtx" }]] } });
        return new Response("ok");
      }
      if (os.step === "occ") { await env.DB.prepare(`UPDATE orders SET occ=? WHERE id=?`).bind(text.slice(0, 80), os.oid).run(); await vtSet(env, chat, "wish", os.oid); await vtAskWish(env, chat); return new Response("ok"); }
      if (os.step === "wish") { await env.DB.prepare(`UPDATE orders SET wish=? WHERE id=?`).bind(text.slice(0, 300), os.oid).run(); await vtInvoice(env, chat, os.oid); return new Response("ok"); }
    }
  }
  if (!/^\//.test(text)) {
    const st = await getAnon(env, chat);
    if (st) { await deliverAnon(env, msg, st); return new Response("ok"); }
  }
  if (text && !/^\//.test(text) && !/^\d{1,7}$/.test(text.trim()) && !/https?:\/\//i.test(text) && env.DB && (await aiGet(env, chat))) { await aiAnswer(env, chat, text, isAdmin); return new Response("ok"); }

  // ---- 🎬 Kod bilan video: admin video yuboradi → kod beriladi; odamlar kodni yozib videoni oladi ----
  const vStart = text.match(/^\/start\s+v_(\d{1,7})/);
  if (!isAdmin && /^\/(oqoltin|almashuv|stars|koef|reyting|tangahammaga|tilla|del|kodlar|upload|obuna|obunaoff|lot|lotlar|lotnamuna|lotbekor|sovgalar|karta|kartaoff|tolovlar|match|natija|bekor|matchlar|ailimit|aitest|bctest)\b/.test(text)) {
    await tg(env, "sendMessage", { chat_id: chat, text: "🔒 Bu buyruq faqat admin uchun." });
    return new Response("ok");
  }
  if (!isAdmin && (msg.video || msg.document || msg.animation)) {
    await tg(env, "sendMessage", { chat_id: chat, text: "🔒 Videolarni faqat admin yuklaydi.\n\n🎬 Video olish uchun uning kodini yozing, masalan: 12" });
    return new Response("ok");
  }
  const fwdChan = msg.forward_origin?.type === "channel" ? msg.forward_origin.chat : msg.forward_from_chat?.type === "channel" ? msg.forward_from_chat : null;
  if (isAdmin && fwdChan && env.DB) {
    const me = await tg(env, "getMe", {});
    const cm = await tg(env, "getChatMember", { chat_id: fwdChan.id, user_id: me?.result?.id });
    if (!cm?.ok || !["administrator", "creator"].includes(cm.result?.status)) {
      await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `⚠️ <b>${escHtml(fwdChan.title || "Kanal")}</b>: bot bu kanalda admin emas.\n\nKanal → Boshqaruv → Adminlar → Admin qo'shish → @${BOT_UN(env)} ni qo'shing, keyin postni qayta uzating.` });
      return new Response("ok");
    }
    const old = (await vgGet(env)) || {};
    await vgSet(env, { ...old, id: fwdChan.id, title: fwdChan.title || "", on: true, link: old.link || (fwdChan.username ? "https://t.me/" + fwdChan.username : "https://t.imem.me/kiynochalar?inv=fIrjwg7oIIqvj9eZ") });
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `✅ <b>${escHtml(fwdChan.title || "Kanal")}</b> ulandi!\n\nEndi kod bilan video olishdan oldin shu kanalga obuna tekshiriladi.\n\nTelegram havolasini qo'ying: <code>/obuna https://t.me/+...</code>\nHolat: /obuna · O'chirish: /obunaoff` });
    return new Response("ok");
  }
  if (isAdmin && (msg.video || msg.document || msg.animation || msg.audio || (msg.photo && msg.chat?.type === "private")) && env.DB) {
    await vidTable(env);
    const f = msg.video || msg.animation || msg.audio || (msg.photo ? msg.photo[msg.photo.length - 1] : null) || msg.document;
    const kind = msg.video ? "video" : msg.animation ? "animation" : msg.audio ? "audio" : msg.photo ? "photo" : "document";
    const title = (msg.caption || "").trim().slice(0, 200);
    const r = await env.DB.prepare(`INSERT INTO vids (file_id, kind, title, created) VALUES (?,?,?,?)`).bind(f.file_id, kind, title, Date.now()).run();
    const code = r.meta?.last_row_id;
    const link = `https://t.me/${BOT_UN(env)}?start=v_${code}`;
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", disable_web_page_preview: true, reply_to_message_id: msg.message_id,
      text: `✅ Saqlandi!\n\n🔢 Kod: <b>${code}</b>${title ? "\n🎬 Nomi: " + escHtml(title) : ""}\n🔗 To'g'ridan-to'g'ri havola:\n${link}\n\n📱 Instagram uchun tayyor matn:\n<code>Davomi botda 👉 @${BOT_UN(env)}\nKod: ${code}</code>\n\nO'chirish: /del ${code}` });
    return new Response("ok");
  }
  if (isAdmin && /^\/del\s+\d+/.test(text) && env.DB) {
    await vidTable(env);
    const c = Number(text.match(/\d+/)[0]);
    const r = await env.DB.prepare(`DELETE FROM vids WHERE code=?`).bind(c).run();
    await tg(env, "sendMessage", { chat_id: chat, text: r.meta?.changes ? `🗑 ${c}-kod o'chirildi` : `${c}-kod topilmadi` });
    return new Response("ok");
  }
  if (isAdmin && /^\/oqoltin\b/.test(text) && env.DB) { // Oqoltin markazini aniq qo'yish: /oqoltin 40.71 72.06
    const m = text.match(/(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)/);
    if (!m) { await tg(env, "sendMessage", { chat_id: chat, text: "Masalan: /oqoltin 40.7128 72.0570\n(Google Maps'da mahalla o'rtasini bosib turib, raqamlarni nusxalang)" }); return new Response("ok"); }
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run();
    await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('oqoltin', ?)`).bind(JSON.stringify([Number(m[1]), Number(m[2])])).run();
    await tg(env, "sendMessage", { chat_id: chat, text: `✅ Oqoltin markazi saqlandi: ${m[1]}, ${m[2]}` });
    return new Response("ok");
  }
  if (isAdmin && /^\/almashuv\b/.test(text) && env.DB) {
    const C = await gxCfg(env.DB), m = text.match(/^\/almashuv\s+(fond|narx|on|off)\s*(\d*)/i);
    if (m) {
      const k = m[1].toLowerCase(), n = Number(m[2]);
      if (k === "fond" && n >= 0 && n <= 500) C.weekly = n; else if (k === "narx" && n >= 1000000) C.price = n; else if (k === "on") C.on = true; else if (k === "off") C.on = false;
      else { await tg(env, "sendMessage", { chat_id: chat, text: "Noto'g'ri qiymat. Fond 0–500, narx kamida 1 000 000." }); return new Response("ok"); }
      await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('gx_cfg', ?)`).bind(JSON.stringify({ weekly: C.weekly, price: C.price, on: C.on })).run();
    }
    const usedW = Number((await env.DB.prepare(`SELECT v FROM kv WHERE k=?`).bind("gxw_" + gxWeek()).first())?.v || 0);
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `🎁 <b>Tanga → sovg'a almashtirish</b>\n\nHolati: ${C.on ? "✅ ochiq" : "⛔ yopiq"}\nNarx: <b>${C.price.toLocaleString("ru-RU")}</b> tanga = 1 sovg'a (≤${C.stars} ⭐)\nHaftalik fond: <b>${C.weekly}</b> ta (bu hafta ${usedW} ta ishlatildi)\nShartlar: akkaunt ${C.age}+ kun, ${C.refs}+ do'st, haftasiga 1 marta\n\nO'zgartirish:\n<code>/almashuv fond 10</code>\n<code>/almashuv narx 50000000</code>\n<code>/almashuv off</code> · <code>/almashuv on</code>\n\nHar bir sovg'a botingiz Stars balansidan to'lanadi (/stars).` });
    return new Response("ok");
  }
  if (isAdmin && /^\/stars\b/.test(text) && env.DB) { // ⭐ Stars daromadi va yechib olish yo'riqnomasi (faqat admin)
    const bal = await tg(env, "getMyStarBalance", {});
    const rows = (await env.DB.prepare(`SELECT v FROM kv WHERE k LIKE 'pay_%'`).all()).results || [];
    let total = 0, ripe = 0; const edge = Date.now() - 21 * 86400e3;
    for (const r of rows) { try { const p = JSON.parse(r.v); const n = Number(p.stars) || 0; total += n; if (p.t && p.t <= edge) ripe += n; } catch { /* buzilgan yozuv */ } }
    const now = bal?.ok ? Number(bal.result?.amount) || 0 : null;
    const som = (n) => Math.round(n * 13 * 12800 / 1000 / 1000) * 1000;
    const lines = [
      "⭐ <b>Stars daromadi</b>", "",
      now != null ? `💰 Hozirgi balans: <b>${now.toLocaleString("ru-RU")} ⭐</b> (≈ ${som(now).toLocaleString("ru-RU")} so'm)` : "💰 Balansni Telegram'dan olib bo'lmadi, @BotFather'da ko'ring.",
      `📥 Jami tushgan: ${total.toLocaleString("ru-RU")} ⭐`,
      `⏳ 21 kundan oshgani: ${ripe.toLocaleString("ru-RU")} ⭐ (taxminan, yechib olingani hisobga olinmagan)`,
      now != null ? (now >= 1000 ? "✅ Balans 1 000 ⭐ dan oshdi — yechish mumkin (21 kunlik shart bajarilgan qismi)." : `🎯 Yechish uchun kamida 1 000 ⭐ kerak. Yana ${(1000 - now).toLocaleString("ru-RU")} ⭐ yetishmaydi.`) : "",
      "", "<b>Qanday chiqariladi:</b>",
      "1. TON hamyon oching: Telegram'dagi @wallet yoki Tonkeeper ilovasi.",
      "2. @BotFather → botingizni tanlang → Stars balansi → <b>Withdraw</b>.",
      "3. Telegram Fragment saytiga yo'naltiradi: akkauntni ulang va tekshiruvdan o'ting.",
      "4. TON hamyon manzilini kiriting — Stars TON bo'lib hamyonga tushadi.",
      "5. TON'ni birja yoki P2P orqali so'mga sotib, kartangizga oling.",
      "", "ℹ️ 1 000 ⭐ ≈ 13 $ ≈ 160–170 ming so'm. TON narxi o'zgarib turadi.",
    ].filter((x) => x !== "");
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", disable_web_page_preview: true, text: lines.join("\n"),
      reply_markup: { inline_keyboard: [[{ text: "🤖 @BotFather", url: "https://t.me/BotFather" }, { text: "💎 Fragment", url: "https://fragment.com" }], [{ text: "👛 @wallet", url: "https://t.me/wallet" }]] } });
    return new Response("ok");
  }
  if (/^\/(donat|homiy)\b/.test(text)) {
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `❤️ <b>Loyihani qo'llab-quvvatlash</b>\n\nBot va o'yinlar sizga yoqsa, o'z xohishingiz bilan qo'llab-quvvatlashingiz mumkin.\n\n⭐ <b>Stars bilan</b> — pastdagi tugma orqali\n💳 <b>Kartaga</b>: <code>${CP_DEFAULT.num}</code> (${CP_DEFAULT.name}), keyin o'yinda «Do'kon → ❤️ Qo'llab-quvvatlash» bo'limida «O'tkazdim» ni bosing\n\nEvaziga: <b>❤️ Homiy</b> belgisi va Homiylar ro'yxatida ismingiz. Tanga yoki o'yinda ustunlik berilmaydi.`,
      reply_markup: { inline_keyboard: [[{ text: "❤️ Qo'llab-quvvatlash", web_app: { url: origin + "/#shop" } }]] } });
    return new Response("ok");
  }
  if (isAdmin && /^\/kodlar\b/.test(text) && env.DB) {
    await vidTable(env);
    const rows = (await env.DB.prepare(`SELECT code, title, kind, views FROM vids ORDER BY code DESC LIMIT 40`).all()).results || [];
    await tg(env, "sendMessage", { chat_id: chat, text: rows.length ? "🎬 Katalog (oxirgi 40):\n\n" + rows.map((x) => `${({ photo: "🖼", audio: "🎵", document: "📄", animation: "🎞" })[x.kind] || "🎬"} ${x.code} — ${x.title || "nomsiz"} · 👁 ${x.views || 0}`).join("\n") : "Hali video yo'q. Menga video yuboring — kod beraman." });
    return new Response("ok");
  }
  if (isAdmin && /^\/upload\b/.test(text)) {
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: "📤 <b>Material yuklash</b>\n\nVideoni (yoki faylni) shu botga yuboring, <b>izohiga nomini</b> yozing — bot o'zi kod biriktiradi va saqlaydi.\n\nRo'yxat: /kodlar · O'chirish: /del KOD" });
    return new Response("ok");
  }
  if (/^\/movie\b/.test(text) && !/\d/.test(text)) { await tg(env, "sendMessage", { chat_id: chat, text: "🔢 Kodni yozing, masalan: /movie 12 yoki shunchaki 12" }); return new Response("ok"); }
  const mvArg = (text.match(/^\/movie\s+(\d{1,7})/) || [])[1];
  const codeAsk = vStart ? vStart[1] : mvArg || (/^\d{1,7}$/.test(text.trim()) ? text.trim() : null);
  if (codeAsk && env.DB) {
    await vidTable(env);
    const g = isAdmin ? null : await vgGet(env);
    if (g?.on && (await env.DB.prepare(`SELECT 1 FROM vids WHERE code=?`).bind(Number(codeAsk)).first()) && !(await vgOk(env, g, msg.from?.id || chat))) { await vgAsk(env, chat, g, codeAsk); return new Response("ok"); }
    await sendVid(env, chat, codeAsk, gameBtn);
    return new Response("ok");
  }
  if (isAdmin && /^\/obuna(off)?\b/.test(text) && env.DB) {
    const g = (await vgGet(env)) || {};
    if (/^\/obunaoff/.test(text)) { await vgSet(env, { ...g, on: false }); await tg(env, "sendMessage", { chat_id: chat, text: "🔓 Videolar uchun obuna talabi o'chirildi. Yoqish: /obuna" }); return new Response("ok"); }
    const arg = text.replace(/^\/obuna\s*/, "").trim();
    if (/^@\w{4,}$/.test(arg)) { g.id = arg; g.link = "https://t.me/" + arg.slice(1); g.title = arg; }
    else if (/^https?:\/\/\S+$/.test(arg)) g.link = arg;
    if (arg || g.id) g.on = true;
    await vgSet(env, g);
    const test = g.id ? await tg(env, "getChatMember", { chat_id: g.id, user_id: chat }) : null;
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", disable_web_page_preview: true, text: `🔒 <b>Videolar uchun majburiy obuna</b>\n\nKanal: ${g.id ? escHtml(g.title || String(g.id)) : "❌ ulanmagan"}\nHavola: ${g.link ? escHtml(g.link) : "❌ yo'q"}\nHolat: ${g.on && g.id ? "✅ yoqilgan" : "⛔ ishlamayapti"}${g.id && !test?.ok ? "\n\n⚠️ Bot kanalda admin emas — tekshira olmaydi." : ""}\n\n<b>Ulash:</b> botni kanalga <b>admin</b> qilib qo'shing — kanal o'zi ulanadi.\nHavola: <code>/obuna https://t.me/+...</code>\nO'chirish: /obunaoff` });
    return new Response("ok");
  }

  if (/^\/(ai|chatgpt|gpt)\b/.test(text)) { await aiStart(env, chat); const q = text.replace(/^\/\S+\s*/, ""); if (q && env.OPENAI_API_KEY) await aiAnswer(env, chat, q, isAdmin); return new Response("ok"); }
  if (isAdmin && /^\/ailimit\s+\d+/.test(text)) { const n = Number(text.match(/\d+/)[0]); await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('ai_limit', ?)`).bind(String(n)).run(); await tg(env, "sendMessage", { chat_id: chat, text: `✅ Har kim uchun kunlik ChatGPT limiti: ${n} ta savol` }); return new Response("ok"); }
  if (isAdmin && /^\/aitest\b/.test(text)) { const e = (await env.DB.prepare(`SELECT v FROM kv WHERE k='ai_err'`).first())?.v; await tg(env, "sendMessage", { chat_id: chat, text: (env.OPENAI_API_KEY ? "✅ Kalit Cloudflare'da bor" : "❌ OPENAI_API_KEY Cloudflare'da yo'q") + (e ? "\n\nOxirgi xato: " + e : "") }); return new Response("ok"); }
  if (/^\/xabar\b/.test(text)) {
    try { await bcCols(env.DB); await env.DB.prepare(`UPDATE bot_users SET nb=0 WHERE id=?`).bind(chat).run(); } catch {}
    await tg(env, "sendMessage", { chat_id: chat, text: "🔔 Har kuni ertalab soat 8 dan keyin ob-havo va valyuta kursi yuboriladi.", reply_markup: { inline_keyboard: [[{ text: "🔕 O'chirish", callback_data: "bcoff" }]] } });
    return new Response("ok");
  }
  if (isAdmin && /^\/bctest\b/.test(text)) {
    const myLoc = await getLoc(env, chat);
    const t = await bcText(env, myLoc);
    const stt = env.DB ? (await env.DB.prepare(`SELECT v FROM kv WHERE k='bc_state'`).first())?.v : null;
    await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: t || "❌ Ob-havo va kursni olib bo'lmadi", reply_markup: bcKb(origin, !!myLoc) });
    if (stt) { const o = JSON.parse(stt); await tg(env, "sendMessage", { chat_id: chat, text: `📊 ${o.d}: ${o.n} kishiga yuborildi${o.done ? " ✅ (tugadi)" : " (davom etmoqda)"}` }); }
    return new Response("ok");
  }
  if (/^\/(obhavo|ob_havo)\b/.test(text) || text === "🌤 Ob-havo") { const w = await weatherMsg(env, chat); await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: w.text, reply_markup: w.kb }); return new Response("ok"); }
  if (/^\/(hudud|viloyat)\b/.test(text)) { await tg(env, "sendMessage", { chat_id: chat, text: "📍 Viloyatingizni tanlang:", reply_markup: regKb() }); return new Response("ok"); }
  if (/^\/(kurs|valyuta)\b/.test(text)) { await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: await kursMsg(env), reply_markup: { inline_keyboard: [[{ text: "🔄 Yangilash", callback_data: "kurs" }]] } }); return new Response("ok"); }
  if (/^\/(lazer|laser)\b/.test(text)) { await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: "🔫 <b>Lazer jang</b> — sinov\n\nKamera ochiladi, telefon odamni o'zi taniydi. Nishonni odamga qarating va 🔥 ni bosing!", reply_markup: { inline_keyboard: [[{ text: "🔫 Sinab ko'rish", web_app: { url: origin + "/lazer.html" } }]] } }); return new Response("ok"); }
  if (/^\/(bashorat|futbol)\b/.test(text)) { await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: "⚽ <b>Futbol bashorati</b> — bepul!\n\nO'yin hisobini taxmin qiling. Natijani topsangiz <b>+5 000</b>, aniq hisobni topsangiz <b>+20 000</b> tanga. Xato qilsangiz — hech narsa yo'qotmaysiz!", reply_markup: { inline_keyboard: [[{ text: "⚽ Bashorat qilish", web_app: { url: origin + "/?bash=1" } }]] } }); return new Response("ok"); }
  if (isStart) {
    const users = await userCount(env);
    await refreshBotInfo(env, users).catch(() => {});
    await tg(env, "sendMessage", {
      chat_id: chat, parse_mode: "HTML",
      text: `Salom, ${escHtml(msg.from?.first_name || "do'stim")}! 👋\n\n` +
        (refStart ? `🎁 Sizni do'stingiz taklif qildi! Pastdagi <b>🎮 Xayrullo Coin o'ynash</b> tugmasini bosing — sizga <b>+${NEWBIE_BONUS.toLocaleString("ru-RU")}</b> tanga sovg'a!\n\n` : "") +
        `📥 <b>Video yuklash</b> — menga Instagram, TikTok, YouTube, Facebook, Pinterest yoki boshqa saytdagi video havolasini yuboring, videoni o'zim yuklab beraman.\n\n🎵 <b>Musiqa</b> — video tagidagi tugmalar orqali qo'shiqni topaman va MP3 qilib yuboraman.\n\n` +
        `🎥 <b>Video-tabrik</b> — Xayrullo do'stingizni ismi bilan video orqali tabriklaydi!\n\n` +
        `🎬 <b>Kod bilan video</b> — Instagram'dagi videolar ostidagi kodni menga yuboring, to'liq videoni tashlab beraman.\n\n` +
        `💌 <b>Anonim xabarlar</b> — shaxsiy havolangizni oling, do'stlaringiz sizga ismsiz yozadi.\n\n` +
        `🤖 <b>ChatGPT</b> — istalgan savolingizga javob beraman!\n\n` +
        `⚽ <b>Futbol bashorati</b> — bepul! Hisobni toping va tanga yutib oling!\n\n` +
        `🌤 <b>Ob-havo</b> va 💵 <b>valyuta kursi</b> — har doim yangi ma'lumot.\n\n` +
        `🎮 <b>Xayrullo Coin</b> — tanga yig'ing, kartalarni oshiring va reytingda birinchi bo'ling!`,
      reply_markup: { inline_keyboard: [[{ text: "🎥 Xayrullo'dan video-tabrik", callback_data: "vt" }], [{ text: "🤖 ChatGPT bilan suhbat", callback_data: "ai" }], [{ text: "⚽ Futbol bashorati", web_app: { url: origin + "/?bash=1" } }], [{ text: "🌤 Ob-havo", callback_data: "wx:0" }, { text: "💵 Valyuta kursi", callback_data: "kurs" }], [{ text: "📍 Viloyat va tumanimni tanlash", callback_data: "loc" }], [{ text: "💌 Anonim xabarlar", callback_data: "anon" }], gameBtn, ...(chanBtn ? [chanBtn] : [])] },
    });
    return new Response("ok");
  }

  const link = findVideoLink(text);
  if (link && env.RAPIDAPI_KEY) {
    const wait = await tg(env, "sendMessage", { chat_id: chat, text: "⏳ Video yuklanmoqda, biroz kuting…", reply_to_message_id: msg.message_id });
    await tg(env, "sendChatAction", { chat_id: chat, action: "upload_video" });
    const diag = {};
    const media = await fetchMedia(env, link.url, diag);
    const caption = `${link.site ? link.site + " videosi" : "Video"} 📥\n@${env.BOT_USERNAME || "Xayrullo_akhmadjonov_bot"} orqali yuklandi`;
    const mid = media ? await saveMedia(env, link.url, media).catch(() => null) : null;
    const kb = mid ? [[{ text: "🎵 MP3 yuklash", callback_data: "a:" + mid }, { text: "🔎 Qo'shiqni topish", callback_data: "s:" + mid }], gameBtn] : [gameBtn];
    let sent = media ? await tg(env, "sendVideo", { chat_id: chat, video: media.url, caption, supports_streaming: true, reply_markup: { inline_keyboard: kb } }) : null;
    if (media && !sent?.ok) sent = await tg(env, "sendDocument", { chat_id: chat, document: media.url, caption, reply_markup: { inline_keyboard: kb } });
    if (wait?.ok) await tg(env, "deleteMessage", { chat_id: chat, message_id: wait.result.message_id });
    if (sent?.ok) return new Response("ok");
    // Bo'lmasa — yuklab olish tugmasi (video juda katta yoki xizmat javob bermadi)
    const rows = [];
    if (media) rows.push([{ text: "📥 To'g'ridan-to'g'ri yuklash", url: media.url }]);
    rows.push([{ text: "📥 Cobalt orqali yuklash", url: "https://cobalt.tools/#" + encodeURIComponent(link.url) }], gameBtn);
    await tg(env, "sendMessage", {
      chat_id: chat, reply_to_message_id: msg.message_id,
      text: media ? "Video Telegram uchun juda katta ekan 😅 Pastdagi tugma orqali yuklab oling:" : "Bu videoni olib bo'lmadi 😔 Bu rasmli post, yopiq akkaunt yoki noto'g'ri havola bo'lishi mumkin. Pastdagi tugma orqali urinib ko'ring:",
      reply_markup: { inline_keyboard: rows },
    });
    return new Response("ok");
  }
  if (link) {
    const dl = "https://cobalt.tools/#" + encodeURIComponent(link.url);
    await tg(env, "sendMessage", {
      chat_id: chat, parse_mode: "HTML", reply_to_message_id: msg.message_id,
      text: `✅ ${link.site ? `<b>${link.site}</b> videosi topildi!` : "Havola qabul qilindi!"}\n\n` +
        `Pastdagi <b>📥 Yuklab olish</b> tugmasini bosing — ochilgan sahifada video avtomatik yuklanadi.\n\n` +
        `📱 <i>iPhone'da:</i> yuklangan faylni oching → ulashish belgisi → <b>Сохранить видео</b>.\n` +
        `🔒 Faqat ochiq (public) videolar yuklanadi.`,
      reply_markup: { inline_keyboard: [[{ text: "📥 Yuklab olish", url: dl }], gameBtn] },
    });
    return new Response("ok");
  }

  // Oddiy xabar — Xayrulloga yetkaziladi
  if (admin && !isAdmin && !/^\//.test(text)) {
    const u = msg.from || {};
    const who = `${u.first_name || ""} ${u.last_name || ""}`.trim() + (u.username ? ` @${u.username}` : "");
    const head = `💬 ${who} (id:${chat})`;
    let ok;
    if (msg.text) ok = await tg(env, "sendMessage", { chat_id: admin, text: `${head}\n\n${msg.text}`, disable_web_page_preview: true });
    else ok = await tg(env, "copyMessage", { chat_id: admin, from_chat_id: chat, message_id: msg.message_id, caption: `${msg.caption ? msg.caption + "\n\n" : ""}${head}`.slice(0, 1024) });
    await tg(env, "sendMessage", {
      chat_id: chat,
      text: ok?.ok ? "✅ Xabaringiz Xayrulloga yetkazildi, tez orada javob beradi.\n\n📥 Video yuklash uchun esa havolani yuboring." : "Video yuklash uchun menga video havolasini yuboring 🔗",
      reply_markup: { inline_keyboard: [gameBtn] },
    });
    return new Response("ok");
  }

  await tg(env, "sendMessage", {
    chat_id: chat, disable_web_page_preview: true,
    text: "Video yuklash uchun menga video havolasini yuboring 🔗\nMasalan: instagram.com/reel/...",
    reply_markup: { inline_keyboard: [gameBtn] },
  });
  return new Response("ok");
}
// Xayrullo'ning Telegram ID raqami (xabarlar shunga keladi). Cloudflare'da ADMIN_ID bilan ham berish mumkin.
const ADMIN_ID = "";
const escHtml = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

// ---- 🔒 Videolar uchun majburiy obuna (kanal) ----
async function vgGet(env) { try { return JSON.parse((await env.DB.prepare(`SELECT v FROM kv WHERE k='vid_gate'`).first())?.v || "null"); } catch { return null; } }
async function vgSet(env, o) { await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)`).run(); await env.DB.prepare(`INSERT OR REPLACE INTO kv (k, v) VALUES ('vid_gate', ?)`).bind(JSON.stringify(o)).run(); }
async function vgOk(env, g, uid) {
  if (!g?.id || !g.on) return true;
  const r = await tg(env, "getChatMember", { chat_id: g.id, user_id: uid });
  if (!r?.ok) return true; // bot kanalda admin bo'lmasa — to'sib qo'ymaymiz
  const st = r.result?.status;
  return st === "creator" || st === "administrator" || st === "member" || (st === "restricted" && r.result.is_member);
}
async function sendVid(env, chat, code, gameBtn) {
  await vidTable(env);
  const v = await env.DB.prepare(`SELECT * FROM vids WHERE code=?`).bind(Number(code)).first();
  if (!v) { await tg(env, "sendMessage", { chat_id: chat, text: `❌ ${code}-kod topilmadi. Kodni tekshirib qayta yuboring.` }); return; }
  const cap = `${v.title ? "🎬 " + v.title + "\n" : ""}🔢 Kod: ${v.code}\n\n📥 @${BOT_UN(env)}`;
  const field = ["animation", "document", "audio", "photo"].includes(v.kind) ? v.kind : "video";
  const method = "send" + field[0].toUpperCase() + field.slice(1);
  const r = await tg(env, method, { chat_id: chat, [field]: v.file_id, caption: cap.slice(0, 1024), protect_content: true, reply_markup: { inline_keyboard: [gameBtn] } });
  if (r?.ok) await env.DB.prepare(`UPDATE vids SET views = views + 1 WHERE code=?`).bind(v.code).run();
  else await tg(env, "sendMessage", { chat_id: chat, text: "Videoni yuborib bo'lmadi, birozdan keyin urinib ko'ring." });
}
async function vgAsk(env, chat, g, code) {
  await tg(env, "sendMessage", { chat_id: chat, parse_mode: "HTML", text: `🔒 Videoni olish uchun avval kanalimizga obuna bo'ling${g.title ? `: <b>${escHtml(g.title)}</b>` : ""}.\n\nObuna bo'lgach «✅ Obuna bo'ldim» tugmasini bosing.`,
    reply_markup: { inline_keyboard: [...(g.link ? [[{ text: "📢 Kanalga obuna bo'lish", url: g.link }]] : []), [{ text: "✅ Obuna bo'ldim", callback_data: "vchk:" + code }]] } });
}

async function ensureHook(env, origin) {
  const info = await tg(env, "getWebhookInfo", {});
  const au = info?.result?.allowed_updates || [];
  await tg(env, "setMyCommands", { commands: [{ command: "start", description: "Boshlash" }, { command: "ai", description: "🤖 ChatGPT bilan suhbat" }, { command: "bashorat", description: "⚽ Futbol bashorati" }, { command: "obhavo", description: "🌤 Ob-havo" }, { command: "kurs", description: "💵 Valyuta kursi" }, { command: "hudud", description: "📍 Viloyat va tumanim" }, { command: "tabrik", description: "🎥 Video-tabrik buyurtma" }, { command: "anon", description: "💌 Anonim xabar havolam" }, { command: "help", description: "Yordam" }] });
  if (au.includes("callback_query") && au.includes("pre_checkout_query") && au.includes("my_chat_member")) return;
  await tg(env, "setWebhook", { url: origin + "/api/tg", secret_token: await webhookSecret(env), allowed_updates: ["message", "callback_query", "pre_checkout_query", "my_chat_member"] });
}
// Bir martalik sozlash: brauzerda /api/tg-setup ni ochish kifoya
async function setupWebhook(env, origin) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/setWebhook`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: origin + "/api/tg", secret_token: await webhookSecret(env), allowed_updates: ["message", "callback_query", "pre_checkout_query", "my_chat_member"], drop_pending_updates: true }),
  });
  const d = await r.json().catch(() => ({}));
  await tg(env, "setMyCommands", { commands: [{ command: "start", description: "Boshlash" }, { command: "anon", description: "💌 Anonim xabar havolam" }, { command: "help", description: "Yordam" }, { command: "id", description: "ID raqamim" }] });
  return new Response(d.ok ? "✅ Bot ulandi! Endi botga video havolasini yuborib ko'ring." : "❌ Xato: " + (d.description || "noma'lum"),
    { headers: { "content-type": "text/plain; charset=utf-8" } });
}

// ---- 🚗 Shahrixon Drive onlayn: o'yinchilarni tanishtirish (WebRTC signali). Holat va ovoz bu yerdan o'tmaydi ----
const SD_ROOM = 10, SD_MAX = 100, SD_ESKI = 80; // xona sig'imi, jami, javob bermagan o'yinchi chiqariladigan soniya
let sdTayyor = false;
async function sdTables(db) {
  if (sdTayyor) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS sd_pl (id TEXT PRIMARY KEY, k TEXT NOT NULL, room INTEGER NOT NULL, name TEXT NOT NULL, ip TEXT NOT NULL, j INTEGER NOT NULL, t INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sd_sig (n INTEGER PRIMARY KEY AUTOINCREMENT, dst TEXT NOT NULL, src TEXT NOT NULL, d TEXT NOT NULL, t INTEGER NOT NULL)"),
    db.prepare("CREATE INDEX IF NOT EXISTS sd_sig_dst ON sd_sig (dst)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sd_st (id TEXT PRIMARY KEY, room INTEGER NOT NULL, s TEXT NOT NULL, q INTEGER NOT NULL, t INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sd_kun (d INTEGER PRIMARY KEY, c INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sd_msg (n INTEGER PRIMARY KEY AUTOINCREMENT, room INTEGER NOT NULL, src TEXT NOT NULL, m TEXT NOT NULL, t INTEGER NOT NULL)"),
  ]);
  sdTayyor = true;
}
const sdMatn = (s) => typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) : "";
const sdName = (s) => String(s || "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
async function sdIce(env) {
  const stun = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return stun;
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, { method: "POST", headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, "content-type": "application/json" }, body: JSON.stringify({ ttl: 14400 }), signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    return r.ok && Array.isArray(d.iceServers) ? d.iceServers : stun;
  } catch { return stun; }
}
async function sdrive(request, env) {
  if (request.method !== "POST") return json({ error: "Faqat POST" }, 405);
  if (!env.DB) return json({ error: "DB ulanmagan" }, 503);
  if (Number(request.headers.get("content-length")) > 90000) return json({ error: "Katta so'rov" }, 413);
  let b; try { const t = await request.text(); if (t.length > 90000) throw 0; b = JSON.parse(t); } catch { return json({ error: "Noto'g'ri so'rov" }, 400); }
  const id = String(b?.id || ""), key = String(b?.key || "");
  if (!/^[a-z0-9]{12}$/.test(id) || !/^[a-z0-9]{24}$/.test(key)) return json({ error: "Noto'g'ri so'rov" }, 400);
  const db = env.DB, now = Math.floor(Date.now() / 1000); await sdTables(db);
  if (b.op === "leave") { await db.batch([db.prepare("DELETE FROM sd_sig WHERE dst=? AND EXISTS (SELECT 1 FROM sd_pl WHERE id=? AND k=?)").bind(id, id, key), db.prepare("DELETE FROM sd_st WHERE id=? AND EXISTS (SELECT 1 FROM sd_pl WHERE id=? AND k=?)").bind(id, id, key), db.prepare("DELETE FROM sd_pl WHERE id=? AND k=?").bind(id, key)]); return json({ ok: true }); }
  let me = await db.prepare("SELECT id,k,room,name,j,t FROM sd_pl WHERE id=?").bind(id).first(), join = false;
  if (me && me.k !== key) return json({ error: "Ruxsat yo'q" }, 403);
  if (b.op === "join") {
    join = true;
    await db.batch([db.prepare("DELETE FROM sd_pl WHERE t<?").bind(now - SD_ESKI), db.prepare("DELETE FROM sd_sig WHERE t<?").bind(now - 60), db.prepare("DELETE FROM sd_st WHERE t<?").bind(now - 60), db.prepare("DELETE FROM sd_msg WHERE t<?").bind(now - 120)]);
    const ip = hex(await hmac("sdrive", (env.BOT_TOKEN || "") + (request.headers.get("cf-connecting-ip") || ""))).slice(0, 16);
    const R = (await db.prepare("SELECT room, COUNT(*) c, SUM(ip=?) q FROM sd_pl WHERE id<>? GROUP BY room ORDER BY c DESC, room").bind(ip, id).all()).results || [];
    if (R.reduce((a, r) => a + r.c, 0) >= SD_MAX) return json({ error: "Hozir joy yo'q" }, 503);
    if (R.reduce((a, r) => a + r.q, 0) >= 12) return json({ error: "Juda ko'p ulanish" }, 429);
    let room = (R.find((r) => r.c < SD_ROOM) || {}).room; if (!room) { const B = new Set(R.map((r) => r.room)); room = 1; while (B.has(room)) room++; }
    let name = ""; const init = String(b.init || "").slice(0, 4096);
    if (init && env.BOT_TOKEN) { try { const v = init.startsWith("sess:") ? await sessVerify(env, db, init.slice(5)) : await verify(init, env.BOT_TOKEN); name = sdName(v?.user?.first_name); } catch { /* mehmon bo'lib kiradi */ } }
    if (!name) name = "Mehmon " + (1000 + parseInt(ip.slice(0, 2) + id.split("").reduce((a, c) => a + c.charCodeAt(0), 0).toString(16), 16) % 9000);
    me = { id, k: key, room, name, j: Date.now(), t: now };
    await db.prepare("INSERT OR REPLACE INTO sd_pl (id,k,room,name,ip,j,t) VALUES (?,?,?,?,?,?,?)").bind(id, key, room, name, ip, me.j, now).run();
  } else if (b.op !== "poll") return json({ error: "Noto'g'ri so'rov" }, 400);
  if (!me) return json({ gone: true });
  const P = (await db.prepare("SELECT id,name,j,room,t FROM sd_pl WHERE t>=? ORDER BY j,id").bind(now - SD_ESKI).all()).results || [], X = P.filter((p) => p.room === me.room);
  const W = []; if (!join && now - me.t >= 20) W.push(db.prepare("UPDATE sd_pl SET t=? WHERE id=?").bind(now, id));
  for (const s of (Array.isArray(b.sig) ? b.sig : []).slice(0, 12)) { const to = String(s?.to || ""), d = s?.d; if (to === id || !X.some((p) => p.id === to) || !d || (d.t !== "o" && d.t !== "a") || typeof d.s !== "string" || d.s.length > 9000) continue; W.push(db.prepare("INSERT INTO sd_sig (dst,src,d,t) VALUES (?,?,?,?)").bind(to, id, JSON.stringify({ t: d.t, s: d.s }), now)); }
  const S = (await db.prepare("SELECT n,src,d FROM sd_sig WHERE dst=? AND t>=? ORDER BY n LIMIT 20").bind(id, now - 60).all()).results || [];
  if (S.length) W.push(db.prepare("DELETE FROM sd_sig WHERE dst=? AND n<=?").bind(id, S[S.length - 1].n));
  // zaxira yo'l: to'g'ridan-to'g'ri ulana olmaganlar holati va yozma chat shu yerdan o'tadi. Oraliq (rl) o'yinchi soniga qarab uzayadi
  let st = Array.isArray(b.st) && b.st.length === 13 && b.st.every(Number.isFinite) && Array.isArray(b.yo) && b.yo.length <= 24 && b.yo.every((p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite)) ? JSON.stringify([b.st, b.yo]) : "";
  const say = sdMatn(b.say); let F = [], M = [], sarf = 0;
  // kunlik chegara: bepul limit asosiy ilova bilan umumiy. 30 mingdan keyin sekinlashadi, 45 mingdan keyin holat o'tkazilmaydi (chat qoladi)
  const zax = !!st; if (st) { const d = Math.floor(now / 86400); sarf = (await db.prepare("SELECT c FROM sd_kun WHERE d=?").bind(d).first())?.c || 0; if (sarf >= 45000) st = ""; else if (Math.random() < .05) W.push(db.prepare("INSERT INTO sd_kun (d,c) VALUES (?,20) ON CONFLICT(d) DO UPDATE SET c=c+20").bind(d)); }
  if (st && st.length < 1600) W.push(db.prepare("INSERT INTO sd_st (id,room,s,q,t) VALUES (?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET room=excluded.room, s=excluded.s, q=sd_st.q+1, t=excluded.t").bind(id, me.room, st, now));
  if (say) { const c = await db.prepare("SELECT COUNT(*) c FROM sd_msg WHERE src=? AND t>=?").bind(id, now - 10).first(); if ((c?.c || 0) < 4) W.push(db.prepare("INSERT INTO sd_msg (room,src,m,t) VALUES (?,?,?,?)").bind(me.room, id, say, now)); }
  if (W.length) await db.batch(W);
  if (st) F = (await db.prepare("SELECT id,s,q,room FROM sd_st WHERE t>=?").bind(now - 20).all()).results || [];
  const c0 = Math.max(0, Math.floor(Number(b.c)) || 0); if (!join) M = (await db.prepare("SELECT n,src,m FROM sd_msg WHERE room=? AND n>? AND t>=? ORDER BY n LIMIT 20").bind(me.room, c0, now - 60).all()).results || [];
  const o = { ok: true, n: Math.max(1, P.length), host: (X.find((p) => p.t >= now - 35) || { id }).id, peers: X.filter((p) => p.id !== id).map((p) => ({ id: p.id, name: p.name, j: p.j })), sig: S.map((s) => ({ from: s.src, d: JSON.parse(s.d) })), msg: M.filter((m) => m.src !== id).map((m) => [m.src, m.m]), c: M.length ? M[M.length - 1].n : c0 };
  if (zax && !st) o.rl = 30;
  if (st) { o.rl = sarf >= 30000 ? 12 : Math.min(12, Math.max(3, F.length * .8)); o.st = F.filter((f) => f.id !== id && f.room === me.room).map((f) => [f.id, f.q, ...JSON.parse(f.s)]); }
  if (join) Object.assign(o, { room: me.room, name: me.name, j: me.j, ice: await sdIce(env) });
  return json(o);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/sdrive") return sdrive(request, env).catch(() => json({ error: "Server xatosi" }, 500));
    if (url.pathname === "/api/lotimg" && env.DB && env.BOT_TOKEN) return lotImg(env, Number(url.searchParams.get("id")) || 0).catch(() => new Response("", { status: 404 }));
    if (url.pathname.startsWith("/api/") && ctx && ctx.waitUntil && env.DB && env.BOT_TOKEN) ctx.waitUntil(giftTick(env, url.origin).catch(() => {}));
    if (url.pathname.startsWith("/api/") && ctx && ctx.waitUntil && env.DB && env.BOT_TOKEN) ctx.waitUntil(bcTick(env, url.origin, url.pathname === "/api/tg" ? 15 : 25).catch(() => {}));
    if (false && url.pathname.startsWith("/api/") && ctx && ctx.waitUntil && env.DB && env.BOT_TOKEN && !(globalThis.__aucNext > Date.now())) { globalThis.__aucNext = Date.now() + 60e3; ctx.waitUntil(aucTables(env.DB).then(() => aucFinish(env, url.origin)).catch(() => {})); }
    if (url.pathname === "/api/tg" && request.method === "POST" && env.BOT_TOKEN) {
      if (request.headers.get("x-telegram-bot-api-secret-token") !== (await webhookSecret(env))) return new Response("no", { status: 403 });
      if (!globalThis.__hookChecked && ctx && ctx.waitUntil) { globalThis.__hookChecked = true; ctx.waitUntil(ensureHook(env, url.origin).catch(() => {})); }
      const work = onTelegram(request, env, url.origin);
      if (ctx && ctx.waitUntil) { ctx.waitUntil(work.catch(() => {})); return new Response("ok"); }
      return work;
    }
    if (url.pathname === "/api/tg-setup" && env.BOT_TOKEN) return setupWebhook(env, url.origin);
    if (url.pathname.startsWith("/api/")) {
      return onRequest({ request, env, params: { path: url.pathname.slice(5).split("/").filter(Boolean) } });
    }
    const res = await env.ASSETS.fetch(request);
    // Sahifa (HTML) keshlanmasin — Telegram har safar eng yangi versiyani ochsin
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("text/html")) {
      const h = new Headers(res.headers);
      h.set("Cache-Control", "no-cache, no-store, must-revalidate");
      return new Response(res.body, { status: res.status, headers: h });
    }
    return res;
  },
};
