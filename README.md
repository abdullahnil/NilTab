# NilTab v2.0 🌙

Modern, özelleştirilebilir Chrome Yeni Sekme eklentisi ve başlangıç paneli (New Tab / Dashboard).

---

## 🚀 Özellikler

- 🧩 **Chrome Eklentisi & Özel Web Sekmeleri:** Arc/Zen tarzı dikey dock ile herhangi bir web sitesini (ör. `claude.ai/artifact/...`, Notion) ana yeni sekme ekranı yapın; **Oturumlu Mod** (Shadow DOM overlay) ile giriş gerektiren siteleri kendi tarayıcı oturumunuzla kullanın.
- 🧭 **Custom URL + NilTab Üst Şeridi:** Özel web sekmelerinin üstünde canlı saat, hava durumu, 6 namaz vakti + geri sayım ve hızlı arama barı.
- 🎨 **v2 Tema Sistemi:** **Glass**, **Editorial (Brief)** ve **OLED** temaları, 6 vurgu rengi paleti ve Keskin / Dengeli / Oval köşe stilleri.

- 🕌 **Diyanet & Aladhan Namaz Vakitleri:** Diyanet REST API desteği ve konum tabanlı namaz vakti hesabı.
- 🌤️ **Detaylı Hava Durumu:** Şehir tabanlı ve konum erişimli 24 saatlik/7 günlük hava durumu tahmini.
- 🎨 **Çizim Tahtası (Whiteboard):** Not almak ve çizim yapmak için dahili beyaz tahta modu.
- 🎙️ **Sesli Asistan & Gemini AI Entegrasyonu:** Türkçe sesli komutlar ve Gemini AI desteği.
- 🖼️ **Dinamik Arka Planlar:** Doğadan manzaralar, uzay videoları ve renk geçişli (gradient) temalar.
- 🌐 **Çoklu Dil Desteği:** Türkçe, İngilizce, Almanca, Rusça, Arapça ve Makedonca.
- 🔒 **Güvenli Node.js Proxy:** Diyanet REST API istekleri için özel Whitelist (İzin Listesi) korumalı proxy sunucusu.

---

## 🛠️ Kurulum & Çalıştırma

### 1. Chrome Eklentisi Olarak Kurulum (Önerilen)

1. Depoyu klonlayın:
   ```bash
   git clone https://github.com/abdullahnil/NilTab-Web.git
   cd NilTab-Web
   ```
2. Chrome'da `chrome://extensions` adresini açın ve sağ üstten **Geliştirici modu (Developer mode)** seçeneğini etkinleştirin.
3. **Paketlenmemiş öğe yükle (Load unpacked)** butonuna tıklayıp bu repo klasörünü seçin.
4. Yeni bir sekme açtığınızda NilTab açılır. Kenardaki Arc/Zen tarzı dikey dock üzerinden `+` ile istediğiniz web sitesini (ör. `claude.ai/artifact/...`) sekme olarak ekleyebilir, sekmeye sağ tıklayarak (veya **Ayarlar → Sekmeler** bölümünden) ana yeni sekme ekranı yapabilir, dock konumunu (Sol/Sağ) ve otomatik gizlenmeyi ayarlayabilirsiniz.

### 2. Statik Web (İstemci)

Herhangi bir statik web sunucusunda veya doğrudan `index.html` dosyasını tarayıcınızda açarak da çalıştırabilirsiniz (not: bazı harici sitelerin sekme içine gömülmesi yalnızca Chrome Eklentisi modunda çalışır).

---

### 2. Diyanet API Proxy Sunucusu (`diyanet-proxy.js`)

Diyanet REST API CORS ve kimlik doğrulama gereksinimlerini güvenli şekilde karşılamak için Node.js proxy sunucusunu çalıştırın:

1. Bağımlılık gerektirmez (Node.js dahili `http` ve `fetch` modüllerini kullanır).
2. Ortam değişkenlerini ayarlayın veya `.env.example` dosyasını `.env` olarak kopyalayıp doldurun (proxy, kendi klasöründeki `.env` dosyasını otomatik okur):
   ```bash
   export DIYANET_EMAIL="ornek@email.com"
   export DIYANET_PASSWORD="diyanet_sifreniz"
   export PORT=3000
   export ALLOWED_ORIGINS="https://niltab-alan-adiniz.com"   # virgülle birden fazla verilebilir
   export HOST=127.0.0.1         # nginx arkasındaysa yalnızca localhost'u dinle
   export TRUST_PROXY=1          # önündeki proxy sayısı: 0 yok, 1 nginx, 2 Cloudflare + nginx
   export RATE_LIMIT_PER_MIN=30  # IP başına dakikada Diyanet'e iletilen istek sınırı
   export LOCAL_ONLY=1           # yalnızca aynı makinedeki tünel/proxy'den gelen bağlantıları kabul et
   ```
3. Proxy sunucusunu başlatın:
   ```bash
   node diyanet-proxy.js
   ```
   *Veya PM2 ile arka planda çalıştırın:*
   ```bash
   DIYANET_EMAIL="ornek@email.com" DIYANET_PASSWORD="diyanet_sifreniz" pm2 start diyanet-proxy.js --name diyanet-proxy
   ```

---

## 🛡️ Güvenlik & Whitelist Koruması

Proxy sunucusu (`diyanet-proxy.js`), botların veya yetkisiz isteklerin Diyanet API'ye geçersiz istek atarak hesabınızı riske atmasını önlemek için dahili **Whitelist (İzin Listesi)** korumasına sahiptir:
- Yalnızca izin verilen API yollarına (`/api/Place/*`, `/api/PrayerTime/*`) izin verilir.
- Tanımlanmayan diğer tüm istekler Diyanet'e iletilmeden `404 Not Found` olarak engellenir.
- Yollar birebir eşleştirilir (yalnızca sayısal ID'ler kabul edilir) ve query string iletilmez.
- `LOCAL_ONLY=1` ile proxy'ye yalnızca aynı sunucudaki Cloudflare Tunnel/nginx bağlanabilir; internetten `IP:PORT` ile gelen doğrudan bağlantılar kesilir.
- `ALLOWED_ORIGINS` ile yalnızca kendi alan adınızdan gelen tarayıcı istekleri kabul edilir.
- Yanıtlar sunucu belleğinde önbelleğe alınır (yer listeleri 7 gün, namaz vakitleri 6 saat). Diyanet'e giden istekler IP başına hız sınırına tabidir.
- Diyanet giriş bilgileri yalnızca sunucudaki ortam değişkenlerinde tutulmalıdır; tarayıcı tarafına asla koymayın.

---

## 📄 Lisans

Bu proje [MIT](LICENSE) lisansı altında sunulmaktadır.
