function readPreference(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        return false;
    }
    return true;
}

function initTheme() {
    const savedTheme = readPreference('theme');
    applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark');
}

function applyTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark-theme', normalized === 'dark');
    if (document.body) {
        document.body.classList.toggle('dark-theme', normalized === 'dark');
    }
    savePreference('theme', normalized);
    updateControlLabels();
}

function updateControlLabels() {
    const lang = document.documentElement.lang === 'ru' ? 'ru' : 'en';
    const dark = document.documentElement.classList.contains('dark-theme');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) themeIcon.textContent = dark ? '☀' : '☾';
    if (themeToggle) {
        const label = dark
            ? (lang === 'ru' ? 'Включить светлую тему' : 'Switch to light theme')
            : (lang === 'ru' ? 'Включить тёмную тему' : 'Switch to dark theme');
        themeToggle.setAttribute('aria-label', label);
        themeToggle.setAttribute('title', label);
    }
    const currentLang = document.getElementById('current-lang');
    if (currentLang) currentLang.textContent = lang === 'ru' ? 'EN' : 'RU';
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
        const label = lang === 'ru' ? 'Switch to English' : 'Переключить на русский';
        langToggle.setAttribute('aria-label', label);
        langToggle.setAttribute('title', label);
    }
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', dark ? '#070B14' : '#F4F7FB');
}

function setupThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;
    themeToggle.addEventListener('click', function() {
        const dark = document.documentElement.classList.contains('dark-theme');
        applyTheme(dark ? 'light' : 'dark');
    });
}

function initLanguage() {
    const savedLang = readPreference('language');
    applyLanguage(savedLang === 'ru' || savedLang === 'en' ? savedLang : 'en');
}

function applyLanguage(lang) {
    const normalized = lang === 'ru' ? 'ru' : 'en';
    document.documentElement.lang = normalized;
    updateTextContent(normalized);
    updateLanguageBlocks(normalized);
    updateTranslatedAttributes(normalized);
    updateDocumentMetadata(normalized);
    savePreference('language', normalized);
    updateControlLabels();
    document.dispatchEvent(new CustomEvent('portfolio:languagechange', {
        detail: { language: normalized }
    }));
}

function updateTextContent(lang) {
    document.querySelectorAll(`[data-lang-${lang}]`).forEach(element => {
        const text = element.getAttribute(`data-lang-${lang}`);
        if (text !== null) element.textContent = text;
    });
}

function updateLanguageBlocks(lang) {
    document.querySelectorAll('[data-language]').forEach(element => {
        const visible = element.getAttribute('data-language') === lang;
        element.hidden = !visible;
        element.setAttribute('lang', element.getAttribute('data-language'));
    });
}

function updateTranslatedAttributes(lang) {
    const translations = [
        ['data-placeholder-', 'placeholder'],
        ['data-alt-', 'alt'],
        ['data-aria-', 'aria-label'],
        ['data-content-', 'content']
    ];
    translations.forEach(([prefix, attribute]) => {
        document.querySelectorAll(`[${prefix}${lang}]`).forEach(element => {
            const value = element.getAttribute(`${prefix}${lang}`);
            if (value !== null) element.setAttribute(attribute, value);
        });
    });
}

function updateDocumentMetadata(lang) {
    const root = document.documentElement;
    const title = root.getAttribute(`data-title-${lang}`);
    const description = root.getAttribute(`data-description-${lang}`);
    if (title) {
        document.title = title;
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute('content', title);
    }
    if (description) {
        const metaDescription = document.querySelector('meta[name="description"]');
        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (metaDescription) metaDescription.setAttribute('content', description);
        if (ogDescription) ogDescription.setAttribute('content', description);
    }
    const locale = document.querySelector('meta[property="og:locale"]');
    if (locale) locale.setAttribute('content', lang === 'ru' ? 'ru_RU' : 'en_US');
}

function setupLanguageToggle() {
    const langToggle = document.getElementById('lang-toggle');
    if (!langToggle) return;
    langToggle.addEventListener('click', function() {
        applyLanguage(document.documentElement.lang === 'ru' ? 'en' : 'ru');
    });
}

function setupMobileNavigation() {
    const toggle = document.getElementById('nav-toggle');
    const navigation = document.getElementById('primary-navigation');
    if (!toggle || !navigation) return;
    const mobileQuery = window.matchMedia('(max-width: 960px)');

    function close(returnFocus) {
        navigation.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        if (returnFocus) toggle.focus();
    }

    function synchronize() {
        if (mobileQuery.matches) {
            close(false);
        } else {
            navigation.hidden = false;
            toggle.setAttribute('aria-expanded', 'false');
        }
    }

    toggle.addEventListener('click', function() {
        const open = navigation.hidden;
        navigation.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
    });
    navigation.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (mobileQuery.matches) close(false);
        });
    });
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && mobileQuery.matches && !navigation.hidden) {
            close(true);
        }
    });
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', synchronize);
    synchronize();
}

function setupAnchorScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(event) {
            const target = document.querySelector(this.getAttribute('href'));
            if (!target) return;
            event.preventDefault();
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
            history.replaceState(null, '', this.getAttribute('href'));
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initLanguage();
    setupThemeToggle();
    setupLanguageToggle();
    setupMobileNavigation();
    setupAnchorScrolling();
});

document.addEventListener('keydown', function(event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        const toggle = document.getElementById('theme-toggle');
        if (toggle) toggle.click();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
        event.preventDefault();
        const toggle = document.getElementById('lang-toggle');
        if (toggle) toggle.click();
    }
});

window.addEventListener('beforeprint', function() {
    if (document.body) document.body.classList.remove('dark-theme');
});

window.addEventListener('afterprint', function() {
    if (document.body && readPreference('theme') === 'dark') {
        document.body.classList.add('dark-theme');
    }
});
