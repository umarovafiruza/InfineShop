# Taqiqlangan Dizaynlar va Vizual Standartlar — InfineShop

Ushbu hujjat **InfineShop** veb-ilovasi interfeysida foydalanuvchi diqqatini bo'lmaslik, mahsulotlarning premium ko'rinishini saqlash va haqiqiy **Zamonaviy Editorial Minimalizm** talablariga rioya qilish maqsadida yaratilgan.

Interfeysga har qanday o'zgartirish yoki yangi komponent qo'shilganda ushbu qoidalarga so'zsiz amal qilinishi shart.

---

## 🚫 Qat'iyan Taqiqlangan Dizayn Elementlari

### 1. Har xil statusli va bezakli Emojilar (No Emojis)
* **Taqiqlanadi:** Tugmalar, sarlavhalar, xabarlar yoki holat (status) ko'rsatkichlarida har xil emojilarni ishlatish (masalan: 🔥, 💥, ⚡, 🎉, 🚀, 😱, 👕, 📦, 🟡, 🟢, 🔴, va h.k.).
* **Nega taqiqlanadi:** Emojilar operatsion tizimga qarab har xil ko'rinadi (Apple, Android, Windows) va saytning jiddiy, minimalist brend imijini arzonlashtiradi.
* **O'rniga nima ishlatiladi:** 
  * Faqat bitta uslubdagi toza, 1.5px–2px qalinlikdagi **SVG chiziqli ikonlar** (Feather/Lucide ikonlari kabi).
  * Holatlar uchun toza tipografik pill-badglar (masalan: `Yangi`, `Tasdiqlangan`, `Yetkazildi`).

---

### 2. GIF-lar va Pala-partish Animatsiyalar (No GIFs)
* **Taqiqlanadi:**
  * Harakatlanuvchi GIF rasmlar (memlar, animatsiyalangan stikerlar, looping bannerlar).
  * Sahifani ochganda yoki aylanib ko'rganda to'xtovsiz qimirlab turadigan GIF formatdagi bannerlar.
* **Nega taqiqlanadi:** GIFlar sahifaning yuklanish tezligini (Core Web Vitals) pasaytiradi, piksellari xira bo'ladi va xaridor diqqatini kiyimdan chalg'itadi.
* **O'rniga nima ishlatiladi:**
  * Professional, yuqori sifatli statik suratlar (WebP, PNG, JPG).
  * Sokin va nafis CSS mikro-animatsiyalari (masalan: `transition: all 200ms ease`).

---

### 3. "AI Aesthetics" / Sun'iy Dizayn Belgilari (No AI Visual Clutter)
* **Taqiqlanadi:**
  * Sun'iy intellekt vositalariga xos sun'iy, yaltiroq (hyper-glossy / plastic) matolar va soxta odam yuzlari.
  * O'ta yorqin neon nurlar, kislotali gradientlar va yorug'lik sochib turuvchi hoshiyalar (glow effects).
  * Sun'iy, murakkab 3D shakllar va vizual tartibsizlik.
* **Nega taqiqlanadi:** InfineShop tabiiy paxta, haqiqiy bichim va shahar uslubini ifodalaydi. AI sun'iyligi mijozda ishonchsizlik uyg'otadi.
* **O'rniga nima ishlatiladi:**
  * Haqiqiy mato teksturasi, tabiiy yorug'lik va neytral fonga ega fotokompozitsiya.
  * Oq, qora va sokin kulrang yuzalardan iborat toza tipografik tartib.

---

### 4. Miltillab Turuvchi (Blinking / Flickering) Iconlar va Elementlar (No Blinking Effects)
* **Taqiqlanadi:**
  * Doimiy ravishda ko'zga tashlanib miltillovchi, yonib-o'chuvchi (blinking / flashing) ikonalar va tugmalar.
  * Diqqatni jalb qilish uchun asabiylashtiruvchi tezlikda sakrovchi yoki miltillovchi ogohlantirishlar.
  * Sun'iy ravishda shoshiltiruvchi (aggressive countdowns / flashing warning banners) elementlar.
* **Nega taqiqlanadi:** Miltillovchi elementlar xaridorni toliqtiradi, foydalanuvchi tajribasini (UX) buzadi va veb-standartlar (WCAG accessibility) bo'yicha salbiy baholanadi.
* **O'rniga nima ishlatiladi:**
  * Sokin va xotirjam ko'rinish.
  * Faqat foydalanuvchi kursor olib borganda (hover) yengil va silliq reaksiya (masalan, `transform: scale(1.05)`).
  * Taymerlar va hisoblagichlar sokin `tabular-nums` shriftida harakatsiz turishi kerak.

---

## 📊 Taqqoslash Jadvali

| Element | ❌ Taqiqlangan (Qilmang) | ✅ Ruxsat etilgan (InfineShop Standarti) |
| :--- | :--- | :--- |
| **Ikonkalar** | Har xil emojilar (🔥, 📦, ⚡) | Toza SVG chiziqli piktogrammalar (`stroke-width: 2px`) |
| **Harakat** | Miltillovchi belgilar, looping GIF-lar | Statik holat, kursor tekkanda 180ms li silliq hover |
| **Ranglar** | Neon, kislotali sun'iy gradientlar | Monoxrom palitra (`#111111`, `#FFFFFF`, `#F6F6F6`) + to'q sariq urg'u |
| **Matnlar** | Haddan tashqari ko'p undovlar, emojili sarlavhalar | Aniq, xushmuomala, tahririy (editorial) lakonik matnlar |
| **Bannerlar** | Yaltir-yultir miltillovchi reklama plakatlari | Qora/kulrang toza fon ustida aniq tipografika va bitta brend logotipi |
| **Holat / Status** | 🟢, 🔴, 🟡 doiracha emojilari | Nozik hoshiyali va sokin fonli pill badge'lar |

---

## 🛠 Ishlab Chiquvchi va Dizayner Uchun Nazorat Ro'yxati (Checklist)

Yangi sahifa yoki komponent yaratishda ushbu 4 savolga javob bering:
1. Interfeysda keraksiz emoji bormi? *(Yo'q, faqat SVG vektor yoki sof matn ishlatildi)*
2. Hech qanday element o'z-o'zidan miltillab yoki sakrab turmayaptimi? *(Yo'q, barcha animatsiyalar sokin va foydalanuvchi harakatiga bog'liq)*
3. GIF yoki pala-partish animatsiya kiritilmaganmi? *(Yo'q, faqat sifatli suratlar va engil CSS ishlatildi)*
4. Umumiy ko'rinish soxta AI dizayni emas, balki premium minimalist brend uslubidami? *(Ha, sokin, o'qilishi qulay va toza)*
