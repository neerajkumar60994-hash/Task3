const root = document.documentElement;
const body = document.body;
const header = document.querySelector(".site-header");
const navPanel = document.querySelector("[data-nav-panel]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const backToTop = document.querySelector("[data-back-to-top]");
const modal = document.querySelector("[data-modal]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalDescription = document.querySelector("[data-modal-description]");
const modalCategory = document.querySelector("[data-modal-category]");
const modalImage = document.querySelector("[data-modal-image]");
const modalPoints = document.querySelector("[data-modal-points]");
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const projectTemplate = document.querySelector("#project-data");

const themeKey = "nova-portfolio-theme";
const counterSelector = "[data-count]";

const projectMap = projectTemplate
  ? new Map(
      Array.from(projectTemplate.content.querySelectorAll("[data-project-key]")).map((node) => [
        node.dataset.projectKey,
        {
          title: node.querySelector("h3")?.textContent ?? "",
          description: node.querySelector("p")?.textContent ?? "",
          points: Array.from(node.querySelectorAll("li")).map((item) => item.textContent ?? ""),
          image: node.querySelector("img")?.getAttribute("src") ?? "",
          imageAlt: node.querySelector("img")?.getAttribute("alt") ?? "",
        },
      ]),
    )
  : new Map();

function getStoredTheme() {
  const stored = localStorage.getItem(themeKey);
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function setTheme(theme) {
  if (!themeToggle) return;

  root.dataset.theme = theme;
  localStorage.setItem(themeKey, theme);
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.innerHTML = theme === "dark"
    ? '<span class="theme-icon" aria-hidden="true">☀</span>'
    : '<span class="theme-icon" aria-hidden="true">☾</span>';
}

function toggleMenu(forceState) {
  if (!navPanel || !menuToggle) return;

  const open = typeof forceState === "boolean" ? forceState : !navPanel.classList.contains("is-open");
  navPanel.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

function closeMenu() {
  toggleMenu(false);
}

function getHeaderOffset() {
  return header ? header.getBoundingClientRect().height : 0;
}

function smoothScrollTo(target) {
  if (!target) return;
  const targetTop = Math.max(target.getBoundingClientRect().top + window.scrollY - getHeaderOffset(), 0);
  window.scrollTo({ top: targetTop, behavior: "smooth" });
}

function updateBackToTop() {
  if (!backToTop) return;
  backToTop.classList.toggle("is-visible", window.scrollY > 500);
}

function animateCounter(el) {
  const target = Number(el.dataset.count || 0);
  const suffix = el.dataset.suffix || "";
  const duration = 1300;
  const startTime = performance.now();

  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.round(target * progress);
    el.textContent = `${value}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

function showModal(projectKey) {
  if (!modal || !modalTitle || !modalDescription || !modalCategory || !modalImage || !modalPoints) return;

  const data = projectMap.get(projectKey);
  if (!data) return;

  modalTitle.textContent = data.title;
  modalDescription.textContent = data.description;
  modalCategory.textContent = "Project details";
  modalImage.src = data.image;
  modalImage.alt = data.imageAlt;
  modalPoints.innerHTML = data.points.map((point) => `<li>${point}</li>`).join("");
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  body.style.overflow = "hidden";
  modal.querySelector(".modal__close")?.focus();
}

function hideModal() {
  if (!modal) return;
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  body.style.overflow = "";
}

function validateName(value) {
  if (!value.trim()) return "Name is required.";
  if (value.trim().length < 2) return "Name should be at least 2 characters.";
  return "";
}

function validateEmail(value) {
  if (!value.trim()) return "Email is required.";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(value.trim())) return "Enter a valid email address.";
  return "";
}

function validatePhone(value) {
  if (!value.trim()) return "Phone number is required.";
  const phonePattern = /^[+\d][\d\s().-]{7,}$/;
  if (!phonePattern.test(value.trim())) return "Enter a valid phone number.";
  return "";
}

function validateMessage(value) {
  if (!value.trim()) return "Message is required.";
  if (value.trim().length < 20) return "Message should be at least 20 characters.";
  return "";
}

const validators = {
  name: validateName,
  email: validateEmail,
  phone: validatePhone,
  message: validateMessage,
};

function setFieldState(field, message) {
  const errorEl = document.querySelector(`[data-error-for="${field.id}"]`);
  field.classList.toggle("input-error", Boolean(message));
  field.setAttribute("aria-invalid", String(Boolean(message)));
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function validateField(field) {
  const validator = validators[field.id];
  if (!validator) return true;
  const message = validator(field.value);
  setFieldState(field, message);
  return !message;
}

function validateForm() {
  if (!form) return true;
  return Array.from(form.elements)
    .filter((field) => field.matches("input, textarea"))
    .map((field) => validateField(field))
    .every(Boolean);
}

function initCarousel() {
  const carousel = document.querySelector("[data-carousel]");
  if (!carousel) return;

  const track = carousel.querySelector("[data-carousel-track]");
  const slides = track ? Array.from(track.children) : [];
  const prev = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  const dots = carousel.querySelector("[data-carousel-dots]");
  if (!track || !slides.length || !prev || !next || !dots) return;

  let index = 0;
  let intervalId;

  function render() {
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === index));
    Array.from(dots.children).forEach((dot, dotIndex) => dot.classList.toggle("is-active", dotIndex === index));
  }

  function goTo(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    render();
  }

  function stop() {
    if (intervalId) {
      window.clearInterval(intervalId);
      intervalId = undefined;
    }
  }

  function play() {
    stop();
    intervalId = window.setInterval(() => goTo(index + 1), 4500);
  }

  slides.forEach((_, slideIndex) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Go to slide ${slideIndex + 1}`);
    dot.addEventListener("click", () => {
      goTo(slideIndex);
      play();
    });
    dots.appendChild(dot);
  });

  prev.addEventListener("click", () => {
    goTo(index - 1);
    play();
  });

  next.addEventListener("click", () => {
    goTo(index + 1);
    play();
  });

  carousel.addEventListener("mouseenter", stop);
  carousel.addEventListener("mouseleave", play);
  carousel.addEventListener("focusin", stop);
  carousel.addEventListener("focusout", play);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
    } else {
      play();
    }
  });

  render();
  play();
}

