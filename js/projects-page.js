/*
 * Projects page renderer — builds project cards with an inline slide
 * carousel from window.PROJECTS_PAGE_DATA (see js/projects-page-data.js).
 *
 * Design rules (consistent with the rest of the site):
 *   - Language comes from document.documentElement.lang; the page re-renders
 *     on the `portfolio:languagechange` event dispatched by js/main.js.
 *   - Theme is handled globally by the .dark-theme class; this file only
 *     builds markup and wires carousel controls.
 *   - Carousels are keyboard accessible (Left/Right arrows when focused) and
 *     expose aria labels in the active language.
 *
 * No frameworks, no backend. Plain DOM.
 */

(function () {
  "use strict";

  var carouselState = {}; // projectId -> current slide index

  function currentLang() {
    return document.documentElement.lang === "ru" ? "ru" : "en";
  }

  function pick(field) {
    // field is {en, ru}; returns the string for the active language.
    if (!field) return "";
    if (typeof field === "string") return field;
    return field[currentLang()] || field.en || "";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var SLIDE_TYPE_LABELS = {
    overview: { en: "Overview", ru: "Обзор" },
    stack: { en: "Stack", ru: "Стек" },
    implementation: { en: "How it works", ru: "Как реализовано" },
    result: { en: "Result", ru: "Результат" }
  };

  function slideTypeLabel(type) {
    var label = SLIDE_TYPE_LABELS[type] || { en: type, ru: type };
    return escapeHtml(label[currentLang()] || label.en);
  }

  function renderSlideBody(slide) {
    var body = pick(slide.body);
    var bullets = slide.bullets ? (slide.bullets[currentLang()] || slide.bullets.en) : null;
    var html = "";
    if (body) html += '<p class="pp-slide-body">' + escapeHtml(body) + "</p>";
    if (bullets && bullets.length) {
      html += '<ul class="pp-slide-bullets">';
      bullets.forEach(function (item) {
        html += "<li>" + escapeHtml(item) + "</li>";
      });
      html += "</ul>";
    }
    return html;
  }

  function renderCard(project) {
    var lang = currentLang();
    var slides = project.slides || [];
    var index = carouselState[project.id] || 0;
    if (index >= slides.length) index = 0;
    carouselState[project.id] = index;

    var carouselLabel =
      lang === "ru"
        ? "Презентация проекта " + pick(project.title)
        : "Project presentation: " + pick(project.title);

    var stackHtml = "";
    (project.stack || []).forEach(function (tech) {
      stackHtml += '<span class="pp-chip">' + escapeHtml(tech) + "</span>";
    });

    var dotsHtml = "";
    slides.forEach(function (_, i) {
      dotsHtml +=
        '<button type="button" class="pp-dot' + (i === index ? " is-active" : "") +
        '" data-slide="' + i + '" aria-label="' +
        (lang === "ru" ? "Слайд " : "Slide ") + (i + 1) + '"' +
        (i === index ? ' aria-current="true"' : "") + "></button>";
    });

    var githubLabel = lang === "ru" ? "Репозиторий →" : "GitHub →";

    return (
      '<article class="pp-card" data-project-id="' + escapeHtml(project.id) + '">' +
        '<div class="pp-card-head">' +
          '<div class="pp-badges">' +
            '<span class="pp-badge pp-badge-cat">' + escapeHtml(pick(project.category)) + "</span>" +
            '<span class="pp-badge pp-badge-status">' + escapeHtml(pick(project.status)) + "</span>" +
          "</div>" +
          '<h2 class="pp-title">' + escapeHtml(pick(project.title)) + "</h2>" +
          '<p class="pp-summary">' + escapeHtml(pick(project.summary)) + "</p>" +
        "</div>" +
        (slides.length
          ? '<div class="pp-carousel" tabindex="0" role="group" aria-roledescription="carousel" aria-label="' +
              escapeHtml(carouselLabel) + '" data-current="' + index + '" data-total="' + slides.length + '">' +
              '<div class="pp-slide" aria-live="polite">' +
                '<span class="pp-slide-type">' + slideTypeLabel(slides[index].type) + "</span>" +
                '<h3 class="pp-slide-title">' + escapeHtml(pick(slides[index].title)) + "</h3>" +
                renderSlideBody(slides[index]) +
              "</div>" +
              '<div class="pp-carousel-controls">' +
                '<button type="button" class="pp-nav pp-prev" aria-label="' +
                  (lang === "ru" ? "Предыдущий слайд" : "Previous slide") + '">‹</button>' +
                '<div class="pp-dots">' + dotsHtml + "</div>" +
                '<button type="button" class="pp-nav pp-next" aria-label="' +
                  (lang === "ru" ? "Следующий слайд" : "Next slide") + '">›</button>' +
              "</div>" +
            "</div>"
          : "") +
        (stackHtml ? '<div class="pp-stack">' + stackHtml + "</div>" : "") +
        (project.github
          ? '<a class="pp-github" href="' + escapeHtml(project.github) + '" target="_blank" rel="noopener noreferrer">' +
              githubLabel + "</a>"
          : "") +
      "</article>"
    );
  }

  function setSlide(card, nextIndex) {
    var total = parseInt(card.getAttribute("data-total"), 10) || 1;
    var index = ((nextIndex % total) + total) % total;
    card.setAttribute("data-current", String(index));
    var projectId = card.closest(".pp-card").getAttribute("data-project-id");
    carouselState[projectId] = index;

    // Re-render the whole card to reflect the new slide in the current language.
    var project = findProject(projectId);
    if (!project) return;
    var wrapper = card.closest(".pp-card");
    var temp = document.createElement("div");
    temp.innerHTML = renderCard(project);
    wrapper.replaceWith(temp.firstElementChild);
    bindCards();
  }

  function findProject(id) {
    var data = window.PROJECTS_PAGE_DATA || [];
    for (var i = 0; i < data.length; i++) {
      if (data[i].id === id) return data[i];
    }
    return null;
  }

  function bindCards() {
    var cards = document.querySelectorAll(".pp-card");
    cards.forEach(function (card) {
      var carousel = card.querySelector(".pp-carousel");
      if (!carousel || carousel.dataset.bound === "1") return;
      carousel.dataset.bound = "1";

      var prev = carousel.querySelector(".pp-prev");
      var next = carousel.querySelector(".pp-next");
      var dots = carousel.querySelectorAll(".pp-dot");

      function current() {
        return parseInt(carousel.getAttribute("data-current"), 10) || 0;
      }
      function go(delta) {
        var total = parseInt(carousel.getAttribute("data-total"), 10) || 1;
        setSlide(carousel, ((current() + delta) % total + total) % total);
      }

      if (prev) prev.addEventListener("click", function () { go(-1); });
      if (next) next.addEventListener("click", function () { go(1); });
      dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
          setSlide(carousel, parseInt(dot.getAttribute("data-slide"), 10) || 0);
        });
      });
      carousel.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
      });
    });
  }

  function render() {
    var container = document.getElementById("projects-container");
    if (!container) return;
    var data = window.PROJECTS_PAGE_DATA || [];
    carouselState = {};
    container.innerHTML = data.map(renderCard).join("");
    bindCards();

    var countEl = document.getElementById("projects-count");
    if (countEl) countEl.textContent = String(data.length);
  }

  document.addEventListener("DOMContentLoaded", function () {
    render();
    document.addEventListener("portfolio:languagechange", render);
  });
})();