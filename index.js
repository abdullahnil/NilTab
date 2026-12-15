/* NilTab Premium Frontend Logic */

let appSettings = {};
let calendarEvents = [];
let localPort = window.location.port;
let lastWeatherData = null;
let clockIntervalId = null;
let listenersReady = false;
let paintListenersReady = false;
let lastDayKey = null;
let prayerRetryTimer = null;
let weatherIntervalId = null;
let lastWeatherFetchTime = 0;
const WEATHER_UPDATE_INTERVAL = 5 * 60 * 1000; // 5 dakika (5 minutes)
const IS_EXTENSION = typeof chrome !== 'undefined' && Boolean(chrome.runtime && chrome.runtime.id);
const HOME_TAB_ID = 'home';
let activeTabId = HOME_TAB_ID;
let initialTabApplied = false;
let editingCustomTabId = null;
let frameRulesReadyPromise = null;
let webNoticeShown = false;

// --- Security helpers ---
// Escape untrusted text before interpolating it into HTML (text nodes or quoted attributes).
function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Returns the URL only if it uses http(s); otherwise null. Blocks javascript:, data:, etc.
// Current UI strings (falls back to Turkish)
function T() {
    return i18n[(appSettings && appSettings.language) || 'tr'] || i18n.tr;
}

// Voice assistant is being redesigned; keep the code but hide and disable it for now.
const VOICE_ASSISTANT_ENABLED = false;

function safeHttpUrl(value) {
    try {
        const u = new URL(String(value ?? '').trim());
        return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : null;
    } catch (e) {
        return null;
    }
}

