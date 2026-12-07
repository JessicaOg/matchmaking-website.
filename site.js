/*
  Well Met — Hybrid Motion, Accessibility & Multi-Step Application Engine
*/

const WELL_MET_CONFIG = {
  // Wire to your encrypted Supabase Edge Function or private intake endpoint before launch.
  // While empty, form submissions demonstrate the confirmation experience locally without transmitting data.
  FORM_ENDPOINT: "",
  DRAFT_KEY: "wellmet_apply_draft_v1",
  COOKIE_KEY: "wellmet_cookie_ack_v1",
  MIN_AGE: 21,
};

document.documentElement.classList.add("js");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Mobile Navigation ---------------- */
function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    menu.hidden = !open;
    menu.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => setOpen(menu.hidden));
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) setOpen(false);
  });
}

/* ---------------- Sticky Progress Hairline ---------------- */
function initScrollProgress() {
  const bar = document.querySelector(".scroll-progress-bar");
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}

/* ---------------- Reveal & Signature Draw Observers ---------------- */
function initObservers() {
  const reveals = document.querySelectorAll(".reveal");
  const svgDraws = document.querySelectorAll("[data-svg-draw]");

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    reveals.forEach((el) => el.classList.add("is-in"));
    svgDraws.forEach((el) => el.querySelector(".signature-svg")?.classList.add("is-drawn"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        const sig = entry.target.querySelector(".signature-svg");
        if (sig) sig.classList.add("is-drawn");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  reveals.forEach((el) => observer.observe(el));
  svgDraws.forEach((el) => observer.observe(el));
}

/* ---------------- GSAP ScrollTrigger + Lenis + Micro-Interactions ---------------- */
function initChoreography() {
  if (prefersReducedMotion) return;

  // Desktop cursor candlelight glow
  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches) {
    let active = false;
    window.addEventListener(
      "pointermove",
      (e) => {
        if (!active) {
          glow.style.opacity = "1";
          active = true;
        }
        glow.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      },
      { passive: true }
    );
  }

  // Subtle magnetic pull on primary buttons
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // Smooth Lenis scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
  }

  // Hero line-by-line reveal
  const heroLines = document.querySelectorAll(".hero-line");
  if (heroLines.length) {
    gsap.from(heroLines, {
      yPercent: 105,
      opacity: 0,
      duration: 0.95,
      stagger: 0.11,
      ease: "power3.out",
      clearProps: "transform",
    });
  }

  // Gentle scroll parallax on arch portraits / frames
  document.querySelectorAll("[data-parallax]").forEach((el) => {
    gsap.to(el, {
      y: -22,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.7,
      },
    });
  });

  // Two cards drifting together on scroll ("Introduced, not swiped")
  const driftStage = document.querySelector("[data-drift-stage]");
  if (driftStage) {
    const left = driftStage.querySelector(".drift-card--left");
    const right = driftStage.querySelector(".drift-card--right");
    if (left && right) {
      gsap.to(left, {
        x: 4,
        rotation: -0.6,
        ease: "none",
        scrollTrigger: { trigger: driftStage, start: "top 82%", end: "center 48%", scrub: 0.8 },
      });
      gsap.to(right, {
        x: -4,
        rotation: 0.6,
        ease: "none",
        scrollTrigger: { trigger: driftStage, start: "top 82%", end: "center 48%", scrub: 0.8 },
      });
    }
  }
}

/* ---------------- Cookie Notice ---------------- */
function initCookieNotice() {
  const banner = document.getElementById("cookie-banner");
  if (!banner) return;
  try {
    if (localStorage.getItem(WELL_MET_CONFIG.COOKIE_KEY)) return;
  } catch {
    return;
  }
  banner.hidden = false;
  banner.querySelector("[data-cookie-accept]")?.addEventListener("click", () => {
    try {
      localStorage.setItem(WELL_MET_CONFIG.COOKIE_KEY, "1");
    } catch {
      // Ignore storage failures in private browsing.
    }
    banner.hidden = true;
  });
}

/* ---------------- Age & Accessible Field Validation ---------------- */
function calculateAge(dateString) {
  if (!dateString) return null;
  const parts = dateString.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  const now = new Date();
  let age = now.getFullYear() - year;
  const beforeBirthday = now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day);
  if (beforeBirthday) age -= 1;
  return age;
}

