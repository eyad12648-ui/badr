// =============================================
// ALBADR - Main JavaScript (No PHP Required)
// =============================================

(function() {
    'use strict';

    // --- Language System ---
    const supportedLangs = ['ar', 'en', 'fr'];

    function getLang() {
        const urlParams = new URLSearchParams(window.location.search);
        const urlLang = urlParams.get('lang');
        if (urlLang && supportedLangs.includes(urlLang)) {
            localStorage.setItem('site_lang', urlLang);
            return urlLang;
        }
        return localStorage.getItem('site_lang') || 'ar';
    }

    function setLang(lang) {
        if (!supportedLangs.includes(lang)) return;
        localStorage.setItem('site_lang', lang);
        const url = new URL(window.location);
        url.searchParams.set('lang', lang);
        window.location.href = url.toString();
    }

    function applyTranslations() {
        const lang = getLang();
        const t = window.translations[lang];
        if (!t) return;

        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

        // Translate attributes first (placeholders, titles)
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (t[key]) el.placeholder = t[key];
        });

        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            if (t[key]) el.title = t[key];
        });

        // Translate innermost elements first (leaves), then parents
        const all = document.querySelectorAll('[data-i18n]');
        const sorted = Array.from(all).sort((a, b) => {
            return a.querySelectorAll('[data-i18n]').length - b.querySelectorAll('[data-i18n]').length;
        });

        sorted.forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (!t[key]) return;

            // If element has children with data-i18n, only update own direct text nodes
            const hasTranslatableChildren = el.querySelector('[data-i18n]');
            if (hasTranslatableChildren) {
                // Walk direct text nodes only
                for (const node of el.childNodes) {
                    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                        node.textContent = t[key];
                        break;
                    }
                }
            } else {
                el.textContent = t[key];
            }
        });

        document.querySelectorAll('.copyright-year').forEach(el => {
            el.textContent = new Date().getFullYear();
        });

        const langLabel = document.getElementById('langLabel');
        if (langLabel) langLabel.textContent = lang.toUpperCase();

        document.querySelectorAll('.lang-dropdown a').forEach(a => {
            a.classList.remove('active');
            if (a.getAttribute('data-lang') === lang) a.classList.add('active');
        });

        updateThemeIcon();
    }

    // --- Theme System ---
    function initTheme() {
        const saved = localStorage.getItem('albadr_theme') || 'light';
        document.body.setAttribute('data-theme', saved);
        updateThemeIcon();
    }

    function toggleTheme() {
        const current = document.body.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', next);
        localStorage.setItem('albadr_theme', next);
        updateThemeIcon();
    }

    function updateThemeIcon() {
        const btn = document.getElementById('themeToggle');
        if (!btn) return;
        const icon = btn.querySelector('i');
        const theme = document.body.getAttribute('data-theme');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        const lang = getLang();
        const t = window.translations[lang];
        if (t) btn.title = theme === 'dark' ? t.theme_light : t.theme_dark;
    }

    // --- Loader ---
    function hideLoader() {
        const loader = document.getElementById('loader');
        if (!loader) return;
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 800);
        }, 1200);
    }

    // --- Navbar Scroll ---
    function initNavbarScroll() {
        const nav = document.getElementById('navbar');
        if (!nav) return;

        window.addEventListener('scroll', function() {
            nav.classList.toggle('scrolled', window.scrollY > 80);

            const sections = document.querySelectorAll('section[id]');
            const links = document.querySelectorAll('.nav-link');
            let current = '';
            sections.forEach(s => {
                const top = s.offsetTop - 200;
                if (window.scrollY >= top) current = s.getAttribute('id');
            });
            links.forEach(l => {
                l.classList.remove('active');
                if (l.getAttribute('href') === '#' + current) l.classList.add('active');
            });
        });
    }

    // --- Mobile Menu ---
    function initMobileMenu() {
        const menuBtn = document.getElementById('mobileMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileOverlay = document.getElementById('mobileOverlay');
        const mobileClose = document.getElementById('mobileClose');

        if (!menuBtn || !mobileMenu) return;

        function openMobile() {
            mobileMenu.classList.add('open');
            if (mobileOverlay) mobileOverlay.classList.add('open');
            menuBtn.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeMobile() {
            mobileMenu.classList.remove('open');
            if (mobileOverlay) mobileOverlay.classList.remove('open');
            menuBtn.classList.remove('active');
            document.body.style.overflow = '';
        }

        menuBtn.addEventListener('click', function() {
            mobileMenu.classList.contains('open') ? closeMobile() : openMobile();
        });

        if (mobileOverlay) mobileOverlay.addEventListener('click', closeMobile);
        if (mobileClose) mobileClose.addEventListener('click', closeMobile);

        document.querySelectorAll('.mobile-link').forEach(a => {
            a.addEventListener('click', closeMobile);
        });
    }

    // --- Language Switcher ---
    function initLangSwitcher() {
        document.querySelectorAll('.lang-dropdown a').forEach(a => {
            a.addEventListener('click', function(e) {
                e.preventDefault();
                const lang = this.getAttribute('data-lang');
                if (lang) setLang(lang);
            });
        });
    }

    // --- FAQ Accordion ---
    function initFAQ() {
        document.querySelectorAll('.faq-question').forEach(btn => {
            btn.addEventListener('click', function() {
                const item = this.parentElement;
                const isOpen = item.classList.contains('active');
                document.querySelectorAll('.faq-item.active').forEach(i => i.classList.remove('active'));
                if (!isOpen) item.classList.add('active');
            });
        });
    }

    // --- Testimonials Carousel ---
    function initCarousel() {
        const track = document.getElementById('testimonialsTrack');
        const prevBtn = document.getElementById('testimonialPrev');
        const nextBtn = document.getElementById('testimonialNext');
        const dotsContainer = document.getElementById('testimonialsDots');

        if (!track) return;

        const slides = track.querySelectorAll('.testimonial-slide');
        const isRtl = document.dir === 'rtl';
        let currentIndex = 0;
        let slidesPerView = getSlidesPerView();
        let autoPlayTimer;

        function getSlidesPerView() {
            const w = window.innerWidth;
            if (w <= 768) return 1;
            if (w <= 992) return 2;
            return 3;
        }

        function getMaxIndex() {
            return Math.max(0, slides.length - slidesPerView);
        }

        function update() {
            const slideWidth = slides[0].offsetWidth;
            const offset = isRtl ? currentIndex * slideWidth : -(currentIndex * slideWidth);
            track.style.transform = 'translateX(' + offset + 'px)';
            updateDots();
        }

        function goTo(index) {
            currentIndex = Math.max(0, Math.min(index, getMaxIndex()));
            update();
        }

        function goNext() {
            currentIndex >= getMaxIndex() ? goTo(0) : goTo(currentIndex + 1);
        }

        function goPrev() {
            currentIndex <= 0 ? goTo(getMaxIndex()) : goTo(currentIndex - 1);
        }

        function buildDots() {
            if (!dotsContainer) return;
            dotsContainer.innerHTML = '';
            const count = getMaxIndex() + 1;
            for (let i = 0; i < count; i++) {
                const dot = document.createElement('button');
                dot.className = 'testimonial-dot' + (i === currentIndex ? ' active' : '');
                dot.addEventListener('click', function() { goTo(i); restartAutoPlay(); });
                dotsContainer.appendChild(dot);
            }
        }

        function updateDots() {
            if (!dotsContainer) return;
            const dots = dotsContainer.querySelectorAll('.testimonial-dot');
            dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
        }

        function startAutoPlay() {
            stopAutoPlay();
            autoPlayTimer = setInterval(goNext, 5000);
        }

        function stopAutoPlay() {
            if (autoPlayTimer) { clearInterval(autoPlayTimer); autoPlayTimer = null; }
        }

        function restartAutoPlay() { startAutoPlay(); }

        if (prevBtn) prevBtn.addEventListener('click', function() { goPrev(); restartAutoPlay(); });
        if (nextBtn) nextBtn.addEventListener('click', function() { goNext(); restartAutoPlay(); });

        const carousel = document.querySelector('.testimonials-carousel');
        if (carousel) {
            carousel.addEventListener('mouseenter', stopAutoPlay);
            carousel.addEventListener('mouseleave', startAutoPlay);
        }

        let resizeTimer;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                const newSPV = getSlidesPerView();
                if (newSPV !== slidesPerView) {
                    slidesPerView = newSPV;
                    currentIndex = 0;
                    buildDots();
                }
                update();
            }, 150);
        });

        slidesPerView = getSlidesPerView();
        buildDots();
        update();
        startAutoPlay();
    }

    // --- WhatsApp Form ---
    window.sendViaWhatsApp = function(e) {
        e.preventDefault();
        const lang = getLang();
        const t = window.translations[lang];
        const name = document.getElementById('waName').value;
        const email = document.getElementById('waEmail').value;
        const message = document.getElementById('waMessage').value;

        const labels = {
            ar: { name: 'الاسم', email: 'البريد', message: 'الرسالة' },
            en: { name: 'Name', email: 'Email', message: 'Message' },
            fr: { name: 'Nom', email: 'Email', message: 'Message' }
        };

        const l = labels[lang] || labels.en;
        const text = l.name + ': ' + name + '%0A' + l.email + ': ' + email + '%0A' + l.message + ': ' + message;
        window.open('https://wa.me/201015961413?text=' + text, '_blank');
    };

    // --- Initialize Everything ---
    document.addEventListener('DOMContentLoaded', function() {
        initTheme();
        applyTranslations();
        hideLoader();
        initNavbarScroll();
        initMobileMenu();
        initLangSwitcher();
        initFAQ();
        initCarousel();

        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

        if (typeof AOS !== 'undefined') {
            AOS.init({ duration: 1000, once: true, easing: 'ease-out-cubic' });
        }
    });

})();