// --- Minimal SVG Icon System (v3: pure SVG DOM APIs, zero innerHTML / zero UI emojis) ---
const SVG_NS = 'http://www.w3.org/2000/svg';
const UI_ICON_SPECS = {
    'w-sun': { stroke: '#f59e0b', shapes: [['circle', { cx: 12, cy: 12, r: 4 }], ['path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41' }]] },
    'w-partly': { stroke: 'currentColor', shapes: [['path', { d: 'M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.95 11.65a4 4 0 0 0-6.82-2.6', stroke: '#f59e0b' }], ['path', { d: 'M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z' }]] },
    'w-cloud': { stroke: 'currentColor', shapes: [['path', { d: 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z' }]] },
    'w-fog': { stroke: 'currentColor', shapes: [['path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242' }], ['path', { d: 'M16 17H7M17 21H9' }]] },
    'w-rain': { stroke: '#60a5fa', shapes: [['path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242', stroke: 'currentColor' }], ['path', { d: 'M16 14v6M8 14v6M12 16v6' }]] },
    'w-snow': { stroke: '#93c5fd', shapes: [['path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242', stroke: 'currentColor' }], ['path', { d: 'M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01', 'stroke-width': '2.6' }]] },
    'w-storm': { stroke: '#fbbf24', shapes: [['path', { d: 'M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973', stroke: 'currentColor' }], ['path', { d: 'm13 12-3 5h4l-3 5' }]] },
    'globe': { shapes: [['circle', { cx: 12, cy: 12, r: 10 }], ['line', { x1: 2, y1: 12, x2: 22, y2: 12 }], ['path', { d: 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' }]] },
    'shield': { shapes: [['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }]] },
    'compass': { shapes: [['circle', { cx: 12, cy: 12, r: 10 }], ['polygon', { points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' }]] },
    'arrow-left': { shapes: [['line', { x1: 19, y1: 12, x2: 5, y2: 12 }], ['polyline', { points: '12 19 5 12 12 5' }]] },
    'arrow-right': { shapes: [['line', { x1: 5, y1: 12, x2: 19, y2: 12 }], ['polyline', { points: '12 5 19 12 12 19' }]] },
    'type': { shapes: [['polyline', { points: '4 7 4 4 20 4 20 7' }], ['line', { x1: 9, y1: 20, x2: 15, y2: 20 }], ['line', { x1: 12, y1: 4, x2: 12, y2: 20 }]] },
    'eraser': { shapes: [['path', { d: 'm7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21' }], ['path', { d: 'M22 21H7' }], ['path', { d: 'm5 11 9 9' }]] },
    'undo': { shapes: [['path', { d: 'M9 14 4 9l5-5' }], ['path', { d: 'M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11' }]] },
    'trash': { shapes: [['polyline', { points: '3 6 5 6 21 6' }], ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }]] },
    'save': { shapes: [['path', { d: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z' }], ['polyline', { points: '17 21 17 13 7 13 7 21' }], ['polyline', { points: '7 3 7 8 15 8' }]] },
    'star': { shapes: [['polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }]] },
    'star-fill': { fill: 'currentColor', shapes: [['polygon', { points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' }]] },
    'panel-top': { shapes: [['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 }], ['line', { x1: 3, y1: 9, x2: 21, y2: 9 }]] },
    'square': { shapes: [['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 }]] },
    'window': { shapes: [['rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }], ['line', { x1: 3, y1: 10, x2: 21, y2: 10 }]] },
    'lock': { shapes: [['rect', { x: 3, y: 11, width: 18, height: 11, rx: 2 }], ['path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' }]] },
    'split': { shapes: [['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 }], ['line', { x1: 12, y1: 3, x2: 12, y2: 21 }]] },
    'swap': { shapes: [['polyline', { points: '16 3 21 8 16 13' }], ['line', { x1: 21, y1: 8, x2: 3, y2: 8 }], ['polyline', { points: '8 21 3 16 8 11' }], ['line', { x1: 3, y1: 16, x2: 21, y2: 16 }]] },
    'refresh': { shapes: [['polyline', { points: '23 4 23 10 17 10' }], ['path', { d: 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10' }]] },
    'external': { shapes: [['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }], ['polyline', { points: '15 3 21 3 21 9' }], ['line', { x1: 10, y1: 14, x2: 21, y2: 3 }]] },
    'edit': { shapes: [['path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }], ['path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' }]] },
    'copy': { shapes: [['rect', { x: 9, y: 9, width: 13, height: 13, rx: 2, ry: 2 }], ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }]] }
};

function createSvgIconEl(name, size = 15) {
    const def = UI_ICON_SPECS[name] || UI_ICON_SPECS.globe;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', def.fill || 'none');
    svg.setAttribute('stroke', def.stroke || 'currentColor');
    svg.setAttribute('stroke-width', '1.85');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    for (const [tag, attrs] of def.shapes) {
        const el = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) {
            el.setAttribute(k, String(v));
        }
        svg.appendChild(el);
    }
    return svg;
}

function setSelectOptions(selectEl, items) {
    if (!selectEl) return;
    const nodes = items.map(({ value, label }) => {
        const opt = document.createElement('option');
        opt.value = value != null ? String(value) : '';
        opt.textContent = label != null ? String(label) : '';
        return opt;
    });
    selectEl.replaceChildren(...nodes);
}

// --- i18n Translation Dictionary ---
const i18n = {
    tr: {
        weather: "HAVA DURUMU",
        prayer: "NAMAZ VAKİTLERİ",
        shortcuts: "KISAYOLLAR",
        quote: "Günün Ayeti / Hadisi",
        calendar: "Takvim & Etkinlikler",
        upcoming: "Yaklaşanlar",
        focus_btn: "Odak Modu",
        board_btn: "Tahta Modu",
        voice_btn: "AI Asistan",
        settings_btn: "Ayarlar",
        exit_btn: "Çıkış",
        focus_exit_info: "Çıkmak için çift tıklayın",
        listening: "Dinleniyor...",
        speak_info: "Konuşmak için mikrofona dokunun.",
        whats_next: "Sonraki vakit...",
        no_prayer: "Vakitler alınamadı.",
        remaining: "kaldı",
        until: "vaktine",
        countdown_template: "{name} vaktine {time} kaldı",
        clear_confirm: "Çizimi temizlemek istediğinize emin misiniz?",
        drawing_saved: "Çizim kaydedildi",
        drawing_downloaded: "Çizim indirildi!",
        local_app_warning: "Yerel uygulamaları çalıştırmak yalnızca masaüstü sürümünde desteklenir.",
        field_required: "İsim ve Yol/URL alanları boş bırakılamaz.",
        cal_field_required: "Başlık ve Başlangıç zamanı alanları zorunludur.",
        ics_imported: "etkinlik içe aktarıldı!",
        no_ics_events: "Geçerli bir takvim etkinliği bulunamadı.",
        no_events: "Yakın zamanda etkinlik bulunmuyor.",
        hours: "sa",
        minutes: "dk",
        seconds: "sn",
        settings_title: "Ayarlar",
        tab_general: "Genel",
        tab_widgets: "Bileşenler",
        tab_shortcuts: "Kısayollar",
        tab_calendar: "Takvim",
        tab_ai: "Yapay Zeka",
        lbl_language: "Dil / Language",
        lbl_mode: "Ekran Koruyucu Çıkış Modu",
        lbl_mode_scr: "Klasik (Fare oynayınca veya tıklayınca kapanır)",
        lbl_mode_int: "Etkileşimli (Çıkış için Esc tuşuna basın)",
        lbl_focus_clock: "Odak modunda saat gösterilsin mi?",
        lbl_bg_type: "Arkaplan Türü",
        lbl_bg_type_video: "Video",
        lbl_bg_type_image: "Görsel",
        lbl_bg_type_grad: "Dinamik Renk Geçişi (Varsayılan)",
        lbl_bg_path: "Arkaplan Dosyası Seç",
        lbl_bg_select: "Dosya Seç",
        lbl_bg_blur: "Arkaplan Bulanıklığı",
        lbl_bg_brightness: "Arkaplan Parlaklığı",
        lbl_bg_presets: "Hazır Arkaplanlar",
        tab_weather_heading: "Hava Durumu Ayarları",
        lbl_weather_show: "Hava durumu widget'ını göster",
        lbl_weather_city: "Şehir İsmi",
        lbl_weather_search: "Ara ve Kaydet",
        tab_prayer_heading: "Namaz Vakitleri Ayarları",
        lbl_prayer_show: "Namaz vakti widget'ını göster",
        lbl_prayer_source: "Veri Kaynağı",
        lbl_prayer_src_diyanet: "Resmi Diyanet API (Türkiye için önerilir)",
        lbl_prayer_src_aladhan: "Aladhan API (Yurtdışı için önerilir)",
        lbl_diyanet_loc: "Diyanet Konum Seçimi",
        lbl_country: "Ülke",
        lbl_state: "İl / Bölge",
        lbl_city: "İlçe / Şehir",
        lbl_aladhan_method: "Aladhan Metod Seçimi",
        lbl_prayer_method: "Hesaplama Metodu",
        lbl_aladhan_warning: "Uyarı: Bu yöntem matematiksel hesaplama kullanır, resmi Diyanet takvimiyle ufak sapmalar (1-2 dakika) gösterebilir.",
        lbl_tbl_icon: "İkon",
        lbl_tbl_name: "İsim",
        lbl_tbl_path: "Yol / URL",
        lbl_tbl_action: "İşlem",
        lbl_add_shortcut_btn: "+ Yeni Kısayol Ekle",
        lbl_shortcut_diag_title: "Kısayol Ekle",
        lbl_shortcut_open_new_tab: "Yeni sekmede aç",
        lbl_shortcut_copy_url: "Bağlantıyı kopyala",
        lbl_shortcut_edit: "Kısayolu düzenle",
        lbl_shortcut_move_left: "Sola taşı",
        lbl_shortcut_move_right: "Sağa taşı",
        lbl_shortcut_delete: "Kısayolu kaldır",
        lbl_shortcut_diag_name: "Kısayol İsmi",
        lbl_shortcut_diag_path: "Uygulama Yolu veya Web Linki",
        lbl_shortcut_diag_icon: "Emoji İkonu",
        lbl_event_diag_title: "Etkinlik Ekle",
        lbl_event_diag_summary: "Etkinlik Başlığı",
        lbl_event_diag_start: "Başlangıç Zamanı",
        lbl_event_diag_end: "Bitiş Zamanı",
        lbl_cal_sync: "Takvim İçe Aktarma (.ics)",
        lbl_cal_help: "Takvim uygulamanızdan dışa aktardığınız .ics dosyasını yükleyin. Dosya yalnızca bu tarayıcıda saklanır.",
        lbl_cal_upload: "ICS Dosyası Yükle",
        lbl_cal_gcal_title: "Google Takvim Gizli iCal Adresi Nasıl Alınır?",
        lbl_cal_gcal_step1: "1. Google Takvim'de sol listeden takviminizin yanındaki ⋮ → \"Ayarlar ve paylaşım\"a girin.",
        lbl_cal_gcal_step2: "2. Aşağıda \"Takvimi entegre et\" bölümünden \"iCal biçiminde gizli adres\" linkini kopyalayın.",
        lbl_cal_gcal_step3: "3. Linki yukarıya yapıştırıp \"Ekle\"ye basın (takviminiz gizli kalır, otomatik eşitlenir).",
        lbl_ical_live_title: "Google Takvim / iCal Canlı Eşitleme",
        lbl_ical_live_desc: "Takviminizi herkese açık yapmadan \"iCal biçiminde gizli adres\" linkini ekleyin. Link yalnızca tarayıcınızda saklanır ve doğrudan Google'dan çekilir.",
        lbl_ical_ext_only: "Not: Canlı iCal eşitleme yalnızca Chrome Eklentisi modunda çalışır.",
        lbl_ical_sync_now: "↻ Eşitle",
        ph_ical_name: "Takvim adı (ör. Okul)",
        ph_ical_url: "https://calendar.google.com/calendar/ical/.../basic.ics",
        lbl_ical_empty: "Henüz bağlı takvim yok.",
        lbl_ical_syncing: "Eşitleniyor...",
        lbl_ical_events_count: "etkinlik",
        lbl_ical_invalid_url: "Geçerli bir http:// veya https:// iCal adresi girin.",
        lbl_cal_clear_uploaded: "Yüklenenleri Temizle",
        lbl_cal_cleared: "Yüklenen takvim etkinlikleri temizlendi.",
        lbl_ai_key_title: "Gemini API Anahtarı (API Key)",
        lbl_ai_key_placeholder: "AI cevapları için Gemini API Key girin",
        lbl_ai_key_desc: "API anahtarı girildiğinde asistanınız genel sorulara Gemini üzerinden cevap verebilir. Anahtar girilmezse yalnızca yerel komutları çalıştırır.",
        btn_save: "Ayarları Kaydet",
        btn_cancel: "İptal",
        lbl_add_btn: "Ekle",
        lbl_tb_back: "Geri",
        lbl_tb_brush: "Boyut",
        lbl_tb_text: "Metin",
        lbl_tb_eraser: "Silgi",
        lbl_tb_undo: "Geri Al",
        lbl_tb_clear: "Temizle",
        lbl_tb_save: "Kaydet",
        lbl_weather_forecast: "Detaylı Hava Durumu",
        lbl_hourly: "Saatlik Tahmin (Bugün)",
        lbl_daily: "Günlük Tahmin (7 Gün)",
        lbl_change_loc: "Konumu Değiştir",
        lbl_gps_auto: "Konumumu Bul",
        lbl_today: "Bugün",
        search_google: "Google ile ara...",
        search_startpage: "StartPage ile ara...",
        search_duckduckgo: "DuckDuckGo ile ara...",
        imsak: "İmsak",
        gunes: "Güneş",
        ogle: "Öğle",
        ikindi: "İkindi",
        aksam: "Akşam",
        yatsi: "Yatsı",
        fullscreen_btn: "Tam Ekran",
        desktop_promo: "nilTab Eklentisini Kurun",
        quote_verse: "Günün Ayeti",
        quote_hadith: "Günün Hadisi",
        media_no_playback: "Müzik Oynatılmıyor",
        media_waiting: "Medya bekleniyor",
        media_title: "Müzik Oynatıcı",
        media_artist: "Medya kontrolleri aktif",
        gps_searching: "GPS aranıyor...",
        gps_not_supported: "GPS desteklenmiyor.",
        gps_resolving: "Adres çözülüyor...",
        gps_located: "Bulundu",
        gps_denied: "Konum izni reddedildi",
        gps_coord_saved: "Koordinat ile kaydedildi.",
        city_search_searching: "Aranıyor...",
        city_search_not_found: "Şehir bulunamadı.",
        city_search_saved: "Konum güncellendi.",
        file_save_error: "Dosya kaydedilirken hata oluştu.",
        lbl_about_privacy_title: "Hakkında & Gizlilik",
        lbl_about_privacy_text: "NilTab tamamen yerel odaklı çalışır. Konumunuz ve takvim verileriniz cihazınızda işlenir ve hiçbir üçüncü taraf sunucuyla paylaşılmaz. AI Sesli Asistan tarayıcınızın yerel ses tanıma sistemini kullanır.",
        prev_month: "Önceki Ay",
        next_month: "Sonraki Ay",
        select_engine: "Arama motoru seçin",
        search_btn: "Ara",
        loading: "Yükleniyor...",
        weather_error: "Hata: Alınamadı",
        select_country_first: "Önce ülke seçin",
        select_state_first: "Önce il seçin",
        error_occurred: "Hata oluştu",
        no_states: "Eyalet/il yok",
        no_cities: "İlçe/şehir yok",
        prayer_calc_suffix: "Hesaplama",
        prayer_diyanet_title: "Resmî Diyanet verisi",
        new_shortcut_name: "Yeni Kısayol",
        text_placeholder: "Metin yazın ve Enter'a basın...",
        tb_exit: "Çık",
        tb_exit_title: "Panodan çık",
        custom_color: "Özel renk",
        tab_bg: "Arkaplan",
        mode_help: "Etkileşimli modda çizim yapabilir, widget'ları kullanabilirsiniz.",
        ph_bg_path: "Dosya yolu veya web adresi",
        ph_city: "Örn: İstanbul",
        ph_shortcut_name: "Örn: YouTube",
        ph_shortcut_path: "Örn: https://youtube.com",
        ph_icon: "Örn: https://... (isteğe bağlı)",
        ph_event: "Örn: Toplantı",
        tab_home_title: "NilTab",
        tab_custom_tabs: "Sekmeler",
        lbl_tabs_settings_title: "Sekme Düzeni & Varsayılan Yeni Sekme",
        lbl_tabs_settings_desc: "Üst sekme çubuğuna istediğiniz web sitelerini ekleyin ve yeni sekme açıldığında hangisinin varsayılan olarak açılacağını seçin.",
        lbl_default_tab: "Varsayılan Yeni Sekme Ekranı",
        lbl_tbl_url: "URL",
        lbl_add_tab_btn: "+ Yeni Sekme Ekle",
        lbl_add_tab_title: "Yeni Sekme Ekle",
        lbl_edit_tab_title: "Sekmeyi Düzenle",
        lbl_tab_name: "Sekme İsmi",
        lbl_tab_url: "Web Sitesi URL",
        ph_tab_name: "Örn: Morning Brief",
        ph_tab_url: "https://claude.ai/artifact/...",
        lbl_tab_set_default: "Ana yeni sekme olarak ayarla",
        lbl_tab_is_default: "Varsayılan yeni sekme",
        lbl_tab_make_default: "Ana yeni sekme yap",
        lbl_tab_edit: "Sekmeyi düzenle",
        lbl_tab_delete: "Sekmeyi kaldır",
        lbl_tab_reload: "Sayfayı Yenile",
        lbl_tab_open_external: "Tarayıcıda Aç",
        lbl_tab_invalid_url: "Lütfen geçerli bir http:// veya https:// adresi girin.",
        lbl_tab_web_hint: "Not: Bazı siteler yalnızca NilTab Chrome Eklentisi üzerinden gömülebilir.",
        lbl_no_custom_tabs: "Henüz özel sekme eklenmedi.",
        lbl_dock_side: "Dock Konumu",
        lbl_dock_left: "Sol Kenar",
        lbl_dock_right: "Sağ Kenar",
        lbl_dock_autohide: "Dock'u otomatik gizle (fare kenara gelince aç)",
        lbl_tab_show_hybrid: "NilTab üst barını göster (Saat, Namaz, Hava)",
        lbl_hybrid_hide: "NilTab Barını Gizle",
        lbl_hybrid_show: "NilTab Barını Göster",
        ph_hybrid_search: "Hızlı ara...",
        lbl_tab_native_mode: "Oturumlu Mod (Doğrudan sekmede aç — girişli siteler için)",
        lbl_tab_switch_native: "Oturumlu Moda Geç (Doğrudan Aç)",
        lbl_tab_switch_iframe: "Gömülü Moda Geç (Iframe)",
        lbl_tab_url2: "2. Site URL (İkiye Böl — isteğe bağlı)",
        ph_tab_url2: "Örn: https://youtube.com (boş bırakılabilir)",
        lbl_split_dir: "Bölme Yönü",
        lbl_split_horizontal: "Yan Yana (Sol / Sağ)",
        lbl_split_vertical: "Alt Alta (Üst / Alt)",
        lbl_split_flip: "Bölme Yönünü Değiştir",
        lbl_split_swap: "Siteleri Yer Değiştir",
        lbl_split_reset_hint: "Sürükle: boyutlandır · Çift tıkla: %50/%50",
        web_ext_title: "NilTab, Chrome Eklentisi ile Çok Daha İyi Çalışır",
        web_ext_desc: "Şu anda NilTab'ı web üzerinden görüntülüyorsunuz. Tam deneyim için Chrome / Brave eklentisi olarak kurmanız önerilir:",
        web_ext_feat_1: "Yeni sekme açıldığında anında ve tamamen yerel olarak yüklenir.",
        web_ext_feat_2: "Arc/Zen dikey dock ve NilTab üst şeridiyle başka web sitelerini ana yeni sekmen yapabilirsin.",
        web_ext_feat_3: "Oturumlu Mod sayesinde Claude, Notion gibi giriş gerektiren siteler sorunsuz çalışır.",
        web_ext_install_btn: "Chrome Eklentisini Kur",
        web_ext_continue_btn: "Web'de Devam Et",
        lbl_appearance_heading: "Tema & Görünüm",
        lbl_theme_style: "Tema Stili",
        theme_glass: "Koyu",
        theme_sheer: "Koyu Şeffaf",
        theme_light: "Açık",
        theme_editorial: "Editorial",
        theme_oled: "OLED",
        lbl_accent_color: "Vurgu Rengi",
        lbl_corner_style: "Köşe Stili",
        radius_balanced: "Dengeli (Önerilen)",
        radius_sharp: "Keskin",
        radius_round: "Oval"
    },
    en: {
        weather: "WEATHER",
        prayer: "PRAYER TIMES",
        shortcuts: "SHORTCUTS",
        quote: "Verse / Hadith of the Day",
        calendar: "Calendar & Events",
        upcoming: "Upcoming",
        focus_btn: "Focus Mode",
        board_btn: "Whiteboard",
        voice_btn: "AI Assistant",
        settings_btn: "Settings",
        exit_btn: "Exit",
        focus_exit_info: "Double click to exit",
        listening: "Listening...",
        speak_info: "Tap microphone to speak.",
        whats_next: "Next prayer...",
        no_prayer: "Prayer times unavailable.",
        remaining: "remaining",
        until: "until",
        countdown_template: "{time} remaining until {name}",
        clear_confirm: "Are you sure you want to clear the drawing?",
        drawing_saved: "Drawing saved",
        drawing_downloaded: "Drawing downloaded!",
        local_app_warning: "Launching local applications is only supported in the desktop version.",
        field_required: "Name and Path/URL fields cannot be empty.",
        cal_field_required: "Summary and Start time fields are required.",
        ics_imported: "events imported!",
        no_ics_events: "No valid calendar events found.",
        no_events: "No upcoming events.",
        hours: "h",
        minutes: "m",
        seconds: "s",
        settings_title: "Settings",
        tab_general: "General",
        tab_widgets: "Widgets",
        tab_shortcuts: "Shortcuts",
        tab_calendar: "Calendar",
        tab_ai: "AI",
        lbl_language: "Language / Dil",
        lbl_mode: "Screensaver Exit Mode",
        lbl_mode_scr: "Traditional (Closes on mouse move or click)",
        lbl_mode_int: "Interactive (Press Esc to exit)",
        lbl_focus_clock: "Show clock in focus mode?",
        lbl_bg_type: "Background Type",
        lbl_bg_type_video: "Video",
        lbl_bg_type_image: "Image",
        lbl_bg_type_grad: "Dynamic Gradient (Default)",
        lbl_bg_path: "Select Background File",
        lbl_bg_select: "Select File",
        lbl_bg_blur: "Background Blur",
        lbl_bg_brightness: "Background Brightness",
        lbl_bg_presets: "Preset Backgrounds",
        tab_weather_heading: "Weather Settings",
        lbl_weather_show: "Show weather widget",
        lbl_weather_city: "City Name",
        lbl_weather_search: "Search & Save",
        tab_prayer_heading: "Prayer Times Settings",
        lbl_prayer_show: "Show prayer times widget",
        lbl_prayer_source: "Data Source",
        lbl_prayer_src_diyanet: "Official Diyanet API (Recommended for Turkey)",
        lbl_prayer_src_aladhan: "Aladhan API (Recommended worldwide)",
        lbl_diyanet_loc: "Diyanet Location Selection",
        lbl_country: "Country",
        lbl_state: "State / Region",
        lbl_city: "City / District",
        lbl_aladhan_method: "Aladhan Method Selection",
        lbl_prayer_method: "Calculation Method",
        lbl_aladhan_warning: "Note: This method uses mathematical calculations; minor deviations (1-2 minutes) from official local calendars may occur.",
        lbl_tbl_icon: "Icon",
        lbl_tbl_name: "Name",
        lbl_tbl_path: "Path / URL",
        lbl_tbl_action: "Action",
        lbl_add_shortcut_btn: "+ Add New Shortcut",
        lbl_shortcut_diag_title: "Add Shortcut",
        lbl_shortcut_open_new_tab: "Open in new tab",
        lbl_shortcut_copy_url: "Copy link",
        lbl_shortcut_edit: "Edit shortcut",
        lbl_shortcut_move_left: "Move left",
        lbl_shortcut_move_right: "Move right",
        lbl_shortcut_delete: "Remove shortcut",
        lbl_shortcut_diag_name: "Shortcut Name",
        lbl_shortcut_diag_path: "Application Path or Web Link",
        lbl_shortcut_diag_icon: "Emoji Icon",
        lbl_event_diag_title: "Add Event",
        lbl_event_diag_summary: "Event Title",
        lbl_event_diag_start: "Start Time",
        lbl_event_diag_end: "End Time",
        lbl_cal_sync: "Calendar Import (.ics)",
        lbl_cal_help: "Upload an .ics file exported from your calendar app. The file is stored only in this browser.",
        lbl_cal_upload: "Upload ICS File",
        lbl_cal_gcal_title: "How to Get Your Google Calendar Secret iCal URL",
        lbl_cal_gcal_step1: "1. In Google Calendar, click ⋮ next to your calendar on the left → 'Settings and sharing'.",
        lbl_cal_gcal_step2: "2. Scroll to 'Integrate calendar' and copy the 'Secret address in iCal format' link.",
        lbl_cal_gcal_step3: "3. Paste it above and click Add (your calendar stays private and syncs automatically).",
        lbl_ical_live_title: "Google Calendar / iCal Live Sync",
        lbl_ical_live_desc: "Add your 'Secret address in iCal format' without making your calendar public. The URL stays in your browser and fetches directly from Google.",
        lbl_ical_ext_only: "Note: Live iCal sync is available in the Chrome Extension.",
        lbl_ical_sync_now: "↻ Sync",
        ph_ical_name: "Name (e.g. School)",
        ph_ical_url: "https://calendar.google.com/calendar/ical/.../basic.ics",
        lbl_ical_empty: "No connected calendars yet.",
        lbl_ical_syncing: "Syncing...",
        lbl_ical_events_count: "events",
        lbl_ical_invalid_url: "Please enter a valid http:// or https:// iCal URL.",
        lbl_cal_clear_uploaded: "Clear Uploaded",
        lbl_cal_cleared: "Uploaded calendar events cleared.",
        lbl_ai_key_title: "Gemini API Key",
        lbl_ai_key_placeholder: "Enter Gemini API Key for AI responses",
        lbl_ai_key_desc: "When the API key is entered, your assistant can answer general questions via Gemini. If no key is entered, it only executes local commands.",
        btn_save: "Save Settings",
        btn_cancel: "Cancel",
        lbl_add_btn: "Add",
        lbl_tb_back: "Back",
        lbl_tb_brush: "Size",
        lbl_tb_text: "Text",
        lbl_tb_eraser: "Eraser",
        lbl_tb_undo: "Undo",
        lbl_tb_clear: "Clear",
        lbl_tb_save: "Save",
        lbl_weather_forecast: "Detailed Weather",
        lbl_hourly: "Hourly Forecast (Today)",
        lbl_daily: "Daily Forecast (7 Days)",
        lbl_change_loc: "Change Location",
        lbl_gps_auto: "Find My Location",
        lbl_today: "Today",
        search_google: "Search with Google...",
        search_startpage: "Search with StartPage...",
        search_duckduckgo: "Search with DuckDuckGo...",
        imsak: "Fajr",
        gunes: "Sunrise",
        ogle: "Dhuhr",
        ikindi: "Asr",
        aksam: "Maghrib",
        yatsi: "Isha",
        fullscreen_btn: "Fullscreen",
        desktop_promo: "Install nilTab Extension",
        quote_verse: "Verse of the Day",
        quote_hadith: "Hadith of the Day",
        media_no_playback: "No Playback",
        media_waiting: "Waiting for media",
        media_title: "Music Player",
        media_artist: "Media controls active",
        gps_searching: "Accessing GPS...",
        gps_not_supported: "GPS not supported.",
        gps_resolving: "Resolving address...",
        gps_located: "Located",
        gps_denied: "Location permission denied",
        gps_coord_saved: "Saved via coordinates.",
        city_search_searching: "Searching...",
        city_search_not_found: "City not found.",
        city_search_saved: "Location updated.",
        file_save_error: "Error occurred while saving file.",
        lbl_about_privacy_title: "About & Privacy",
        lbl_about_privacy_text: "NilTab is local-first. Your location, settings, and calendar data are processed locally on your device and never shared with third-party servers. The AI Voice Assistant utilizes your browser's native speech recognition.",
        prev_month: "Previous month",
        next_month: "Next month",
        select_engine: "Choose search engine",
        search_btn: "Search",
        loading: "Loading...",
        weather_error: "Error: could not load",
        select_country_first: "Select a country first",
        select_state_first: "Select a province first",
        error_occurred: "An error occurred",
        no_states: "No provinces",
        no_cities: "No districts",
        prayer_calc_suffix: "Calculated",
        prayer_diyanet_title: "Official Diyanet data",
        new_shortcut_name: "New shortcut",
        text_placeholder: "Type text and press Enter...",
        tb_exit: "Exit",
        tb_exit_title: "Leave whiteboard",
        custom_color: "Custom color",
        tab_bg: "Background",
        mode_help: "In interactive mode you can draw and use the widgets.",
        ph_bg_path: "File path or web URL",
        ph_city: "e.g. London",
        ph_shortcut_name: "e.g. YouTube",
        ph_shortcut_path: "e.g. https://youtube.com",
        ph_icon: "e.g. https://... (optional)",
        ph_event: "e.g. Meeting",
        tab_home_title: "NilTab",
        tab_custom_tabs: "Tabs",
        lbl_tabs_settings_title: "Tab Bar & Default New Tab",
        lbl_tabs_settings_desc: "Add websites to the top tab bar and choose which one opens by default on every new tab.",
        lbl_default_tab: "Default New Tab Screen",
        lbl_tbl_url: "URL",
        lbl_add_tab_btn: "+ Add New Tab",
        lbl_add_tab_title: "Add New Tab",
        lbl_edit_tab_title: "Edit Tab",
        lbl_tab_name: "Tab Name",
        lbl_tab_url: "Website URL",
        ph_tab_name: "e.g. Morning Brief",
        ph_tab_url: "https://claude.ai/artifact/...",
        lbl_tab_set_default: "Set as default new tab",
        lbl_tab_is_default: "Default new tab",
        lbl_tab_make_default: "Set as default new tab",
        lbl_tab_edit: "Edit tab",
        lbl_tab_delete: "Remove tab",
        lbl_tab_reload: "Reload Page",
        lbl_tab_open_external: "Open in Browser",
        lbl_tab_invalid_url: "Please enter a valid http:// or https:// URL.",
        lbl_tab_web_hint: "Note: Some websites can only be embedded when running as the NilTab Chrome Extension.",
        lbl_no_custom_tabs: "No custom tabs added yet.",
        lbl_dock_side: "Dock Position",
        lbl_dock_left: "Left Edge",
        lbl_dock_right: "Right Edge",
        lbl_dock_autohide: "Auto-hide dock (reveal on edge hover)",
        lbl_tab_show_hybrid: "Show NilTab top bar (Clock, Prayer, Weather)",
        lbl_hybrid_hide: "Hide NilTab Bar",
        lbl_hybrid_show: "Show NilTab Bar",
        ph_hybrid_search: "Quick search...",
        lbl_tab_native_mode: "Logged-in Mode (Open natively with NilTab overlay)",
        lbl_tab_switch_native: "Switch to Logged-in Mode",
        lbl_tab_switch_iframe: "Switch to Embedded Mode (Iframe)",
        lbl_tab_url2: "2nd Website URL (Split View — optional)",
        ph_tab_url2: "e.g. https://youtube.com (leave blank for single)",
        lbl_split_dir: "Split Direction",
        lbl_split_horizontal: "Side by Side (Left / Right)",
        lbl_split_vertical: "Stacked (Top / Bottom)",
        lbl_split_flip: "Flip Split Direction",
        lbl_split_swap: "Swap Split Sites",
        lbl_split_reset_hint: "Drag to resize · Double-click for 50/50",
        web_ext_title: "NilTab Works Much Better as a Chrome Extension",
        web_ext_desc: "You are currently viewing NilTab on the web. For the full experience, install it as a Chrome / Brave extension:",
        web_ext_feat_1: "Loads instantaneously and locally on every new tab.",
        web_ext_feat_2: "Use the Arc/Zen vertical dock and NilTab top bar to make any website your default new tab.",
        web_ext_feat_3: "Logged-in Mode lets sites like Claude and Notion work seamlessly with your browser session.",
        web_ext_install_btn: "Install Chrome Extension",
        web_ext_continue_btn: "Continue on Web",
        lbl_appearance_heading: "Theme & Appearance",
        lbl_theme_style: "Theme Style",
        theme_glass: "Dark",
        theme_sheer: "Dark Sheer",
        theme_light: "Light",
        theme_editorial: "Editorial",
        theme_oled: "OLED",
        lbl_accent_color: "Accent Color",
        lbl_corner_style: "Corner Style",
        radius_balanced: "Balanced (Recommended)",
        radius_sharp: "Sharp",
        radius_round: "Rounded"
    },
    de: {
        weather: "WETTER",
        prayer: "GEBETSZEITEN",
        shortcuts: "VERKNÜPFUNGEN",
        quote: "Vers / Hadith des Tages",
        calendar: "Kalender & Ereignisse",
        upcoming: "Kommende",
        focus_btn: "Fokusmodus",
        board_btn: "Whiteboard",
        voice_btn: "KI-Assistent",
        settings_btn: "Einstellungen",
        exit_btn: "Beenden",
        focus_exit_info: "Doppelklicken zum Beenden",
        listening: "Ich höre zu...",
        speak_info: "Tippen Sie auf das Mikrofon, um zu sprechen.",
        whats_next: "Nächstes Gebet...",
        no_prayer: "Gebetszeiten nicht verfügbar.",
        remaining: "verbleibend",
        until: "bis",
        countdown_template: "{time} verbleibend bis {name}",
        clear_confirm: "Sind Sie sicher, dass Sie die Zeichnung löschen möchten?",
        drawing_saved: "Zeichnung gespeichert",
        drawing_downloaded: "Zeichnung heruntergeladen!",
        local_app_warning: "Das Starten lokaler Anwendungen wird nur in der Desktop-Version unterstützt.",
        field_required: "Name und Pfad/URL-Felder dürfen nicht leer sein.",
        cal_field_required: "Zusammenfassung und Startzeit sind erforderlich.",
        ics_imported: "Ereignisse importiert!",
        no_ics_events: "Keine gültigen Kalenderereignisse gefunden.",
        no_events: "Keine anstehenden Ereignisse.",
        hours: "Std.",
        minutes: "Min.",
        seconds: "Sek.",
        settings_title: "Einstellungen",
        tab_general: "Allgemein",
        tab_widgets: "Widgets",
        tab_shortcuts: "Verknüpfungen",
        tab_calendar: "Kalender",
        tab_ai: "KI",
        lbl_language: "Sprache",
        lbl_mode: "Bildschirmschoner-Modus",
        lbl_mode_scr: "Klassisch (Schließt bei Mausbewegung oder Klick)",
        lbl_mode_int: "Interaktiv (Drücken Sie Esc zum Beenden)",
        lbl_focus_clock: "Uhr im Fokusmodus anzeigen?",
        lbl_bg_type: "Hintergrundtyp",
        lbl_bg_type_video: "Video",
        lbl_bg_type_image: "Bild",
        lbl_bg_type_grad: "Dynamischer Farbverlauf (Standard)",
        lbl_bg_path: "Hintergrunddatei auswählen",
        lbl_bg_select: "Datei auswählen",
        lbl_bg_blur: "Hintergrundunschärfe",
        lbl_bg_brightness: "Hintergrundhelligkeit",
        lbl_bg_presets: "Voreingestellte Hintergründe",
        tab_weather_heading: "Wettereinstellungen",
        lbl_weather_show: "Wetter-Widget anzeigen",
        lbl_weather_city: "Stadtname",
        lbl_weather_search: "Suchen & Speichern",
        tab_prayer_heading: "Gebetszeiten-Einstellungen",
        lbl_prayer_show: "Gebetszeiten-Widget anzeigen",
        lbl_prayer_source: "Datenquelle",
        lbl_prayer_src_diyanet: "Offizielle Diyanet-API (Empfohlen für die Türkei)",
        lbl_prayer_src_aladhan: "Aladhan-API (Weltweit empfohlen)",
        lbl_diyanet_loc: "Diyanet Standortauswahl",
        lbl_country: "Land",
        lbl_state: "Bundesland / Region",
        lbl_city: "Bezirk / Stadt",
        lbl_aladhan_method: "Aladhan Berechnungsmethode",
        lbl_prayer_method: "Berechnungsmethode",
        lbl_aladhan_warning: "Hinweis: Diese Methode verwendet mathematische Berechnungen; es können geringfügige Abweichungen (1-2 Minuten) von lokalen offiziellen Kalendern auftreten.",
        lbl_tbl_icon: "Symbol",
        lbl_tbl_name: "Name",
        lbl_tbl_path: "Pfad / URL",
        lbl_tbl_action: "Aktion",
        lbl_add_shortcut_btn: "+ Neue Verknüpfung hinzufügen",
        lbl_shortcut_diag_title: "Verknüpfung hinzufügen",
        lbl_shortcut_open_new_tab: "In neuem Tab öffnen",
        lbl_shortcut_copy_url: "Link kopieren",
        lbl_shortcut_edit: "Verknüpfung bearbeiten",
        lbl_shortcut_move_left: "Nach links",
        lbl_shortcut_move_right: "Nach rechts",
        lbl_shortcut_delete: "Verknüpfung entfernen",
        lbl_shortcut_diag_name: "Name der Verknüpfung",
        lbl_shortcut_diag_path: "Anwendungspfad oder Weblink",
        lbl_shortcut_diag_icon: "Emoji-Symbol",
        lbl_event_diag_title: "Ereignis hinzufügen",
        lbl_event_diag_summary: "Ereignistitel",
        lbl_event_diag_start: "Startzeit",
        lbl_event_diag_end: "Endzeit",
        lbl_cal_sync: "Kalenderimport (.ics)",
        lbl_cal_help: "Laden Sie eine aus Ihrer Kalender-App exportierte .ics-Datei hoch. Die Datei wird nur in diesem Browser gespeichert.",
        lbl_cal_upload: "ICS-Datei hochladen",
        lbl_cal_gcal_title: "Geheime iCal-Adresse von Google Kalender abrufen",
        lbl_cal_gcal_step1: "1. In Google Kalender links neben Ihrem Kalender auf ⋮ → 'Einstellungen und Freigabe' klicken.",
        lbl_cal_gcal_step2: "2. Unter 'Kalender integrieren' die 'Privatadresse im iCal-Format' kopieren.",
        lbl_cal_gcal_step3: "3. Oben einfügen und Hinzufügen klicken (Kalender bleibt privat und synchronisiert automatisch).",
        lbl_ical_live_title: "Google Kalender / iCal Live-Sync",
        lbl_ical_live_desc: "Fügen Sie Ihre private iCal-Adresse hinzu, ohne den Kalender öffentlich zu machen. Der Link bleibt lokal im Browser.",
        lbl_ical_ext_only: "Hinweis: Live-iCal-Sync funktioniert nur in der Chrome-Erweiterung.",
        lbl_ical_sync_now: "↻ Sync",
        ph_ical_name: "Name (z. B. Uni)",
        ph_ical_url: "https://calendar.google.com/calendar/ical/.../basic.ics",
        lbl_ical_empty: "Noch keine verbundenen Kalender.",
        lbl_ical_syncing: "Synchronisiere...",
        lbl_ical_events_count: "Termine",
        lbl_ical_invalid_url: "Bitte geben Sie eine gültige http://- oder https://-iCal-URL ein.",
        lbl_cal_clear_uploaded: "Hochgeladene löschen",
        lbl_cal_cleared: "Hochgeladene Kalendertermine gelöscht.",
        lbl_ai_key_title: "Gemini API-Schlüssel",
        lbl_ai_key_placeholder: "Geben Sie den Gemini API-Schlüssel für KI-Antworten ein",
        lbl_ai_key_desc: "Wenn der API-Schlüssel eingegeben wird, kann Ihr Assistent allgemeine Fragen über Gemini beantworten. Wenn kein Schlüssel eingegeben wird, führt er nur lokale Befehle aus.",
        btn_save: "Einstellungen speichern",
        btn_cancel: "Abbrechen",
        lbl_add_btn: "Hinzufügen",
        lbl_tb_back: "Zurück",
        lbl_tb_brush: "Größe",
        lbl_tb_text: "Text",
        lbl_tb_eraser: "Radiergummi",
        lbl_tb_undo: "Rückgängig",
        lbl_tb_clear: "Löschen",
        lbl_tb_save: "Speichern",
        lbl_weather_forecast: "Detailliertes Wetter",
        lbl_hourly: "Stündliche Vorhersage (Heute)",
        lbl_daily: "Tägliche Vorhersage (7 Tage)",
        lbl_change_loc: "Standort ändern",
        lbl_gps_auto: "Meinen Standort finden",
        lbl_today: "Heute",
        search_google: "Mit Google suchen...",
        search_startpage: "Mit StartPage suchen...",
        search_duckduckgo: "Mit DuckDuckGo suchen...",
        imsak: "Fajr",
        gunes: "Sonnenaufgang",
        ogle: "Dhuhr",
        ikindi: "Asr",
        aksam: "Maghrib",
        yatsi: "Isha",
        fullscreen_btn: "Vollbild",
        desktop_promo: "nilTab-Erweiterung installieren",
        quote_verse: "Vers des Tages",
        quote_hadith: "Hadith des Tages",
        media_no_playback: "Keine Wiedergabe",
        media_waiting: "Warten auf Medien",
        media_title: "Musikplayer",
        media_artist: "Mediensteuerung aktiv",
        gps_searching: "GPS wird gesucht...",
        gps_not_supported: "GPS wird nicht unterstützt.",
        gps_resolving: "Adresse wird aufgelöst...",
        gps_located: "Gefunden",
        gps_denied: "Standortberechtigung verweigert",
        gps_coord_saved: "Mit Koordinaten gespeichert.",
        city_search_searching: "Wird gesucht...",
        city_search_not_found: "Stadt nicht gefunden.",
        city_search_saved: "Standort aktualisiert.",
        file_save_error: "Beim Speichern der Datei ist ein Fehler aufgetreten.",
        lbl_about_privacy_title: "Über & Datenschutz",
        lbl_about_privacy_text: "NilTab arbeitet lokal. Ihre Standort-, Einstellungs- und Kalenderdaten werden lokal auf Ihrem Gerät verarbeitet und niemals an Dritte weitergegeben. Der KI-Sprachassistent nutzt die native Spracherkennung Ihres Browsers.",
        prev_month: "Vorheriger Monat",
        next_month: "Nächster Monat",
        select_engine: "Suchmaschine wählen",
        search_btn: "Suchen",
        loading: "Wird geladen...",
        weather_error: "Fehler: Laden fehlgeschlagen",
        select_country_first: "Zuerst ein Land wählen",
        select_state_first: "Zuerst eine Provinz wählen",
        error_occurred: "Ein Fehler ist aufgetreten",
        no_states: "Keine Provinzen",
        no_cities: "Keine Bezirke",
        prayer_calc_suffix: "Berechnet",
        prayer_diyanet_title: "Offizielle Diyanet-Daten",
        new_shortcut_name: "Neue Verknüpfung",
        text_placeholder: "Text eingeben und Enter drücken...",
        tb_exit: "Beenden",
        tb_exit_title: "Tafel verlassen",
        custom_color: "Eigene Farbe",
        tab_bg: "Hintergrund",
        mode_help: "Im interaktiven Modus können Sie zeichnen und die Widgets verwenden.",
        ph_bg_path: "Dateipfad oder Web-URL",
        ph_city: "z. B. Berlin",
        ph_shortcut_name: "z. B. YouTube",
        ph_shortcut_path: "z. B. https://youtube.com",
        ph_icon: "z. B. https://... (optional)",
        ph_event: "z. B. Besprechung",
        tab_home_title: "NilTab",
        tab_custom_tabs: "Tabs",
        lbl_tabs_settings_title: "Tableiste & Standard-Neuer-Tab",
        lbl_tabs_settings_desc: "Fügen Sie Websites zur oberen Tableiste hinzu und legen Sie fest, welche standardmäßig geöffnet wird.",
        lbl_default_tab: "Standard-Neuer-Tab-Bildschirm",
        lbl_tbl_url: "URL",
        lbl_add_tab_btn: "+ Neuen Tab hinzufügen",
        lbl_add_tab_title: "Neuen Tab hinzufügen",
        lbl_edit_tab_title: "Tab bearbeiten",
        lbl_tab_name: "Tab-Name",
        lbl_tab_url: "Website-URL",
        ph_tab_name: "z. B. Morning Brief",
        ph_tab_url: "https://claude.ai/artifact/...",
        lbl_tab_set_default: "Als Standard-Neuen-Tab festlegen",
        lbl_tab_is_default: "Standard-Neuer-Tab",
        lbl_tab_make_default: "Als Standard-Neuen-Tab festlegen",
        lbl_tab_edit: "Tab bearbeiten",
        lbl_tab_delete: "Tab entfernen",
        lbl_tab_reload: "Seite neu laden",
        lbl_tab_open_external: "Im Browser öffnen",
        lbl_tab_invalid_url: "Bitte geben Sie eine gültige http://- oder https://-URL ein.",
        lbl_tab_web_hint: "Hinweis: Einige Websites können nur in der NilTab Chrome-Erweiterung eingebettet werden.",
        lbl_no_custom_tabs: "Noch keine eigenen Tabs hinzugefügt.",
        lbl_dock_side: "Dock-Position",
        lbl_dock_left: "Linker Rand",
        lbl_dock_right: "Rechter Rand",
        lbl_dock_autohide: "Dock automatisch ausblenden (bei Hover öffnen)",
        lbl_tab_show_hybrid: "NilTab-Leiste oben anzeigen (Uhr, Gebet, Wetter)",
        lbl_hybrid_hide: "NilTab-Leiste ausblenden",
        lbl_hybrid_show: "NilTab-Leiste anzeigen",
        ph_hybrid_search: "Schnellsuche...",
        lbl_tab_native_mode: "Angemeldeter Modus (Direkt im Tab mit NilTab-Overlay öffnen)",
        lbl_tab_switch_native: "In angemeldeten Modus wechseln",
        lbl_tab_switch_iframe: "In eingebetteten Modus wechseln (Iframe)",
        lbl_tab_url2: "2. Website-URL (Geteilte Ansicht — optional)",
        ph_tab_url2: "z. B. https://youtube.com (optional)",
        lbl_split_dir: "Teilungsrichtung",
        lbl_split_horizontal: "Nebeneinander (Links / Rechts)",
        lbl_split_vertical: "Untereinander (Oben / Unten)",
        lbl_split_flip: "Richtung wechseln",
        lbl_split_swap: "Seiten tauschen",
        lbl_split_reset_hint: "Ziehen: Größe ändern · Doppelklick: 50/50",
        web_ext_title: "NilTab funktioniert als Chrome-Erweiterung deutlich besser",
        web_ext_desc: "Sie nutzen NilTab gerade im Web. Für das volle Erlebnis empfiehlt sich die Installation als Chrome- / Brave-Erweiterung:",
        web_ext_feat_1: "Lädt sofort und vollständig lokal in jedem neuen Tab.",
        web_ext_feat_2: "Nutzen Sie das Arc/Zen-Dock und die NilTab-Leiste für eigene Websites als Standard-Tab.",
        web_ext_feat_3: "Im angemeldeten Modus funktionieren Seiten wie Claude oder Notion nahtlos mit Ihrer Sitzung.",
        web_ext_install_btn: "Chrome-Erweiterung installieren",
        web_ext_continue_btn: "Im Web fortfahren",
        lbl_appearance_heading: "Design & Darstellung",
        lbl_theme_style: "Design-Stil",
        theme_glass: "Dunkel",
        theme_sheer: "Dunkel Transparent",
        theme_light: "Hell",
        theme_editorial: "Editorial",
        theme_oled: "OLED",
        lbl_accent_color: "Akzentfarbe",
        lbl_corner_style: "Eckenstil",
        radius_balanced: "Ausgewogen (Empfohlen)",
        radius_sharp: "Kantig",
        radius_round: "Abgerundet"
    },
    ru: {
        weather: "ПОГОДА",
        prayer: "ВРЕМЯ НАМАЗА",
        shortcuts: "ЯРЛЫКИ",
        quote: "Аят / Хадис дня",
        calendar: "Календарь и События",
        upcoming: "Предстоящие",
        focus_btn: "Режим фокусировки",
        board_btn: "Доска",
        voice_btn: "ИИ Ассистент",
        settings_btn: "Настройки",
        exit_btn: "Выход",
        focus_exit_info: "Дважды кликните для выхода",
        listening: "Слушаю...",
        speak_info: "Нажмите на микрофон, чтобы говорить.",
        whats_next: "Следующий намаз...",
        no_prayer: "Время намаза недоступно.",
        remaining: "осталось",
        until: "до",
        countdown_template: "До {name} осталось {time}",
        clear_confirm: "Вы уверены, что хотите очистить рисунок?",
        drawing_saved: "Рисунок сохранен",
        drawing_downloaded: "Рисунок скачан!",
        local_app_warning: "Запуск локальных приложений поддерживается только в версии для рабочего стола.",
        field_required: "Поля Имя и Путь/URL не могут быть пустыми.",
        cal_field_required: "Поля Заголовок и Время начала обязательны.",
        ics_imported: "событий импортировано!",
        no_ics_events: "Действующие события календаря не найдены.",
        no_events: "Нет предстоящих событий.",
        hours: "ч",
        minutes: "мин",
        seconds: "сек",
        settings_title: "Настройки",
        tab_general: "Общие",
        tab_widgets: "Виджеты",
        tab_shortcuts: "Ярлыки",
        tab_calendar: "Календарь",
        tab_ai: "ИИ",
        lbl_language: "Язык",
        lbl_mode: "Режим выхода из хранителя экрана",
        lbl_mode_scr: "Классический (закрывается при движении мыши)",
        lbl_mode_int: "Интерактивный (Нажмите Esc для выхода)",
        lbl_focus_clock: "Показывать часы в режиме фокусировки?",
        lbl_bg_type: "Тип фона",
        lbl_bg_type_video: "Видео",
        lbl_bg_type_image: "Изображение",
        lbl_bg_type_grad: "Динамический градиент (По умолчанию)",
        lbl_bg_path: "Выбрать файл фона",
        lbl_bg_select: "Выбрать файл",
        lbl_bg_blur: "Размытие фона",
        lbl_bg_brightness: "Яркость фона",
        lbl_bg_presets: "Готовые фоны",
        tab_weather_heading: "Настройки погоды",
        lbl_weather_show: "Показывать виджет погоды",
        lbl_weather_city: "Название города",
        lbl_weather_search: "Найти и Сохранить",
        tab_prayer_heading: "Настройки времени намаза",
        lbl_prayer_show: "Показывать виджет времени намаза",
        lbl_prayer_source: "Источник данных",
        lbl_prayer_src_diyanet: "Официальный Diyanet API (Рекомендуется для Турции)",
        lbl_prayer_src_aladhan: "Aladhan API (Рекомендуется по всему миру)",
        lbl_diyanet_loc: "Выбор местоположения Diyanet",
        lbl_country: "Страна",
        lbl_state: "Область / Регион",
        lbl_city: "Район / Город",
        lbl_aladhan_method: "Выбор метода Aladhan",
        lbl_prayer_method: "Метод расчета",
        lbl_aladhan_warning: "Внимание: Этот метод использует математические расчеты; возможны небольшие расхождения (1-2 минуты) с официальным расписанием.",
        lbl_tbl_icon: "Иконка",
        lbl_tbl_name: "Имя",
        lbl_tbl_path: "Путь / URL",
        lbl_tbl_action: "Действие",
        lbl_add_shortcut_btn: "+ Добавить новый ярлык",
        lbl_shortcut_diag_title: "Добавить ярлык",
        lbl_shortcut_open_new_tab: "Открыть в новой вкладке",
        lbl_shortcut_copy_url: "Копировать ссылку",
        lbl_shortcut_edit: "Редактировать ярлык",
        lbl_shortcut_move_left: "Сдвинуть влево",
        lbl_shortcut_move_right: "Сдвинуть вправо",
        lbl_shortcut_delete: "Удалить ярлык",
        lbl_shortcut_diag_name: "Название ярлыка",
        lbl_shortcut_diag_path: "Путь к приложению или веб-ссылка",
        lbl_shortcut_diag_icon: "Иконка Emoji",
        lbl_event_diag_title: "Добавить событие",
        lbl_event_diag_summary: "Заголовок события",
        lbl_event_diag_start: "Время начала",
        lbl_event_diag_end: "Время окончания",
        lbl_cal_sync: "Импорт календаря (.ics)",
        lbl_cal_help: "Загрузите файл .ics, экспортированный из вашего календаря. Файл хранится только в этом браузере.",
        lbl_cal_upload: "Загрузить файл ICS",
        lbl_cal_gcal_title: "Как получить секретный iCal-адрес Google Календаря",
        lbl_cal_gcal_step1: "1. В Google Календаре нажмите ⋮ рядом с календарём слева → 'Настройки и общий доступ'.",
        lbl_cal_gcal_step2: "2. В разделе 'Интеграция календаря' скопируйте 'Секретный адрес в формате iCal'.",
        lbl_cal_gcal_step3: "3. Вставьте ссылку выше и нажмите 'Добавить' (календарь останется приватным).",
        lbl_ical_live_title: "Google Календарь / iCal синхронизация",
        lbl_ical_live_desc: "Добавьте секретный iCal-адрес без публикации календаря. Ссылка хранится только в браузере и загружается напрямую.",
        lbl_ical_ext_only: "Примечание: живая синхронизация iCal работает только в расширении Chrome.",
        lbl_ical_sync_now: "↻ Обновить",
        ph_ical_name: "Название (напр. Учёба)",
        ph_ical_url: "https://calendar.google.com/calendar/ical/.../basic.ics",
        lbl_ical_empty: "Подключённых календарей пока нет.",
        lbl_ical_syncing: "Синхронизация...",
        lbl_ical_events_count: "событий",
        lbl_ical_invalid_url: "Введите корректный http:// или https:// адрес iCal.",
        lbl_cal_clear_uploaded: "Очистить загруженные",
        lbl_cal_cleared: "Загруженные события удалены.",
        lbl_ai_key_title: "Ключ Gemini API",
        lbl_ai_key_placeholder: "Введите ключ Gemini API для ответов ИИ",
        lbl_ai_key_desc: "При указании ключа API ассистент сможет отвечать на общие вопросы через Gemini. Без ключа будут выполняться только локальные команды.",
        btn_save: "Сохранить настройки",
        btn_cancel: "Отмена",
        lbl_add_btn: "Добавить",
        lbl_tb_back: "Назад",
        lbl_tb_brush: "Размер",
        lbl_tb_text: "Текст",
        lbl_tb_eraser: "Ластик",
        lbl_tb_undo: "Отменить",
        lbl_tb_clear: "Очистить",
        lbl_tb_save: "Сохранить",
        lbl_weather_forecast: "Подробная погода",
        lbl_hourly: "Почасовой прогноз (Сегодня)",
        lbl_daily: "Ежедневный прогноз (7 Дней)",
        lbl_change_loc: "Изменить локацию",
        lbl_gps_auto: "Определить положение",
        lbl_today: "Сегодня",
        search_google: "Поиск в Google...",
        search_startpage: "Поиск в StartPage...",
        search_duckduckgo: "Поиск в DuckDuckGo...",
        imsak: "Фаджр",
        gunes: "Восход",
        ogle: "Зухр",
        ikindi: "Аср",
        aksam: "Магриб",
        yatsi: "Иша",
        fullscreen_btn: "Полный экран",
        desktop_promo: "Установить расширение nilTab",
        quote_verse: "Аят дня",
        quote_hadith: "Хадис дня",
        media_no_playback: "Музыка не воспроизводится",
        media_waiting: "Ожидание медиа",
        media_title: "Медиаплеер",
        media_artist: "Управление медиа активно",
        gps_searching: "Поиск GPS...",
        gps_not_supported: "GPS не поддерживается.",
        gps_resolving: "Определение адреса...",
        gps_located: "Найдено",
        gps_denied: "Доступ к геопозиции отклонен",
        gps_coord_saved: "Сохранено по координатам.",
        city_search_searching: "Поиск...",
        city_search_not_found: "Город не найден.",
        city_search_saved: "Локация обновлена.",
        file_save_error: "Произошла ошибка при сохранении файла.",
        lbl_about_privacy_title: "О приложении & Конфиденциальность",
        lbl_about_privacy_text: "NilTab работает локально. Ваше местоположение, настройки и данные календаря обрабатываются исключительно на вашем устройстве и не передаются третьим лицам. Голосовой помощник использует встроенные возможности браузера.",
        prev_month: "Предыдущий месяц",
        next_month: "Следующий месяц",
        select_engine: "Выберите поисковую систему",
        search_btn: "Найти",
        loading: "Загрузка...",
        weather_error: "Ошибка: не удалось загрузить",
        select_country_first: "Сначала выберите страну",
        select_state_first: "Сначала выберите регион",
        error_occurred: "Произошла ошибка",
        no_states: "Нет регионов",
        no_cities: "Нет районов",
        prayer_calc_suffix: "Расчёт",
        prayer_diyanet_title: "Официальные данные Diyanet",
        new_shortcut_name: "Новый ярлык",
        text_placeholder: "Введите текст и нажмите Enter...",
        tb_exit: "Выход",
        tb_exit_title: "Выйти из доски",
        custom_color: "Свой цвет",
        tab_bg: "Фон",
        mode_help: "В интерактивном режиме можно рисовать и пользоваться виджетами.",
        ph_bg_path: "Путь к файлу или веб-адрес",
        ph_city: "Напр.: Москва",
        ph_shortcut_name: "Напр.: YouTube",
        ph_shortcut_path: "Напр.: https://youtube.com",
        ph_icon: "Напр.: https://... (необязательно)",
        ph_event: "Напр.: Встреча",
        tab_home_title: "NilTab",
        tab_custom_tabs: "Вкладки",
        lbl_tabs_settings_title: "Панель вкладок и стартовая вкладка",
        lbl_tabs_settings_desc: "Добавляйте сайты в верхнюю панель вкладок и выбирайте, какая страница будет открываться по умолчанию.",
        lbl_default_tab: "Вкладка по умолчанию",
        lbl_tbl_url: "URL",
        lbl_add_tab_btn: "+ Добавить вкладку",
        lbl_add_tab_title: "Добавить вкладку",
        lbl_edit_tab_title: "Редактировать вкладку",
        lbl_tab_name: "Название вкладки",
        lbl_tab_url: "URL сайта",
        ph_tab_name: "Напр.: Morning Brief",
        ph_tab_url: "https://claude.ai/artifact/...",
        lbl_tab_set_default: "Сделать основной новой вкладкой",
        lbl_tab_is_default: "Основная новая вкладка",
        lbl_tab_make_default: "Сделать основной новой вкладкой",
        lbl_tab_edit: "Редактировать вкладку",
        lbl_tab_delete: "Удалить вкладку",
        lbl_tab_reload: "Обновить страницу",
        lbl_tab_open_external: "Открыть в браузере",
        lbl_tab_invalid_url: "Введите корректный адрес http:// или https://.",
        lbl_tab_web_hint: "Примечание: некоторые сайты встраиваются только в расширении NilTab для Chrome.",
        lbl_no_custom_tabs: "Пользовательские вкладки еще не добавлены.",
        lbl_dock_side: "Положение панели",
        lbl_dock_left: "Левый край",
        lbl_dock_right: "Правый край",
        lbl_dock_autohide: "Автоскрытие панели (открывать при наведении)",
        lbl_tab_show_hybrid: "Показывать верхнюю панель NilTab (Часы, Намаз, Погода)",
        lbl_hybrid_hide: "Скрыть панель NilTab",
        lbl_hybrid_show: "Показать панель NilTab",
        ph_hybrid_search: "Быстрый поиск...",
        lbl_tab_native_mode: "Режим входа (Открывать напрямую с панелью NilTab)",
        lbl_tab_switch_native: "Переключить на режим входа",
        lbl_tab_switch_iframe: "Переключить на встроенный режим (Iframe)",
        lbl_tab_url2: "URL 2-го сайта (Разделение экрана — необязательно)",
        ph_tab_url2: "Напр.: https://youtube.com (необязательно)",
        lbl_split_dir: "Направление разделения",
        lbl_split_horizontal: "Рядом (Слева / Справа)",
        lbl_split_vertical: "Друг под другом (Сверху / Снизу)",
        lbl_split_flip: "Изменить направление",
        lbl_split_swap: "Поменять сайты местами",
        lbl_split_reset_hint: "Тяните для изменения · Двойной клик: 50/50",
        web_ext_title: "NilTab работает намного лучше в расширении Chrome",
        web_ext_desc: "Сейчас вы открыли NilTab через веб. Для полноценной работы рекомендуем установить расширение для Chrome / Brave:",
        web_ext_feat_1: "Мгновенная локальная загрузка на каждой новой вкладке.",
        web_ext_feat_2: "Вертикальная панель Arc/Zen и верхняя панель NilTab позволяют сделать любой сайт новой вкладкой.",
        web_ext_feat_3: "Режим входа позволяет без проблем открывать Claude, Notion и другие сайты с вашей сессией.",
        web_ext_install_btn: "Установить расширение Chrome",
        web_ext_continue_btn: "Продолжить в браузере",
        lbl_appearance_heading: "Тема и внешний вид",
        lbl_theme_style: "Стиль темы",
        theme_glass: "Тёмная",
        theme_sheer: "Тёмная прозрачная",
        theme_light: "Светлая",
        theme_editorial: "Editorial",
        theme_oled: "OLED",
        lbl_accent_color: "Акцентный цвет",
        lbl_corner_style: "Скругление углов",
        radius_balanced: "Сбалансированное (Рекомендуется)",
        radius_sharp: "Строгое",
        radius_round: "Округлое"
    },
    mk: {
        weather: "ВРЕМЕ",
        prayer: "МОЛИТВЕНИ ВРЕМИЊА",
        shortcuts: "КРАТЕНКИ",
        quote: "Стих / Хадис на денот",
        calendar: "Календар & Настани",
        upcoming: "Претстојни",
        focus_btn: "Фокус Мод",
        board_btn: "Табла",
        voice_btn: "ВЕ Асистент",
        settings_btn: "Поставки",
        exit_btn: "Излез",
        focus_exit_info: "Кликнете двапати за излез",
        listening: "Ве слушам...",
        speak_info: "Допрете го микрофонот за да зборувате.",
        whats_next: "Следна молитва...",
        no_prayer: "Времињата за молитва не се достапни.",
        remaining: "преостанато",
        until: "до",
        countdown_template: "{time} преостанато до {name}",
        clear_confirm: "Дали сте сигурни дека сакате да го исчистите цртежот?",
        drawing_saved: "Цртежот е зачуван",
        drawing_downloaded: "Цртежот е преземен!",
        local_app_warning: "Стартувањето на локални апликации е поддржано само во десктоп верзијата.",
        field_required: "Полињата Име и Патека/URL не смеат да бидат празни.",
        cal_field_required: "Полињата Наслов и Време на почеток се задолжителни.",
        ics_imported: "настани се увезени!",
        no_ics_events: "Не се пронајдени валидни настани во календарот.",
        no_events: "Нема претстојни настани.",
        hours: "ч",
        minutes: "мин",
        seconds: "сек",
        settings_title: "Поставки",
        tab_general: "Општо",
        tab_widgets: "Виџети",
        tab_shortcuts: "Кратенки",
        tab_calendar: "Календар",
        tab_ai: "ВЕ",
        lbl_language: "Јазик",
        lbl_mode: "Режим на излез од чувар на екран",
        lbl_mode_scr: "Класичен (се затвора на движење на глувчето)",
        lbl_mode_int: "Интерактивен (Притиснете Esc за излез)",
        lbl_focus_clock: "Прикажи часовник во фокус мод?",
        lbl_bg_type: "Тип на позадина",
        lbl_bg_type_video: "Видео",
        lbl_bg_type_image: "Слика",
        lbl_bg_type_grad: "Динамичен градиент (Стандардно)",
        lbl_bg_path: "Избери датотека за позадина",
        lbl_bg_select: "Избери датотека",
        lbl_bg_blur: "Заматеност на позадина",
        lbl_bg_brightness: "Осветленост на позадина",
        lbl_bg_presets: "Готови позадини",
        tab_weather_heading: "Поставки за време",
        lbl_weather_show: "Прикажи виџет за време",
        lbl_weather_city: "Име на град",
        lbl_weather_search: "Пребарај & Зачувај",
        tab_prayer_heading: "Поставки за молитвени времиња",
        lbl_prayer_show: "Прикажи виџет за молитвени времиња",
        lbl_prayer_source: "Извор на податоци",
        lbl_prayer_src_diyanet: "Официјален Дијанет API (Препорачано за Турција)",
        lbl_prayer_src_aladhan: "Aladhan API (Препорачано за целиот свет)",
        lbl_diyanet_loc: "Дијанет избор на локација",
        lbl_country: "Држава",
        lbl_state: "Регион",
        lbl_city: "Град",
        lbl_aladhan_method: "Избор на метода Aladhan",
        lbl_prayer_method: "Метод на пресметка",
        lbl_aladhan_warning: "Внимание: Овој метод користи математички пресметки; можни се мали отстапувања (1-2 минути) од официјалните календари.",
        lbl_tbl_icon: "Икона",
        lbl_tbl_name: "Име",
        lbl_tbl_path: "Патека / URL",
        lbl_tbl_action: "Дејство",
        lbl_add_shortcut_btn: "+ Додај нова кратенка",
        lbl_shortcut_diag_title: "Додај кратенка",
        lbl_shortcut_open_new_tab: "Отвори во нов таб",
        lbl_shortcut_copy_url: "Копирај линк",
        lbl_shortcut_edit: "Уреди кратенка",
        lbl_shortcut_move_left: "Помести лево",
        lbl_shortcut_move_right: "Помести десно",
        lbl_shortcut_delete: "Отстрани кратенка",
        lbl_shortcut_diag_name: "Име на кратенка",
        lbl_shortcut_diag_path: "Патека до апликација или веб-линк",
        lbl_shortcut_diag_icon: "Емоџи икона",
        lbl_event_diag_title: "Додај настан",
        lbl_event_diag_summary: "Наслов на настан",
        lbl_event_diag_start: "Време на почеток",
        lbl_event_diag_end: "Време на крај",
        lbl_cal_sync: "Увоз на календар (.ics)",
        lbl_cal_help: "Прикачете .ics датотека извезена од вашата апликација за календар. Датотеката се чува само во овој прелистувач.",
        lbl_cal_upload: "Прикачи ICS датотека",
        lbl_cal_gcal_title: "Како да добиете тајна iCal адреса од Google Календар",
        lbl_cal_gcal_step1: "1. Во Google Календар кликнете ⋮ покрај вашиот календар лево → 'Поставки и споделување'.",
        lbl_cal_gcal_step2: "2. Во 'Интегрирај календар' копирајте ја 'Тајната адреса во iCal формат'.",
        lbl_cal_gcal_step3: "3. Залепете ја горе и кликнете Додај (календарот останува приватен и се освежува автоматски).",
        lbl_ical_live_title: "Google Календар / iCal синхронизација",
        lbl_ical_live_desc: "Додадете тајна iCal адреса без да го правите календарот јавен. Врската останува локално во прелистувачот.",
        lbl_ical_ext_only: "Забелешка: Жива iCal синхронизација работи само во Chrome екстензијата.",
        lbl_ical_sync_now: "↻ Освежи",
        ph_ical_name: "Име (пр. Факултет)",
        ph_ical_url: "https://calendar.google.com/calendar/ical/.../basic.ics",
        lbl_ical_empty: "Сè уште нема поврзани календари.",
        lbl_ical_syncing: "Синхронизација...",
        lbl_ical_events_count: "настани",
        lbl_ical_invalid_url: "Внесете валидна http:// или https:// iCal адреса.",
        lbl_cal_clear_uploaded: "Исчисти качени",
        lbl_cal_cleared: "Качените настани се исчистени.",
        lbl_ai_key_title: "Клуч за Gemini API",
        lbl_ai_key_placeholder: "Внесете Gemini API клуч за одговори од ВЕ",
        lbl_ai_key_desc: "Кога е внесен API клучот, вашиот асистент може да одговара на општи прашања преку Gemini. Ако не е внесен клуч, извршува само локални команди.",
        btn_save: "Зачувај поставки",
        btn_cancel: "Откажи",
        lbl_add_btn: "Додај",
        lbl_tb_back: "Назад",
        lbl_tb_brush: "Големина",
        lbl_tb_text: "Текст",
        lbl_tb_eraser: "Гума",
        lbl_tb_undo: "Врати",
        lbl_tb_clear: "Исчисти",
        lbl_tb_save: "Зачувај",
        lbl_weather_forecast: "Детална временска прогноза",
        lbl_hourly: "Часовна прогноза (Денес)",
        lbl_daily: "Дневна прогноза (7 Дена)",
        lbl_change_loc: "Промени локација",
        lbl_gps_auto: "Најди ја мојата локација",
        lbl_today: "Денес",
        search_google: "Пребарај со Google...",
        search_startpage: "Пребарај со StartPage...",
        search_duckduckgo: "Пребарај со DuckDuckGo...",
        imsak: "Имсак",
        gunes: "Изгрејсонце",
        ogle: "Пладне",
        ikindi: "Икиндија",
        aksam: "Акшам",
        yatsi: "Јација",
        fullscreen_btn: "Цел екран",
        desktop_promo: "Инсталирај nilTab екстензија",
        quote_verse: "Ајет на денот",
        quote_hadith: "Хадис на денот",
        media_no_playback: "Не се пушта музика",
        media_waiting: "Се чека медиум",
        media_title: "Медиа плеер",
        media_artist: "Медиа контролите се активни",
        gps_searching: "Се бара GPS...",
        gps_not_supported: "GPS не е поддржан.",
        gps_resolving: "Се одредува адресата...",
        gps_located: "Пронајдено",
        gps_denied: "Дозволата за локација е одбиена",
        gps_coord_saved: "Зачувано со координати.",
        city_search_searching: "Се пребарува...",
        city_search_not_found: "Градот не е пронајден.",
        city_search_saved: "Локацијата е ажурирана.",
        file_save_error: "Се појави грешка при зачувување на датотеката.",
        lbl_about_privacy_title: "За апликацијата & Приватност",
        lbl_about_privacy_text: "NilTab работи локално. Вашата локација, поставки и календарски податоци се обработуваат на вашиот уред и никогаш не се споделуваат со надворешни сервери. Гласовниот асистент користи вградено препознавање глас од прелистувачот.",
        prev_month: "Претходен месец",
        next_month: "Следен месец",
        select_engine: "Изберете пребарувач",
        search_btn: "Барај",
        loading: "Се вчитува...",
        weather_error: "Грешка: не може да се вчита",
        select_country_first: "Прво изберете држава",
        select_state_first: "Прво изберете регион",
        error_occurred: "Настана грешка",
        no_states: "Нема региони",
        no_cities: "Нема општини",
        prayer_calc_suffix: "Пресметано",
        prayer_diyanet_title: "Официјални податоци од Diyanet",
        new_shortcut_name: "Нова кратенка",
        text_placeholder: "Напишете текст и притиснете Enter...",
        tb_exit: "Излез",
        tb_exit_title: "Излез од таблата",
        custom_color: "Сопствена боја",
        tab_bg: "Позадина",
        mode_help: "Во интерактивен режим можете да цртате и да ги користите виџетите.",
        ph_bg_path: "Патека до датотека или веб-адреса",
        ph_city: "Пр.: Скопје",
        ph_shortcut_name: "Пр.: YouTube",
        ph_shortcut_path: "Пр.: https://youtube.com",
        ph_icon: "Пр.: https://... (опционално)",
        ph_event: "Пр.: Состанок",
        tab_home_title: "NilTab",
        tab_custom_tabs: "Јазичиња",
        lbl_tabs_settings_title: "Распоред на јазичиња и почетно ново јазиче",
        lbl_tabs_settings_desc: "Додадете веб-страници на горната лента и изберете која ќе се отвора стандардно на секое ново јазиче.",
        lbl_default_tab: "Стандарден екран за ново јазиче",
        lbl_tbl_url: "URL",
        lbl_add_tab_btn: "+ Додај ново јазиче",
        lbl_add_tab_title: "Додај ново јазиче",
        lbl_edit_tab_title: "Уреди јазиче",
        lbl_tab_name: "Име на јазиче",
        lbl_tab_url: "Веб-адреса (URL)",
        ph_tab_name: "Пр.: Morning Brief",
        ph_tab_url: "https://claude.ai/artifact/...",
        lbl_tab_set_default: "Постави како главно ново јазиче",
        lbl_tab_is_default: "Главно ново јазиче",
        lbl_tab_make_default: "Постави како главно ново јазиче",
        lbl_tab_edit: "Уреди јазиче",
        lbl_tab_delete: "Отстрани јазиче",
        lbl_tab_reload: "Освежи страница",
        lbl_tab_open_external: "Отвори во прелистувач",
        lbl_tab_invalid_url: "Внесете валидна http:// или https:// адреса.",
        lbl_tab_web_hint: "Забелешка: Некои страници можат да се вградат само преку NilTab Chrome екстензијата.",
        lbl_no_custom_tabs: "Сè уште нема додадени сопствени јазичиња.",
        lbl_dock_side: "Позиција на докот",
        lbl_dock_left: "Лев раб",
        lbl_dock_right: "Десен раб",
        lbl_dock_autohide: "Автоматски скриј док (отвори при допир на раб)",
        lbl_tab_show_hybrid: "Прикажи горна лента NilTab (Часовник, Намаз, Време)",
        lbl_hybrid_hide: "Скриј лента NilTab",
        lbl_hybrid_show: "Прикажи лента NilTab",
        ph_hybrid_search: "Брзо пребарување...",
        lbl_tab_native_mode: "Најавен режим (Отвори директно со NilTab лента)",
        lbl_tab_switch_native: "Префрли во најавен режим",
        lbl_tab_switch_iframe: "Префрли во вграден режим (Iframe)",
        lbl_tab_url2: "URL на 2. страница (Поделен екран — опционално)",
        ph_tab_url2: "Пр.: https://youtube.com (опционално)",
        lbl_split_dir: "Насока на поделба",
        lbl_split_horizontal: "Еден до друг (Лево / Десно)",
        lbl_split_vertical: "Еден под друг (Горе / Долу)",
        lbl_split_flip: "Смени насока",
        lbl_split_swap: "Замени ги страниците",
        lbl_split_reset_hint: "Повлечи за големина · Двоен клик: 50/50",
        web_ext_title: "NilTab работи многу подобро како Chrome екстензија",
        web_ext_desc: "Моментално го отворате NilTab преку веб. За целосно искуство, инсталирајте го како Chrome / Brave екстензија:",
        web_ext_feat_1: "Се вчитува моментално и целосно локално на секое ново јазиче.",
        web_ext_feat_2: "Со Arc/Zen вертикалниот док и горната лента NilTab, секоја веб-страница може да биде почетно јазиче.",
        web_ext_feat_3: "Најавениот режим овозможува Claude, Notion и други страници да работат со вашата сесија.",
        web_ext_install_btn: "Инсталирај Chrome екстензија",
        web_ext_continue_btn: "Продолжи на веб",
        lbl_appearance_heading: "Тема и изглед",
        lbl_theme_style: "Стил на тема",
        theme_glass: "Темна",
        theme_sheer: "Темна проѕирна",
        theme_light: "Светла",
        theme_editorial: "Editorial",
        theme_oled: "OLED",
        lbl_accent_color: "Боја на акцент",
        lbl_corner_style: "Стил на агли",
        radius_balanced: "Балансиран (Препорачано)",
        radius_sharp: "Остар",
        radius_round: "Заоблен"
    }
};

// Whiteboard variables
let canvas, ctx;
let drawing = false;
let brushColor = "#ffffff";
let brushSize = 5;
let drawingHistory = [];
let drawingRedoHistory = [];
let isEraser = false;
let isTextTool = false;
let textX = 0, textY = 0;

// Voice recognition variables
let recognition;
let isListening = false;
let waveAnimationId;

// Focus mode floating clock variables
let focusInterval;
let loadedPrayers = null;
let displayedMonth = new Date().getMonth();
let displayedYear = new Date().getFullYear();

// --- IndexedDB Local File Persistence for Web Mode ---
const DB_NAME = 'NilTabDB';
const STORE_NAME = 'backgrounds';
let activeBgObjectUrl = null;

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
        request.onsuccess = (e) => resolve(e.target.result);
        request.onerror = (e) => reject(e.target.error);
    });
}

async function saveBackgroundBlob(blob) {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(blob, 'active_background');
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}

async function getBackgroundBlob() {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get('active_background');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

// Initialize when page loads (completely web native)
window.addEventListener('DOMContentLoaded', () => {
    console.log("NilTab initializing...");
    loadSettingsAndInit();
});

// --- Initialization ---
async function loadSettingsAndInit() {
    const stored = localStorage.getItem('niltab_settings') || localStorage.getItem('nilsaver_settings');
    const defaultSettings = {
        "mode": "interactive",
        "background_type": "gradient",
        "background_path": "",
        "background_blur": 0,
        "background_brightness": 80,
        "weather_enabled": true,
        "weather_city": "Izmir",
        "weather_lat": 38.4127,
        "weather_lon": 27.1384,
        "prayer_enabled": true,
        "prayer_source": "diyanet",
        "prayer_method": 13,
        "prayer_country_id": 2,
        "prayer_state_id": 540,
        "prayer_city_id": 9560,
        "prayer_city_name": "İZMİR",
        "calendar_local_events": [
            { "summary": "Örnek Etkinlik", "start": "2026-08-06T19:00:00", "end": "2026-08-06T20:00:00", "source": "Local" }
        ],
        "calendar_ical_feeds": [],
        "shortcuts": [
            { "name": "YouTube", "url": "https://youtube.com", "icon": "" },
            { "name": "Google", "url": "https://google.com", "icon": "" }
        ],
        "focus_clock_enabled": true,
        "gemini_api_key": "",
        "search_engine": "google",
        "custom_tabs": [],
        "default_tab_id": HOME_TAB_ID,
        "dock_side": "left",
        "dock_autohide": false,
        "theme": "glass",
        "accent": "blue",
        "radius": "balanced"
    };

    if (stored) {
        try {
            appSettings = JSON.parse(stored);
            // Merge defaults to ensure no fields are missing
            for (const k in defaultSettings) {
                if (appSettings[k] === undefined) {
                    appSettings[k] = defaultSettings[k];
                }
            }
        } catch (e) {
            appSettings = defaultSettings;
        }
    } else {
        appSettings = defaultSettings;
    }
    // Calendar URL sync was removed (private iCal URLs were sent to a third-party proxy).
    // Purge any URLs saved by older versions.
    if ('calendar_sync_ics' in appSettings) {
        delete appSettings.calendar_sync_ics;
        localStorage.setItem('niltab_settings', JSON.stringify(appSettings));
        localStorage.removeItem('nilsaver_settings');
    }
    // Optional URL theme preview overrides from the landing Theme Studio (applied once on initial load)
    let launchedWithThemePreview = false;
    if (!listenersReady && window.location.search) {
        try {
            const qp = new URLSearchParams(window.location.search);
            const qTheme = qp.get('theme');
            const qAccent = qp.get('accent');
            const qRadius = qp.get('radius');
            const qLang = qp.get('lang');
            const validThemes = ['glass', 'sheer', 'light', 'oled'];
            const validAccents = ['blue', 'coral', 'emerald', 'amber', 'violet', 'mono'];
            const validRadii = ['balanced', 'sharp', 'round'];
            const validLangs = ['tr', 'en', 'de', 'ru', 'mk'];
            if (qTheme && validThemes.includes(qTheme)) {
                appSettings.theme = qTheme;
                launchedWithThemePreview = true;
                if (qTheme === 'sheer' && (!appSettings.background_type || appSettings.background_type === 'gradient')) {
                    appSettings.background_type = 'image';
                    appSettings.background_path = 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=80';
                    appSettings.background_brightness = 78;
                }
            }
            if (qAccent && validAccents.includes(qAccent)) {
                appSettings.accent = qAccent;
                launchedWithThemePreview = true;
            }
            if (qRadius && validRadii.includes(qRadius)) {
                appSettings.radius = qRadius;
                launchedWithThemePreview = true;
            }
            if (qLang && validLangs.includes(qLang)) {
                appSettings.language = qLang;
            }
        } catch (_) {}
    }
    if (launchedWithThemePreview) {
        webNoticeShown = true;
    }
    initApp();
    // Listeners are attached once; later calls (settings cancel/close) only re-read settings
    // and refresh the widgets. Re-attaching them caused duplicated handlers.
    if (!listenersReady) {
        listenersReady = true;
        setupSearchBar();
        setupEventListeners();
        setupScreensaverExitRules();
    }
}

function applyThemeSettings() {
    const validThemes = ['glass', 'sheer', 'light', 'oled', 'editorial'];
    const validAccents = ['blue', 'coral', 'emerald', 'amber', 'violet', 'mono'];
    const validRadii = ['balanced', 'sharp', 'round'];

    let theme = validThemes.includes(appSettings.theme) ? appSettings.theme : 'glass';
    if (theme === 'editorial') theme = 'glass';
    const accent = validAccents.includes(appSettings.accent) ? appSettings.accent : 'blue';
    const radius = validRadii.includes(appSettings.radius) ? appSettings.radius : 'balanced';

    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-accent', accent);
    document.documentElement.setAttribute('data-radius', radius);
    document.body.classList.toggle('is-extension', IS_EXTENSION);
}

function initApp() {
    if (appSettings.language === 'ar') {
        appSettings.language = 'tr';
    }
    appSettings.language = appSettings.language || 'tr';
    applyThemeSettings();
    applyTranslations();
    if (!VOICE_ASSISTANT_ENABLED) {
        const vb = document.getElementById('btn-voice');
        if (vb) vb.style.display = 'none';
        const aiTab = document.querySelector('[data-tab="tab-ai"]');
        if (aiTab) aiTab.style.display = 'none';
    }
    displayedMonth = new Date().getMonth();
    displayedYear = new Date().getFullYear();
    applyBackground();
    initClock();
    initWeather();
    initPrayerTimes();
    initCalendar();
    initShortcuts();
    initQuoteWidget();
    initMediaController();
    initCustomTabs();

    // Show prominent Chrome Extension recommendation modal ONLY once per browser on the web
    if (!IS_EXTENSION && !webNoticeShown && localStorage.getItem('niltab_web_notice_dismissed') !== '1') {
        webNoticeShown = true;
        const webModal = document.getElementById('web-extension-notice-modal');
        if (webModal) webModal.classList.remove('hidden');
    }
    
    const activeEngine = appSettings.search_engine || 'google';
    setSearchEngine(activeEngine);

    // Auto geolocate on first website visit
    if (!localStorage.getItem('niltab_geolocated') && !localStorage.getItem('nilsaver_geolocated')) {
        localStorage.setItem('niltab_geolocated', 'true');
        requestGeolocationAndSave();
    }
}

// --- Background Renderer ---
async function applyBackground() {
    const bgContainer = document.getElementById('bg-container');
    const bgGradient = document.getElementById('bg-gradient');
    const bgImage = document.getElementById('bg-image');
    const bgVideo = document.getElementById('bg-video');
    const bgOverlay = document.getElementById('bg-overlay');

    // Deactivate all layers
    bgGradient.classList.remove('active');
    bgImage.classList.remove('active');
    bgVideo.classList.remove('active');

    // Set filter style
    const blurVal = appSettings.background_blur || 0;
    const brightnessVal = appSettings.background_brightness !== undefined ? appSettings.background_brightness : 70;
    bgOverlay.style.backdropFilter = blurVal > 0 ? `blur(${blurVal}px)` : 'none';
    bgOverlay.style.backgroundColor = `rgba(0, 0, 0, ${1 - (brightnessVal / 100)})`;

    // Revoke previous object URL if any to release memory
    if (activeBgObjectUrl) {
        URL.revokeObjectURL(activeBgObjectUrl);
        activeBgObjectUrl = null;
    }

    let finalPath = appSettings.background_path;

    if (finalPath === 'stored_local_file') {
        try {
            const blob = await getBackgroundBlob();
            if (blob) {
                activeBgObjectUrl = URL.createObjectURL(blob);
                finalPath = activeBgObjectUrl;
            } else {
                finalPath = ''; // Fallback if blob doesn't exist
            }
        } catch (err) {
            console.error("Failed to load background from IndexedDB:", err);
            finalPath = '';
        }
    }

    if (appSettings.background_type === 'image' && finalPath) {
        bgImage.src = finalPath;
        bgImage.classList.add('active');
    } else if (appSettings.background_type === 'video' && finalPath) {
        // Always pause and reset before assigning a new source
        bgVideo.pause();
        bgVideo.removeAttribute('src');
        bgVideo.load();
        bgVideo.src = finalPath;
        bgVideo.load();
        bgVideo.onerror = (e) => console.error("Video load error:", e, bgVideo.error);
        bgVideo.play().catch(e => console.warn("Video autoplay blocked:", e));
        bgVideo.classList.add('active');
    } else {
        // Gradient fallback
        bgGradient.classList.add('active');
    }
}

// --- Digital Clock ---
function initClock() {
    updateClock();
    if (!clockIntervalId) scheduleClockTick();
}

function scheduleClockTick() {
    if (clockIntervalId) clearTimeout(clockIntervalId);
    // Wake up right after the OS second boundary (+10ms avoids early-fire 1s lag)
    const delay = 1000 - (Date.now() % 1000) + 10;
    clockIntervalId = setTimeout(() => {
        updateClock();
        scheduleClockTick();
    }, delay);
}

// Date changed (midnight, or the device woke up on a new day): refresh day-dependent widgets
function onDayChanged() {
    const now = new Date();
    displayedMonth = now.getMonth();
    displayedYear = now.getFullYear();
    loadedPrayers = null;
    initPrayerTimes();
    renderCalendarGrid();
    renderUpcomingEvents();
    initQuoteWidget();
}

function updateClock() {
    const now = new Date();

    const dayKey = now.toDateString();
    if (lastDayKey !== null && dayKey !== lastDayKey) {
        lastDayKey = dayKey;
        onDayChanged();
    }
    lastDayKey = dayKey;

    // Time components
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    const hm = `${hrs}:${mins}`;

    // Update only the seconds span — do NOT touch the HM span to avoid layout jitter
    const hmEl = document.getElementById('clock-hm');
    const secsEl = document.getElementById('clock-seconds');
    if (hmEl) hmEl.textContent = hm;
    if (secsEl) secsEl.textContent = `:${secs}`;

    // Focus Mode Clock — same approach
    const focusHmEl = document.getElementById('focus-hm');
    const focusSecsEl = document.getElementById('focus-seconds');
    if (focusHmEl) focusHmEl.textContent = hm;
    if (focusSecsEl) focusSecsEl.textContent = `:${secs}`;

    // Hybrid Top Bar Clock
    const hybridHmEl = document.getElementById('hybrid-clock-hm');
    const hybridSecEl = document.getElementById('hybrid-clock-sec');
    const hybridRevealClock = document.getElementById('hybrid-reveal-clock');
    if (hybridHmEl) hybridHmEl.textContent = hm;
    if (hybridSecEl) hybridSecEl.textContent = `:${secs}`;
    if (hybridRevealClock) hybridRevealClock.textContent = hm;

    // Date — locale based on language setting
    const lang = appSettings.language || 'tr';
    const localeMap = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', mk: 'mk-MK' };
    const locale = localeMap[lang] || 'tr-TR';
    const options = { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' };
    document.getElementById('main-date').textContent = now.toLocaleDateString(locale, options);
    const hybridDateEl = document.getElementById('hybrid-date');
    if (hybridDateEl) {
        hybridDateEl.textContent = now.toLocaleDateString(locale, { day: 'numeric', month: 'short', weekday: 'short' });
    }

    // Update prayer countdown using the exact same `now` timestamp as the clock
    if (loadedPrayers) {
        updateActivePrayerTime(loadedPrayers, now);
    }
}

// --- Weather Widget ---
async function initWeather() {
    const card = document.getElementById('weather-widget');
    if (!appSettings.weather_enabled) {
        card.style.display = 'none';
        syncHybridWeather();
        if (weatherIntervalId) {
            clearInterval(weatherIntervalId);
            weatherIntervalId = null;
        }
        return;
    }
    card.style.display = 'block';

    // 5 dakikada bir otomatik yenileme (Auto refresh every 5 minutes)
    if (weatherIntervalId) {
        clearInterval(weatherIntervalId);
    }
    weatherIntervalId = setInterval(initWeather, WEATHER_UPDATE_INTERVAL);

    const city = appSettings.weather_city || 'Istanbul';
    const lat = appSettings.weather_lat || 41.0082;
    const lon = appSettings.weather_lon || 28.9784;

    document.getElementById('weather-location').textContent = city;

    try {
        // Query current conditions, hourly predictions (for details modal), and daily forecast
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`);
        if (!response.ok) throw new Error("HTTP error");
        const data = await response.json();

        lastWeatherData = data; // Keep cached for clicking forecast popup modal
        lastWeatherFetchTime = Date.now();
        const cw = data.current_weather;

        // Temperature
        document.getElementById('weather-temp').textContent = `${Math.round(cw.temperature)}°C`;

        // Code translation
        const codeMap = getWeatherCodeDetails(cw.weathercode);
        const wIconEl = document.getElementById('weather-icon');
        if (wIconEl) {
            wIconEl.dataset.iconKey = codeMap.iconKey;
            wIconEl.replaceChildren(createSvgIconEl(codeMap.iconKey, 34));
        }
        document.getElementById('weather-desc').textContent = codeMap.desc;
        syncHybridWeather();

        // Detaylı hava durumu modalı açıksa onu da anlık güncelle
        const weatherModal = document.getElementById('weather-modal');
        if (weatherModal && !weatherModal.classList.contains('hidden')) {
            renderForecastModal(lastWeatherData);
        }
    } catch (e) {
        console.error("Failed to fetch weather:", e);
        if (!lastWeatherData) {
            document.getElementById('weather-temp').textContent = '--°C';
            document.getElementById('weather-desc').textContent = T().weather_error;
        }
        syncHybridWeather();
    }
}

function syncHybridWeather() {
    const pill = document.getElementById('hybrid-weather');
    if (!pill) return;
    pill.classList.toggle('hidden', !appSettings.weather_enabled);
    if (!appSettings.weather_enabled) return;

    const iconEl = document.getElementById('hybrid-weather-icon');
    const tempEl = document.getElementById('hybrid-weather-temp');
    const cityEl = document.getElementById('hybrid-weather-city');
    const mainIcon = document.getElementById('weather-icon');
    const mainTemp = document.getElementById('weather-temp');
    const mainCity = document.getElementById('weather-location');
    if (iconEl && mainIcon) {
        const key = mainIcon.dataset.iconKey || 'w-sun';
        iconEl.dataset.iconKey = key;
        iconEl.replaceChildren(createSvgIconEl(key, 16));
    }
    if (tempEl && mainTemp) tempEl.textContent = mainTemp.textContent;
    if (cityEl && mainCity) cityEl.textContent = mainCity.textContent;
    syncExtensionStorage();
}

function getWeatherCodeDetails(code) {
    const lang = appSettings.language || 'tr';
    const codes = {
        0: { iconKey: "w-sun", tr: "Açık Gökyüzü", en: "Clear Sky", de: "Klarer Himmel", ru: "Ясно", mk: "Ведро небо" },
        1: { iconKey: "w-partly", tr: "Çoğunlukla Açık", en: "Mainly Clear", de: "Überwiegend klar", ru: "Преимущественно ясно", mk: "Главно ведро" },
        2: { iconKey: "w-partly", tr: "Parçalı Bulutlu", en: "Partly Cloudy", de: "Teilweise bewölkt", ru: "Переменная облачность", mk: "Делумно облачно" },
        3: { iconKey: "w-cloud", tr: "Bulutlu", en: "Overcast", de: "Bedeckt", ru: "Пасмурно", mk: "Облачно" },
        45: { iconKey: "w-fog", tr: "Sisli", en: "Foggy", de: "Nebelig", ru: "Туман", mk: "Магливо" },
        48: { iconKey: "w-fog", tr: "Kırağı Sisi", en: "Depositing Rime Fog", de: "Raureifnebel", ru: "Изморозь", mk: "Иње магла" },
        51: { iconKey: "w-rain", tr: "Hafif Çiseleme", en: "Light Drizzle", de: "Leichter Nieselregen", ru: "Легкая морось", mk: "Слаб росеж" },
        53: { iconKey: "w-rain", tr: "Orta Çiseleme", en: "Moderate Drizzle", de: "Mäßiger Nieselregen", ru: "Умеренная морось", mk: "Умерен росеж" },
        55: { iconKey: "w-rain", tr: "Yoğun Çiseleme", en: "Dense Drizzle", de: "Dichter Nieselregen", ru: "Густая морось", mk: "Густ росеж" },
        61: { iconKey: "w-rain", tr: "Hafif Yağmur", en: "Slight Rain", de: "Leichter Regen", ru: "Небольшой дождь", mk: "Слаб дожд" },
        63: { iconKey: "w-rain", tr: "Yağmurlu", en: "Rainy", de: "Regnerisch", ru: "Дождь", mk: "Дождливо" },
        65: { iconKey: "w-rain", tr: "Şiddetli Yağmur", en: "Heavy Rain", de: "Starker Regen", ru: "Сильный дождь", mk: "Силен дожд" },
        71: { iconKey: "w-snow", tr: "Hafif Kar", en: "Slight Snow", de: "Leichter Schneefall", ru: "Небольшой снег", mk: "Слаб снег" },
        73: { iconKey: "w-snow", tr: "Kar Yağışlı", en: "Snowy", de: "Schneefall", ru: "Снегопад", mk: "Снежно" },
        75: { iconKey: "w-snow", tr: "Yoğun Kar", en: "Heavy Snow", de: "Starker Schneefall", ru: "Сильный снегопад", mk: "Силен снег" },
        80: { iconKey: "w-rain", tr: "Hafif Sağanak", en: "Slight Rain Shower", de: "Leichte Regenschauer", ru: "Слабый ливень", mk: "Слаб пороен дожд" },
        81: { iconKey: "w-rain", tr: "Sağanak Yağış", en: "Rain Showers", de: "Regenschauer", ru: "Ливень", mk: "Пороен дожд" },
        82: { iconKey: "w-rain", tr: "Şiddetli Sağanak", en: "Heavy Rain Showers", de: "Starke Regenschauer", ru: "Сильный ливень", mk: "Силен пороен дожд" },
        95: { iconKey: "w-storm", tr: "Fırtına", en: "Thunderstorm", de: "Gewitter", ru: "Гроза", mk: "Грмотевична бура" },
        96: { iconKey: "w-storm", tr: "Dolu Fırtınası", en: "Thunderstorm with Hail", de: "Gewitter mit Hagel", ru: "Гроза с градом", mk: "Бура со град" },
        99: { iconKey: "w-storm", tr: "Şiddetli Fırtına", en: "Heavy Thunderstorm", de: "Schweres Gewitter", ru: "Сильная гроза", mk: "Силна грмотевична бура" }
    };
    const c = codes[code] || { iconKey: "w-partly", tr: "Bulutlu", en: "Cloudy", de: "Bewölkt", ru: "Облачно", mk: "Облачно" };
    return { iconKey: c.iconKey, desc: c[lang] || c.en || c.tr };
}

function togglePrayerSourceUI(source) {
    const diyanetGroup = document.getElementById('diyanet-selectors-group');
    const aladhanGroup = document.getElementById('aladhan-selectors-group');
    if (!diyanetGroup || !aladhanGroup) return;
    if (source === 'diyanet') {
        diyanetGroup.classList.remove('hidden');
        aladhanGroup.classList.add('hidden');
    } else {
        diyanetGroup.classList.add('hidden');
        aladhanGroup.classList.remove('hidden');
    }
}

// --- Diyanet API Helper & Caching ---
const DIYANET_API_BASE = "https://nilsaver.abdullahnil.com";

async function fetchDiyanet(endpoint) {
    const cacheKey = `diyanet_cache_${endpoint.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
        try {
            const parsed = JSON.parse(cached);
            if (endpoint.includes('/api/Place') && (Date.now() - parsed.timestamp < 30 * 24 * 60 * 60 * 1000)) {
                return parsed.data;
            }
        } catch (e) {}
    }

    const response = await fetch(`${DIYANET_API_BASE}${endpoint}`);

    if (!response.ok) {
        throw new Error(`Diyanet request failed for ${endpoint}: ${response.status}`);
    }

    const res = await response.json();
    if (!res.success) {
        throw new Error(res.message || `Diyanet request failed for ${endpoint}`);
    }

    if (endpoint.includes('/api/Place')) {
        localStorage.setItem(cacheKey, JSON.stringify({
            timestamp: Date.now(),
            data: res.data
        }));
    }

    return res.data;
}

async function initSettingsPrayerDropdowns() {
    const countrySelect = document.getElementById('setting-prayer-country');
    const stateSelect = document.getElementById('setting-prayer-state');
    const citySelect = document.getElementById('setting-prayer-city');

    if (!countrySelect || !stateSelect || !citySelect) return;

    setSelectOptions(countrySelect, [{ value: '', label: T().loading }]);
    setSelectOptions(stateSelect, [{ value: '', label: T().select_country_first }]);
    stateSelect.disabled = true;
    setSelectOptions(citySelect, [{ value: '', label: T().select_state_first }]);
    citySelect.disabled = true;

    try {
        const countries = await fetchDiyanet('/api/Place/Countries');
        setSelectOptions(countrySelect, countries.map(c => ({ value: c.id, label: c.name })));
        
        const savedCountryId = appSettings.prayer_country_id || 2;
        countrySelect.value = savedCountryId;

        await loadStatesForCountry(savedCountryId);
    } catch (e) {
        console.error("Failed to load countries:", e);
        setSelectOptions(countrySelect, [{ value: '', label: T().error_occurred }]);
    }
}

async function loadStatesForCountry(countryId) {
    const stateSelect = document.getElementById('setting-prayer-state');
    const citySelect = document.getElementById('setting-prayer-city');
    if (!stateSelect) return;

    setSelectOptions(stateSelect, [{ value: '', label: T().loading }]);
    stateSelect.disabled = true;
    if (citySelect) {
        setSelectOptions(citySelect, [{ value: '', label: T().select_state_first }]);
        citySelect.disabled = true;
    }

    try {
        const states = await fetchDiyanet(`/api/Place/States/${countryId}`);
        if (states && states.length > 0) {
            setSelectOptions(stateSelect, states.map(s => ({ value: s.id, label: s.name })));
            stateSelect.disabled = false;

            const savedStateId = appSettings.prayer_state_id;
            if (savedStateId && appSettings.prayer_country_id === countryId) {
                stateSelect.value = savedStateId;
                await loadCitiesForState(savedStateId);
            } else {
                stateSelect.value = states[0].id;
                await loadCitiesForState(states[0].id);
            }
        } else {
            setSelectOptions(stateSelect, [{ value: '', label: T().no_states }]);
        }
    } catch (e) {
        console.error("Failed to load states:", e);
        setSelectOptions(stateSelect, [{ value: '', label: T().error_occurred }]);
    }
}

async function loadCitiesForState(stateId) {
    const citySelect = document.getElementById('setting-prayer-city');
    if (!citySelect) return;

    setSelectOptions(citySelect, [{ value: '', label: T().loading }]);
    citySelect.disabled = true;

    try {
        const cities = await fetchDiyanet(`/api/Place/Cities/${stateId}`);
        if (cities && cities.length > 0) {
            setSelectOptions(citySelect, cities.map(c => ({ value: c.id, label: c.name })));
            citySelect.disabled = false;

            const savedCityId = appSettings.prayer_city_id;
            if (savedCityId && appSettings.prayer_state_id === stateId) {
                citySelect.value = savedCityId;
            } else {
                citySelect.value = cities[0].id;
            }
        } else {
            setSelectOptions(citySelect, [{ value: '', label: T().no_cities }]);
        }
    } catch (e) {
        console.error("Failed to load cities:", e);
        setSelectOptions(citySelect, [{ value: '', label: T().error_occurred }]);
    }
}

function getFormattedTodayDate() {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${day}.${month}.${year}`;
}

// --- Prayer Times Widget ---
async function initPrayerTimes() {
    if (prayerRetryTimer) { clearTimeout(prayerRetryTimer); prayerRetryTimer = null; }
    const card = document.getElementById('prayer-widget');
    const hybridPrayer = document.getElementById('hybrid-prayer');
    if (!appSettings.prayer_enabled) {
        card.style.display = 'none';
        if (hybridPrayer) hybridPrayer.classList.add('hidden');
        return;
    }
    card.style.display = 'block';
    if (hybridPrayer) hybridPrayer.classList.remove('hidden');

    const source = appSettings.prayer_source || 'diyanet';

    if (source === 'diyanet') {
        const cityId = appSettings.prayer_city_id || 9560;
        const cityName = appSettings.prayer_city_name || appSettings.weather_city || 'İzmir';
        const cityEl = document.getElementById('prayer-city');
        if (cityEl) {
            cityEl.textContent = cityName;
            cityEl.title = T().prayer_diyanet_title;
        }

        try {
            let timesData = null;
            const cacheKey = `diyanet_prayer_times_${cityId}`;
            const cached = localStorage.getItem(cacheKey);
            
            if (cached) {
                try {
                    const parsed = JSON.parse(cached);
                    if (parsed && parsed.times && parsed.times.length > 0) {
                        const todayStr = getFormattedTodayDate();
                        const todayEntry = parsed.times.find(t => t.gregorianDateShort === todayStr);
                        if (todayEntry) {
                            timesData = parsed.times;
                        }
                    }
                } catch (e) {
                    console.error("Error reading prayer times cache:", e);
                }
            }
            
            if (!timesData) {
                console.log(`Cache miss for prayer times of city ${cityId}. Fetching from Diyanet API...`);
                timesData = await fetchDiyanet(`/api/PrayerTime/Monthly/${cityId}`);
                localStorage.setItem(cacheKey, JSON.stringify({
                    timestamp: Date.now(),
                    cityId: cityId,
                    times: timesData
                }));
            }
            
            const todayStr = getFormattedTodayDate();
            const todayEntry = timesData.find(t => t.gregorianDateShort === todayStr);
            
            if (!todayEntry) {
                throw new Error(`No prayer time found for today (${todayStr}) in Diyanet response.`);
            }
            
            const prayers = {
                imsak: todayEntry.fajr,
                gunes: todayEntry.sunrise,
                ogle: todayEntry.dhuhr,
                ikindi: todayEntry.asr,
                aksam: todayEntry.maghrib,
                yatsi: todayEntry.isha
            };

            for (const [id, val] of Object.entries(prayers)) {
                const el = document.querySelector(`#pt-${id} .pt-val`);
                if (el) el.textContent = val;
            }

            loadedPrayers = prayers;
            updateActivePrayerTime(prayers);
            syncExtensionStorage();
        } catch (e) {
            console.warn("Diyanet prayer times unavailable, falling back to Aladhan:", e);
            const fallbackOk = await loadAladhanPrayerTimes(true);
            if (!fallbackOk) {
                document.getElementById('prayer-next').textContent = T().no_prayer;
            }
            prayerRetryTimer = setTimeout(initPrayerTimes, 5 * 60 * 1000);
        }
    } else {
        const ok = await loadAladhanPrayerTimes(false);
        if (!ok) {
            prayerRetryTimer = setTimeout(initPrayerTimes, 5 * 60 * 1000);
        }
    }
}

async function loadAladhanPrayerTimes(isFallback) {
    const city = appSettings.weather_city || 'Istanbul';
    const lat = appSettings.weather_lat || 41.0082;
    const lon = appSettings.weather_lon || 28.9784;
    const method = appSettings.prayer_method || 13;

    const cityEl = document.getElementById('prayer-city');
    if (cityEl) {
        cityEl.textContent = `${city} (${T().prayer_calc_suffix})`;
        cityEl.title = T().lbl_aladhan_warning;
    }

    try {
        // Ask for today's local date explicitly (without it the API picks "today" itself)
        const today = getFormattedTodayDate().replace(/\./g, '-');
        const response = await fetch(`https://api.aladhan.com/v1/timings/${today}?latitude=${lat}&longitude=${lon}&method=${method}`);
        if (!response.ok) throw new Error("HTTP error");
        const data = await response.json();
        const timings = data.data.timings;

        const prayers = {
            imsak: timings.Fajr,
            gunes: timings.Sunrise,
            ogle: timings.Dhuhr,
            ikindi: timings.Asr,
            aksam: timings.Maghrib,
            yatsi: timings.Isha
        };

        for (const [id, val] of Object.entries(prayers)) {
            const el = document.querySelector(`#pt-${id} .pt-val`);
            if (el) el.textContent = val;
        }

        loadedPrayers = prayers;
        updateActivePrayerTime(prayers);
        syncExtensionStorage();
        return true;
    } catch (e) {
        if (!isFallback) {
            console.error("Failed to fetch Aladhan prayer times:", e);
            document.getElementById('prayer-next').textContent = T().no_prayer;
        }
        return false;
    }
}

function updateActivePrayerTime(prayers, nowOverride) {
    if (!prayers) return;
    const now = nowOverride || new Date();
    const currTimeSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const lang = appSettings.language || 'tr';
    const t = i18n[lang] || i18n.tr;

    function toSeconds(tStr) {
        const parts = tStr.split(':');
        return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60;
    }

    const times = [
        { name: t.imsak, id: "imsak", sec: toSeconds(prayers.imsak) },
        { name: t.gunes, id: "gunes", sec: toSeconds(prayers.gunes) },
        { name: t.ogle, id: "ogle", sec: toSeconds(prayers.ogle) },
        { name: t.ikindi, id: "ikindi", sec: toSeconds(prayers.ikindi) },
        { name: t.aksam, id: "aksam", sec: toSeconds(prayers.aksam) },
        { name: t.yatsi, id: "yatsi", sec: toSeconds(prayers.yatsi) }
    ];

    // Remove active styles & sync hybrid prayer strip values
    times.forEach(item => {
        const el = document.getElementById(`pt-${item.id}`);
        if (el) el.classList.remove('active');
        const hEl = document.getElementById(`hpt-${item.id}`);
        if (hEl) {
            hEl.classList.remove('active');
            const hVal = hEl.querySelector('.hpt-val');
            if (hVal && prayers[item.id]) hVal.textContent = prayers[item.id];
        }
    });

    let activeIdx = 5; // Default to Yatsı if none matches
    let nextIdx = 0;

    for (let i = 0; i < 5; i++) {
        if (currTimeSec >= times[i].sec && currTimeSec < times[i + 1].sec) {
            activeIdx = i;
            nextIdx = i + 1;
            break;
        }
    }

    if (activeIdx === 5) {
        nextIdx = 0; // Next is Fajr tomorrow
    }

    // Mark current active
    const activeEl = document.getElementById(`pt-${times[activeIdx].id}`);
    if (activeEl) activeEl.classList.add('active');
    const activeHybridEl = document.getElementById(`hpt-${times[activeIdx].id}`);
    if (activeHybridEl) activeHybridEl.classList.add('active');

    // Calculate exact remaining seconds using millisecond delta (matches OS/Waybar floor countdown)
    const nextParts = String(prayers[times[nextIdx].id] || '00:00').split(':');
    const targetDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        parseInt(nextParts[0], 10) || 0,
        parseInt(nextParts[1], 10) || 0,
        0,
        0
    );
    if (targetDate.getTime() <= now.getTime()) {
        targetDate.setDate(targetDate.getDate() + 1);
    }
    const diff = Math.max(0, Math.floor((targetDate.getTime() - now.getTime()) / 1000));

    const diffHrs = Math.floor(diff / 3600);
    const diffMins = Math.floor((diff % 3600) / 60);
    const diffSecs = diff % 60;

    let countdownStr = "";
    if (diffHrs > 0) countdownStr += `${diffHrs}${t.hours} `;
    if (diffMins > 0 || diffHrs > 0) countdownStr += `${String(diffMins).padStart(2, '0')}${t.minutes} `;
    countdownStr += `${String(diffSecs).padStart(2, '0')}${t.seconds}`;

    const nextPrayerName = times[nextIdx].name;
    const template = t.countdown_template || "{time} remaining until {name}";
    const formattedCountdown = template
        .replace('{name}', nextPrayerName)
        .replace('{time}', countdownStr);

    document.getElementById('prayer-next').textContent = formattedCountdown;
    const hybridNext = document.getElementById('hybrid-prayer-next');
    if (hybridNext) hybridNext.textContent = formattedCountdown;
}

// --- Günün Ayeti / Hadisi Widget ---
let currentQuoteIndex = 0;

const inspirationalQuotes = [
    {
        type: "Ayet",
        text_tr: "Şüphesiz güçlükle beraber bir kolaylık vardır.",
        source_tr: "İnşirah, 5",
        text_en: "Indeed, with hardship comes ease.",
        source_en: "Ash-Sharh 94:5",
        text_de: "Gewiss, mit der Erschwernis kommt Erleichterung.",
        source_de: "Asch-Scharh 94:5",
        text_ru: "Воистину, за тяготой наступает облегчение.",
        source_ru: "Аш-Шарх 94:5",
        text_mk: "Навистина, со тешкотијата доаѓа и олеснување.",
        source_mk: "Еш-Шерх 94:5"
    },
    {
        type: "Ayet",
        text_tr: "Rabbim! Göğsümü genişlet, işimi bana kolaylaştır.",
        source_tr: "Tâhâ, 25-26",
        text_en: "My Lord, expand for me my chest and ease for me my task.",
        source_en: "Ta-Ha 20:25-26",
        text_de: "Mein Herr, weite mir meine Brust und erleichtere mir meine Angelegenheit.",
        source_de: "Ta-Ha 20:25-26",
        text_ru: "Господи! Раскрой для меня мою грудь и облегчи мою задачу.",
        source_ru: "Та Ха 20:25-26",
        text_mk: "Господару мој, прошири ми ги градите и олесни ми ја задачата.",
        source_mk: "Та-Ха 20:25-26"
    },
    {
        type: "Hadis",
        text_tr: "Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.",
        source_tr: "Buhârî, İlim 11",
        text_en: "Make things easy and do not make them difficult; give glad tidings and do not drive people away.",
        source_en: "Sahih al-Bukhari 69",
        text_de: "Macht es leicht und macht es nicht schwer; verkündet frohe Botschaft und schreckt nicht ab.",
        source_de: "Sahih al-Buchari 69",
        text_ru: "Облегчайте, а не усложняйте; радуйте, а не отталкивайте.",
        source_ru: "Сахих аль-Бухари 69",
        text_mk: "Олеснувајте, а не отежнувајте; радувајте, а не одбивајте.",
        source_mk: "Сахих ел-Бухари 69"
    },
    {
        type: "Ayet",
        text_tr: "Bana dua edin, duanızı kabul edeyim.",
        source_tr: "Mü'min, 60",
        text_en: "Call upon Me; I will respond to you.",
        source_en: "Ghafir 40:60",
        text_de: "Ruft Mich an, so erhöre Ich euch.",
        source_de: "Ghafir 40:60",
        text_ru: "Взывайте ко Мне, и Я отвечу вам.",
        source_ru: "Гафир 40:60",
        text_mk: "Молете Ми се, и Јас ќе ви одговорам.",
        source_mk: "Гафир 40:60"
    },
    {
        type: "Hadis",
        text_tr: "İki nimet vardır ki insanların çoğu onlarda aldanmıştır: sağlık ve boş vakit.",
        source_tr: "Buhârî, Rikāk 1",
        text_en: "There are two blessings in which many people are at a loss: health and free time.",
        source_en: "Sahih al-Bukhari 6412",
        text_de: "Zwei Gaben gibt es, bei denen viele Menschen im Nachteil sind: Gesundheit und freie Zeit.",
        source_de: "Sahih al-Buchari 6412",
        text_ru: "Есть две милости, в отношении которых многие люди обмануты: здоровье и свободное время.",
        source_ru: "Сахих аль-Бухари 6412",
        text_mk: "Има две благодати во кои многу луѓе се на загуба: здравјето и слободното време.",
        source_mk: "Сахих ел-Бухари 6412"
    },
    {
        type: "Ayet",
        text_tr: "Şüphesiz Allah sabredenlerle beraberdir.",
        source_tr: "Bakara, 153",
        text_en: "Indeed, Allah is with the patient.",
        source_en: "Al-Baqarah 2:153",
        text_de: "Gewiss, Allah ist mit den Standhaften.",
        source_de: "Al-Baqara 2:153",
        text_ru: "Воистину, Аллах — с терпеливыми.",
        source_ru: "Аль-Бакара 2:153",
        text_mk: "Навистина, Аллах е со трпеливите.",
        source_mk: "Ел-Бекаре 2:153"
    },
    {
        type: "Hadis",
        text_tr: "Hayra vesile olan, onu yapan gibidir.",
        source_tr: "Tirmizî, İlim 14",
        text_en: "The one who guides to good is like the one who does it.",
        source_en: "Jami at-Tirmidhi 2670",
        text_de: "Wer zum Guten hinführt, ist wie derjenige, der es tut.",
        source_de: "Dschami at-Tirmidhi 2670",
        text_ru: "Указавший на благое подобен совершившему его.",
        source_ru: "Ат-Тирмизи 2670",
        text_mk: "Оној што упатува кон добро е како оној што го прави.",
        source_mk: "Ет-Тирмизи 2670"
    },
    {
        type: "Ayet",
        text_tr: "Nerede olursanız olun, O sizinle beraberdir.",
        source_tr: "Hadîd, 4",
        text_en: "And He is with you wherever you are.",
        source_en: "Al-Hadid 57:4",
        text_de: "Und Er ist mit euch, wo immer ihr seid.",
        source_de: "Al-Hadid 57:4",
        text_ru: "Он с вами, где бы вы ни были.",
        source_ru: "Аль-Хадид 57:4",
        text_mk: "И Тој е со вас каде и да сте.",
        source_mk: "Ел-Хадид 57:4"
    },
    {
        type: "Hadis",
        text_tr: "Müslüman, dilinden ve elinden Müslümanların emin olduğu kimsedir.",
        source_tr: "Buhârî, İman 4",
        text_en: "A Muslim is the one from whose tongue and hand the Muslims are safe.",
        source_en: "Sahih al-Bukhari 10",
        text_de: "Der Muslim ist derjenige, vor dessen Zunge und Hand die Muslime sicher sind.",
        source_de: "Sahih al-Buchari 10",
        text_ru: "Мусульманин — тот, от языка и рук которого защищены мусульмане.",
        source_ru: "Сахих аль-Бухари 10",
        text_mk: "Муслиман е оној од чиј јазик и рака муслиманите се безбедни.",
        source_mk: "Сахих ел-Бухари 10"
    },
    {
        type: "Ayet",
        text_tr: "Şüphesiz Allah adaleti, iyilik yapmayı ve akrabaya yardım etmeyi emreder.",
        source_tr: "Nahl, 90",
        text_en: "Indeed, Allah orders justice and good conduct and giving to relatives.",
        source_en: "An-Nahl 16:90",
        text_de: "Gewiss, Allah gebietet Gerechtigkeit, gütiges Handeln und Zuwendung an die Verwandten.",
        source_de: "An-Nahl 16:90",
        text_ru: "Воистину, Аллах повелевает соблюдать справедливость, творить добро и одаривать родственников.",
        source_ru: "Ан-Нахль 16:90",
        text_mk: "Навистина, Аллах наредува правичност, добрина и помагање на роднините.",
        source_mk: "Ен-Нахл 16:90"
    },
    {
        type: "Hadis",
        text_tr: "Komşusu açken tok yatan kimse (kâmil) mümin değildir.",
        source_tr: "Buhârî, el-Edebü'l-müfred 112",
        text_en: "He is not a believer whose stomach is filled while his neighbor goes hungry.",
        source_en: "Al-Adab al-Mufrad 112",
        text_de: "Der ist kein Gläubiger, der satt ist, während sein Nachbar hungert.",
        source_de: "Al-Adab al-Mufrad 112",
        text_ru: "Не является верующим тот, кто насыщается, когда его сосед голоден.",
        source_ru: "Аль-Адаб аль-Муфрад 112",
        text_mk: "Не е верник оној што е сит, додека неговиот сосед е гладен.",
        source_mk: "Ел-Адаб ел-Муфрад 112"
    },
    {
        type: "Ayet",
        text_tr: "Allah sana bir hayır dilerse, O'nun lütfunu geri çevirecek kimse yoktur.",
        source_tr: "Yûnus, 107",
        text_en: "And if He intends for you good, then there is no repeller of His bounty.",
        source_en: "Yunus 10:107",
        text_de: "Und wenn Er dir Gutes will, so kann niemand Seine Huld zurückweisen.",
        source_de: "Yunus 10:107",
        text_ru: "Если же Он пожелает тебе добра, то никто не отвратит Его милости.",
        source_ru: "Юнус 10:107",
        text_mk: "А ако Тој ти посака добро, никој не може да ја одврати Неговата благодат.",
        source_mk: "Јунус 10:107"
    },
    {
        type: "Hadis",
        text_tr: "Sizin en hayırlılarınız, ahlakı en güzel olanlarınızdır.",
        source_tr: "Buhârî, Edeb 38",
        text_en: "The best among you are those who have the best character.",
        source_en: "Sahih al-Bukhari 6035",
        text_de: "Die Besten unter euch sind diejenigen mit dem besten Charakter.",
        source_de: "Sahih al-Buchari 6035",
        text_ru: "Лучшие из вас — те, чей нрав наилучший.",
        source_ru: "Сахих аль-Бухари 6035",
        text_mk: "Најдобрите меѓу вас се оние со најубав карактер.",
        source_mk: "Сахих ел-Бухари 6035"
    },
    {
        type: "Ayet",
        text_tr: "Allah hiç kimseye gücünün yeteceğinden fazlasını yüklemez.",
        source_tr: "Bakara, 286",
        text_en: "Allah does not burden a soul beyond that it can bear.",
        source_en: "Al-Baqarah 2:286",
        text_de: "Allah erlegt keiner Seele mehr auf, als sie zu leisten vermag.",
        source_de: "Al-Baqara 2:286",
        text_ru: "Аллах не возлагает на душу сверх её возможностей.",
        source_ru: "Аль-Бакара 2:286",
        text_mk: "Аллах не товари ниту една душа повеќе отколку што може да поднесе.",
        source_mk: "Ел-Бекаре 2:286"
    }
];

// "Of the day": the same item all day for everyone, the next one after midnight
function initQuoteWidget() {
    const now = new Date();
    const dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    currentQuoteIndex = dayNumber % inspirationalQuotes.length;
    renderQuoteWidget();
}

function renderQuoteWidget() {
    const quote = inspirationalQuotes[currentQuoteIndex] || inspirationalQuotes[0];
    const lang = appSettings.language || 'tr';
    const t = i18n[lang] || i18n.tr;

    const titleStr = quote.type === 'Ayet' ? t.quote_verse : t.quote_hadith;
    const textStr = quote['text_' + lang] || quote.text_en || quote.text_tr;
    const sourceStr = quote['source_' + lang] || quote.source_en || quote.source_tr;

    const typeEl = document.getElementById('quote-type');
    const textEl = document.getElementById('quote-text');
    const sourceEl = document.getElementById('quote-source');

    if (typeEl) typeEl.textContent = titleStr;
    if (textEl) textEl.textContent = `"${textStr}"`;
    if (sourceEl) sourceEl.textContent = `— ${sourceStr}`;
}

// --- Media Controller ---
function initMediaController() {
    const widget = document.getElementById('media-widget');
    if (widget) {
        widget.style.display = 'none';
    }
}

async function triggerMediaAction(action) {
    // Media controls not active in pure web site mode
}

async function updateMediaStatus() {
    // Media status not queried in pure web site mode
}

function updatePlayPauseIcon(isPlaying) {
    const btn = document.getElementById('btn-media-play');
    if (!btn) return;
    if (isPlaying) {
        btn.innerHTML = `<svg id="svg-pause-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="4" width="4" height="16" fill="currentColor"/><rect x="6" y="4" width="4" height="16" fill="currentColor"/></svg>`;
    } else {
        btn.innerHTML = `<svg id="svg-play-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
    }
}

function applyTranslations() {
    const lang = appSettings.language || 'tr';
    const t = i18n[lang] || i18n.tr;

    // Set text direction (LTR since Arabic was removed)
    document.documentElement.dir = 'ltr';

    // Replace data-i18n tags
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) {
            if (el.tagName === 'INPUT' && el.hasAttribute('placeholder')) {
                el.placeholder = t[key];
            } else if (el.tagName === 'OPTION') {
                el.textContent = t[key];
            } else {
                el.textContent = t[key];
            }
        }
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const v = t[el.getAttribute('data-i18n-title')];
        if (v) el.title = v;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const v = t[el.getAttribute('data-i18n-placeholder')];
        if (v) el.placeholder = v;
    });
    document.documentElement.lang = lang;

    // Sidebar titles
    const shortcutsTitle = document.getElementById('shortcuts-title-lbl');
    if (shortcutsTitle) shortcutsTitle.textContent = t.shortcuts;
    const weatherTitle = document.getElementById('weather-title-lbl');
    if (weatherTitle) weatherTitle.textContent = t.weather;
    const prayerTitle = document.getElementById('prayer-title-lbl');
    if (prayerTitle) prayerTitle.textContent = t.prayer;

    // Control bar titles
    const btnFocus = document.getElementById('btn-focus');
    if (btnFocus) btnFocus.title = t.focus_btn;
    const btnBoard = document.getElementById('btn-board');
    if (btnBoard) btnBoard.title = t.board_btn;
    const btnVoice = document.getElementById('btn-voice');
    if (btnVoice) btnVoice.title = t.voice_btn;
    const btnSettings = document.getElementById('btn-settings');
    if (btnSettings) btnSettings.title = t.settings_btn;
    const btnExit = document.getElementById('btn-exit');
    if (btnExit) btnExit.title = 'abdullahnil.com';
    const btnFsEl = document.getElementById('btn-fullscreen');
    if (btnFsEl) btnFsEl.title = t.fullscreen_btn || 'Fullscreen';

    // Whiteboard actions (minimal SVG icons)
    const paintButtons = [
        ['btn-paint-back', 'arrow-left', t.tb_exit, t.tb_exit_title],
        ['btn-paint-text', 'type', t.lbl_tb_text, t.lbl_tb_text],
        ['btn-paint-eraser', 'eraser', t.lbl_tb_eraser, t.lbl_tb_eraser],
        ['btn-paint-undo', 'undo', t.lbl_tb_undo, t.lbl_tb_undo],
        ['btn-paint-clear', 'trash', t.lbl_tb_clear, t.lbl_tb_clear],
        ['btn-paint-save', 'save', t.lbl_tb_save, t.lbl_tb_save]
    ];
    paintButtons.forEach(([id, iconName, label, title]) => {
        const b = document.getElementById(id);
        if (b) {
            const lblSpan = document.createElement('span');
            lblSpan.textContent = label || '';
            b.replaceChildren(createSvgIconEl(iconName, 14), lblSpan);
            b.title = title;
        }
    });
    const brushLbl = document.getElementById('brush-size-lbl');
    if (brushLbl) brushLbl.textContent = `${t.lbl_tb_brush}:`;

    // Settings navigation links (preserve SVG icons inside .tab-btn)
    const setTabLabel = (tabId, text) => {
        const btn = document.querySelector(`[data-tab="${tabId}"]`);
        if (!btn || !text) return;
        const lbl = btn.querySelector('.tab-btn-label');
        if (lbl) lbl.textContent = text;
        else btn.textContent = text;
    };
    setTabLabel('tab-general', t.tab_general);
    setTabLabel('tab-custom-tabs', t.tab_custom_tabs);
    setTabLabel('tab-bg', t.tab_bg);
    setTabLabel('tab-widgets', t.tab_widgets);
    setTabLabel('tab-shortcuts', t.tab_shortcuts);
    setTabLabel('tab-calendar', t.tab_calendar);
    setTabLabel('tab-ai', t.tab_ai);

    const activeSettingsBtn = document.querySelector('.settings-tabs .tab-btn.active');
    const activeSettingsTitle = document.getElementById('settings-active-title');
    if (activeSettingsBtn && activeSettingsTitle) {
        const lbl = activeSettingsBtn.querySelector('.tab-btn-label');
        activeSettingsTitle.textContent = lbl ? lbl.textContent : activeSettingsBtn.textContent;
    }

    // Focus info
    const focusInst = document.querySelector('.focus-instructions');
    if (focusInst) focusInst.textContent = t.focus_exit_info;

    // Calendar weekdays header localization (Monday to Sunday)
    const weekdaysEl = document.querySelector('.calendar-weekdays');
    if (weekdaysEl) {
        if (lang === 'en') {
            weekdaysEl.innerHTML = '<span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span>';
        } else if (lang === 'de') {
            weekdaysEl.innerHTML = '<span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span>';
        } else if (lang === 'ru') {
            weekdaysEl.innerHTML = '<span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span>';
        } else if (lang === 'mk') {
            weekdaysEl.innerHTML = '<span>По</span><span>Вт</span><span>Ср</span><span>Че</span><span>Пе</span><span>Са</span><span>Не</span>';
        } else {
            weekdaysEl.innerHTML = '<span>Pt</span><span>Sa</span><span>Ça</span><span>Pe</span><span>Cu</span><span>Ct</span><span>Pz</span>';
        }
    }

    // Refresh quote display with current language
    renderQuoteWidget();

    // Refresh calendar month and events if already rendered
    renderCalendarGrid();
    renderUpcomingEvents();

    // Refresh search engine placeholder
    setSearchEngine(appSettings.search_engine || 'google');

    // Refresh presets display
    renderBackgroundPresets();

    // Refresh prayer times countdown if available
    if (loadedPrayers) {
        updateActivePrayerTime(loadedPrayers);
    }
}

function renderForecastModal(data) {
    if (!data) return;
    const lang = appSettings.language || 'tr';
    const t = i18n[lang] || i18n.tr;
    const localeMap = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', mk: 'mk-MK' };
    const locale = localeMap[lang] || 'tr-TR';

    // General titles
    document.getElementById('forecast-modal-title').textContent = `${t.lbl_weather_forecast} (${appSettings.weather_city || 'Istanbul'})`;
    document.getElementById('forecast-hourly-title').textContent = t.lbl_hourly;
    document.getElementById('forecast-daily-title').textContent = t.lbl_daily;
    document.getElementById('forecast-city-input').placeholder = t.lbl_weather_city;
    document.getElementById('btn-forecast-search').textContent = t.lbl_weather_search.split(' ')[0]; // "Ara" / "Search"
    document.getElementById('btn-forecast-gps').textContent = t.lbl_gps_auto;

    // Render Hourly predictions (next 24 hours starting now)
    const hourlyList = document.getElementById('forecast-hourly-list');
    hourlyList.innerHTML = '';
    const nowHour = new Date().getHours();

    for (let i = nowHour; i < nowHour + 24 && i < data.hourly.time.length; i++) {
        const timeStr = data.hourly.time[i];
        const date = new Date(timeStr);
        const hourFormatted = String(date.getHours()).padStart(2, '0') + ':00';
        const temp = Math.round(data.hourly.temperature_2m[i]);
        const code = data.hourly.weather_code[i];
        const wInfo = getWeatherCodeDetails(code);

        const card = document.createElement('div');
        card.className = 'forecast-hour-card';
        const timeSpan = document.createElement('span');
        timeSpan.className = 'hour-time';
        timeSpan.textContent = hourFormatted;
        const iconSpan = document.createElement('span');
        iconSpan.className = 'hour-icon';
        iconSpan.title = wInfo.desc;
        iconSpan.appendChild(createSvgIconEl(wInfo.iconKey, 20));
        const tempSpan = document.createElement('span');
        tempSpan.className = 'hour-temp';
        tempSpan.textContent = `${temp}°C`;
        card.append(timeSpan, iconSpan, tempSpan);
        hourlyList.appendChild(card);
    }

    // Render Daily forecast (next 7 days)
    const dailyList = document.getElementById('forecast-daily-list');
    dailyList.replaceChildren();

    for (let i = 0; i < 7 && i < data.daily.time.length; i++) {
        const timeStr = data.daily.time[i];
        const date = new Date(timeStr);
        let dayName = date.toLocaleDateString(locale, { weekday: 'long' });
        dayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
        if (i === 0) dayName = t.lbl_today || "Bugün";

        const maxTemp = Math.round(data.daily.temperature_2m_max[i]);
        const minTemp = Math.round(data.daily.temperature_2m_min[i]);
        const code = data.daily.weather_code[i];
        const wInfo = getWeatherCodeDetails(code);

        const row = document.createElement('div');
        row.className = 'forecast-day-row';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'day-name';
        nameSpan.textContent = dayName;
        const iconSpan = document.createElement('span');
        iconSpan.className = 'day-icon';
        iconSpan.title = wInfo.desc;
        iconSpan.appendChild(createSvgIconEl(wInfo.iconKey, 20));
        const rangeDiv = document.createElement('div');
        rangeDiv.className = 'day-temp-range';
        const maxEl = document.createElement('strong');
        maxEl.textContent = `${maxTemp}°C`;
        const minEl = document.createElement('span');
        minEl.textContent = `${minTemp}°C`;
        rangeDiv.append(maxEl, minEl);
        row.append(nameSpan, iconSpan, rangeDiv);
        dailyList.appendChild(row);
    }
}

function requestGeolocationAndSave(feedbackElId) {
    const feedbackEl = feedbackElId ? document.getElementById(feedbackElId) : null;
    const lang = appSettings.language || 'tr';
    const t = i18n[lang] || i18n.tr;

    if (feedbackEl) feedbackEl.textContent = t.gps_searching;

    if (!navigator.geolocation) {
        if (feedbackEl) feedbackEl.textContent = t.gps_not_supported;
        return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        if (feedbackEl) feedbackEl.textContent = t.gps_resolving;

        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=${lang}`);
            const data = await res.json();
            const city = data.address.city || data.address.town || data.address.village || data.address.province || (lang === 'en' ? "Location" : "Konum");

            appSettings.weather_city = city;
            appSettings.weather_lat = lat;
            appSettings.weather_lon = lon;

            if (feedbackEl) feedbackEl.textContent = `${t.gps_located}: ${city}`;

            // Save settings locally/remotely
            await saveSettingsQuietly();
            initWeather();
            initPrayerTimes();
        } catch (e) {
            // Fallback to raw coords
            appSettings.weather_city = `GPS (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
            appSettings.weather_lat = lat;
            appSettings.weather_lon = lon;
            if (feedbackEl) feedbackEl.textContent = t.gps_coord_saved;
            await saveSettingsQuietly();
            initWeather();
            initPrayerTimes();
        }
    }, (err) => {
        if (feedbackEl) feedbackEl.textContent = `${t.gps_denied}: ${err.message}`;
    });
}

// --- Shortcuts ---
// Builds the shortcut icon with DOM APIs (no innerHTML) so user-supplied values cannot inject markup.
function createShortcutIconEl(item) {
    const fallback = document.createElement('span');
    fallback.className = 'shortcut-tile-icon-emoji';
    fallback.replaceChildren(createSvgIconEl('globe', 20));

    const frag = document.createDocumentFragment();
    const pageUrl = safeHttpUrl(item.url);
    if (pageUrl) {
        const img = document.createElement('img');
        img.className = 'shortcut-tile-icon-img';
        img.src = `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(new URL(pageUrl).hostname)}`;
        fallback.style.display = 'none';
        img.addEventListener('error', () => {
            img.style.display = 'none';
            fallback.style.display = 'inline-flex';
        });
        frag.append(img, fallback);
        return frag;
    }

    const icon = String(item.icon || '').trim();
    const iconUrl = safeHttpUrl(icon);
    if (iconUrl) {
        const img = document.createElement('img');
        img.className = 'shortcut-tile-icon-img';
        img.src = iconUrl;
        return img;
    }
    if (icon) fallback.textContent = icon;
    return fallback;
}

let editingShortcutIndex = -1;

function openShortcutDialog(editIndex = -1) {
    const dialog = document.getElementById('shortcut-dialog');
    if (!dialog) return;
    const t = T();
    const list = appSettings.shortcuts || [];
    const isEdit = Number.isInteger(editIndex) && editIndex >= 0 && editIndex < list.length;
    editingShortcutIndex = isEdit ? editIndex : -1;

    const heading = dialog.querySelector('h3');
    if (heading) heading.textContent = isEdit ? t.lbl_shortcut_edit : t.lbl_shortcut_diag_title;

    const nameEl = document.getElementById('diag-shortcut-name');
    const pathEl = document.getElementById('diag-shortcut-path');
    const iconEl = document.getElementById('diag-shortcut-icon');
    if (isEdit) {
        const item = list[editIndex];
        if (nameEl) nameEl.value = item.name || '';
        if (pathEl) pathEl.value = item.url || 'https://';
        if (iconEl) iconEl.value = item.icon || '';
    } else {
        if (nameEl) nameEl.value = '';
        if (pathEl) pathEl.value = 'https://';
        if (iconEl) iconEl.value = '';
    }
    dialog.classList.remove('hidden');
    if (nameEl) nameEl.focus();
}

function moveShortcut(index, delta) {
    const list = appSettings.shortcuts || [];
    const target = index + delta;
    if (index < 0 || index >= list.length || target < 0 || target >= list.length) return;
    const tmp = list[index];
    list[index] = list[target];
    list[target] = tmp;
    saveSettingsQuietly();
    initShortcuts();
}

function deleteShortcut(index) {
    const list = appSettings.shortcuts || [];
    if (index < 0 || index >= list.length) return;
    list.splice(index, 1);
    saveSettingsQuietly();
    initShortcuts();
}

function openShortcutContextMenu(index, clientX, clientY) {
    const menu = document.getElementById('tab-context-menu');
    const list = appSettings.shortcuts || [];
    if (!menu || index < 0 || index >= list.length) return;

    closeTabContextMenu();
    const item = list[index];
    const t = T();
    const safeUrl = safeHttpUrl(item.url);
    menu.innerHTML = '';

    const addItem = (iconName, label, onClick, opts = {}) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tab-ctx-item' + (opts.danger ? ' danger' : '');
        const ico = document.createElement('span');
        ico.className = 'tab-ctx-ico';
        ico.replaceChildren(createSvgIconEl(iconName, 14));
        const txt = document.createElement('span');
        txt.textContent = label;
        btn.appendChild(ico);
        btn.appendChild(txt);
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeTabContextMenu();
            onClick();
        });
        menu.appendChild(btn);
    };

    const addSep = () => {
        const sep = document.createElement('div');
        sep.className = 'tab-ctx-sep';
        menu.appendChild(sep);
    };

    if (safeUrl) {
        addItem('external', t.lbl_shortcut_open_new_tab, () => {
            window.open(safeUrl, '_blank', 'noopener,noreferrer');
        });
        addItem('copy', t.lbl_shortcut_copy_url, () => {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(safeUrl).catch(() => { });
            }
        });
        addSep();
    }

    addItem('edit', t.lbl_shortcut_edit, () => openShortcutDialog(index));
    if (index > 0) {
        addItem('arrow-left', t.lbl_shortcut_move_left, () => moveShortcut(index, -1));
    }
    if (index < list.length - 1) {
        addItem('arrow-right', t.lbl_shortcut_move_right, () => moveShortcut(index, 1));
    }
    addSep();
    addItem('trash', t.lbl_shortcut_delete, () => deleteShortcut(index), { danger: true });

    menu.classList.remove('hidden');
    const menuW = menu.offsetWidth || 200;
    const menuH = menu.offsetHeight || 180;
    const left = Math.min(Math.max(8, clientX), window.innerWidth - menuW - 8);
    const top = Math.min(Math.max(8, clientY), window.innerHeight - menuH - 8);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
}

function initShortcuts() {
    const listEl = document.getElementById('shortcut-items');
    listEl.innerHTML = '';

    const list = appSettings.shortcuts || [];
    list.forEach((item, index) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'shortcut-item-tile';
        const labelEl = document.createElement('span');
        labelEl.className = 'shortcut-tile-label';
        labelEl.textContent = item.name || '';
        itemEl.append(createShortcutIconEl(item), labelEl);
        itemEl.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid exit event trigger
            closeTabContextMenu();
            const targetUrl = safeHttpUrl(item.url);
            if (targetUrl) {
                if (e.ctrlKey || e.metaKey || e.shiftKey) {
                    window.open(targetUrl, '_blank', 'noopener,noreferrer');
                } else {
                    window.location.href = targetUrl;
                }
            } else {
                const lang = appSettings.language || 'tr';
                const t = i18n[lang] || i18n.tr;
                alert(t.local_app_warning);
            }
        });
        itemEl.addEventListener('auxclick', (e) => {
            if (e.button !== 1) return;
            e.stopPropagation();
            const targetUrl = safeHttpUrl(item.url);
            if (targetUrl) {
                window.open(targetUrl, '_blank', 'noopener,noreferrer');
            }
        });
        itemEl.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openShortcutContextMenu(index, e.clientX, e.clientY);
        });
        listEl.appendChild(itemEl);
    });
}

// --- Calendar Widget ---
const ICAL_SYNC_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
let icalSyncInFlight = false;
let selectedCalendarDate = null; // 'YYYY-MM-DD' when user clicks a day cell

async function initCalendar(forceIcalSync = false) {
    // Combine local events + uploaded .ics events + cached live iCal feed events
    calendarEvents = [...(appSettings.calendar_local_events || [])];
    const storedWebEvents = localStorage.getItem('niltab_web_events') || localStorage.getItem('nilsaver_web_events');
    if (storedWebEvents) {
        try {
            const parsed = JSON.parse(storedWebEvents);
            if (Array.isArray(parsed)) calendarEvents.push(...parsed);
        } catch (e) { }
    }

    const feeds = Array.isArray(appSettings.calendar_ical_feeds) ? appSettings.calendar_ical_feeds : [];
    feeds.forEach((feed) => {
        if (!feed || !feed.id) return;
        const raw = localStorage.getItem(`niltab_ical_cache_${feed.id}`);
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) calendarEvents.push(...parsed);
            } catch (e) { }
        }
    });

    renderCalendarGrid();
    renderUpcomingEvents();

    // Auto-sync live Secret iCal feeds in Chrome Extension mode if stale (>15 min)
    if (IS_EXTENSION && feeds.length > 0 && !icalSyncInFlight) {
        const now = Date.now();
        const needsSync = forceIcalSync || feeds.some((f) => !f.lastSync || (now - f.lastSync) >= ICAL_SYNC_INTERVAL_MS);
        if (needsSync) {
            syncAllIcalFeeds(forceIcalSync);
        }
    }
}

async function fetchIcalViaExtension(url) {
    if (!IS_EXTENSION) {
        return { ok: false, error: 'extension_required' };
    }
    const safe = safeHttpUrl(url);
    if (!safe) {
        return { ok: false, error: 'invalid_url' };
    }
    // Extension pages have direct host_permissions — fetch directly without SW message-port timeout issues
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
        const res = await fetch(safe, { cache: 'no-store', signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
        const text = await res.text();
        if (!text || !text.includes('BEGIN:VCALENDAR')) {
            return { ok: false, error: 'not_ics' };
        }
        return { ok: true, text };
    } catch (err) {
        clearTimeout(timer);
        return { ok: false, error: (err && err.name === 'AbortError') ? 'timeout' : String(err.message || err) };
    }
}

async function syncSingleIcalFeed(feed) {
    if (!feed || !feed.url) return false;
    const res = await fetchIcalViaExtension(feed.url);
    if (res && res.ok && res.text) {
        const parsed = parseIcsContentJS(res.text, feed.name || 'Google Calendar');
        localStorage.setItem(`niltab_ical_cache_${feed.id}`, JSON.stringify(parsed));
        feed.lastSync = Date.now();
        feed.count = parsed.length;
        feed.error = '';
        return true;
    } else {
        feed.error = (res && res.error) ? String(res.error) : 'sync_failed';
        return false;
    }
}

async function syncAllIcalFeeds(force = false) {
    const feeds = Array.isArray(appSettings.calendar_ical_feeds) ? appSettings.calendar_ical_feeds : [];
    if (!IS_EXTENSION || feeds.length === 0 || icalSyncInFlight) return;
    icalSyncInFlight = true;

    const feedback = document.getElementById('ical-sync-feedback');
    if (feedback && force) {
        feedback.style.color = 'var(--color-text-muted)';
        feedback.textContent = T().lbl_ical_syncing;
    }

    const now = Date.now();
    let anyUpdated = false;
    for (const feed of feeds) {
        if (force || !feed.lastSync || (now - feed.lastSync) >= ICAL_SYNC_INTERVAL_MS) {
            const ok = await syncSingleIcalFeed(feed);
            if (ok) anyUpdated = true;
        }
    }

    icalSyncInFlight = false;
    saveSettingsQuietly();
    renderSettingsIcalFeeds();

    if (feedback && force) {
        feedback.textContent = '';
    }
    if (anyUpdated) {
        initCalendar(false);
    }
}

function renderSettingsIcalFeeds() {
    const listEl = document.getElementById('ical-feeds-list');
    const hintEl = document.getElementById('ical-ext-only-hint');
    if (!listEl) return;

    if (hintEl) hintEl.classList.toggle('hidden', IS_EXTENSION);

    const t = T();
    const feeds = Array.isArray(appSettings.calendar_ical_feeds) ? appSettings.calendar_ical_feeds : [];
    listEl.innerHTML = '';

    if (feeds.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'ical-empty-row';
        empty.textContent = t.lbl_ical_empty;
        listEl.appendChild(empty);
        return;
    }

    feeds.forEach((feed) => {
        const row = document.createElement('div');
        row.className = 'ical-feed-item';

        const info = document.createElement('div');
        info.className = 'ical-feed-info';

        const nameEl = document.createElement('div');
        nameEl.className = 'ical-feed-name';
        nameEl.textContent = feed.name || 'iCal';

        const metaEl = document.createElement('div');
        metaEl.className = 'ical-feed-meta' + (feed.error ? ' is-error' : '');
        if (feed.error) {
            metaEl.textContent = feed.error;
        } else if (feed.lastSync) {
            const timeStr = new Date(feed.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            metaEl.textContent = `${feed.count || 0} ${t.lbl_ical_events_count} · ${timeStr}`;
        } else {
            metaEl.textContent = t.lbl_ical_syncing;
        }

        info.appendChild(nameEl);
        info.appendChild(metaEl);

        const acts = document.createElement('div');
        acts.className = 'ical-feed-actions';

        const syncBtn = document.createElement('button');
        syncBtn.type = 'button';
        syncBtn.className = 'tab-row-btn';
        syncBtn.replaceChildren(createSvgIconEl('refresh', 13));
        syncBtn.title = t.lbl_ical_sync_now;
        syncBtn.addEventListener('click', async () => {
            syncBtn.disabled = true;
            await syncSingleIcalFeed(feed);
            saveSettingsQuietly();
            renderSettingsIcalFeeds();
            initCalendar(false);
            syncBtn.disabled = false;
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'delete-row-btn';
        delBtn.replaceChildren(createSvgIconEl('trash', 14));
        delBtn.addEventListener('click', () => {
            appSettings.calendar_ical_feeds = (appSettings.calendar_ical_feeds || []).filter((f) => f.id !== feed.id);
            localStorage.removeItem(`niltab_ical_cache_${feed.id}`);
            saveSettingsQuietly();
            renderSettingsIcalFeeds();
            initCalendar(false);
        });

        acts.appendChild(syncBtn);
        acts.appendChild(delBtn);

        row.appendChild(info);
        row.appendChild(acts);
        listEl.appendChild(row);
    });
}

function renderCalendarGrid() {
    const now = new Date();
    const todayDate = now.getDate();
    const todayMonth = now.getMonth(); // 0-indexed
    const todayYear = now.getFullYear();

    const lang = appSettings.language || 'tr';
    const localeMap = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', mk: 'mk-MK' };
    const locale = localeMap[lang] || 'tr-TR';
    const monthDate = new Date(displayedYear, displayedMonth, 1);
    let monthName = monthDate.toLocaleDateString(locale, { month: 'long' });
    monthName = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    document.getElementById('calendar-month-name').textContent = `${monthName} ${displayedYear}`;

    const daysEl = document.getElementById('calendar-days');
    daysEl.innerHTML = '';

    // First day of displayed month (Sunday is 0, let's map to Monday start)
    let firstDayIdx = new Date(displayedYear, displayedMonth, 1).getDay();
    // In JS, Sunday=0, Monday=1... We want Monday start, so shift index:
    // Sunday (0) -> 6, Monday (1) -> 0...
    firstDayIdx = firstDayIdx === 0 ? 6 : firstDayIdx - 1;

    // Previous month padding days
    const prevMonthDaysCount = new Date(displayedYear, displayedMonth, 0).getDate();
    for (let i = firstDayIdx - 1; i >= 0; i--) {
        const cell = document.createElement('span');
        cell.className = 'calendar-day-cell other-month';
        cell.textContent = prevMonthDaysCount - i;
        daysEl.appendChild(cell);
    }

    // Current month days
    const currentMonthDaysCount = new Date(displayedYear, displayedMonth + 1, 0).getDate();

    for (let i = 1; i <= currentMonthDaysCount; i++) {
        const cell = document.createElement('span');
        cell.className = 'calendar-day-cell';
        cell.textContent = i;

        // Check if today
        if (i === todayDate && displayedMonth === todayMonth && displayedYear === todayYear) {
            cell.classList.add('today');
        }

        // Check if there are events on this day
        const dayStr = `${displayedYear}-${String(displayedMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const hasEvent = calendarEvents.some(e => typeof e.start === 'string' && e.start.startsWith(dayStr));
        if (hasEvent) {
            cell.classList.add('has-events');
        }
        if (selectedCalendarDate === dayStr) {
            cell.classList.add('selected');
        }

        cell.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedCalendarDate = (selectedCalendarDate === dayStr) ? null : dayStr;
            renderCalendarGrid();
            renderUpcomingEvents();
        });

        daysEl.appendChild(cell);
    }

    // Next month padding days to fill 42 cells (6 rows * 7 days)
    const filledCells = firstDayIdx + currentMonthDaysCount;
    const remaining = 42 - filledCells;
    for (let i = 1; i <= remaining; i++) {
        const cell = document.createElement('span');
        cell.className = 'calendar-day-cell other-month';
        cell.textContent = i;
        daysEl.appendChild(cell);
    }
}

function renderUpcomingEvents() {
    const listEl = document.getElementById('calendar-events-list');
    const headerEl = document.querySelector('#calendar-widget .events-pane-header');
    listEl.innerHTML = '';

    const lang = appSettings.language || 'tr';
    const t = i18n[lang] || i18n.tr;
    const localeMap = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', mk: 'mk-MK' };
    const locale = localeMap[lang] || 'tr-TR';

    const now = new Date();
    let sorted = [];

    if (selectedCalendarDate) {
        const [sy, sm, sd] = selectedCalendarDate.split('-').map(Number);
        const selDateObj = new Date(sy, sm - 1, sd);
        if (headerEl) {
            headerEl.classList.add('is-filtered');
            headerEl.innerHTML = '';
            const lbl = document.createElement('span');
            lbl.textContent = selDateObj.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
            const clr = document.createElement('span');
            clr.textContent = '×';
            headerEl.append(lbl, clr);
            headerEl.onclick = (e) => {
                e.stopPropagation();
                selectedCalendarDate = null;
                renderCalendarGrid();
                renderUpcomingEvents();
            };
        }
        sorted = calendarEvents
            .filter(e => typeof e.start === 'string' && e.start.startsWith(selectedCalendarDate))
            .sort((a, b) => new Date(a.start) - new Date(b.start));
    } else {
        if (headerEl) {
            headerEl.classList.remove('is-filtered');
            headerEl.textContent = t.upcoming;
            headerEl.onclick = null;
        }
        sorted = calendarEvents.filter(e => {
            if (!e.start) return false;
            const startD = new Date(e.start);
            return startD >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }).sort((a, b) => new Date(a.start) - new Date(b.start));
    }

    if (sorted.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.style.fontSize = '0.75rem';
        emptyEl.style.color = 'var(--color-text-dim)';
        emptyEl.style.textAlign = 'center';
        emptyEl.style.padding = '10px';
        emptyEl.textContent = t.no_events || '';
        listEl.replaceChildren(emptyEl);
        return;
    }

    const toDisplay = selectedCalendarDate ? sorted : sorted.slice(0, 5);
    toDisplay.forEach(e => {
        const item = document.createElement('div');
        item.className = 'event-item';

        const eventDate = new Date(e.start);
        const timeStr = selectedCalendarDate
            ? eventDate.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
            : (eventDate.toLocaleDateString(locale, { day: 'numeric', month: 'short' }) + ' ' +
                eventDate.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }));

        const summaryEl = document.createElement('div');
        summaryEl.className = 'event-item-summary';
        summaryEl.textContent = e.summary || '';
        const timeEl = document.createElement('div');
        timeEl.className = 'event-item-time';
        timeEl.append(document.createTextNode(`${timeStr} `));
        const srcSpan = document.createElement('span');
        srcSpan.style.color = 'var(--color-accent)';
        srcSpan.textContent = `(${e.source || ''})`;
        timeEl.appendChild(srcSpan);
        item.append(summaryEl, timeEl);
        listEl.appendChild(item);
    });
}

// --- Screensaver Exit Rules ---
function setupScreensaverExitRules() {
    let startX = null;
    let startY = null;
    const threshold = 25; // Minimum px distance to consider it a mouse movement exit

    // Handle mouse move
    document.addEventListener('mousemove', (e) => {
        // If we are in interactive mode, do nothing on mouse move
        if (appSettings.mode !== 'traditional') return;
        // Ignore if focus overlay is hidden, or if settings are open, or if canvas is active
        if (isUiOverlayActive()) return;

        if (startX === null || startY === null) {
            startX = e.clientX;
            startY = e.clientY;
            return;
        }

        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);

        if (dx > threshold || dy > threshold) {
            exitScreensaver();
        }
    });

    // Handle click
    document.addEventListener('click', (e) => {
        if (appSettings.mode !== 'traditional') return;
        if (isUiOverlayActive()) return;

        // Prevent immediate exit when clicking control buttons
        if (e.target.closest('#control-bar') || e.target.closest('.widget-card') || e.target.closest('#shortcuts-widget') || e.target.closest('#niltab-dock') || e.target.closest('#tab-context-menu')) return;

        exitScreensaver();
    });

    // Handle keyboard escape and F11 Fullscreen
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F11') {
            e.preventDefault();
            toggleAppFullscreen();
            return;
        }

        if (e.key === 'Escape') {
            handleEscapeKey();
            return;
        }

        // Alt+1..9 switches between NilTab Home and custom website tabs
        if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key >= '1' && e.key <= '9') {
            const idx = parseInt(e.key, 10) - 1;
            const tabs = Array.isArray(appSettings.custom_tabs) ? appSettings.custom_tabs : [];
            if (idx === 0) {
                e.preventDefault();
                switchToTab(HOME_TAB_ID);
                return;
            } else if (tabs[idx - 1]) {
                e.preventDefault();
                switchToTab(tabs[idx - 1].id);
                return;
            }
        }

        // If traditional mode, any key exits
        if (appSettings.mode === 'traditional' && !isUiOverlayActive()) {
            exitScreensaver();
        }
    });
}

// Esc closes whatever is open on top first; it only leaves NilTab when nothing is open.
function handleEscapeKey() {
    const isOpen = (id) => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    };
    const click = (id) => { const b = document.getElementById(id); if (b) b.click(); };

    // Context menu and dialogs sit above the settings modal, so they are closed first
    if (isOpen('web-extension-notice-modal')) return click('btn-web-ext-continue');
    if (isOpen('tab-context-menu')) return closeTabContextMenu();
    if (isOpen('tab-dialog')) return click('btn-dialog-tab-cancel');
    if (isOpen('shortcut-dialog')) return click('btn-dialog-shortcut-cancel');
    if (isOpen('weather-modal')) return click('weather-close-btn');
    if (isOpen('settings-overlay')) return click('btn-settings-cancel');
    if (isOpen('whiteboard-overlay')) return toggleWhiteboard(false);
    if (isOpen('voice-overlay')) return click('btn-voice-close');
    if (isOpen('focus-overlay')) return toggleFocusMode(false);

    // Typing in a field (e.g. the search bar): just leave the field
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) {
        active.blur();
        return;
    }
    if (activeTabId !== HOME_TAB_ID) return;
    exitScreensaver();
}

function isUiOverlayActive() {
    return !document.getElementById('settings-overlay').classList.contains('hidden') ||
        !document.getElementById('weather-modal').classList.contains('hidden') ||
        !document.getElementById('whiteboard-overlay').classList.contains('hidden') ||
        !document.getElementById('voice-overlay').classList.contains('hidden') ||
        !document.getElementById('shortcut-dialog').classList.contains('hidden') ||
        !document.getElementById('tab-dialog').classList.contains('hidden') ||
        !document.getElementById('web-extension-notice-modal').classList.contains('hidden');
}

// --- Voice Assistant ---
function startVoiceAssistant() {
    const overlay = document.getElementById('voice-overlay');
    const speechText = document.getElementById('voice-transcription');
    const responseText = document.getElementById('voice-response');
    const statusText = document.getElementById('voice-status');

    overlay.classList.remove('hidden');
    speechText.textContent = '';
    responseText.textContent = '';
    statusText.textContent = 'Dinliyorum...';

    // Start wave animation
    initVoiceWaveCanvas();

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        statusText.textContent = 'Desteklenmiyor';
        responseText.textContent = 'Hata: Tarayıcınız ses tanımayı desteklemiyor.';
        return;
    }

    recognition = new SpeechRecognition();
    const lang = appSettings.language || 'tr';
    const langVoiceMap = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', mk: 'mk-MK' };
    recognition.lang = langVoiceMap[lang] || 'tr-TR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        isListening = true;
    };

    recognition.onresult = async (event) => {
        const text = event.results[0][0].transcript;
        speechText.textContent = `"${text}"`;
        statusText.textContent = 'Yorumlanıyor...';
        await handleVoiceCommand(text);
    };

    recognition.onerror = (e) => {
        console.error("Speech recognition error:", e);
        stopVoiceWaveCanvas();
        
        if (e.error === 'not-allowed') {
            statusText.textContent = 'İzin Verilmedi';
            if (window.location.protocol === 'file:') {
                responseText.textContent = 'Hata: Tarayıcılar güvenlik nedeniyle yerel dosyalarda (file://) ses tanımaya izin vermez. Lütfen NilTab\'ı yerel bir sunucu (localhost) üzerinden çalıştırın veya web üzerinde (HTTPS) barındırın.';
            } else {
                responseText.textContent = 'Hata: Mikrofon erişim izni reddedildi. Lütfen tarayıcı adres satırındaki kilit simgesine tıklayarak mikrofon izni verin.';
            }
        } else if (e.error === 'network') {
            statusText.textContent = 'Bağlantı Hatası';
            responseText.textContent = 'Hata: Ses tanıma servisiyle internet bağlantısı kurulamadı. Lütfen internetinizi kontrol edin.';
        } else {
            statusText.textContent = 'Duyulamadı';
            responseText.textContent = `Ses tanıma hatası: ${e.error || 'Duyulamadı'}. Lütfen tekrar deneyin.`;
        }
    };

    recognition.onend = () => {
        isListening = false;
        stopVoiceWaveCanvas();
    };

    try {
        recognition.start();
    } catch (err) {
        console.error("Speech recognition start failed:", err);
        statusText.textContent = 'Başlatılamadı';
        responseText.textContent = 'Hata: Ses tanıma servisi başlatılamadı. Lütfen mikrofonunuzu kontrol edin.';
        stopVoiceWaveCanvas();
    }
}

function speakText(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Stop current speak
        const utterance = new SpeechSynthesisUtterance(text);
        const lang = appSettings.language || 'tr';
        const langVoiceMap = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', ru: 'ru-RU', mk: 'mk-MK' };
        utterance.lang = langVoiceMap[lang] || 'tr-TR';
        window.speechSynthesis.speak(utterance);
    }
}

async function fetchGeminiResponse(prompt) {
    const key = appSettings.gemini_api_key;
    // Send the key in a header, not the query string, so it does not end up in URLs/logs.
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': key
        },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: {
                parts: [{ text: "Sen NilTab adında yardımcı bir yapay zeka ekran koruyucu asistanısın. Türkçe konuşacaksın. Cevapların kısa ve öz (en fazla 2-3 cümle) olsun çünkü sesli okunacaklar." }]
            }
        })
    });
    if (!response.ok) throw new Error("Gemini API call failed");
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== 'string') throw new Error("Gemini returned no text (possibly blocked)");
    return text;
}

async function handleVoiceCommand(text) {
    const responseText = document.getElementById('voice-response');
    const statusText = document.getElementById('voice-status');
    const command = text.toLowerCase().trim();

    // Local Commands Matcher
    if (command.includes('saati aç') || command.includes('saati göster')) {
        appSettings.focus_clock_enabled = true;
        responseText.textContent = 'Saat odak modunda gösterilecek.';
        speakText(responseText.textContent);
        statusText.textContent = 'Tamamlandı';
    }
    else if (command.includes('saati kapat') || command.includes('saati gizle')) {
        appSettings.focus_clock_enabled = false;
        responseText.textContent = 'Saat odak modunda gizlendi.';
        speakText(responseText.textContent);
        statusText.textContent = 'Tamamlandı';
    }
    else if (command.includes('hava durumu')) {
        const temp = document.getElementById('weather-temp').textContent;
        const desc = document.getElementById('weather-desc').textContent;
        responseText.textContent = `Bugün hava ${appSettings.weather_city}'da ${temp} ve ${desc}.`;
        speakText(responseText.textContent);
        statusText.textContent = 'Tamamlandı';
    }
    else if (command.includes('namaz vakti') || command.includes('namaz vakitleri')) {
        const nextInfo = document.getElementById('prayer-next').textContent;
        responseText.textContent = `Namaz vakitleri: ${nextInfo}.`;
        speakText(responseText.textContent);
        statusText.textContent = 'Tamamlandı';
    }
    else if (command.includes('odak modu') || command.includes('odağı aç') || command.includes('ekranı karart')) {
        responseText.textContent = 'Odak moduna geçiliyor.';
        speakText(responseText.textContent);
        statusText.textContent = 'Tamamlandı';
        setTimeout(() => {
            document.getElementById('voice-overlay').classList.add('hidden');
            toggleFocusMode(true);
        }, 1500);
    }
    else if (command.includes('tahta modu') || command.includes('tahtayı aç') || command.includes('çizim aç')) {
        responseText.textContent = 'Çizim tahtası açılıyor.';
        speakText(responseText.textContent);
        statusText.textContent = 'Tamamlandı';
        setTimeout(() => {
            document.getElementById('voice-overlay').classList.add('hidden');
            toggleWhiteboard(true);
        }, 1500);
    }
    else if (command.includes('kapat') || command.includes('çıkış yap') || command.includes('çık')) {
        responseText.textContent = 'Görüşmek üzere.';
        speakText(responseText.textContent);
        statusText.textContent = 'Kapatılıyor';
        setTimeout(() => {
            exitScreensaver();
        }, 1500);
    }
    else if (command.includes('ayarlar') || command.includes('ayarları aç')) {
        responseText.textContent = 'Ayarlar menüsü açılıyor.';
        speakText(responseText.textContent);
        statusText.textContent = 'Tamamlandı';
        setTimeout(() => {
            document.getElementById('voice-overlay').classList.add('hidden');
            openSettingsModal();
        }, 1500);
    }
    else {
        // Fallback: Use Gemini AI API if Key exists
        if (appSettings.gemini_api_key) {
            statusText.textContent = 'Yapay Zekaya Soruluyor...';
            try {
                const response = await fetchGeminiResponse(text);
                responseText.textContent = response;
                speakText(response);
                statusText.textContent = 'AI Yanıtı';
            } catch (e) {
                console.error("Gemini API error:", e);
                responseText.textContent = 'Yapay zeka yanıt veremedi, lütfen bağlantınızı kontrol edin.';
                speakText(responseText.textContent);
                statusText.textContent = 'Hata';
            }
        } else {
            responseText.textContent = 'Komut anlaşılamadı. Genel sorular için ayarlardan bir Gemini API Key ekleyin.';
            speakText(responseText.textContent);
            statusText.textContent = 'Komut Yok';
        }
    }
}

function exitScreensaver() {
    if (IS_EXTENSION) return;
    window.location.href = "https://abdullahnil.com";
}

function toggleAppFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error(`Error enabling full-screen: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
}

// --- Focus Mode ---
function toggleFocusMode(enable) {
    const focusOverlay = document.getElementById('focus-overlay');
    const focusClock = document.getElementById('focus-clock');

    if (enable) {
        focusOverlay.classList.remove('hidden');
        if (appSettings.focus_clock_enabled) {
            focusClock.classList.remove('hidden');
        } else {
            focusClock.classList.add('hidden');
        }
    } else {
        focusOverlay.classList.add('hidden');
    }
}

// --- Whiteboard Mode (Tahta Modu) ---
function toggleWhiteboard(enable) {
    const overlay = document.getElementById('whiteboard-overlay');
    canvas = document.getElementById('paint-canvas');
    ctx = canvas.getContext('2d');

    if (enable) {
        overlay.classList.remove('hidden');

        // Resize canvas to full screen
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Whiteboard background color
        ctx.fillStyle = "#111116";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        setupPaintCanvasListeners();

        // Reset histories
        drawingHistory = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
        drawingRedoHistory = [];

        // Reset text tools
        isTextTool = false;
        const textBtn = document.getElementById('btn-paint-text');
        if (textBtn) textBtn.classList.remove('active');
        const textInput = document.getElementById('canvas-text-input');
        if (textInput) textInput.classList.add('hidden');
    } else {
        overlay.classList.add('hidden');
        const textInput = document.getElementById('canvas-text-input');
        if (textInput) textInput.classList.add('hidden');
    }
}

function setupPaintCanvasListeners() {
    if (paintListenersReady) return;
    paintListenersReady = true;
    // Desktop listeners
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    window.addEventListener('mouseup', stopDrawing);

    // Mobile/Touch listeners
    canvas.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        startDrawing({ clientX: touch.clientX, clientY: touch.clientY });
    });
    canvas.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        draw({ clientX: touch.clientX, clientY: touch.clientY });
        e.preventDefault(); // Stop scrolling
    });
    window.addEventListener('touchend', stopDrawing);
}

function startDrawing(e) {
    if (isTextTool) {
        // If text input is already visible and has value, commit it before starting a new one
        const inputEl = document.getElementById('canvas-text-input');
        if (!inputEl.classList.contains('hidden')) {
            commitCanvasText();
        }

        textX = e.clientX;
        textY = e.clientY;

        inputEl.style.left = `${textX}px`;
        inputEl.style.top = `${textY}px`;
        inputEl.value = '';
        inputEl.classList.remove('hidden');
        setTimeout(() => inputEl.focus(), 50);
        return;
    }
    drawing = true;
    ctx.beginPath();
    ctx.moveTo(e.clientX, e.clientY);
    ctx.lineWidth = brushSize;
    ctx.strokeStyle = isEraser ? "#111116" : brushColor;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}

function commitCanvasText() {
    const inputEl = document.getElementById('canvas-text-input');
    const textVal = inputEl.value.trim();
    if (textVal) {
        ctx.font = `${parseInt(brushSize) * 2 + 16}px ${getComputedStyle(document.body).fontFamily || 'Outfit'}`;
        ctx.fillStyle = brushColor;
        ctx.textBaseline = 'top';
        ctx.fillText(textVal, textX, textY);

        // Save state for undo
        drawingHistory.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        if (drawingHistory.length > 20) drawingHistory.shift();
        drawingRedoHistory = [];
    }
    inputEl.value = '';
    inputEl.classList.add('hidden');
}

function draw(e) {
    if (!drawing) return;
    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
}

function stopDrawing() {
    if (!drawing) return;
    drawing = false;

    // Save state for undo
    drawingHistory.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (drawingHistory.length > 20) drawingHistory.shift(); // Max 20 history states
    drawingRedoHistory = []; // Clear redo
}

function undoDrawing() {
    if (drawingHistory.length > 1) {
        const curState = drawingHistory.pop();
        drawingRedoHistory.push(curState);
        const prevState = drawingHistory[drawingHistory.length - 1];
        ctx.putImageData(prevState, 0, 0);
    }
}

// Voice Wave Animation on Canvas
function initVoiceWaveCanvas() {
    const canvas = document.getElementById('voice-wave');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;

    let phase = 0;

    function drawWave() {
        if (!isListening) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = '#54a0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();

        // Draw standard dynamic wave
        for (let x = 0; x < canvas.width; x++) {
            const amplitude = 18 * Math.sin(x * 0.03 + phase);
            const y = canvas.height / 2 + amplitude * Math.sin(x * 0.005);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Second wave overlay
        ctx.strokeStyle = 'rgba(84, 160, 255, 0.4)';
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x++) {
            const amplitude = 12 * Math.sin(x * 0.02 - phase * 1.5);
            const y = canvas.height / 2 + amplitude * Math.cos(x * 0.007);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        phase += 0.15;
        waveAnimationId = requestAnimationFrame(drawWave);
    }

    isListening = true;
    drawWave();
}

function stopVoiceWaveCanvas() {
    isListening = false;
    cancelAnimationFrame(waveAnimationId);
    const canvas = document.getElementById('voice-wave');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// --- Background Presets ---
const backgroundPresets = [
    { name_tr: "Uzay Boşluğu (Video)", name_en: "Outer Space (Video)", name_de: "Weltraum (Video)", name_ru: "Космос (Видео)", name_mk: "Вселена (Видео)", type: "video", path: "https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4" },
    { name_tr: "Samanyolu (Video)", name_en: "Milky Way (Video)", name_de: "Milchstraße (Video)", name_ru: "Млечный Путь (Видео)", name_mk: "Млечен Пат (Видео)", type: "video", path: "https://assets.mixkit.co/videos/preview/mixkit-mysterious-pale-blue-galaxy-41662-large.mp4" },
    { name_tr: "Sisli Dağ (Resim)", name_en: "Misty Mountain (Image)", name_de: "Nebeliger Berg (Bild)", name_ru: "Туманная гора (Фото)", name_mk: "Маглива Планина (Слика)", type: "image", path: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Doğa & Orman (Resim)", name_en: "Nature & Forest (Image)", name_de: "Natur & Wald (Bild)", name_ru: "Природа и лес (Фото)", name_mk: "Природа и Шума (Слика)", type: "image", path: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Yeşil Vadi (Resim)", name_en: "Green Valley (Image)", name_de: "Grünes Tal (Bild)", name_ru: "Зеленая долина (Фото)", name_mk: "Зелена Долина (Слика)", type: "image", path: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Karlı Zirve (Resim)", name_en: "Snowy Peak (Image)", name_de: "Schneegipfel (Bild)", name_ru: "Снежная вершина (Фото)", name_mk: "Снежен Врв (Слика)", type: "image", path: "https://images.unsplash.com/photo-1486873249359-2731bd6dafc7?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Tropikal Sahil (Resim)", name_en: "Tropical Beach (Image)", name_de: "Tropischer Strand (Bild)", name_ru: "Тропический пляж (Фото)", name_mk: "Тропска Плажа (Слика)", type: "image", path: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Kuzey Işıkları (Resim)", name_en: "Northern Lights (Image)", name_de: "Nordlichter (Bild)", name_ru: "Северное сияние (Фото)", name_mk: "Поларна Светлина (Слика)", type: "image", path: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Sessiz Göl (Resim)", name_en: "Calm Lake (Image)", name_de: "Stiller See (Bild)", name_ru: "Тихое озеро (Фото)", name_mk: "Мирно Езеро (Слика)", type: "image", path: "https://images.unsplash.com/photo-1439853949127-fa647821ebb0?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Gece Gökyüzü (Resim)", name_en: "Starry Night (Image)", name_de: "Sternenhimmel (Bild)", name_ru: "Звездное небо (Фото)", name_mk: "Ѕвездено Небо (Слика)", type: "image", path: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=1200&q=80" },
    { name_tr: "Renk Geçişi (Gradient)", name_en: "Dynamic Gradient", name_de: "Dynamischer Farbverlauf", name_ru: "Динамический градиент", name_mk: "Динамичен градиент", type: "gradient", path: "" }
];

function renderBackgroundPresets() {
    const container = document.getElementById('bg-presets-container');
    if (!container) return;
    container.innerHTML = '';
    const lang = appSettings.language || 'tr';

    backgroundPresets.forEach(preset => {
        const tile = document.createElement('div');
        tile.className = 'preset-tile';

        let displayName = preset.name_tr;
        if (lang === 'en') displayName = preset.name_en;
        else if (lang === 'de') displayName = preset.name_de;
        else if (lang === 'ru') displayName = preset.name_ru;
        else if (lang === 'mk') displayName = preset.name_mk;

        tile.textContent = displayName;

        // Active check
        const isCurrentType = appSettings.background_type === preset.type;
        const isCurrentPath = appSettings.background_path === preset.path;
        if (isCurrentType && (preset.type === 'gradient' || isCurrentPath)) {
            tile.classList.add('active');
        }

        tile.addEventListener('click', () => {
            document.querySelectorAll('.preset-tile').forEach(t => t.classList.remove('active'));
            tile.classList.add('active');

            // Set inputs
            document.getElementById('setting-bg-type').value = preset.type;
            document.getElementById('setting-bg-path').value = preset.path;

            // Update appSettings in memory immediately
            appSettings.background_type = preset.type;
            appSettings.background_path = preset.path;

            // Trigger select change handler to show/hide file selector
            const event = new Event('change');
            document.getElementById('setting-bg-type').dispatchEvent(event);
        });

        container.appendChild(tile);
    });
}

// --- Settings Controller ---
function openSettingsModal() {
    document.getElementById('settings-overlay').classList.remove('hidden');

    // Fill Settings Input Fields
    document.getElementById('setting-lang').value = appSettings.language || 'tr';
    document.getElementById('setting-mode').value = appSettings.mode || 'interactive';
    document.getElementById('setting-focus-clock').checked = appSettings.focus_clock_enabled;
    document.getElementById('setting-bg-type').value = appSettings.background_type || 'gradient';
    document.getElementById('setting-bg-path').value = appSettings.background_path || '';

    // Sync v2 Theme, Accent, Radius pickers
    const curTheme = appSettings.theme || 'glass';
    const curAccent = appSettings.accent || 'blue';
    const curRadius = appSettings.radius || 'balanced';
    document.querySelectorAll('#setting-theme-picker .theme-chip').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-theme') === curTheme);
    });
    document.querySelectorAll('#setting-accent-picker .accent-swatch').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-accent') === curAccent);
    });
    const radiusSel = document.getElementById('setting-radius');
    if (radiusSel) radiusSel.value = curRadius;

    document.getElementById('setting-bg-blur').value = appSettings.background_blur || 0;
    document.getElementById('bg-blur-val').textContent = `${appSettings.background_blur || 0}px`;

    document.getElementById('setting-bg-brightness').value = appSettings.background_brightness !== undefined ? appSettings.background_brightness : 70;
    document.getElementById('bg-brightness-val').textContent = `${appSettings.background_brightness !== undefined ? appSettings.background_brightness : 70}%`;

    document.getElementById('setting-weather-enabled').checked = appSettings.weather_enabled;
    document.getElementById('setting-weather-city').value = appSettings.weather_city || '';
    document.getElementById('setting-prayer-enabled').checked = appSettings.prayer_enabled;
    const source = appSettings.prayer_source || 'diyanet';
    document.getElementById('setting-prayer-source').value = source;
    document.getElementById('setting-prayer-method').value = appSettings.prayer_method || 13;
    togglePrayerSourceUI(source);
    initSettingsPrayerDropdowns();

    document.getElementById('setting-gemini-key').value = appSettings.gemini_api_key || '';

    renderSettingsShortcutsTable();
    renderSettingsCustomTabs();
    renderSettingsIcalFeeds();
    renderBackgroundPresets();
}

function renderSettingsShortcutsTable() {
    const list = appSettings.shortcuts || [];
    const tbody = document.getElementById('shortcuts-edit-list');
    tbody.innerHTML = '';

    list.forEach((item, idx) => {
        const tr = document.createElement('tr');
        const makeInputCell = (cls, val, field) => {
            const td = document.createElement('td');
            const inp = document.createElement('input');
            inp.type = 'text';
            inp.className = cls;
            inp.value = val || '';
            inp.setAttribute('data-idx', String(idx));
            inp.setAttribute('data-field', field);
            td.appendChild(inp);
            return td;
        };
        const tdDel = document.createElement('td');
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'delete-row-btn';
        delBtn.setAttribute('data-idx', String(idx));
        delBtn.setAttribute('aria-label', 'Delete');
        delBtn.appendChild(createSvgIconEl('trash', 14));
        tdDel.appendChild(delBtn);

        tr.append(
            makeInputCell('icon-input', item.icon, 'icon'),
            makeInputCell('name-input', item.name, 'name'),
            makeInputCell('path-input', item.url, 'url'),
            tdDel
        );
        tbody.appendChild(tr);
    });

    // Listen to changes in cells
    tbody.querySelectorAll('input').forEach(input => {
        input.addEventListener('change', (e) => {
            const idx = Number(e.currentTarget.getAttribute('data-idx'));
            const field = e.currentTarget.getAttribute('data-field');
            if (Number.isNaN(idx) || !appSettings.shortcuts[idx]) return;
            if (field === 'url') {
                const raw = e.currentTarget.value.trim();
                const safe = safeHttpUrl(raw);
                if (raw && !safe) {
                    alert(T().lbl_tab_invalid_url || T().field_required);
                    e.currentTarget.value = appSettings.shortcuts[idx].url || '';
                    return;
                }
                appSettings.shortcuts[idx][field] = safe || '';
            } else {
                appSettings.shortcuts[idx][field] = e.currentTarget.value;
            }
        });
    });

    // Listen to delete row (use currentTarget because button contains SVG icon)
    tbody.querySelectorAll('.delete-row-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = Number(e.currentTarget.getAttribute('data-idx'));
            if (Number.isNaN(idx) || idx < 0 || idx >= appSettings.shortcuts.length) return;
            appSettings.shortcuts.splice(idx, 1);
            renderSettingsShortcutsTable();
        });
    });
}

// --- Event Listeners Setup ---
function setupEventListeners() {
    // Navigation Panel Clicks
    document.getElementById('btn-focus').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFocusMode(true);
    });

    document.getElementById('btn-board').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWhiteboard(true);
    });

    document.getElementById('btn-voice').addEventListener('click', (e) => {
        e.stopPropagation();
        if (!VOICE_ASSISTANT_ENABLED) return;
        startVoiceAssistant();
    });

    document.getElementById('btn-settings').addEventListener('click', (e) => {
        e.stopPropagation();
        openSettingsModal();
    });

    // btn-exit is now an <a> link to abdullahnil.com.
    const btnExitEl = document.getElementById('btn-exit');
    if (btnExitEl) {
        btnExitEl.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    // Fullscreen button
    const btnFs = document.getElementById('btn-fullscreen');
    if (btnFs) {
        btnFs.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleAppFullscreen();
        });
    }

    // Prayer widget → open settings on Widgets tab
    const prayerWidgetEl = document.getElementById('prayer-widget');
    if (prayerWidgetEl) {
        prayerWidgetEl.addEventListener('click', (e) => {
            e.stopPropagation();
            openSettingsModal();
            // Switch to widgets tab
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(c => c.classList.remove('active'));
            const widgetsTabBtn = document.querySelector('[data-tab="tab-widgets"]');
            const widgetsTabContent = document.getElementById('tab-widgets');
            if (widgetsTabBtn) widgetsTabBtn.classList.add('active');
            if (widgetsTabContent) widgetsTabContent.classList.add('active');
            // Focus the prayer location dropdown
            setTimeout(() => {
                const prayerCountryEl = document.getElementById('setting-prayer-country');
                if (prayerCountryEl) prayerCountryEl.focus();
            }, 150);
        });
    }

    // Language selector change
    const langSelect = document.getElementById('setting-lang');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            appSettings.language = e.target.value;
            applyTranslations();
        });
    }

    // Whiteboard Toolbar Actions
    document.getElementById('btn-paint-back').addEventListener('click', () => {
        toggleWhiteboard(false);
    });

    document.getElementById('btn-paint-text').addEventListener('click', (e) => {
        isTextTool = !isTextTool;
        e.target.classList.toggle('active', isTextTool);
        if (isTextTool) {
            isEraser = false;
            document.getElementById('btn-paint-eraser').classList.remove('active');
        }
    });

    document.getElementById('btn-paint-eraser').addEventListener('click', (e) => {
        isEraser = !isEraser;
        e.target.classList.toggle('active', isEraser);
        if (isEraser) {
            isTextTool = false;
            document.getElementById('btn-paint-text').classList.remove('active');
            document.getElementById('canvas-text-input').classList.add('hidden');
        }
    });

    document.getElementById('btn-paint-undo').addEventListener('click', undoDrawing);

    document.getElementById('btn-paint-clear').addEventListener('click', () => {
        if (confirm(T().clear_confirm)) {
            ctx.fillStyle = "#111116";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            drawingHistory = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
            drawingRedoHistory = [];
        }
    });

    document.getElementById('btn-paint-save').addEventListener('click', () => {
        const base64 = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `niltab_cizim_${Date.now()}.png`;
        link.href = base64;
        link.click();
    });

    // Whiteboard Colors & Sizes
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            brushColor = e.target.getAttribute('data-color');
            isEraser = false;
            isTextTool = false;
            document.getElementById('btn-paint-eraser').classList.remove('active');
            document.getElementById('btn-paint-text').classList.remove('active');
            document.getElementById('canvas-text-input').classList.add('hidden');
        });
    });

    document.getElementById('paint-color-custom').addEventListener('change', (e) => {
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
        brushColor = e.target.value;
        isEraser = false;
        isTextTool = false;
        document.getElementById('btn-paint-eraser').classList.remove('active');
        document.getElementById('btn-paint-text').classList.remove('active');
        document.getElementById('canvas-text-input').classList.add('hidden');
    });

    document.getElementById('paint-brush-size').addEventListener('input', (e) => {
        brushSize = e.target.value;
        document.getElementById('brush-size-val').textContent = `${brushSize}px`;
    });

    // Canvas text input event listeners
    const textInputEl = document.getElementById('canvas-text-input');
    textInputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            commitCanvasText();
        } else if (e.key === 'Escape') {
            e.stopPropagation();   // cancel the text only; do not close the whiteboard or exit
            textInputEl.value = '';
            textInputEl.classList.add('hidden');
        }
    });
    textInputEl.addEventListener('blur', () => {
        commitCanvasText();
    });

    // Focus Mode double click exit
    document.getElementById('focus-overlay').addEventListener('dblclick', () => {
        toggleFocusMode(false);
    });

    // AI Voice assistant close
    document.getElementById('btn-voice-close').addEventListener('click', () => {
        if (recognition) recognition.stop();
        document.getElementById('voice-overlay').classList.add('hidden');
    });

    // Settings General Triggers & File Selector
    document.getElementById('setting-bg-blur').addEventListener('input', (e) => {
        document.getElementById('bg-blur-val').textContent = `${e.target.value}px`;
    });

    document.getElementById('setting-bg-brightness').addEventListener('input', (e) => {
        document.getElementById('bg-brightness-val').textContent = `${e.target.value}%`;
    });

    document.getElementById('btn-select-bg-file').addEventListener('click', () => {
        // Web mode: open file dialog and save to IndexedDB
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,video/*';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (file) {
                try {
                    await saveBackgroundBlob(file);
                    document.getElementById('setting-bg-path').value = 'stored_local_file';
                    appSettings.background_path = 'stored_local_file';
                    await saveSettingsQuietly();
                    applyBackground();
                } catch (err) {
                    console.error("Failed to save background file to IndexedDB:", err);
                    const t = i18n[appSettings.language] || i18n.tr;
                    alert(t.file_save_error);
                }
            }
        };
        input.click();
    });

    // Settings Modal Tab Navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab');
            const pane = document.getElementById(tabId);
            if (pane) pane.classList.add('active');

            const titleEl = document.getElementById('settings-active-title');
            if (titleEl) {
                const lbl = btn.querySelector('.tab-btn-label');
                titleEl.textContent = lbl ? lbl.textContent : btn.textContent;
            }
        });
    });

    // Weather City Geocoding API Search
    document.getElementById('btn-search-city').addEventListener('click', async () => {
        const cityInput = document.getElementById('setting-weather-city').value.trim();
        const feedback = document.getElementById('city-search-feedback');
        const t = i18n[appSettings.language] || i18n.tr;
        if (!cityInput) return;

        feedback.textContent = t.city_search_searching;
        feedback.className = 'help-text';

        try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityInput)}&count=1&language=tr&format=json`);
            const data = await res.json();
            if (data.results && data.results.length > 0) {
                const cityData = data.results[0];
                appSettings.weather_city = cityData.name;
                appSettings.weather_lat = cityData.latitude;
                appSettings.weather_lon = cityData.longitude;

                feedback.textContent = `${t.gps_located}: ${cityData.name} (${cityData.country})`;
                feedback.className = 'help-text text-success';
                document.getElementById('setting-weather-city').value = cityData.name;
            } else {
                feedback.textContent = t.city_search_not_found;
                feedback.className = 'help-text text-alert';
            }
        } catch (e) {
            console.error("Geocoding fetch error:", e);
            feedback.textContent = t.weather_error;
            feedback.className = 'help-text text-alert';
        }
    });

    // Add / Edit Shortcut Button & Dialog
    document.getElementById('add-shortcut-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openShortcutDialog(-1);
    });

    document.getElementById('btn-dialog-shortcut-cancel').addEventListener('click', () => {
        editingShortcutIndex = -1;
        document.getElementById('shortcut-dialog').classList.add('hidden');
    });

    document.getElementById('btn-dialog-shortcut-save').addEventListener('click', () => {
        const name = document.getElementById('diag-shortcut-name').value.trim();
        const url = document.getElementById('diag-shortcut-path').value.trim();
        const icon = document.getElementById('diag-shortcut-icon').value.trim();
        const t = i18n[appSettings.language] || i18n.tr;

        if (!name || !url) {
            alert(t.field_required);
            return;
        }
        const cleanUrl = safeHttpUrl(url);
        if (!cleanUrl) {
            alert(t.lbl_tab_invalid_url || t.field_required);
            return;
        }
        if (!appSettings.shortcuts) appSettings.shortcuts = [];
        if (editingShortcutIndex >= 0 && editingShortcutIndex < appSettings.shortcuts.length) {
            appSettings.shortcuts[editingShortcutIndex] = { name, url: cleanUrl, icon };
        } else {
            appSettings.shortcuts.push({ name, url: cleanUrl, icon });
        }
        editingShortcutIndex = -1;
        initShortcuts();
        document.getElementById('shortcut-dialog').classList.add('hidden');
        // Clear fields
        document.getElementById('diag-shortcut-name').value = '';
        document.getElementById('diag-shortcut-path').value = 'https://';
        document.getElementById('diag-shortcut-icon').value = '';
        saveSettingsQuietly();
    });

    ['diag-shortcut-name', 'diag-shortcut-path', 'diag-shortcut-icon'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    document.getElementById('btn-dialog-shortcut-save')?.click();
                }
            });
        }
    });

    document.getElementById('btn-upload-ics-web').addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.ics';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const content = event.target.result;
                    const webEvents = parseIcsContentJS(content, file.name);
                    const t = i18n[appSettings.language] || i18n.tr;
                    if (webEvents.length > 0) {
                        const storedWebEvents = localStorage.getItem('niltab_web_events') || localStorage.getItem('nilsaver_web_events');
                        let currentList = [];
                        if (storedWebEvents) {
                            try { currentList = JSON.parse(storedWebEvents); } catch (ex) { }
                        }
                        currentList.push(...webEvents);
                        localStorage.setItem('niltab_web_events', JSON.stringify(currentList));
                        alert(`${webEvents.length} ${t.ics_imported}`);
                        initCalendar(); // Refresh calendar view
                    } else {
                        alert(t.no_ics_events);
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    });

    const clearIcsBtn = document.getElementById('btn-clear-ics-web');
    if (clearIcsBtn) {
        clearIcsBtn.addEventListener('click', () => {
            localStorage.removeItem('niltab_web_events');
            localStorage.removeItem('nilsaver_web_events');
            initCalendar(false);
            alert(T().lbl_cal_cleared);
        });
    }

    const addIcalBtn = document.getElementById('btn-ical-add');
    if (addIcalBtn) {
        addIcalBtn.addEventListener('click', async () => {
            const nameInput = document.getElementById('input-ical-name');
            const urlInput = document.getElementById('input-ical-url');
            const feedback = document.getElementById('ical-sync-feedback');
            const t = T();

            const validUrl = safeHttpUrl(urlInput ? urlInput.value.trim() : '');
            if (!validUrl) {
                if (feedback) {
                    feedback.style.color = '#ff8a85';
                    feedback.textContent = t.lbl_ical_invalid_url;
                }
                return;
            }
            if (!IS_EXTENSION) {
                if (feedback) {
                    feedback.style.color = '#ff8a85';
                    feedback.textContent = t.lbl_ical_ext_only;
                }
                return;
            }

            const name = (nameInput && nameInput.value.trim()) || 'Google Calendar';
            if (!Array.isArray(appSettings.calendar_ical_feeds)) {
                appSettings.calendar_ical_feeds = [];
            }
            const feed = {
                id: `ical_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                name,
                url: validUrl,
                lastSync: 0,
                count: 0,
                error: ''
            };
            appSettings.calendar_ical_feeds.push(feed);
            if (nameInput) nameInput.value = '';
            if (urlInput) urlInput.value = '';

            if (feedback) {
                feedback.style.color = 'var(--color-text-muted)';
                feedback.textContent = t.lbl_ical_syncing;
            }
            addIcalBtn.disabled = true;
            const ok = await syncSingleIcalFeed(feed);
            addIcalBtn.disabled = false;

            saveSettingsQuietly();
            renderSettingsIcalFeeds();
            initCalendar(false);

            if (feedback) {
                if (ok) {
                    feedback.style.color = 'var(--color-success)';
                    feedback.textContent = `${feed.count} ${t.lbl_ical_events_count}`;
                } else {
                    feedback.style.color = '#ff8a85';
                    feedback.textContent = feed.error;
                }
            }
        });
    }

    const syncAllIcalBtn = document.getElementById('btn-ical-sync-all');
    if (syncAllIcalBtn) {
        syncAllIcalBtn.addEventListener('click', () => syncAllIcalFeeds(true));
    }

    // Add Shortcut row in settings editor
    document.getElementById('btn-editor-add-shortcut').addEventListener('click', () => {
        if (!appSettings.shortcuts) appSettings.shortcuts = [];
        appSettings.shortcuts.push({ name: T().new_shortcut_name, url: '', icon: '' });
        renderSettingsShortcutsTable();
    });

    // Prayer Source switching listener
    const sourceSel = document.getElementById('setting-prayer-source');
    if (sourceSel) {
        sourceSel.addEventListener('change', (e) => {
            togglePrayerSourceUI(e.target.value);
        });
    }

    // Diyanet Settings Dropdowns cascading listeners
    const countrySel = document.getElementById('setting-prayer-country');
    if (countrySel) {
        countrySel.addEventListener('change', (e) => {
            loadStatesForCountry(parseInt(e.target.value));
        });
    }
    const stateSel = document.getElementById('setting-prayer-state');
    if (stateSel) {
        stateSel.addEventListener('change', (e) => {
            loadCitiesForState(parseInt(e.target.value));
        });
    }

    // Settings Modal Save & Cancel Actions
    document.getElementById('btn-settings-cancel').addEventListener('click', () => {
        document.getElementById('settings-overlay').classList.add('hidden');
        loadSettingsAndInit(); // Re-read original from backend to reset state
    });

    document.getElementById('settings-close-btn').addEventListener('click', () => {
        document.getElementById('settings-overlay').classList.add('hidden');
        loadSettingsAndInit();
    });

    document.getElementById('btn-settings-save').addEventListener('click', async () => {
        // Collect latest simple fields
        appSettings.language = document.getElementById('setting-lang').value;
        appSettings.mode = document.getElementById('setting-mode').value;
        appSettings.focus_clock_enabled = document.getElementById('setting-focus-clock').checked;
        appSettings.background_type = document.getElementById('setting-bg-type').value;
        appSettings.background_path = document.getElementById('setting-bg-path').value;
        appSettings.background_blur = parseInt(document.getElementById('setting-bg-blur').value) || 0;
        const brightness = parseInt(document.getElementById('setting-bg-brightness').value, 10);
        appSettings.background_brightness = Number.isNaN(brightness) ? 70 : brightness;   // 0 is a valid value

        appSettings.weather_enabled = document.getElementById('setting-weather-enabled').checked;
        appSettings.weather_city = document.getElementById('setting-weather-city').value.trim();
        appSettings.prayer_enabled = document.getElementById('setting-prayer-enabled').checked;
        appSettings.prayer_source = document.getElementById('setting-prayer-source').value;
        appSettings.prayer_method = parseInt(document.getElementById('setting-prayer-method').value) || 13;
        const countrySelect = document.getElementById('setting-prayer-country');
        const stateSelect = document.getElementById('setting-prayer-state');
        const citySelect = document.getElementById('setting-prayer-city');
        if (countrySelect && countrySelect.value) {
            appSettings.prayer_country_id = parseInt(countrySelect.value);
        }
        if (stateSelect && stateSelect.value) {
            appSettings.prayer_state_id = parseInt(stateSelect.value);
        }
        if (citySelect && citySelect.value) {
            appSettings.prayer_city_id = parseInt(citySelect.value);
            appSettings.prayer_city_name = citySelect.options[citySelect.selectedIndex].text;
            if (appSettings.prayer_source === 'diyanet') {
                localStorage.removeItem(`diyanet_prayer_times_${appSettings.prayer_city_id}`);
            }
        }

        appSettings.gemini_api_key = document.getElementById('setting-gemini-key').value.trim();
        const defaultTabSel = document.getElementById('setting-default-tab');
        if (defaultTabSel && defaultTabSel.value) {
            appSettings.default_tab_id = defaultTabSel.value;
        }
        const dockSideSel = document.getElementById('setting-dock-side');
        if (dockSideSel && (dockSideSel.value === 'left' || dockSideSel.value === 'right')) {
            appSettings.dock_side = dockSideSel.value;
        }
        const dockAutoHideEl = document.getElementById('setting-dock-autohide');
        if (dockAutoHideEl) {
            appSettings.dock_autohide = dockAutoHideEl.checked;
        }
        const activeThemeBtn = document.querySelector('#setting-theme-picker .theme-chip.active');
        if (activeThemeBtn) appSettings.theme = activeThemeBtn.getAttribute('data-theme') || 'glass';
        const activeAccentBtn = document.querySelector('#setting-accent-picker .accent-swatch.active');
        if (activeAccentBtn) appSettings.accent = activeAccentBtn.getAttribute('data-accent') || 'blue';
        const radiusSel = document.getElementById('setting-radius');
        if (radiusSel && radiusSel.value) appSettings.radius = radiusSel.value;

        // Mock/Web mode save
        localStorage.setItem('niltab_settings', JSON.stringify(appSettings));
        document.getElementById('settings-overlay').classList.add('hidden');
        initApp();
    });

    // Calendar month navigation buttons
    document.getElementById('btn-calendar-prev').addEventListener('click', (e) => {
        e.stopPropagation();
        displayedMonth--;
        if (displayedMonth < 0) {
            displayedMonth = 11;
            displayedYear--;
        }
        renderCalendarGrid();
    });

    document.getElementById('btn-calendar-next').addEventListener('click', (e) => {
        e.stopPropagation();
        displayedMonth++;
        if (displayedMonth > 11) {
            displayedMonth = 0;
            displayedYear++;
        }
        renderCalendarGrid();
    });

    // Weather Widget Click -> Open Forecast Modal
    document.getElementById('weather-widget').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('weather-modal').classList.remove('hidden');
        renderForecastModal(lastWeatherData);
    });

    document.getElementById('weather-close-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('weather-modal').classList.add('hidden');
    });

    document.getElementById('btn-forecast-search').addEventListener('click', async () => {
        const cityInput = document.getElementById('forecast-city-input').value.trim();
        const feedback = document.getElementById('forecast-location-feedback');
        const t = i18n[appSettings.language] || i18n.tr;

        if (!cityInput) return;
        feedback.style.color = '#ffffff';
        feedback.textContent = t.city_search_searching;

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityInput)}&format=json&limit=1`);
            const data = await response.json();
            if (data && data.length > 0) {
                const item = data[0];
                appSettings.weather_city = cityInput;
                appSettings.weather_lat = parseFloat(item.lat);
                appSettings.weather_lon = parseFloat(item.lon);

                feedback.style.color = '#2ecc71';
                feedback.textContent = `${t.city_search_saved} (${cityInput})`;

                await saveSettingsQuietly();
                await initWeather();
                await initPrayerTimes();

                // Re-render forecast
                setTimeout(() => {
                    renderForecastModal(lastWeatherData);
                }, 1000);
            } else {
                feedback.style.color = '#e74c3c';
                feedback.textContent = t.city_search_not_found;
            }
        } catch (e) {
            console.error("Geocoding failed:", e);
            feedback.style.color = '#e74c3c';
            feedback.textContent = t.weather_error;
        }
    });

    document.getElementById('btn-forecast-gps').addEventListener('click', () => {
        requestGeolocationAndSave('forecast-location-feedback');
    });

    // Sayfa sekmesine geri dönüldüğünde veya internet bağlantısı sağlandığında 5 dakika geçmişse hava durumunu hemen güncelle
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            updateClock();
            scheduleClockTick();
        }
        if (!document.hidden && appSettings.weather_enabled) {
            if (Date.now() - lastWeatherFetchTime >= WEATHER_UPDATE_INTERVAL) {
                initWeather();
            }
        }
    });

    window.addEventListener('focus', () => {
        updateClock();
        scheduleClockTick();
    });

    window.addEventListener('online', () => {
        if (appSettings.weather_enabled && (Date.now() - lastWeatherFetchTime >= WEATHER_UPDATE_INTERVAL)) {
            initWeather();
        }
    });

    setupCustomTabListeners();
}