function initRevealAnimations() {
  const revealItems = document.querySelectorAll(".reveal");
  const counters = document.querySelectorAll(counterSelector);

  if (!revealItems.length && !counters.length) return;

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    counters.forEach((counter) => animateCounter(counter));
    return;
  }

  const animatedCounters = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      if (entry.target.matches(counterSelector) && !animatedCounters.has(entry.target)) {
        animatedCounters.add(entry.target);
        animateCounter(entry.target);
      } else {
        entry.target.classList.add("is-visible");
      }

      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  revealItems.forEach((item) => observer.observe(item));
  counters.forEach((counter) => observer.observe(counter));
}

function initTheme() {
  if (!themeToggle) return;
  setTheme(getStoredTheme());
  themeToggle.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
}

function initNavigation() {
  if (menuToggle) {
    menuToggle.addEventListener("click", () => toggleMenu());
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute("href");
    const target = targetId ? document.querySelector(targetId) : null;
    if (target) {
      event.preventDefault();
      smoothScrollTo(target);
      closeMenu();
    }
  });

  window.addEventListener("scroll", updateBackToTop, { passive: true });
  if (backToTop) {
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
}

function initProjects() {
  if (!modal) return;

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-project]");
    if (!trigger) return;
    showModal(trigger.dataset.project);
  });

  modal.addEventListener("click", (event) => {
    if (event.target.matches("[data-modal-close]")) {
      hideModal();
    }
  });
}

function initContactForm() {
  if (!form || !formStatus) return;

  const fields = Array.from(form.querySelectorAll("input, textarea"));
  fields.forEach((field) => {
    field.addEventListener("input", () => validateField(field));
    field.addEventListener("blur", () => validateField(field));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "";

    if (!validateForm()) {
      formStatus.textContent = "Please fix the highlighted fields before sending.";
      return;
    }

    formStatus.textContent = "Thanks! Your message looks ready to send.";
    form.reset();
    fields.forEach((field) => setFieldState(field, ""));
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (modal && !modal.hidden) {
    hideModal();
  }
  if (navPanel && navPanel.classList.contains("is-open")) {
    closeMenu();
  }
});

initTheme();
initNavigation();
initCarousel();
initRevealAnimations();
initProjects();
initContactForm();
updateBackToTop();
