# NilTab v3.0.0 — Mağaza Yayın Kiti (Firefox AMO & Chrome Web Store)

Bu belge **Firefox Add-ons (AMO)** (bugün ücretsiz yayınlanabilir) ve **Chrome Web Store** ($5 geliştirici kaydı sonrası) başvuruları için doğrudan kopyala-yapıştır yapılabilecek tüm metinleri, izin gerekçelerini ve görsel listesini içerir.

## Ortak Bağlantılar & Görseller

| Alan | Değer |
|---|---|
| **Ana Sayfa (Homepage)** | `https://niltab.abdullahnil.com` |
| **Gizlilik Politikası (Privacy Policy)** | `https://niltab.abdullahnil.com/privacy.html` |
| **Destek / Kaynak Kod (Support / Repo)** | `https://github.com/abdullahnil/NilTab` |
| **Sorun Bildirimi (Issues)** | `https://github.com/abdullahnil/NilTab/issues` |
| **Lisans** | `MIT License` |
| **Paket (Firefox AMO)** | `dist/NilTab-v3.0.0-firefox.zip` |
| **Paket (Chrome / Edge / Brave)** | `dist/NilTab-v3.0.0-chrome-edge.zip` |

### Hazır Görseller (`store-assets/`, 24-bit RGB PNG)
1. `store-assets/01-dashboard-sheer-1280x800.png` — Koyu Şeffaf tema + manzara arkaplan + sol kenar dock
2. `store-assets/02-dashboard-dark-1280x800.png` — Koyu tema + kısayol sağ tık menüsü
3. `store-assets/03-dashboard-light-1280x800.png` — Yüksek kontrastlı Açık tema
4. `store-assets/04-hybrid-split-1280x800.png` — 52px Hibrit Üst Şerit & Bölünmüş Ekran (Split View)
5. `store-assets/05-settings-1280x800.png` — 2 Sütunlu Ayarlar (4 tema, 6 vurgu, 3 köşe, arkaplan & takvim)
6. `store-assets/promo-small-440x280.png` — Chrome Web Store Küçük Tanıtım Görseli (`440×280`)
7. `store-assets/promo-marquee-1400x560.png` — Chrome Web Store Geniş Tanıtım Görseli (`1400×560`)

---

## 1. Firefox Add-ons (AMO) — Bugün Yayın Adımları

