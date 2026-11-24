# Design Context — Minimalist Kiyim Do'koni (Nextgen Uslubi)

Ushbu hujjat kiyim do'koni veb-saytining barcha vizual qoidalari, rang tizimi, tipografika, komponentlar arxitekturasi va UX standartlarini belgilaydi. Barcha sahifalar (User va Admin) ushbu dizayn tizimiga qat'iy amal qilishi kerak.

---

## 1. Dizayn Falsafasi va Umumiy Kayfiyat
* **Uslub:** Zamonaviy Editorial Minimalizm (Minimalist E-commerce).
* **Asosiy tamoyil:** Interfeys mahsulotdan ustun kelmasligi kerak. Oq bo'shliq (whitespace), yumshoq burchaklar va aniq tipografik iyerarxiya orqali butun diqqat kiyim suratlariga va "Add to Cart" harakatiga qaratiladi.
* **Vizual muvozanat:** Yorqin oq fon ustida qora (`#111111`) asosiy harakat tugmalari kuchli kontrast hosil qiladi, ikkilamchi elementlar esa och kulrang yuzalar bilan ajratiladi.

---

## 2. Ranglar Palitrasi (Design Tokens)

CSS o'zgaruvchilari (`:root`) sifatida ishlatilishi kerak bo'lgan asosiy ranglar:

