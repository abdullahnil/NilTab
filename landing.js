/* NilTab v3.0 Landing Page — 5-Locale i18n (TR, EN, DE, RU, MK) + Theme + Interactions */
// Safety guard: if an un-reloaded browser extension still opens index.html, jump straight to app.html
if (window.location.protocol === 'chrome-extension:' || window.location.protocol === 'moz-extension:') {
    window.location.replace('app.html' + (window.location.search || '') + (window.location.hash || ''));
}

const LANDING_I18N = {
    tr: {
        page_title: "NilTab v3.0 — Yeni sekmeniz, günlük kontrol merkeziniz.",
        nav_features: "Özellikler", nav_screenshots: "Ekran Görüntüleri", nav_install: "Kurulum", nav_how: "Nasıl çalışır", nav_faq: "SSS", nav_demo: "Demoya Git",
        hero_badge: "Manifest V3 · Saf JS · Açık Kaynak",
        hero_h1_a: "Yeni sekmeniz,", hero_h1_b: "günlük merkeziniz.",
        hero_lead: "Saat, detaylı hava durumu, Diyanet ve Aladhan namaz vakitleri, Google Takvim canlı iCal eşitleme, Arc/Zen dikey dock ve 52px hibrit üst şerit — sıfır izleme ve %100 yerel çalışan tek bir yeni sekmede.",
        cta_demo: "Canlı Web Demosu", cta_download: "İndir (v3.0)", cta_source: "Kaynak kodu",
        meta_local: "%100 yerel, sıfır hesap", meta_browsers: "Chrome, Brave, Edge & Firefox", meta_langs: "5 dil: TR, EN, DE, RU, MK",
        win_open: "Demoyu Aç", toast_title: "Anında ve tamamen yerel",
        tab_dark: "Koyu", tab_light: "Açık", tab_hybrid: "Hibrit & Split", tab_weather: "Hava", tab_settings: "Ayarlar", tab_whiteboard: "Tahta",
        cap_dark: "Koyu Tema · Minimal SVG ikonlar",
        cap_light: "Açık Tema · Yüksek kontrastlı kartlar",
        cap_hybrid: "52px Hibrit Şerit · Arc/Zen Dock & Split View",
        cap_weather: "Detaylı Hava Durumu · 24 Saat + 7 Gün",
        cap_settings: "2 Sütunlu Ayarlar · 4 Tema & 6 Vurgu",
        cap_whiteboard: "Tahta Modu · Tek satır SVG araç çubuğu",
        what_kicker: "NE YAPAR", what_h2: "İki rol, tek yeni sekme.",
        what_sub: "İster sakin bir günlük özet ekranı, ister sevdiğiniz web uygulamalarını saran hibrit bir çalışma alanı olarak kullanın.",
        m1_title: "Sade günlük pano", m1_desc: "Yeni bir sekme açtığınızda gününüzün tüm temel bilgileri anında, internetsiz ve sıfır gecikmeyle karşınızda olur.",
        m1_b1: "Sistem saniyesiyle birebir senkronize dijital saat ve tarih",
        m1_b2: "Resmi Diyanet API ve otomatik Aladhan yedeği ile namaz vakitleri",
        m1_b3: "24 saatlik & 7 günlük Open-Meteo hava durumu ve GPS konum",
        m1_b4: "Google Takvim gizli iCal canlı eşitleme ve gün bazlı filtre",
        m2_title: "Hibrit çalışma alanı", m2_desc: "Sık kullandığınız web sitelerini dikey dock'a sabitleyin; üstteki 52px NilTab şeridini kaybetmeden çalışın.",
        m2_b1: "Sol/sağ Arc/Zen dikey dock, otomatik gizlenme ve Alt+1–Alt+9",
        m2_b2: "Claude, Notion, Gmail için Oturumlu Mod (izole Shadow DOM)",
        m2_b3: "Tek sekmede iki site: yatay/dikey Bölünmüş Ekran ve sürüklenebilir ayırıcı",
        m2_b4: "Tek tıkla açılan tam ekran Tahta Modu ve siyah Odak Modu",
        feat_kicker: "ÖZELLİKLER", feat_h2: "İnce düşünülmüş detaylar.",
        feat_sub: "Gereksiz eklenti yükü yok; her parça günlük akışınızı hızlandırmak için yerli yerinde.",
        f1_t: "Arc / Zen dikey dock", f1_d: "Fare yaklaşınca açılan ince kenar çubuğu. İstediğiniz siteyi yıldızlayıp ana yeni sekmeniz yapın, sağ tık menüsüyle yönetin.",
        f2_t: "Oturumlu Mod (Shadow DOM)", f2_d: "Giriş gerektiren siteleri doğrudan gerçek sekmede açar, Trusted Types uyumlu izole Shadow DOM ile 52px hibrit şeridi ekler.",
        f3_t: "Bölünmüş Ekran (Split View)", f3_d: "Aynı sekmede iki web sitesini yan yana veya alt alta kullanın; sürükleyerek boyutlandırın, tek tıkla yön değiştirin veya takas edin.",
        f4_t: "Diyanet & Aladhan vakitler", f4_d: "Resmi Diyanet takvimi ve yurtdışı Aladhan metotları. Diyanet erişilemediğinde otomatik Aladhan yedeğiyle kesintisiz geri sayım.",
        f5_t: "Gizli iCal canlı eşitleme", f5_d: "Takviminizi herkese açmadan doğrudan Google'dan çekin. RFC 5545 tekrarlar (RRULE), istisnalar (EXDATE), saat dilimleri ve gün filtresi.",
        f6_t: "Detaylı hava durumu", f6_d: "Open-Meteo ile anahtarsız 24 saatlik ve 7 günlük öngörü, GPS otomatik konum, şehir arama ve minimal vektörel hava ikonları.",
        f7_t: "4 tema, 6 vurgu, özel medya", f7_d: "Koyu, Koyu Şeffaf, Açık ve OLED temaları; 6 vurgu rengi, 3 köşe stili, IndexedDB yerel fotoğraf/video, bulanıklık ve 0–100% parlaklık.",
        f8_t: "Tahta ve Odak Modu", f8_d: "Tam ekran tuvalde anında çizin, metin yazın, geri alın ve PNG indirin. Tek tıkla tam siyah dikkat dağıtmayan Odak Moduna geçin.",
        f9_t: "5 dil ve %100 gizlilik", f9_d: "Türkçe, İngilizce, Almanca, Rusça ve Makedonca. Reklam, izleyici, telemetri veya hesap yok; tüm veriler yalnızca cihazınızda kalır.",
        gal_kicker: "EKRAN GÖRÜNTÜLERİ", gal_h2: "Her detayda netlik.",
        gal_sub: "Yakından incelemek için herhangi bir görsele tıklayın ya da doğrudan canlı demoyu açın.",
        g1_t: "Koyu Tema (Varsayılan)", g1_d: "Cam kartlar, minimal SVG hava ikonları, namaz vakitleri, takvim ve kısayollar.",
        g2_t: "Yüksek Kontrastlı Açık Tema", g2_d: "Aydınlık duvar kağıtları ve gündüz kullanımı için net kontrastlı arayüz.",
        g3_t: "Hibrit Üst Şerit & Split View", g3_d: "İki web sitesini yan yana kullanırken üstte 52px NilTab kontrol şeridini koruyun.",
        g4_t: "Detaylı Hava Durumu", g4_d: "24 saatlik ve 7 günlük öngörü, GPS konum tespiti ve şehir arama.",
        g5_t: "2 Sütunlu Ayarlar Penceresi", g5_d: "Tema, vurgu rengi, köşe stili, arka plan, sekmeler, bileşenler ve takvim tek yerde.",
        g6_t: "Tam Ekran Tahta Modu", g6_d: "Anında çizim yapın, metin ekleyin, geri alın ve PNG olarak kaydedin.",
        inst_kicker: "KURULUM", inst_h2: "Bir dakikada hazır.",
        inst_sub: "Derleme veya hesap gerekmez. Paketi indirin, tarayıcınıza yükleyin veya hemen web demosunu deneyin.",
        req1_t: "Manifest V3 (~220 KB)", req1_d: "Framework ve harici paket bağımlılığı olmadan saf HTML/CSS/JS",
        req2_t: "Anında yerel açılış", req2_d: "Her yeni sekmede internet beklemeden sıfır milisaniyede yüklenir",
        req3_t: "Tam yetenekli eklenti modu", req3_d: "Oturumlu Mod (Shadow DOM), iframe desteği ve canlı Gizli iCal eşitleme",
        inst_tab_web: "Web Demosu",
        cr_s1: "Paketi indirin ve çıkarın: NilTab-v3.0.0-chrome-edge.zip arşivini kalıcı bir klasöre açın.",
        cr_s2: "Geliştirici modunu açın: chrome://extensions veya edge://extensions sayfasına gidin.",
        cr_s3: "Paketlenmemiş öğe yükle: Klasörü seçin ve yeni bir sekme açın — hazır.",
        dl_chromium: "ZIP İndir (v3.0.0)",
        ff_s1: "Firefox paketini indirin: NilTab-v3.0.0-firefox.zip dosyasını bir klasöre çıkarın.",
        ff_s2: "Hata ayıklama sayfasını açın: Adres çubuğuna about:debugging#/runtime/this-firefox yazın.",
        ff_s3: "Geçici Eklenti Yükle: Çıkardığınız klasördeki manifest.json dosyasını seçin.",
        dl_firefox: "Firefox ZIP İndir",
        wb_s1: "Kurulum gerekmez: Tüm ana widget'lar, temalar, tahta ve odak modu doğrudan tarayıcınızda çalışır.",
        wb_s2: "Verileriniz yerel kalır: Ayarlar ve .ics takvim dosyaları yalnızca tarayıcınızın yerel belleğinde saklanır.",
        cmp_feat: "Özellik", cmp_web: "Web Demosu", cmp_ext: "Tarayıcı Eklentisi", cmp_ics: ".ics Yükleme",
        cmp_r1: "Saat, Hava Durumu, Diyanet & Aladhan, Temalar, Tahta & Odak",
        cmp_r2: "Her yeni sekmede internetsiz anlık açılış",
        cmp_r3: "Oturumlu Mod (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Google Takvim Gizli iCal otomatik eşitleme",
        how_kicker: "NASIL ÇALIŞIR", how_h2: "Üç küçük parça.",
        how_sub: "Framework, derleyici ve harici bağımlılık yok. Açık kaynak kodun tamamı okunabilir ve doğrudan tarayıcıda çalışır.",
        p1_d: "Yeni sekme panosu, tema motoru, Open-Meteo hava durumu, Diyanet/Aladhan vakitler, RFC 5545 takvim ayrıştırıcısı ve tam ekran tahta tuvali. Tüm ayarlar localStorage ve IndexedDB'de saklanır.",
        p2_d: "Manifest V3 servis çalışanı. Yalnızca aktif NilTab sekmeleri için oturum bazlı declarativeNetRequest kuralları yönetir; diğer tarayıcı sekmelerine dokunmaz ve kapanınca temizlenir.",
        p3_d: "Oturumlu Mod aktifken eşleşen sitelere sıfır innerHTML (Trusted Types uyumlu) ve izole Shadow DOM kullanarak 52px NilTab üst şeridini ve dikey dock'u yerleştirir.",
        faq_kicker: "SSS", faq_h2: "Bilmekte fayda var.",
        q1: "Web demosu ile tarayıcı eklentisi arasındaki fark nedir?",
        a1: "Web demosu kurulumsuz olarak saat, hava durumu, namaz vakitleri, takvim, temalar, tahta ve odak modunu hemen denemenizi sağlar. Eklenti ise her yeni sekmede internetsiz anlık açılış, Claude/Notion/Gmail için Oturumlu Mod ve Google Takvim gizli iCal canlı eşitlemeyi açar.",
        q2: "Google Takvim bağlantım güvenli mi? Takvimimi herkese açmalı mıyım?",
        a2: "Hayır, takviminiz gizli kalır. \"iCal biçiminde gizli adres\" linki yalnızca sizin tarayıcınızda saklanır ve doğrudan Google sunucularından çekilir; arada hiçbir üçüncü parti proxy yoktur.",
        q3: "Namaz vakitleri hangi kaynaktan alınıyor?",
        a3: "Türkiye için resmi Diyanet İşleri Başkanlığı vakitleri kullanılır. Yurtdışı konumlarda veya Diyanet sunucusu geçici olarak erişilemez olduğunda otomatik olarak Aladhan hesaplama API'sine geçer.",
        q4: "Claude, Notion veya Gmail gibi siteleri yeni sekmem yapabilir miyim?",
        a4: "Evet. Eklentide sekme eklerken Oturumlu Mod'u işaretlediğinizde site gerçek tarayıcı oturumunuzla açılır; NilTab 52px üst şeridi ve kenar dock'u izole Shadow DOM olarak ekranda kalır.",
        q5: "Yeni sürümlere nasıl güncellerim?",
        a5: "GitHub Releases sayfasından en yeni ZIP paketini aynı klasöre çıkarıp chrome://extensions üzerinden Yenile ikonuna tıklamanız yeterli; tüm ayarlarınız korunur.",
        end_h2: "Yeni sekmeni bugün değiştir.",
        end_p: "Kurulum yapmadan canlı web demosunu hemen dene ya da NilTab v3.0.0 eklentisini tarayıcına ekle.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Sürümler"
    },
    en: {
        page_title: "NilTab v3.0 — Your new tab, your daily command center.",
        nav_features: "Features", nav_screenshots: "Screenshots", nav_install: "Install", nav_how: "How it works", nav_faq: "FAQ", nav_demo: "Live Demo",
        hero_badge: "Manifest V3 · Plain JS · Open Source",
        hero_h1_a: "Your new tab,", hero_h1_b: "right at home.",
        hero_lead: "Clock, detailed weather, Diyanet & Aladhan prayer times, direct Google Calendar Secret iCal sync, Arc/Zen vertical dock, and a 52px hybrid top bar — 100% local with zero tracking.",
        cta_demo: "Open Live Web Demo", cta_download: "Download (v3.0)", cta_source: "Source code",
        meta_local: "100% local, no account", meta_browsers: "Chrome, Brave, Edge & Firefox", meta_langs: "5 languages: TR, EN, DE, RU, MK",
        win_open: "Open Demo", toast_title: "Instant and 100% local",
        tab_dark: "Dark", tab_light: "Light", tab_hybrid: "Hybrid & Split", tab_weather: "Weather", tab_settings: "Settings", tab_whiteboard: "Whiteboard",
        cap_dark: "Dark Theme · Minimal SVG icons",
        cap_light: "Light Theme · High-contrast cards",
        cap_hybrid: "52px Hybrid Bar · Arc/Zen Dock & Split View",
        cap_weather: "Detailed Weather · 24-Hour + 7-Day",
        cap_settings: "Two-Column Settings · 4 Themes & 6 Accents",
        cap_whiteboard: "Whiteboard Mode · Single-row SVG toolbar",
        what_kicker: "WHAT IT DOES", what_h2: "Two jobs, one new tab.",
        what_sub: "Use it as a calm daily dashboard or as a hybrid workspace wrapping your favorite web apps.",
        m1_title: "Calm daily dashboard", m1_desc: "Open a new tab and see your day at a glance — offline-ready, instant, and distraction-free.",
        m1_b1: "Digital clock and date synchronized tightly to the system second",
        m1_b2: "Official Diyanet prayer times with automatic Aladhan fallback",
        m1_b3: "24-hour & 7-day Open-Meteo weather forecast with GPS detection",
        m1_b4: "Direct Google Calendar Secret iCal sync and click-to-filter days",
        m2_title: "Hybrid web workspace", m2_desc: "Pin any website to the vertical edge dock and work without losing the 52px NilTab HUD bar.",
        m2_b1: "Left/right Arc/Zen vertical dock, auto-hide, and Alt+1–Alt+9 switching",
        m2_b2: "Native Logged-in Mode for Claude, Notion & Gmail via isolated Shadow DOM",
        m2_b3: "Two sites in one tab: horizontal/vertical Split View with draggable divider",
        m2_b4: "One-click full-screen Whiteboard Mode and pure-black Focus Mode",
        feat_kicker: "FEATURES", feat_h2: "Thoughtful details.",
        feat_sub: "No framework bloat — every piece is crafted to stay fast, legible, and out of your way.",
        f1_t: "Arc / Zen vertical dock", f1_d: "Slim floating edge rail that expands on hover. Star any custom tab as your default new tab and manage it via right-click.",
        f2_t: "Logged-in Native Mode", f2_d: "Opens authenticated sites directly as top-level tabs while injecting the 52px hybrid bar & dock in an isolated Trusted-Types-safe Shadow DOM.",
        f3_t: "Split View tabs", f3_d: "Run two websites side by side or stacked in a single tab. Drag the divider to resize, flip orientation, or swap sites in one click.",
        f4_t: "Diyanet & Aladhan prayers", f4_d: "Official Diyanet schedule plus international Aladhan methods. Automatically falls back to Aladhan if Diyanet is temporarily unreachable.",
        f5_t: "Direct Secret iCal sync", f5_d: "Sync private Google Calendars straight from your browser without making them public. Full RFC 5545 RRULE, EXDATE, TZID & day filtering.",
        f6_t: "Detailed weather", f6_d: "Keyless Open-Meteo 24-hour and 7-day forecast, one-click GPS lookup, city search, and crisp minimal vector weather icons.",
        f7_t: "4 themes, 6 accents, custom media", f7_d: "Glass, Dark Sheer, Light, and OLED themes; 6 accents, 3 corner radii, IndexedDB photo/video wallpapers, blur, and 0–100% brightness.",
        f8_t: "Whiteboard & Focus Mode", f8_d: "Sketch freely on a full-screen canvas with colors, text, eraser, undo, and PNG export — or switch to pure-black Focus Mode.",
        f9_t: "5 languages & 100% private", f9_d: "Turkish, English, German, Russian, and Macedonian. Zero ads, zero analytics, zero accounts — everything stays on your device.",
        gal_kicker: "SCREENSHOTS", gal_h2: "Clarity in every detail.",
        gal_sub: "Click any screenshot to inspect it full-size, or jump straight into the live web demo.",
        g1_t: "Dark Theme (Default)", g1_d: "Glass widgets, minimal SVG weather icons, prayer times, calendar, and quick shortcuts.",
        g2_t: "High-Contrast Light Theme", g2_d: "Crisp readability crafted for bright wallpapers and daytime setups.",
        g3_t: "Hybrid Top Bar & Split View", g3_d: "Work across two side-by-side websites while keeping the 52px NilTab HUD bar overhead.",
        g4_t: "Detailed Weather Modal", g4_d: "24-hour and 7-day forecast with minimal line-art icons, GPS, and city search.",
        g5_t: "Two-Column Settings", g5_d: "Themes, accents, corner style, wallpapers, custom tabs, widgets, and calendar in one window.",
        g6_t: "Full-Screen Whiteboard", g6_d: "Draw ideas immediately, add text, undo strokes, and export as PNG.",
        inst_kicker: "INSTALL", inst_h2: "Ready in a minute.",
        inst_sub: "No build step or account required. Download the package for your browser or try the web demo immediately.",
        req1_t: "Manifest V3 (~220 KB)", req1_d: "Plain HTML, CSS & JavaScript with zero external runtime dependencies",
        req2_t: "Instant offline load", req2_d: "Opens in zero milliseconds on every new tab without waiting for the network",
        req3_t: "Full extension superpowers", req3_d: "Native Logged-in Mode (Shadow DOM), iframe embedding & direct Secret iCal sync",
        inst_tab_web: "Web Demo",
        cr_s1: "Download and unzip: extract NilTab-v3.0.0-chrome-edge.zip into a permanent folder.",
        cr_s2: "Enable Developer Mode: open chrome://extensions or edge://extensions and toggle Developer mode.",
        cr_s3: "Load unpacked: click Load unpacked, pick the folder, and open a new tab — done.",
        dl_chromium: "Download ZIP (v3.0.0)",
        ff_s1: "Download the Firefox package: extract NilTab-v3.0.0-firefox.zip into a folder.",
        ff_s2: "Open Debugging: navigate to about:debugging#/runtime/this-firefox.",
        ff_s3: "Load Temporary Add-on: select manifest.json inside the extracted folder.",
        dl_firefox: "Download Firefox ZIP",
        wb_s1: "Zero installation: try all main widgets, themes, whiteboard, and focus mode right in your browser.",
        wb_s2: "Local storage only: your settings and uploaded .ics files never leave your browser.",
        cmp_feat: "Capability", cmp_web: "Web Demo", cmp_ext: "Browser Extension", cmp_ics: ".ics Upload",
        cmp_r1: "Clock, Weather, Diyanet & Aladhan, Themes, Whiteboard & Focus",
        cmp_r2: "Instant offline load on every new tab",
        cmp_r3: "Native Logged-in Mode (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Automatic Google Calendar Secret iCal sync",
        how_kicker: "HOW IT WORKS", how_h2: "Three small pieces.",
        how_sub: "No bundler, no framework, no hidden backend. Every line is open source and runs straight in your browser.",
        p1_d: "The new-tab dashboard, theme engine, Open-Meteo weather, Diyanet/Aladhan prayer times, RFC 5545 ICS parser, and whiteboard canvas. Stored locally in localStorage and IndexedDB.",
        p2_d: "Manifest V3 service worker managing session-scoped declarativeNetRequest rules exclusively for active NilTab tabs — never touching your other browser tabs.",
        p3_d: "In Native Mode, injects the 52px NilTab hybrid bar and vertical dock into matched sites inside an isolated Shadow DOM built purely with DOM APIs (zero innerHTML, Trusted Types safe).",
        faq_kicker: "FAQ", faq_h2: "Good to know.",
        q1: "What is the difference between the Web Demo and the Browser Extension?",
        a1: "The Web Demo lets you test the clock, weather, prayer times, calendar, themes, whiteboard, and focus mode with zero install. The extension unlocks instant offline new-tab loading, Native Logged-in Mode for sites like Claude/Notion/Gmail, and direct Google Calendar Secret iCal sync.",
        q2: "Is my Google Calendar Secret iCal link safe? Do I have to make it public?",
        a2: "No, your calendar stays completely private. The Secret iCal URL is stored only in your browser and fetched directly from Google — there is zero third-party proxy in between.",
        q3: "Where do prayer times come from?",
        a3: "Official Diyanet times are used for Turkey, with international Aladhan calculation methods also available. If Diyanet is ever unreachable, NilTab seamlessly falls back to Aladhan.",
        q4: "Can I use Claude, Notion, or Gmail as my new tab?",
        a4: "Yes. Enable Logged-in Native Mode when adding a tab in the extension so the site opens with your real browser session while keeping NilTab's 52px top bar and edge dock in an isolated Shadow DOM.",
        q5: "How do I update to newer versions?",
        a5: "Download the latest ZIP from GitHub Releases, extract it over the same folder, and click Reload in chrome://extensions. All your settings are preserved.",
        end_h2: "Upgrade your new tab today.",
        end_p: "Try the live web demo immediately with no setup, or install the NilTab v3.0.0 browser extension.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Releases"
    },
    de: {
        page_title: "NilTab v3.0 — Ihr neuer Tab, Ihre tägliche Schaltzentrale.",
        nav_features: "Funktionen", nav_screenshots: "Screenshots", nav_install: "Installation", nav_how: "Funktionsweise", nav_faq: "FAQ", nav_demo: "Live-Demo",
        hero_badge: "Manifest V3 · Reines JS · Open Source",
        hero_h1_a: "Ihr neuer Tab,", hero_h1_b: "endlich aufgeräumt.",
        hero_lead: "Uhr, Wettervorhersage, Diyanet- & Aladhan-Gebetszeiten, Google Kalender Secret-iCal-Sync, vertikales Arc/Zen-Dock und 52px Hybrid-Leiste — 100 % lokal ohne Tracking.",
        cta_demo: "Live-Web-Demo öffnen", cta_download: "Herunterladen (v3.0)", cta_source: "Quellcode",
        meta_local: "100 % lokal, kein Konto", meta_browsers: "Chrome, Brave, Edge & Firefox", meta_langs: "5 Sprachen: TR, EN, DE, RU, MK",
        win_open: "Demo öffnen", toast_title: "Sofort und 100 % lokal",
        tab_dark: "Dunkel", tab_light: "Hell", tab_hybrid: "Hybrid & Split", tab_weather: "Wetter", tab_settings: "Einstellungen", tab_whiteboard: "Whiteboard",
        cap_dark: "Dunkles Design · Minimalistische SVG-Icons",
        cap_light: "Helles Design · Kontrastreiche Karten",
        cap_hybrid: "52px Hybrid-Leiste · Arc/Zen-Dock & Split View",
        cap_weather: "Detailliertes Wetter · 24 Std. + 7 Tage",
        cap_settings: "2-Spalten-Einstellungen · 4 Designs & 6 Akzente",
        cap_whiteboard: "Whiteboard-Modus · Einzeilige SVG-Leiste",
        what_kicker: "WAS ES KANN", what_h2: "Zwei Rollen, ein neuer Tab.",
        what_sub: "Nutzen Sie NilTab als ruhiges Tages-Dashboard oder als hybriden Arbeitsbereich für Ihre Lieblings-Web-Apps.",
        m1_title: "Ruhiges Tages-Dashboard", m1_desc: "Öffnen Sie einen neuen Tab und sehen Sie alles Wichtige sofort, offline-fähig und ohne Ablenkung.",
        m1_b1: "Sekundengenaue Digitaluhr und Datum, synchron zur Systemzeit",
        m1_b2: "Offizielle Diyanet-Gebetszeiten mit automatischem Aladhan-Fallback",
        m1_b3: "24-Stunden- & 7-Tage-Wetter über Open-Meteo samt GPS-Ortung",
        m1_b4: "Direkter Google-Kalender-Secret-iCal-Sync mit Tagesfilter",
        m2_title: "Hybrider Arbeitsbereich", m2_desc: "Heften Sie Webseiten an das vertikale Dock und arbeiten Sie mit dauerhafter 52px-NilTab-Leiste.",
        m2_b1: "Vertikales Arc/Zen-Dock links/rechts, Auto-Hide & Alt+1–Alt+9",
        m2_b2: "Angemeldeter Modus für Claude, Notion & Gmail im isolierten Shadow DOM",
        m2_b3: "Zwei Seiten in einem Tab: Split View horizontal/vertikal mit Ziehleiste",
        m2_b4: "Vollbild-Whiteboard und tiefschwarzer Fokus-Modus per Klick",
        feat_kicker: "FUNKTIONEN", feat_h2: "Durchdachte Details.",
        feat_sub: "Kein Framework-Ballast — jedes Element bleibt blitzschnell, klar lesbar und dezent.",
        f1_t: "Vertikales Arc/Zen-Dock", f1_d: "Schmale Seitenleiste, die beim Überfahren aufklappt. Markieren Sie jeden Tab per Stern als Standard-Tab.",
        f2_t: "Angemeldeter Modus (Shadow DOM)", f2_d: "Öffnet Login-Seiten direkt als echten Tab und blendet die 52px-Leiste Trusted-Types-sicher im Shadow DOM ein.",
        f3_t: "Geteilte Ansicht (Split View)", f3_d: "Zwei Webseiten nebeneinander oder übereinander in einem Tab — stufenlos skalierbar, drehbar und tauschbar.",
        f4_t: "Diyanet & Aladhan Gebetszeiten", f4_d: "Offizielle Diyanet-Zeiten sowie internationale Aladhan-Methoden mit automatischer Ausfallsicherung.",
        f5_t: "Direkter Secret-iCal-Sync", f5_d: "Synchronisiert private Google-Kalender ohne Veröffentlichung. Volle RFC-5545-Unterstützung (RRULE, EXDATE, TZID).",
        f6_t: "Detailliertes Wetter", f6_d: "Open-Meteo 24-Stunden- und 7-Tage-Vorhersage ohne API-Key, GPS-Standort, Städtesuche und Vektor-Icons.",
        f7_t: "4 Designs, 6 Akzente, eigene Medien", f7_d: "Dunkel, Transparent, Hell und OLED; 6 Akzentfarben, 3 Eckenstile, lokale Fotos/Videos (IndexedDB), Unschärfe & Helligkeit.",
        f8_t: "Whiteboard & Fokus-Modus", f8_d: "Skizzieren Sie direkt im Tab mit Farben, Text, Radierer, Rückgängig und PNG-Export — oder wechseln Sie in den Fokus-Modus.",
        f9_t: "5 Sprachen & 100 % Privatsphäre", f9_d: "Türkisch, Englisch, Deutsch, Russisch und Mazedonisch. Keine Werbung, kein Tracking, kein Konto — alles bleibt lokal.",
        gal_kicker: "SCREENSHOTS", gal_h2: "Klarheit bis ins Detail.",
        gal_sub: "Klicken Sie auf einen Screenshot zum Vergrößern oder starten Sie direkt die Live-Demo.",
        g1_t: "Dunkles Design (Standard)", g1_d: "Glaskarten, minimalistische Wetter-SVGs, Gebetszeiten, Kalender und Verknüpfungen.",
        g2_t: "Kontrastreiches Helles Design", g2_d: "Optimale Lesbarkeit für helle Hintergrundbilder und den Tagesbetrieb.",
        g3_t: "Hybrid-Leiste & Split View", g3_d: "Zwei Webseiten nebeneinander mit dauerhafter 52px-NilTab-Statusleiste oben.",
        g4_t: "Detailliertes Wetter-Modal", g4_d: "24-Stunden- und 7-Tage-Vorhersage mit klaren Vektor-Symbolen und GPS.",
        g5_t: "2-Spalten-Einstellungen", g5_d: "Designs, Akzente, Hintergründe, Tabs, Widgets und Kalender übersichtlich vereint.",
        g6_t: "Vollbild-Whiteboard", g6_d: "Sofort zeichnen, Text hinzufügen, rückgängig machen und als PNG speichern.",
        inst_kicker: "INSTALLATION", inst_h2: "In einer Minute bereit.",
        inst_sub: "Kein Build-Schritt und kein Konto nötig. Paket laden, im Browser aktivieren oder sofort die Web-Demo testen.",
        req1_t: "Manifest V3 (~220 KB)", req1_d: "Reines HTML, CSS & JavaScript ohne externe Laufzeitabhängigkeiten",
        req2_t: "Sofortiger Offline-Start", req2_d: "Öffnet sich bei jedem neuen Tab ohne Netzwerk-Wartezeit",
        req3_t: "Voller Erweiterungsumfang", req3_d: "Angemeldeter Modus (Shadow DOM), Iframe-Einbettung & direkter Secret-iCal-Sync",
        inst_tab_web: "Web-Demo",
        cr_s1: "Herunterladen & entpacken: Entpacken Sie NilTab-v3.0.0-chrome-edge.zip in einen dauerhaften Ordner.",
        cr_s2: "Entwicklermodus aktivieren: Öffnen Sie chrome://extensions oder edge://extensions.",
        cr_s3: "Entpackte Erweiterung laden: Ordner auswählen und neuen Tab öffnen — fertig.",
        dl_chromium: "ZIP herunterladen (v3.0.0)",
        ff_s1: "Firefox-Paket laden: Entpacken Sie NilTab-v3.0.0-firefox.zip in einen Ordner.",
        ff_s2: "Debugging öffnen: Rufen Sie about:debugging#/runtime/this-firefox auf.",
        ff_s3: "Temporäres Add-on laden: Wählen Sie die manifest.json im entpackten Ordner.",
        dl_firefox: "Firefox-ZIP laden",
        wb_s1: "Ohne Installation: Testen Sie Widgets, Designs, Whiteboard und Fokus-Modus direkt im Browser.",
        wb_s2: "Rein lokal: Einstellungen und .ics-Dateien verlassen niemals Ihren Browser.",
        cmp_feat: "Funktion", cmp_web: "Web-Demo", cmp_ext: "Browser-Erweiterung", cmp_ics: ".ics-Upload",
        cmp_r1: "Uhr, Wetter, Diyanet & Aladhan, Designs, Whiteboard & Fokus",
        cmp_r2: "Sofortiger Offline-Start bei jedem neuen Tab",
        cmp_r3: "Angemeldeter Modus (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Automatischer Google-Kalender-Secret-iCal-Sync",
        how_kicker: "FUNKTIONSWEISE", how_h2: "Drei kleine Teile.",
        how_sub: "Kein Bundler, kein Framework, kein verstecktes Backend. Jede Zeile ist Open Source und läuft direkt im Browser.",
        p1_d: "Neuer-Tab-Dashboard, Design-Engine, Open-Meteo-Wetter, Diyanet/Aladhan-Gebetszeiten, RFC-5545-ICS-Parser und Whiteboard-Canvas. Gespeichert in localStorage & IndexedDB.",
        p2_d: "Manifest-V3-Service-Worker für sitzungsbezogene declarativeNetRequest-Regeln — ausschließlich für aktive NilTab-Tabs.",
        p3_d: "Blendet im Angemeldeten Modus die 52px-Leiste und das Dock per reinem DOM-API (ohne innerHTML, Trusted-Types-sicher) im isolierten Shadow DOM ein.",
        faq_kicker: "FAQ", faq_h2: "Gut zu wissen.",
        q1: "Was unterscheidet die Web-Demo von der Browser-Erweiterung?",
        a1: "Die Web-Demo testet Uhr, Wetter, Gebetszeiten, Kalender, Designs, Whiteboard und Fokus ohne Installation. Die Erweiterung bietet zusätzlich sofortigen Offline-Start, den Angemeldeten Modus und direkten Google-Kalender-Secret-iCal-Sync.",
        q2: "Ist meine geheime Google-Kalender-iCal-Adresse sicher?",
        a2: "Ja. Ihr Kalender bleibt privat. Die URL wird nur lokal in Ihrem Browser gespeichert und direkt von Google geladen — ohne Drittanbieter-Proxy.",
        q3: "Woher stammen die Gebetszeiten?",
        a3: "Für die Türkei werden offizielle Diyanet-Zeiten genutzt; international stehen Aladhan-Methoden bereit. Ist Diyanet vorübergehend nicht erreichbar, springt Aladhan automatisch ein.",
        q4: "Kann ich Claude, Notion oder Gmail als neuen Tab nutzen?",
        a4: "Ja. Aktivieren Sie beim Hinzufügen eines Tabs den Angemeldeten Modus — die Seite nutzt Ihre echte Sitzung, während NilTab-Leiste und Dock per Shadow DOM sichtbar bleiben.",
        q5: "Wie aktualisiere ich auf neue Versionen?",
        a5: "Laden Sie das aktuelle ZIP von GitHub Releases, entpacken Sie es in denselben Ordner und klicken Sie unter chrome://extensions auf Aktualisieren. Alle Einstellungen bleiben erhalten.",
        end_h2: "Werten Sie Ihren neuen Tab noch heute auf.",
        end_p: "Probieren Sie sofort die Live-Web-Demo aus oder installieren Sie NilTab v3.0.0 als Browser-Erweiterung.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Versionen"
    },
    ru: {
        page_title: "NilTab v3.0 — Новая вкладка как ежедневный центр управления.",
        nav_features: "Функции", nav_screenshots: "Скриншоты", nav_install: "Установка", nav_how: "Как работает", nav_faq: "Вопросы", nav_demo: "Демо",
        hero_badge: "Manifest V3 · Чистый JS · Open Source",
        hero_h1_a: "Новая вкладка,", hero_h1_b: "ваш центр дня.",
        hero_lead: "Часы, подробная погода, время намаза Diyanet и Aladhan, живая синхронизация Google Календаря по Secret iCal, вертикальный док Arc/Zen и гибридная панель 52px — 100% локально и без слежки.",
        cta_demo: "Открыть веб-демо", cta_download: "Скачать (v3.0)", cta_source: "Исходный код",
        meta_local: "100% локально, без аккаунта", meta_browsers: "Chrome, Brave, Edge и Firefox", meta_langs: "5 языков: TR, EN, DE, RU, MK",
        win_open: "Открыть демо", toast_title: "Мгновенно и локально",
        tab_dark: "Тёмная", tab_light: "Светлая", tab_hybrid: "Гибрид и Split", tab_weather: "Погода", tab_settings: "Настройки", tab_whiteboard: "Доска",
        cap_dark: "Тёмная тема · Минималистичные SVG-иконки",
        cap_light: "Светлая тема · Высококонтрастные карточки",
        cap_hybrid: "Гибридная панель 52px · Док Arc/Zen и Split View",
        cap_weather: "Подробная погода · 24 часа + 7 дней",
        cap_settings: "Настройки в 2 колонки · 4 темы и 6 акцентов",
        cap_whiteboard: "Режим доски · Однострочная SVG-панель",
        what_kicker: "ВОЗМОЖНОСТИ", what_h2: "Две роли — одна вкладка.",
        what_sub: "Используйте NilTab как спокойную ежедневную панель или как гибридное рабочее пространство для веб-приложений.",
        m1_title: "Ежедневная панель", m1_desc: "Откройте новую вкладку и сразу увидьте главное за день — мгновенно, офлайн и без лишнего шума.",
        m1_b1: "Цифровые часы и дата, точно синхронизированные с системной секундой",
        m1_b2: "Время намаза Diyanet с автоматическим резервом Aladhan",
        m1_b3: "Прогноз Open-Meteo на 24 часа и 7 дней с определением GPS",
        m1_b4: "Живая синхронизация Google Календаря по Secret iCal и фильтр по дням",
        m2_title: "Гибридное рабочее пространство", m2_desc: "Закрепите нужные сайты на вертикальном доке и работайте с верхней панелью NilTab 52px.",
        m2_b1: "Вертикальный док Arc/Zen слева/справа, автоскрытие и Alt+1–Alt+9",
        m2_b2: "Режим входа для Claude, Notion и Gmail через изолированный Shadow DOM",
        m2_b3: "Два сайта в одной вкладке: Split View по горизонтали/вертикали с ползунком",
        m2_b4: "Полноэкранная доска для заметок и чёрный режим фокуса в один клик",
        feat_kicker: "ФУНКЦИИ", feat_h2: "Продуманные детали.",
        feat_sub: "Без тяжёлых фреймворков — каждый элемент работает быстро, чётко и не мешает.",
        f1_t: "Вертикальный док Arc / Zen", f1_d: "Тонкая боковая панель, раскрывающаяся при наведении. Назначьте любой сайт главной новой вкладкой одной звездой.",
        f2_t: "Режим входа (Shadow DOM)", f2_d: "Открывает сайты с авторизацией в настоящей вкладке, добавляя панель 52px и док в изолированном Shadow DOM (Trusted Types).",
        f3_t: "Разделённый экран (Split View)", f3_d: "Два сайта рядом или друг над другом в одной вкладке. Перетаскивайте разделитель, меняйте ориентацию и местами.",
        f4_t: "Время намаза Diyanet и Aladhan", f4_d: "Официальное расписание Diyanet и международные методы Aladhan. При недоступности Diyanet включается авто-резерв Aladhan.",
        f5_t: "Прямой Secret iCal-синк", f5_d: "Подключайте приватный Google Календарь без публикации. Полная поддержка RFC 5545 (RRULE, EXDATE, TZID) и фильтр по дням.",
        f6_t: "Подробная погода", f6_d: "Прогноз Open-Meteo на 24 часа и 7 дней без API-ключей, GPS, поиск городов и чёткие векторные иконки.",
        f7_t: "4 темы, 6 акцентов, свои фоны", f7_d: "Тёмная, Полупрозрачная, Светлая и OLED; 6 акцентов, 3 скругления, фото/видео в IndexedDB, размытие и яркость 0–100%.",
        f8_t: "Доска и режим фокуса", f8_d: "Рисуйте на полноэкранном холсте с текстом, ластиком, отменой и экспортом PNG — или включайте чёрный режим фокуса.",
        f9_t: "5 языков и 100% приватность", f9_d: "Турецкий, английский, немецкий, русский и македонский. Без рекламы, трекеров и аккаунтов — всё хранится локально.",
        gal_kicker: "СКРИНШОТЫ", gal_h2: "Чёткость в каждой детали.",
        gal_sub: "Нажмите на любой скриншот для увеличения или сразу откройте живое веб-демо.",
        g1_t: "Тёмная тема (по умолчанию)", g1_d: "Стеклянные карточки, векторная погода, время намаза, календарь и быстрые ссылки.",
        g2_t: "Контрастная светлая тема", g2_d: "Чистая читаемость для светлых обоев и дневной работы.",
        g3_t: "Гибридная панель и Split View", g3_d: "Работайте с двумя сайтами сразу, сохраняя верхнюю панель NilTab 52px.",
        g4_t: "Подробный прогноз погоды", g4_d: "Прогноз на 24 часа и 7 дней с минималистичными SVG-иконками и GPS.",
        g5_t: "Двухколоночные настройки", g5_d: "Темы, акценты, фоны, вкладки, виджеты и календарь в одном окне.",
        g6_t: "Полноэкранная доска", g6_d: "Мгновенные наброски, текст, отмена действий и сохранение в PNG.",
        inst_kicker: "УСТАНОВКА", inst_h2: "Готово за минуту.",
        inst_sub: "Сборка и регистрация не нужны. Скачайте архив для браузера или откройте веб-демо прямо сейчас.",
        req1_t: "Manifest V3 (~220 КБ)", req1_d: "Чистый HTML, CSS и JavaScript без внешних зависимостей",
        req2_t: "Мгновенный офлайн-запуск", req2_d: "Открывается за ноль миллисекунд в каждой новой вкладке без ожидания сети",
        req3_t: "Полные возможности расширения", req3_d: "Режим входа (Shadow DOM), встраивание сайтов и прямой Secret iCal-синк",
        inst_tab_web: "Веб-демо",
        cr_s1: "Скачайте и распакуйте: извлеките NilTab-v3.0.0-chrome-edge.zip в постоянную папку.",
        cr_s2: "Включите режим разработчика: откройте chrome://extensions или edge://extensions.",
        cr_s3: "Загрузить распакованное: выберите папку и откройте новую вкладку — готово.",
        dl_chromium: "Скачать ZIP (v3.0.0)",
        ff_s1: "Скачайте пакет Firefox: распакуйте NilTab-v3.0.0-firefox.zip в папку.",
        ff_s2: "Откройте отладку: перейдите на about:debugging#/runtime/this-firefox.",
        ff_s3: "Загрузить временное дополнение: выберите manifest.json внутри папки.",
        dl_firefox: "Скачать ZIP для Firefox",
        wb_s1: "Без установки: все основные виджеты, темы, доска и режим фокуса работают прямо в браузере.",
        wb_s2: "Только локально: настройки и загруженные .ics файлы не покидают ваш браузер.",
        cmp_feat: "Возможность", cmp_web: "Веб-демо", cmp_ext: "Расширение браузера", cmp_ics: "Загрузка .ics",
        cmp_r1: "Часы, погода, Diyanet и Aladhan, темы, доска и фокус",
        cmp_r2: "Мгновенный офлайн-запуск в каждой новой вкладке",
        cmp_r3: "Режим входа (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Автосинхронизация Google Календаря по Secret iCal",
        how_kicker: "КАК ЭТО РАБОТАЕТ", how_h2: "Три небольших модуля.",
        how_sub: "Без сборщиков, фреймворков и скрытого бэкенда. Весь код открыт и работает напрямую в браузере.",
        p1_d: "Панель новой вкладки, движок тем, погода Open-Meteo, время намаза Diyanet/Aladhan, парсер RFC 5545 и доска. Хранение в localStorage и IndexedDB.",
        p2_d: "Сервис-воркер Manifest V3 управляет сессионными правилами declarativeNetRequest только для активных вкладок NilTab, не затрагивая остальные вкладки.",
        p3_d: "В режиме входа добавляет панель 52px и док на нужные сайты через чистые DOM API (без innerHTML, безопасно для Trusted Types) в изолированном Shadow DOM.",
        faq_kicker: "ВОПРОСЫ", faq_h2: "Полезно знать.",
        q1: "В чём разница между веб-демо и расширением браузера?",
        a1: "Веб-демо позволяет без установки проверить часы, погоду, намаз, календарь, темы, доску и фокус. Расширение добавляет мгновенный офлайн-запуск новой вкладки, Режим входа для Claude/Notion/Gmail и автосинхронизацию Secret iCal.",
        q2: "Безопасна ли секретная ссылка Google Календаря? Нужно ли делать календарь публичным?",
        a2: "Нет, календарь остаётся приватным. Секретный iCal-адрес хранится только в вашем браузере и загружается напрямую с серверов Google без сторонних прокси.",
        q3: "Откуда берётся время намаза?",
        a3: "Для Турции используется официальный Diyanet, для других стран — методы Aladhan. При временной недоступности Diyanet автоматически включается резерв Aladhan.",
        q4: "Можно ли сделать Claude, Notion или Gmail своей новой вкладкой?",
        a4: "Да. Включите Режим входа при добавлении вкладки в расширении — сайт откроется с вашей обычной сессией, а панель NilTab 52px и боковой док останутся поверх в Shadow DOM.",
        q5: "Как обновиться до новой версии?",
        a5: "Скачайте свежий ZIP с GitHub Releases, распакуйте поверх той же папки и нажмите «Обновить» в chrome://extensions. Все настройки сохранятся.",
        end_h2: "Обновите новую вкладку сегодня.",
        end_p: "Попробуйте живое веб-демо без установки или добавьте расширение NilTab v3.0.0 в свой браузер.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Релизы"
    },
    mk: {
        page_title: "NilTab v3.0 — Вашиот нов таб, ваш дневен контролен центар.",
        nav_features: "Можности", nav_screenshots: "Слики", nav_install: "Инсталација", nav_how: "Како работи", nav_faq: "Прашања", nav_demo: "Демо",
        hero_badge: "Manifest V3 · Чист JS · Отворен код",
        hero_h1_a: "Вашиот нов таб,", hero_h1_b: "ваш дневен центар.",
        hero_lead: "Часовник, детално време, намаски времиња од Diyanet и Aladhan, директна Google Calendar Secret iCal синхронизација, Arc/Zen вертикален док и 52px хибридна лента — 100% локално без следење.",
        cta_demo: "Отвори веб демо", cta_download: "Преземи (v3.0)", cta_source: "Изворен код",
        meta_local: "100% локално, без сметка", meta_browsers: "Chrome, Brave, Edge и Firefox", meta_langs: "5 јазици: TR, EN, DE, RU, MK",
        win_open: "Отвори демо", toast_title: "Моментално и 100% локално",
        tab_dark: "Темна", tab_light: "Светла", tab_hybrid: "Хибрид и Split", tab_weather: "Време", tab_settings: "Поставки", tab_whiteboard: "Табла",
        cap_dark: "Темна тема · Минималистички SVG икони",
        cap_light: "Светла тема · Висококонтрастни картички",
        cap_hybrid: "52px хибридна лента · Arc/Zen док и Split View",
        cap_weather: "Детална прогноза · 24 часа + 7 дена",
        cap_settings: "Поставки во 2 колони · 4 теми и 6 акценти",
        cap_whiteboard: "Режим табла · Едноредна SVG лента",
        what_kicker: "ШТО ПРАВИ", what_h2: "Две улоги, еден нов таб.",
        what_sub: "Користете го како мирен дневен преглед или како хибриден работен простор за вашите омилени веб апликации.",
        m1_title: "Мирна дневна табла", m1_desc: "Отворете нов таб и веднаш видете сè важно за денот — моментално, офлајн и без одвлекување.",
        m1_b1: "Дигитален часовник и датум точно синхронизирани со системската секунда",
        m1_b2: "Официјални Diyanet намаски времиња со автоматска Aladhan резерва",
        m1_b3: "24-часовна и 7-дневна Open-Meteo прогноза со GPS локација",
        m1_b4: "Директна Google Calendar Secret iCal синхронизација и филтер по ден",
        m2_title: "Хибриден работен простор", m2_desc: "Закачете веб-страници на вертикалниот док и работете без да ја изгубите горната NilTab 52px лента.",
        m2_b1: "Лев/десен Arc/Zen вертикален док, авто-криење и Alt+1–Alt+9",
        m2_b2: "Режим со најава за Claude, Notion и Gmail преку изолиран Shadow DOM",
        m2_b3: "Две страници во еден таб: хоризонтален/вертикален Split View со лизгач",
        m2_b4: "Табла за цртање на цел екран и црн Фокус режим со еден клик",
        feat_kicker: "МОЖНОСТИ", feat_h2: "Промислени детали.",
        feat_sub: "Без тешки рамки — секој дел е направен да биде брз, читлив и ненаметлив.",
        f1_t: "Arc / Zen вертикален док", f1_d: "Тенка странична лента што се шири при преминување со глувче. Означете кој било таб како главен со ѕвезда.",
        f2_t: "Режим со најава (Shadow DOM)", f2_d: "Ги отвора страниците со најава директно во вистински таб, додавајќи ја 52px лентата во изолиран Shadow DOM (Trusted Types).",
        f3_t: "Поделен екран (Split View)", f3_d: "Користете две веб-страници една до друга или една над друга во ист таб — менувајте ширина, насока и редослед.",
        f4_t: "Diyanet и Aladhan времиња", f4_d: "Официјален Diyanet распоред плус меѓународни Aladhan методи, со автоматско префрлување ако Diyanet е недостапен.",
        f5_t: "Директен Secret iCal синк", f5_d: "Синхронизирајте приватни Google календари без јавно објавување. Целосна RFC 5545 поддршка (RRULE, EXDATE, TZID).",
        f6_t: "Детална временска прогноза", f6_d: "Open-Meteo прогноза за 24 часа и 7 дена без API клуч, GPS локација, пребарување градови и минималистички SVG икони.",
        f7_t: "4 теми, 6 акценти, ваши позадини", f7_d: "Темна, Проѕирна, Светла и OLED; 6 бои, 3 стила на агли, локални слики/видеа (IndexedDB), заматување и осветленост 0–100%.",
        f8_t: "Табла и Фокус режим", f8_d: "Цртајте веднаш на цел екран со бои, текст, гума, враќање и PNG извоз — или вклучете црн Фокус режим.",
        f9_t: "5 јазици и 100% приватност", f9_d: "Турски, англиски, германски, руски и македонски. Без реклами, следење или сметки — сè останува на вашиот уред.",
        gal_kicker: "СЛИКИ ОД ЕКРАН", gal_h2: "Јасност во секој детал.",
        gal_sub: "Кликнете на која било слика за зголемување или веднаш отворете го живото веб демо.",
        g1_t: "Темна тема (стандардна)", g1_d: "Стаклени картички, векторски временски икони, намаски времиња, календар и кратенки.",
        g2_t: "Висококонтрастна светла тема", g2_d: "Јасна читливост прилагодена за светли позадини и дневна работа.",
        g3_t: "Хибридна лента и Split View", g3_d: "Работете на две страници истовремено со горната NilTab 52px контролна лента.",
        g4_t: "Детална временска прогноза", g4_d: "24-часовна и 7-дневна прогноза со чисти SVG икони, GPS и пребарување.",
        g5_t: "Поставки во 2 колони", g5_d: "Теми, акценти, позадини, табови, виџети и календар на едно место.",
        g6_t: "Табла на цел екран", g6_d: "Цртајте идеи веднаш, додавајте текст, враќајте потези и зачувајте како PNG.",
        inst_kicker: "ИНСТАЛАЦИЈА", inst_h2: "Подготвено за една минута.",
        inst_sub: "Не е потребно градење ниту сметка. Преземете го пакетот за вашиот прелистувач или пробајте го веб демото веднаш.",
        req1_t: "Manifest V3 (~220 KB)", req1_d: "Чист HTML, CSS и JavaScript без надворешни зависности",
        req2_t: "Моментално офлајн отворање", req2_d: "Се вчитува за нула милисекунди во секој нов таб без чекање мрежа",
        req3_t: "Целосни можности на додатокот", req3_d: "Режим со најава (Shadow DOM), вградување страници и директен Secret iCal синк",
        inst_tab_web: "Веб демо",
        cr_s1: "Преземете и отпакувајте: извлечете го NilTab-v3.0.0-chrome-edge.zip во трајна папка.",
        cr_s2: "Вклучете Developer mode: отворете chrome://extensions или edge://extensions.",
        cr_s3: "Load unpacked: изберете ја папката и отворете нов таб — готово.",
        dl_chromium: "Преземи ZIP (v3.0.0)",
        ff_s1: "Преземете го Firefox пакетот: отпакувајте го NilTab-v3.0.0-firefox.zip во папка.",
        ff_s2: "Отворете debugging: одете на about:debugging#/runtime/this-firefox.",
        ff_s3: "Load Temporary Add-on: изберете го manifest.json во отпакуваната папка.",
        dl_firefox: "Преземи Firefox ZIP",
        wb_s1: "Без инсталација: сите главни виџети, теми, табла и фокус режим работат директно во прелистувачот.",
        wb_s2: "Само локално: поставките и .ics датотеките никогаш не го напуштаат вашиот прелистувач.",
        cmp_feat: "Можност", cmp_web: "Веб демо", cmp_ext: "Додаток за прелистувач", cmp_ics: ".ics прикачување",
        cmp_r1: "Часовник, време, Diyanet и Aladhan, теми, табла и фокус",
        cmp_r2: "Моментално офлајн отворање во секој нов таб",
        cmp_r3: "Режим со најава (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Автоматска Google Calendar Secret iCal синхронизација",
        how_kicker: "КАКО РАБОТИ", how_h2: "Три мали дела.",
        how_sub: "Без алатки за градење, без рамки и без скриен сервер. Целиот код е отворен и работи директно во прелистувачот.",
        p1_d: "Таблата за нов таб, системот за теми, Open-Meteo време, Diyanet/Aladhan времиња, RFC 5545 календарски парсер и табла за цртање. Се чува во localStorage и IndexedDB.",
        p2_d: "Manifest V3 сервисен работник кој управува со declarativeNetRequest правила само за активните NilTab табови и ги чисти при затворање.",
        p3_d: "Во Режим со најава ги додава 52px лентата и вертикалниот док преку чисти DOM API (без innerHTML, безбедно за Trusted Types) во изолиран Shadow DOM.",
        faq_kicker: "ПРАШАЊА", faq_h2: "Добро е да се знае.",
        q1: "Која е разликата помеѓу веб демото и додатокот за прелистувач?",
        a1: "Веб демото овозможува без инсталација да ги пробате часовникот, времето, намаските времиња, календарот, темите, таблата и фокус режимот. Додатокот додава моментално офлајн вчитување, Режим со најава за Claude/Notion/Gmail и директна Secret iCal синхронизација.",
        q2: "Дали мојот таен Google Calendar iCal линк е безбеден? Морам ли да го направам јавен?",
        a2: "Не, вашиот календар останува приватен. Тајниот iCal линк се чува само во вашиот прелистувач и се презема директно од Google без никаков посреднички сервер.",
        q3: "Од каде доаѓаат намаските времиња?",
        a3: "За Турција се користат официјалните Diyanet времиња, а достапни се и меѓународните Aladhan методи. Ако Diyanet е привремено недостапен, NilTab автоматски се префрла на Aladhan.",
        q4: "Можам ли да ги поставам Claude, Notion или Gmail како мој нов таб?",
        a4: "Да. Вклучете Режим со најава при додавање таб во додатокот — страницата се отвора со вашата вистинска сесија, додека 52px NilTab лентата и докот остануваат во изолиран Shadow DOM.",
        q5: "Како да ажурирам на понова верзија?",
        a5: "Преземете го најновиот ZIP од GitHub Releases, отпакувајте го врз истата папка и кликнете Reload во chrome://extensions. Сите поставки остануваат зачувани.",
        end_h2: "Надградете го вашиот нов таб денес.",
        end_p: "Пробајте го живото веб демо веднаш без инсталација или додадете го NilTab v3.0.0 во вашиот прелистувач.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Верзии"
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const SUPPORTED = ['tr', 'en', 'de', 'ru', 'mk'];
    let currentLang = 'tr';

    // Determine initial language: ?lang= -> localStorage -> navigator.language -> tr
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const savedLang = localStorage.getItem('niltab_landing_lang');
    const navLang = (navigator.language || '').slice(0, 2).toLowerCase();
    if (urlLang && SUPPORTED.includes(urlLang.toLowerCase())) {
        currentLang = urlLang.toLowerCase();
    } else if (savedLang && SUPPORTED.includes(savedLang)) {
        currentLang = savedLang;
    } else if (SUPPORTED.includes(navLang)) {
        currentLang = navLang;
    }

    const langBtn = document.getElementById('lang-btn');
    const langCurrent = document.getElementById('lang-current');
    const langMenu = document.getElementById('lang-menu');
    const heroCap = document.getElementById('hero-showcase-caption');

    function applyLang(lang) {
        if (!SUPPORTED.includes(lang)) lang = 'tr';
        currentLang = lang;
        localStorage.setItem('niltab_landing_lang', lang);
        document.documentElement.lang = lang;
        const dict = LANDING_I18N[lang] || LANDING_I18N.tr;
        document.title = dict.page_title;
        if (langCurrent) langCurrent.textContent = lang.toUpperCase();

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (dict[key] !== undefined) el.textContent = dict[key];
        });

        // Update active hero caption from currently active tab
        const activeTab = document.querySelector('.showcase-tab.active');
        if (activeTab && heroCap) {
            const ck = activeTab.getAttribute('data-cap-key');
            if (ck && dict[ck]) heroCap.textContent = dict[ck];
        }

        document.querySelectorAll('.lang-opt').forEach((opt) => {
            opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
        });
    }

    if (langBtn && langMenu) {
        langBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = !langMenu.classList.toggle('hidden');
            langBtn.setAttribute('aria-expanded', String(open));
        });
        langMenu.querySelectorAll('.lang-opt').forEach((opt) => {
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                applyLang(opt.getAttribute('data-lang'));
                langMenu.classList.add('hidden');
                langBtn.setAttribute('aria-expanded', 'false');
            });
        });
        document.addEventListener('click', () => {
            langMenu.classList.add('hidden');
            langBtn.setAttribute('aria-expanded', 'false');
        });
    }

    // Theme toggle (Light <-> Dark, remembers choice)
    const themeBtn = document.getElementById('theme-toggle');
    const icoMoon = document.getElementById('theme-ico-moon');
    const icoSun = document.getElementById('theme-ico-sun');

    function isDarkNow() {
        const attr = document.documentElement.getAttribute('data-theme');
        if (attr === 'dark') return true;
        if (attr === 'light') return false;
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    function syncThemeIcons() {
        const dark = isDarkNow();
        if (icoMoon) icoMoon.style.display = dark ? 'none' : 'block';
        if (icoSun) icoSun.style.display = dark ? 'block' : 'none';
    }

    const savedTheme = localStorage.getItem('niltab_landing_theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', savedTheme);
    }
    syncThemeIcons();

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const next = isDarkNow() ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('niltab_landing_theme', next);
            syncThemeIcons();
        });
    }

    // Sticky nav border on scroll
    const siteNav = document.getElementById('site-nav');
    const onScroll = () => {
        if (siteNav) siteNav.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Hero interactive screenshot switcher (cancel overlapping fade timers)
    const heroImg = document.getElementById('hero-showcase-img');
    const showcaseTabs = document.querySelectorAll('.showcase-tab');
    const showcaseStage = document.getElementById('hero-showcase-stage');
    let showcaseTimer = null;

    showcaseTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            showcaseTabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');
            const src = tab.getAttribute('data-src');
            const capKey = tab.getAttribute('data-cap-key');
            const dict = LANDING_I18N[currentLang] || LANDING_I18N.tr;
            const cap = (capKey && dict[capKey]) || '';
            if (heroImg && src) {
                clearTimeout(showcaseTimer);
                heroImg.style.opacity = '0.25';
                showcaseTimer = setTimeout(() => {
                    heroImg.src = src;
                    heroImg.alt = cap || 'NilTab v3.0';
                    if (heroCap && cap) heroCap.textContent = cap;
                    heroImg.style.opacity = '1';
                }, 110);
            }
        });
    });

    // Lightbox modal
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCap = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');

    function openLightbox(src, caption) {
        if (!lightbox || !lightboxImg) return;
        lightboxImg.src = src;
        lightboxImg.alt = caption || 'NilTab';
        if (lightboxCap) lightboxCap.textContent = caption || '';
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (showcaseStage && heroImg) {
        showcaseStage.addEventListener('click', () => {
            openLightbox(heroImg.src, heroCap ? heroCap.textContent : '');
        });
    }
    document.querySelectorAll('.gallery-card').forEach((card) => {
        card.addEventListener('click', () => {
            const img = card.querySelector('img');
            const title = card.querySelector('h3');
            if (img) openLightbox(img.src, title ? title.textContent : '');
        });
    });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightbox) {
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && !lightbox.classList.contains('hidden')) closeLightbox();
    });

    // Install guide tabs
    const segBtns = document.querySelectorAll('.seg-btn');
    const installPanes = document.querySelectorAll('.install-pane');
    segBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-install');
            segBtns.forEach((b) => b.classList.toggle('active', b === btn));
            installPanes.forEach((p) => p.classList.toggle('active', p.id === `install-${target}`));
        });
    });

    // FAQ accordion
    document.querySelectorAll('.faq-q').forEach((btn) => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            if (!item) return;
            const wasOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
            if (!wasOpen) item.classList.add('open');
        });
    });

    // Scroll reveal
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    } else {
        document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
    }

    // Apply initial language
    applyLang(currentLang);
});
