import express from "express";
import fetch from "node-fetch";

const app = express();

const BOT_TOKEN = "8204163101:AAHaBZZd18u9-HqtlY5h4P2NQUC4VpOsHPM";
const CHAT_ID = "6411412302";

// Функция получения реального IP
function getIp(req) {
    const xfwd = req.headers["x-forwarded-for"];
    return xfwd ? xfwd.split(",")[0] : req.ip;
}

app.get("/", async (req, res) => {
    try {
        const ip = getIp(req);
        const ua = req.headers["user-agent"];

        // Получаем geo-данные
        const info = await fetch(`https://ipapi.co/${ip}/json/`).then(r => r.json());

        const data = {
            ip: info.ip || ip,
            country: info.country_name || "Unknown",
            city: info.city || "Unknown",
            region: info.region || "Unknown",
            isp: info.org || "Unknown",
            ua,
            time: new Date().toLocaleString("ru-RU")
        };

        const text = `
🌐 *Новый визит на сайт*
--------------------------------
🕒 Время: ${data.time}
🌍 IP: ${data.ip}
🇺🇳 Страна: ${data.country}
🏙 Город: ${data.city}
📍 Регион: ${data.region}
📡 Провайдер: ${data.isp}
📱 Устройство:
${data.ua}
--------------------------------
        `;

        await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                chat_id: CHAT_ID,
                text: text,
                parse_mode: "Markdown"
            })
        });

        res.send("Logger OK");

    } catch (err) {
        console.error("Logger error:", err);
        res.status(500).send("Error");
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log("Fly.io Logger running on port", PORT));
