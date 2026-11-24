# Project Context — Nextgen Onlayn Kiyim Do'koni

Ushbu hujjat loyihaning biznes maqsadi, foydalanuvchi rollari, sahifalar arxitekturasi, texnik tanlovlar va ma'lumotlar bazasi (JSON) strukturasini tavsiflaydi.

---

## 1. Loyiha Haqida Umumiy Ma'lumot
* **Loyiha nomi:** Nextgen (shartli nom, keyinchalik o'zgartirilishi mumkin).
* **Loyiha turi:** Zamonaviy e-commerce (onlayn kiyim do'koni) veb-ilovasi.
* **Asosiy yo'nalish:** Kundalik zamonaviy kiyimlar (Minimalist Streetwear & Casual Classics) — erkaklar va ayollar uchun xudilar, futbolkalar, pololar, kurtkalar.
* **Loyiha maqsadi:**
  1. Xaridorlar uchun tezkor, tushunarli va mobil qurilmalarga to'liq moslashgan xarid tajribasini yaratish.
  2. Dasturlash amaliyoti sifatida toza arxitektura, foydalanuvchi (User) va boshqaruv (Admin) qismlari o'rtasidagi mantiqiy bog'liqlikni amalda o'zlashtirish.

---

## 2. Foydalanuvchi Rollari (User vs Admin)

### A. Xaridor (User / Storefront)
* Katalogdagi kiyimlarni kategoriya, narx, o'lcham va qidiruv so'zi orqali filtrlash.
* Mahsulot sahifasida rasmlarni almashtirish, o'lcham/rang tanlash, ta'rif va yetkazib berish shartlarini o'qish.
* Mahsulotlarni **Savatga (Cart)** va **Sevimlilarga (Wishlist)** qo'shish, sonini o'zgartirish yoki o'chirish.
* Oddiy forma orqali buyurtma rasmiylashtirish (Checkout).

### B. Do'kon Boshqaruvchisi (Admin Panel)
* **Dashboard:** Umumiy mahsulotlar soni, kelib tushgan buyurtmalar soni va jami savdo summasini ko'rish.
* **Mahsulotlarni boshqarish (CRUD):** Yangi kiyim qo'shish (nomi, narxi, chegirma, rasmlari, o'lchamlari), mavjud kiyimni tahrirlash yoki o'chirish.
* **Buyurtmalarni boshqarish:** Xaridorlardan kelgan buyurtmalar ro'yxatini ko'rish va holatini o'zgartirish (*Yangi*, *Tasdiqlangan*, *Yetkazildi*).

---

## 3. Sahifalar Arxitekturasi (Sitemap)

| Sahifa | Fayl nomi (yoki View) | Asosiy vazifasi |
| :--- | :--- | :--- |
| **Bosh sahifa & Katalog** | `index.html` | Hero banner, kategoriya filtrlari, qidiruv va mahsulotlar ro'yxati |
| **Mahsulot sahifasi** | `product.html` | Referens asosidagi to'liq tafsilot, galereya, o'lcham, sharhlar va o'xshash tovarlar |
| **Savat (Slide-over Drawer)** | *Barcha sahifalarda* | Yon tomondan ochiladigan savat, jami summa hisobi |
| **Buyurtma berish** | `checkout.html` (yoki Modal) | Ism, telefon, manzil kiritish va buyurtmani tasdiqlash |
| **Admin Panel** | `admin.html` | Mahsulot qo'shish/tahrirlash va buyurtmalar jadvali |

---

## 4. Texnologik Stek (V1 Uchun)
O'rganish bosqichida loyihani ortiqcha murakkablashtirmasdan, lekin professional darajada ishlashi uchun **Zero-Dependency (tashqi og'ir kutubxonalarsiz)** yondashuv tanlanadi:

* **Struktura:** Semantik HTML5 (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`).
* **Stillar:** Zamonaviy CSS3 — CSS Custom Properties (`:root` design tokens), Flexbox, CSS Grid, Media Queries (Mobile-First).
* **Mantiq:** Toza Vanilla JavaScript (ES6+ — `modules`, `array methods`, `DOM manipulation`).
* **Ma'lumotlar saqlash (Mock Database):**
  * Boshlang'ich mahsulotlar ro'yxati alohida `data/products.js` faylida saqlanadi.
  * Savat (`cart`), sevimlilar (`wishlist`), admin qo'shgan yangi tovarlar va buyurtmalar (`orders`) brauzerning **`localStorage`** xotirasida saqlanadi. Bu usul backend yozmasdan turib, User va Admin sahifalari o'rtasida real vaqtda ma'lumot almashish imkonini beradi.

---

## 5. Ma'lumotlar Strukturasi (Data Schema)

Dasturlash jarayonida tartib saqlash uchun har bir obyekt quyidagi qolipda bo'ladi:

### Mahsulot (`Product`)
```json
{
  "id": "prod_001",
  "title": "Loose Fit Hoodie",
  "category": "Men",
  "subcategory": "Man Fashion",
  "price": 24.99,
  "oldPrice": 49.99,
  "discountPercent": 50,
  "rating": 4.5,
  "reviewsCount": 50,
  "images": [
    "assets/images/hoodie-main.jpg",
    "assets/images/hoodie-back.jpg",
    "assets/images/hoodie-flat.jpg",
    "assets/images/hoodie-detail.jpg"
  ],
  "sizes": [
    { "label": "S", "inStock": true },
    { "label": "M", "inStock": true },
    { "label": "L", "inStock": true },
    { "label": "XL", "inStock": false },
    { "label": "XXL", "inStock": true }
  ],
  "description": "Loose-fit sweatshirt hoodie in medium weight cotton-blend fabric...",
  "shipping": {
    "package": "Regular Package",
    "deliveryTime": "3-4 Working Days",
    "estimatedArrival": "10 - 12 October"
  }
}
```

### Buyurtma (`Order`)
```json
{
  "orderId": "ORD-1024",
  "customerName": "Ali Valiyev",
  "phone": "+998 90 123 45 67",
  "address": "Toshkent sh., Chilonzor tumani",
  "items": [
    { "productId": "prod_001", "title": "Loose Fit Hoodie", "size": "S", "qty": 1, "price": 24.99 }
  ],
  "totalAmount": 24.99,
  "status": "Yangi",
  "createdAt": "2026-11-19T16:30:00"
}
```

---

## 6. Tavsiya Etilgan Papkalar Tuzilishi
```text
nextgen-store/
├── docs/
│   ├── design_context.md
│   ├── project_context.md
│   └── V1plan.md
├── assets/
│   └── images/          # Mahsulot rasmlari
├── css/
│   ├── tokens.css       # Ranglar, shriftlar, radiuslar
│   ├── base.css         # Reset va umumiy klasslar
│   ├── components.css   # Tugmalar, kartochkalar, header, footer, modal
│   └── pages.css        # Sahifalarga xos stillar
├── js/
│   ├── data.js          # Boshlang'ich mahsulotlar va sharhlar
│   ├── storage.js       # LocalStorage bilan ishlash funksiyalari
│   ├── cart.js          # Savat mantiqi (Drawer)
│   ├── catalog.js       # Bosh sahifa filtrlari va qidiruv
│   ├── product.js       # Mahsulot sahifasi interaktivligi
│   └── admin.js         # Admin panel CRUD mantiqi
├── index.html           # Katalog va bosh sahifa
├── product.html         # Mahsulot tafsilotlari sahifasi
└── admin.html           # Boshqaruv paneli
```