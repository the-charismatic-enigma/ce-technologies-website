const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      menuButton.focus();
    }
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    });
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

// Reveal content as it enters the viewport, with a gentle stagger per section.
const revealItems = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

  revealItems.forEach((item) => {
    const siblings = [...item.parentElement.querySelectorAll(":scope > .reveal")];
    const index = Math.max(0, siblings.indexOf(item));
    item.style.setProperty("--reveal-delay", `${Math.min(index * 90, 270)}ms`);
    observer.observe(item);
  });
}


// Keep a quiet progress cue and identify the section currently in view.
const progressBar = document.querySelector(".reading-progress span");
let progressFrame = 0;

function updateReadingProgress(){
  progressFrame = 0;
  if (!progressBar) return;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
}

function requestProgressUpdate(){
  if (!progressFrame) progressFrame = window.requestAnimationFrame(updateReadingProgress);
}

window.addEventListener("scroll", requestProgressUpdate, { passive: true });
window.addEventListener("resize", requestProgressUpdate, { passive: true });
updateReadingProgress();

const sectionLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
const linkedSections = sectionLinks
  .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
  .filter((item) => item.section);

if ("IntersectionObserver" in window && linkedSections.length) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;

    linkedSections.forEach(({ link, section }) => {
      if (section === visible.target) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-22% 0px -58% 0px", threshold: [0, .15, .35, .6] });

  linkedSections.forEach(({ section }) => sectionObserver.observe(section));
}


// Pointer-responsive hero lighting is limited to fine pointers and respects reduced motion.
const heroComposition = document.querySelector(".hero-composition");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (heroComposition && finePointer && !reduceMotion) {
  heroComposition.addEventListener("pointermove", (event) => {
    const bounds = heroComposition.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const tiltX = (0.5 - y) * 3.2;
    const tiltY = (x - 0.5) * 3.2;
    heroComposition.style.setProperty("--pointer-x", `${(x * 100).toFixed(1)}%`);
    heroComposition.style.setProperty("--pointer-y", `${(y * 100).toFixed(1)}%`);
    heroComposition.style.setProperty("--tilt-x", `${tiltY.toFixed(2)}deg`);
    heroComposition.style.setProperty("--tilt-y", `${tiltX.toFixed(2)}deg`);
  });
  heroComposition.addEventListener("pointerleave", () => {
    heroComposition.style.setProperty("--pointer-x", "50%");
    heroComposition.style.setProperty("--pointer-y", "50%");
    heroComposition.style.setProperty("--tilt-x", "0deg");
    heroComposition.style.setProperty("--tilt-y", "0deg");
  });
}


// V14 — accessible project filters; the full portfolio remains visible by default.
const workFilters = [...document.querySelectorAll(".work-filter")];
const projectCards = [...document.querySelectorAll(".project-card[data-category]")];
const workFilterStatus = document.querySelector(".work-filter-status");
if (workFilters.length && projectCards.length) {
  workFilters.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      let visibleCount = 0;
      projectCards.forEach((card) => {
        const show = selected === "all" || card.dataset.category === selected;
        card.hidden = !show;
        if (show) visibleCount += 1;
      });
      workFilters.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (workFilterStatus) {
        const label = button.childNodes[0].textContent.trim();
        workFilterStatus.textContent = selected === "all"
          ? "Showing all 3 projects"
          : `Showing ${visibleCount} project in ${label}`;
      }
    });
  });
}


// V19 — send enquiries through FormSubmit without opening the visitor's email app.
const enquiryForm = document.querySelector("#enquiry-form");
if (enquiryForm) {
  const submitButton = enquiryForm.querySelector('button[type="submit"]');
  const submitLabel = submitButton?.querySelector(".submit-label");
  const note = document.querySelector("#enquiry-note");

  enquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;

    const formData = new FormData(enquiryForm);
    const interest = String(formData.get("interest") || "").trim();
    const name = String(formData.get("name") || "").trim();
    const replyEmail = String(formData.get("replyEmail") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!interest || !message) return;

    const payload = {
      _subject: `New website enquiry | ${interest} — CE Technologies`,
      _template: "table",
      name: name || "Not provided",
      email: replyEmail,
      interest,
      message,
      source: "CE Technologies website contact form"
    };

    if (submitButton) submitButton.disabled = true;
    if (submitLabel) submitLabel.textContent = "Sending…";
    if (note) note.textContent = "Sending your message securely. Please keep this page open.";

    try {
      const response = await fetch("https://formsubmit.co/ajax/contact.cetechnologies@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) !== "true") {
        throw new Error(result.message || "The email service could not accept your message.");
      }

      if (note) note.textContent = "Email sent successfully! Thank you for contacting CE Technologies. We'll get back to you as soon as we can.";
      enquiryForm.reset();
      const count = document.querySelector("#enquiry-message-count");
      if (count) count.textContent = "0 / 3,000";
    } catch (error) {
      console.error("CE Technologies enquiry submission failed:", error);
      if (note) note.textContent = "Your message could not be sent. Please try again, or email contact.cetechnologies@gmail.com directly.";
    } finally {
      if (submitButton) submitButton.disabled = false;
      if (submitLabel) submitLabel.textContent = "Send message";
    }
  });
}


// V18 — live message guidance and accurate email formatting.
const enquiryMessage = document.querySelector("#enquiry-message");
const enquiryMessageCount = document.querySelector("#enquiry-message-count");
if (enquiryMessage && enquiryMessageCount) {
  const updateMessageCount = () => {
    const length = enquiryMessage.value.length;
    enquiryMessageCount.textContent = `${length.toLocaleString()} / 3,000`;
  };
  enquiryMessage.addEventListener("input", updateMessageCount);
  updateMessageCount();
}
