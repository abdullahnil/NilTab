/* NilTab Native-Tab Shadow DOM Overlay
 *
 * Injected only on top-level pages whose URL matches a user custom tab
 * configured with open_mode === 'native' (Oturumlu Mod). Renders the
 * NilTab Hybrid Top Bar (clock, weather, prayer times, quick search)
 * and the Arc/Zen Vertical Edge Dock inside an isolated Shadow DOM.
 *
 * Built exclusively with DOM APIs (zero innerHTML) so it works on sites
 * enforcing Trusted Types CSP (claude.ai, Gmail, Google Docs, etc.).
 */

(() => {
    if (window.top !== window.self) return;
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.runtime) return;

    const ROOT_ID = 'niltab-ext-overlay-root';
    if (document.getElementById(ROOT_ID)) return;

    const SVG_NS = 'http://www.w3.org/2000/svg';

    const LOCALES = {
        tr: {
            locale: 'tr-TR',
            home: 'NilTab',
            imsak: 'İmsak', gunes: 'Güneş', ogle: 'Öğle',
            ikindi: 'İkindi', aksam: 'Akşam', yatsi: 'Yatsı',
            hours: 'sa', minutes: 'dk', seconds: 'sn',
            countdown: '{name} vaktine {time} kaldı',
            search_ph: 'Hızlı ara...',
            hide_bar: 'NilTab Barını Gizle',
            show_bar: 'NilTab Barını Göster',
            reload: 'Sayfayı Yenile',
            settings: 'Ayarlar',
            no_prayer: 'Vakitler alınamadı.'
        },
        en: {
            locale: 'en-US',
            home: 'NilTab',
            imsak: 'Fajr', gunes: 'Sunrise', ogle: 'Dhuhr',
            ikindi: 'Asr', aksam: 'Maghrib', yatsi: 'Isha',
            hours: 'h', minutes: 'm', seconds: 's',
            countdown: '{time} until {name}',
            search_ph: 'Quick search...',
            hide_bar: 'Hide NilTab Bar',
            show_bar: 'Show NilTab Bar',
            reload: 'Reload Page',
            settings: 'Settings',
            no_prayer: 'No prayer data.'
        },
        de: {
            locale: 'de-DE',
            home: 'NilTab',
            imsak: 'Fajr', gunes: 'Sonnenaufg.', ogle: 'Dhuhr',
            ikindi: 'Asr', aksam: 'Maghrib', yatsi: 'Isha',
            hours: 'Std', minutes: 'Min', seconds: 'Sek',
            countdown: 'Noch {time} bis {name}',
            search_ph: 'Schnellsuche...',
            hide_bar: 'NilTab-Leiste ausblenden',
            show_bar: 'NilTab-Leiste anzeigen',
            reload: 'Seite neu laden',
            settings: 'Einstellungen',
            no_prayer: 'Keine Daten.'
        },
        ru: {
            locale: 'ru-RU',
            home: 'NilTab',
            imsak: 'Фаджр', gunes: 'Восход', ogle: 'Зухр',
            ikindi: 'Аср', aksam: 'Магриб', yatsi: 'Иша',
            hours: 'ч', minutes: 'м', seconds: 'с',
            countdown: 'До {name}: {time}',
            search_ph: 'Быстрый поиск...',
            hide_bar: 'Скрыть панель NilTab',
            show_bar: 'Показать панель NilTab',
            reload: 'Обновить страницу',
            settings: 'Настройки',
            no_prayer: 'Нет данных.'
        },
        mk: {
            locale: 'mk-MK',
            home: 'NilTab',
            imsak: 'Имсак', gunes: 'Изгрев', ogle: 'Пладне',
            ikindi: 'Икиндија', aksam: 'Акшам', yatsi: 'Јација',
            hours: 'ч', minutes: 'м', seconds: 'с',
            countdown: 'Уште {time} до {name}',
            search_ph: 'Брзо пребарување...',
            hide_bar: 'Скриј лента NilTab',
            show_bar: 'Прикажи лента NilTab',
            reload: 'Освежи страница',
            settings: 'Поставки',
            no_prayer: 'Нема податоци.'
        }
    };

    function el(tag, attrs, children) {
        const node = document.createElement(tag);
        if (attrs) {
            for (const [k, v] of Object.entries(attrs)) {
                if (k === 'className') node.className = v;
                else if (k === 'text') node.textContent = v;
                else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
            }
        }
        if (children) {
            children.forEach((c) => {
                if (c) node.appendChild(c);
            });
        }
        return node;
    }

    function svgIcon(size, paths) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        paths.forEach(([tag, attrs]) => {
            const p = document.createElementNS(SVG_NS, tag);
            for (const [k, v] of Object.entries(attrs)) {
                p.setAttribute(k, String(v));
            }
            svg.appendChild(p);
        });
        return svg;
    }

    function safeHttpUrl(value) {
        try {
            const u = new URL(String(value || '').trim());
            return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : null;
        } catch (e) {
            return null;
        }
    }

    function normalizePath(pathname) {
        return (pathname || '/').replace(/\/+$/, '') || '/';
    }

    function urlMatchesTab(currentHref, tabUrl) {
        try {
            const cur = new URL(currentHref);
            const target = new URL(tabUrl);
            if (cur.origin !== target.origin) return false;
            const curPath = normalizePath(cur.pathname);
            const targetPath = normalizePath(target.pathname);
            if (targetPath === '/') return true;
            return curPath === targetPath || curPath.startsWith(targetPath + '/');
        } catch (e) {
            return false;
        }
    }

    function findMatchingNativeTab(syncData) {
        const tabs = syncData && syncData.settings && Array.isArray(syncData.settings.custom_tabs)
            ? syncData.settings.custom_tabs
            : [];
        return tabs.find((tab) => tab && tab.open_mode === 'native' && urlMatchesTab(window.location.href, tab.url)) || null;
    }

    function navigateExtension(query) {
        try {
            chrome.runtime.sendMessage({ type: 'NILTAB_NAVIGATE_HOME', query });
        } catch (e) {
            // ignore if extension context invalidated
        }
    }

    function performQuickSearch(query, engine) {
        let url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        if (engine === 'startpage') {
            url = `https://www.startpage.com/sp/search?query=${encodeURIComponent(query)}`;
        } else if (engine === 'duckduckgo') {
            url = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;
        }
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    let state = null;
    let matchedTab = null;
    let hostEl = null;
    let shadow = null;
    let clockTimer = null;
    let barVisible = true;
    let prevDocPaddingTop = null;

    function getAccentColors() {
        const key = (state && state.settings && state.settings.accent) || 'blue';
        const map = {
            blue: { main: '#54a0ff', soft: 'rgba(84,160,255,0.14)', border: 'rgba(84,160,255,0.42)' },
            coral: { main: '#ff4d8d', soft: 'rgba(255,77,141,0.14)', border: 'rgba(255,77,141,0.45)' },
            emerald: { main: '#10b981', soft: 'rgba(16,185,129,0.14)', border: 'rgba(16,185,129,0.45)' },
            amber: { main: '#f59e0b', soft: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.45)' },
            violet: { main: '#a78bfa', soft: 'rgba(167,139,250,0.14)', border: 'rgba(167,139,250,0.45)' },
            mono: { main: '#e2e8f0', soft: 'rgba(226,232,240,0.12)', border: 'rgba(226,232,240,0.38)' }
        };
        return map[key] || map.blue;
    }

    function applyOverlayTheme() {
        if (!hostEl) return;
        const c = getAccentColors();
        hostEl.style.setProperty('--nt-accent', c.main);
        hostEl.style.setProperty('--nt-accent-soft', c.soft);
        hostEl.style.setProperty('--nt-accent-border', c.border);
    }

    function getStrings() {
        const lang = (state && state.settings && state.settings.language) || 'tr';
        return LOCALES[lang] || LOCALES.tr;
    }

    function applyPageOffset(visible) {
        if (prevDocPaddingTop === null) {
            prevDocPaddingTop = document.documentElement.style.paddingTop || '';
        }
        if (visible) {
            document.documentElement.style.setProperty('padding-top', '52px', 'important');
            document.documentElement.style.setProperty('box-sizing', 'border-box', 'important');
        } else {
            document.documentElement.style.paddingTop = prevDocPaddingTop;
        }
    }

    function setBarVisible(visible) {
        barVisible = Boolean(visible);
        if (!shadow) return;
        const bar = shadow.getElementById('nt-bar');
        const reveal = shadow.getElementById('nt-reveal');
        if (bar) bar.classList.toggle('hidden', !barVisible);
        if (reveal) reveal.classList.toggle('hidden', barVisible);
        applyPageOffset(barVisible);
    }

    function updateClockAndPrayers() {
        if (!shadow) return;
        const now = new Date();
        const t = getStrings();

        const hrs = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');
        const secs = String(now.getSeconds()).padStart(2, '0');
        const hm = `${hrs}:${mins}`;

        const hmEl = shadow.getElementById('nt-hm');
        const secEl = shadow.getElementById('nt-sec');
        const revClock = shadow.getElementById('nt-rev-clock');
        const dateEl = shadow.getElementById('nt-date');
        if (hmEl) hmEl.textContent = hm;
        if (secEl) secEl.textContent = `:${secs}`;
        if (revClock) revClock.textContent = hm;
        if (dateEl) {
            dateEl.textContent = now.toLocaleDateString(t.locale, { day: 'numeric', month: 'short', weekday: 'short' });
        }

        const prayerZone = shadow.getElementById('nt-prayer');
        const settings = (state && state.settings) || {};
        if (prayerZone) {
            prayerZone.classList.toggle('hidden', settings.prayer_enabled === false);
        }

        const prayers = state && state.prayers && state.prayers.times;
        if (!prayers || settings.prayer_enabled === false) return;

        const toSec = (s) => {
            const p = String(s || '00:00').split(':');
            return (parseInt(p[0], 10) || 0) * 3600 + (parseInt(p[1], 10) || 0) * 60;
        };
        const currSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
        const list = [
            { id: 'imsak', name: t.imsak, val: prayers.imsak, sec: toSec(prayers.imsak) },
            { id: 'gunes', name: t.gunes, val: prayers.gunes, sec: toSec(prayers.gunes) },
            { id: 'ogle', name: t.ogle, val: prayers.ogle, sec: toSec(prayers.ogle) },
            { id: 'ikindi', name: t.ikindi, val: prayers.ikindi, sec: toSec(prayers.ikindi) },
            { id: 'aksam', name: t.aksam, val: prayers.aksam, sec: toSec(prayers.aksam) },
            { id: 'yatsi', name: t.yatsi, val: prayers.yatsi, sec: toSec(prayers.yatsi) }
        ];

        let activeIdx = 5;
        let nextIdx = 0;
        for (let i = 0; i < 5; i++) {
            if (currSec >= list[i].sec && currSec < list[i + 1].sec) {
                activeIdx = i;
                nextIdx = i + 1;
                break;
            }
        }
        if (activeIdx === 5) nextIdx = 0;

        list.forEach((item, idx) => {
            const ptEl = shadow.getElementById(`nt-pt-${item.id}`);
            if (!ptEl) return;
            ptEl.classList.toggle('active', idx === activeIdx);
            const nameEl = ptEl.querySelector('.n');
            const valEl = ptEl.querySelector('.v');
            if (nameEl) nameEl.textContent = item.name;
            if (valEl) valEl.textContent = item.val || '--:--';
        });

        const nextParts = String(list[nextIdx].val || '00:00').split(':');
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

        const dh = Math.floor(diff / 3600);
        const dm = Math.floor((diff % 3600) / 60);
        const ds = diff % 60;
        let cd = '';
        if (dh > 0) cd += `${dh}${t.hours} `;
        if (dm > 0 || dh > 0) cd += `${String(dm).padStart(2, '0')}${t.minutes} `;
        cd += `${String(ds).padStart(2, '0')}${t.seconds}`;

        const nextEl = shadow.getElementById('nt-prayer-next');
        if (nextEl) {
            nextEl.textContent = t.countdown
                .replace('{name}', list[nextIdx].name)
                .replace('{time}', cd);
        }
    }

    function scheduleExactClockTick() {
        if (clockTimer) clearTimeout(clockTimer);
        const delay = 1000 - (Date.now() % 1000) + 10;
        clockTimer = setTimeout(() => {
            updateClockAndPrayers();
            scheduleExactClockTick();
        }, delay);
    }

    function updateWeatherUI() {
        if (!shadow) return;
        const settings = (state && state.settings) || {};
        const weather = (state && state.weather) || {};
        const pill = shadow.getElementById('nt-weather');
        if (!pill) return;
        pill.classList.toggle('hidden', settings.weather_enabled === false);
        if (settings.weather_enabled === false) return;

        const ico = shadow.getElementById('nt-w-icon');
        const tmp = shadow.getElementById('nt-w-temp');
        const city = shadow.getElementById('nt-w-city');
        if (ico) ico.replaceChildren(makeWeatherSvg(weather.iconKey || 'w-sun', 16));
        if (tmp) tmp.textContent = weather.temp || '--°C';
        if (city) city.textContent = weather.city || settings.weather_city || '';
    }

    function makeWeatherSvg(key, size) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', key === 'w-sun' ? '#f59e0b' : key === 'w-rain' ? '#60a5fa' : key === 'w-snow' ? '#93c5fd' : key === 'w-storm' ? '#fbbf24' : 'currentColor');
        svg.setAttribute('stroke-width', '1.9');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        const add = (tag, attrs) => {
            const node = document.createElementNS(ns, tag);
            Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
            svg.appendChild(node);
        };
        if (key === 'globe') {
            add('circle', { cx: '12', cy: '12', r: '10' });
            add('line', { x1: '2', y1: '12', x2: '22', y2: '12' });
            add('path', { d: 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' });
        } else if (key === 'w-sun') {
            add('circle', { cx: '12', cy: '12', r: '4' });
            add('path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41' });
        } else if (key === 'w-partly') {
            add('path', { d: 'M12 2v2M4.93 4.93l1.41 1.41M20 12h2M15.95 11.65a4 4 0 0 0-6.82-2.6', stroke: '#f59e0b' });
            add('path', { d: 'M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z', stroke: 'currentColor' });
        } else if (key === 'w-rain') {
            add('path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242', stroke: 'currentColor' });
            add('path', { d: 'M16 14v6M8 14v6M12 16v6' });
        } else if (key === 'w-snow') {
            add('path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242', stroke: 'currentColor' });
            add('path', { d: 'M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01', 'stroke-width': '2.6' });
        } else if (key === 'w-storm') {
            add('path', { d: 'M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973', stroke: 'currentColor' });
            add('path', { d: 'm13 12-3 5h4l-3 5' });
        } else if (key === 'w-fog') {
            add('path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242' });
            add('path', { d: 'M16 17H7M17 21H9' });
        } else {
            add('path', { d: 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z' });
        }
        return svg;
    }

    function renderDock() {
        if (!shadow) return;
        const dock = shadow.getElementById('nt-dock');
        const listEl = shadow.getElementById('nt-dock-tabs');
        if (!dock || !listEl) return;

        const settings = (state && state.settings) || {};
        const t = getStrings();
        const side = settings.dock_side === 'right' ? 'right' : 'left';
        const autohide = Boolean(settings.dock_autohide);
        const defaultId = settings.default_tab_id || 'home';

        dock.classList.toggle('dock-left', side === 'left');
        dock.classList.toggle('dock-right', side === 'right');
        dock.classList.toggle('dock-autohide', autohide);

        listEl.replaceChildren();

        // 1. NilTab Home button
        const homeSlot = el('span', { className: 'slot' }, [
            el('img', { src: chrome.runtime.getURL('niltablogo.png'), alt: '', className: 'ico' }),
            defaultId === 'home' ? el('span', { className: 'dot' }) : null
        ]);
        const homeBtn = el('button', { type: 'button', className: 'nt-tab', title: t.home }, [
            homeSlot,
            el('span', { className: 'lbl', text: t.home })
        ]);
        homeBtn.addEventListener('click', () => navigateExtension('?tab=home'));
        listEl.appendChild(homeBtn);

        // 2. Custom tabs
        const tabs = Array.isArray(settings.custom_tabs) ? settings.custom_tabs : [];
        tabs.forEach((tab) => {
            const isCurrent = matchedTab && tab.id === matchedTab.id;
            const img = el('img', { alt: '', className: 'ico' });
            const fb = el('span', { className: 'fb hidden' }, [makeWeatherSvg('globe', 15)]);
            try {
                const host = new URL(tab.url).hostname;
                img.src = `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(host)}`;
            } catch (e) {
                img.classList.add('hidden');
                fb.classList.remove('hidden');
            }
            img.addEventListener('error', () => {
                img.classList.add('hidden');
                fb.classList.remove('hidden');
            });

            const slot = el('span', { className: 'slot' }, [
                img,
                fb,
                defaultId === tab.id ? el('span', { className: 'dot' }) : null
            ]);
            const btn = el('button', {
                type: 'button',
                className: 'nt-tab' + (isCurrent ? ' active' : ''),
                title: `${tab.title} (${tab.url})`
            }, [
                slot,
                el('span', { className: 'lbl', text: tab.title })
            ]);
            btn.addEventListener('click', () => {
                if (isCurrent) return;
                if (tab.open_mode === 'native') {
                    const safe = safeHttpUrl(tab.url);
                    if (safe) window.location.href = safe;
                } else {
                    navigateExtension(`?tab=${encodeURIComponent(tab.id)}`);
                }
            });
            listEl.appendChild(btn);
        });
    }

    function mountOverlay() {
        hostEl = document.createElement('div');
        hostEl.id = ROOT_ID;
        hostEl.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;pointer-events:none;';
        shadow = hostEl.attachShadow({ mode: 'open' });

        const t = getStrings();
        const style = document.createElement('style');
        style.textContent = `
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Outfit', system-ui, -apple-system, sans-serif; }
            .hidden { display: none !important; }

            /* Hybrid Top Bar */
            .nt-bar {
                position: fixed; top: 0; left: 0; right: 0; height: 52px; z-index: 2147483647;
                padding: 0 18px; display: flex; align-items: center; justify-content: space-between; gap: 14px;
                background: linear-gradient(180deg, rgba(13, 17, 29, 0.96) 0%, rgba(10, 13, 22, 0.94) 100%);
                backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%);
                border-bottom: 1px solid rgba(255, 255, 255, 0.09);
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
                color: #fff; user-select: none; pointer-events: auto;
            }
            .zone { display: flex; align-items: center; gap: 10px; min-width: 0; }
            .left, .right { flex-shrink: 0; }
            .center { flex: 1; justify-content: center; gap: 12px; overflow: hidden; cursor: pointer; }
            .clock { display: flex; flex-direction: column; line-height: 1.1; cursor: pointer; }
            .clock-t { font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: 0.4px; }
            .clock-s { font-size: 12px; font-weight: 400; color: rgba(255,255,255,0.6); margin-left: 1px; }
            .date { font-size: 11px; color: rgba(255,255,255,0.6); margin-top: 1px; white-space: nowrap; }
            .sep { width: 1px; height: 26px; background: rgba(255,255,255,0.1); flex-shrink: 0; }

            .weather {
                display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 8px;
                border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); color: #fff;
                cursor: pointer; transition: background 0.15s ease, border-color 0.15s ease;
            }
            .weather:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.18); }
            .w-ico { font-size: 15px; line-height: 1; }
            .w-tmp { font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
            .w-city { font-size: 12px; color: rgba(255,255,255,0.6); max-width: 96px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

            .pts { display: flex; align-items: center; gap: 4px; overflow-x: auto; scrollbar-width: none; }
            .pts::-webkit-scrollbar { display: none; }
            .pt {
                display: inline-flex; flex-direction: column; align-items: center; padding: 3px 9px;
                border-radius: 7px; border: 1px solid transparent; line-height: 1.15; flex-shrink: 0;
            }
            .pt .n { font-size: 10px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.25px; }
            .pt .v { font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; color: rgba(255,255,255,0.88); }
            .pt.active { background: var(--nt-accent-soft, rgba(84,160,255,0.16)); border-color: var(--nt-accent-border, rgba(84,160,255,0.4)); }
            .pt.active .n { color: var(--nt-accent, #8cc4ff); }
            .pt.active .v { color: #fff; }

            .p-next {
                font-size: 12px; font-weight: 500; color: var(--nt-accent, #8cc4ff);
                background: var(--nt-accent-soft, rgba(84,160,255,0.1)); border: 1px solid var(--nt-accent-border, rgba(84,160,255,0.24));
                padding: 4px 10px; border-radius: 7px; white-space: nowrap; font-variant-numeric: tabular-nums; flex-shrink: 0;
            }

            .search {
                width: 130px; height: 30px; padding: 0 10px; border-radius: 8px;
                border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.05);
                color: #fff; font-size: 12.5px; outline: none;
                transition: width 0.2s ease, background 0.15s ease, border-color 0.15s ease;
            }
            .search::placeholder { color: rgba(255,255,255,0.55); }
            .search:focus { width: 190px; background: rgba(255,255,255,0.1); border-color: rgba(84,160,255,0.5); }

            .ibtn {
                display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px;
                border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04);
                color: rgba(255,255,255,0.68); cursor: pointer; flex-shrink: 0;
                transition: background 0.15s ease, color 0.15s ease;
            }
            .ibtn:hover { background: rgba(255,255,255,0.12); color: #fff; }

            .nt-reveal {
                position: fixed; top: 0; left: 50%; transform: translateX(-50%); z-index: 2147483647;
                display: inline-flex; align-items: center; gap: 5px; padding: 2px 12px 3px;
                border: 1px solid rgba(255,255,255,0.12); border-top: none; border-radius: 0 0 10px 10px;
                background: rgba(13,17,29,0.78); backdrop-filter: blur(14px); color: rgba(255,255,255,0.7);
                font-size: 11.5px; font-weight: 500; font-variant-numeric: tabular-nums; cursor: pointer; opacity: 0.65;
                pointer-events: auto;
            }
            .nt-reveal:hover { opacity: 1; background: rgba(18,23,38,0.95); color: #fff; }

            /* Arc / Zen Vertical Edge Dock */
            .nt-dock {
                position: fixed; top: 50%; transform: translateY(-50%); z-index: 2147483647;
                display: flex; align-items: center; user-select: none; pointer-events: auto;
            }
            .nt-dock.dock-left { left: 10px; }
            .nt-dock.dock-right { right: 10px; flex-direction: row-reverse; }
            .handle { display: none; }
            .inner {
                width: 48px; max-height: 80vh; padding: 6px; border-radius: 16px;
                background: rgba(13,16,26,0.76); backdrop-filter: blur(22px) saturate(180%); -webkit-backdrop-filter: blur(22px) saturate(180%);
                border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 14px 40px rgba(0,0,0,0.45);
                display: flex; flex-direction: column; gap: 4px; overflow: hidden;
                transition: width 0.22s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease, background 0.2s ease;
            }
            .nt-dock:hover .inner { width: 196px; background: rgba(15,18,30,0.92); border-color: rgba(255,255,255,0.16); }

            .nt-dock.dock-autohide.dock-left { left: 0; padding: 16px 10px 16px 0; }
            .nt-dock.dock-autohide.dock-right { right: 0; padding: 16px 0 16px 10px; }
            .nt-dock.dock-autohide .handle {
                display: block; position: absolute; top: 50%; transform: translateY(-50%);
                width: 4px; height: 54px; border-radius: 99px; background: rgba(255,255,255,0.35);
                box-shadow: 0 0 12px rgba(84,160,255,0.35); transition: opacity 0.2s ease;
            }
            .nt-dock.dock-autohide.dock-left .handle { left: 3px; }
            .nt-dock.dock-autohide.dock-right .handle { right: 3px; }
            .nt-dock.dock-autohide .inner { opacity: 0; pointer-events: none; }
            .nt-dock.dock-autohide.dock-left .inner { transform: translateX(-110%); margin-left: 10px; }
            .nt-dock.dock-autohide.dock-right .inner { transform: translateX(110%); margin-right: 10px; }
            .nt-dock.dock-autohide:hover .inner { opacity: 1; pointer-events: auto; transform: translateX(0); }
            .nt-dock.dock-autohide:hover .handle { opacity: 0; }

            .tabs-list { display: flex; flex-direction: column; gap: 4px; overflow-y: auto; scrollbar-width: none; max-height: 54vh; }
            .tabs-list::-webkit-scrollbar { display: none; }
            .nt-tab, .act-btn {
                position: relative; display: flex; align-items: center; gap: 10px; width: 100%; height: 36px; padding: 0 8px;
                border-radius: 10px; border: 1px solid transparent; background: transparent; color: rgba(255,255,255,0.68);
                font-size: 13px; font-weight: 500; cursor: pointer; flex-shrink: 0;
                transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
            }
            .nt-tab:hover, .act-btn:hover { background: rgba(255,255,255,0.09); color: #fff; }
            .nt-tab.active { background: var(--nt-accent-soft, rgba(84,160,255,0.18)); border-color: var(--nt-accent-border, rgba(84,160,255,0.35)); color: #fff; }
            .nt-tab.active::before {
                content: ''; position: absolute; top: 8px; bottom: 8px; width: 3px; border-radius: 99px;
                background: var(--nt-accent, #54a0ff); box-shadow: 0 0 8px var(--nt-accent-border, rgba(84,160,255,0.5));
            }
            .dock-left .nt-tab.active::before { left: -1px; }
            .dock-right .nt-tab.active::before { right: -1px; }

            .slot { position: relative; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
            .ico { width: 18px; height: 18px; border-radius: 5px; object-fit: cover; display: block; }
            .fb { font-size: 14px; line-height: 1; }
            .dot { position: absolute; top: -2px; right: -2px; width: 6px; height: 6px; border-radius: 50%; background: #ffd166; box-shadow: 0 0 6px rgba(255,209,102,0.85); }
            .lbl { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; opacity: 0; text-align: left; transition: opacity 0.16s ease; }
            .nt-dock:hover .lbl { opacity: 1; }
            .div { height: 1px; margin: 2px 6px; background: rgba(255,255,255,0.09); flex-shrink: 0; }

            @media (max-width: 1180px) { .search, .w-city { display: none; } }
            @media (max-width: 900px) { .pts { display: none; } }
        `;

        // Build Hybrid Top Bar with pure DOM APIs (Trusted Types safe)
        const clockEl = el('div', { id: 'nt-clock', className: 'clock', title: t.home }, [
            el('div', { className: 'clock-t' }, [
                el('span', { id: 'nt-hm', text: '00:00' }),
                el('span', { id: 'nt-sec', className: 'clock-s', text: ':00' })
            ]),
            el('div', { id: 'nt-date', className: 'date', text: '…' })
        ]);

        const weatherBtn = el('button', { type: 'button', id: 'nt-weather', className: 'weather' }, [
            el('span', { id: 'nt-w-icon', className: 'w-ico' }, [makeWeatherSvg('w-sun', 16)]),
            el('span', { id: 'nt-w-temp', className: 'w-tmp', text: '--°C' }),
            el('span', { id: 'nt-w-city', className: 'w-city', text: '' })
        ]);

        const leftZone = el('div', { className: 'zone left' }, [
            clockEl,
            el('div', { className: 'sep' }),
            weatherBtn
        ]);

        const prayerKeys = ['imsak', 'gunes', 'ogle', 'ikindi', 'aksam', 'yatsi'];
        const ptsRow = el('div', { className: 'pts' }, prayerKeys.map((key) =>
            el('div', { className: 'pt', id: `nt-pt-${key}` }, [
                el('span', { className: 'n', text: t[key] }),
                el('span', { className: 'v', text: '--:--' })
            ])
        ));
        const prayerZone = el('div', { id: 'nt-prayer', className: 'zone center' }, [
            ptsRow,
            el('span', { id: 'nt-prayer-next', className: 'p-next', text: '…' })
        ]);

        const searchEl = el('input', {
            type: 'text',
            id: 'nt-search',
            className: 'search',
            placeholder: t.search_ph,
            autocomplete: 'off'
        });
        const hideBtn = el('button', { type: 'button', id: 'nt-hide', className: 'ibtn', title: t.hide_bar }, [
            svgIcon(14, [['polyline', { points: '18 15 12 9 6 15' }]])
        ]);
        const rightZone = el('div', { className: 'zone right' }, [searchEl, hideBtn]);

        const barEl = el('div', { id: 'nt-bar', className: 'nt-bar' }, [leftZone, prayerZone, rightZone]);

        const revealBtn = el('button', { type: 'button', id: 'nt-reveal', className: 'nt-reveal hidden', title: t.show_bar }, [
            el('span', { id: 'nt-rev-clock', text: '00:00' }),
            el('span', { text: '▾' })
        ]);

        const reloadBtn = el('button', { type: 'button', id: 'nt-dock-reload', className: 'act-btn', title: t.reload }, [
            el('span', { className: 'slot' }, [
                svgIcon(15, [
                    ['polyline', { points: '23 4 23 10 17 10' }],
                    ['path', { d: 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10' }]
                ])
            ]),
            el('span', { className: 'lbl', text: t.reload })
        ]);

        const settingsBtn = el('button', { type: 'button', id: 'nt-dock-settings', className: 'act-btn', title: t.settings }, [
            el('span', { className: 'slot' }, [
                svgIcon(15, [
                    ['circle', { cx: '12', cy: '12', r: '3' }],
                    ['path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' }]
                ])
            ]),
            el('span', { className: 'lbl', text: t.settings })
        ]);

        const dockEl = el('aside', { id: 'nt-dock', className: 'nt-dock dock-left' }, [
            el('div', { className: 'handle' }),
            el('div', { className: 'inner' }, [
                el('div', { id: 'nt-dock-tabs', className: 'tabs-list' }),
                el('div', { className: 'div' }),
                reloadBtn,
                settingsBtn
            ])
        ]);

        shadow.appendChild(style);
        shadow.appendChild(barEl);
        shadow.appendChild(revealBtn);
        shadow.appendChild(dockEl);
        document.documentElement.appendChild(hostEl);

        // Guard against SPA hydration removing our root element from <html>
        const observer = new MutationObserver(() => {
            if (hostEl && !document.getElementById(ROOT_ID)) {
                document.documentElement.appendChild(hostEl);
            }
        });
        observer.observe(document.documentElement, { childList: true });

        // Wire events
        clockEl.addEventListener('click', () => navigateExtension('?tab=home'));
        weatherBtn.addEventListener('click', () => navigateExtension('?tab=home&open=weather'));
        prayerZone.addEventListener('click', () => navigateExtension('?tab=home&open=prayer'));
        reloadBtn.addEventListener('click', () => window.location.reload());
        settingsBtn.addEventListener('click', () => navigateExtension('?tab=home&open=settings'));

        searchEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const q = searchEl.value.trim();
                if (q) {
                    const engine = (state && state.settings && state.settings.search_engine) || 'google';
                    performQuickSearch(q, engine);
                    searchEl.value = '';
                }
            }
        });

        hideBtn.addEventListener('click', () => setBarVisible(false));
        revealBtn.addEventListener('click', () => setBarVisible(true));

        // Alt+1..9 tab switching on native pages too
        document.addEventListener('keydown', (e) => {
            if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key >= '1' && e.key <= '9') {
                const idx = parseInt(e.key, 10) - 1;
                const tabs = (state && state.settings && Array.isArray(state.settings.custom_tabs))
                    ? state.settings.custom_tabs : [];
                if (idx === 0) {
                    e.preventDefault();
                    navigateExtension('?tab=home');
                } else if (tabs[idx - 1]) {
                    e.preventDefault();
                    const target = tabs[idx - 1];
                    if (target.open_mode === 'native') {
                        const safe = safeHttpUrl(target.url);
                        if (safe) window.location.href = safe;
                    } else {
                        navigateExtension(`?tab=${encodeURIComponent(target.id)}`);
                    }
                }
            }
        });

        window.addEventListener('focus', () => {
            updateClockAndPrayers();
            scheduleExactClockTick();
        });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                updateClockAndPrayers();
                scheduleExactClockTick();
            }
        });

        applyOverlayTheme();
        setBarVisible(matchedTab.show_niltab_bar !== false);
        renderDock();
        updateWeatherUI();
        updateClockAndPrayers();
        scheduleExactClockTick();
    }

    chrome.storage.local.get('niltab_sync', (res) => {
        if (chrome.runtime.lastError || !res || !res.niltab_sync) return;
        state = res.niltab_sync;
        matchedTab = findMatchingNativeTab(state);
        if (!matchedTab) return;
        mountOverlay();
    });

    chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local' || !changes.niltab_sync || !changes.niltab_sync.newValue) return;
        state = changes.niltab_sync.newValue;
        const newMatch = findMatchingNativeTab(state);
        if (!shadow && newMatch) {
            matchedTab = newMatch;
            mountOverlay();
            return;
        }
        if (shadow && newMatch) {
            matchedTab = newMatch;
            applyOverlayTheme();
            renderDock();
            updateWeatherUI();
            updateClockAndPrayers();
        }
    });
})();
