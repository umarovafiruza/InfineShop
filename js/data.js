/**
 * Mock Data — InfineShop Minimalist Kiyim Do'koni
 * Boshlang'ich mahsulotlar va sharhlar ombori
 */

export const INITIAL_PRODUCTS = [
  {
    id: "prod_001",
    title: "Loose Fit Hoodie",
    category: "Men",
    subcategory: "Man Fashion",
    brand: "InfineShop Studio",
    price: 24.99,
    oldPrice: 49.99,
    discountPercent: 50,
    rating: 4.5,
    reviewsCount: 50,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "S", inStock: true },
      { label: "M", inStock: true },
      { label: "L", inStock: true },
      { label: "XL", inStock: false },
      { label: "XXL", inStock: true }
    ],
    colors: [
      { name: "Jet Black", hex: "#111111" },
      { name: "Oatmeal Melange", hex: "#E5E1D8" },
      { name: "Forest Olive", hex: "#3A4D39" }
    ],
    description: "Loose-fit sweatshirt hoodie in medium-weight cotton-blend fabric with a soft brushed inside. Double-layered drawstring hood with crossover front, dropped shoulders, long sleeves, and a kangaroo pocket. Wide ribbing at cuffs and hem.",
    details: [
      "Tarkibi: 80% paxta, 20% polyester (ekologik qayta ishlangan)",
      "Ichki qismi yumshoq junli (brushed fleece) qoplama",
      "Kengaytirilgan qulay bichim (relaxed silhouette)",
      "Mashinada 30°C haroratda nozik rejimda yuviladi"
    ],
    shipping: {
      package: "Regular Package",
      deliveryTime: "3-4 Working Days",
      estimatedArrival: "10 - 12 October"
    }
  },
  {
    id: "prod_002",
    title: "Heavyweight Boxy Tee",
    category: "Men",
    subcategory: "Man Fashion",
    brand: "InfineShop Basics",
    price: 18.50,
    oldPrice: 28.00,
    discountPercent: 34,
    rating: 4.8,
    reviewsCount: 38,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "S", inStock: true },
      { label: "M", inStock: true },
      { label: "L", inStock: true },
      { label: "XL", inStock: true },
      { label: "XXL", inStock: false }
    ],
    colors: [
      { name: "Clean White", hex: "#FFFFFF" },
      { name: "Vintage Charcoal", hex: "#2E2E2E" }
    ],
    description: "260 GSM og'ir vaznli organik paxtadan tayyorlangan to'g'ri bichimli (boxy fit) minimalist futbolka. Shaklini yo'qotmaydigan zich yoqa va mustahkam choklar.",
    details: [
      "100% taralgan organik paxta (260 GSM)",
      "Bo'yin qismida cho'zilmaydigan qalin elastik hoshiya",
      "Yengil tushirilgan yelka qismlari",
      "Xiralashmaydigan maxsus pigment bo'yash uslubi"
    ],
    shipping: {
      package: "Express Eco Box",
      deliveryTime: "1-2 Working Days",
      estimatedArrival: "Tomorrow"
    }
  },
  {
    id: "prod_003",
    title: "Minimalist Oversized Trench",
    category: "Women",
    subcategory: "Woman Fashion",
    brand: "InfineShop Studio",
    price: 89.00,
    oldPrice: 129.00,
    discountPercent: 31,
    rating: 4.7,
    reviewsCount: 24,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "S", inStock: true },
      { label: "M", inStock: true },
      { label: "L", inStock: false },
      { label: "XL", inStock: false }
    ],
    colors: [
      { name: "Warm Sand", hex: "#D8C7B5" },
      { name: "Deep Navy", hex: "#1A2530" }
    ],
    description: "Kuzgi va bahorgi ob-havo uchun shamol hamda yengil yomg'ir o'tkazmaydigan zamonaviy uzun trench palto. Elegant kamari va minimalist metall detallar bilan boyitilgan.",
    details: [
      "Suv qaytaruvchi premium gabardin matosi",
      "Yashirin tugmali old qoplama",
      "Ipaksimon ichki astar",
      "Moslashuvchan bel kamari"
    ],
    shipping: {
      package: "Luxury Garment Bag",
      deliveryTime: "2-3 Working Days",
      estimatedArrival: "8 - 10 October"
    }
  },
  {
    id: "prod_004",
    title: "Relaxed Pleated Trousers",
    category: "Men",
    subcategory: "Man Fashion",
    brand: "InfineShop Classics",
    price: 42.00,
    oldPrice: 60.00,
    discountPercent: 30,
    rating: 4.6,
    reviewsCount: 19,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "S", inStock: false },
      { label: "M", inStock: true },
      { label: "L", inStock: true },
      { label: "XL", inStock: true }
    ],
    colors: [
      { name: "Slate Grey", hex: "#5C646B" },
      { name: "Midnight Black", hex: "#151515" }
    ],
    description: "Klassik va zamonaviy ko'cha uslubini o'zida birlashtirgan keng bichimli, qatlamli (pleated) shim. Ham krossovkalar, ham derbi poyabzallar bilan ajoyib mos tushadi.",
    details: [
      "65% poliester, 35% viskoza — g'ijimlanmaydigan mato",
      "Bel qismida yashirin elastik moslashtirgich",
      "Chuqur yon cho'ntaklar va orqa tugmali cho'ntak",
      "To'g'ri keng tushuvchi (wide-leg) oyoq qismi"
    ],
    shipping: {
      package: "Regular Package",
      deliveryTime: "3-4 Working Days",
      estimatedArrival: "11 - 13 October"
    }
  },
  {
    id: "prod_005",
    title: "Ribbed Mockneck Sweater",
    category: "Women",
    subcategory: "Woman Fashion",
    brand: "InfineShop Knitwear",
    price: 36.00,
    oldPrice: 52.00,
    discountPercent: 31,
    rating: 4.9,
    reviewsCount: 42,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "S", inStock: true },
      { label: "M", inStock: true },
      { label: "L", inStock: true },
      { label: "XL", inStock: false }
    ],
    colors: [
      { name: "Cream Ivory", hex: "#F3EDE2" },
      { name: "Mocha Brown", hex: "#6E5041" }
    ],
    description: "Nozik to'qilgan, bo'yinni qismaydigan yarim-baland yoqali qishki sviter. Teriga mayin tegadi va sovuq kunlarda tanani issiq tutadi.",
    details: [
      "Merinos jun va nozik paxta aralashmasi",
      "Qovurg'ali elastik to'qima (ribbed knit)",
      "Yumshoq va teringizni qitiqlamaydigan tolalar",
      "Faqat qo'lda yoki jun rejimida yuvish tavsiya etiladi"
    ],
    shipping: {
      package: "Regular Package",
      deliveryTime: "2-3 Working Days",
      estimatedArrival: "9 - 11 October"
    }
  },
  {
    id: "prod_006",
    title: "Utility Canvas Overshirt",
    category: "Men",
    subcategory: "Man Fashion",
    brand: "InfineShop Studio",
    price: 48.00,
    oldPrice: 75.00,
    discountPercent: 36,
    rating: 4.4,
    reviewsCount: 15,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "M", inStock: true },
      { label: "L", inStock: true },
      { label: "XL", inStock: true },
      { label: "XXL", inStock: true }
    ],
    colors: [
      { name: "Army Khaki", hex: "#7E8065" },
      { name: "Raw Denim", hex: "#2C3E50" }
    ],
    description: "Ko'ylak va yengil kurtka vazifasini bajaruvchi mustahkam kanvas ustki ko'ylak. Old tomonida ikkita hajmli yuk (cargo) cho'ntaklari mavjud.",
    details: [
      "100% og'ir vaznli paxta kanvas matosi",
      "Qoraytirilgan metall tugmalar",
      "Qatlamli kiyinish (layering) uchun qulay kenglik",
      "Uzoq yillar xizmat qiladigan pishiq choklar"
    ],
    shipping: {
      package: "Regular Package",
      deliveryTime: "3-4 Working Days",
      estimatedArrival: "11 - 13 October"
    }
  },
  {
    id: "prod_007",
    title: "Kids Cozy Fleece Pullover",
    category: "Children",
    subcategory: "Kids Casual",
    brand: "InfineShop Mini",
    price: 21.00,
    oldPrice: 30.00,
    discountPercent: 30,
    rating: 4.9,
    reviewsCount: 31,
    featured: false,
    images: [
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "S", inStock: true },
      { label: "M", inStock: true },
      { label: "L", inStock: true }
    ],
    colors: [
      { name: "Sky Blue", hex: "#A0C4E2" },
      { name: "Butter Cream", hex: "#FDF4DC" }
    ],
    description: "Bolalar uchun maxsus ishlab chiqilgan, yengil, juda yumshoq va harakatni cheklamaydigan flis jaket. Bolalar terisiga xavfsiz va hipoallergen.",
    details: [
      "Hipoallergen mikroflis materiali",
      "Bo'yinni shamoldan asrovchi yumshoq yoqa",
      "Tez quriydi va kirni oson ketkazadi",
      "Tirsak qismida qo'shimcha mustahkamlash qatlami"
    ],
    shipping: {
      package: "Kids Fun Box",
      deliveryTime: "2-3 Working Days",
      estimatedArrival: "9 - 11 October"
    }
  },
  {
    id: "prod_008",
    title: "Signature Leather Minimalist Tote",
    category: "Brands",
    subcategory: "Accessories",
    brand: "InfineShop Edition",
    price: 65.00,
    oldPrice: 95.00,
    discountPercent: 31,
    rating: 4.8,
    reviewsCount: 29,
    featured: true,
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80"
    ],
    sizes: [
      { label: "One Size", inStock: true }
    ],
    colors: [
      { name: "Cognac Tan", hex: "#9E5B32" },
      { name: "Obsidian Black", hex: "#111111" }
    ],
    description: "Kundalik noutbuk, kitoblar va barcha zarur buyumlarni bemalol sig'diradigan mustahkam eko-charm tote sumka. Minimalist va elegant dizayn.",
    details: [
      "Yuqori sifatli suvga chidamli sun'iy charm",
      "Ichki magnitli qulf va telefon uchun maxsus cho'ntak",
      "15.6 dyuymgacha bo'lgan noutbuklar sig'adi",
      "Mustahkamlangan yelka tutqichlari"
    ],
    shipping: {
      package: "Dust Bag & Box",
      deliveryTime: "1-2 Working Days",
      estimatedArrival: "Tomorrow"
    }
  }
];

