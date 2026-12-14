# NilTab v2.0 🌙

Modern, yerel odaklı **Chrome / Brave Yeni Sekme (New Tab) eklentisi** ve özelleştirilebilir başlangıç paneli.  
Framework yok, build adımı yok, takip/analitik yok — tamamen saf HTML, CSS ve JavaScript.

![NilTab v2.0 Ana Ekran — Koyu Tema](screenshots/dashboard-dark.png)

---

## 📸 Ekran Görüntüleri

| Açık Tema (Açık Duvar Kağıtları İçin) | Yeni Ayarlar Sayfası (v2.0) |
| :---: | :---: |
| ![NilTab Açık Tema](screenshots/dashboard-light.png) | ![NilTab v2 Ayarlar](screenshots/settings-v2.png) |

### Custom URL + NilTab Hibrit Üst Şeridi & Arc/Zen Dikey Dock
Başka bir web sitesini (ör. paylaşılmış bir Claude Artifact, Notion sayfası veya kişisel pano) ana yeni sekme ekranı yaparken üstte canlı saat, hava durumu ve namaz vakitlerini görmeye devam edin:

![Custom URL + NilTab Hibrit Üst Şeridi](screenshots/hybrid-dock.png)

---

## 🚀 Özellikler

- 🧩 **Arc / Zen Tarzı Dikey Dock & Özel Web Sekmeleri:**
  - Herhangi bir web sitesini yeni sekme olarak ekleyin, yıldızlayarak **varsayılan yeni sekme ekranı** yapın (`Alt+1`–`Alt+9` ile hızlı geçiş).
  - **Oturumlu Mod (Shadow DOM Overlay):** `claude.ai`, Notion, Gmail gibi giriş gerektiren siteleri doğrudan gerçek sekmede (oturumunuz açık şekilde) açar; NilTab üst şeridini ve dikey dock'u izole Shadow DOM ile üstüne yerleştirir.
  - **Bölünmüş Ekran (Split View):** İki siteyi yan yana veya alt alta açıp ortadaki ayırıcıyı sürükleyerek boyutlandırın.
- 🧭 **Custom URL + NilTab Hibrit Üst Şeridi:**
  - Özel web sekmelerinin üstünde sistem saatiyle birebir senkronlu canlı saat, hava durumu, 6 namaz vakti + canlı geri sayım, hızlı arama, Tahta/Odak kısayolları ve tek tıkla gizleme/gösterme.
- 📅 **Google Takvim Canlı Eşitleme (Gizli iCal):**
  - Takviminizi herkese açık yapmadan **iCal biçiminde gizli adres** ile doğrudan eklenti içinden eşitleyin (üçüncü taraf proxy yok, link yalnızca tarayıcınızda saklanır).
  - Tekrarlı etkinlikler (`RRULE`), UTC/TZID saat dilimi dönüşümü, güne tıklayınca o günün etkinliklerini filtreleme ve yerel `.ics` içe aktarma desteği.
- 🕌 **Diyanet & Aladhan Namaz Vakitleri:**
  - Resmi Diyanet REST API (kendi proxy sunucunuzla) veya konum tabanlı Aladhan API desteği ve saniyesi saniyesine geri sayım.
- 🌤️ **Detaylı Hava Durumu:**
  - Open-Meteo tabanlı anlık hava durumu, saatlik ve 7 günlük tahmin penceresi.
- 🎨 **v2 Tema Sistemi & Kişiselleştirme:**
  - **4 Tema Stili:** Koyu, Koyu Şeffaf, Açık (açık duvar kağıtları için yüksek kontrastlı) ve OLED.
  - **6 Vurgu Rengi** (Mavi, Mercan, Zümrüt, Amber, Mor, Monokrom) ve **3 Köşe Stili** (Keskin, Dengeli, Oval).
  - Dinamik renk geçişi, yerel görsel veya video arkaplan (IndexedDB) + bulanıklık ve parlaklık ayarı.
