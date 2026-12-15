/* NilTab Chrome Extension Service Worker
 *
 * Strips X-Frame-Options and CSP frame-ancestors response headers ONLY for
 * sub_frame requests inside active NilTab new-tab pages, using session-scoped
 * declarativeNetRequest rules keyed by tabId. Other browser tabs are untouched.
 */

const FRAME_RULE_ID = 1;
const activeNilTabIds = new Set();
let syncQueue = Promise.resolve();

async function syncFrameRules() {
    const tabIds = Array.from(activeNilTabIds);
    const removeRuleIds = [FRAME_RULE_ID];
    const addRules = [];

    if (tabIds.length > 0) {
        addRules.push({
            id: FRAME_RULE_ID,
            priority: 1,
            action: {
                type: 'modifyHeaders',
                responseHeaders: [
                    { header: 'x-frame-options', operation: 'remove' },
                    { header: 'content-security-policy', operation: 'remove' },
                    { header: 'content-security-policy-report-only', operation: 'remove' }
                ]
            },
            condition: {
                tabIds,
                resourceTypes: ['sub_frame']
            }
        });
    }

    await chrome.declarativeNetRequest.updateSessionRules({
        removeRuleIds,
        addRules
    });
}

function enqueueSync() {
    syncQueue = syncQueue.then(syncFrameRules, syncFrameRules).catch((err) => {
        console.error('NilTab DNR sync failed:', err);
    });
    return syncQueue;
}

// Re-hydrate in-memory tab set if the service worker was restarted mid-session
async function hydrateFromExistingRules() {
    try {
        const rules = await chrome.declarativeNetRequest.getSessionRules();
        const existing = rules.find((r) => r.id === FRAME_RULE_ID);
        if (existing && existing.condition && Array.isArray(existing.condition.tabIds)) {
            existing.condition.tabIds.forEach((id) => activeNilTabIds.add(id));
        }
    } catch (err) {
        console.error('NilTab DNR hydrate failed:', err);
    }
}

const readyPromise = hydrateFromExistingRules();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || typeof message !== 'object') return;

    if (message.type === 'NILTAB_REGISTER_FRAME_RULES') {
        const tabId = sender && sender.tab ? sender.tab.id : null;
        if (typeof tabId !== 'number' || tabId < 0) {
            sendResponse({ ok: false, error: 'no_tab_id' });
            return;
        }

        readyPromise
            .then(() => {
                activeNilTabIds.add(tabId);
                return enqueueSync();
            })
            .then(() => sendResponse({ ok: true, tabId }))
            .catch((err) => sendResponse({ ok: false, error: String(err) }));

        return true; // keep message channel open for async response
    }

    if (message.type === 'NILTAB_NAVIGATE_HOME') {
        const tabId = sender && sender.tab ? sender.tab.id : null;
        const rawQuery = typeof message.query === 'string' ? message.query : '';
        const query = /^\?[a-zA-Z0-9_=&-]+$/.test(rawQuery) ? rawQuery : '?tab=home';
        const url = chrome.runtime.getURL(`app.html${query}`);
        if (typeof tabId === 'number' && tabId >= 0) {
            chrome.tabs.update(tabId, { url }, () => {
                sendResponse({ ok: !chrome.runtime.lastError });
            });
            return true;
        }
        sendResponse({ ok: false });
    }

    if (message.type === 'NILTAB_FETCH_ICAL') {
        const rawUrl = typeof message.url === 'string' ? message.url.trim() : '';
        let parsedUrl;
        try {
            parsedUrl = new URL(rawUrl);
        } catch (e) {
            sendResponse({ ok: false, error: 'invalid_url' });
            return;
        }
        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
            sendResponse({ ok: false, error: 'invalid_protocol' });
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        fetch(parsedUrl.href, { cache: 'no-store', signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.text();
            })
            .then((text) => {
                clearTimeout(timer);
                if (!text || !text.includes('BEGIN:VCALENDAR')) {
                    sendResponse({ ok: false, error: 'not_ics' });
                    return;
                }
                sendResponse({ ok: true, text });
            })
            .catch((err) => {
                clearTimeout(timer);
                sendResponse({ ok: false, error: err && err.name === 'AbortError' ? 'timeout' : String(err.message || err) });
            });
        return true;
    }
});

chrome.tabs.onRemoved.addListener((tabId) => {
    readyPromise.then(() => {
        if (activeNilTabIds.delete(tabId)) {
            enqueueSync();
        }
    });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    // If a NilTab tab navigates away to a normal webpage, drop its framing rule.
    if (changeInfo.url && !changeInfo.url.startsWith(chrome.runtime.getURL(''))) {
        readyPromise.then(() => {
            if (activeNilTabIds.delete(tabId)) {
                enqueueSync();
            }
        });
    }
});
