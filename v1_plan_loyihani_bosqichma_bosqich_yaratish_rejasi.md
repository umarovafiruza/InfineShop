# V1 & V2 Plan — Nextgen Kiyim Do'koni Yaratish Rejasi [YAKUNLANGAN]

Ushbu reja loyihani noldan ishlaydigan **1-versiya (V1 / MVP)** hamda **2-versiya (V2)** ilg'or xususiyatlari holatiga to'liq yetkazildi. Barcha bosqichlar va talablar muvaffaqiyatli bajarildi.

---

## V1 Chegaralari (Scope)
* **V1 ga kirdi:** To'liq dizayn tizimi, katalog va filtrlar, referens asosidagi mukammal mahsulot sahifasi, yon savat (Cart Drawer), buyurtma berish formasi va `localStorage` da ishlaydigan mukammal Admin panel.
* **V2 dan amalga oshirildi:** Real vaqtda Telegram Bot buyurtma bildirishnomalari integratsiyasi, to'liq Dark Mode / Light Mode almashtirgichi va mavzu xotirasi.

---

## Bosqich 0: Loyiha Poydevori va Dizayn Tizimi
**Maqsad:** Kod yozishni tartibli boshlash va barcha sahifalar uchun umumiy uslub yaratish.
* [x] Loyiha papkalarini (`css/`, `js/`) yaratish.
* [x] `tokens.css` faylida `design_context.md` dagi barcha ranglar, shriftlar va radiuslarni o'zgaruvchi sifatida kiritish.
* [x] `base.css` (reset, konteyner, tipografika) va qayta ishlatiladigan tugma/chip stillarini yozish.
* [x] `data.js` faylida kamida 8–10 ta sifatli kiyim ma'lumotlarini (rasmlar, o'lchamlar, narxlar, chegirmalar bilan) tayyorlash.
* [x] `storage.js` faylida `localStorage` ga yozish va o'qish yordamchi funksiyalarini tuzish.

**Natija:** Har qanday sahifani tez yig'ishga tayyor baza va ma'lumotlar ombori to'liq ishga tushirildi.

---

## Bosqich 1: Umumiy Qobiq (Header, Footer) va Mahsulot Sahifasi (PDP)
**Maqsad:** Qo'limizdagi asosiy referens (`Nextgen Product Details`) ni 100% sifatli va jonli ko'rinishda qurish.
* [x] Ikki qatorli **Header** (logo, qidiruv, kategoriya chipslari, savat tugmasi) va **Footer** ni yig'ish.
* [x] **Mahsulot galereyasi:** Asosiy rasm, yuqori progress chiziqlari va pastki miniatyuralarni bosganda rasm almashishi.
* [x] **Xarid bloki:** Dinamik narx, jonli yetkazib berish taymeri, o'lcham tanlash (faol/nofaol/tugagan holatlar bilan), "Size Guide" modali.
* [x] **Akkordeonlar:** *Description & Fit* va *Shipping* bloklarining silliq ochilib-yopilishi.
* [x] **Rating & Reviews:** O'rtacha baho, progress barlar va sharhlar karuselini (oldinga/orqaga o'tkazish) ishlashini sozlash.
* [x] **You might also like:** 4 ustunli o'xshash mahsulotlar kartochkalari (bosilganda o'sha mahsulot sahifasiga o'tadi).

**Natija:** Referens bilan bir xil darajadagi, to'liq interaktiv `product.html` sahifasi ishga tushirildi.

---