- ✏️ **Dahili Çizim Tahtası (Whiteboard) & Odak Modu:**
  - Hızlı not/çizim alma, PNG olarak kaydetme ve tam ekran dikkat dağıtmasız odak modu.
- 🌐 **5 Dil Desteği:** Türkçe, İngilizce, Almanca, Rusça ve Makedonca.

---

## 🛠️ Kurulum

### 1. Chrome / Brave Eklentisi Olarak Kurulum (Önerilen)

1. Depoyu klonlayın veya ZIP olarak indirin:
   ```bash
   git clone https://github.com/abdullahnil/NilTab-Web.git
   cd NilTab-Web
   ```
2. Tarayıcınızda `chrome://extensions` (Brave için `brave://extensions`) adresini açın.
3. Sağ üstten **Geliştirici modu (Developer mode)** seçeneğini açın.
4. **Paketlenmemiş öğe yükle (Load unpacked)** butonuna tıklayıp proje klasörünü seçin.
5. Yeni bir sekme açın — NilTab v2.0 anında ve tamamen yerel olarak yüklenir!

> **İpucu (Brave Alt Çubuğu):** Brave yeni sekmede eklenti adını gösteren bir alt şerit açarsa sağ alttaki **Customize Brave** butonundan veya `brave://flags/#ntp-footer` ayarından kapatabilirsiniz.

### 2. Google Takvim Bağlama (Gizli iCal — Takvim Private Kalır)

1. Google Takvim'de sol menüden takviminizin yanındaki **`⋮` → Ayarlar ve paylaşım**'a girin.
2. **Takvimi entegre et** bölümünden **"iCal biçiminde gizli adres"** linkini kopyalayın.
3. NilTab'da **Ayarlar → Takvim** bölümüne yapıştırıp **Ekle**'ye basın (15 dakikada bir otomatik eşitlenir).

### 3. Statik Web Modu

Proje, statik dosya olarak da (`index.html`) çalışır; ancak özel web sekmelerinin gömülmesi, Oturumlu Mod ve canlı Google Takvim iCal eşitlemesi için Chrome / Brave eklentisi önerilir.

---

## 🔒 Diyanet API Proxy Sunucusu (`diyanet-proxy.js`)

Diyanet REST API kimlik doğrulama ve CORS gereksinimlerini güvenli şekilde karşılamak için bağımlılıksız (Node.js ≥ 18) proxy sunucusunu kendi sunucunuzda çalıştırabilirsiniz:

1. `.env.example` dosyasını `.env` olarak kopyalayıp doldurun (proxy, kendi klasöründeki `.env` dosyasını otomatik okur):
   ```bash
   export DIYANET_EMAIL="ornek@email.com"
   export DIYANET_PASSWORD="diyanet_sifreniz"
   export PORT=3000
   export ALLOWED_ORIGINS="https://niltab.alanadiniz.com,chrome-extension://<eklenti-id>"
   export HOST=0.0.0.0
   export TRUST_PROXY=1
   export RATE_LIMIT_PER_MIN=30
   export LOCAL_ONLY=1
   ```
2. Başlatın:
   ```bash
   node diyanet-proxy.js
   ```

**Güvenlik Özellikleri:**
- Yalnızca izin verilen yollar (`/api/Place/*`, `/api/PrayerTime/*`, yalnızca sayısal ID'ler) kabul edilir; diğer istekler Diyanet'e ulaşmadan `404` döner.
- `LOCAL_ONLY=1` ile yalnızca aynı makinedeki tünel/reverse proxy bağlantıları kabul edilir.
- Bellek içi önbellek (yer listeleri 7 gün, namaz vakitleri 6 saat) ve IP başına hız sınırı içerir.

---

## 📄 Lisans

Bu proje [MIT](LICENSE) lisansı altında sunulmaktadır.