export const INITIAL_REVIEWS = [
  {
    id: "rev_001",
    author: "Samantha Lee",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
    rating: 5,
    date: "14 Oktyabr, 2026",
    title: "Sifati kutilganidan ham a'lo!",
    comment: "Hudi haqiqatan juda yumshoq va zich ekan. Bir necha marta yuvganimdan keyin ham rangi o'chmadi, bichimi o'zgarmadi. Yetkazib berish ham aytilgan vaqtda keldi. Tavsiya qilaman!",
    verified: true
  },
  {
    id: "rev_002",
    author: "Marcus Chen",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
    rating: 4.5,
    date: "08 Oktyabr, 2026",
    title: "O'lchami to'g'ri tushdi, lekin yengi sal uzunroq",
    comment: "Bichimi oversize ekanligi menga juda yoqdi. L o'lcham oldim, bo'yim 182 sm. Matosi qalin, sovuq kunlar uchun ayni muddao. Rangi suratdagi bilan 100% bir xil.",
    verified: true
  },
  {
    id: "rev_003",
    author: "Elena Rostova",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80",
    rating: 5,
    date: "28 Sentabr, 2026",
    title: "Minimalist dizayn muxlislari uchun topilma",
    comment: "Ortiqcha keraksiz yozuvlarsiz toza dizayn qidirayotgan edim. Qadoqlanishi ham juda did bilan qilingan. Keyingi safar boshqa rangidan ham xarid qilmoqchiman.",
    verified: true
  }
];