| Token nomi | HEX kodi | Vazifasi |
| :--- | :--- | :--- |
| `--bg-page` | `#FFFFFF` | Asosiy sahifa foni |
| `--bg-surface` | `#F6F6F6` | Qidiruv maydoni, o'lcham tugmalari (nofaol), rasm kartochkalari foni |
| `--bg-subtle` | `#F9FAFB` | Ichki kartochkalar va yengil ajratilgan bloklar |
| `--text-primary` | `#111111` | Sarlavhalar, narxlar, asosiy matnlar |
| `--text-secondary` | `#6B7280` | Ta'riflar, sanalar, yordamchi matnlar, breadcrumb |
| `--text-muted` | `#9CA3AF` | Placeholder matnlar, sotuvda yo'q (out-of-stock) elementlar |
| `--border-default` | `#E5E7EB` | Kartochka chegaralari, akkordeonlar, ajratuvchi chiziqlar |
| `--btn-primary-bg` | `#111111` | Asosiy tugmalar (Add to Cart, faol o'lcham) |
| `--btn-primary-text` | `#FFFFFF` | Asosiy tugma matni |
| `--accent-star` | `#F59E0B` | Reyting yulduzchalari |
| `--badge-sale-bg` | `#FEE2E2` | Chegirma yorlig'i foni (`-20%`, `-30%`) |
| `--badge-sale-text` | `#EF4444` | Chegirma yorlig'i matni |
| `--status-success` | `#10B981` | Savatga qo'shildi / Buyurtma qabul qilindi xabarnomalari |

---

## 3. Tipografika Tizimi
* **Shrift oilasi:** `'Plus Jakarta Sans'`, `'Inter'`, yoki tizimning zamonaviy sans-serif shriftlari (`-apple-system, BlinkMacSystemFont, sans-serif`).
* **Iyerarxiya:**
  * **Display / Bo'lim sarlavhasi** (masalan, *"You might also like"*): `36px–44px`, SemiBold (`600`), `letter-spacing: -0.02em`.
  * **Katta reyting raqami** (*"4,5"*): `64px–72px`, Bold (`700`), `line-height: 1`.
  * **Mahsulot nomi (H1):** `28px–32px`, SemiBold (`600`).
  * **Mahsulot narxi:** `20px–24px`, Bold (`700`).
  * **Kartochka sarlavhasi / Akkordeon sarlavhasi:** `15px–16px`, Medium/SemiBold (`500–600`).
  * **Asosiy matn (Body):** `14px–15px`, Regular (`400`), `line-height: 1.6`.
  * **Kichik yorliqlar (Badge, Breadcrumb, Metadata):** `12px–13px`, Medium (`500`).

---

## 4. Shakllar, Radiuslar va Masofalar (Layout & Spacing)
* **Konteyner kengligi:** `max-width: 1280px`, markazlashtirilgan, yon chetlardan `padding: 0 24px` (mobilda `16px`).
* **Burchak radiuslari (`border-radius`):**
  * **Pill (To'liq yumaloq):** `9999px` — asosiy tugmalar, qidiruv maydoni, kategoriya chipslari, o'lcham tugmalari, chegirma yorliqlari.
  * **Katta kartochkalar va asosiy rasmlar:** `20px–24px`.
  * **O'rtacha kartochkalar (Akkordeon, Sharhlar, Kichik rasmlar):** `14px–16px`.
* **Bo'limlar orasidagi masofa:** Desktopda `64px–80px`, mobilda `40px–48px`.
* **Grid tizimi:**
  * Mahsulot sahifasi (Hero): 2 ustunli (`1.1fr 0.9fr` yoki `52% / 48%`), `gap: 48px`.
  * Katalog / Tavsiya etilgan mahsulotlar: Desktopda `4 ustun`, planshetda `2–3 ustun`, mobilda `2 ustun` (`gap: 20px–24px`).

---

## 5. Asosiy Komponentlar Tuzilishi (Referens tahlili asosida)

1. **Ikki qatorli Header (Navigation):**
   * *1-qator:* Chapda menyu tugmasi (hamburger), markazda brend logotipi (dumaloq belgi + nom), o'ngda yordamchi havolalar (`About`, `FAQs`) va savat tugmasi.
   * *2-qator:* `Categories` va `New Product` ochiluvchi menyulari, markazda pill shaklidagi qidiruv maydoni, o'ngda tezkor kategoriya chipslari (`Men`, `Women`, `Children`, `Brands`).
2. **Mahsulot Galereyasi (Product Gallery):**
   * Katta vertikal asosiy rasm (`aspect-ratio: 3/4`).
   * Rasmning yuqori qismida hikoya (story) uslubidagi slayd indikator chiziqlari.
   * Rasmning pastki qismida oq hoshiyali 3 ta miniatyura (thumbnail) kartochkalari — bosilganda asosiy rasm silliq almashadi.
3. **Xarid Bloki (Buy Box):**
   * Kategoriya yorlig'i (masalan, `Man Fashion`), mahsulot nomi, narxi.
   * Shoshilinch yetkazib berish banneri (jonli taymer bilan: *"Order in 02:30:25 to get next day delivery"*).
   * O'lcham tanlagich (`S, M, L, XL, XXL`): 3 ta holatga ega — *Tanlangan* (qora fon, oq matn), *Mavjud* (och kulrang fon, qora matn), *Tugagan* (xira matn va ustidan chizilgan).
   * Harakat qatori: To'liq kenglikdagi `Add to Cart` tugmasi + yonida yumaloq `Sevimlilar` (yurakcha) tugmasi.
4. **Akkordeonlar (Description & Shipping):**
   * Yengil hoshiyali (`1px solid #E5E7EB`) alohida kartochkalar shaklida.
   * *Shipping* bloki ichida 2x2 ikonka-matn setkasi (Chegirma, Qadoqlash, Yetkazib berish muddati, Taxminiy sana).
5. **Reyting va Sharhlar (Rating & Reviews):**
   * Chap qism: Katta o'rtacha ball (`4,5 / 5`), sharhlar soni va 5 yulduzdan 1 yulduzgacha gorizontal progress barlar.
   * O'ng qism: Yulduzchalar, sana, mijoz fikri va avatari joylashgan karusel kartochkasi.
6. **Mahsulot Kartochkasi (Product Card):**
   * `aspect-ratio: 4/5` yumaloq burchakli rasm (hover bo'lganda rasm yengil `scale(1.03)` kattalashadi).
   * Pastda: Mahsulot nomi, yulduzcha + raqamli baho, joriy narx, eski chizilgan narx va qizil chegirma yorlig'i.
7. **Footer:**
   * 5 ustunli tuzilma (Brend ta'rifi + ijtimoiy tarmoqlar va 4 ta havolalar ustuni).
   * Eng pastda mualliflik huquqi va to'lov tizimlari belgilari.

---

## 6. Referensda Aniqlangan UX Kamchiliklar va Bizning Yaxshilanishlarimiz
Referens vizual jihatdan juda kuchli, lekin real kiyim do'koni sifatida quyidagi detallarni yaxshilash shart:
* **Savat indikatori (Cart Badge):** Yuqori o'ng burchakdagi savat ikonkasida ichidagi mahsulotlar sonini ko'rsatuvchi kichik qora doiracha qo'shiladi.
* **Tugagan o'lcham kontrasti:** Referensda `XL` o'lchami juda xira ko'rinadi. Bizda tugagan o'lchamga nozik diagonal chiziq (`line-through`) va aniqroq chegaralar beriladi, shunda foydalanuvchi xatolik deb o'ylamaydi.
* **Rang tanlash va O'lcham jadvali:** Kiyim savdosida muhim bo'lgan **Rang tanlagich (Color Swatches)** hamda **"Size Guide"** (o'lchamlar jadvali modali) havolasi qo'shiladi.
* **Mobil moslashuv (Mobile-First):**
  * 2-qator kategoriya chipslari mobilda gorizontal skroll (`overflow-x: auto`) bo'ladi.
  * Mobil ekranda mahsulot sahifasida pastga qotirilgan (sticky) `Add to Cart` paneli qulaylik beradi.