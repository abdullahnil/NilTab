/* NilTab v3.0 Landing Page Interactivity (CSP-safe, zero inline handlers) */
// Safety guard: if an un-reloaded browser extension still opens index.html, jump straight to app.html
if (window.location.protocol === 'chrome-extension:' || window.location.protocol === 'moz-extension:') {
    window.location.replace('app.html' + (window.location.search || '') + (window.location.hash || ''));
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Hero interactive screenshot switcher (cancel overlapping fade timers)
    const heroImg = document.getElementById('hero-showcase-img');
    const heroCap = document.getElementById('hero-showcase-caption');
    const showcaseTabs = document.querySelectorAll('.showcase-tab');
    const showcaseStage = document.getElementById('hero-showcase-stage');
    let showcaseTimer = null;

    showcaseTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            showcaseTabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');
            const src = tab.getAttribute('data-src');
            const cap = tab.getAttribute('data-caption');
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

    // 2. Lightbox zoom for hero showcase & gallery cards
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
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox && !lightbox.classList.contains('hidden')) {
            closeLightbox();
        }
    });

    // 3. Install guide browser tabs
    const installBtns = document.querySelectorAll('.install-tab-btn');
    const installPanes = document.querySelectorAll('.install-pane');
    installBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-install');
            installBtns.forEach((b) => b.classList.toggle('active', b === btn));
            installPanes.forEach((p) => p.classList.toggle('active', p.id === `install-${target}`));
        });
    });

    // 4. FAQ Accordion
    document.querySelectorAll('.faq-q').forEach((btn) => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            if (!item) return;
            const wasOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
            if (!wasOpen) item.classList.add('open');
        });
    });
});