export const INITIAL_ORDERS = [
  {
    orderId: "ORD-1024",
    customerName: "Ali Valiyev",
    phone: "+998 90 123 45 67",
    address: "Toshkent sh., Chilonzor tumani, 9-mavze, 12-uy",
    note: "Eshik kodi: 45K. Iltimos, yetib kelgach qo'ng'iroq qiling.",
    paymentMethod: "COD (Yetkazilganda naqd/karta)",
    items: [
      {
        productId: "prod_001",
        title: "Loose Fit Hoodie",
        size: "M",
        color: "Jet Black",
        qty: 1,
        price: 24.99,
        image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80"
      }
    ],
    totalAmount: 24.99,
    status: "Yangi",
    createdAt: "2026-11-24T10:15:00.000Z"
  },
  {
    orderId: "ORD-1023",
    customerName: "Madina Karimova",
    phone: "+998 97 765 43 21",
    address: "Toshkent sh., Mirobod tumani, Nukus ko'chasi 42",
    note: "Tushdan keyin yetkazilsa ma'qul.",
    paymentMethod: "Click",
    items: [
      {
        productId: "prod_003",
        title: "Minimalist Oversized Trench",
        size: "S",
        color: "Classic Camel",
        qty: 1,
        price: 89.00,
        image: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=200&q=80"
      },
      {
        productId: "prod_005",
        title: "Ribbed Mockneck Sweater",
        size: "M",
        color: "Ecru White",
        qty: 1,
        price: 36.00,
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=200&q=80"
      }
    ],
    totalAmount: 125.00,
    status: "Tasdiqlangan",
    createdAt: "2026-11-23T15:40:00.000Z"
  },
  {
    orderId: "ORD-1022",
    customerName: "Jasur Rahimov",
    phone: "+998 93 500 11 22",
    address: "Samarqand sh., Registon ko'chasi 15-uy",
    note: "Pochta orqali jo'natilsin.",
    paymentMethod: "Payme",
    items: [
      {
        productId: "prod_002",
        title: "Heavyweight Boxy Tee",
        size: "L",
        color: "Vintage White",
        qty: 2,
        price: 18.50,
        image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=200&q=80"
      }
    ],
    totalAmount: 37.00,
    status: "Yetkazildi",
    createdAt: "2026-11-22T09:20:00.000Z"
  }
];

