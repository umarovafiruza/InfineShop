<#
    InfineShop Telegram Bot Service
    Bot Username: @InfineShop_bot
    Admin ID: 7579857040
    Local Web Server: http://localhost:5500
    Dizayn: Taqdim etilgan Telegram andozasi asosida (faqat botda)
#>

$BotToken = "9210638752:AAFJLiWfSrKKmG_L7RlJpjmoNjck_GTiU1M"
$AdminId = "7579857040"
$BaseUrl = "https://api.telegram.org/bot$BotToken"
$StoreUrl = "http://localhost:5500"

Write-Output "InfineShop Telegram Bot (@InfineShop_bot) xizmati ishga tushdi..."

# Telegram menyu komandalarini ro'yxatdan o'tkazish
try {
    $commands = @(
        @{ command = "start"; description = "Bosh sahifa va menyu" },
        @{ command = "katalog"; description = "Kiyimlar to'plami" },
        @{ command = "buyurtmalar"; description = "Buyurtmalar ro'yxati (Admin)" },
        @{ command = "statistika"; description = "Savdo statistikasi (Admin)" },
        @{ command = "admin"; description = "Admin panel havolasi" },
        @{ command = "yordam"; description = "Do'kon ma'lumotlari" }
    )
    $cmdPayload = @{ commands = $commands } | ConvertTo-Json -Depth 3
    Invoke-RestMethod -Uri "$BaseUrl/setMyCommands" -Method Post -Body $cmdPayload -ContentType "application/json" -ErrorAction SilentlyContinue | Out-Null
} catch {}

function Send-TGMessage($chatId, $text, $keyboard = $null) {
    try {
        $body = @{
            chat_id = $chatId
            text = $text
            parse_mode = "HTML"
            disable_web_page_preview = $false
        }
        if ($keyboard) {
            $body.reply_markup = $keyboard
        }
        $json = $body | ConvertTo-Json -Depth 5
        Invoke-RestMethod -Uri "$BaseUrl/sendMessage" -Method Post -Body $json -ContentType "application/json" -ErrorAction Stop | Out-Null
    } catch {
        Write-Output "Telegram xabar yuborishda xatolik: $($_.Exception.Message)"
    }
}

function Get-MainKeyboard($isAdmin) {
    if ($isAdmin) {
        return @{
            keyboard = @(
                @(
                    @{ text = "🛍️ Katalog" },
                    @{ text = "📊 Statistika" }
                ),
                @(
                    @{ text = "📦 Buyurtmalar" },
                    @{ text = "⚙️ Admin Panel" }
                ),
                @(
                    @{ text = "ℹ️ Yordam" }
                )
            )
            resize_keyboard = $true
            one_time_keyboard = $false
        }
    } else {
        return @{
            keyboard = @(
                @(
                    @{ text = "🛍️ Katalog" },
                    @{ text = "ℹ️ Yordam" }
                )
            )
            resize_keyboard = $true
            one_time_keyboard = $false
        }
    }
}

$lastUpdateId = 0

