(() => {
  "use strict";

  const WORKS = window.PORTFOLIO_WORKS || [];
  const REELS = window.PORTFOLIO_REELS || [];
  const worksGrid = document.getElementById("worksGrid");
  const reelsStage = document.getElementById("reelsStage");
  const reelsTrack = document.getElementById("reelsTrack");
  const reelsDots = document.getElementById("reelsDots");
  const reelsCounter = document.getElementById("reelsCounter");
  const reelsPrevBtn = document.getElementById("reelsPrevBtn");
  const reelsNextBtn = document.getElementById("reelsNextBtn");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const navLinks = document.querySelectorAll(".nav-link");
  const pages = document.querySelectorAll(".page");
  const revealItems = document.querySelectorAll(".reveal-item");
  const railCurrent = document.getElementById("railCurrent");
  const railFill = document.getElementById("railFill");
  const coverFrame = document.getElementById("coverFrame");
  const cursorRing = document.getElementById("cursorRing");

  const yearNow = document.getElementById("yearNow");
  if (yearNow) {
    yearNow.textContent = String(new Date().getFullYear());
  }

  // Render work cards that navigate directly to the dedicated Work Open Page (work.html?id=...)
  function renderWorks(filter = "all") {
    if (!worksGrid) return;
    const filtered = filter === "all"
      ? WORKS
      : WORKS.filter((item) => item.category === filter);

    worksGrid.innerHTML = "";
    filtered.forEach((work) => {
      const card = document.createElement("article");
      card.className = "work-card";

      const openLink = document.createElement("a");
      openLink.className = "work-card-link";
      openLink.href = `work.html?id=${encodeURIComponent(work.id)}`;
      openLink.setAttribute("aria-label", `Open work: ${work.title}`);

      const thumbWrap = document.createElement("div");
      thumbWrap.className = "work-thumb-wrap";

      const img = document.createElement("img");
      img.className = "work-thumb";
      img.src = work.image;
      img.alt = work.title;
      img.loading = "lazy";
      img.setAttribute("referrerpolicy", "no-referrer");
      img.addEventListener("error", () => {
        if (img.src !== work.fallback) {
          img.src = work.fallback;
        }
      });

      const badge = document.createElement("span");
      badge.className = "work-num-badge";
      badge.textContent = work.num;

      const openPill = document.createElement("span");
      openPill.className = "work-open-pill";
      openPill.textContent = "Open Work ↗";

      thumbWrap.append(img, badge, openPill);

      const metaTop = document.createElement("div");
      metaTop.className = "work-meta-top";

      const cat = document.createElement("span");
      cat.className = "work-cat";
      cat.textContent = work.categoryLabel;

      const name = document.createElement("h3");
      name.className = "work-name";
      name.textContent = work.title;

      metaTop.append(cat, name);
      openLink.append(thumbWrap, metaTop);

      const bottomMeta = document.createElement("div");
      bottomMeta.className = "work-bottom";

      const metrics = document.createElement("span");
      metrics.textContent = `${work.views} views · ${work.appreciations} likes`;

      const extLink = document.createElement("a");
      extLink.className = "work-ext-link";
      extLink.href = work.url;
      extLink.target = "_blank";
      extLink.rel = "noopener noreferrer";
      extLink.textContent = "Behance ↗";

      bottomMeta.append(metrics, extLink);
      card.append(openLink, bottomMeta);
      worksGrid.appendChild(card);
    });
  }

  // Stacked Back-to-Back Reels Deck State & Controls
  // Start centered on index 2 ("ivo-logo") so videos stack on both left and right sides
  const initialCenterIndex = Math.max(
    0,
    REELS.findIndex((item) => item.id === "ivo-logo")
  );
  let activeReelIndex = initialCenterIndex;
  let isPage4Visible = false;
  let lastWheelStepTime = 0;
  let suppressNextReelClick = false;

  function getDeckPos(offset) {
    if (offset >= -3 && offset <= 3) return String(offset);
    return offset > 3 ? "hidden-next" : "hidden-prev";
  }

  function syncReelDeck(autoPlayActive = false) {
    if (!reelsTrack) return;
    const cards = reelsTrack.querySelectorAll(".reel-card");
    const dots = reelsDots ? reelsDots.querySelectorAll(".reel-dot") : [];

    cards.forEach((card, index) => {
      const offset = index - activeReelIndex;
      card.setAttribute("data-pos", getDeckPos(offset));
      card.setAttribute("aria-hidden", offset === 0 ? "false" : "true");

      const vid = card.querySelector("video");
      if (vid) {
        if (offset === 0) {
          if (autoPlayActive || isPage4Visible) {
            vid.play().catch(() => {});
          }
        } else {
          vid.pause();
        }
      }
    });

    dots.forEach((dot, index) => {
      const active = index === activeReelIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });

    const activeItem = REELS[activeReelIndex];
    if (reelsCounter && activeItem) {
      reelsCounter.textContent = activeItem.type === "etc"
        ? "etc ..."
        : `${activeItem.num} / 0${REELS.length}`;
    }

    if (reelsPrevBtn) reelsPrevBtn.disabled = activeReelIndex <= 0;
    if (reelsNextBtn) reelsNextBtn.disabled = activeReelIndex >= REELS.length - 1;
  }

  function setActiveReel(nextIndex, autoPlay = true) {
    const clamped = Math.max(0, Math.min(REELS.length - 1, nextIndex));
    if (clamped === activeReelIndex) return;
    activeReelIndex = clamped;
    syncReelDeck(autoPlay);
  }

  function renderReels() {
    if (!reelsTrack) return;
    reelsTrack.innerHTML = "";
    if (reelsDots) reelsDots.innerHTML = "";

    REELS.forEach((reel, index) => {
      const card = document.createElement("article");
      card.className = "reel-card";
      card.dataset.index = String(index);

      // Clicking a peeking back reel brings it forward to the front
      card.addEventListener("click", () => {
        if (suppressNextReelClick) return;
        if (index !== activeReelIndex) {
          setActiveReel(index, true);
        }
      });

      const frame = document.createElement("div");
      frame.className = "reel-frame";

      if (reel.type === "etc") {
        const etcCard = document.createElement("div");
        etcCard.className = "reel-etc";
        etcCard.innerHTML = `
          <span class="reel-etc-ring" aria-hidden="true"></span>
          <span class="reel-etc-text">etc ...</span>
          <a href="https://instagram.com/__thwahaa_" target="_blank" rel="noopener noreferrer" class="reel-etc-link">
            More on Instagram &nearr;
          </a>
        `;
        frame.appendChild(etcCard);
      } else {
        const video = document.createElement("video");
        video.className = "reel-video";
        video.src = reel.src;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.preload = "metadata";

        const topOverlay = document.createElement("div");
        topOverlay.className = "reel-overlay-top";

        const soundBtn = document.createElement("button");
        soundBtn.type = "button";
        soundBtn.className = "reel-sound-btn";
        soundBtn.textContent = "Muted";
        soundBtn.setAttribute("aria-label", `Toggle audio for reel ${reel.num}`);
        soundBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          video.muted = !video.muted;
          soundBtn.textContent = video.muted ? "Muted" : "Sound On";
        });
        topOverlay.appendChild(soundBtn);

        const playTrigger = document.createElement("button");
        playTrigger.type = "button";
        playTrigger.className = "reel-play-trigger";
        playTrigger.setAttribute("aria-label", `Play or pause reel ${reel.num}`);

        const playBadge = document.createElement("span");
        playBadge.className = "reel-play-badge";
        playBadge.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5L13 8L4 13.5V2.5Z"/></svg>`;
        playTrigger.appendChild(playBadge);

        const syncPlayState = () => {
          const paused = video.paused;
          frame.classList.toggle("is-paused", paused);
          playBadge.innerHTML = paused
            ? `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5L13 8L4 13.5V2.5Z"/></svg>`
            : `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11"/><rect x="9.5" y="2.5" width="3" height="11"/></svg>`;
        };

        playTrigger.addEventListener("click", (e) => {
          if (suppressNextReelClick || index !== activeReelIndex) return;
          e.stopPropagation();
          if (video.paused) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
          syncPlayState();
        });

        video.addEventListener("play", syncPlayState);
        video.addEventListener("pause", syncPlayState);
        frame.classList.add("is-paused");

        frame.append(video, playTrigger, topOverlay);
      }

      card.appendChild(frame);
      reelsTrack.appendChild(card);

      if (reelsDots) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "reel-dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", reel.type === "etc" ? "View etc end card" : `View reel ${reel.num}`);
        dot.addEventListener("click", () => setActiveReel(index, true));
        reelsDots.appendChild(dot);
      }
    });

    syncReelDeck(false);
  }

  // Reels deck interactions: wheel step, arrows, swipe, and left/right keys
  if (reelsPrevBtn) {
    reelsPrevBtn.addEventListener("click", () => setActiveReel(activeReelIndex - 1, true));
  }
  if (reelsNextBtn) {
    reelsNextBtn.addEventListener("click", () => setActiveReel(activeReelIndex + 1, true));
  }

  if (reelsStage) {
    reelsStage.addEventListener(
      "wheel",
      (e) => {
        const dominantDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(dominantDelta) < 10) return;

        const movingForward = dominantDelta > 0;
        const canStepForward = movingForward && activeReelIndex < REELS.length - 1;
        const canStepBackward = !movingForward && activeReelIndex > 0;

        if (!canStepForward && !canStepBackward) {
          // At first or last card ("etc ..."), let vertical scroll continue cleanly to adjacent page
          return;
        }

        e.preventDefault();
        const now = Date.now();
        if (now - lastWheelStepTime < 380) return;
        lastWheelStepTime = now;

        setActiveReel(activeReelIndex + (movingForward ? 1 : -1), true);
      },
      { passive: false }
    );

    // Horizontal swipe on touch/mouse inside the reels deck
    let swipeStartX = null;
    reelsStage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button.reel-sound-btn")) return;
      suppressNextReelClick = false;
      swipeStartX = e.clientX;
    });

    window.addEventListener("pointerup", (e) => {
      if (swipeStartX === null) return;
      const dx = e.clientX - swipeStartX;
      swipeStartX = null;
      if (Math.abs(dx) < 36) return;
      suppressNextReelClick = true;
      setActiveReel(activeReelIndex + (dx < 0 ? 1 : -1), true);
      setTimeout(() => {
        suppressNextReelClick = false;
      }, 80);
    });
  }

  // Category filter buttons
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      renderWorks(btn.dataset.filter || "all");
    });
  });

  // Active page observer for nav, vertical rail, and reels playback
  const pageObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const idx = entry.target.getAttribute("data-page-index");
        if (idx === "4" && reelsTrack) {
          isPage4Visible = entry.isIntersecting;
          syncReelDeck(entry.isIntersecting);
        }

        if (!entry.isIntersecting || !idx) return;

        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.dataset.page === idx);
        });

        if (railCurrent && railFill) {
          railCurrent.textContent = `0${idx}`;
          railFill.style.height = `${Number(idx) * 20}%`;
        }
      });
    },
    { threshold: 0.42 }
  );

  pages.forEach((section) => pageObserver.observe(section));

  // Minimal reveal animation observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((el) => revealObserver.observe(el));

  // Keyboard shortcuts: 1-5 jump between pages; Left/Right navigate reels on Page 4
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (["1", "2", "3", "4", "5"].includes(e.key)) {
      const targetPage = document.getElementById(`page-${e.key}`);
      if (targetPage) {
        targetPage.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    if (isPage4Visible && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      setActiveReel(activeReelIndex + (e.key === "ArrowRight" ? 1 : -1), true);
    }
  });

  // Subtle Page 1 portrait parallax on desktop pointer
  const coverSection = document.getElementById("page-1");
  if (coverSection && coverFrame && window.matchMedia("(pointer: fine)").matches) {
    coverSection.addEventListener("mousemove", (e) => {
      const rect = coverSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      coverFrame.style.transform = `translate3d(${nx * 14}px, ${ny * 14}px, 0)`;
    });

    coverSection.addEventListener("mouseleave", () => {
      coverFrame.style.transform = "translate3d(0, 0, 0)";
    });
  }

  // Custom monochrome cursor ring
  if (cursorRing && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("mousemove", (e) => {
      cursorRing.classList.add("is-visible");
      cursorRing.style.left = `${e.clientX}px`;
      cursorRing.style.top = `${e.clientY}px`;
    });

    document.addEventListener("mouseleave", () => {
      cursorRing.classList.remove("is-visible");
    });

    document.addEventListener("mouseover", (e) => {
      const interactive = e.target.closest("a, button");
      cursorRing.classList.toggle("is-hovering", Boolean(interactive));
    });
  }

  // Copy Behance URL helper on Page 5
  const copyBtn = document.getElementById("copyBehanceBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const value = copyBtn.dataset.copy || "https://www.behance.net/thwahaahnaf";
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = "Copied Behance URL ✓";
      } catch {
        copyBtn.textContent = "behance.net/thwahaahnaf";
      }
      setTimeout(() => {
        copyBtn.textContent = "Copy Behance URL";
      }, 2200);
    });
  }

  renderWorks("all");
  renderReels();
})();
