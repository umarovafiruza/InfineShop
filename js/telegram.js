/**
 * Telegram Bot Integration — InfineShop Store
 * Bot Username: @InfineShop_bot
 * Admin ID: 7579857040
 * Dizayn: Taqdim etilgan Telegram andozasi asosida (faqat botda)
 */

export const TELEGRAM_CONFIG = {
  BOT_USERNAME: "@InfineShop_bot",
  BOT_TOKEN: "9210638752:AAFJLiWfSrKKmG_L7RlJpjmoNjck_GTiU1M",
  ADMIN_CHAT_ID: "7579857040"
};

/**
 * Sanani "YYYY-MM-DD HH:mm:ss" formatiga keltirish
 */
function getFormattedDateTime(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Telegram API ga xabar yuborish
 */
export async function sendTelegramMessage(text, replyMarkup = null) {
  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_CONFIG.BOT_TOKEN}/sendMessage`;
    const payload = {
      chat_id: TELEGRAM_CONFIG.ADMIN_CHAT_ID,
      text: text,
      parse_mode: 'HTML'
    };

    if (replyMarkup) {
      payload.reply_markup = replyMarkup;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    return data.ok;
  } catch (error) {
    console.warn("Telegram xabar yuborishda xatolik:", error);
    return false;
  }
}

/**
 * Yangi buyurtma kelganda Telegram Bot ga xabar yuborish
 * Dizayn formati:
 * 🛍️ YANGI BUYURTMA #ORD-XXXX
 * 
 * 👤 Mijoz: ...
 * 📞 Telefon: ...
 * 📍 Yetkazish manzili: ...
 * 
 * 📦 Buyurtma tarkibi:
 *   ▫️ Mahsulot (Standart, 1x) — $XX.XX
 * 
 * 💰 Jami summa: $XX.XX
 * 🚚 Yetkazib berish: Standart
 * 🕒 Vaqt: YYYY-MM-DD HH:mm:ss
 * 
 * 🤖 InfineShop Store (@InfineShop_bot)
 */
export async function notifyNewOrderTelegram(order) {
  if (!order) return false;

  const formattedTime = getFormattedDateTime(order.createdAt ? new Date(order.createdAt) : new Date());

  let itemsText = '';
  if (Array.isArray(order.items) && order.items.length > 0) {
    itemsText = order.items.map(it => {
      const title = it.title || it.name || 'Mahsulot';
      const size = it.size || 'Standart';
      const qty = Number(it.qty || it.quantity || it.count || 1);
      const unitPrice = Number(it.price || 0);
      const lineTotal = (qty * unitPrice).toFixed(2);
      return `  ▫️ ${title} (${size}, ${qty}x) — $${lineTotal}`;
    }).join('\n');
  } else {
    itemsText = '  ▫️ Mahsulotlar ro\'yxati bo\'sh';
  }

  const totalAmount = Number(order.totalAmount || order.total || 0).toFixed(2);
  const delivery = order.delivery || order.shippingMethod || 'Standart';

  const message = [
    `🛍️ <b>YANGI BUYURTMA #${order.orderId}</b>`,
    ``,
    `👤 <b>Mijoz:</b> ${order.customerName || 'Mijoz'}`,
    `📞 <b>Telefon:</b> ${order.phone || '+998...'}`,
    `📍 <b>Yetkazish manzili:</b> ${order.address || 'Manzil ko\'rsatilmagan'}`,
    ``,
    `📦 <b>Buyurtma tarkibi:</b>`,
    itemsText,
    ``,
    `💰 <b>Jami summa:</b> $${totalAmount}`,
    `🚚 <b>Yetkazib berish:</b> ${delivery}`,
    `🕒 <b>Vaqt:</b> ${formattedTime}`,
    ``,
    `🤖 <i>InfineShop Store (@InfineShop_bot)</i>`
  ].join('\n');

  return await sendTelegramMessage(message);
}

/**
 * Buyurtma holati o'zgarganda xabar yuborish
 */
export async function notifyOrderStatusTelegram(orderId, newStatus) {
  const formattedTime = getFormattedDateTime();

  const message = [
    `🔔 <b>BUYURTMA HOLATI YANGILANDI #${orderId}</b>`,
    ``,
    `🆔 <b>Buyurtma ID:</b> #${orderId}`,
    `📌 <b>Yangi holat:</b> ${newStatus}`,
    `🕒 <b>Vaqt:</b> ${formattedTime}`,
    ``,
    `⚙️ <b>Admin Panel:</b> http://localhost:5500/admin.html`,
    ``,
    `🤖 <i>InfineShop Store (@InfineShop_bot)</i>`
  ].join('\n');

  return await sendTelegramMessage(message);
}