async function saveSettingsQuietly() {
    localStorage.setItem('niltab_settings', JSON.stringify(appSettings));
    syncExtensionStorage();
}

function syncExtensionStorage() {
    if (!IS_EXTENSION || !chrome.storage || !chrome.storage.local) return Promise.resolve();
    const wIcon = document.getElementById('weather-icon');
    const wTemp = document.getElementById('weather-temp');
    const wCity = document.getElementById('weather-location');
    const payload = {
        settings: {
            language: appSettings.language || 'tr',
            custom_tabs: appSettings.custom_tabs || [],
            default_tab_id: appSettings.default_tab_id || HOME_TAB_ID,
            dock_side: appSettings.dock_side === 'right' ? 'right' : 'left',
            dock_autohide: Boolean(appSettings.dock_autohide),
            weather_enabled: appSettings.weather_enabled !== false,
            weather_city: appSettings.weather_city || '',
            prayer_enabled: appSettings.prayer_enabled !== false,
            search_engine: appSettings.search_engine || 'google',
            theme: appSettings.theme || 'glass',
            accent: appSettings.accent || 'blue'
        },
        weather: {
            iconKey: (wIcon && wIcon.dataset.iconKey) || 'w-sun',
            temp: wTemp ? wTemp.textContent : '--°C',
            city: wCity ? wCity.textContent : (appSettings.weather_city || ''),
            updatedAt: Date.now()
        },
        prayers: loadedPrayers ? {
            dateKey: new Date().toDateString(),
            times: loadedPrayers
        } : null
    };
    return new Promise((resolve) => {
        try {
            chrome.storage.local.set({ niltab_sync: payload }, () => resolve());
        } catch (e) {
            resolve();
        }
    });
}

