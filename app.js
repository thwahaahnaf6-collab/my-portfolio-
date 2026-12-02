(() => {
  "use strict";

  const getWorks = () => window.PORTFOLIO_WORKS || [];
  const getReels = () => window.PORTFOLIO_REELS || [];
  let currentFilter = "all";
  const worksGrid = document.getElementById("worksGrid");
  const aboutProjectCount = document.getElementById("aboutProjectCount");
  const worksTitleSup = document.getElementById("worksTitleSup");
  const filterCountAll = document.getElementById("filterCountAll");
  const filterCountUiux = document.getElementById("filterCountUiux");
  const filterCountGraphic = document.getElementById("filterCountGraphic");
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

  // Three-dot menu & upload modal elements
  const worksMenuBtn = document.getElementById("worksMenuBtn");
  const worksMenu = document.getElementById("worksMenu");
  const openUploadWorkBtn = document.getElementById("openUploadWorkBtn");
  const syncBehanceNowBtn = document.getElementById("syncBehanceNowBtn");
  const reelsMenuBtn = document.getElementById("reelsMenuBtn");
  const reelsMenu = document.getElementById("reelsMenu");
  const openUploadVideoBtn = document.getElementById("openUploadVideoBtn");

  const uploadModal = document.getElementById("uploadModal");
  const uploadModalKicker = document.getElementById("uploadModalKicker");
  const uploadModalTitle = document.getElementById("uploadModalTitle");
  const uploadForm = document.getElementById("uploadForm");
  const uploadFileInput = document.getElementById("uploadFileInput");
  const uploadDropLabel = document.getElementById("uploadDropLabel");
  const uploadFileName = document.getElementById("uploadFileName");
  const uploadPreviewWrap = document.getElementById("uploadPreviewWrap");
  const uploadWorkFields = document.getElementById("uploadWorkFields");
  const uploadWorkTitle = document.getElementById("uploadWorkTitle");
  const uploadWorkCategory = document.getElementById("uploadWorkCategory");
  const uploadWorkUrl = document.getElementById("uploadWorkUrl");
  const uploadWorkDesc = document.getElementById("uploadWorkDesc");
  const uploadStatus = document.getElementById("uploadStatus");
  const uploadSubmitBtn = document.getElementById("uploadSubmitBtn");
  const uploadCloseBtn = document.getElementById("uploadCloseBtn");
  const uploadCancelBtn = document.getElementById("uploadCancelBtn");

  const yearNow = document.getElementById("yearNow");
  if (yearNow) {
    yearNow.textContent = String(new Date().getFullYear());
  }

  function updateWorkCounts(works) {
    const pad = (n) => String(n).padStart(2, "0");
    const total = works.length;
    const uiuxCount = works.filter((item) => item.category === "uiux").length;
    const graphicCount = works.filter((item) => item.category === "graphic").length;

    if (aboutProjectCount) aboutProjectCount.textContent = pad(total);
    if (worksTitleSup) worksTitleSup.textContent = pad(total);
    if (filterCountAll) filterCountAll.textContent = pad(total);
    if (filterCountUiux) filterCountUiux.textContent = pad(uiuxCount);
    if (filterCountGraphic) filterCountGraphic.textContent = pad(graphicCount);
  }

  // Render work cards that navigate directly to the dedicated Work Open Page (work.html?id=...)
  function renderWorks(filter = currentFilter) {
    if (!worksGrid) return;
    currentFilter = filter;
    const works = getWorks();
    updateWorkCounts(works);

    const filtered = filter === "all"
      ? works
      : works.filter((item) => item.category === filter);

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
      img.src = work.image || work.fallback || "";
      img.alt = work.title;
      img.loading = "lazy";
      img.setAttribute("referrerpolicy", "no-referrer");
      img.addEventListener("error", () => {
        if (work.fallback && img.src !== work.fallback) {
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
      metrics.textContent = work.views != null
        ? `${work.views} views · ${work.appreciations} likes`
        : work.date;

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
  const initialReels = getReels();
  let activeReelIndex = Math.max(
    0,
    initialReels.findIndex((item) => item.id === "ivo-logo")
  );
  let isPage4Visible = false;
  let lastWheelStepTime = 0;
  let suppressNextReelClick = false;

  function getDeckPos(offset) {
    if (offset >= -3 && offset <= 3) return String(offset);
    return offset > 3 ? "hidden-next" : "hidden-prev";
  }

  function syncReelDeck(autoPlayActive = false) {
    if (!reelsTrack) return;
    const reels = getReels();
    if (!reels.length) return;
    activeReelIndex = Math.max(0, Math.min(reels.length - 1, activeReelIndex));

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

    const activeItem = reels[activeReelIndex];
    const totalPadded = String(reels.length).padStart(2, "0");
    if (reelsCounter && activeItem) {
      reelsCounter.textContent = activeItem.type === "etc"
        ? "etc ..."
        : `${activeItem.num} / ${totalPadded}`;
    }

    if (reelsPrevBtn) reelsPrevBtn.disabled = activeReelIndex <= 0;
    if (reelsNextBtn) reelsNextBtn.disabled = activeReelIndex >= reels.length - 1;
  }

  function setActiveReel(nextIndex, autoPlay = true) {
    const reels = getReels();
    const clamped = Math.max(0, Math.min(reels.length - 1, nextIndex));
    if (clamped === activeReelIndex) return;
    activeReelIndex = clamped;
    syncReelDeck(autoPlay);
  }

  function renderReels() {
    if (!reelsTrack) return;
    const reels = getReels();
    reelsTrack.innerHTML = "";
    if (reelsDots) reelsDots.innerHTML = "";

    reels.forEach((reel, index) => {
      const card = document.createElement("article");
      card.className = "reel-card";
      card.dataset.index = String(index);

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
        const reels = getReels();
        // Horizontal trackpad/wheel (or Shift+wheel) navigates reels; vertical scroll passes through to scroll the page
        const horizontalDelta = e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)
          ? e.deltaY
          : (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0);

        if (Math.abs(horizontalDelta) < 10) return;

        const movingForward = horizontalDelta > 0;
        const canStepForward = movingForward && activeReelIndex < reels.length - 1;
        const canStepBackward = !movingForward && activeReelIndex > 0;

        if (!canStepForward && !canStepBackward) {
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

    let swipeStartX = null;
    let swipeStartY = null;
    reelsStage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button.reel-sound-btn")) return;
      suppressNextReelClick = false;
      swipeStartX = e.clientX;
      swipeStartY = e.clientY;
    });

    window.addEventListener("pointerup", (e) => {
      if (swipeStartX === null) return;
      const dx = e.clientX - swipeStartX;
      const dy = e.clientY - swipeStartY;
      swipeStartX = null;
      swipeStartY = null;
      if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy)) return;
      suppressNextReelClick = true;
      setActiveReel(activeReelIndex + (dx < 0 ? 1 : -1), true);
      setTimeout(() => {
        suppressNextReelClick = false;
      }, 80);
    });
  }

  // ==========================================================================
  // Three-Dot Menus & Upload Modal (Works + Reels)
  // ==========================================================================
  function closeAllMenus() {
    [
      [worksMenuBtn, worksMenu],
      [reelsMenuBtn, reelsMenu]
    ].forEach(([btn, menu]) => {
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
    });
  }

  function setupKebabMenu(btn, menu) {
    if (!btn || !menu) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      closeAllMenus();
      menu.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  }

  setupKebabMenu(worksMenuBtn, worksMenu);
  setupKebabMenu(reelsMenuBtn, reelsMenu);

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".kebab-wrap")) {
      closeAllMenus();
    }
  });

  let uploadMode = "work";
  let previewObjectUrl = null;

  function clearUploadPreview() {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    if (uploadPreviewWrap) {
      uploadPreviewWrap.innerHTML = "";
      uploadPreviewWrap.hidden = true;
    }
  }

  function openUploadModal(mode) {
    if (!uploadModal || !uploadForm) return;
    closeAllMenus();
    uploadMode = mode;
    uploadForm.reset();
    clearUploadPreview();
    if (uploadStatus) uploadStatus.textContent = "";
    if (uploadFileName) uploadFileName.textContent = "No file selected";
    if (uploadSubmitBtn) uploadSubmitBtn.disabled = false;

    if (mode === "work") {
      uploadModalKicker.textContent = "UPLOAD / WORK";
      uploadModalTitle.textContent = "Upload New Work";
      uploadDropLabel.textContent = "Choose image file (PNG, JPG, WebP)";
      uploadFileInput.accept = "image/png,image/jpeg,image/webp,image/gif";
      uploadWorkFields.hidden = false;
      uploadWorkTitle.required = true;
    } else {
      uploadModalKicker.textContent = "UPLOAD / REEL VIDEO";
      uploadModalTitle.textContent = "Upload New Video";
      uploadDropLabel.textContent = "Choose video file (MP4, WebM, MOV)";
      uploadFileInput.accept = "video/mp4,video/webm,video/quicktime";
      uploadWorkFields.hidden = true;
      uploadWorkTitle.required = false;
    }

    uploadModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeUploadModal() {
    if (!uploadModal) return;
    uploadModal.hidden = true;
    document.body.style.overflow = "";
    clearUploadPreview();
  }

  if (openUploadWorkBtn) {
    openUploadWorkBtn.addEventListener("click", () => openUploadModal("work"));
  }
  if (openUploadVideoBtn) {
    openUploadVideoBtn.addEventListener("click", () => openUploadModal("video"));
  }
  if (uploadCloseBtn) uploadCloseBtn.addEventListener("click", closeUploadModal);
  if (uploadCancelBtn) uploadCancelBtn.addEventListener("click", closeUploadModal);
  if (uploadModal) {
    uploadModal.addEventListener("click", (e) => {
      if (e.target === uploadModal) closeUploadModal();
    });
  }

  if (syncBehanceNowBtn) {
    syncBehanceNowBtn.addEventListener("click", async () => {
      const originalText = syncBehanceNowBtn.textContent;
      syncBehanceNowBtn.textContent = "Syncing...";
      if (typeof window.syncPortfolioWorksFromBehance === "function") {
        await window.syncPortfolioWorksFromBehance(true);
        renderWorks(currentFilter);
      }
      syncBehanceNowBtn.textContent = "Synced ✓";
      setTimeout(() => {
        syncBehanceNowBtn.textContent = originalText;
        closeAllMenus();
      }, 900);
    });
  }

  if (uploadFileInput) {
    uploadFileInput.addEventListener("change", () => {
      clearUploadPreview();
      const file = uploadFileInput.files && uploadFileInput.files[0];
      if (!file) {
        uploadFileName.textContent = "No file selected";
        return;
      }

      uploadFileName.textContent = file.name;
      if (uploadMode === "work" && !uploadWorkTitle.value.trim()) {
        uploadWorkTitle.value = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      }

      previewObjectUrl = URL.createObjectURL(file);
      if (uploadMode === "work") {
        const img = document.createElement("img");
        img.src = previewObjectUrl;
        img.alt = "Work preview";
        uploadPreviewWrap.appendChild(img);
      } else {
        const vid = document.createElement("video");
        vid.src = previewObjectUrl;
        vid.muted = true;
        vid.controls = true;
        vid.playsInline = true;
        uploadPreviewWrap.appendChild(vid);
      }
      uploadPreviewWrap.hidden = false;
    });
  }

  if (uploadForm) {
    uploadForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const file = uploadFileInput.files && uploadFileInput.files[0];
      if (!file) {
        uploadStatus.textContent = "Please select a file first.";
        return;
      }

      uploadSubmitBtn.disabled = true;
      uploadStatus.textContent = uploadMode === "work" ? "Uploading work..." : "Uploading video...";

      if (uploadMode === "work") {
        const title = uploadWorkTitle.value.trim() || file.name.replace(/\.[^.]+$/, "");
        const category = uploadWorkCategory.value === "uiux" ? "uiux" : "graphic";
        const categoryLabel = category === "uiux" ? "UI/UX & Web" : "Branding & Posters";
        const description = uploadWorkDesc.value.trim() || `${title} — Portfolio project.`;
        const url = uploadWorkUrl.value.trim() || "https://www.behance.net/thwahaahnaf";
        const date = new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric"
        });

        let savedToServer = false;
        if (window.location.protocol.startsWith("http")) {
          try {
            const meta = encodeURIComponent(JSON.stringify({
              filename: file.name,
              title,
              category,
              categoryLabel,
              description,
              url,
              date
            }));
            const res = await fetch("/api/upload-work", {
              method: "POST",
              headers: { "X-Upload-Meta": meta },
              body: file
            });
            if (res.ok) {
              const data = await res.json();
              if (Array.isArray(data.works)) {
                window.PortfolioUploadStore.clearWorksCache();
                window.PORTFOLIO_WORKS = data.works;
                savedToServer = true;
              }
            }
          } catch {
            // Static host fallback below
          }
        }

        if (!savedToServer && window.PortfolioUploadStore) {
          await window.PortfolioUploadStore.saveLocalWork({
            id: `upload-work-${Date.now()}`,
            title,
            category,
            categoryLabel,
            date,
            url,
            tags: [categoryLabel],
            description,
            blob: file,
            createdAt: Date.now()
          });
        }

        renderWorks("all");
        filterButtons.forEach((b) => {
          const isAll = b.dataset.filter === "all";
          b.classList.toggle("is-active", isAll);
          b.setAttribute("aria-selected", String(isAll));
        });
        uploadStatus.textContent = savedToServer
          ? "Work saved to project files."
          : "Work saved locally in browser.";
        setTimeout(closeUploadModal, 550);
      } else {
        let savedToServer = false;
        let newIndex = Math.max(0, getReels().length - 1);

        if (window.location.protocol.startsWith("http")) {
          try {
            const meta = encodeURIComponent(JSON.stringify({ filename: file.name }));
            const res = await fetch("/api/upload-video", {
              method: "POST",
              headers: { "X-Upload-Meta": meta },
              body: file
            });
            if (res.ok) {
              const data = await res.json();
              if (Array.isArray(data.reels)) {
                window.PORTFOLIO_REELS = data.reels;
                if (typeof data.activeIndex === "number") {
                  newIndex = data.activeIndex;
                }
                savedToServer = true;
              }
            }
          } catch {
            // Static host fallback below
          }
        }

        if (!savedToServer && window.PortfolioUploadStore) {
          const updated = await window.PortfolioUploadStore.saveLocalReel({
            id: `upload-reel-${Date.now()}`,
            blob: file,
            createdAt: Date.now()
          });
          newIndex = Math.max(0, updated.length - 2);
        }

        activeReelIndex = newIndex;
        renderReels();
        syncReelDeck(true);
        uploadStatus.textContent = savedToServer
          ? "Video saved to assets/videos."
          : "Video saved locally in browser.";
        setTimeout(closeUploadModal, 550);
      }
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

  // Keyboard shortcuts: Esc closes menus/modal; 1-5 jump between pages; Left/Right navigate reels
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllMenus();
      if (uploadModal && !uploadModal.hidden) {
        closeUploadModal();
      }
      return;
    }
    if (uploadModal && !uploadModal.hidden) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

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

  (async () => {
    if (window.PortfolioUploadStore) {
      await window.PortfolioUploadStore.loadLocalWorks();
      renderWorks(currentFilter);

      await window.PortfolioUploadStore.loadLocalReels();
      renderReels();
    }
    if (typeof window.syncPortfolioWorksFromBehance === "function") {
      await window.syncPortfolioWorksFromBehance();
      renderWorks(currentFilter);
    }
  })();
})();
