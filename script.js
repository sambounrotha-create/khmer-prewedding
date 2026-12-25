/* ==========================================================
   Khmer Traditional Pre-Wedding Website — Interactivity
   Edit WEDDING_CONFIG below to customize names, dates, venue
   ========================================================== */

const WEDDING_CONFIG = {
  coupleTitle: "សំបួន រដ្ឋា & ខាវ សុីណា",
  weddingDateISO: "2027-02-21T07:00:00+07:00",
  venueName: "គេហដ្ឋានខាងកូនស្រី (ភូមិទ្រាស)",
  venueAddress: "ភូមិទ្រាស ឃុំគោកកឋិន ស្រុកថ្មពួក ខេត្តបន្ទាយមានជ័យ",
  venueMapUrl: "https://maps.app.goo.gl/6HWMseJkEMNW3Mqw7",
  youtubeVideoId: "aFAhupat2AA",
  songTitle: "ម្ចាស់បេះដូង",
  songArtist: "នី រតនា",
  calendarSummary: "ពិធីមង្គលអាពាហ៍ពិពាហ៍ — សំបួន រដ្ឋា & ខាវ សុីណា",
  calendarStartUTC: "20270221T100000Z", // 17:00 ICT (UTC+7)
  calendarEndUTC: "20270221T140000Z",   // 21:00 ICT (UTC+7)
  storageKey: "khmer_prewedding_wishes_v1",
};

// Default sample wishes shown before guests submit new ones
const DEFAULT_WISHES = [
  {
    name: "លោក សំអាត & ភរិយា",
    attendance: "attending",
    count: 2,
    wish: "សូមជូនពរក្មួយទាំងពីរ ស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង សុខភាពល្អ និងមានសុភមង្គលជារៀងរហូត!",
    time: "មុននេះបន្តិច",
  },
  {
    name: "កញ្ញា ស្រីនាថ",
    attendance: "attending",
    count: 1,
    wish: "រីករាយជូនដំណឹងល្អណាស់! សមគ្នាទាំងសម្លៀកបំពាក់ប្រពៃណី និងស្នាមញញឹម ជូនពរមានសេចក្តីសុខគ្រប់ពេល។",
    time: "២ ម៉ោងមុន",
  },
  {
    name: "លោក រិទ្ធី (សៀមរាប)",
    attendance: "declined",
    count: 0,
    wish: "សូមអភ័យទោសមិនអាចចូលរួមផ្ទាល់បាន តែសូមផ្ញើពរជ័យពីចម្ងាយ សូមឱ្យជីវិតគូរីកចម្រើន និងសម្បូរសប្បាយ។",
    time: "១ ថ្ងៃមុន",
  },
];

// Convert Latin digits to Khmer numerals for countdown display
const KH_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];
function toKhmerNum(value) {
  return String(value).replace(/\d/g, (d) => KH_DIGITS[Number(d)]);
}