// RFC 5545 ICS parser with line unfolding, UTC/TZID local conversion, and RRULE expansion
function parseIcsContentJS(content, sourceName) {
    const events = [];
    // Unfold RFC 5545 folded lines (CRLF/LF followed by space or tab)
    const unfolded = String(content || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').replace(/\r\n/g, '\n');
    const rawBlocks = unfolded.split('BEGIN:VEVENT');

    const now = new Date();
    const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30, 0, 0, 0);
    const windowEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 120, 23, 59, 59);

    for (let i = 1; i < rawBlocks.length; i++) {
        const block = rawBlocks[i].split('END:VEVENT')[0];
        const lines = block.split('\n');
        let summary = '';
        let description = '';
        let status = '';
        let dtStart = null;
        let dtEnd = null;
        let rruleStr = '';
        const exdates = new Set();

        for (const rawLine of lines) {
            const line = rawLine.trim();
            const colonIdx = line.indexOf(':');
            if (colonIdx <= 0) continue;

            const left = line.substring(0, colonIdx);
            const val = line.substring(colonIdx + 1);
            const parts = left.split(';');
            const prop = parts[0].toUpperCase();
            let tzid = null;
            for (let p = 1; p < parts.length; p++) {
                const kv = parts[p].split('=');
                if (kv[0] && kv[0].toUpperCase() === 'TZID' && kv[1]) {
                    tzid = kv[1].replace(/^"|"$/g, '');
                }
            }

            if (prop === 'DTSTART') dtStart = parseIcsDateToLocal(val, tzid);
            else if (prop === 'DTEND') dtEnd = parseIcsDateToLocal(val, tzid);
            else if (prop === 'SUMMARY') summary = unescapeIcsText(val);
            else if (prop === 'DESCRIPTION') description = unescapeIcsText(val);
            else if (prop === 'STATUS') status = val.toUpperCase();
            else if (prop === 'RRULE') rruleStr = val;
            else if (prop === 'EXDATE') {
                val.split(',').forEach((item) => {
                    const ex = parseIcsDateToLocal(item.trim(), tzid);
                    if (ex) exdates.add(formatLocalIsoDateOnly(ex));
                });
            }
        }

        if (!summary || !dtStart || status === 'CANCELLED') continue;

        const durationMs = (dtEnd && dtEnd.getTime() > dtStart.getTime())
            ? (dtEnd.getTime() - dtStart.getTime())
            : 3600000;

        if (rruleStr) {
            const occurrences = expandIcsRrule(dtStart, rruleStr, windowStart, windowEnd, exdates);
            occurrences.forEach((occStart) => {
                const occEnd = new Date(occStart.getTime() + durationMs);
                events.push({
                    summary,
                    description,
                    start: formatDateToLocalIso(occStart),
                    end: formatDateToLocalIso(occEnd),
                    source: sourceName
                });
            });
        } else if (dtStart >= windowStart && dtStart <= windowEnd) {
            events.push({
                summary,
                description,
                start: formatDateToLocalIso(dtStart),
                end: formatDateToLocalIso(dtEnd || new Date(dtStart.getTime() + durationMs)),
                source: sourceName
            });
        }
    }
    return events;
}

