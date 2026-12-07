// Engineering Project Showcase: carousel + slide viewer.
//
// Renders window.PORTFOLIO_PROJECTS (see js/projects-data.js) into the
// #project-showcase container and drives a modal slide viewer with
// hash-based deep links (#project/<id>).
//
// Localization reuses the site mechanism from js/main.js: the current language
// is document.documentElement.lang, and every re-render listens to the
// 'portfolio:languagechange' event. No second language state is introduced.

(function () {
    'use strict';

    var SHOWCASE_ID = 'project-showcase';
    var SLIDE_TYPES = {
        overview: true,
        architecture: true,
        stack: true,
        workflow: true,
        aiIntegration: true,
        aiDevelopment: true,
        challenges: true,
        testing: true,
        results: true
    };

    function currentLang() {
        return document.documentElement.lang === 'ru' ? 'ru' : 'en';
    }

    function pick(field) {
        if (!field) return '';
        if (typeof field === 'string') return field;
        return field[currentLang()] || field.en || '';
    }

    function projects() {
        var data = window.PORTFOLIO_PROJECTS;
        if (!data || !Array.isArray(data.projects)) return [];
        // Only published entries are rendered. Unpublished drafts must not
        // exist in the public data file at all; this is a second layer.
        return data.projects.filter(function (project) {
            return project && project.published === true;
        });
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function label(en, ru) {
        return currentLang() === 'ru' ? ru : en;
    }

    // ------------------------------------------------------------------
    // Carousel
    // ------------------------------------------------------------------

    function buildCard(project) {
        var card = el('article', 'project-card showcase-card');
        card.setAttribute('role', 'listitem');
        card.dataset.projectId = project.id;

        var badges = el('div', 'showcase-badges');
        badges.appendChild(el('span', 'badge', pick(project.category)));
        badges.appendChild(el('span', 'badge badge-status', pick(project.status)));
        if (project.featured) {
            badges.appendChild(el('span', 'badge badge-featured', label('Featured', 'Ключевой')));
        }
        card.appendChild(badges);

        card.appendChild(el('h3', null, pick(project.title)));
        card.appendChild(el('p', 'project-summary', pick(project.description)));

        var tech = el('div', 'stack-list showcase-tech');
        (project.technologies || []).forEach(function (item) {
            tech.appendChild(el('span', null, item));
        });
        if ((project.technologies || []).length) card.appendChild(tech);

        var actions = el('div', 'showcase-actions');
        if (project.viewer !== false && (project.slides || []).length) {
            var explore = el('button', 'card-link showcase-explore', label('Explore Project', 'Изучить проект'));
            explore.type = 'button';
            explore.setAttribute('aria-label', label(
                'Explore project: ' + pick(project.title),
                'Изучить проект: ' + pick(project.title)
            ));
            explore.addEventListener('click', function () {
                openViewer(project.id, 0, true);
            });
            actions.appendChild(explore);
        }
        if (project.caseStudy) {
            var study = el('a', 'card-link', label('Read case study →', 'Читать разбор →'));
            study.href = project.caseStudy;
            actions.appendChild(study);
        }
        if (project.links && project.links.github) {
            var repoText = project.githubLabel ? pick(project.githubLabel) : 'GitHub →';
            var repo = el('a', 'card-link', repoText);
            repo.href = project.links.github;
            repo.target = '_blank';
            repo.rel = 'noopener noreferrer';
            actions.appendChild(repo);
        }
        if (project.links && project.links.demo) {
            var demo = el('a', 'card-link', label('Demo →', 'Демо →'));
            demo.href = project.links.demo;
            demo.target = '_blank';
            demo.rel = 'noopener noreferrer';
            actions.appendChild(demo);
        }
        card.appendChild(actions);
        return card;
    }

    function renderCarousel() {
        var root = document.getElementById(SHOWCASE_ID);
        if (!root) return;
        var track = root.querySelector('[data-showcase-track]');
        var dots = root.querySelector('[data-showcase-dots]');
        if (!track || !dots) return;

        track.textContent = '';
        dots.textContent = '';
        var list = projects();
        list.forEach(function (project) {
            track.appendChild(buildCard(project));
        });
        list.forEach(function (project, index) {
            var dot = el('button', 'showcase-dot');
            dot.type = 'button';
            dot.setAttribute('aria-label', label('Go to project ' + (index + 1), 'Перейти к проекту ' + (index + 1)));
            dot.addEventListener('click', function () {
                scrollToCard(track, index);
            });
            dots.appendChild(dot);
        });
        updateDots(track, dots);
    }

    function cardWidth(track) {
        var card = track.querySelector('.showcase-card');
        if (!card) return track.clientWidth;
        var style = window.getComputedStyle(track);
        var gap = parseFloat(style.columnGap || style.gap || '0') || 0;
        return card.getBoundingClientRect().width + gap;
    }

    function scrollToCard(track, index) {
        track.scrollTo({
            left: index * cardWidth(track),
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
    }

    function activeIndex(track) {
        return Math.round(track.scrollLeft / cardWidth(track));
    }

    function updateDots(track, dots) {
        var active = activeIndex(track);
        Array.prototype.forEach.call(dots.children, function (dot, index) {
            dot.classList.toggle('is-active', index === active);
            dot.setAttribute('aria-current', index === active ? 'true' : 'false');
        });
    }

    function setupCarouselControls() {
        var root = document.getElementById(SHOWCASE_ID);
        if (!root) return;
        var track = root.querySelector('[data-showcase-track]');
        var dots = root.querySelector('[data-showcase-dots]');
        var prev = root.querySelector('[data-showcase-prev]');
        var next = root.querySelector('[data-showcase-next]');
        if (!track || !dots) return;

        if (prev) {
            prev.addEventListener('click', function () {
                scrollToCard(track, Math.max(0, activeIndex(track) - 1));
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                scrollToCard(track, Math.min(projects().length - 1, activeIndex(track) + 1));
            });
        }
        track.addEventListener('scroll', function () {
            updateDots(track, dots);
        }, { passive: true });
        track.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                scrollToCard(track, Math.max(0, activeIndex(track) - 1));
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                scrollToCard(track, Math.min(projects().length - 1, activeIndex(track) + 1));
            }
        });
    }

    // ------------------------------------------------------------------
    // Slide viewer (modal, hash deep links)
    // ------------------------------------------------------------------

    var viewer = null;
    var viewerProject = null;
    var viewerIndex = 0;
    var lastFocused = null;
    // True when openViewer pushed the hash entry itself. Only then may closing
    // navigate history back; a viewer opened from a direct URL must close in
    // place instead of leaving the page.
    var hashPushed = false;

    function viewerStrings() {
        return {
            close: label('Close project', 'Закрыть проект'),
            prev: label('Previous slide', 'Предыдущий слайд'),
            next: label('Next slide', 'Следующий слайд'),
            slide: label('Slide', 'Слайд'),
            of: label('of', 'из'),
            expand: label('Expand diagram', 'Увеличить схему'),
            collapse: label('Collapse diagram', 'Уменьшить схему'),
            raw: label('Open diagram file', 'Открыть файл схемы')
        };
    }

    function buildSlide(project, slide, index, total) {
        var strings = viewerStrings();
        var section = el('section', 'pv-slide');
        section.dataset.slideType = slide.type;
        section.setAttribute('aria-roledescription', 'slide');
        section.setAttribute('aria-label',
            strings.slide + ' ' + (index + 1) + ' ' + strings.of + ' ' + total + ': ' + pick(slide.title));

        section.appendChild(el('h3', 'pv-slide-title', pick(slide.title)));
        var content = slide.content || {};
        var lang = currentLang();
        var block = content[lang] || content.en || {};

        (block.paragraphs || []).forEach(function (paragraph) {
            section.appendChild(el('p', null, paragraph));
        });
        var bullets = block.bullets || [];
        if (bullets.length) {
            var list = el('ul', 'pv-list');
            bullets.forEach(function (item) {
                list.appendChild(el('li', null, item));
            });
            section.appendChild(list);
        }

        if (slide.type === 'architecture' && slide.diagram) {
            var src = typeof slide.diagram === 'string' ? slide.diagram : (slide.diagram[lang] || slide.diagram.en);
            var figure = el('figure', 'pv-diagram');
            var img = el('img');
            img.src = src;
            img.alt = pick(slide.title) + ': ' + (block.caption || '');
            img.loading = 'lazy';
            figure.appendChild(img);
            if (block.caption) {
                var caption = el('figcaption', null, block.caption);
                figure.appendChild(caption);
            }
            var tools = el('div', 'pv-diagram-tools');
            var expand = el('button', 'btn-secondary pv-expand', strings.expand);
            expand.type = 'button';
            expand.addEventListener('click', function () {
                var expanded = figure.classList.toggle('is-expanded');
                expand.textContent = expanded ? strings.collapse : strings.expand;
            });
            tools.appendChild(expand);
            var raw = el('a', 'btn-secondary', strings.raw);
            raw.href = src;
            raw.target = '_blank';
            raw.rel = 'noopener noreferrer';
            tools.appendChild(raw);
            figure.appendChild(tools);
            section.appendChild(figure);
        }
        return section;
    }

    function buildViewer() {
        var overlay = el('div', 'pv-overlay');
        overlay.hidden = true;
        var dialog = el('div', 'pv-dialog');
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');

        var header = el('div', 'pv-header');
        var heading = el('h2', 'pv-title');
        var meta = el('p', 'pv-meta');
        var close = el('button', 'btn-icon pv-close', '✕');
        close.type = 'button';
        close.addEventListener('click', requestClose);
        header.appendChild(heading);
        header.appendChild(meta);
        header.appendChild(close);
        dialog.appendChild(header);

        var track = el('div', 'pv-track');
        track.setAttribute('tabindex', '0');
        dialog.appendChild(track);

        var footer = el('div', 'pv-footer');
        var prev = el('button', 'btn-secondary pv-prev', '←');
        prev.type = 'button';
        var position = el('span', 'pv-position');
        var next = el('button', 'btn-secondary pv-next', '→');
        next.type = 'button';
        prev.addEventListener('click', function () { goSlide(viewerIndex - 1); });
        next.addEventListener('click', function () { goSlide(viewerIndex + 1); });
        footer.appendChild(prev);
        footer.appendChild(position);
        footer.appendChild(next);
        dialog.appendChild(footer);

        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
        return { overlay: overlay, dialog: dialog, heading: heading, meta: meta, track: track, position: position, prev: prev, next: next, close: close };
    }

    function goSlide(index) {
        if (!viewer || !viewerProject) return;
        var total = viewerProject.slides.length;
        viewerIndex = Math.max(0, Math.min(total - 1, index));
        var strings = viewerStrings();
        viewer.heading.textContent = pick(viewerProject.title);
        viewer.meta.textContent = pick(viewerProject.category) + ' · ' + pick(viewerProject.status);
        viewer.position.textContent = strings.slide + ' ' + (viewerIndex + 1) + ' ' + strings.of + ' ' + total;
        viewer.prev.disabled = viewerIndex === 0;
        viewer.next.disabled = viewerIndex === total - 1;
        var slides = viewer.track.querySelectorAll('.pv-slide');
        Array.prototype.forEach.call(slides, function (slide, i) {
            slide.hidden = i !== viewerIndex;
        });
        var active = slides[viewerIndex];
        if (active) {
            active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            viewer.track.setAttribute('aria-label',
                strings.slide + ' ' + (viewerIndex + 1) + ' ' + strings.of + ' ' + total + ': ' + pick(viewerProject.slides[viewerIndex].title));
        }
        if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '#project/' + viewerProject.id + '/' + (viewerIndex + 1));
        }
    }

    function openViewer(projectId, slideIndex, push) {
        var project = projects().filter(function (item) {
            return item.id === projectId;
        })[0];
        if (!project || project.viewer === false || !(project.slides || []).length) return false;
        if (!viewer) viewer = buildViewer();
        var alreadyOpen = !!(viewerProject && !viewer.overlay.hidden);
        viewerProject = project;
        if (!alreadyOpen) lastFocused = document.activeElement;
        viewer.overlay.hidden = false;
        document.body.classList.add('pv-open');
        // Push the history entry BEFORE goSlide replaces the hash with the
        // slide-specific URL. Otherwise goSlide's replaceState would rewrite
        // the base entry and Browser Back would return to the same viewer
        // state instead of closing it.
        if (push && !alreadyOpen) {
            hashPushed = true;
            window.history.pushState(null, '', '#project/' + project.id);
        }
        renderSlides();
        goSlide(typeof slideIndex === 'number' ? slideIndex : 0);
        viewer.close.focus();
        return true;
    }

    function renderSlides() {
        viewer.track.textContent = '';
        viewerProject.slides.forEach(function (slide, index) {
            viewer.track.appendChild(buildSlide(viewerProject, slide, index, viewerProject.slides.length));
        });
    }

    function closeViewerInternal() {
        if (!viewer) return;
        viewer.overlay.hidden = true;
        document.body.classList.remove('pv-open');
        viewerProject = null;
        hashPushed = false;
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
        lastFocused = null;
    }

    // Close without touching history (used when hashchange already moved us).
    function closeViewer() {
        if (viewer && !viewer.overlay.hidden && window.history && window.history.replaceState
            && window.location.hash.indexOf('#project/') === 0) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        closeViewerInternal();
    }

    // Close button / Escape: close in place and clear the hash. The pushed
    // history entry stays on the stack but points at the hash-less URL, so the
    // browser Back button still behaves predictably (it pops toward the page
    // that was open before the showcase). Browser Back while the viewer is
    // open pops the pushed entry and closes the viewer via hashchange.
    function requestClose() {
        closeViewer();
    }

    function syncFromHash() {
        var match = window.location.hash.match(/^#project\/([a-z0-9-]+)(?:\/(\d+))?$/i);
        if (!match) {
            if (viewer && !viewer.overlay.hidden) closeViewerInternal();
            return;
        }
        var index = match[2] ? parseInt(match[2], 10) - 1 : 0;
        openViewer(match[1], index, false);
    }

    function setupViewerEvents() {
        document.addEventListener('keydown', function (event) {
            if (!viewer || viewer.overlay.hidden) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                requestClose();
            } else if (event.key === 'ArrowRight') {
                goSlide(viewerIndex + 1);
            } else if (event.key === 'ArrowLeft') {
                goSlide(viewerIndex - 1);
            } else if (event.key === 'Tab') {
                // Keep focus inside the dialog.
                var focusables = viewer.dialog.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
                if (!focusables.length) return;
                var first = focusables[0];
                var last = focusables[focusables.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });
        window.addEventListener('hashchange', syncFromHash);
        document.addEventListener('portfolio:languagechange', function () {
            renderCarousel();
            if (viewer && viewerProject && !viewer.overlay.hidden) {
                renderSlides();
                goSlide(viewerIndex);
            }
        });
    }

    function init() {
        if (!document.getElementById(SHOWCASE_ID)) return;
        renderCarousel();
        setupCarouselControls();
        setupViewerEvents();
        syncFromHash();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
