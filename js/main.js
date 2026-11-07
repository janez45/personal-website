// Mobile nav, active-section highlighting, header border on scroll, reveal animations.

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");
const navAnchors = document.querySelectorAll(".nav__links a");

// Mobile menu
toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!open));
  links.classList.toggle("is-open", !open);
});

navAnchors.forEach((a) =>
  a.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    links.classList.remove("is-open");
  }),
);

// Header border once the page scrolls
const onScroll = () =>
  header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Highlight the nav link for the section in view
const sections = document.querySelectorAll("main section[id]");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach((a) =>
        a.classList.toggle(
          "is-active",
          a.getAttribute("href") === `#${entry.target.id}`,
        ),
      );
    });
  },
  { rootMargin: "-45% 0px -50% 0px" },
);
sections.forEach((s) => sectionObserver.observe(s));

// Fade sections in as they enter the viewport
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);
document
  .querySelectorAll(".reveal")
  .forEach((el) => revealObserver.observe(el));

// Projects carousel: prev/next buttons scroll by one card
document.querySelectorAll(".carousel").forEach((carousel) => {
  const track = carousel.querySelector(".projects");
  const [prev, next] = carousel.querySelectorAll(".carousel__btn");

  const step = () => {
    const card = track.querySelector(".project-card");
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card ? card.offsetWidth + gap : track.clientWidth;
  };

  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    carousel.classList.toggle("is-static", max <= 1);
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= max - 1;
  };

  prev.addEventListener("click", () => track.scrollBy({ left: -step() }));
  next.addEventListener("click", () => track.scrollBy({ left: step() }));
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
});

// Hero tagline: types and backspaces through the phrases in data-words
const typed = document.querySelector(".hero__typed");
if (typed) {
  const words = typed.dataset.words.split("|");
  const TYPE_MS = 70; // delay per typed letter
  const DELETE_MS = 40; // delay per deleted letter
  const HOLD_MS = 3000; // how long a full phrase stays on screen
  const PAUSE_MS = 400; // pause on empty before typing the next phrase

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typed.textContent = words.join(" / ");
  } else {
    let w = 0;
    let i = words[0].length;
    let deleting = true;

    const tick = () => {
      if (deleting) {
        i--;
        typed.textContent = words[w].slice(0, i);
        if (i === 0) {
          deleting = false;
          w = (w + 1) % words.length;
          return setTimeout(tick, PAUSE_MS);
        }
        return setTimeout(tick, DELETE_MS);
      }
      i++;
      typed.textContent = words[w].slice(0, i);
      if (i === words[w].length) {
        deleting = true;
        return setTimeout(tick, HOLD_MS);
      }
      setTimeout(tick, TYPE_MS);
    };

    setTimeout(tick, HOLD_MS + 2400);
  }
}

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