function unescapeIcsText(text) {
    return String(text || '')
        .replace(/\\n/gi, '\n')
        .replace(/\\,/g, ',')
        .replace(/\\;/g, ';')
        .replace(/\\\\/g, '\\');
}

function formatDateToLocalIso(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatLocalIsoDateOnly(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseIcsDateToLocal(rawVal, tzid) {
    const v = String(rawVal || '').trim();
    if (v.length < 8) return null;
    const year = parseInt(v.substring(0, 4), 10);
    const month = parseInt(v.substring(4, 6), 10) - 1;
    const day = parseInt(v.substring(6, 8), 10);
    if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return null;

    if (!v.includes('T') || v.length < 15) {
        return new Date(year, month, day, 0, 0, 0);
    }

    const hour = parseInt(v.substring(9, 11), 10) || 0;
    const minute = parseInt(v.substring(11, 13), 10) || 0;
    const second = parseInt(v.substring(13, 15), 10) || 0;

    if (v.endsWith('Z')) {
        return new Date(Date.UTC(year, month, day, hour, minute, second));
    }

    if (tzid) {
        try {
            // Convert wall-clock time in IANA tzid to exact UTC instant -> local Date
            const guessUtc = new Date(Date.UTC(year, month, day, hour, minute, second));
            const parts = new Intl.DateTimeFormat('en-US', {
                timeZone: tzid,
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit',
                hour12: false
            }).formatToParts(guessUtc);
            const map = {};
            parts.forEach((p) => { map[p.type] = p.value; });
            const asTzUtc = Date.UTC(
                parseInt(map.year, 10),
                parseInt(map.month, 10) - 1,
                parseInt(map.day, 10),
                parseInt(map.hour === '24' ? '0' : map.hour, 10),
                parseInt(map.minute, 10),
                parseInt(map.second, 10)
            );
            const offsetMs = asTzUtc - guessUtc.getTime();
            return new Date(guessUtc.getTime() - offsetMs);
        } catch (e) {
            // Fallback to local wall-clock if unknown TZID
        }
    }

    return new Date(year, month, day, hour, minute, second);
}

function expandIcsRrule(dtStart, rruleStr, windowStart, windowEnd, exdates) {
    const rule = {};
    rruleStr.split(';').forEach((part) => {
        const [k, v] = part.split('=');
        if (k && v) rule[k.toUpperCase()] = v.toUpperCase();
    });

    const freq = rule.FREQ;
    if (!freq) return [dtStart];
    const interval = Math.max(1, parseInt(rule.INTERVAL || '1', 10) || 1);
    const countLimit = rule.COUNT ? parseInt(rule.COUNT, 10) : Infinity;
    const untilDate = rule.UNTIL ? parseIcsDateToLocal(rule.UNTIL, null) : null;
    const hardEnd = (untilDate && untilDate < windowEnd) ? untilDate : windowEnd;

    const results = [];
    const MAX_ITER = 600;
    let totalGenerated = 0;

    const pushIfValid = (candidate) => {
        if (candidate < dtStart) return;
        if (candidate > hardEnd) return;
        totalGenerated++;
        if (totalGenerated > countLimit) return;
        if (candidate >= windowStart && !exdates.has(formatLocalIsoDateOnly(candidate))) {
            results.push(candidate);
        }
    };

    const dayMap = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

    if (freq === 'WEEKLY' && rule.BYDAY) {
        const targetDays = rule.BYDAY.split(',')
            .map((d) => dayMap[d.slice(-2)])
            .filter((d) => d !== undefined)
            .sort((a, b) => a - b);

        if (targetDays.length > 0) {
            const weekCursor = new Date(dtStart);
            weekCursor.setDate(weekCursor.getDate() - weekCursor.getDay()); // Sunday of start week
            for (let w = 0; w < MAX_ITER && weekCursor <= hardEnd && totalGenerated < countLimit; w++) {
                for (const dow of targetDays) {
                    const cand = new Date(
                        weekCursor.getFullYear(),
                        weekCursor.getMonth(),
                        weekCursor.getDate() + dow,
                        dtStart.getHours(),
                        dtStart.getMinutes(),
                        dtStart.getSeconds()
                    );
                    pushIfValid(cand);
                }
                weekCursor.setDate(weekCursor.getDate() + 7 * interval);
            }
            return results;
        }
    }

    const cursor = new Date(dtStart);
    for (let i = 0; i < MAX_ITER && cursor <= hardEnd && totalGenerated < countLimit; i++) {
        pushIfValid(new Date(cursor));
        if (freq === 'DAILY') cursor.setDate(cursor.getDate() + interval);
        else if (freq === 'WEEKLY') cursor.setDate(cursor.getDate() + 7 * interval);
        else if (freq === 'MONTHLY') cursor.setMonth(cursor.getMonth() + interval);
        else if (freq === 'YEARLY') cursor.setFullYear(cursor.getFullYear() + interval);
        else break;
    }

    return results;
}

// --- Search Bar Widget ---
function setupSearchBar() {
    const engineBtn = document.getElementById('engine-select-btn');
    const dropdown = document.getElementById('engine-dropdown-list');
    const inputField = document.getElementById('search-input-field');
    const searchBtn = document.getElementById('search-execute-btn');

    if (!engineBtn || !dropdown || !inputField || !searchBtn) return;

    // Load active engine
    const activeEngine = appSettings.search_engine || 'google';
    setSearchEngine(activeEngine);

    // Toggle dropdown
    engineBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
        engineBtn.classList.toggle('active');
    });

    // Close dropdown on click outside
    document.addEventListener('click', () => {
        dropdown.classList.remove('show');
        engineBtn.classList.remove('active');
    });

    // Select engine option
    dropdown.querySelectorAll('.engine-opt').forEach(opt => {
        opt.addEventListener('click', async (e) => {
            e.stopPropagation();
            const engine = opt.getAttribute('data-engine');
            setSearchEngine(engine);
            dropdown.classList.remove('show');
            engineBtn.classList.remove('active');

            // Save choice
            appSettings.search_engine = engine;
            await saveSettingsQuietly();
        });
    });

    // Execute search on enter
    inputField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const query = inputField.value.trim();
            if (query) {
                performSearch(query);
            }
        }
    });

    // Execute search on button click
    searchBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const query = inputField.value.trim();
        if (query) {
            performSearch(query);
        }
    });
}