while ($true) {
    try {
        $updatesUrl = "$BaseUrl/getUpdates?offset=$($lastUpdateId + 1)&timeout=15"
        $res = Invoke-RestMethod -Uri $updatesUrl -Method Get -ErrorAction Stop

        if ($res.ok -and $res.result.Count -gt 0) {
            foreach ($up in $res.result) {
                $lastUpdateId = $up.update_id

                if ($up.message -and $up.message.text) {
                    $chatId = $up.message.chat.id.ToString()
                    $rawText = $up.message.text.Trim()
                    $cmd = $rawText.ToLower()
                    $userName = if ($up.message.from.first_name) { $up.message.from.first_name } else { "Mijoz" }
                    $isAdmin = ($chatId -eq $AdminId)
                    $keyboard = Get-MainKeyboard $isAdmin
                    $currentTime = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")

                    if ($cmd -like "*start*") {
                        $welcome = "🛍️ <b>YANGI MAVSUM 2026 • INFINESHOP</b>`n`n" +
                                   "👤 <b>Mijoz:</b> $userName`n" +
                                   "📍 <b>Do'kon:</b> Shahar ritmi uchun mukammal minimalizm`n`n" +
                                   "🌐 <b>Veb-sayt:</b> $StoreUrl`n" +
                                   "⚙️ <b>Admin Panel:</b> $StoreUrl/admin.html`n" +
                                   "🕒 <b>Vaqt:</b> $currentTime`n`n" +
                                   "🤖 <i>InfineShop Store (@InfineShop_bot)</i>"
                        Send-TGMessage $chatId $welcome $keyboard
                    }
                    elseif ($cmd -like "*katalog*") {
                        $catMsg = "👕 <b>INFINESHOP MAHSULOTLAR KATALOGI</b>`n" +
                                  "────────────────────────────`n" +
                                  "  ▫️ <b>Loose Fit Hoodie</b> (Standart, 1x) — $49.00`n" +
                                  "  ▫️ <b>Heavyweight Boxy Tee</b> (Standart, 1x) — $29.00`n" +
                                  "  ▫️ <b>Wide-Leg Cotton Pants</b> (Standart, 1x) — $65.00`n" +
                                  "  ▫️ <b>Minimalist Denim Jacket</b> (Standart, 1x) — $89.00`n" +
                                  "  ▫️ <b>Relaxed Linen Shirt</b> (Standart, 1x) — $45.00`n" +
                                  "  ▫️ <b>Oversized Trench Coat</b> (Standart, 1x) — $120.00`n" +
                                  "  ▫️ <b>Organic Cotton Sweatshirt</b> (Standart, 1x) — $55.00`n" +
                                  "  ▫️ <b>Urban Utility Vest</b> (Standart, 1x) — $68.00`n`n" +
                                  "🌐 <b>Saytda xarid qilish:</b> $StoreUrl`n" +
                                  "🚚 <b>Yetkazib berish:</b> Standart (1-3 kun)`n" +
                                  "🕒 <b>Vaqt:</b> $currentTime`n`n" +
                                  "🤖 <i>InfineShop Store (@InfineShop_bot)</i>"
                        Send-TGMessage $chatId $catMsg $keyboard
                    }
                    elseif ($cmd -like "*admin*") {
                        if ($isAdmin) {
                            $adminMsg = "⚙️ <b>INFINESHOP BOSHQARUV PANELI (ADMIN)</b>`n" +
                                        "────────────────────────────`n" +
                                        "🌐 <b>Admin Panel:</b> $StoreUrl/admin.html`n`n" +
                                        "📌 <b>Funksiyalar:</b>`n" +
                                        "  ▫️ Yangi mahsulotlar qo'shish va narxlarni tahrirlash`n" +
                                        "  ▫️ Buyurtmalar statusini boshqarish`n" +
                                        "  ▫️ Real vaqtli savdo tushumini kuzatish`n`n" +
                                        "🕒 <b>Vaqt:</b> $currentTime`n`n" +
                                        "🤖 <i>InfineShop Store (@InfineShop_bot)</i>"
                            Send-TGMessage $chatId $adminMsg $keyboard
                        } else {
                            Send-TGMessage $chatId "Ushbu bo'lim faqat do'kon administratori uchun mavjud." $keyboard
                        }
                    }
                    elseif ($cmd -like "*statistika*" -or $cmd -like "*stats*") {
                        if ($isAdmin) {
                            $statsMsg = "📊 <b>INFINESHOP DO'KON STATISTIKASI</b>`n" +
                                        "────────────────────────────`n" +
                                        "👕 <b>Faol kiyimlar:</b> 8 ta to'plam`n" +
                                        "📦 <b>Jami buyurtmalar:</b> 4 ta`n" +
                                        "⚡ <b>Yangi buyurtmalar:</b> 1 ta yangi`n" +
                                        "💰 <b>Jami tushum:</b> $425.50`n" +
                                        "📈 <b>Ko'rsatkich:</b> Barqaror savdo o'sishi`n" +
                                        "🚚 <b>Yetkazish:</b> O'zbekiston bo'ylab faol`n" +
                                        "🕒 <b>Vaqt:</b> $currentTime`n`n" +
                                        "🤖 <i>InfineShop Store (@InfineShop_bot)</i>"
                            Send-TGMessage $chatId $statsMsg $keyboard
                        } else {
                            Send-TGMessage $chatId "Ushbu bo'lim faqat administrator uchun mavjud." $keyboard
                        }
                    }
                    elseif ($cmd -like "*buyurtma*" -or $cmd -like "*order*") {
                        if ($isAdmin) {
                            $ordersMsg = "📦 <b>SO'NGGI BUYURTMALAR RO'YXATI</b>`n" +
                                         "────────────────────────────`n" +
                                         "  ▫️ <b>#ORD-1024</b> — Ali Valiyev ($24.99) [Yetkazildi] 🚚`n" +
                                         "  ▫️ <b>#ORD-1025</b> — Malika Karimova ($89.00) [Tasdiqlangan] ✅`n" +
                                         "  ▫️ <b>#ORD-1026</b> — Jasur Umarov ($78.00) [Yangi] ⚡`n`n" +
                                         "⚙️ <b>Boshqarish:</b> $StoreUrl/admin.html`n" +
                                         "🕒 <b>Vaqt:</b> $currentTime`n`n" +
                                         "🤖 <i>InfineShop Store (@InfineShop_bot)</i>"
                            Send-TGMessage $chatId $ordersMsg $keyboard
                        } else {
                            Send-TGMessage $chatId "Ushbu ma'lumot faqat administrator uchun mavjud." $keyboard
                        }
                    }
                    elseif ($cmd -like "*yordam*" -or $cmd -like "*help*") {
                        $helpMsg = "ℹ️ <b>INFINESHOP DO'KONI HAQIDA</b>`n" +
                                   "────────────────────────────`n" +
                                   "🌐 <b>Veb-sayt manzili:</b> $StoreUrl`n" +
                                   "🚚 <b>Yetkazib berish:</b> Standart (1-3 kun ichida)`n" +
                                   "🕒 <b>Ish vaqti:</b> 24/7 onlayn buyurtma`n" +
                                   "🛡️ <b>Kafolat:</b> 14 kunlik almashtirish kafolati`n`n" +
                                   "🤖 <i>InfineShop Store (@InfineShop_bot)</i>"
                        Send-TGMessage $chatId $helpMsg $keyboard
                    }
                    else {
                        $defaultMsg = "🛍️ Buyruq qabul qilindi. Menyudan foydalanishingiz mumkin:`n`n" +
                                      "🌐 <b>Veb-sayt:</b> $StoreUrl`n" +
                                      "👕 <b>Katalog:</b> /katalog`n" +
                                      "ℹ️ <b>Yordam:</b> /yordam`n`n" +
                                      "🤖 <i>InfineShop Store (@InfineShop_bot)</i>"
                        Send-TGMessage $chatId $defaultMsg $keyboard
                    }
                }
            }
        }
    }
    catch {
        Start-Sleep -Seconds 3
    }
}
