/* NilTab v3.0 — "Günün Işığı" (Living Time-of-Day) 5-Locale i18n & Interactive Playground */
// Safety guard: if an un-reloaded browser extension still opens index.html, jump straight to app.html
if (window.location.protocol === 'chrome-extension:' || window.location.protocol === 'moz-extension:') {
    window.location.replace('app.html' + (window.location.search || '') + (window.location.hash || ''));
}

const LANDING_I18N = {
    tr: {
        page_title: "NilTab v3.0 — Her yeni sekme, günün ritmine açılsın.",
        nav_labs: "Canlı Deneyim", nav_features: "Özellikler", nav_screenshots: "Ekran Görüntüleri", nav_install: "Kurulum", nav_faq: "SSS", nav_demo: "Demoya Git",
        pt_imsak: "İmsak", pt_gunes: "Güneş", pt_ogle: "Öğle", pt_ikindi: "İkindi", pt_aksam: "Akşam", pt_yatsi: "Yatsı",
        hero_h1_a: "Her yeni sekme,", hero_h1_b: "günün ritmine açılsın.",
        hero_sub: "Yukarıdaki vakitlere tıklayıp sitenin ışığını değiştirin — veya aşağıdaki canlı mini-NilTab üzerinde temayı, vurgu rengini ve özellikleri doğrudan deneyin.",
        cta_demo: "Canlı Web Demosuna Git", cta_download: "Eklentiyi İndir (v3.0.0)",
        meta_local: "%100 yerel, sıfır izleme", meta_browsers: "Chrome, Brave, Edge & Firefox", meta_langs: "5 dil: TR, EN, DE, RU, MK",
        pg_live: "Canlı Pano", pg_hybrid: "Hibrit & Split", pg_weather: "Hava", pg_settings: "Ayarlar", pg_whiteboard: "Tahta",
        t_dark: "Koyu", t_sheer: "Şeffaf", t_light: "Açık",
        mn_weather: "Hava Durumu", mn_prayers: "Namaz Vakitleri", mn_search: "Google ile ara…", mn_shortcuts: "Kısayollar",
        mn_calendar: "Takvim", mn_cal_ev1: "Tasarım Gözden Geçirme",
        mn_next_fmt: "{name} vaktine {h}sa {m}dk {s}sn kaldı",
        sc_step1: "Güneş · Açık", sc_step2: "İkindi · Şeffaf", sc_step3: "Akşam · Koyu", sc_step4: "Yatsı · OLED",
        studio_title: "NilTab Tema Stüdyosu · Canlı Dene", studio_open_demo: "Bu temayla demoda aç",
        studio_auto_on: "Oto akış", studio_auto_off: "Oto akışı aç",
        studio_lbl_theme: "Tema", studio_lbl_accent: "Vurgu", studio_lbl_radius: "Köşe",
        r_sharp: "Keskin", r_balanced: "Dengeli", r_round: "Oval",
        acc_blue: "Mavi", acc_emerald: "Zümrüt", acc_amber: "Kehribar", acc_coral: "Mercan", acc_violet: "Mor", acc_mono: "Mono",
        labs_kicker: "CANLI MİKRO-DENEYİM", labs_h2_a: "Anlatmak yerine,", labs_h2_b: "doğrudan deneyin.",
        labs_sub: "Her kart kendi özelliğini canlı çalıştırır — sürükleyin, çizin, üzerine gelin.",
        lab1_t: "Bölünmüş Ekran", lab1_flip: "Yönü Çevir", lab1_d: "Ortadaki tutamacı sürükleyin — tek sekmede iki web sitesini yatay veya dikey kullanın.",
        lab2_t: "Anlık Tahta Modu", lab2_clear: "Temizle", lab2_d: "Aşağıdaki alana fareyle çizin — yeni sekmeniz tek tıkla tam ekran çizim tahtasına dönüşür.",
        lab3_t: "Arc / Zen Kenar Dock", lab3_d: "Sol kenara yaklaşınca açılan dock ile favori siteleriniz ve 52px hibrit şerit daima elinizin altında.",
        lab3_hint: "Oturumlu Mod (Shadow DOM) ile girişli siteler sorunsuz çalışır.",
        ba_kicker: "ÖNCE / SONRA", ba_h2_a: "Boş bir sekme yerine,", ba_h2_b: "sakin bir başlangıç.",
        ba_sub: "Ortadaki tutamacı sağa sola kaydırarak farkı görün.",
        ba_blank_title: "Yeni Sekme", ba_blank_ph: "Google'da arayın veya bir URL yazın…", ba_left: "Standart Sekme",
        feat_kicker: "TÜM ÖZELLİKLER", feat_h2_a: "Hafif, yerel ve", feat_h2_b: "eksiksiz.",
        feat_sub: "Gereksiz eklenti yükü yok; her parça günlük akışınızı hızlandırmak için tasarlandı.",
        f1_t: "Arc / Zen dikey dock", f1_d: "Sol/sağ kenar, otomatik gizlenme, Alt+1–Alt+9 kısayolları, yıldızla varsayılan sekme belirleme ve sağ tık menüsü.",
        f2_t: "Oturumlu Mod (Shadow DOM)", f2_d: "Claude, Notion, Gmail gibi girişli siteleri gerçek tarayıcı oturumuyla açar; Trusted Types uyumlu 52px şerit ekler.",
        f3_t: "Bölünmüş Ekran (Split View)", f3_d: "Tek sekmede iki web sitesi yan yana veya alt alta; sürüklenebilir ayırıcı, tek tıkla yön çevirme ve yer takası.",
        f4_t: "Diyanet & Aladhan vakitler", f4_d: "Resmi Diyanet API ve uluslararası Aladhan metotları. Diyanet erişilemediğinde otomatik Aladhan yedeği ile kesintisiz geri sayım.",
        f5_t: "Gizli iCal canlı eşitleme", f5_d: "Takviminizi herkese açmadan doğrudan Google'dan çekin. RFC 5545 tekrarlar (RRULE), istisnalar (EXDATE), saat dilimleri ve gün filtresi.",
        f6_t: "Detaylı hava durumu", f6_d: "Open-Meteo ile anahtarsız 24 saatlik ve 7 günlük tahmin, GPS otomatik konum, şehir arama ve minimal vektörel hava ikonları.",
        f7_t: "4 tema, 6 vurgu, özel medya", f7_d: "Koyu, Koyu Şeffaf, Açık ve OLED temaları; 6 vurgu, 3 köşe stili, IndexedDB yerel fotoğraf/video, bulanıklık ve 0–100% parlaklık.",
        f8_t: "Tahta ve Odak Modu", f8_d: "Tam ekran tuvalde anında çizin, metin yazın, geri alın ve PNG indirin. Tek tıkla tam siyah dikkat dağıtmayan Odak Moduna geçin.",
        f9_t: "5 dil ve %100 gizlilik", f9_d: "Türkçe, İngilizce, Almanca, Rusça ve Makedonca. Reklam, izleyici, telemetri veya hesap yok; tüm veriler yalnızca cihazınızda kalır.",
        gal_kicker: "EKRAN GÖRÜNTÜLERİ", gal_h2_a: "Her detayda", gal_h2_b: "netlik.",
        gal_sub: "Yakından incelemek için herhangi bir görsele tıklayın ya da doğrudan canlı demoyu açın.",
        g1_t: "Koyu Tema (Varsayılan)", g1_d: "Cam kartlar, minimal SVG hava ikonları, namaz vakitleri, takvim ve kısayollar.",
        g2_t: "Yüksek Kontrastlı Açık Tema", g2_d: "Aydınlık duvar kağıtları ve gündüz kullanımı için net kontrastlı arayüz.",
        g3_t: "Hibrit Üst Şerit & Split View", g3_d: "İki web sitesini yan yana kullanırken üstte 52px NilTab kontrol şeridini koruyun.",
        g4_t: "Detaylı Hava Durumu", g4_d: "24 saatlik ve 7 günlük öngörü, GPS konum tespiti ve şehir arama.",
        g5_t: "2 Sütunlu Ayarlar Penceresi", g5_d: "Tema, vurgu rengi, köşe stili, arka plan, sekmeler, bileşenler ve takvim tek yerde.",
        g6_t: "Tam Ekran Tahta Modu", g6_d: "Anında çizim yapın, metin ekleyin, geri alın ve PNG olarak kaydedin.",
        inst_kicker: "KURULUM", inst_h2_a: "Bir dakikada", inst_h2_b: "hazır.",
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
        how_kicker: "MİMARİ", how_h2_a: "Üç küçük", how_h2_b: "parça.",
        how_sub: "Framework, derleyici ve harici bağımlılık yok. Açık kaynak kodun tamamı doğrudan tarayıcıda çalışır.",
        p1_d: "Yeni sekme panosu, tema motoru, Open-Meteo hava durumu, Diyanet/Aladhan vakitler, RFC 5545 takvim ayrıştırıcısı ve tam ekran tahta tuvali. Tüm ayarlar localStorage ve IndexedDB'de saklanır.",
        p2_d: "Manifest V3 servis çalışanı. Yalnızca aktif NilTab sekmeleri için oturum bazlı declarativeNetRequest kuralları yönetir; diğer tarayıcı sekmelerine dokunmaz ve kapanınca temizlenir.",
        p3_d: "Oturumlu Mod aktifken eşleşen sitelere sıfır innerHTML (Trusted Types uyumlu) ve izole Shadow DOM kullanarak 52px NilTab üst şeridini ve dikey dock'u yerleştirir.",
        faq_kicker: "SSS", faq_h2_a: "Bilmekte", faq_h2_b: "fayda var.",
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
        end_h2_a: "Yeni sekmeni", end_h2_b: "bugün değiştir.",
        end_p: "Kurulum yapmadan canlı web demosunu hemen dene ya da NilTab v3.0.0 eklentisini tarayıcına ekle.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Sürümler"
    },
    en: {
        page_title: "NilTab v3.0 — Every new tab, tuned to the rhythm of your day.",
        nav_labs: "Playground", nav_features: "Features", nav_screenshots: "Screenshots", nav_install: "Install", nav_faq: "FAQ", nav_demo: "Live Demo",
        pt_imsak: "Fajr", pt_gunes: "Sunrise", pt_ogle: "Dhuhr", pt_ikindi: "Asr", pt_aksam: "Maghrib", pt_yatsi: "Isha",
        hero_h1_a: "Every new tab,", hero_h1_b: "tuned to your day.",
        hero_sub: "Click any time of day above to shift the site's light — or test themes, accents, and features directly inside the live mini-NilTab below.",
        cta_demo: "Open Live Web Demo", cta_download: "Download Extension (v3.0.0)",
        meta_local: "100% local, zero tracking", meta_browsers: "Chrome, Brave, Edge & Firefox", meta_langs: "5 languages: TR, EN, DE, RU, MK",
        pg_live: "Live Board", pg_hybrid: "Hybrid & Split", pg_weather: "Weather", pg_settings: "Settings", pg_whiteboard: "Whiteboard",
        t_dark: "Dark", t_sheer: "Sheer", t_light: "Light",
        mn_weather: "Weather", mn_prayers: "Prayer Times", mn_search: "Search Google…", mn_shortcuts: "Shortcuts",
        mn_calendar: "Calendar", mn_cal_ev1: "Design Review",
        mn_next_fmt: "{h}h {m}m {s}s until {name}",
        sc_step1: "Sunrise · Light", sc_step2: "Asr · Sheer", sc_step3: "Sunset · Dark", sc_step4: "Night · OLED",
        studio_title: "NilTab Theme Studio · Try Live", studio_open_demo: "Open demo with this theme",
        studio_auto_on: "Auto-flow", studio_auto_off: "Resume auto",
        studio_lbl_theme: "Theme", studio_lbl_accent: "Accent", studio_lbl_radius: "Corners",
        r_sharp: "Sharp", r_balanced: "Balanced", r_round: "Rounded",
        acc_blue: "Blue", acc_emerald: "Emerald", acc_amber: "Amber", acc_coral: "Coral", acc_violet: "Violet", acc_mono: "Mono",
        labs_kicker: "MICRO-PLAYGROUND", labs_h2_a: "Don't just read,", labs_h2_b: "try it live.",
        labs_sub: "Each card runs its real interaction right here — drag, sketch, and hover.",
        lab1_t: "Split View", lab1_flip: "Flip Layout", lab1_d: "Drag the center handle — use two websites side by side or stacked in one tab.",
        lab2_t: "Instant Whiteboard", lab2_clear: "Clear", lab2_d: "Draw inside the canvas below — turn any new tab into a full-screen sketchboard in one click.",
        lab3_t: "Arc / Zen Edge Dock", lab3_d: "Hover the left edge to expand your pinned sites while keeping the 52px hybrid bar overhead.",
        lab3_hint: "Logged-in Native Mode (Shadow DOM) keeps Claude, Notion & Gmail signed in.",
        ba_kicker: "BEFORE / AFTER", ba_h2_a: "Replace a blank tab with", ba_h2_b: "a calm start.",
        ba_sub: "Drag the slider left and right to compare.",
        ba_blank_title: "New Tab", ba_blank_ph: "Search Google or type a URL…", ba_left: "Default Tab",
        feat_kicker: "ALL FEATURES", feat_h2_a: "Light, local, and", feat_h2_b: "complete.",
        feat_sub: "Zero framework bloat — every piece is crafted to keep your daily flow effortless.",
        f1_t: "Arc / Zen vertical dock", f1_d: "Left or right edge, auto-hide, Alt+1–Alt+9 shortcuts, star any tab as default, and right-click context menu.",
        f2_t: "Logged-in Native Mode", f2_d: "Opens authenticated sites like Claude, Notion, and Gmail in your real session while injecting the 52px bar in a Trusted-Types-safe Shadow DOM.",
        f3_t: "Split View tabs", f3_d: "Two websites in one tab, horizontal or vertical, with a draggable divider, one-click flip, and instant swap.",
        f4_t: "Diyanet & Aladhan prayers", f4_d: "Official Diyanet schedule plus international Aladhan methods, with automatic Aladhan fallback and exact second sync.",
        f5_t: "Direct Secret iCal sync", f5_d: "Fetch private Google Calendars straight from your browser without making them public. Full RFC 5545 RRULE, EXDATE, TZID & day filter.",
        f6_t: "Detailed weather", f6_d: "Keyless Open-Meteo 24-hour and 7-day forecast, one-click GPS detection, city search, and minimal vector icons.",
        f7_t: "4 themes, 6 accents, custom media", f7_d: "Dark, Sheer, Light, and OLED themes; 6 accents, 3 corner styles, IndexedDB photo/video wallpapers, blur, and 0–100% brightness.",
        f8_t: "Whiteboard & Focus Mode", f8_d: "Sketch freely on a full-screen canvas with colors, text, eraser, undo, and PNG export — or switch to pure-black Focus Mode.",
        f9_t: "5 languages & 100% privacy", f9_d: "Turkish, English, German, Russian, and Macedonian. Zero ads, zero analytics, zero accounts — everything stays on your device.",
        gal_kicker: "SCREENSHOTS", gal_h2_a: "Clarity in", gal_h2_b: "every detail.",
        gal_sub: "Click any screenshot to inspect full-size, or launch the live web demo.",
        g1_t: "Dark Theme (Default)", g1_d: "Glass widgets, minimal SVG weather icons, prayer times, calendar, and shortcuts.",
        g2_t: "High-Contrast Light Theme", g2_d: "Crisp readability crafted for bright wallpapers and daytime setups.",
        g3_t: "Hybrid Top Bar & Split View", g3_d: "Work across two side-by-side sites while keeping the 52px NilTab HUD bar overhead.",
        g4_t: "Detailed Weather Modal", g4_d: "24-hour and 7-day forecast with minimal line-art icons, GPS, and city search.",
        g5_t: "Two-Column Settings", g5_d: "Themes, accents, corner style, wallpapers, custom tabs, widgets, and calendar in one window.",
        g6_t: "Full-Screen Whiteboard", g6_d: "Sketch ideas immediately, add text, undo strokes, and export as PNG.",
        inst_kicker: "INSTALL", inst_h2_a: "Ready in", inst_h2_b: "one minute.",
        inst_sub: "No build step or account required. Download the package for your browser or try the web demo now.",
        req1_t: "Manifest V3 (~220 KB)", req1_d: "Plain HTML, CSS & JavaScript with zero external runtime dependencies",
        req2_t: "Instant offline load", req2_d: "Opens in zero milliseconds on every new tab without waiting for the network",
        req3_t: "Full extension capabilities", req3_d: "Native Logged-in Mode (Shadow DOM), iframe embedding & direct Secret iCal sync",
        inst_tab_web: "Web Demo",
        cr_s1: "Download and unzip: extract NilTab-v3.0.0-chrome-edge.zip into a permanent folder.",
        cr_s2: "Enable Developer Mode: open chrome://extensions or edge://extensions.",
        cr_s3: "Load unpacked: select the extracted folder and open a new tab — done.",
        dl_chromium: "Download ZIP (v3.0.0)",
        ff_s1: "Download Firefox package: extract NilTab-v3.0.0-firefox.zip into a folder.",
        ff_s2: "Open Debugging: navigate to about:debugging#/runtime/this-firefox.",
        ff_s3: "Load Temporary Add-on: pick manifest.json inside the extracted folder.",
        dl_firefox: "Download Firefox ZIP",
        wb_s1: "Zero installation: try all main widgets, themes, whiteboard, and focus mode right in your browser.",
        wb_s2: "Local storage only: your settings and uploaded .ics files never leave your browser.",
        cmp_feat: "Capability", cmp_web: "Web Demo", cmp_ext: "Browser Extension", cmp_ics: ".ics Upload",
        cmp_r1: "Clock, Weather, Diyanet & Aladhan, Themes, Whiteboard & Focus",
        cmp_r2: "Instant offline load on every new tab",
        cmp_r3: "Native Logged-in Mode (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Automatic Google Calendar Secret iCal sync",
        how_kicker: "ARCHITECTURE", how_h2_a: "Three small", how_h2_b: "pieces.",
        how_sub: "No bundler, no framework, no hidden backend. Open source from top to bottom.",
        p1_d: "The new-tab dashboard, theme engine, Open-Meteo weather, Diyanet/Aladhan prayers, RFC 5545 ICS parser, and whiteboard canvas. Stored locally in localStorage and IndexedDB.",
        p2_d: "Manifest V3 service worker managing session-scoped declarativeNetRequest rules exclusively for active NilTab tabs — never touching other tabs.",
        p3_d: "In Native Mode, injects the 52px NilTab hybrid bar and vertical dock into matched sites inside an isolated Shadow DOM built purely with DOM APIs (zero innerHTML).",
        faq_kicker: "FAQ", faq_h2_a: "Good to", faq_h2_b: "know.",
        q1: "What is the difference between the Web Demo and the Browser Extension?",
        a1: "The Web Demo lets you test the clock, weather, prayer times, calendar, themes, whiteboard, and focus mode with zero install. The extension unlocks instant offline new-tab loading, Native Logged-in Mode for Claude/Notion/Gmail, and direct Google Calendar Secret iCal sync.",
        q2: "Is my Google Calendar Secret iCal link safe? Do I have to make it public?",
        a2: "No, your calendar stays completely private. The Secret iCal URL is stored only in your browser and fetched directly from Google — zero third-party proxies.",
        q3: "Where do prayer times come from?",
        a3: "Official Diyanet times are used for Turkey alongside international Aladhan calculation methods. If Diyanet is ever unreachable, NilTab automatically falls back to Aladhan.",
        q4: "Can I use Claude, Notion, or Gmail as my new tab?",
        a4: "Yes. Enable Logged-in Native Mode when adding a tab in the extension so the site opens with your real session while keeping NilTab's 52px bar and edge dock in an isolated Shadow DOM.",
        q5: "How do I update to newer versions?",
        a5: "Download the latest ZIP from GitHub Releases, extract over the same folder, and click Reload in chrome://extensions. All settings remain intact.",
        end_h2_a: "Upgrade your new tab", end_h2_b: "today.",
        end_p: "Try the live web demo immediately with no setup, or install the NilTab v3.0.0 browser extension.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Releases"
    },
    de: {
        page_title: "NilTab v3.0 — Jeder neue Tab im Rhythmus Ihres Tages.",
        nav_labs: "Live-Test", nav_features: "Funktionen", nav_screenshots: "Screenshots", nav_install: "Installation", nav_faq: "FAQ", nav_demo: "Live-Demo",
        pt_imsak: "Fadschr", pt_gunes: "Sonnenauf.", pt_ogle: "Dhuhr", pt_ikindi: "Asr", pt_aksam: "Maghrib", pt_yatsi: "Ischa",
        hero_h1_a: "Jeder neue Tab,", hero_h1_b: "im Rhythmus des Tages.",
        hero_sub: "Klicken Sie oben auf eine Tageszeit, um das Licht der Seite zu wandeln — oder testen Sie Designs und Akzente direkt im Mini-NilTab.",
        cta_demo: "Live-Web-Demo öffnen", cta_download: "Erweiterung laden (v3.0.0)",
        meta_local: "100 % lokal, kein Tracking", meta_browsers: "Chrome, Brave, Edge & Firefox", meta_langs: "5 Sprachen: TR, EN, DE, RU, MK",
        pg_live: "Live-Pano", pg_hybrid: "Hybrid & Split", pg_weather: "Wetter", pg_settings: "Einstellungen", pg_whiteboard: "Whiteboard",
        t_dark: "Dunkel", t_sheer: "Transparent", t_light: "Hell",
        mn_weather: "Wetter", mn_prayers: "Gebetszeiten", mn_search: "Google durchsuchen…", mn_shortcuts: "Verknüpfungen",
        mn_calendar: "Kalender", mn_cal_ev1: "Design-Review",
        mn_next_fmt: "Noch {h}Std {m}Min {s}Sek bis {name}",
        sc_step1: "Sonnenauf. · Hell", sc_step2: "Asr · Transp.", sc_step3: "Abend · Dunkel", sc_step4: "Nacht · OLED",
        studio_title: "NilTab Themen-Studio · Live testen", studio_open_demo: "Demo mit diesem Thema öffnen",
        studio_auto_on: "Auto-Fluss", studio_auto_off: "Auto starten",
        studio_lbl_theme: "Thema", studio_lbl_accent: "Akzent", studio_lbl_radius: "Ecken",
        r_sharp: "Kantig", r_balanced: "Ausgewogen", r_round: "Abgerundet",
        acc_blue: "Blau", acc_emerald: "Smaragd", acc_amber: "Bernstein", acc_coral: "Koralle", acc_violet: "Violett", acc_mono: "Mono",
        labs_kicker: "MIKRO-SPIELWIESE", labs_h2_a: "Nicht nur lesen,", labs_h2_b: "direkt testen.",
        labs_sub: "Jede Karte führt ihre echte Interaktion live aus — ziehen, zeichnen, schweben.",
        lab1_t: "Geteilte Ansicht", lab1_flip: "Drehen", lab1_d: "Ziehen Sie den mittleren Griff — nutzen Sie zwei Webseiten nebeneinander oder übereinander.",
        lab2_t: "Sofort-Whiteboard", lab2_clear: "Leeren", lab2_d: "Zeichnen Sie direkt im Feld unten — ein Klick verwandelt Ihren Tab in eine Zeichenfläche.",
        lab3_t: "Arc / Zen Seiten-Dock", lab3_d: "Am linken Rand öffnet sich das Dock; die 52px Hybrid-Leiste bleibt stets griffbereit.",
        lab3_hint: "Der Angemeldete Modus (Shadow DOM) hält Claude, Notion & Gmail eingeloggt.",
        ba_kicker: "VORHER / NACHHER", ba_h2_a: "Statt eines leeren Tabs:", ba_h2_b: "ein ruhiger Start.",
        ba_sub: "Schieben Sie den Regler nach links und rechts.",
        ba_blank_title: "Neuer Tab", ba_blank_ph: "Bei Google suchen oder URL eingeben…", ba_left: "Standard-Tab",
        feat_kicker: "ALLE FUNKTIONEN", feat_h2_a: "Leicht, lokal und", feat_h2_b: "vollständig.",
        feat_sub: "Ohne Framework-Ballast — jedes Detail unterstützt Ihren täglichen Arbeitsfluss.",
        f1_t: "Vertikales Arc / Zen Dock", f1_d: "Links oder rechts, Auto-Hide, Alt+1–Alt+9, Standard-Tab per Stern und Rechtsklick-Menü.",
        f2_t: "Angemeldeter Modus (Shadow DOM)", f2_d: "Öffnet Claude, Notion & Gmail mit Ihrer echten Sitzung und blendet die 52px-Leiste Trusted-Types-sicher ein.",
        f3_t: "Split View Tabs", f3_d: "Zwei Webseiten in einem Tab — horizontal oder vertikal, skalierbar, drehbar und tauschbar.",
        f4_t: "Diyanet & Aladhan Gebetszeiten", f4_d: "Offizielle Diyanet-Zeiten und internationale Aladhan-Methoden mit automatischem Fallback.",
        f5_t: "Direkter Secret-iCal-Sync", f5_d: "Synchronisiert private Google-Kalender direkt im Browser ohne Veröffentlichung (RFC 5545 RRULE/EXDATE/TZID).",
        f6_t: "Detailliertes Wetter", f6_d: "Open-Meteo 24-Stunden- und 7-Tage-Prognose ohne API-Key, GPS-Ortung, Städtesuche und Vektor-Icons.",
        f7_t: "4 Designs, 6 Akzente, eigene Medien", f7_d: "Dunkel, Transparent, Hell und OLED; 6 Akzente, 3 Eckenstile, IndexedDB-Fotos/Videos, Unschärfe & Helligkeit.",
        f8_t: "Whiteboard & Fokus-Modus", f8_d: "Vollbild-Zeichenfläche mit Farben, Text, Radierer, Rückgängig und PNG-Export — plus tiefschwarzer Fokus-Modus.",
        f9_t: "5 Sprachen & 100 % Privatsphäre", f9_d: "Türkisch, Englisch, Deutsch, Russisch und Mazedonisch. Keine Werbung, kein Tracking, kein Konto.",
        gal_kicker: "SCREENSHOTS", gal_h2_a: "Klarheit in", gal_h2_b: "jedem Detail.",
        gal_sub: "Klicken Sie auf ein Bild zum Vergrößern oder starten Sie direkt die Web-Demo.",
        g1_t: "Dunkles Design (Standard)", g1_d: "Glaskarten, minimale Wetter-SVGs, Gebetszeiten, Kalender und Verknüpfungen.",
        g2_t: "Kontrastreiches Helles Design", g2_d: "Beste Lesbarkeit für helle Hintergründe und den Tagesbetrieb.",
        g3_t: "Hybrid-Leiste & Split View", g3_d: "Zwei Seiten gleichzeitig nutzen mit dauerhafter 52px-NilTab-Leiste oben.",
        g4_t: "Detailliertes Wetter-Modal", g4_d: "24-Stunden- und 7-Tage-Vorhersage mit klaren Vektor-Symbolen und GPS.",
        g5_t: "2-Spalten-Einstellungen", g5_d: "Designs, Akzente, Hintergründe, Tabs, Widgets und Kalender in einem Fenster.",
        g6_t: "Vollbild-Whiteboard", g6_d: "Sofort skizzieren, Text ergänzen, rückgängig machen und als PNG speichern.",
        inst_kicker: "INSTALLATION", inst_h2_a: "In einer Minute", inst_h2_b: "bereit.",
        inst_sub: "Kein Build-Schritt, kein Konto. Paket laden oder sofort die Web-Demo ausprobieren.",
        req1_t: "Manifest V3 (~220 KB)", req1_d: "Reines HTML, CSS & JavaScript ohne externe Abhängigkeiten",
        req2_t: "Sofortiger Offline-Start", req2_d: "Öffnet sich bei jedem neuen Tab ohne Netzwerk-Wartezeit",
        req3_t: "Voller Erweiterungsumfang", req3_d: "Angemeldeter Modus (Shadow DOM), Iframe-Einbettung & direkter Secret-iCal-Sync",
        inst_tab_web: "Web-Demo",
        cr_s1: "Laden & entpacken: NilTab-v3.0.0-chrome-edge.zip in einen festen Ordner entpacken.",
        cr_s2: "Entwicklermodus aktivieren: chrome://extensions oder edge://extensions öffnen.",
        cr_s3: "Entpackte Erweiterung laden: Ordner auswählen und neuen Tab öffnen — fertig.",
        dl_chromium: "ZIP herunterladen (v3.0.0)",
        ff_s1: "Firefox-Paket laden: NilTab-v3.0.0-firefox.zip in einen Ordner entpacken.",
        ff_s2: "Debugging öffnen: about:debugging#/runtime/this-firefox aufrufen.",
        ff_s3: "Temporäres Add-on laden: manifest.json im entpackten Ordner wählen.",
        dl_firefox: "Firefox-ZIP laden",
        wb_s1: "Ohne Installation: Widgets, Designs, Whiteboard und Fokus-Modus direkt im Browser testen.",
        wb_s2: "Nur lokal: Einstellungen und .ics-Dateien verlassen niemals Ihren Browser.",
        cmp_feat: "Funktion", cmp_web: "Web-Demo", cmp_ext: "Browser-Erweiterung", cmp_ics: ".ics-Upload",
        cmp_r1: "Uhr, Wetter, Diyanet & Aladhan, Designs, Whiteboard & Fokus",
        cmp_r2: "Sofortiger Offline-Start bei jedem neuen Tab",
        cmp_r3: "Angemeldeter Modus (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Automatischer Google-Kalender-Secret-iCal-Sync",
        how_kicker: "ARCHITEKTUR", how_h2_a: "Drei kleine", how_h2_b: "Bausteine.",
        how_sub: "Kein Bundler, kein Framework, kein verstecktes Backend. Vollständig Open Source.",
        p1_d: "Dashboard, Design-Engine, Open-Meteo-Wetter, Diyanet/Aladhan-Zeiten, RFC-5545-Parser und Whiteboard. Gespeichert in localStorage & IndexedDB.",
        p2_d: "Manifest-V3-Service-Worker für sitzungsbezogene declarativeNetRequest-Regeln — nur für aktive NilTab-Tabs.",
        p3_d: "Blendet im Angemeldeten Modus die 52px-Leiste und das Dock per reinem DOM-API (ohne innerHTML) im isolierten Shadow DOM ein.",
        faq_kicker: "FAQ", faq_h2_a: "Gut zu", faq_h2_b: "wissen.",
        q1: "Was unterscheidet die Web-Demo von der Browser-Erweiterung?",
        a1: "Die Web-Demo testet alle Haupt-Widgets ohne Installation. Die Erweiterung ergänzt Offline-Start, den Angemeldeten Modus für Claude/Notion/Gmail und direkten Secret-iCal-Sync.",
        q2: "Ist meine geheime Google-Kalender-iCal-Adresse sicher?",
        a2: "Ja. Ihr Kalender bleibt privat; die URL wird nur lokal gespeichert und direkt von Google geladen — ohne Drittanbieter-Proxy.",
        q3: "Woher stammen die Gebetszeiten?",
        a3: "Für die Türkei werden offizielle Diyanet-Zeiten genutzt, international stehen Aladhan-Methoden bereit; bei Ausfall greift Aladhan automatisch.",
        q4: "Kann ich Claude, Notion oder Gmail als neuen Tab nutzen?",
        a4: "Ja. Aktivieren Sie beim Hinzufügen eines Tabs den Angemeldeten Modus — die Seite nutzt Ihre echte Sitzung mit Shadow-DOM-Leiste.",
        q5: "Wie aktualisiere ich auf neue Versionen?",
        a5: "Laden Sie das aktuelle ZIP von GitHub Releases, entpacken Sie es über denselben Ordner und klicken Sie unter chrome://extensions auf Aktualisieren.",
        end_h2_a: "Verwandeln Sie Ihren Tab", end_h2_b: "noch heute.",
        end_p: "Testen Sie sofort die Live-Web-Demo oder installieren Sie NilTab v3.0.0 im Browser.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Versionen"
    },
    ru: {
        page_title: "NilTab v3.0 — Каждая новая вкладка в ритме вашего дня.",
        nav_labs: "Живой тест", nav_features: "Функции", nav_screenshots: "Скриншоты", nav_install: "Установка", nav_faq: "Вопросы", nav_demo: "Демо",
        pt_imsak: "Фаджр", pt_gunes: "Восход", pt_ogle: "Зухр", pt_ikindi: "Аср", pt_aksam: "Магриб", pt_yatsi: "Иша",
        hero_h1_a: "Каждая новая вкладка —", hero_h1_b: "в ритме вашего дня.",
        hero_sub: "Нажмите на время дня выше, чтобы изменить свет сайта — или протестируйте темы, акценты и виджеты прямо в живом мини-NilTab.",
        cta_demo: "Открыть веб-демо", cta_download: "Скачать расширение (v3.0.0)",
        meta_local: "100% локально, без слежки", meta_browsers: "Chrome, Brave, Edge и Firefox", meta_langs: "5 языков: TR, EN, DE, RU, MK",
        pg_live: "Живая панель", pg_hybrid: "Гибрид и Split", pg_weather: "Погода", pg_settings: "Настройки", pg_whiteboard: "Доска",
        t_dark: "Тёмная", t_sheer: "Прозрач.", t_light: "Светлая",
        mn_weather: "Погода", mn_prayers: "Время намаза", mn_search: "Поиск в Google…", mn_shortcuts: "Ярлыки",
        mn_calendar: "Календарь", mn_cal_ev1: "Обзор дизайна",
        mn_next_fmt: "До {name}: {h}ч {m}м {s}с",
        sc_step1: "Восход · Светлая", sc_step2: "Аср · Прозрач.", sc_step3: "Закат · Тёмная", sc_step4: "Ночь · OLED",
        studio_title: "Студия тем NilTab · Попробовать", studio_open_demo: "Открыть демо с этой темой",
        studio_auto_on: "Автопоток", studio_auto_off: "Вкл. автопоток",
        studio_lbl_theme: "Тема", studio_lbl_accent: "Акцент", studio_lbl_radius: "Углы",
        r_sharp: "Острые", r_balanced: "Баланс", r_round: "Овальные",
        acc_blue: "Синий", acc_emerald: "Изумруд", acc_amber: "Янтарь", acc_coral: "Коралл", acc_violet: "Фиолетовый", acc_mono: "Моно",
        labs_kicker: "МИКРО-ПЕСОЧНИЦА", labs_h2_a: "Не просто читайте,", labs_h2_b: "попробуйте вживую.",
        labs_sub: "Каждая карточка работает прямо здесь — перетаскивайте, рисуйте, наводите.",
        lab1_t: "Разделённый экран", lab1_flip: "Повернуть", lab1_d: "Потяните разделитель — работайте с двумя сайтами рядом или друг над другом в одной вкладке.",
        lab2_t: "Мгновенная доска", lab2_clear: "Очистить", lab2_d: "Нарисуйте мышкой ниже — в один клик новая вкладка превращается в полноэкранный холст.",
        lab3_t: "Док Arc / Zen", lab3_d: "Наведите на левый край — ваши сайты и верхняя панель 52px всегда под рукой.",
        lab3_hint: "Режим входа (Shadow DOM) сохраняет сессии Claude, Notion и Gmail.",
        ba_kicker: "ДО / ПОСЛЕ", ba_h2_a: "Вместо пустой вкладки —", ba_h2_b: "спокойный старт.",
        ba_sub: "Потяните ползунок влево и вправо, чтобы увидеть разницу.",
        ba_blank_title: "Новая вкладка", ba_blank_ph: "Введите запрос в Google или URL…", ba_left: "Обычная вкладка",
        feat_kicker: "ВСЕ ФУНКЦИИ", feat_h2_a: "Лёгкий, локальный и", feat_h2_b: "продуманный.",
        feat_sub: "Никаких тяжёлых фреймворков — каждая деталь ускоряет ваш день.",
        f1_t: "Вертикальный док Arc / Zen", f1_d: "Слева или справа, автоскрытие, Alt+1–Alt+9, главная вкладка по звезде и контекстное меню.",
        f2_t: "Режим входа (Shadow DOM)", f2_d: "Открывает Claude, Notion и Gmail с вашей реальной сессией, добавляя 52px панель в изолированном Shadow DOM.",
        f3_t: "Split View вкладки", f3_d: "Два сайта в одной вкладке горизонтально или вертикально с ползунком, переворотом и обменом.",
        f4_t: "Намаз Diyanet и Aladhan", f4_d: "Официальное расписание Diyanet и международные методы Aladhan с автоматическим резервом.",
        f5_t: "Прямой Secret iCal-синк", f5_d: "Приватный Google Календарь без публикации. Полный RFC 5545 (RRULE, EXDATE, TZID) и фильтр по дням.",
        f6_t: "Подробная погода", f6_d: "Прогноз Open-Meteo на 24 часа и 7 дней без API-ключей, GPS, поиск городов и векторные иконки.",
        f7_t: "4 темы, 6 акцентов, свои фоны", f7_d: "Тёмная, Прозрачная, Светлая и OLED; 6 акцентов, 3 скругления, фото/видео в IndexedDB, размытие и яркость.",
        f8_t: "Доска и режим фокуса", f8_d: "Рисуйте на весь экран с текстом, ластиком, отменой и экспортом PNG — или включайте чёрный режим фокуса.",
        f9_t: "5 языков и 100% приватность", f9_d: "Турецкий, английский, немецкий, русский и македонский. Без рекламы, аналитики и аккаунтов.",
        gal_kicker: "СКРИНШОТЫ", gal_h2_a: "Чёткость в", gal_h2_b: "каждой детали.",
        gal_sub: "Нажмите на любой скриншот для увеличения или откройте живое демо.",
        g1_t: "Тёмная тема (по умолчанию)", g1_d: "Стеклянные карточки, минималистичные SVG-иконки погоды, намаз, календарь и ярлыки.",
        g2_t: "Контрастная светлая тема", g2_d: "Идеальная читаемость для светлых обоев и дневной работы.",
        g3_t: "Гибридная панель и Split View", g3_d: "Два сайта рядом с постоянной 52px панелью NilTab сверху.",
        g4_t: "Подробный прогноз погоды", g4_d: "Прогноз на 24 часа и 7 дней, GPS и поиск городов.",
        g5_t: "Двухколоночные настройки", g5_d: "Темы, акценты, фоны, вкладки, виджеты и календарь в одном окне.",
        g6_t: "Полноэкранная доска", g6_d: "Мгновенные заметки, текст, отмена действий и экспорт в PNG.",
        inst_kicker: "УСТАНОВКА", inst_h2_a: "Готово за", inst_h2_b: "минуту.",
        inst_sub: "Без сборки и регистрации. Скачайте архив или попробуйте веб-демо прямо сейчас.",
        req1_t: "Manifest V3 (~220 КБ)", req1_d: "Чистый HTML, CSS и JavaScript без внешних зависимостей",
        req2_t: "Мгновенный офлайн-запуск", req2_d: "Открывается за ноль миллисекунд в каждой новой вкладке",
        req3_t: "Полные возможности расширения", req3_d: "Режим входа (Shadow DOM), встраивание сайтов и прямой Secret iCal-синк",
        inst_tab_web: "Веб-демо",
        cr_s1: "Скачайте и распакуйте: извлеките NilTab-v3.0.0-chrome-edge.zip в постоянную папку.",
        cr_s2: "Включите режим разработчика: откройте chrome://extensions или edge://extensions.",
        cr_s3: "Загрузить распакованное: выберите папку и откройте новую вкладку — готово.",
        dl_chromium: "Скачать ZIP (v3.0.0)",
        ff_s1: "Скачайте пакет Firefox: распакуйте NilTab-v3.0.0-firefox.zip в папку.",
        ff_s2: "Откройте отладку: перейдите на about:debugging#/runtime/this-firefox.",
        ff_s3: "Загрузить временное дополнение: выберите manifest.json в папке.",
        dl_firefox: "Скачать ZIP для Firefox",
        wb_s1: "Без установки: основные виджеты, темы, доска и фокус работают прямо в браузере.",
        wb_s2: "Только локально: настройки и .ics файлы никогда не покидают ваш браузер.",
        cmp_feat: "Возможность", cmp_web: "Веб-демо", cmp_ext: "Расширение браузера", cmp_ics: "Загрузка .ics",
        cmp_r1: "Часы, погода, Diyanet и Aladhan, темы, доска и фокус",
        cmp_r2: "Мгновенный офлайн-запуск в каждой новой вкладке",
        cmp_r3: "Режим входа (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Автосинхронизация Google Календаря по Secret iCal",
        how_kicker: "АРХИТЕКТУРА", how_h2_a: "Три небольших", how_h2_b: "модуля.",
        how_sub: "Без сборщиков, фреймворков и скрытого сервера. Полностью открытый код.",
        p1_d: "Панель новой вкладки, движок тем, погода Open-Meteo, намаз Diyanet/Aladhan, парсер RFC 5545 и доска в localStorage и IndexedDB.",
        p2_d: "Сервис-воркер Manifest V3 управляет правилами declarativeNetRequest только для активных вкладок NilTab.",
        p3_d: "В режиме входа добавляет панель 52px и док через чистые DOM API (без innerHTML, Trusted Types) в изолированном Shadow DOM.",
        faq_kicker: "ВОПРОСЫ", faq_h2_a: "Полезно", faq_h2_b: "знать.",
        q1: "В чём разница между веб-демо и расширением браузера?",
        a1: "Веб-демо позволяет без установки проверить часы, погоду, намаз, календарь, темы, доску и фокус. Расширение добавляет офлайн-запуск, Режим входа и прямой Secret iCal-синк.",
        q2: "Безопасна ли секретная ссылка Google Календаря?",
        a2: "Да. Календарь остаётся приватным; ссылка хранится только локально и загружается напрямую из Google без прокси.",
        q3: "Откуда берётся время намаза?",
        a3: "Для Турции — официальный Diyanet, для других стран — Aladhan. При сбое Diyanet автоматически включается Aladhan.",
        q4: "Можно ли сделать Claude, Notion или Gmail новой вкладкой?",
        a4: "Да. Включите Режим входа при добавлении вкладки — сайт откроется с вашей сессией, а панель 52px и док останутся в Shadow DOM.",
        q5: "Как обновиться до новой версии?",
        a5: "Скачайте свежий ZIP с GitHub Releases, распакуйте поверх папки и нажмите «Обновить» в chrome://extensions.",
        end_h2_a: "Обновите новую вкладку", end_h2_b: "уже сегодня.",
        end_p: "Попробуйте живое веб-демо без установки или добавьте NilTab v3.0.0 в свой браузер.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Релизы"
    },
    mk: {
        page_title: "NilTab v3.0 — Секој нов таб во ритамот на вашиот ден.",
        nav_labs: "Жив тест", nav_features: "Можности", nav_screenshots: "Слики", nav_install: "Инсталација", nav_faq: "Прашања", nav_demo: "Демо",
        pt_imsak: "Зора", pt_gunes: "Изгреј.", pt_ogle: "Пладне", pt_ikindi: "Икиндија", pt_aksam: "Акшам", pt_yatsi: "Јација",
        hero_h1_a: "Секој нов таб,", hero_h1_b: "во ритамот на денот.",
        hero_sub: "Кликнете на кое било време горе за да ја смените светлината на страницата — или испробајте теми и бои директно во живиот мини-NilTab.",
        cta_demo: "Отвори веб демо", cta_download: "Преземи додаток (v3.0.0)",
        meta_local: "100% локално, без следење", meta_browsers: "Chrome, Brave, Edge и Firefox", meta_langs: "5 јазици: TR, EN, DE, RU, MK",
        pg_live: "Жива табла", pg_hybrid: "Хибрид и Split", pg_weather: "Време", pg_settings: "Поставки", pg_whiteboard: "Табла",
        t_dark: "Темна", t_sheer: "Проѕирна", t_light: "Светла",
        mn_weather: "Време", mn_prayers: "Намаски времиња", mn_search: "Пребарај на Google…", mn_shortcuts: "Кратенки",
        mn_calendar: "Календар", mn_cal_ev1: "Преглед на дизајн",
        mn_next_fmt: "До {name}: {h}ч {m}м {s}с",
        sc_step1: "Изгреј. · Светла", sc_step2: "Икиндија · Проѕирна", sc_step3: "Акшам · Темна", sc_step4: "Јација · OLED",
        studio_title: "Студио за теми NilTab · Пробај во живо", studio_open_demo: "Отвори демо со оваа тема",
        studio_auto_on: "Авто-тек", studio_auto_off: "Вклучи авто-тек",
        studio_lbl_theme: "Тема", studio_lbl_accent: "Акцент", studio_lbl_radius: "Агли",
        r_sharp: "Остри", r_balanced: "Умерени", r_round: "Заоблени",
        acc_blue: "Сина", acc_emerald: "Смарагд", acc_amber: "Килибар", acc_coral: "Корал", acc_violet: "Виолетова", acc_mono: "Моно",
        labs_kicker: "МИКРО-ИСКУСТВО", labs_h2_a: "Наместо да читате,", labs_h2_b: "пробајте веднаш.",
        labs_sub: "Секоја картичка работи во живо — влечете, цртајте, преминете со глувче.",
        lab1_t: "Поделен екран", lab1_flip: "Сврти", lab1_d: "Влечете ја рачката во средина — користете две веб-страници хоризонтално или вертикално во еден таб.",
        lab2_t: "Моментална табла", lab2_clear: "Исчисти", lab2_d: "Цртајте во полето подолу — со еден клик новиот таб станува целосна табла за цртање.",
        lab3_t: "Arc / Zen страничен док", lab3_d: "При преминување на левиот раб се отвора докот, а 52px хибридната лента е секогаш горе.",
        lab3_hint: "Режимот со најава (Shadow DOM) ги задржува Claude, Notion и Gmail најавени.",
        ba_kicker: "ПРЕД / ПОТОА", ba_h2_a: "Наместо празен таб,", ba_h2_b: "мирен почеток.",
        ba_sub: "Повлечете го лизгачот лево и десно за да ја видите разликата.",
        ba_blank_title: "Нов таб", ba_blank_ph: "Пребарај на Google или внеси URL…", ba_left: "Стандарден таб",
        feat_kicker: "СИТЕ МОЖНОСТИ", feat_h2_a: "Лесен, локален и", feat_h2_b: "комплетен.",
        feat_sub: "Без тешки рамки — секој дел е направен да го забрза вашиот ден.",
        f1_t: "Arc / Zen вертикален док", f1_d: "Лев или десен раб, авто-криење, Alt+1–Alt+9, главен таб со ѕвезда и мени со десен клик.",
        f2_t: "Режим со најава (Shadow DOM)", f2_d: "Ги отвора Claude, Notion и Gmail со вашата реална сесија, додавајќи 52px лента во изолиран Shadow DOM.",
        f3_t: "Split View табови", f3_d: "Две веб-страници во еден таб хоризонтално или вертикално со лизгач, вртење и замена.",
        f4_t: "Diyanet и Aladhan времиња", f4_d: "Официјален Diyanet распоред плус меѓународни Aladhan методи со автоматска резерва.",
        f5_t: "Директен Secret iCal синк", f5_d: "Приватен Google календар без јавно објавување. Целосна RFC 5545 поддршка (RRULE, EXDATE, TZID).",
        f6_t: "Детална прогноза", f6_d: "Open-Meteo прогноза за 24 часа и 7 дена без API клуч, GPS локација, градови и SVG икони.",
        f7_t: "4 теми, 6 акценти, ваши позадини", f7_d: "Темна, Проѕирна, Светла и OLED; 6 бои, 3 агли, IndexedDB слики/видеа, заматување и осветленост.",
        f8_t: "Табла и Фокус режим", f8_d: "Цртајте на цел екран со бои, текст, гума, враќање и PNG извоз — или вклучете црн Фокус режим.",
        f9_t: "5 јазици и 100% приватност", f9_d: "Турски, англиски, германски, руски и македонски. Без реклами, следење и сметки.",
        gal_kicker: "СЛИКИ ОД ЕКРАН", gal_h2_a: "Јасност во", gal_h2_b: "секој детал.",
        gal_sub: "Кликнете на која било слика за зголемување или отворете го веб демото.",
        g1_t: "Темна тема (стандардна)", g1_d: "Стаклени картички, векторски временски икони, намаски времиња, календар и кратенки.",
        g2_t: "Висококонтрастна светла тема", g2_d: "Јасна читливост прилагодена за светли позадини и дневна работа.",
        g3_t: "Хибридна лента и Split View", g3_d: "Работете на две страници истовремено со горната NilTab 52px лента.",
        g4_t: "Детална временска прогноза", g4_d: "24-часовна и 7-дневна прогноза со чисти SVG икони и GPS.",
        g5_t: "Поставки во 2 колони", g5_d: "Теми, акценти, позадини, табови, виџети и календар на едно место.",
        g6_t: "Табла на цел екран", g6_d: "Цртајте идеи веднаш, додавајте текст, враќајте потези и зачувајте како PNG.",
        inst_kicker: "ИНСТАЛАЦИЈА", inst_h2_a: "Подготвено за", inst_h2_b: "една минута.",
        inst_sub: "Без градење и без сметка. Преземете го пакетот или пробајте го веб демото веднаш.",
        req1_t: "Manifest V3 (~220 KB)", req1_d: "Чист HTML, CSS и JavaScript без надворешни зависности",
        req2_t: "Моментално офлајн отворање", req2_d: "Се вчитува за нула милисекунди во секој нов таб",
        req3_t: "Целосни можности на додатокот", req3_d: "Режим со најава (Shadow DOM), вградување страници и директен Secret iCal синк",
        inst_tab_web: "Веб демо",
        cr_s1: "Преземете и отпакувајте: извлечете го NilTab-v3.0.0-chrome-edge.zip во трајна папка.",
        cr_s2: "Вклучете Developer mode: отворете chrome://extensions или edge://extensions.",
        cr_s3: "Load unpacked: изберете ја папката и отворете нов таб — готово.",
        dl_chromium: "Преземи ZIP (v3.0.0)",
        ff_s1: "Преземете го Firefox пакетот: отпакувајте го NilTab-v3.0.0-firefox.zip во папка.",
        ff_s2: "Отворете debugging: одете на about:debugging#/runtime/this-firefox.",
        ff_s3: "Load Temporary Add-on: изберете го manifest.json во папката.",
        dl_firefox: "Преземи Firefox ZIP",
        wb_s1: "Без инсталација: главните виџети, теми, табла и фокус режим работат директно во прелистувачот.",
        wb_s2: "Само локално: поставките и .ics датотеките никогаш не го напуштаат вашиот прелистувач.",
        cmp_feat: "Можност", cmp_web: "Веб демо", cmp_ext: "Додаток за прелистувач", cmp_ics: ".ics прикачување",
        cmp_r1: "Часовник, време, Diyanet и Aladhan, теми, табла и фокус",
        cmp_r2: "Моментално офлајн отворање во секој нов таб",
        cmp_r3: "Режим со најава (Claude, Notion, Gmail + Shadow DOM)",
        cmp_r4: "Автоматска Google Calendar Secret iCal синхронизација",
        how_kicker: "АРХИТЕКТУРА", how_h2_a: "Три мали", how_h2_b: "дела.",
        how_sub: "Без алатки за градење, без рамки и без скриен сервер. Целосно отворен код.",
        p1_d: "Табла за нов таб, систем за теми, Open-Meteo време, Diyanet/Aladhan времиња, RFC 5545 парсер и табла во localStorage и IndexedDB.",
        p2_d: "Manifest V3 сервисен работник кој управува со declarativeNetRequest правила само за активните NilTab табови.",
        p3_d: "Во Режим со најава ги додава 52px лентата и докот преку чисти DOM API (без innerHTML) во изолиран Shadow DOM.",
        faq_kicker: "ПРАШАЊА", faq_h2_a: "Добро е да", faq_h2_b: "се знае.",
        q1: "Која е разликата помеѓу веб демото и додатокот за прелистувач?",
        a1: "Веб демото овозможува без инсталација да ги пробате часовникот, времето, намаските времиња, календарот, темите, таблата и фокус режимот. Додатокот додава офлајн отворање, Режим со најава и директен Secret iCal синк.",
        q2: "Дали мојот таен Google Calendar iCal линк е безбеден?",
        a2: "Да. Вашиот календар останува приватен; линкот се чува само локално и се презема директно од Google без посреднички сервер.",
        q3: "Од каде доаѓаат намаските времиња?",
        a3: "За Турција се користат официјалните Diyanet времиња, а достапни се и Aladhan методи. Ако Diyanet е недостапен, NilTab автоматски се префрла на Aladhan.",
        q4: "Можам ли да ги поставам Claude, Notion или Gmail како нов таб?",
        a4: "Да. Вклучете Режим со најава при додавање таб — страницата се отвора со вашата сесија, додека 52px лентата и докот остануваат во Shadow DOM.",
        q5: "Како да ажурирам на понова верзија?",
        a5: "Преземете го најновиот ZIP од GitHub Releases, отпакувајте врз истата папка и кликнете Reload во chrome://extensions.",
        end_h2_a: "Надградете го новиот таб", end_h2_b: "уште денес.",
        end_p: "Пробајте го живото веб демо веднаш без инсталација или додадете го NilTab v3.0.0 во вашиот прелистувач.",
        end_release: "GitHub Release (v3.0.0)", foot_releases: "Верзии"
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const SUPPORTED = ['tr', 'en', 'de', 'ru', 'mk'];
    const LOCALE_MAP = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', mk: 'mk-MK' };
    const DOW_MAP = {
        tr: ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'],
        en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
        de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
        ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
        mk: ['Пн', 'Вт', 'Ср', 'Чт', 'Пе', 'Са', 'Не']
    };
    const LIGHT_PHASES = new Set(['gunes', 'ogle', 'ikindi']);
    const SAMPLE_PRAYERS = [
        { key: 'imsak', h: 6, m: 45 },
        { key: 'gunes', h: 8, m: 14 },
        { key: 'ogle', h: 13, m: 11 },
        { key: 'ikindi', h: 15, m: 38 },
        { key: 'aksam', h: 17, m: 58 },
        { key: 'yatsi', h: 19, m: 21 }
    ];
    // Distinct NilTab theme preset for each of the 6 Living Time-of-Day phases
    const PHASE_PRESETS = {
        imsak:  { theme: 'sheer', accent: 'coral',   radius: 'round',    bg: 'night' },
        gunes:  { theme: 'light', accent: 'amber',   radius: 'balanced', bg: 'valley' },
        ogle:   { theme: 'light', accent: 'blue',    radius: 'sharp',    bg: 'valley' },
        ikindi: { theme: 'sheer', accent: 'emerald', radius: 'round',    bg: 'valley' },
        aksam:  { theme: 'glass', accent: 'blue',    radius: 'balanced', bg: 'valley' },
        yatsi:  { theme: 'oled',  accent: 'violet',  radius: 'sharp',    bg: 'night' }
    };
    // 4-step synchronized scroll showcase sequence (exact subset of PHASE_PRESETS)
    const SHOWCASE_STEPS = ['gunes', 'ikindi', 'aksam', 'yatsi'].map((phase) => ({ phase, ...PHASE_PRESETS[phase] }));
    const THEME_LABEL_KEYS = { glass: 't_dark', sheer: 't_sheer', light: 't_light', oled: null };
    const RADIUS_LABEL_KEYS = { sharp: 'r_sharp', balanced: 'r_balanced', round: 'r_round' };
    const ACCENT_LABEL_KEYS = {
        blue: 'acc_blue', emerald: 'acc_emerald', amber: 'acc_amber',
        coral: 'acc_coral', violet: 'acc_violet', mono: 'acc_mono'
    };

    const mqMobile = window.matchMedia('(max-width: 900px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isSimpleMode = () => mqMobile.matches || mqReduced.matches;

    let currentLang = 'tr';
    const state = {
        phase: 'gunes',
        theme: 'light',
        accent: 'amber',
        radius: 'balanced',
        bg: 'valley',
        step: 0,
        autoFlow: true
    };

    // 1. Detect initial language (?lang= -> localStorage -> navigator -> tr)
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const savedLang = localStorage.getItem('niltab_landing_lang');
    const navLang = (navigator.language || '').slice(0, 2).toLowerCase();
    if (urlLang && SUPPORTED.includes(urlLang.toLowerCase())) currentLang = urlLang.toLowerCase();
    else if (savedLang && SUPPORTED.includes(savedLang)) currentLang = savedLang;
    else if (SUPPORTED.includes(navLang)) currentLang = navLang;

    // 2. Elements & State Sync (Phase + Mini-NilTab + Theme Studio HUD)
    const phaseBtns = document.querySelectorAll('.phase-btn');
    const icoMoon = document.getElementById('theme-ico-moon');
    const icoSun = document.getElementById('theme-ico-sun');
    const miniNt = document.getElementById('mini-nt');
    const showcaseTrack = document.getElementById('showcase');
    const showcaseWin = document.getElementById('showcase-win');
    const progressFill = document.getElementById('sc-progress-fill');
    const stepBtns = document.querySelectorAll('.sc-step-btn');
    const statusBadge = document.getElementById('pg-live-status');
    const autoBtn = document.getElementById('studio-auto-btn');
    const autoLbl = document.getElementById('studio-auto-lbl');
    const openDemoBtn = document.getElementById('studio-open-demo');
    const hudThemeBtns = document.querySelectorAll('.hud-theme-btn');
    const hudAccentBtns = document.querySelectorAll('.hud-accent-btn');
    const hudRadiusBtns = document.querySelectorAll('.hud-radius-btn');

    function detectPhaseByHour(h) {
        if (h >= 4 && h < 7) return 'imsak';
        if (h >= 7 && h < 11) return 'gunes';
        if (h >= 11 && h < 15) return 'ogle';
        if (h >= 15 && h < 18) return 'ikindi';
        if (h >= 18 && h < 20) return 'aksam';
        return 'yatsi';
    }

    function findMatchingStep() {
        return SHOWCASE_STEPS.findIndex((s) =>
            s.phase === state.phase && s.theme === state.theme &&
            s.accent === state.accent && s.radius === state.radius
        );
    }

    function applyPhase(phase, persist = false) {
        if (!['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'].includes(phase)) phase = 'yatsi';
        state.phase = phase;
        document.documentElement.setAttribute('data-phase', phase);
        if (persist) localStorage.setItem('niltab_landing_phase', phase);
        phaseBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-phase') === phase));
        document.querySelectorAll('#mn-pgrid .mn-pt').forEach((pt) => {
            pt.classList.toggle('active', pt.getAttribute('data-p') === phase);
        });
        const isLight = LIGHT_PHASES.has(phase);
        if (icoMoon) icoMoon.style.display = isLight ? 'block' : 'none';
        if (icoSun) icoSun.style.display = isLight ? 'none' : 'block';
    }

    function syncStudioUI() {
        if (miniNt) {
            miniNt.setAttribute('data-nt-theme', state.theme);
            miniNt.setAttribute('data-nt-accent', state.accent);
            miniNt.setAttribute('data-nt-radius', state.radius);
            miniNt.setAttribute('data-nt-bg', state.bg || 'valley');
        }
        hudThemeBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-nt-t') === state.theme));
        hudAccentBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-nt-a') === state.accent));
        hudRadiusBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-nt-r') === state.radius));

        const matchedStep = state.autoFlow ? state.step : findMatchingStep();
        stepBtns.forEach((b) => b.classList.toggle('active', Number(b.getAttribute('data-step')) === matchedStep));

        if (openDemoBtn) {
            openDemoBtn.href = `app.html?theme=${encodeURIComponent(state.theme)}&accent=${encodeURIComponent(state.accent)}&radius=${encodeURIComponent(state.radius)}`;
        }

        const dict = LANDING_I18N[currentLang] || LANDING_I18N.tr;
        if (statusBadge) {
            const pName = dict[`pt_${state.phase}`] || state.phase;
            const tKey = THEME_LABEL_KEYS[state.theme];
            const tName = tKey ? (dict[tKey] || state.theme) : 'OLED';
            const aName = dict[ACCENT_LABEL_KEYS[state.accent]] || state.accent;
            const rName = dict[RADIUS_LABEL_KEYS[state.radius]] || state.radius;
            statusBadge.textContent = `${pName} · ${tName} · ${aName} · ${rName}`;
        }
        if (autoBtn) {
            autoBtn.classList.toggle('active', state.autoFlow);
            autoBtn.setAttribute('aria-pressed', String(state.autoFlow));
        }
        if (autoLbl) {
            autoLbl.textContent = state.autoFlow ? dict.studio_auto_on : dict.studio_auto_off;
        }
    }

    function applyPhasePreset(phase, persistPhase = false) {
        const key = PHASE_PRESETS[phase] ? phase : 'yatsi';
        const cfg = PHASE_PRESETS[key];
        state.theme = cfg.theme;
        state.accent = cfg.accent;
        state.radius = cfg.radius;
        state.bg = cfg.bg || 'valley';
        const stepIdx = SHOWCASE_STEPS.findIndex((s) => s.phase === key);
        if (stepIdx >= 0) state.step = stepIdx;
        applyPhase(key, persistPhase);
        syncStudioUI();
    }

    function applyShowcaseStep(idx, persistPhase = false) {
        const clamped = Math.max(0, Math.min(SHOWCASE_STEPS.length - 1, idx));
        const cfg = SHOWCASE_STEPS[clamped];
        state.step = clamped;
        state.theme = cfg.theme;
        state.accent = cfg.accent;
        state.radius = cfg.radius;
        state.bg = cfg.bg || 'valley';
        applyPhase(cfg.phase, persistPhase);
        syncStudioUI();
    }

    function pauseAutoFlow() {
        if (!state.autoFlow) return;
        state.autoFlow = false;
        syncStudioUI();
    }

    // Initial showcase state: Desktop auto-flow begins cleanly at Step 0 (Güneş + Açık / Kehribar / Dengeli);
    // Mobile / reduced-motion starts in simple mode using local hour (or saved manual preference).
    if (isSimpleMode()) {
        state.autoFlow = false;
        const savedPhase = localStorage.getItem('niltab_landing_phase');
        const p = savedPhase || detectPhaseByHour(new Date().getHours());
        applyPhasePreset(p, false);
    } else {
        applyShowcaseStep(0, false);
    }

    // Manual phase clicks (top rhythm strip & quick navbar toggle) apply that phase's full preset & pause scroll auto-flow
    phaseBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const p = btn.getAttribute('data-phase');
            state.autoFlow = false;
            document.querySelector('.pg-view-btn[data-view="live"]')?.click();
            applyPhasePreset(p, true);
            const matched = SHOWCASE_STEPS.findIndex((s) => s.phase === p);
            if (progressFill && matched >= 0) {
                progressFill.style.width = `${Math.round(((matched + 1) / SHOWCASE_STEPS.length) * 100)}%`;
            }
        });
    });

    const themeQuickBtn = document.getElementById('theme-quick-toggle');
    if (themeQuickBtn) {
        themeQuickBtn.addEventListener('click', () => {
            state.autoFlow = false;
            const cur = document.documentElement.getAttribute('data-phase') || 'yatsi';
            const next = LIGHT_PHASES.has(cur) ? 'yatsi' : 'ogle';
            document.querySelector('.pg-view-btn[data-view="live"]')?.click();
            applyPhasePreset(next, true);
        });
    }

    // Step pills click (jump straight to preset and pause auto-flow)
    stepBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-step'));
            state.autoFlow = false;
            document.querySelector('.pg-view-btn[data-view="live"]')?.click();
            applyShowcaseStep(idx, true);
            if (progressFill) progressFill.style.width = `${Math.round(((idx + 1) / SHOWCASE_STEPS.length) * 100)}%`;
        });
    });

    // Auto-flow toggle button
    if (autoBtn) {
        autoBtn.addEventListener('click', () => {
            if (isSimpleMode()) return;
            state.autoFlow = !state.autoFlow;
            if (state.autoFlow) {
                updateScrollShowcase(true);
            }
            syncStudioUI();
        });
    }

    // 3. Language Dropdown & i18n
    const langBtn = document.getElementById('lang-btn');
    const langCurrent = document.getElementById('lang-current');
    const langMenu = document.getElementById('lang-menu');

    function renderMiniCalendar() {
        const monthEl = document.getElementById('mn-cal-month');
        const dowEl = document.getElementById('mn-cal-dow');
        const gridEl = document.getElementById('mn-cal-grid');
        if (!monthEl || !dowEl || !gridEl) return;

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const today = now.getDate();

        try {
            const label = new Intl.DateTimeFormat(LOCALE_MAP[currentLang] || 'tr-TR', {
                month: 'long', year: 'numeric'
            }).format(now);
            monthEl.textContent = label.charAt(0).toUpperCase() + label.slice(1);
        } catch {
            monthEl.textContent = `${month + 1}/${year}`;
        }

        const dows = DOW_MAP[currentLang] || DOW_MAP.tr;
        dowEl.textContent = '';
        dows.forEach((d) => {
            const s = document.createElement('span');
            s.textContent = d;
            dowEl.appendChild(s);
        });

        const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();
        const totalCells = firstDow + daysInMonth > 35 ? 42 : 35;
        const eventDay2 = today + 3 <= daysInMonth ? today + 3 : Math.max(1, today - 3);

        gridEl.textContent = '';
        for (let i = 0; i < totalCells; i++) {
            const cell = document.createElement('span');
            cell.className = 'mn-cal-day';
            if (i < firstDow) {
                cell.textContent = String(prevMonthDays - firstDow + i + 1);
                cell.classList.add('is-out');
            } else if (i >= firstDow + daysInMonth) {
                cell.textContent = String(i - (firstDow + daysInMonth) + 1);
                cell.classList.add('is-out');
            } else {
                const dayNum = i - firstDow + 1;
                cell.textContent = String(dayNum);
                if (dayNum === today) {
                    cell.classList.add('is-today', 'has-ev');
                } else if (dayNum === eventDay2) {
                    cell.classList.add('has-ev');
                }
            }
            gridEl.appendChild(cell);
        }
    }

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
        document.querySelectorAll('[data-i18n-title]').forEach((el) => {
            const key = el.getAttribute('data-i18n-title');
            if (dict[key] !== undefined) {
                el.setAttribute('title', dict[key]);
                el.setAttribute('aria-label', dict[key]);
            }
        });
        document.querySelectorAll('.lang-opt').forEach((opt) => {
            opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
        });
        tickMiniClock();
        renderMiniCalendar();
        syncStudioUI();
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

    // 4. Sticky nav border + Scroll-Driven Sticky Theme Showcase (3D entrance + 4 synchronized stages)
    const siteNav = document.getElementById('site-nav');
    let scrollTicking = false;

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function updateScrollShowcase(forceStep = false) {
        if (siteNav) siteNav.classList.toggle('scrolled', window.scrollY > 8);
        if (!showcaseTrack || !showcaseWin) return;

        if (isSimpleMode()) {
            showcaseWin.style.setProperty('--enter-scale', '1');
            showcaseWin.style.setProperty('--enter-rot', '0deg');
            showcaseWin.style.setProperty('--enter-y', '0px');
            return;
        }

        const stickyTop = 68;
        const rect = showcaseTrack.getBoundingClientRect();
        const vh = window.innerHeight || 900;

        // Subtle 3D scale + tilt entrance as showcase rises to the sticky pin point
        if (rect.top > stickyTop) {
            const raw = Math.max(0, Math.min(1, 1 - (rect.top - stickyTop) / (vh * 0.52)));
            const e = easeOutCubic(raw);
            showcaseWin.style.setProperty('--enter-scale', (0.93 + 0.07 * e).toFixed(4));
            showcaseWin.style.setProperty('--enter-rot', `${((1 - e) * 8.5).toFixed(2)}deg`);
            showcaseWin.style.setProperty('--enter-y', `${((1 - e) * 18).toFixed(1)}px`);
        } else {
            showcaseWin.style.setProperty('--enter-scale', '1');
            showcaseWin.style.setProperty('--enter-rot', '0deg');
            showcaseWin.style.setProperty('--enter-y', '0px');
        }

        // Map vertical scroll across the ~240vh sticky track into 4 synchronized stages
        const scrollable = Math.max(1, showcaseTrack.offsetHeight - vh * 0.86);
        const scrolled = Math.max(0, stickyTop - rect.top);
        const progress = Math.max(0, Math.min(1, scrolled / scrollable));

        if (progressFill && state.autoFlow) {
            progressFill.style.width = `${(progress * 100).toFixed(1)}%`;
        }

        if (state.autoFlow) {
            let nextStep = 0;
            if (progress >= 0.78) nextStep = 3;
            else if (progress >= 0.52) nextStep = 2;
            else if (progress >= 0.24) nextStep = 1;
            else nextStep = 0;

            if (forceStep || nextStep !== state.step || state.phase !== SHOWCASE_STEPS[nextStep].phase) {
                applyShowcaseStep(nextStep, false);
            }
        }
    }

    const onScroll = () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
            scrollTicking = false;
            updateScrollShowcase(false);
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    const onModeChange = () => {
        if (isSimpleMode()) {
            state.autoFlow = false;
        }
        updateScrollShowcase(false);
        syncStudioUI();
    };
    mqMobile.addEventListener('change', onModeChange);
    mqReduced.addEventListener('change', onModeChange);
    updateScrollShowcase(false);

    // 5. Live Mini-NilTab Clock, Localized Date & Prayer Countdown
    const hmEl = document.getElementById('mn-hm');
    const secEl = document.getElementById('mn-sec');
    const dateEl = document.getElementById('mn-date');
    const cdEl = document.getElementById('mn-countdown');

    function tickMiniClock() {
        const now = new Date();
        if (hmEl) hmEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (secEl) secEl.textContent = `:${String(now.getSeconds()).padStart(2, '0')}`;
        if (dateEl) {
            try {
                dateEl.textContent = new Intl.DateTimeFormat(LOCALE_MAP[currentLang] || 'tr-TR', {
                    day: 'numeric', month: 'long', year: 'numeric', weekday: 'long'
                }).format(now);
            } catch {
                dateEl.textContent = now.toDateString();
            }
        }
        if (cdEl) {
            const dict = LANDING_I18N[currentLang] || LANDING_I18N.tr;
            const nowMs = now.getTime();
            let target = null;
            for (const p of SAMPLE_PRAYERS) {
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), p.h, p.m, 0, 0);
                if (d.getTime() > nowMs) { target = { key: p.key, ms: d.getTime() }; break; }
            }
            if (!target) {
                const p0 = SAMPLE_PRAYERS[0];
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, p0.h, p0.m, 0, 0);
                target = { key: p0.key, ms: d.getTime() };
            }
            const diff = Math.max(0, Math.floor((target.ms - nowMs) / 1000));
            const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
            const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
            const ss = String(diff % 60).padStart(2, '0');
            const pName = dict[`pt_${target.key}`] || target.key;
            cdEl.textContent = (dict.mn_next_fmt || '{name} {h}:{m}:{s}')
                .replace('{name}', pName).replace('{h}', hh).replace('{m}', mm).replace('{s}', ss);
        }
    }
    setInterval(tickMiniClock, 1000);

    // 6. Playground view tabs + theme & accent controls
    const shotImg = document.getElementById('pg-shot-img');
    const liveCtrl = document.getElementById('pg-live-controls');
    const shotMap = {
        hybrid: 'screenshots/hybrid-dock.png',
        weather: 'screenshots/weather-modal.png',
        settings: 'screenshots/settings-v2.png',
        whiteboard: 'screenshots/whiteboard.png'
    };

    document.querySelectorAll('.pg-view-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.pg-view-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            const v = btn.getAttribute('data-view');
            if (v === 'live') {
                if (miniNt) miniNt.classList.remove('hidden');
                if (shotImg) shotImg.classList.add('hidden');
                if (liveCtrl) liveCtrl.style.opacity = '1';
            } else {
                if (miniNt) miniNt.classList.add('hidden');
                if (shotImg) {
                    shotImg.src = shotMap[v];
                    shotImg.alt = btn.textContent;
                    shotImg.classList.remove('hidden');
                }
                if (liveCtrl) liveCtrl.style.opacity = '0.72';
            }
        });
    });

    hudThemeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            pauseAutoFlow();
            state.theme = btn.getAttribute('data-nt-t') || 'glass';
            // Ensure Live Board view is active when user customizes theme
            document.querySelector('.pg-view-btn[data-view="live"]')?.click();
            syncStudioUI();
        });
    });

    hudAccentBtns.forEach((dot) => {
        dot.addEventListener('click', () => {
            pauseAutoFlow();
            state.accent = dot.getAttribute('data-nt-a') || 'blue';
            document.querySelector('.pg-view-btn[data-view="live"]')?.click();
            syncStudioUI();
        });
    });

    hudRadiusBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            pauseAutoFlow();
            state.radius = btn.getAttribute('data-nt-r') || 'balanced';
            document.querySelector('.pg-view-btn[data-view="live"]')?.click();
            syncStudioUI();
        });
    });

    // 7. Lab 1: Draggable Split View + Flip button
    const splitBox = document.getElementById('mini-split');
    const msA = document.getElementById('ms-a');
    const msHandle = document.getElementById('ms-handle');
    const msFlip = document.getElementById('ms-flip-btn');
    let draggingSplit = false;
    if (msHandle && splitBox && msA) {
        msHandle.addEventListener('pointerdown', (e) => { draggingSplit = true; msHandle.setPointerCapture(e.pointerId); });
        window.addEventListener('pointerup', () => { draggingSplit = false; });
        window.addEventListener('pointermove', (e) => {
            if (!draggingSplit) return;
            const r = splitBox.getBoundingClientRect();
            const isVert = splitBox.classList.contains('is-vertical');
            const pct = isVert
                ? Math.max(24, Math.min(76, ((e.clientY - r.top) / r.height) * 100))
                : Math.max(22, Math.min(78, ((e.clientX - r.left) / r.width) * 100));
            msA.style.flexBasis = `${pct}%`;
        });
    }
    if (msFlip && splitBox) {
        msFlip.addEventListener('click', () => {
            splitBox.classList.toggle('is-vertical');
            if (msA) msA.style.flexBasis = '50%';
        });
    }

    // 8. Lab 2: Live Mini Whiteboard Canvas
    const board = document.getElementById('mini-board');
    if (board) {
        const ctx = board.getContext('2d');
        let color = '#60a5fa';
        let drawing = false;
        const initBoard = () => {
            const r = board.getBoundingClientRect();
            board.width = Math.max(260, Math.round(r.width));
            board.height = Math.max(180, Math.round(r.height));
            ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(38, 106);
            ctx.bezierCurveTo(96, 46, 175, 138, 255, 74);
            ctx.stroke();
        };
        initBoard();
        const getPos = (e) => { const r = board.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        board.addEventListener('pointerdown', (e) => { drawing = true; const [x, y] = getPos(e); ctx.beginPath(); ctx.moveTo(x, y); });
        board.addEventListener('pointermove', (e) => {
            if (!drawing) return;
            const [x, y] = getPos(e);
            ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.lineTo(x, y); ctx.stroke();
        });
        window.addEventListener('pointerup', () => { drawing = false; });
        document.querySelectorAll('.mb-c').forEach((b) => {
            b.addEventListener('click', () => {
                document.querySelectorAll('.mb-c').forEach((x) => x.classList.remove('active'));
                b.classList.add('active');
                color = b.getAttribute('data-c');
            });
        });
        document.getElementById('mb-clear')?.addEventListener('click', () => ctx.clearRect(0, 0, board.width, board.height));
    }

    // 9. Lab 3: Interactive Hover Dock rows
    const ldKbd = document.getElementById('ld-kbd-lbl');
    const ldName = document.getElementById('ld-active-name');
    document.querySelectorAll('.ld-row').forEach((row) => {
        row.addEventListener('click', () => {
            document.querySelectorAll('.ld-row').forEach((r) => r.classList.remove('active'));
            row.classList.add('active');
            if (ldKbd) ldKbd.textContent = row.getAttribute('data-kbd') || 'Alt+1';
            const lbl = row.querySelector('span:last-child');
            if (ldName && lbl) ldName.textContent = lbl.textContent;
        });
    });

    // 10. Before / After Interactive Slider (responsive inner width sync)
    const ba = document.getElementById('ba-shell');
    const baBefore = document.getElementById('ba-before');
    const baKnob = document.getElementById('ba-knob');
    const baBlank = document.getElementById('ba-blank-chrome');
    if (ba && baBefore && baKnob) {
        let draggingBa = false;
        const syncBaWidth = () => { if (baBlank) baBlank.style.width = `${ba.offsetWidth}px`; };
        syncBaWidth();
        window.addEventListener('resize', syncBaWidth);
        const updateBa = (clientX) => {
            const r = ba.getBoundingClientRect();
            const pct = Math.max(6, Math.min(94, ((clientX - r.left) / r.width) * 100));
            baBefore.style.width = `${pct}%`;
            baKnob.style.left = `${pct}%`;
        };
        ba.addEventListener('pointerdown', (e) => { draggingBa = true; updateBa(e.clientX); });
        window.addEventListener('pointermove', (e) => { if (draggingBa) updateBa(e.clientX); });
        window.addEventListener('pointerup', () => { draggingBa = false; });
    }

    // 11. Lightbox modal (playground screenshots + gallery cards)
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCap = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');

    function openLightbox(src, caption) {
        if (!lightbox || !lightboxImg || !src) return;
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
    if (shotImg) {
        shotImg.addEventListener('click', () => openLightbox(shotImg.src, shotImg.alt));
    }
    document.querySelectorAll('.gallery-card').forEach((card) => {
        card.addEventListener('click', () => {
            const img = card.querySelector('img');
            const title = card.querySelector('h3');
            if (img) openLightbox(img.src, title ? title.textContent : '');
        });
    });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightbox) lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && !lightbox.classList.contains('hidden')) closeLightbox();
    });

    // 12. Install tabs + FAQ Accordion
    const segBtns = document.querySelectorAll('.seg-btn');
    const installPanes = document.querySelectorAll('.install-pane');
    segBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-install');
            segBtns.forEach((b) => b.classList.toggle('active', b === btn));
            installPanes.forEach((p) => p.classList.toggle('active', p.id === `install-${target}`));
        });
    });

    document.querySelectorAll('.faq-q').forEach((btn) => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            if (!item) return;
            const wasOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
            if (!wasOpen) item.classList.add('open');
        });
    });

    // Apply initial language & start live clock
    applyLang(currentLang);
});