function setSearchEngine(engine) {
    const iconEl = document.getElementById('current-engine-icon');
    const nameEl = document.getElementById('current-engine-name');
    const inputField = document.getElementById('search-input-field');
    const dropdown = document.getElementById('engine-dropdown-list');

    if (!iconEl || !nameEl || !inputField || !dropdown) return;

    const t = i18n[appSettings.language] || i18n.tr;
    let iconName = 'globe';
    let name = 'Google';
    let placeholder = t.search_google;

    if (engine === 'startpage') {
        iconName = 'shield';
        name = 'StartPage';
        placeholder = t.search_startpage;
    } else if (engine === 'duckduckgo') {
        iconName = 'compass';
        name = 'DuckDuckGo';
        placeholder = t.search_duckduckgo;
    }

    iconEl.replaceChildren(createSvgIconEl(iconName, 14));
    nameEl.textContent = name;
    inputField.placeholder = placeholder;

    // Update selected class in dropdown
    dropdown.querySelectorAll('.engine-opt').forEach(opt => {
        if (opt.getAttribute('data-engine') === engine) {
            opt.classList.add('selected');
        } else {
            opt.classList.remove('selected');
        }
    });
}

function performSearch(query) {
    const engine = appSettings.search_engine || 'google';
    let url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;

    if (engine === 'startpage') {
        url = `https://www.startpage.com/sp/search?query=${encodeURIComponent(query)}`;
    } else if (engine === 'duckduckgo') {
        url = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
    }

    window.open(url, '_blank');
}