1. [Mozilla Add-on Developer Hub](https://addons.mozilla.org/developers/addon/submit/agreement) sayfasına Firefox / Mozilla hesabınla giriş yap (**ücretsiz**).
2. **On this site** (herkese açık listeleme) seçeneğini seçip `dist/NilTab-v3.0.0-firefox.zip` dosyasını yükle.
3. *"Do you need to submit source code?"* sorusuna **No** seç (kod tamamen okunabilir saf HTML/CSS/JS; minification veya bundler yok).
4. **Categories:** `Tabs` ve `Appearance`
5. **Summary (EN — 173 karakter, max 250):**
   ```
   A 100% local, privacy-first New Tab dashboard featuring an Arc/Zen vertical dock, 52px hybrid HUD bar, Split View, weather, prayer times, private iCal sync, and whiteboard.
   ```
6. **Summary (TR — 169 karakter, max 250):**
   ```
   Arc/Zen dikey dock, 52px hibrit üst şerit, Bölünmüş Ekran, hava durumu, Diyanet & Aladhan namaz vakitleri, gizli iCal takvim eşitleme ve tahta sunan %100 yerel yeni sekme.
   ```
7. **Description (EN):**
   ```
   NilTab transforms your New Tab page into a calm, fast, and 100% local workspace — with zero frameworks, zero ads, and zero tracking.

   Key Features:
   • Arc / Zen Vertical Edge Dock: Pin your favorite websites on the left or right edge, auto-hide, switch via Alt+1–Alt+9, star any tab as default, and manage tabs with a right-click context menu.
   • Logged-in Native Mode (Shadow DOM): Open authenticated web apps like Claude, Notion, or Gmail using your real browser session while keeping NilTab's sleek 52px hybrid bar and edge dock floating cleanly overhead in an isolated Shadow DOM.
   • Split View: Run two websites side-by-side or stacked inside a single tab with a draggable divider, one-click layout flip, and swap.
   • Direct Secret iCal Sync: Connect private Google Calendars straight from your browser without making them public and with zero third-party proxies (supports RFC 5545 RRULE, EXDATE, TZID, and day filtering).
   • Weather & Prayer Times: Keyless Open-Meteo 24-hour and 7-day forecasts alongside official Diyanet and Aladhan prayer schedules with live second-synced countdowns.
   • 4 Themes, 6 Accents, 3 Corner Styles & Custom Media: Dark Glass, Dark Sheer, High-Contrast Light, and OLED themes; 6 accent palettes (including Mono); sharp/balanced/rounded corners; local IndexedDB photo & video wallpapers.
   • Built-in Whiteboard & Focus Mode: Instant full-screen canvas with pen colors, text, undo, and PNG export, plus pure-black Focus Mode.
   • 5 Languages & 100% Local Privacy: Turkish, English, German, Russian, and Macedonian. All settings stay inside your browser.
   ```
8. **Description (TR):**
   ```
   NilTab, yeni sekme ekranınızı reklamsız, izleyicisiz ve %100 yerel çalışan sakin bir kontrol merkezine dönüştürür.

   Öne Çıkan Özellikler:
   • Arc / Zen Dikey Kenar Dock: Favori web sitelerinizi sol veya sağ kenara sabitleyin, otomatik gizleyin, Alt+1–Alt+9 ile geçiş yapın, yıldızla varsayılan sekme belirleyin.
   • Oturumlu Mod (Shadow DOM): Claude, Notion, Gmail gibi giriş gerektiren siteleri gerçek tarayıcı oturumunuzla açarken üstte 52px NilTab hibrit şeridini ve kenar dock'u izole Shadow DOM içinde koruyun.
   • Bölünmüş Ekran (Split View): Tek sekmede iki web sitesini yatay veya dikey kullanın; sürüklenebilir ayırıcı, yön çevirme ve yer takası.
   • Gizli iCal Canlı Eşitleme: Google Takvim'inizi herkese açmadan, araya üçüncü parti proxy sokmadan doğrudan tarayıcınızdan eşitleyin (RFC 5545 tekrarlar, istisnalar, saat dilimleri).
   • Detaylı Hava Durumu & Namaz Vakitleri: Anahtarsız Open-Meteo 24 saatlik / 7 günlük tahmin, resmi Diyanet & otomatik Aladhan yedekli canlı geri sayım.
   • 4 Tema, 6 Vurgu, 3 Köşe & Özel Medya: Koyu, Koyu Şeffaf, Açık ve OLED temaları; 6 vurgu rengi, 3 köşe stili, yerel IndexedDB fotoğraf/video arkaplanı.
   • Tahta & Odak Modu: Tek tıkla tam ekran çizim tahtası (PNG dışa aktarım) ve dikkat dağıtmayan tam siyah Odak Modu.
   • 5 Dil & Tam Gizlilik: Türkçe, İngilizce, Almanca, Rusça ve Makedonca. Tüm veriler yalnızca cihazınızda kalır.
   ```
9. **Notes to Reviewers (AMO İnceleyici Notu — EN):**
   ```
   NilTab is a plain HTML/CSS/JS Manifest V3 extension with no build step, no bundler, no minification, and no remote code execution.
   Security note: Both overlay.js (content script) and index.js (extension new-tab page) construct all dynamic UI and SVG icons purely via DOM APIs (createElement / createElementNS / textContent / replaceChildren) with zero innerHTML assignments, passing addons-linter with 0 errors and 0 warnings. All user URLs are validated with safeHttpUrl().

   Why host_permissions (http://*/*, https://*/*) & declarativeNetRequest are required:
   1. Embedded Workspace Tabs & Split View: Users can pin arbitrary websites to the vertical dock. In background.js, NILTAB_REGISTER_FRAME_RULES installs a single session-scoped declarativeNetRequest rule (id: 1) keyed exclusively to active NilTab tabIds (resourceTypes: ["sub_frame"]) to relax X-Frame-Options / frame-ancestors inside those specific NilTab tabs only. The rule is automatically removed on tabs.onRemoved and tabs.onUpdated when navigating away; all other browser tabs remain untouched.
   2. Direct Private iCal Fetch: In background.js (NILTAB_FETCH_ICAL), when a user explicitly adds a private iCal feed URL (e.g. Google Calendar Secret iCal), the extension fetches the .ics directly from the user-provided URL with zero third-party proxy servers.
   3. Logged-in Native Mode (overlay.js): Runs at document_idle and immediately exits without reading or modifying the DOM unless the current URL matches a user-configured Native Mode tab stored in chrome.storage.local ("niltab_sync"). When matched, it renders the 52px top bar and vertical dock strictly inside a closed/isolated Shadow DOM using pure DOM APIs (createElement/textContent, zero innerHTML).

   How to test:
   - Open a new tab -> NilTab dashboard loads immediately offline.
   - Right-click any shortcut tile to edit, reorder, copy link, or remove.
   - Click "+" on the left dock to add a custom website tab (or enable Split View / Logged-in Native Mode).
   - Open Settings (gear icon) to test themes, accents, corner styles, weather, prayer times, and calendar feeds.
   ```

---

## 2. Chrome Web Store — Ödeme Sonrası Hazır Form Bilgileri

1. [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) → $5 tek seferlik kayıt → **Account** → e-posta doğrulama → **Non-trader** seçimi.
2. **Package:** `dist/NilTab-v3.0.0-chrome-edge.zip` yükle.
3. **ÖNEMLİ (Yayınlamadan Önce):** Taslak yüklendiğinde URL/başlık altında oluşan 32 karakterlik kalıcı eklenti ID'sini kopyala ve sunucudaki `diyanet-proxy.js` `.env` dosyasında `ALLOWED_ORIGINS` listesine `chrome-extension://<KALICI_ID>` olarak ekleyip `systemctl restart diyanet-proxy` çalıştır.

### Store Listing
- **Name:** `NilTab`
- **Category:** `Productivity`
- **Short Description (EN — 126 karakter, max 132):**
  ```
  Local new-tab dashboard with Arc/Zen dock, 52px hybrid bar, Split View, weather, prayer times, private iCal sync & whiteboard.
  ```
- **Short Description (TR — 123 karakter, max 132):**
  ```
  Arc/Zen dock, 52px hibrit şerit, Split View, hava durumu, namaz vakitleri, gizli iCal ve tahta sunan %100 yerel yeni sekme.
  ```
- **Detailed Description:** Yukarıdaki Firefox AMO Description (EN / TR) birebir kullanılabilir.
- **Screenshots:** `store-assets/01-dashboard-sheer-1280x800.png` .. `05-settings-1280x800.png` (5 adet `1280×800`)
- **Small Promo Tile:** `store-assets/promo-small-440x280.png` (`440×280`)
- **Marquee Promo Tile:** `store-assets/promo-marquee-1400x560.png` (`1400×560`)

### Privacy Practices (İzin Gerekçeleri — Kopyala-Yapıştır)
- **Single Purpose Description:**
  ```
  Replaces the browser's New Tab page with a customizable, 100% local dashboard and vertical workspace tab dock.
  ```
- **`declarativeNetRequest` Justification:**
  ```
  Installs a single session-scoped declarativeNetRequest rule (sub_frame only, scoped strictly to active NilTab tabIds) so user-pinned workspace websites can embed inside NilTab and Split View. Automatically removed when the tab closes or navigates away.
  ```
- **`storage` Justification:**
  ```
  Stores user preferences, shortcuts, custom tabs, and synced HUD metadata locally in chrome.storage.local so settings persist across sessions and sync cleanly with Native Mode tabs.
  ```
- **Host Permissions (`http://*/*`, `https://*/*`) Justification:**
  ```
  Required for three user-initiated workspace features: (1) allowing user-added custom websites to embed in NilTab / Split View via tab-scoped session DNR rules, (2) rendering the optional 52px NilTab hybrid HUD inside an isolated Shadow DOM exclusively on URLs the user explicitly enables for Logged-in Native Mode, and (3) fetching user-configured private iCal calendar URLs directly from the browser without any third-party proxy server.
  ```
- **Are you using remote code?** → **No, I am not using Remote code**
- **Data Usage:** Hiçbir veri toplama kutusunu işaretleme (veriler yerel cihazda kalır); aşağıdaki 3 Limited Use / sertifikasyon kutusunu onayla.
- **Privacy Policy URL:** `https://niltab.abdullahnil.com/privacy.html`

---

## 3. Otomatik Güncelleme (GitHub Actions → GitHub Release + Firefox AMO)

`.github/workflows/release.yml` yalnızca yeni bir sürüm etiketi (`v*.*.*`) pushlandığında tetiklenir; normal `main` push'larında (ör. landing sayfası değişikliklerinde) çalışmaz.

### Tek Seferlik AMO API Anahtarı Kurulumu
1. [Mozilla Developer Hub — Manage API Keys](https://addons.mozilla.org/developers/addon/api/key/) sayfasında yeni API anahtarı oluştur (`JWT issuer` ve `JWT secret`).
2. GitHub deposunda **Settings → Secrets and variables → Actions → New repository secret** altından iki secret ekle:
   - `AMO_JWT_ISSUER`
   - `AMO_JWT_SECRET`

### Yeni Sürüm Yayınlama (Örn. `3.0.1`)
1. `manifest.json` ve `manifest.firefox.json` içindeki `"version"` alanını `"3.0.1"` yapıp commit + push et.
2. Tag oluşturup gönder:
   ```bash
   git tag v3.0.1 && git push origin v3.0.1
   ```
3. GitHub Actions otomatik olarak sözdizimi + sürüm eşleşmesini doğrular, `scripts/pack.sh` + `addons-linter` çalıştırır, GitHub Release'i oluşturur ve yeni Firefox sürümünü AMO'ya (`listed` kanalı) gönderir.

---

## 4. Bonus: Microsoft Edge Add-ons (Ücretsiz)

Chrome Web Store için hazırlanan `dist/NilTab-v3.0.0-chrome-edge.zip`, aynı `1280×800` ekran görüntüleri, `440×280` promo görseli ve yukarıdaki metinlerle [Microsoft Partner Center — Edge Add-ons](https://partner.microsoft.com/dashboard/microsoftedge/public/login) üzerinden **ücretsiz** yayınlanabilir.