function setFieldError(input, message) {
  const container = input.closest(".field") || input.closest(".photo-slot") || input.closest(".check")?.parentElement;
  if (!container) return;
  let errEl = container.querySelector(".field-error");
  if (!message) {
    input.removeAttribute("aria-invalid");
    if (errEl) errEl.remove();
    return;
  }
  if (!errEl) {
    errEl = document.createElement("span");
    errEl.className = "field-error";
    errEl.id = `${input.id || input.name || "field"}-err`;
    container.appendChild(errEl);
  }
  errEl.textContent = message;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", errEl.id);
}

function validateControl(control) {
  setFieldError(control, "");
  if (control.disabled) return true;

  const val = control.type === "checkbox" || control.type === "radio" ? control.checked : control.value.trim();

  if (control.required && (control.type === "file" ? control.files.length === 0 : !val)) {
    const label = control.type === "file" ? "Please select a photo for this slot." : "Please complete this field before continuing.";
    setFieldError(control, label);
    return false;
  }

  if (control.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    setFieldError(control, "Please enter a valid email address.");
    return false;
  }

  if (control.name === "date_of_birth" && val) {
    const age = calculateAge(val);
    if (age === null || age < WELL_MET_CONFIG.MIN_AGE) {
      setFieldError(control, `Well Met is open to members aged ${WELL_MET_CONFIG.MIN_AGE} and older.`);
      return false;
    }
  }

  return true;
}