// ============================================================
// Custom Top Tab Bar & Embedded Website Tabs (Chrome Extension)
// ============================================================

function ensureExtensionFrameRules() {
    if (!IS_EXTENSION) return Promise.resolve(false);
    if (frameRulesReadyPromise) return frameRulesReadyPromise;

    frameRulesReadyPromise = new Promise((resolve) => {
        let settled = false;
        const finish = (ok) => {
            if (!settled) {
                settled = true;
                resolve(ok);
            }
        };
        const timer = setTimeout(() => finish(false), 1500);
        try {
            chrome.runtime.sendMessage({ type: 'NILTAB_REGISTER_FRAME_RULES' }, (res) => {
                clearTimeout(timer);
                if (chrome.runtime.lastError) {
                    console.warn('NilTab frame rule registration:', chrome.runtime.lastError.message);
                    finish(false);
                    return;
                }
                finish(Boolean(res && res.ok));
            });
        } catch (err) {
            clearTimeout(timer);
            finish(false);
        }
    });

    return frameRulesReadyPromise;
}

function normalizeTabUrl(raw) {
    let value = String(raw ?? '').trim();
    if (!value) return null;
    // Auto-prepend https:// only when no URL scheme is present
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
        value = `https://${value}`;
    }
    return safeHttpUrl(value);
}

