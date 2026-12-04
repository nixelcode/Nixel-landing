// اینجا عنصرهای اصلی صفحه هست

const demosSection = document.getElementById("demosSection");
const demosHeader = document.getElementById("demosHeader");
const demosList = document.getElementById("demosList");
const cover = document.getElementById("cover");
const goButton = document.getElementById("goButton");
const backButton = document.getElementById("backButton");

// اینجا اسکرول نرم لیست دمو ها هست

function enableSmoothWheel(el) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let target = 0;
  let current = 0;
  let raf = null;

  const maxScroll = () => el.scrollHeight - el.clientHeight;
  const setTop = (v) => el.scrollTo({ top: v, behavior: "instant" });

  function tick() {
    current += (target - current) * 0.08;
    if (Math.abs(target - current) < 0.5) {
      current = target;
      setTop(current);
      raf = null;
      return;
    }
    setTop(current);
    raf = requestAnimationFrame(tick);
  }

  el.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.deltaY === 0) return;

      const ta = e.target.closest && e.target.closest("textarea");
      if (ta && ta.scrollHeight > ta.clientHeight) {
        const atTop = ta.scrollTop <= 0 && e.deltaY < 0;
        const atBottom =
          ta.scrollTop + ta.clientHeight >= ta.scrollHeight - 1 && e.deltaY > 0;
        if (!atTop && !atBottom) return;
      }

      e.preventDefault();
      if (!raf) {
        current = el.scrollTop;
        target = current;
      }
      const unit =
        e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? el.clientHeight : 1;
      target = Math.min(Math.max(target + e.deltaY * unit, 0), maxScroll());
      if (!raf) raf = requestAnimationFrame(tick);
    },
    { passive: false },
  );
}

enableSmoothWheel(demosList);

// اینجا زوم آروم عکس کارت ها هست

const touchOnly = window.matchMedia("(hover: none)");

document.querySelectorAll(".demo--card").forEach((card) => {
  const image = card.querySelector(".demo--image");

  card.addEventListener("click", (e) => {
    if (!touchOnly.matches) return;
    if (e.target.closest(".demo--view")) return;
    card.classList.remove("is-zoom");
    void card.offsetWidth;
    card.classList.add("is-zoom");
  });

  image.addEventListener("animationend", () =>
    card.classList.remove("is-zoom"),
  );
});

// اینجا فرم تماس هست

const form = document.getElementById("contactForm");
const sendBtn = form.querySelector(".send--button");
const PHONE_RE = /^\+?\d{10,14}$/;

const backUrl = new URL(window.location.href);
backUrl.search = "?sent=1";
backUrl.hash = "";
document.getElementById("formNext").value = backUrl.href;

let sending = false;

function setFieldError(input, message) {
  const err = input.parentElement.querySelector(".field--error");
  err.textContent = message || "";
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function normalizePhone(value) {
  return value
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[\s\-()]/g, "");
}

function validate() {
  const name = form.elements.name;
  const phone = form.elements.phone;
  const message = form.elements.message;
  let firstBad = null;

  const check = (input, msg) => {
    setFieldError(input, msg);
    if (msg && !firstBad) firstBad = input;
  };

  check(name, name.value.trim().length < 2 ? "لطفاً نام خودت رو بنویس." : "");
  check(
    phone,
    !PHONE_RE.test(normalizePhone(phone.value))
      ? "یه شماره تماس معتبر وارد کن."
      : "",
  );
  check(
    message,
    message.value.trim().length < 5 ? "پیامت رو کامل‌تر بنویس." : "",
  );

  if (firstBad) firstBad.focus();
  return !firstBad;
}

form.querySelectorAll("input, textarea").forEach((input) => {
  input.addEventListener("input", () => {
    if (input.hasAttribute("aria-invalid")) setFieldError(input, "");
  });
});

window.addEventListener("pageshow", (e) => {
  sendBtn.classList.remove("is-loading");
  if (e.persisted && sending)
    showToast("ارسال نشد. لطفاً دوباره تلاش کن.", "error");
  sending = false;
});

form.addEventListener("submit", (e) => {
  if (sending || !validate()) {
    e.preventDefault();
    return;
  }
  if (!navigator.onLine) {
    e.preventDefault();
    showToast("ارسال نشد. اتصال اینترنت رو چک کن.", "error");
    return;
  }
  sending = true;
  sendBtn.classList.add("is-loading");
});

// اینجا دکمه خرید هست

document.getElementById("buyButton").addEventListener("click", (e) => {
  const href = e.currentTarget.getAttribute("href");
  if (!href || href === "#") e.preventDefault();
});

// اینجا رفت و برگشت کاور و دمو ها هست

let openTimeline = null;

function addDemosEntrance(tl) {
  const cards = gsap.utils.toArray(".demo--card");
  tl.from(
    demosHeader,
    { autoAlpha: 0, y: 14, duration: 1, ease: "power2.out" },
    0.5,
  )
    .from(
      demosList,
      { autoAlpha: 0, y: 14, duration: 1, ease: "power2.out" },
      0.5,
    )
    .from(
      cards,
      { autoAlpha: 0, y: 26, duration: 1, stagger: 0.14, ease: "power2.out" },
      0.8,
    );
}

if (window.gsap) {
  const tl = gsap.timeline({ paused: true });
  tl.set(demosSection, { visibility: "visible" }, 0)
    .to(cover, { xPercent: 140, duration: 1.3, ease: "power3.inOut" }, 0)
    .to(backButton, { autoAlpha: 1, duration: 0.7 }, 0.7);
  addDemosEntrance(tl);
  openTimeline = tl;
}

goButton.addEventListener("click", () => {
  if (!openTimeline) return;
  cover.classList.add("is-paused");
  openTimeline.timeScale(1).play();
  cover.inert = true;
});

backButton.addEventListener("click", () => {
  if (!openTimeline) return;
  cover.inert = false;
  cover.classList.remove("is-paused");
  openTimeline.timeScale(2).reverse();
});

if (window.location.hash === "#demos" && openTimeline) {
  history.replaceState(null, "", window.location.pathname);
  cover.classList.add("is-paused");
  cover.inert = true;
  openTimeline.progress(1);
}

// اینجا پیام نتیجه فرم هست

const toast = document.getElementById("toast");
const toastIcon = document.getElementById("toastIcon");
const toastText = document.getElementById("toastText");

let toastTimer = null;

function showToast(text, type) {
  toastText.textContent = text;
  toastIcon.className =
    "fa-solid " + (type === "success" ? "fa-circle-check" : "fa-circle-xmark");
  toast.className = `toast is-${type} is-show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-show"), 4500);
}

if (new URLSearchParams(window.location.search).get("sent") === "1") {
  history.replaceState(null, "", window.location.pathname);
  showToast("پیامت ارسال شد. ممنون!", "success");
}
