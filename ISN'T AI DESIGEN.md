# ISN'T AI DESIGN — Qat'iy Dizayn Standartlari

Ushbu hujjat loyihada sun'iy intellekt (AI) tomonidan generatsiya qilingan arzon, didsiz va betartib ko'rinishlarning (AI aesthetic) oldini olish uchun joriy qilingan qat'iy talablarni belgilaydi.

---

## 1. Asosiy Qoida (Zero Meaningless Icons & Emojis on Web)
* **Veb-sayt interfeysida har xil keraksiz iconlar, status belgilari, gif, emoji va boshqa bema'ni piktogrammalar bo'lishi qat'iyan man etiladi.**
* E-commerce, xususan zamonaviy kiyim do'konlari (masalan: *Zara, COS, Apple, Fear of God, Arc'teryx, Uniqlo*) interfeysida bolalarcha emojilar yoki keraksiz gif/animatsiyalar ishlatilmaydi.
* Foydalanuvchi diqqatini chalg'ituvchi rang-barang status nuqtalari va ortiqcha bezaklar olib tashlanadi.

---

## 2. Veb-saytda Nimadan Voz Kechiladi?
1. **Emojilar (Emojis):** Sarlavhalar, tugmalar, kartochkalar, to'lov usullari yoki bildirishnomalarda barcha turdagi emojilardan to'liq voz kechiladi.
2. **GIF va og'ir/keraksiz piktogrammalar:** Har qanday GIF tasvirlar, sun'iy harakatlanuvchi piktogrammalar taqiqlanadi.
3. **Bema'ni status belgilari:** `●`, `✓`, `⚠`, `ℹ` kabi arzon belgilar o'rniga aniq, o'qilishi oson va chiroyli tipografik badge'lar qo'llaniladi.
4. **AI cliché bezaklari:** Har bir sarlavhaga yulduzcha (`✨`), chaqmoq (`⚡`), olov (`🔥`) yoki savatcha emojisi qo'yish odati butunlay bekor qilinadi.

---

## 3. Veb-saytda O'rniga Nima Qo'llaniladi? (Editorial Minimalizm)
* **Toza Tipografika (Clean Typography):** Ierarxiya shrift o'lchami (`font-size`), qalinligi (`font-weight`) va oq bo'shliq (`whitespace`) orqali shakllantiriladi.
* **Minimalist Indekslar (Editorial Indexing):** Bo'limlar yoki afzalliklarni ajratish uchun bolalarcha emojilar o'rniga nozik raqamlar (`01`, `02`, `03`) yoki oddiy matnli tavsiflar ishlatiladi.
* **Faqat Zaruriy Monoxrom SVG:** Qidiruv, savat, yopish (`✕`), menyu va yurakcha kabi faqat eng zarur navigatsiya elementlarida nozik, 1.5–2px qalinlikdagi bir xil chiziqli monoxrom SVG vektorlaridan foydalaniladi.
* **To'lov Tizimlari:** Emojisiz, toza matnli yoki rasmiy monoxrom brend yorliqlari (masalan: *Yetkazilganda naqd/karta*, *Click*, *Payme*).
* **Xabarnomalar (Toasts):** Bolalarcha emojilar o'rniga professional nozik hoshiyalar, yengil soyalar va ravshan matn.

---

## 4. Tatbiq Qilish Majburiyati
Ushbu qoidalar loyihadagi barcha sahifalarda ([index.html](file:///c:/Users/User/Desktop/project1/InfineShop%20for%20clothes/index.html), [product.html](file:///c:/Users/User/Desktop/project1/InfineShop%20for%20clothes/product.html), [admin.html](file:///c:/Users/User/Desktop/project1/InfineShop%20for%20clothes/admin.html)) va JavaScript veb-modullarida birdek to'liq qo'llanadi.

---

## 5. FAQAT Telegram Bot Uchun Maxsus Qoida (Telegram Bot Design Specification)
Veb-sayt interfeysidan farqli o'laroq, **FAQAT Telegram Botda (@InfineShop_bot)** xabarlar o'qilishi oson, tartibli va taqdim etilgan namunadagi kabi maxsus Telegram statistik belgilari va piktogrammalari bilan shakllantiriladi.

### 5.1. Yangi Buyurtma Xabarnomasi Formati:
```text
🛍️ YANGI BUYURTMA #ORD-XXXX

👤 Mijoz: Ism Familiya
📞 Telefon: +998901234567
📍 Yetkazish manzili: Toshkent sh., Chilonzor tumani, 9-mavze

📦 Buyurtma tarkibi:
  ▫️ Mahsulot nomi (O'lcham, 1x) — $XX.XX
  ▫️ Mahsulot nomi (O'lcham, 2x) — $XX.XX

💰 Jami summa: $XX.XX
🚚 Yetkazib berish: Standart
🕒 Vaqt: YYYY-MM-DD HH:mm:ss

🤖 InfineShop Store (@InfineShop_bot)
```

### 5.2. Bot Statistikasi Formati:
```text
📊 INFINESHOP DO'KON STATISTIKASI
────────────────────
👕 Faol kiyimlar: 8 ta to'plam
📦 Jami buyurtmalar: X ta
⚡ Yangi buyurtmalar: X ta yangi
💰 Jami tushum: $XXX.XX
📈 Ko'rsatkich: Barqaror savdo o'sishi
🕒 Vaqt: YYYY-MM-DD HH:mm:ss

🤖 InfineShop Store (@InfineShop_bot)
```

> **Eslatma:** Ushbu belgilar (🛍️, 👤, 📞, 📍, 📦, 💰, 🚚, 🕒, 🤖, 📊, ⚡) **FAQAT va FAQAT** Telegram Bot xabarlarida ishlatiladi. Saytning o'zi (UI) 100% toza va minimalist bo'lib qoladi.