function pad2(num) {
  return String(num).padStart(2, "0");
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ==========================================================
// YouTube Wedding Song Player (aFAhupat2AA — ម្ចាស់បេះដូង)
// Uses YouTube IFrame API + visible compact mini-player for
// reliable playback on desktop, iOS, Android, and WebViews.
// ==========================================================
class YouTubeWeddingPlayer {
  constructor(videoId, { widget, musicBtn, playBtn, collapseBtn, fallbackNote, onToast }) {
    this.videoId = videoId;
    this.widget = widget;
    this.musicBtn = musicBtn;
    this.playBtn = playBtn;
    this.collapseBtn = collapseBtn;
    this.fallbackNote = fallbackNote;
    this.onToast = onToast;

    this.player = null;
    this.isReady = false;
    this.isPlaying = false;
    this.wantPlay = false;
    this.apiLoaded = false;

    this.playBtn?.addEventListener("click", () => this.toggle());
    this.collapseBtn?.addEventListener("click", () => {
      this.widget?.classList.toggle("collapsed");
    });
  }

  syncUI(playing) {
    this.isPlaying = playing;
    this.musicBtn?.classList.toggle("playing", playing);
    this.widget?.classList.toggle("playing", playing);
  }

  showFallback(show) {
    if (this.fallbackNote) this.fallbackNote.hidden = !show;
  }

  ensureAPI() {
    if (this.apiLoaded) return;
    this.apiLoaded = true;

    const createPlayer = () => {
      if (this.player || !document.getElementById("yt-player")) return;
      this.player = new window.YT.Player("yt-player", {
        videoId: this.videoId,
        playerVars: {
          autoplay: this.wantPlay ? 1 : 0,
          controls: 1,
          loop: 1,
          playlist: this.videoId,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            this.isReady = true;
            if (this.wantPlay) {
              try {
                this.player.unMute();
                this.player.setVolume(85);
                this.player.playVideo();
              } catch {
                this.showFallback(true);
              }
            }
          },
          onStateChange: (event) => {
            const state = event.data;
            if (state === window.YT.PlayerState.PLAYING) {
              this.syncUI(true);
              this.showFallback(false);
            } else if (
              state === window.YT.PlayerState.PAUSED ||
              state === window.YT.PlayerState.ENDED
            ) {
              this.syncUI(false);
            }
          },
          onError: () => {
            this.syncUI(false);
            this.showFallback(true);
            this.onToast?.("សូមចុចបើកស្តាប់បទនេះលើ YouTube");
          },
        },
      });
    };

    if (window.YT && typeof window.YT.Player === "function") {
      createPlayer();
      return;
    }

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === "function") prevCallback();
      createPlayer();
    };

    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    tag.onerror = () => {
      this.showFallback(true);
      this.mountPlainIframe();
    };
    document.head.appendChild(tag);

    // Fallback if IFrame API is slow or blocked (e.g. sandbox/offline)
    window.setTimeout(() => {
      if (!this.player && this.wantPlay) {
        this.mountPlainIframe();
      }
    }, 3500);
  }

  mountPlainIframe() {
    const host = document.getElementById("yt-player");
    if (!host || host.tagName === "IFRAME") return;
    const iframe = document.createElement("iframe");
    iframe.id = "yt-player";
    iframe.src = `https://www.youtube.com/embed/${this.videoId}?autoplay=1&loop=1&playlist=${this.videoId}&playsinline=1&rel=0&modestbranding=1`;
    iframe.title = `${WEDDING_CONFIG.songTitle} — ${WEDDING_CONFIG.songArtist}`;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    host.replaceWith(iframe);
    this.showFallback(true);
  }

  play() {
    this.wantPlay = true;
    this.widget?.classList.remove("is-hidden");
    this.ensureAPI();

    if (this.isReady && this.player) {
      try {
        this.player.unMute();
        this.player.playVideo();
        this.syncUI(true);
      } catch {
        this.showFallback(true);
      }
    } else {
      this.syncUI(true);
    }
  }

  pause() {
    this.wantPlay = false;
    if (this.isReady && this.player && typeof this.player.pauseVideo === "function") {
      try {
        this.player.pauseVideo();
      } catch {
        // Ignore cross-origin errors
      }
    }
    this.syncUI(false);
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    this.play();
    return true;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const musicBtn = document.getElementById("music-toggle");
  const cover = document.getElementById("invitation-cover");
  const openBtn = document.getElementById("open-invitation-btn");
  const header = document.getElementById("site-header");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  const music = new YouTubeWeddingPlayer(WEDDING_CONFIG.youtubeVideoId, {
    widget: document.getElementById("yt-music-widget"),
    musicBtn,
    playBtn: document.getElementById("yt-play-btn"),
    collapseBtn: document.getElementById("yt-collapse-btn"),
    fallbackNote: document.getElementById("yt-fallback-note"),
    onToast: showToast,
  });

  // Personalize guest name from URL param (?guest=ឈ្មោះភ្ញៀវ)
  const params = new URLSearchParams(window.location.search);
  const guestParam = params.get("guest");
  if (guestParam) {
    const guestDisplay = document.getElementById("guest-name-display");
    if (guestDisplay) guestDisplay.textContent = guestParam.trim();
  }

  // 1. Opening Invitation Cover (starts YouTube song on user tap)
  if (openBtn && cover) {
    openBtn.addEventListener("click", () => {
      cover.classList.add("is-hidden");
      document.body.classList.remove("cover-open");
      music.play();
      showToast(`កំពុងចាក់បទ «${WEDDING_CONFIG.songTitle}»`);
      window.setTimeout(() => {
        cover.style.display = "none";
      }, 750);
    });
  }

  // Music toggle in header
  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      const playing = music.toggle();
      showToast(
        playing
          ? `កំពុងចាក់បទ «${WEDDING_CONFIG.songTitle}»`
          : "បានផ្អាកបទភ្លេង"
      );
    });
  }

  // 2. Sticky Header Scroll State & Active Section Links
  const navLinks = Array.from(
    document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-bottom-nav a[href^="#"]')
  );
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  function updateHeaderAndActiveLink() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 40);
    }
    const scrollPos = window.scrollY + 180;
    let currentId = sections[0]?.id || "hero";
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }
    for (const link of navLinks) {
      const target = link.getAttribute("href")?.slice(1);
      link.classList.toggle("active", target === currentId);
    }
  }
  window.addEventListener("scroll", updateHeaderAndActiveLink, { passive: true });
  updateHeaderAndActiveLink();

  // 3. Mobile Drawer
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const drawerCloseBtn = document.getElementById("drawer-close-btn");
  const drawerBackdrop = document.getElementById("drawer-backdrop");

  function setDrawerOpen(isOpen) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.toggle("open", isOpen);
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  }

  mobileMenuBtn?.addEventListener("click", () => setDrawerOpen(true));
  drawerCloseBtn?.addEventListener("click", () => setDrawerOpen(false));
  drawerBackdrop?.addEventListener("click", () => setDrawerOpen(false));
  mobileDrawer?.querySelectorAll("a, button[data-open-gift]").forEach((el) => {
    el.addEventListener("click", () => setDrawerOpen(false));
  });

  // 4. Live Countdown Timer (Khmer Numerals)
  const targetTime = new Date(WEDDING_CONFIG.weddingDateISO).getTime();
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");

  function updateCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = toKhmerNum(pad2(days));
    if (cdHours) cdHours.textContent = toKhmerNum(pad2(hours));
    if (cdMinutes) cdMinutes.textContent = toKhmerNum(pad2(minutes));
    if (cdSeconds) cdSeconds.textContent = toKhmerNum(pad2(seconds));
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // 5. Save to Calendar (.ics download)
  document.getElementById("save-calendar-btn")?.addEventListener("click", () => {
    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Khmer Pre-Wedding//KM",
      "BEGIN:VEVENT",
      `DTSTART:${WEDDING_CONFIG.calendarStartUTC}`,
      `DTEND:${WEDDING_CONFIG.calendarEndUTC}`,
      `SUMMARY:${WEDDING_CONFIG.calendarSummary}`,
      `LOCATION:${WEDDING_CONFIG.venueName}, ${WEDDING_CONFIG.venueAddress}`,
      `URL:${WEDDING_CONFIG.venueMapUrl}`,
      `DESCRIPTION:សូមគោរពអញ្ជើញចូលរួមពិធីមង្គលអាពាហ៍ពិពាហ៍ — ទីតាំង៖ ${WEDDING_CONFIG.venueMapUrl}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rotha-sina-wedding.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("បានទាញយកកាលបរិច្ឆេទសម្រាប់ប្រតិទិន!");
  });

  // 6. Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // 7. Gallery Filtering & Lightbox Viewer
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      galleryItems.forEach((item) => {
        const cats = (item.dataset.category || "").split(/\s+/);
        const show = filter === "all" || cats.includes(filter);
        item.classList.toggle("is-hidden", !show);
      });
    });
  });

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCaption = document.getElementById("lb-caption");
  let currentLbIndex = 0;

  function visibleGalleryItems() {
    return galleryItems.filter((item) => !item.classList.contains("is-hidden"));
  }

  function showLightboxAt(index) {
    const list = visibleGalleryItems();
    if (!list.length || !lightbox || !lbImg || !lbCaption) return;
    currentLbIndex = (index + list.length) % list.length;
    const item = list[currentLbIndex];
    const img = item.querySelector("img");
    const title = item.querySelector("figcaption strong")?.textContent || "";
    const sub = item.querySelector("figcaption span")?.textContent || "";
    lbImg.src = img?.src || "";
    lbImg.alt = img?.alt || "";
    lbCaption.textContent = sub ? `${title} — ${sub}` : title;
    lightbox.hidden = false;
  }

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const list = visibleGalleryItems();
      const idx = list.indexOf(item);
      showLightboxAt(idx >= 0 ? idx : 0);
    });
  });

  document.getElementById("lb-close")?.addEventListener("click", () => {
    if (lightbox) lightbox.hidden = true;
  });
  document.getElementById("lb-prev")?.addEventListener("click", () => showLightboxAt(currentLbIndex - 1));
  document.getElementById("lb-next")?.addEventListener("click", () => showLightboxAt(currentLbIndex + 1));
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  // 8. Ceremony Schedule Day Tabs
  const dayTabs = Array.from(document.querySelectorAll(".day-tab"));
  dayTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const day = tab.dataset.day;
      dayTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".schedule-panel").forEach((panel) => {
        const isMatch = panel.id === `panel-${day}`;
        panel.hidden = !isMatch;
        panel.classList.toggle("active", isMatch);
      });
    });
  });

  // 9. Gift / KHQR Modal & Copy Buttons
  const giftModal = document.getElementById("gift-modal");
  document.querySelectorAll("[data-open-gift]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (giftModal) giftModal.hidden = false;
    });
  });
  document.getElementById("gift-close")?.addEventListener("click", () => {
    if (giftModal) giftModal.hidden = true;
  });
  document.getElementById("gift-backdrop")?.addEventListener("click", () => {
    if (giftModal) giftModal.hidden = true;
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        showToast("បានចម្លងរួចរាល់!");
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast("បានចម្លងរួចរាល់!");
      }
    });
  });

  // Close overlays with Escape key, navigate lightbox with arrow keys
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox && !lightbox.hidden) lightbox.hidden = true;
      if (giftModal && !giftModal.hidden) giftModal.hidden = true;
      setDrawerOpen(false);
    } else if (lightbox && !lightbox.hidden) {
      if (e.key === "ArrowRight") showLightboxAt(currentLbIndex + 1);
      if (e.key === "ArrowLeft") showLightboxAt(currentLbIndex - 1);
    }
  });

  // 10. RSVP Form & Live Wishes Wall (localStorage persisted)
  const rsvpForm = document.getElementById("rsvp-form");
  const feedbackEl = document.getElementById("form-feedback");
  const wishesList = document.getElementById("wishes-list");
  const wishesCount = document.getElementById("wishes-count");

  function loadWishes() {
    try {
      const raw = localStorage.getItem(WEDDING_CONFIG.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {
      // Fallback to defaults if storage unavailable
    }
    return [...DEFAULT_WISHES];
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(WEDDING_CONFIG.storageKey, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  }

  let wishes = loadWishes();

  function renderWishes() {
    if (!wishesList) return;
    wishesList.innerHTML = wishes
      .map((w) => {
        const isAttending = w.attendance !== "declined";
        const badgeText = isAttending
          ? `ចូលរួម • ${toKhmerNum(w.count || 1)} នាក់`
          : "មិនបានចូលរួម";
        return `
          <article class="wish-card">
            <div class="wish-top">
              <span class="wish-name">${escapeHTML(w.name)}</span>
              <span class="wish-badge${isAttending ? "" : " declined"}">${badgeText}</span>
            </div>
            <p class="wish-text">${escapeHTML(w.wish)}</p>
            <span class="wish-time">${escapeHTML(w.time || "ទើបផ្ញើ")}</span>
          </article>
        `;
      })
      .join("");
    if (wishesCount) {
      wishesCount.textContent = `${toKhmerNum(wishes.length)} សារ`;
    }
  }

  renderWishes();

  rsvpForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(rsvpForm);
    const name = String(formData.get("name") || "").trim();
    const wish = String(formData.get("wish") || "").trim();
    const attendance = String(formData.get("attendance") || "attending");
    const count = Number(formData.get("count") || 1);

    if (!name || !wish) {
      if (feedbackEl) {
        feedbackEl.className = "form-feedback error";
        feedbackEl.textContent = "សូមបំពេញឈ្មោះ និងពាក្យជូនពរជាមុនសិន។";
      }
      return;
    }

    wishes.unshift({
      name,
      attendance,
      count: attendance === "attending" ? count : 0,
      wish,
      time: "ទើបផ្ញើមុននេះ",
    });
    saveWishes(wishes);
    renderWishes();
    rsvpForm.reset();

    if (feedbackEl) {
      feedbackEl.className = "form-feedback success";
      feedbackEl.textContent = "សូមអរគុណ! ការបញ្ជាក់ និងពាក្យជូនពររបស់អ្នកត្រូវបានរក្សាទុក។";
    }
    showToast("សូមអរគុណសម្រាប់ពាក្យជូនពរ!");
  });
});