/* ---------------- Multi-Step Application Wizard ---------------- */
function initApplyWizard() {
  const form = document.querySelector("form[data-apply-wizard]");
  if (!form) return;

  const steps = Array.from(form.querySelectorAll(".wizard-step"));
  const stepTabs = Array.from(document.querySelectorAll(".step-tab"));
  const progressFill = document.getElementById("progress-fill");
  const progressRole = document.getElementById("progress-bar-role");
  const stepLabel = document.getElementById("step-label");
  const autosaveStatus = document.getElementById("autosave-status");
  const mobileCounter = document.getElementById("mobile-q-counter");
  const wizardCard = document.getElementById("wizard-card");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnSubmit = document.getElementById("btn-submit");
  const btnClear = document.getElementById("btn-clear-draft");
  const statusEl = document.getElementById("form-status");
  const confirmView = document.getElementById("confirmation-view");
  const confirmMessage = document.getElementById("confirm-message");
  const progressCard = document.getElementById("wizard-progress");

  const roman = ["I", "II", "III", "IV", "V", "VI"];
  let currentStep = 0;
  let currentQuestion = 0;

  const isMobilePaged = () => window.matchMedia("(max-width: 640px)").matches;

  const visibleQuestionsIn = (stepEl) =>
    Array.from(stepEl.querySelectorAll(".q-item")).filter((q) => !q.hidden);

  // Sync self-describe wrap visibility
  const genderSelect = form.querySelector("#gender-identity");
  const orientSelect = form.querySelector("#orientation");
  const customWrap = document.getElementById("self-describe-wrap");
  const syncCustomWrap = () => {
    if (!customWrap) return;
    const show = genderSelect?.value === "Self-describe" || orientSelect?.value === "Self-describe";
    customWrap.hidden = !show;
  };
  genderSelect?.addEventListener("change", syncCustomWrap);
  orientSelect?.addEventListener("change", syncCustomWrap);

  // Preselect path from ?path=
  const pathParam = new URLSearchParams(window.location.search).get("path");
  if (pathParam) {
    const map = {
      private: "men_inquiry",
      men: "men_inquiry",
      member: "women_membership",
      women: "women_membership",
      inclusive: "inclusive_membership",
    };
    const targetVal = map[pathParam.toLowerCase()];
    const radio = targetVal && form.querySelector(`input[name="intake_path"][value="${targetVal}"]`);
    if (radio) radio.checked = true;
  }

  // Restore saved draft
  const restoreDraft = () => {
    try {
      const raw = localStorage.getItem(WELL_MET_CONFIG.DRAFT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      Object.entries(saved.fields || {}).forEach(([name, value]) => {
        const els = form.querySelectorAll(`[name="${CSS.escape(name)}"]`);
        els.forEach((el) => {
          if (el.type === "file") return;
          if (el.type === "radio") el.checked = el.value === value;
          else if (el.type === "checkbox") el.checked = Boolean(value);
          else el.value = value;
        });
      });
      if (typeof saved.step === "number" && saved.step >= 0 && saved.step < steps.length) {
        currentStep = saved.step;
      }
      syncCustomWrap();
    } catch {
      // Ignore corrupt drafts.
    }
  };

  const saveDraft = () => {
    const fields = {};
    form.querySelectorAll("input, select, textarea").forEach((el) => {
      if (!el.name || el.type === "file") return;
      if (el.type === "radio") {
        if (el.checked) fields[el.name] = el.value;
      } else if (el.type === "checkbox") {
        fields[el.name] = el.checked;
      } else {
        fields[el.name] = el.value;
      }
    });
    try {
      localStorage.setItem(WELL_MET_CONFIG.DRAFT_KEY, JSON.stringify({ step: currentStep, fields }));
      if (autosaveStatus) autosaveStatus.textContent = "Draft autosaved";
    } catch {
      // Ignore storage limits.
    }
  };

  // Photo slot previews
  form.querySelectorAll("[data-photo-slot]").forEach((slot) => {
    const input = slot.querySelector('input[type="file"]');
    const img = slot.querySelector(".photo-preview");
    const small = slot.querySelector("small");
    if (!input || !img) return;

    input.addEventListener("change", () => {
      setFieldError(input, "");
      const file = input.files?.[0];
      if (!file) {
        slot.classList.remove("has-file");
        img.removeAttribute("src");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        img.src = String(reader.result);
        slot.classList.add("has-file");
        if (small) small.textContent = file.name;
      };
      reader.readAsDataURL(file);
    });
  });

  const render = () => {
    const mobile = isMobilePaged();
    wizardCard.classList.toggle("is-mobile-paged", mobile);

    steps.forEach((stepEl, idx) => {
      stepEl.classList.toggle("is-active", idx === currentStep);
      const questions = visibleQuestionsIn(stepEl);
      if (idx === currentStep) {
        if (currentQuestion >= questions.length) currentQuestion = Math.max(0, questions.length - 1);
        questions.forEach((q, qIdx) => {
          q.classList.toggle("is-q-active", !mobile || qIdx === currentQuestion);
        });
        if (mobileCounter) {
          mobileCounter.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
        }
      }
    });

    const pct = Math.round(((currentStep + 1) / steps.length) * 100);
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressRole) progressRole.setAttribute("aria-valuenow", String(currentStep + 1));
    if (stepLabel) {
      stepLabel.textContent = `Step ${roman[currentStep]} of ${roman[steps.length - 1]} · ${steps[currentStep].dataset.title}`;
    }

    stepTabs.forEach((tab, idx) => {
      tab.classList.toggle("is-active", idx === currentStep);
      tab.classList.toggle("is-done", idx < currentStep);
    });

    const onFirstMobileQ = !mobile || currentQuestion === 0;
    const questionsHere = visibleQuestionsIn(steps[currentStep]);
    const onLastMobileQ = !mobile || currentQuestion >= questionsHere.length - 1;
    const onLastStep = currentStep === steps.length - 1;

    btnPrev.hidden = currentStep === 0 && onFirstMobileQ;
    btnNext.hidden = onLastStep && onLastMobileQ;
    btnSubmit.hidden = !(onLastStep && onLastMobileQ);
  };

  const validateScope = (scopeEl) => {
    statusEl.hidden = true;
    const controls = Array.from(scopeEl.querySelectorAll("input, select, textarea"));
    let firstBad = null;
    for (const control of controls) {
      if (!validateControl(control) && !firstBad) {
        firstBad = control;
      }
    }

    // Check raw camera requirement when in photo step (step 4)
    if (steps[currentStep].dataset.step === "4" && (!isMobilePaged() || scopeEl.contains(document.getElementById("raw-1")))) {
      const r1 = document.getElementById("raw-1");
      const r2 = document.getElementById("raw-2");
      const later = document.getElementById("raw-camera-later");
      if (r1 && r2 && later && !later.checked && (r1.files.length === 0 || r2.files.length === 0)) {
        const msg = "Upload both raw camera frames or check the option to complete them via our camera link after review.";
        setFieldError(r1, msg);
        if (!firstBad) firstBad = r1;
      }
    }

    if (firstBad) {
      statusEl.textContent = "Please review the highlighted fields before continuing.";
      statusEl.hidden = false;
      firstBad.focus({ preventScroll: false });
      return false;
    }
    return true;
  };

  btnNext.addEventListener("click", () => {
    const activeStepEl = steps[currentStep];
    const questions = visibleQuestionsIn(activeStepEl);

    if (isMobilePaged() && currentQuestion < questions.length - 1) {
      if (!validateScope(questions[currentQuestion])) return;
      currentQuestion += 1;
      saveDraft();
      render();
      wizardCard.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      return;
    }

    if (!validateScope(activeStepEl)) return;
    if (currentStep < steps.length - 1) {
      currentStep += 1;
      currentQuestion = 0;
      saveDraft();
      render();
      progressCard.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  });

  btnPrev.addEventListener("click", () => {
    statusEl.hidden = true;
    if (isMobilePaged() && currentQuestion > 0) {
      currentQuestion -= 1;
      render();
      return;
    }
    if (currentStep > 0) {
      currentStep -= 1;
      const questions = visibleQuestionsIn(steps[currentStep]);
      currentQuestion = isMobilePaged() ? Math.max(0, questions.length - 1) : 0;
      saveDraft();
      render();
    }
  });

  stepTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = Number(tab.dataset.stepTarget);
      if (Number.isNaN(target) || target > currentStep) return;
      currentStep = target;
      currentQuestion = 0;
      render();
    });
  });

  btnClear?.addEventListener("click", () => {
    try {
      localStorage.removeItem(WELL_MET_CONFIG.DRAFT_KEY);
    } catch {
      // Ignore.
    }
    form.reset();
    form.querySelectorAll("[data-photo-slot]").forEach((slot) => {
      slot.classList.remove("has-file");
      slot.querySelector(".photo-preview")?.removeAttribute("src");
    });
    form.querySelectorAll(".field-error").forEach((el) => el.remove());
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    currentStep = 0;
    currentQuestion = 0;
    syncCustomWrap();
    if (autosaveStatus) autosaveStatus.textContent = "Draft cleared";
    render();
  });

  form.addEventListener("input", saveDraft);
  form.addEventListener("change", (e) => {
    if (e.target instanceof HTMLElement && "value" in e.target) validateControl(e.target);
    saveDraft();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateScope(steps[currentStep])) return;

    btnSubmit.disabled = true;
    statusEl.hidden = true;

    const showConfirmation = (isPreview) => {
      try {
        localStorage.removeItem(WELL_MET_CONFIG.DRAFT_KEY);
      } catch {
        // Ignore.
      }
      form.hidden = true;
      progressCard.hidden = true;
      if (isPreview && confirmMessage) {
        confirmMessage.textContent =
          "Preview complete: your application passed all checks. Once the live Supabase endpoint is connected in site.js, submissions will transmit securely here—and every application is reviewed personally by Jessica.";
      }
      confirmView.hidden = false;
      confirmView.focus();
    };

    if (!WELL_MET_CONFIG.FORM_ENDPOINT) {
      showConfirmation(true);
      btnSubmit.disabled = false;
      return;
    }

    try {
      const payload = new FormData(form);
      const response = await fetch(WELL_MET_CONFIG.FORM_ENDPOINT, {
        method: "POST",
        body: payload,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      showConfirmation(false);
    } catch {
      statusEl.textContent = "We could not send your application right now. Your draft is safely saved—please try again shortly.";
      statusEl.hidden = false;
    } finally {
      btnSubmit.disabled = false;
    }
  });

  window.addEventListener("resize", render, { passive: true });
  restoreDraft();
  render();
}

/* ---------------- Boot ---------------- */
initMobileNav();
initScrollProgress();
initObservers();
initChoreography();
initCookieNotice();
initApplyWizard();
