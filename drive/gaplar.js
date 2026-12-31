// O'yindagi barcha gaplar: id -> [ovoz, rol, ohang, tezlik (ovoz balandligi), matn]. Ovoz fayllari shu jadvaldan tayyorlanadi: assets/ovoz/<id>.mp3
// ovoz: m1 erkak, f1 ayol. Raqam va inglizcha so'zlar so'z bilan yoziladi
const I = ["m1", "assistant_formal", "serious", .96], T = ["m1", "emotional", "irritated", .93], O = ["m1", "emotional", "upset", 1.06], N = ["f1", "assistant_formal", "neutral", 1], D = ["f1", "operator", "serious", .97];
export const GAP = {
  // militsiya: mashina yonida
  yp1: [...I, "Assalomu alaykum. Yo'l patrul xizmati inspektoriman. Hujjatlaringizni ko'rsating."],
  yp_odam: [...I, "Piyodani urib yuborganingiz haqida xabar tushdi. Siz bilan bo'limga boramiz."],
  yp_ball: [...I, "Jarima ballaringiz o'n ikkidan oshib ketgan. Siz bilan bo'limga boramiz."],
  yp_ketish: [...I, "Siz hodisa joyidan ketib qolgansiz. Siz bilan bo'limga boramiz."],
  yp_qarz: [...I, "To'lanmagan jarimalaringizning muddati o'tib ketgan. Siz bilan bo'limga boramiz."],
  yp_qoch: [...T, "Nega to'xtamadingiz? Mashinadan tushing! Siz bilan bo'limga boramiz."],
  karnay: ["m1", "emotional", "angry", .9, "To'xtang! Mashinani yo'l chetiga oling!"],
  // bo'lim
  nav1: [...I, "O'rtoq navbatchi, bir nafar haydovchini olib keldik."],
  nav2: [...D, "Tushunarli. Avval suratga oling, keyin so'roq xonasiga olib kiring."],
  sur1: [...D, "Taxtachani ushlang va kameraga qarang. Qimirlamang."],
  sur2: [...D, "Endi yon tomonga buriling."],
  sur3: [...D, "Bo'ldi, tayyor."],
  // so'roq
  t_odam: [...T, "Xo'sh, piyodani urib yubordingiz. Nima bo'ldi? Gapiring!"],
  t_ball: [...T, "Xo'sh, ballaringiz o'n ikkidan oshdi. Qoidalarni nega buzyapsiz?"],
  t_ketish: [...T, "Hodisa joyidan nega ketib qoldingiz? Odamlar yordam kutib qolgan edi!"],
  t_qarz: [...T, "Shuncha jarima yig'ilib qolibdi. Nega vaqtida to'lamadingiz?"],
  t_qoch: [...T, "Sirena yoqilgan edi. Nega to'xtamay qochdingiz?"],
  t_tez: [...T, "Shu paytda tezligingiz qancha edi?"],
  t_yordam: [...T, "Tez yordam chaqirdingizmi?"],
  t_kamera: [...T, "Menga yolg'on gapirmang! Hammasi kameraga yozilgan. Tez yordam chaqirdingizmi?"],
  t_xavf: [...T, "Boshqa odamlarning hayotini xavf ostiga qo'yganingizni tushunasizmi?"],
  t_yana: [...T, "Yana shunday qilasizmi?"],
  t_rost: ["m1", "assistant_formal", "calm", .93, "Rostini aytganingiz yaxshi bo'ldi."],
  t_yolgon: [...T, "Yolg'on gapirmang. Kamerada hammasi ko'rinib turibdi."],
  t_yoz: ["m1", "assistant_formal", "neutral", .93, "Yaxshi, yozib qo'ydik."],
  // haydovchi javoblari
  h_iqror: [...O, "Aybimga iqrorman."], h_kormay: ["m1", "emotional", "worried", 1.06, "Ko'rmay qoldim, rostdan ham ko'rmadim."], h_emas: ["m1", "emotional", "irritated", 1.06, "Bu men emasman, boshqa mashina edi!"],
  h_tez1: [...O, "Tezligim mana shuncha edi, rostini aytyapman."], h_tez0: ["m1", "emotional", "confused", 1.06, "Bilmadim, eslay olmayman."], h_tez2: ["m1", "emotional", "worried", 1.06, "Juda sekin ketayotgan edim."],
  h_yordam: ["m1", "emotional", "worried", 1.06, "Ha, chaqirdim. Tez yordam yo'lda."], h_hozir: ["m1", "emotional", "hurried", 1.06, "Hali yo'q, hozir chaqiraman!"], h_ishim: ["m1", "emotional", "irritated", 1.06, "Bu mening ishim emas."],
  h_xato: [...O, "Xatoyimni tushundim. Kechiring."], h_shosh: ["m1", "emotional", "hurried", 1.06, "Shoshayotgan edim, ishga kechikayotgandim."], h_qorq: ["m1", "emotional", "worried", 1.06, "Qo'rqib ketdim."],
  h_tushun: [...O, "Ha, tushunaman."], h_zarar: ["m1", "emotional", "irritated", 1.06, "Hech kimga zarar yetmadi-ku."], h_yoq: [...O, "Yo'q, boshqa takrorlanmaydi. So'z beraman."], h_bilmay: ["m1", "emotional", "confused", 1.06, "Bilmadim, ko'ramiz."],
  // qaror va uzr
  x_mahrum: [...I, "Qaror. Siz haydovchilik huquqidan mahrum qilindingiz. Mashinangiz jarima maydoniga olib boriladi."],
  x_odam: [...I, "Qaror. Ish sudga yuboriladi. Mashinangiz jarima maydoniga olib boriladi."],
  x_qarz: [...I, "Qaror. Barcha jarimalar to'langunicha mashinangiz jarima maydonida turadi."],
  uzr0: [...D, "Marhamat, minbarga chiqing. Shahar ahlidan uzr so'rang."],
  uzr: [...O, "Hurmatli shahrixonliklar! Men yo'l qoidasini buzdim. Buning uchun barchangizdan uzr so'rayman. Bunday xato boshqa takrorlanmaydi. Siz ham yo'lda ehtiyot bo'ling!"],
  // imtihon
  im0: [...N, "Haydovchilik huquqini qaytarish uchun imtihon topshirasiz. Besh savoldan kamida to'rttasiga to'g'ri javob bering."], im1: [...N, "To'g'ri!"], im2: [...N, "Noto'g'ri."], im3: ["f1", "assistant", "cheerful", 1, "Tabriklaymiz! Haydovchilik guvohnomangiz qaytarildi."], im4: [...N, "Afsuski, imtihondan o'tmadingiz. Qaytadan urinib ko'ring."],
  im_s0: [...N, "Svetofor sariq yondi, chiziqqacha to'xtash mumkin. Nima qilasiz?"], im_s1: [...N, "Aholi yashash joyida, belgi bo'lmasa, eng yuqori tezlik qancha?"], im_s2: [...N, "Piyoda belgilangan joydan o'tyapti. Siz nima qilasiz?"], im_s3: [...N, "Yo'l transport hodisasidan keyin nima qilish kerak?"], im_s4: [...N, "Bir yil ichida necha balldan oshsa, huquqdan mahrum qilinadi?"], im_s5: [...N, "Qizil chiroqda to'xtash chizig'i mashina tagida qoldi. Bu nima hisoblanadi?"], im_s6: [...N, "Ho'l yo'lda to'xtash masofasi qanday o'zgaradi?"], im_s7: [...N, "Tez yordam chaqiruv belgisi bilan kelyapti. Siz nima qilasiz?"],
  // jarima maydoni
  qor1: ["m1", "emotional", "elderly", .9, "Assalomu alaykum, o'g'lim. Mashinangiz shu yerda turibdi. To'lovni qilsangiz, olib ketasiz."], qor2: ["m1", "emotional", "elderly", .9, "Mana, kalitingiz. Endi ehtiyot bo'lib haydang."],
  // navigator
  nv_ong2: [...N, "Ikki yuz metrdan keyin o'ngga buriling."], nv_chap2: [...N, "Ikki yuz metrdan keyin chapga buriling."], nv_ong: [...N, "O'ngga buriling."], nv_chap: [...N, "Chapga buriling."], nv_togri: [...N, "To'g'riga yuring."], nv_orqa: [...N, "Iloji bo'lsa, orqaga qayrilib oling."], nv_yetdi: [...N, "Manzilga yetib keldingiz."], nv_radar: [...N, "Oldinda kamera bor. Tezlikni pasaytiring."], nv_yol: [...N, "Yo'nalish tuzildi. Oq yo'l!"],
  j_tez: [...N, "Tezlikni oshirdingiz. Jarima yozildi."], j_qizil: [...N, "Qizil chiroqda o'tdingiz. Jarima yozildi."], j_chiziq: [...N, "To'xtash chizig'ini bosdingiz. Jarima yozildi."], j_tola: [...N, "Jarima to'landi. Rahmat."], j_ball: [...N, "Diqqat! Jarima ballaringiz sakkizga yetdi."], j_yth: [...N, "Yo'l transport hodisasi! To'xtang va joyidan ketmang."],
  m_yoq: [...N, "Yoqilg'i kam qoldi."], m_buz: [...N, "Mashina buzildi. Ta'mirlash kerak."], m_sot: ["f1", "assistant", "cheerful", 1, "Tabriklaymiz! Mashina endi sizniki."], m_salom: ["f1", "assistant", "warm", 1, "Shahrixon Drayvga xush kelibsiz! Oq yo'l tilaymiz."],
  // taksi yo'lovchilari: e erkak, a ayol
  e_salom: ["m1", "emotional", "friendly", 1.02, "Assalomu alaykum, aka! Bo'shmisiz? Ketdik."], e_joy: ["m1", "emotional", "friendly", 1.02, "Manzil navigatorda ko'rinib turibdi. Bemalol haydang."], e_sekin: ["m1", "emotional", "worried", 1.02, "Aka, sekinroq haydang, iltimos!"], e_voy: ["m1", "emotional", "angry", 1.02, "Voy! Ehtiyot bo'ling-da, aka!"], e_rahmat: ["m1", "emotional", "grateful", 1.02, "Rahmat, aka! Omad yor bo'lsin."], e_gap1: ["m1", "emotional", "curious", 1.02, "Shahrixon ham o'zgarib ketdi-ya. Yo'llar chiroyli bo'libdi."], e_gap2: ["m1", "emotional", "joking", 1.02, "Shahrixon pichog'ini bilasiz-a? Dunyoga mashhur!"],
  a_salom: ["f1", "emotional", "friendly", 1, "Assalomu alaykum, uka. Bozorga yaqinroq olib borib qo'ying."], a_joy: ["f1", "emotional", "calm", 1, "Shoshmasdan, ehtiyot bo'lib haydang, xo'pmi?"], a_sekin: ["f1", "emotional", "worried", 1, "Voy, sekinroq! Yuragim yorilib ketdi!"], a_voy: ["f1", "emotional", "angry", 1, "Voy, o'lay! Ko'zingizga qarang!"], a_rahmat: ["f1", "emotional", "grateful", 1, "Rahmat, uka. Barakalla, baraka toping!"], a_gap1: ["f1", "emotional", "curious", 1, "Bozorda bugun mevalar juda arzon ekan."], a_gap2: ["f1", "emotional", "friendly", 1, "Bolalarni bog'chadan olib kelishim kerak edi."],
  // piyodalar
  o_salom1: ["m1", "emotional", "friendly", .98, "Assalomu alaykum! Yaxshimisiz?"], o_salom2: ["f1", "emotional", "friendly", 1.03, "Assalomu alaykum! Ishlaringiz yaxshimi?"], o_salom3: ["m1", "emotional", "elderly", .88, "Vaalaykum assalom, o'g'lim. Omon bo'ling."], o_hoy1: ["m1", "emotional", "angry", 1, "Hoy! Ko'zingga qara!"], o_hoy2: ["f1", "emotional", "angry", 1.03, "Voy! Sekinroq hayda!"], o_hoy3: ["m1", "emotional", "irritated", .9, "Bu nima haydash? Uyat emasmi?"], o_ogriq: ["m1", "emotional", "upset", 1, "Voy, oyog'im!"], o_choy: ["m1", "emotional", "joking", .95, "Keling, bir piyola choy ichib keting!"], o_yol: ["f1", "emotional", "grateful", 1.03, "Yo'l berganingiz uchun rahmat!"],
  // topshiriqlar
  tp_meva: ["m1", "emotional", "friendly", 1, "Assalomu alaykum! Bozordan mevalarni yuklab, Imkonga olib boring."],
  tp_pichoq: ["m1", "emotional", "friendly", .95, "Usta pichoqlarni tayyorlab qo'ydi. Mehmonlarga yetkazib bering, faqat ehtiyot bo'ling."],
  tp_non: ["f1", "emotional", "hurried", 1.03, "Non hozirgina tandirdan chiqdi! Sovib qolmasin, tezroq olib boring."],
  tp_maktab: ["f1", "assistant_formal", "neutral", 1, "Bolani maktabga olib borib qo'ying. Iltimos, qoidani buzmang."],
  tp_chinni: ["f1", "emotional", "worried", 1, "Mashinada chinni idishlar bor. Hech narsaga urilmang, iltimos!"],
  tp_tez: ["m1", "emotional", "hurried", 1.05, "Bemorni tez kasalxonaga olib borish kerak! Tezroq, lekin ehtiyot bo'ling!"],
  tp_poyga: ["m1", "emotional", "joking", 1.04, "Qani, ko'ramiz, kim zo'r! Marrada kutaman, aka!"],
  tp_toy: ["m1", "emotional", "friendly", .97, "To'y karvonini siz boshlab borasiz. Shoshilmang, hammamiz orqangizdamiz."],
  tp_tugruq: ["m1", "emotional", "hurried", 1.05, "Men ota bo'ldim! Avval gul olaylik, keyin tug'ruqxonaga haydang!"],
  tp_halol: [...I, "Bugun namunali haydovchi bo'ling. Shaharni birorta jarimasiz aylanib chiqing."],
  tp_tun: ["m1", "emotional", "calm", .94, "Kech bo'lib qoldi, yo'l uzoq. Chiroqlarni yoqing va yo'lga chiqing."],
  tp_usta: ["m1", "emotional", "irritated", .92, "Shahrixonda mendan o'tadigan haydovchi yo'q. Isbotlab ko'ring!"],
  tp_yutuq: ["m1", "emotional", "grateful", 1, "Zo'r! Katta rahmat, ishni uddaladingiz!"],
  tp_yiqildi: ["m1", "emotional", "calm", .97, "Bo'lmadi. Mayli, yana bir urinib ko'ring."],
  // avariya
  av_ypx: [...I, "Hodisa joyini ko'zdan kechirdim. Bayonnoma tuzamiz. Bundan keyin ehtiyot bo'lib haydang."],
  av_tez: ["f1", "assistant_formal", "neutral", 1, "Tez yordam keldi. Xayriyat, jiddiy jarohat yo'q ekan."],
  av_kel: ["m1", "emotional", "calm", 1, "Mayli, kelishdik. Keyingi safar ehtiyot bo'ling."],
  av_evak: ["m1", "emotional", "friendly", .97, "Evakuator keldi. Mashinangizni ustaxonaga olib boramiz."],
};