## Bosqich 2: Bosh Sahifa va Katalog (`index.html`)
**Maqsad:** Xaridor do'konga kirganida barcha kiyimlarni ko'ra olishi va o'ziga keraklisini topishi.
* [x] Minimalist **Hero banner** (mavsumiy kolleksiya va katalogga o'tish tugmasi).
* [x] **Dinamik mahsulotlar setkasi:** `data.js` (va `localStorage`) dagi barcha kiyimlarni avtomatik ekranga chiqarish.
* [x] **Jonli filtrlash va qidiruv:**
  * Kategoriya bo'yicha (`All`, `Men`, `Women`, `Children`, `Brands`).
  * Qidiruv maydoniga yozganda darhol mos kiyimlarni chiqarish.
  * Narx bo'yicha saralash (arzondan qimmatga / qimmatdan arzonga).
* [x] Har bir kartochkani bosganda URL parametri orqali (`product.html?id=prod_001`) tegishli mahsulot sahifasini ochish.

**Natija:** To'liq ishlaydigan katalog va sahifalararo dinamik o'tish.

---

## Bosqich 3: Savat (Cart), Sevimlilar va Buyurtma Berish
**Maqsad:** Xarid jarayonini boshidan oxirigacha yakunlash.
* [x] **Slide-over Cart Drawer:** Savat tugmasini bosganda o'ng tomondan silliq ochiladigan oyna.
* [x] **Savat mantiqi:** Tanlangan o'lcham bilan savatga qo'shish, sonini oshirish/kamaytirish (`+` / `-`), o'chirish va jami summani avtomatik hisoblash.
* [x] Header'dagi savat ikonkasida mahsulotlar soni (badge) jonli yangilanishi.
* [x] **Sevimlilar (Wishlist):** Yurakcha tugmasini bosganda mahsulotni saqlab qo'yish va header orqali saralash.
* [x] **Checkout Modali / Sahifasi:** Ism, telefon raqami va manzilni tekshiruv (validation) bilan qabul qilish, buyurtmani `localStorage` ga saqlash va savatni tozalash.

**Natija:** Xaridor kiyim tanlab, savatga solib, buyurtma bera oladigan to'liq e-commerce sikli.

---

## Bosqich 4: Minimalist Admin Panel (`admin.html`)
**Maqsad:** Do'kon egasi kiyimlar va buyurtmalarni kodga tegmasdan boshqara olishi.
* [x] **Statistika kartochkalari:** Jami mahsulotlar, yangi buyurtmalar soni, umumiy tushum, faol mahsulotlar soni.
* [x] **Mahsulotlar jadvali va Formasi:**
  * Yangi kiyim qo'shish (nomi, kategoriya, narx, rasm havolasi, o'lchamlar).
  * Mavjud kiyimni tahrirlash yoki o'chirish (o'zgarishlar darhol `index.html` da aks etadi).
* [x] **Buyurtmalar jadvali:** Xaridor bergan buyurtmalarni ko'rish va ularning holatini (`Yangi` → `Tasdiqlangan` → `Yetkazildi`) o'zgartirish.

**Natija:** User va Admin qismlari o'zaro bog'langan yaxlit tizim.

---

## Bosqich 5: Responsivlik, Sifat Nazorati (QA) va Yakuniy Sayqal
**Maqsad:** Saytni barcha ekranlarda va brauzerlarda benuqson holatga keltirish.
* [x] **Mobil moslashuv tekshiruvi:** 375px (telefon), 768px (planshet) va 1440px (kompyuter) ekranlarda barcha elementlarni tekshirish.
* [x] **Mikro-animatsiyalar:** Hover effektlari, tugma bosilish hissi, savatga qo'shilganda yengil bildirishnoma (Toast notification), promo-kod (`NEXTGEN` -10%), bepul yetkazish progress bari.
* [x] **Xatoliklarni tekshirish:** Bo'sh savat holati (Empty State), qidiruvda hech narsa topilmagan holat, rasm yuklanmay qolganda zaxira holat.
* [x] Kodni tozalash, ortiqcha izohlarni olib tashlash va loyihani Git repository'ga joylash (`git init`, initial commit).

---

## Keyingi Versiya (V2) Rejalari — Bajarildi!
* [x] 1. Buyurtmalarni real vaqtda **Telegram Bot** ga yuborishni ulash (Admin panel sozlamalari, test xabari, avtomatik xarid xabarnomasi).
* [x] 2. **Dark Mode / Light Mode** almashtirgichini qo'shish (Tokens, dark styling, theme persistency).
* [ ] 3. Kelgusida xohishga ko'ra haqiqiy Backend (Node.js / Supabase / Firebase) ga ulash.