function generateCustomTabId() {
    return `tab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeCustomTabsState() {
    if (!Array.isArray(appSettings.custom_tabs)) {
        appSettings.custom_tabs = [];
    }
    appSettings.custom_tabs = appSettings.custom_tabs
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
            const url = normalizeTabUrl(item.url);
            if (!url) return null;
            const title = String(item.title || '').trim() || new URL(url).hostname;
            const id = String(item.id || '').trim() || generateCustomTabId();
            const show_niltab_bar = item.show_niltab_bar !== false;
            const split_url = item.split_url ? normalizeTabUrl(item.split_url) : null;
            const split_direction = item.split_direction === 'vertical' ? 'vertical' : 'horizontal';
            const rawRatio = Number(item.split_ratio);
            const split_ratio = Number.isFinite(rawRatio) ? Math.min(80, Math.max(20, rawRatio)) : 50;
            const open_mode = (!split_url && item.open_mode === 'native') ? 'native' : 'iframe';
            return { id, title, url, show_niltab_bar, open_mode, split_url, split_direction, split_ratio };
        })
        .filter(Boolean);

    const validIds = new Set([HOME_TAB_ID, ...appSettings.custom_tabs.map((t) => t.id)]);
    if (!validIds.has(appSettings.default_tab_id)) {
        appSettings.default_tab_id = HOME_TAB_ID;
    }
    if (!validIds.has(activeTabId)) {
        activeTabId = HOME_TAB_ID;
    }
}

function pruneStaleTabFrames() {
    const framesHost = document.getElementById('web-tab-frames');
    if (!framesHost) return;
    const validIds = new Set((appSettings.custom_tabs || []).map((t) => t.id));
    framesHost.querySelectorAll('.web-tab-pane').forEach((pane) => {
        const id = pane.getAttribute('data-tab-id');
        if (!validIds.has(id)) {
            pane.remove();
        }
    });
}

function applyDockLayout() {
    const dock = document.getElementById('niltab-dock');
    if (!dock) return;
    const side = appSettings.dock_side === 'right' ? 'right' : 'left';
    const autohide = Boolean(appSettings.dock_autohide);

    dock.classList.toggle('dock-left', side === 'left');
    dock.classList.toggle('dock-right', side === 'right');
    dock.classList.toggle('dock-autohide', autohide);

    document.body.classList.toggle('dock-pinned-left', !autohide && side === 'left');
    document.body.classList.toggle('dock-pinned-right', !autohide && side === 'right');
}

function initCustomTabs() {
    sanitizeCustomTabsState();
    pruneStaleTabFrames();
    applyDockLayout();
    syncExtensionStorage();

    // Warm up extension DNR session rules early
    if (IS_EXTENSION) {
        ensureExtensionFrameRules();
    }

    renderTopTabBar();

    if (!initialTabApplied) {
        initialTabApplied = true;
        const params = new URLSearchParams(window.location.search);
        const requestedTab = params.get('tab');
        const requestedOpen = params.get('open');
        const targetId = requestedTab || appSettings.default_tab_id || HOME_TAB_ID;

        if (targetId !== HOME_TAB_ID && IS_EXTENSION) {
            const targetTab = (appSettings.custom_tabs || []).find((t) => t.id === targetId);
            if (targetTab && targetTab.open_mode === 'native') {
                const safe = safeHttpUrl(targetTab.url);
                if (safe) {
                    syncExtensionStorage().then(() => window.location.replace(safe));
                    return;
                }
            }
        }

        switchToTab(targetId);

        if (requestedOpen === 'settings') {
            setTimeout(() => openSettingsModal(), 50);
        } else if (requestedOpen === 'prayer') {
            setTimeout(() => {
                openSettingsModal();
                const btn = document.querySelector('.settings-tabs .tab-btn[data-tab="tab-widgets"]');
                if (btn) btn.click();
            }, 50);
        } else if (requestedOpen === 'weather') {
            setTimeout(() => {
                const wm = document.getElementById('weather-modal');
                if (wm) {
                    wm.classList.remove('hidden');
                    renderForecastModal(lastWeatherData);
                }
            }, 50);
        }
    } else {
        switchToTab(activeTabId);
    }
}

function renderTopTabBar() {
    const listEl = document.getElementById('niltab-tabs-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    const t = T();
    const defaultId = appSettings.default_tab_id || HOME_TAB_ID;

    // 1. Pinned NilTab Home tab
    const homeTab = buildTopTabElement({
        id: HOME_TAB_ID,
        title: t.tab_home_title || 'NilTab',
        isHome: true,
        isDefault: defaultId === HOME_TAB_ID,
        isActive: activeTabId === HOME_TAB_ID
    });
    listEl.appendChild(homeTab);

    // 2. User custom website tabs
    (appSettings.custom_tabs || []).forEach((tab) => {
        const el = buildTopTabElement({
            id: tab.id,
            title: tab.title,
            url: tab.url,
            isHome: false,
            isDefault: defaultId === tab.id,
            isActive: activeTabId === tab.id
        });
        listEl.appendChild(el);
    });
}

function buildTopTabElement({ id, title, url, isHome, isDefault, isActive }) {
    const t = T();
    const tabEl = document.createElement('div');
    tabEl.className = 'niltab-tab' + (isActive ? ' active' : '');
    tabEl.setAttribute('role', 'tab');
    tabEl.setAttribute('aria-selected', isActive ? 'true' : 'false');
    tabEl.setAttribute('data-tab-id', id);
    tabEl.title = isHome ? title : `${title} (${url})`;

    // Icon slot (+ subtle gold dot if this tab is the default new tab)
    const iconSlot = document.createElement('span');
    iconSlot.className = 'dock-icon-slot';

    if (isHome) {
        const img = document.createElement('img');
        img.src = 'niltablogo.png';
        img.alt = '';
        img.className = 'niltab-tab-icon';
        iconSlot.appendChild(img);
    } else {
        const fallback = document.createElement('span');
        fallback.className = 'niltab-tab-fallback-icon hidden';
        fallback.replaceChildren(createSvgIconEl('globe', 16));

        const img = document.createElement('img');
        img.alt = '';
        img.className = 'niltab-tab-icon';
        try {
            const host = new URL(url).hostname;
            img.src = `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(host)}`;
        } catch (e) {
            img.classList.add('hidden');
            fallback.classList.remove('hidden');
        }
        img.addEventListener('error', () => {
            img.classList.add('hidden');
            fallback.classList.remove('hidden');
        });
        iconSlot.appendChild(img);
        iconSlot.appendChild(fallback);
    }

    if (isDefault) {
        const dot = document.createElement('span');
        dot.className = 'niltab-default-dot';
        dot.title = t.lbl_tab_is_default;
        iconSlot.appendChild(dot);
    }
    tabEl.appendChild(iconSlot);

    // Title (revealed when dock expands)
    const titleSpan = document.createElement('span');
    titleSpan.className = 'niltab-tab-title';
    titleSpan.textContent = title;
    tabEl.appendChild(titleSpan);

    // Subtle ⋯ button (visible only on hover when dock is expanded)
    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'niltab-tab-more';
    moreBtn.textContent = '⋯';
    moreBtn.title = isHome ? t.lbl_tab_make_default : t.lbl_tab_edit;
    moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rect = moreBtn.getBoundingClientRect();
        openTabContextMenu({ id, url, isHome, isDefault }, rect.right + 6, rect.top);
    });
    tabEl.appendChild(moreBtn);

    tabEl.addEventListener('click', () => {
        closeTabContextMenu();
        switchToTab(id);
    });

    tabEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openTabContextMenu({ id, url, isHome, isDefault }, e.clientX, e.clientY);
    });

    return tabEl;
}

function openTabContextMenu({ id, url, isHome, isDefault }, clientX, clientY) {
    const menu = document.getElementById('tab-context-menu');
    const dock = document.getElementById('niltab-dock');
    if (!menu) return;

    const t = T();
    menu.innerHTML = '';

    const addItem = (iconName, label, onClick, opts = {}) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tab-ctx-item' + (opts.danger ? ' danger' : '') + (opts.active ? ' is-active' : '');
        const ico = document.createElement('span');
        ico.className = 'tab-ctx-ico';
        ico.replaceChildren(createSvgIconEl(iconName, 14));
        const txt = document.createElement('span');
        txt.textContent = label;
        btn.appendChild(ico);
        btn.appendChild(txt);
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeTabContextMenu();
            onClick();
        });
        menu.appendChild(btn);
    };

    const addSep = () => {
        const sep = document.createElement('div');
        sep.className = 'tab-ctx-sep';
        menu.appendChild(sep);
    };

    addItem(
        isDefault ? 'star-fill' : 'star',
        isDefault ? t.lbl_tab_is_default : t.lbl_tab_make_default,
        () => setDefaultTab(id),
        { active: isDefault }
    );

    if (!isHome) {
        const tabObj = (appSettings.custom_tabs || []).find((item) => item.id === id);
        const hybridOn = tabObj ? tabObj.show_niltab_bar !== false : true;
        const isNative = tabObj && tabObj.open_mode === 'native';
        addSep();
        addItem(
            hybridOn ? 'panel-top' : 'square',
            hybridOn ? t.lbl_hybrid_hide : t.lbl_hybrid_show,
            () => setTabHybridBar(id, !hybridOn)
        );
        if (IS_EXTENSION && !(tabObj && tabObj.split_url)) {
            addItem(
                isNative ? 'window' : 'lock',
                isNative ? t.lbl_tab_switch_iframe : t.lbl_tab_switch_native,
                () => setTabOpenMode(id, isNative ? 'iframe' : 'native')
            );
        }
        if (tabObj && tabObj.split_url) {
            addItem('split', t.lbl_split_flip, () => flipTabSplitDirection(id));
            addItem('swap', t.lbl_split_swap, () => swapTabSplitUrls(id));
        }
        addItem('refresh', t.lbl_tab_reload, () => {
            switchToTab(id).then(() => reloadCustomTabFrame(id));
        });
        if (url) {
            addItem('external', t.lbl_tab_open_external, () => {
                const safe = safeHttpUrl(url);
                if (safe) window.open(safe, '_blank', 'noopener,noreferrer');
            });
        }
        addItem('edit', t.lbl_tab_edit, () => openTabDialog(id));
        addSep();
        addItem('trash', t.lbl_tab_delete, () => deleteCustomTab(id), { danger: true });
    }

    menu.classList.remove('hidden');
    if (dock) dock.classList.add('menu-open');

    // Keep menu inside viewport bounds
    const menuW = menu.offsetWidth || 200;
    const menuH = menu.offsetHeight || 160;
    const left = Math.min(Math.max(8, clientX), window.innerWidth - menuW - 8);
    const top = Math.min(Math.max(8, clientY), window.innerHeight - menuH - 8);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
}

function closeTabContextMenu() {
    const menu = document.getElementById('tab-context-menu');
    const dock = document.getElementById('niltab-dock');
    if (menu) menu.classList.add('hidden');
    if (dock) dock.classList.remove('menu-open');
}

function reloadCustomTabFrame(tabId) {
    const framesHost = document.getElementById('web-tab-frames');
    if (!framesHost) return;
    const pane = framesHost.querySelector(`.web-tab-pane[data-tab-id="${CSS.escape(tabId)}"]`);
    if (!pane) return;
    pane.querySelectorAll('.web-tab-frame').forEach((frame) => {
        if (frame.getAttribute('data-url')) {
            frame.src = frame.getAttribute('data-url');
        }
    });
}

function flipTabSplitDirection(tabId) {
    const tab = (appSettings.custom_tabs || []).find((item) => item.id === tabId);
    if (!tab || !tab.split_url) return;
    tab.split_direction = tab.split_direction === 'vertical' ? 'horizontal' : 'vertical';
    saveSettingsQuietly();
    const framesHost = document.getElementById('web-tab-frames');
    const pane = framesHost && framesHost.querySelector(`.web-tab-pane[data-tab-id="${CSS.escape(tabId)}"]`);
    if (pane) {
        pane.classList.toggle('split-horizontal', tab.split_direction !== 'vertical');
        pane.classList.toggle('split-vertical', tab.split_direction === 'vertical');
    }
}

function swapTabSplitUrls(tabId) {
    const tab = (appSettings.custom_tabs || []).find((item) => item.id === tabId);
    if (!tab || !tab.split_url) return;
    const tmp = tab.url;
    tab.url = tab.split_url;
    tab.split_url = tmp;
    tab.split_ratio = 100 - (Number(tab.split_ratio) || 50);
    saveSettingsQuietly();
    const framesHost = document.getElementById('web-tab-frames');
    const pane = framesHost && framesHost.querySelector(`.web-tab-pane[data-tab-id="${CSS.escape(tabId)}"]`);
    if (pane) pane.remove();
    if (activeTabId === tabId) {
        switchToTab(tabId);
    }
    renderTopTabBar();
    renderSettingsCustomTabs();
}

function createWebIframe(url) {
    const frame = document.createElement('iframe');
    frame.className = 'web-tab-frame';
    frame.setAttribute('data-url', url);
    frame.setAttribute('allow', 'clipboard-read; clipboard-write; fullscreen; autoplay; microphone; camera');
    frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    frame.src = url;
    return frame;
}

function attachSplitResizer(resizer, pane, tab) {
    resizer.title = T().lbl_split_reset_hint;

    resizer.addEventListener('dblclick', (e) => {
        e.preventDefault();
        tab.split_ratio = 50;
        pane.style.setProperty('--split-ratio', '50%');
        saveSettingsQuietly();
    });

    resizer.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const framesHost = document.getElementById('web-tab-frames');
        if (framesHost) framesHost.classList.add('is-resizing');
        resizer.classList.add('dragging');

        const isVertical = pane.classList.contains('split-vertical');
        const rect = pane.getBoundingClientRect();

        const onMove = (ev) => {
            const raw = isVertical
                ? ((ev.clientY - rect.top) / rect.height) * 100
                : ((ev.clientX - rect.left) / rect.width) * 100;
            const clamped = Math.min(80, Math.max(20, Math.round(raw * 10) / 10));
            tab.split_ratio = clamped;
            pane.style.setProperty('--split-ratio', `${clamped}%`);
        };

        const onUp = () => {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            if (framesHost) framesHost.classList.remove('is-resizing');
            resizer.classList.remove('dragging');
            saveSettingsQuietly();
        };

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    });
}

function buildTabPane(tab, validUrl, validSplitUrl) {
    const pane = document.createElement('div');
    pane.className = 'web-tab-pane active';
    pane.setAttribute('data-tab-id', tab.id);
    pane.setAttribute('data-url', validUrl);
    pane.setAttribute('data-split-url', validSplitUrl || '');

    if (validSplitUrl) {
        const dir = tab.split_direction === 'vertical' ? 'vertical' : 'horizontal';
        const ratio = Number.isFinite(Number(tab.split_ratio)) ? Math.min(80, Math.max(20, Number(tab.split_ratio))) : 50;
        pane.classList.add(dir === 'vertical' ? 'split-vertical' : 'split-horizontal');
        pane.style.setProperty('--split-ratio', `${ratio}%`);

        const slot1 = document.createElement('div');
        slot1.className = 'split-slot split-slot-primary';
        slot1.appendChild(createWebIframe(validUrl));

        const resizer = document.createElement('div');
        resizer.className = 'split-resizer';
        attachSplitResizer(resizer, pane, tab);

        const slot2 = document.createElement('div');
        slot2.className = 'split-slot';
        slot2.appendChild(createWebIframe(validSplitUrl));

        pane.appendChild(slot1);
        pane.appendChild(resizer);
        pane.appendChild(slot2);
    } else {
        const slot = document.createElement('div');
        slot.className = 'split-slot';
        slot.appendChild(createWebIframe(validUrl));
        pane.appendChild(slot);
    }

    return pane;
}

function updateHybridBarVisibility(tab) {
    const bar = document.getElementById('niltab-hybrid-bar');
    const reveal = document.getElementById('btn-hybrid-reveal');
    if (!bar || !reveal) return;
    const show = !tab || tab.show_niltab_bar !== false;
    bar.classList.toggle('hidden', !show);
    reveal.classList.toggle('hidden', show);
}

function setTabHybridBar(tabId, show) {
    const tab = (appSettings.custom_tabs || []).find((item) => item.id === tabId);
    if (!tab) return;
    tab.show_niltab_bar = Boolean(show);
    saveSettingsQuietly();
    if (activeTabId === tabId) {
        updateHybridBarVisibility(tab);
    }
}

function setTabOpenMode(tabId, mode) {
    const tab = (appSettings.custom_tabs || []).find((item) => item.id === tabId);
    if (!tab) return;
    tab.open_mode = mode === 'native' ? 'native' : 'iframe';
    saveSettingsQuietly();
    if (activeTabId === tabId) {
        switchToTab(tabId);
    }
}

async function switchToTab(tabId) {
    const viewport = document.getElementById('web-tab-viewport');
    const framesHost = document.getElementById('web-tab-frames');
    const webControls = document.getElementById('web-tab-controls');
    const externalLink = document.getElementById('btn-tab-external');
    const flipBtn = document.getElementById('btn-tab-split-flip');
    const swapBtn = document.getElementById('btn-tab-split-swap');

    if (tabId === HOME_TAB_ID) {
        activeTabId = HOME_TAB_ID;
        if (viewport) viewport.classList.add('hidden');
        if (webControls) webControls.classList.add('hidden');
        if (flipBtn) flipBtn.classList.add('hidden');
        if (swapBtn) swapBtn.classList.add('hidden');
        document.body.classList.remove('web-tab-active');
        document.title = 'NilTab';
        renderTopTabBar();
        return;
    }

    const tab = (appSettings.custom_tabs || []).find((item) => item.id === tabId);
    if (!tab) {
        switchToTab(HOME_TAB_ID);
        return;
    }

    const validUrl = safeHttpUrl(tab.url);
    if (!validUrl) {
        switchToTab(HOME_TAB_ID);
        return;
    }
    const validSplitUrl = tab.split_url ? safeHttpUrl(tab.split_url) : null;

    // Logged-in / Native Mode: open the site directly at top-level so cookies/sessions work,
    // and let overlay.js render the NilTab Hybrid Bar + Arc/Zen Dock inside Shadow DOM.
    if (!validSplitUrl && tab.open_mode === 'native' && IS_EXTENSION) {
        await syncExtensionStorage();
        window.location.href = validUrl;
        return;
    }

    activeTabId = tab.id;
    document.body.classList.add('web-tab-active');
    if (viewport) viewport.classList.remove('hidden');
    if (webControls) webControls.classList.remove('hidden');
    if (flipBtn) flipBtn.classList.toggle('hidden', !validSplitUrl);
    if (swapBtn) swapBtn.classList.toggle('hidden', !validSplitUrl);
    if (externalLink) externalLink.href = validUrl;
    document.title = `${tab.title} — NilTab`;
    updateHybridBarVisibility(tab);
    syncHybridWeather();
    renderTopTabBar();

    // Wait for Chrome Extension session DNR rules before loading the iframe(s)
    if (IS_EXTENSION) {
        await ensureExtensionFrameRules();
    }

    // Guard against user switching tabs while awaiting rules
    if (activeTabId !== tab.id || !framesHost) return;

    let targetPane = null;
    framesHost.querySelectorAll('.web-tab-pane').forEach((pane) => {
        if (pane.getAttribute('data-tab-id') === tab.id) {
            targetPane = pane;
        } else {
            pane.classList.remove('active');
        }
    });

    const needsRebuild = !targetPane ||
        targetPane.getAttribute('data-url') !== validUrl ||
        targetPane.getAttribute('data-split-url') !== (validSplitUrl || '');

    if (needsRebuild) {
        if (targetPane) targetPane.remove();
        targetPane = buildTabPane(tab, validUrl, validSplitUrl);
        framesHost.appendChild(targetPane);
    } else {
        if (validSplitUrl) {
            const isVert = tab.split_direction === 'vertical';
            targetPane.classList.toggle('split-vertical', isVert);
            targetPane.classList.toggle('split-horizontal', !isVert);
            targetPane.style.setProperty('--split-ratio', `${tab.split_ratio || 50}%`);
        }
        targetPane.classList.add('active');
    }
}

function setDefaultTab(tabId) {
    appSettings.default_tab_id = tabId;
    saveSettingsQuietly();
    renderTopTabBar();
    renderSettingsCustomTabs();
}

function deleteCustomTab(tabId) {
    appSettings.custom_tabs = (appSettings.custom_tabs || []).filter((t) => t.id !== tabId);
    if (appSettings.default_tab_id === tabId) {
        appSettings.default_tab_id = HOME_TAB_ID;
    }
    const framesHost = document.getElementById('web-tab-frames');
    if (framesHost) {
        const pane = framesHost.querySelector(`.web-tab-pane[data-tab-id="${CSS.escape(tabId)}"]`);
        if (pane) pane.remove();
    }
    saveSettingsQuietly();
    if (activeTabId === tabId) {
        switchToTab(HOME_TAB_ID);
    } else {
        renderTopTabBar();
    }
    renderSettingsCustomTabs();
}

function openTabDialog(editId = null) {
    const dialog = document.getElementById('tab-dialog');
    const titleEl = document.getElementById('tab-dialog-title');
    const nameInput = document.getElementById('diag-tab-name');
    const urlInput = document.getElementById('diag-tab-url');
    const url2Input = document.getElementById('diag-tab-url2');
    const splitDirGroup = document.getElementById('diag-tab-split-dir-group');
    const splitDirSelect = document.getElementById('diag-tab-split-dir');
    const defaultCheckbox = document.getElementById('diag-tab-default');
    const hybridCheckbox = document.getElementById('diag-tab-hybrid');
    const nativeCheckbox = document.getElementById('diag-tab-native');
    const nativeGroup = document.getElementById('diag-tab-native-group');
    const webHint = document.getElementById('tab-dialog-web-hint');
    if (!dialog) return;

    const t = T();
    editingCustomTabId = editId;

    if (editId) {
        const existing = (appSettings.custom_tabs || []).find((item) => item.id === editId);
        if (!existing) return;
        titleEl.textContent = t.lbl_edit_tab_title;
        nameInput.value = existing.title;
        urlInput.value = existing.url;
        if (url2Input) url2Input.value = existing.split_url || '';
        if (splitDirSelect) splitDirSelect.value = existing.split_direction === 'vertical' ? 'vertical' : 'horizontal';
        defaultCheckbox.checked = appSettings.default_tab_id === existing.id;
        if (hybridCheckbox) hybridCheckbox.checked = existing.show_niltab_bar !== false;
        if (nativeCheckbox) nativeCheckbox.checked = !existing.split_url && existing.open_mode === 'native';
    } else {
        titleEl.textContent = t.lbl_add_tab_title;
        nameInput.value = '';
        urlInput.value = '';
        if (url2Input) url2Input.value = '';
        if (splitDirSelect) splitDirSelect.value = 'horizontal';
        defaultCheckbox.checked = false;
        if (hybridCheckbox) hybridCheckbox.checked = true;
        if (nativeCheckbox) nativeCheckbox.checked = false;
    }

    const hasSecond = Boolean(url2Input && url2Input.value.trim());
    if (splitDirGroup) splitDirGroup.classList.toggle('hidden', !hasSecond);
    if (nativeGroup) {
        nativeGroup.classList.toggle('hidden', !IS_EXTENSION || hasSecond);
    }

    if (webHint) {
        webHint.classList.toggle('hidden', IS_EXTENSION);
    }

    dialog.classList.remove('hidden');
    urlInput.focus();
}

function closeTabDialog() {
    const dialog = document.getElementById('tab-dialog');
    if (dialog) dialog.classList.add('hidden');
    editingCustomTabId = null;
}

function saveTabDialog() {
    const nameInput = document.getElementById('diag-tab-name');
    const urlInput = document.getElementById('diag-tab-url');
    const url2Input = document.getElementById('diag-tab-url2');
    const splitDirSelect = document.getElementById('diag-tab-split-dir');
    const defaultCheckbox = document.getElementById('diag-tab-default');
    const hybridCheckbox = document.getElementById('diag-tab-hybrid');
    const nativeCheckbox = document.getElementById('diag-tab-native');
    const t = T();

    const validUrl = normalizeTabUrl(urlInput.value);
    if (!validUrl) {
        alert(t.lbl_tab_invalid_url);
        urlInput.focus();
        return;
    }

    const rawUrl2 = url2Input ? url2Input.value.trim() : '';
    let validSplitUrl = null;
    if (rawUrl2) {
        validSplitUrl = normalizeTabUrl(rawUrl2);
        if (!validSplitUrl) {
            alert(t.lbl_tab_invalid_url);
            url2Input.focus();
            return;
        }
    }

    const title = nameInput.value.trim() || new URL(validUrl).hostname;
    const show_niltab_bar = hybridCheckbox ? hybridCheckbox.checked : true;
    const split_direction = (splitDirSelect && splitDirSelect.value === 'vertical') ? 'vertical' : 'horizontal';
    const open_mode = (!validSplitUrl && IS_EXTENSION && nativeCheckbox && nativeCheckbox.checked) ? 'native' : 'iframe';
    if (!Array.isArray(appSettings.custom_tabs)) {
        appSettings.custom_tabs = [];
    }

    let savedId = editingCustomTabId;
    if (editingCustomTabId) {
        const existing = appSettings.custom_tabs.find((item) => item.id === editingCustomTabId);
        if (existing) {
            existing.title = title;
            existing.url = validUrl;
            existing.split_url = validSplitUrl;
            existing.split_direction = split_direction;
            if (!Number.isFinite(Number(existing.split_ratio))) existing.split_ratio = 50;
            existing.show_niltab_bar = show_niltab_bar;
            existing.open_mode = open_mode;
        }
    } else {
        savedId = generateCustomTabId();
        appSettings.custom_tabs.push({
            id: savedId,
            title,
            url: validUrl,
            split_url: validSplitUrl,
            split_direction,
            split_ratio: 50,
            show_niltab_bar,
            open_mode
        });
    }

    if (defaultCheckbox.checked) {
        appSettings.default_tab_id = savedId;
    } else if (editingCustomTabId && appSettings.default_tab_id === editingCustomTabId) {
        appSettings.default_tab_id = HOME_TAB_ID;
    }

    saveSettingsQuietly();
    closeTabDialog();
    renderSettingsCustomTabs();
    switchToTab(savedId);
}

function renderSettingsCustomTabs() {
    const selectEl = document.getElementById('setting-default-tab');
    const tbody = document.getElementById('custom-tabs-edit-list');
    if (!selectEl || !tbody) return;

    const t = T();
    const tabs = appSettings.custom_tabs || [];
    const defaultId = appSettings.default_tab_id || HOME_TAB_ID;

    // Populate Default New Tab dropdown
    selectEl.innerHTML = '';
    const homeOpt = document.createElement('option');
    homeOpt.value = HOME_TAB_ID;
    homeOpt.textContent = `${t.tab_home_title || 'NilTab'} (Dashboard)`;
    selectEl.appendChild(homeOpt);

    tabs.forEach((tab) => {
        const opt = document.createElement('option');
        opt.value = tab.id;
        opt.textContent = `${tab.title} — ${tab.url}`;
        selectEl.appendChild(opt);
    });
    selectEl.value = defaultId;

    const dockSideSel = document.getElementById('setting-dock-side');
    if (dockSideSel) dockSideSel.value = appSettings.dock_side === 'right' ? 'right' : 'left';
    const dockAutoHideEl = document.getElementById('setting-dock-autohide');
    if (dockAutoHideEl) dockAutoHideEl.checked = Boolean(appSettings.dock_autohide);

    // Populate Custom Tabs management table
    tbody.innerHTML = '';
    if (tabs.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 3;
        td.style.color = 'var(--color-text-muted)';
        td.style.fontSize = '0.82rem';
        td.style.padding = '12px 6px';
        td.textContent = t.lbl_no_custom_tabs;
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    tabs.forEach((tab) => {
        const tr = document.createElement('tr');

        const tdName = document.createElement('td');
        tdName.textContent = tab.title;

        const tdUrl = document.createElement('td');
        tdUrl.textContent = tab.url;
        tdUrl.style.maxWidth = '240px';
        tdUrl.style.overflow = 'hidden';
        tdUrl.style.textOverflow = 'ellipsis';
        tdUrl.style.whiteSpace = 'nowrap';
        tdUrl.title = tab.url;

        const tdAct = document.createElement('td');
        const actWrap = document.createElement('div');
        actWrap.className = 'tab-row-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'tab-row-btn';
        editBtn.replaceChildren(createSvgIconEl('edit', 13));
        editBtn.title = t.lbl_tab_edit;
        editBtn.addEventListener('click', () => openTabDialog(tab.id));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'delete-row-btn';
        delBtn.replaceChildren(createSvgIconEl('trash', 14));
        delBtn.title = t.lbl_tab_delete;
        delBtn.addEventListener('click', () => deleteCustomTab(tab.id));

        actWrap.appendChild(editBtn);
        actWrap.appendChild(delBtn);
        tdAct.appendChild(actWrap);

        tr.appendChild(tdName);
        tr.appendChild(tdUrl);
        tr.appendChild(tdAct);
        tbody.appendChild(tr);
    });
}

function setupCustomTabListeners() {
    const addBtn = document.getElementById('btn-add-tab');
    if (addBtn) {
        addBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openTabDialog(null);
        });
    }

    const editorAddBtn = document.getElementById('btn-editor-add-tab');
    if (editorAddBtn) {
        editorAddBtn.addEventListener('click', () => openTabDialog(null));
    }

    const topbarSettingsBtn = document.getElementById('btn-topbar-settings');
    if (topbarSettingsBtn) {
        topbarSettingsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openSettingsModal();
        });
    }

    const reloadBtn = document.getElementById('btn-tab-reload');
    if (reloadBtn) {
        reloadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (activeTabId === HOME_TAB_ID) return;
            reloadCustomTabFrame(activeTabId);
        });
    }

    const splitFlipBtn = document.getElementById('btn-tab-split-flip');
    if (splitFlipBtn) {
        splitFlipBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (activeTabId !== HOME_TAB_ID) flipTabSplitDirection(activeTabId);
        });
    }

    const splitSwapBtn = document.getElementById('btn-tab-split-swap');
    if (splitSwapBtn) {
        splitSwapBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (activeTabId !== HOME_TAB_ID) swapTabSplitUrls(activeTabId);
        });
    }

    const url2Input = document.getElementById('diag-tab-url2');
    if (url2Input) {
        url2Input.addEventListener('input', () => {
            const hasSecond = Boolean(url2Input.value.trim());
            const splitDirGroup = document.getElementById('diag-tab-split-dir-group');
            const nativeGroup = document.getElementById('diag-tab-native-group');
            if (splitDirGroup) splitDirGroup.classList.toggle('hidden', !hasSecond);
            if (nativeGroup) nativeGroup.classList.toggle('hidden', !IS_EXTENSION || hasSecond);
        });
    }

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#tab-context-menu') && !e.target.closest('.niltab-tab-more')) {
            closeTabContextMenu();
        }
    });
    document.addEventListener('contextmenu', (e) => {
        if (!e.target.closest('#tab-context-menu') && !e.target.closest('.shortcut-item-tile') && !e.target.closest('.niltab-tab')) {
            closeTabContextMenu();
        }
    });

    // Hybrid Top Bar interactions
    const hybridClockBlock = document.getElementById('hybrid-clock-block');
    if (hybridClockBlock) {
        hybridClockBlock.addEventListener('click', () => switchToTab(HOME_TAB_ID));
    }

    const hybridWeatherBtn = document.getElementById('hybrid-weather');
    if (hybridWeatherBtn) {
        hybridWeatherBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('weather-modal').classList.remove('hidden');
            renderForecastModal(lastWeatherData);
        });
    }

    const hybridPrayerEl = document.getElementById('hybrid-prayer');
    if (hybridPrayerEl) {
        hybridPrayerEl.addEventListener('click', (e) => {
            e.stopPropagation();
            openSettingsModal();
            const widgetsTabBtn = document.querySelector('.settings-tabs .tab-btn[data-tab="tab-widgets"]');
            if (widgetsTabBtn) widgetsTabBtn.click();
        });
    }

    const hybridSearchInput = document.getElementById('hybrid-search-input');
    if (hybridSearchInput) {
        hybridSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const q = hybridSearchInput.value.trim();
                if (q) {
                    performSearch(q);
                    hybridSearchInput.value = '';
                }
            }
        });
    }

    const hybridBoardBtn = document.getElementById('btn-hybrid-board');
    if (hybridBoardBtn) {
        hybridBoardBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleWhiteboard(true);
        });
    }

    const hybridFocusBtn = document.getElementById('btn-hybrid-focus');
    if (hybridFocusBtn) {
        hybridFocusBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFocusMode(true);
        });
    }

    const hybridHideBtn = document.getElementById('btn-hybrid-hide');
    if (hybridHideBtn) {
        hybridHideBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (activeTabId !== HOME_TAB_ID) setTabHybridBar(activeTabId, false);
        });
    }

    const hybridRevealBtn = document.getElementById('btn-hybrid-reveal');
    if (hybridRevealBtn) {
        hybridRevealBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (activeTabId !== HOME_TAB_ID) setTabHybridBar(activeTabId, true);
        });
    }

    const saveBtn = document.getElementById('btn-dialog-tab-save');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveTabDialog);
    }

    const cancelBtn = document.getElementById('btn-dialog-tab-cancel');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeTabDialog);
    }

    const webExtContinueBtn = document.getElementById('btn-web-ext-continue');
    if (webExtContinueBtn) {
        webExtContinueBtn.addEventListener('click', () => {
            localStorage.setItem('niltab_web_notice_dismissed', '1');
            const modal = document.getElementById('web-extension-notice-modal');
            if (modal) modal.classList.add('hidden');
        });
    }

    // v2 Theme / Accent / Corner Radius live preview pickers
    document.querySelectorAll('#setting-theme-picker .theme-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#setting-theme-picker .theme-chip').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            document.documentElement.setAttribute('data-theme', btn.getAttribute('data-theme') || 'glass');
        });
    });

    document.querySelectorAll('#setting-accent-picker .accent-swatch').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#setting-accent-picker .accent-swatch').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            document.documentElement.setAttribute('data-accent', btn.getAttribute('data-accent') || 'blue');
        });
    });

    const radiusSel = document.getElementById('setting-radius');
    if (radiusSel) {
        radiusSel.addEventListener('change', (e) => {
            document.documentElement.setAttribute('data-radius', e.target.value || 'balanced');
        });
    }

    ['diag-tab-name', 'diag-tab-url', 'diag-tab-url2'].forEach((id) => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    saveTabDialog();
                }
            });
        }
    });

    // Keep open NilTab tabs in sync if tabs/default change in another tab
    window.addEventListener('storage', (e) => {
        if (e.key !== 'niltab_settings' || !e.newValue) return;
        try {
            const parsed = JSON.parse(e.newValue);
            appSettings.custom_tabs = Array.isArray(parsed.custom_tabs) ? parsed.custom_tabs : [];
            appSettings.default_tab_id = parsed.default_tab_id || HOME_TAB_ID;
            appSettings.dock_side = parsed.dock_side === 'right' ? 'right' : 'left';
            appSettings.dock_autohide = Boolean(parsed.dock_autohide);
            sanitizeCustomTabsState();
            pruneStaleTabFrames();
            applyDockLayout();
            renderTopTabBar();
            renderSettingsCustomTabs();
        } catch (err) {
            // ignore malformed storage updates
        }
    });
}
