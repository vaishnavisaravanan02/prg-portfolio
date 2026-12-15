(() => {
  "use strict";

  // 1. Live 24fps SMPTE-style Timecode in Header
  const timecodeEl = document.getElementById("live-timecode");
  if (timecodeEl) {
    let frames = 0;
    const pad = (n) => String(n).padStart(2, "0");
    setInterval(() => {
      frames += 1;
      const f = frames % 24;
      const totalSec = Math.floor(frames / 24);
      const s = totalSec % 60;
      const m = Math.floor(totalSec / 60) % 60;
      const h = Math.floor(totalSec / 3600) % 24;
      timecodeEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
    }, 1000 / 24);
  }

  // 2. Mobile Drawer Toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileDrawer.hasAttribute("hidden");
      if (isOpen) {
        mobileDrawer.setAttribute("hidden", "");
        menuToggle.setAttribute("aria-expanded", "false");
      } else {
        mobileDrawer.removeAttribute("hidden");
        menuToggle.setAttribute("aria-expanded", "true");
      }
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.setAttribute("hidden", "");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Portfolio Category Filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const workCards = document.querySelectorAll(".work-card");
  const productionGallery = document.getElementById("productionGallery");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      workCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });

      if (productionGallery) {
        const showGallery = filter === "all" || filter === "production";
        productionGallery.hidden = !showGallery;
      }
    });
  });

  // 4. Interactive Colour Correction Lab
  const viewport = document.getElementById("compareViewport");
  const beforeWrap = document.getElementById("beforeWrap");
  const divider = document.getElementById("compareDivider");
  const gradedImg = document.getElementById("gradedImg");
  const flatImg = document.getElementById("flatImg");
  const tintOverlay = document.getElementById("gradeTintOverlay");
  const gradedLabel = document.getElementById("gradedLabel");
  const nleLutName = document.getElementById("nleLutName");

  const contrastRange = document.getElementById("contrastRange");
  const satRange = document.getElementById("satRange");
  const warmthRange = document.getElementById("warmthRange");
  const contrastVal = document.getElementById("contrastVal");
  const satVal = document.getElementById("satVal");
  const warmthVal = document.getElementById("warmthVal");
  const resetGradeBtn = document.getElementById("resetGradeBtn");

  const PRESETS = {
    noir: {
      name: "CHENNAI NOIR",
      lut: "CHENNAI_NOIR.CUBE",
      contrast: 120,
      sat: 112,
      warmth: 10,
      tint: "radial-gradient(circle at 60% 40%, rgba(226, 168, 86, 0.48), rgba(24, 92, 108, 0.62))",
      tintOpacity: 0.55,
    },
    tungsten: {
      name: "TUNGSTEN DRAMA",
      lut: "TUNGSTEN_2383.CUBE",
      contrast: 116,
      sat: 122,
      warmth: 24,
      tint: "linear-gradient(135deg, rgba(226, 168, 86, 0.52), rgba(110, 54, 24, 0.42))",
      tintOpacity: 0.52,
    },
    bleach: {
      name: "BLEACH BYPASS",
      lut: "BLEACH_BYPASS.CUBE",
      contrast: 138,
      sat: 64,
      warmth: -8,
      tint: "linear-gradient(180deg, rgba(160, 175, 185, 0.25), rgba(12, 15, 18, 0.55))",
      tintOpacity: 0.6,
    },
    rec709: {
      name: "CLEAN REC.709",
      lut: "STD_REC709_V2.CUBE",
      contrast: 106,
      sat: 104,
      warmth: 0,
      tint: "none",
      tintOpacity: 0,
    },
  };

  const PLATES = {
    crime: "assets/crime-files-still.jpg",
    nizhal: "assets/nizhal-still.jpg",
  };

  let activePreset = "noir";
  let splitPct = 52;

  function setSplit(pct) {
    splitPct = Math.max(5, Math.min(95, pct));
    if (beforeWrap) beforeWrap.style.clipPath = `inset(0 ${100 - splitPct}% 0 0)`;
    if (divider) {
      divider.style.left = `${splitPct}%`;
      divider.setAttribute("aria-valuenow", String(Math.round(splitPct)));
    }
  }

  function applyGradeFilter() {
    if (!gradedImg) return;
    const c = Number(contrastRange.value);
    const s = Number(satRange.value);
    const w = Number(warmthRange.value);

    contrastVal.textContent = `${c}%`;
    satVal.textContent = `${s}%`;
    warmthVal.textContent = w > 0 ? `+${w}` : `${w}`;

    const sepia = w > 0 ? (w / 100) * 0.48 : 0;
    const hue = w < 0 ? w * 0.45 : -(w * 0.12);
    gradedImg.style.filter = `contrast(${c}%) saturate(${s}%) sepia(${sepia.toFixed(2)}) hue-rotate(${hue.toFixed(1)}deg)`;
  }

  function selectPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    activePreset = key;
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.preset === key);
    });
    contrastRange.value = p.contrast;
    satRange.value = p.sat;
    warmthRange.value = p.warmth;
    if (tintOverlay) {
      tintOverlay.style.background = p.tint;
      tintOverlay.style.opacity = String(p.tintOpacity);
    }
    if (gradedLabel) gradedLabel.textContent = `GRADE // ${p.name}`;
    if (nleLutName) nleLutName.textContent = p.lut;
    applyGradeFilter();
  }

  if (viewport && divider) {
    let dragging = false;
    const updateFromClientX = (clientX) => {
      const rect = viewport.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    };

    divider.addEventListener("pointerdown", (e) => {
      dragging = true;
      divider.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener("pointerdown", (e) => {
      dragging = true;
      updateFromClientX(e.clientX);
    });
    window.addEventListener("pointermove", (e) => {
      if (dragging) updateFromClientX(e.clientX);
    });
    window.addEventListener("pointerup", () => {
      dragging = false;
    });
    divider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setSplit(splitPct - 4);
      if (e.key === "ArrowRight") setSplit(splitPct + 4);
    });
  }

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectPreset(btn.dataset.preset));
  });

  document.querySelectorAll(".plate-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = PLATES[btn.dataset.plate];
      if (!src) return;
      document.querySelectorAll(".plate-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      if (gradedImg) gradedImg.src = src;
      if (flatImg) flatImg.src = src;
    });
  });

  [contrastRange, satRange, warmthRange].forEach((input) => {
    if (input) input.addEventListener("input", applyGradeFilter);
  });

  if (resetGradeBtn) {
    resetGradeBtn.addEventListener("click", () => selectPreset(activePreset));
  }

  selectPreset("noir");
  setSplit(52);

  // 5. Toast Helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.removeAttribute("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.setAttribute("hidden", "");
    }, 2600);
  }

  // 6. Click-to-copy Email & Phone
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`COPIED TO CLIPBOARD: ${val}`);
      } catch {
        showToast(`COPY: ${val}`);
      }
    });
  });

  // 7. Quick Inquiry Mailto Composer
  const inquiryForm = document.getElementById("inquiryForm");
  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const type = document.getElementById("inquiryType").value;
      const message = document.getElementById("senderMessage").value.trim();
      const subject = encodeURIComponent(`[Portfolio Inquiry] ${type} — ${name}`);
      const body = encodeURIComponent(
        `Hi Praveen,\n\nName / Studio: ${name}\nInquiry Type: ${type}\n\n${message}\n`
      );
      window.location.href = `mailto:praveenrg494@gmail.com?subject=${subject}&body=${body}`;
      showToast("OPENING EMAIL CLIENT...");
    });
  }

  // 8. Editable Showcase Slots (persisted in localStorage)
  const slotModal = document.getElementById("slotModal");
  const closeSlotModal = document.getElementById("closeSlotModal");
  const slotLinkForm = document.getElementById("slotLinkForm");
  const slotTitleInput = document.getElementById("slotTitleInput");
  const slotUrlInput = document.getElementById("slotUrlInput");
  const clearSlotBtn = document.getElementById("clearSlotBtn");
  const savedPreview = document.getElementById("savedPreview");
  const savedPreviewLink = document.getElementById("savedPreviewLink");
  let currentSlotKey = null;

  function loadSlotData(key) {
    try {
      const raw = localStorage.getItem(`prg_slot_${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function refreshSlotButtons() {
    document.querySelectorAll(".slot-link-btn").forEach((btn) => {
      const key = btn.dataset.slot;
      const saved = loadSlotData(key);
      btn.textContent = saved ? `Saved: ${saved.title} ↗` : "Attach / Preview Link";
    });
  }

  document.querySelectorAll(".slot-link-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentSlotKey = btn.dataset.slot;
      const saved = loadSlotData(currentSlotKey);
      slotTitleInput.value = saved ? saved.title : "";
      slotUrlInput.value = saved ? saved.url : "";
      if (saved && saved.url) {
        savedPreview.removeAttribute("hidden");
        savedPreviewLink.href = saved.url;
        savedPreviewLink.textContent = `${saved.title} ↗`;
      } else {
        savedPreview.setAttribute("hidden", "");
      }
      slotModal.removeAttribute("hidden");
    });
  });

  if (slotLinkForm) {
    slotLinkForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!currentSlotKey) return;
      const title = slotTitleInput.value.trim();
      const url = slotUrlInput.value.trim();
      localStorage.setItem(`prg_slot_${currentSlotKey}`, JSON.stringify({ title, url }));
      refreshSlotButtons();
      savedPreview.removeAttribute("hidden");
      savedPreviewLink.href = url;
      savedPreviewLink.textContent = `${title} ↗`;
      showToast("SHOWCASE LINK SAVED LOCALLY");
    });
  }

  if (clearSlotBtn) {
    clearSlotBtn.addEventListener("click", () => {
      if (!currentSlotKey) return;
      localStorage.removeItem(`prg_slot_${currentSlotKey}`);
      slotTitleInput.value = "";
      slotUrlInput.value = "";
      savedPreview.setAttribute("hidden", "");
      refreshSlotButtons();
      showToast("SHOWCASE SLOT RESET");
    });
  }

  if (closeSlotModal && slotModal) {
    closeSlotModal.addEventListener("click", () => slotModal.setAttribute("hidden", ""));
    slotModal.addEventListener("click", (e) => {
      if (e.target === slotModal) slotModal.setAttribute("hidden", "");
    });
  }

  refreshSlotButtons();

  // 9. Formatted CV Modal & Print
  const cvModal = document.getElementById("cvModal");
  const openCvBtn = document.getElementById("openCvBtn");
  const closeCvModal = document.getElementById("closeCvModal");
  const printCvBtn = document.getElementById("printCvBtn");

  if (openCvBtn && cvModal) {
    openCvBtn.addEventListener("click", () => cvModal.removeAttribute("hidden"));
  }
  if (closeCvModal && cvModal) {
    closeCvModal.addEventListener("click", () => cvModal.setAttribute("hidden", ""));
    cvModal.addEventListener("click", (e) => {
      if (e.target === cvModal) cvModal.setAttribute("hidden", "");
    });
  }
  if (printCvBtn) {
    printCvBtn.addEventListener("click", () => window.print());
  }

  // 10. Photo / Still Lightbox
  const photoModal = document.getElementById("photoModal");
  const photoModalImg = document.getElementById("photoModalImg");
  const photoModalTitle = document.getElementById("photoModalTitle");
  const photoModalCaption = document.getElementById("photoModalCaption");
  const closePhotoModal = document.getElementById("closePhotoModal");

  document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
    el.addEventListener("click", () => {
      if (!photoModal || !photoModalImg) return;
      photoModalImg.src = el.dataset.lightboxSrc;
      photoModalImg.alt = el.dataset.lightboxTitle || "Production still";
      if (photoModalTitle) photoModalTitle.textContent = el.dataset.lightboxTitle || "PRODUCTION STILL";
      if (photoModalCaption) photoModalCaption.textContent = el.dataset.lightboxCaption || "";
      photoModal.removeAttribute("hidden");
    });
  });

  if (closePhotoModal && photoModal) {
    closePhotoModal.addEventListener("click", () => photoModal.setAttribute("hidden", ""));
    photoModal.addEventListener("click", (e) => {
      if (e.target === photoModal) photoModal.setAttribute("hidden", "");
    });
  }

  // Close open modals on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (slotModal) slotModal.setAttribute("hidden", "");
      if (cvModal) cvModal.setAttribute("hidden", "");
      if (photoModal) photoModal.setAttribute("hidden", "");
    }
  });
})();
