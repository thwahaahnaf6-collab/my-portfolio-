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

  // Three-dot menu, selection mode (On/Off), & modal elements
  const worksMenuBtn = document.getElementById("worksMenuBtn");
  const worksMenu = document.getElementById("worksMenu");
  const openUploadWorkBtn = document.getElementById("openUploadWorkBtn");
  const toggleDeleteWorksBtn = document.getElementById("toggleDeleteWorksBtn");
  const syncBehanceNowBtn = document.getElementById("syncBehanceNowBtn");
  const syncGithubWorksBtn = document.getElementById("syncGithubWorksBtn");
  const worksSelectionBar = document.getElementById("worksSelectionBar");
  const worksSelectionCount = document.getElementById("worksSelectionCount");
  const worksSelectAllBtn = document.getElementById("worksSelectAllBtn");
  const worksDeleteSelectedBtn = document.getElementById("worksDeleteSelectedBtn");
  const worksSelectionOffBtn = document.getElementById("worksSelectionOffBtn");

  const reelsMenuBtn = document.getElementById("reelsMenuBtn");
  const reelsMenu = document.getElementById("reelsMenu");
  const openUploadVideoBtn = document.getElementById("openUploadVideoBtn");
  const toggleDeleteReelsBtn = document.getElementById("toggleDeleteReelsBtn");
  const syncGithubReelsBtn = document.getElementById("syncGithubReelsBtn");
  const reelsSelectionBar = document.getElementById("reelsSelectionBar");
  const reelsSelectionCount = document.getElementById("reelsSelectionCount");
  const reelsSelectAllBtn = document.getElementById("reelsSelectAllBtn");
  const reelsDeleteSelectedBtn = document.getElementById("reelsDeleteSelectedBtn");
  const reelsSelectionOffBtn = document.getElementById("reelsSelectionOffBtn");

  const confirmModal = document.getElementById("confirmModal");
  const confirmTitle = document.getElementById("confirmTitle");
  const confirmMessage = document.getElementById("confirmMessage");
  const confirmCloseBtn = document.getElementById("confirmCloseBtn");
  const confirmCancelBtn = document.getElementById("confirmCancelBtn");
  const confirmOkBtn = document.getElementById("confirmOkBtn");

  let isWorksDeleteMode = false;
  let isReelsDeleteMode = false;
  const selectedWorkIds = new Set();
  const selectedReelIds = new Set();
  let pendingConfirmAction = null;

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

  function getFilteredWorks() {
    const works = getWorks();
    return currentFilter === "all"
      ? works
      : works.filter((item) => item.category === currentFilter);
  }

  function updateWorksSelectionUI() {
    const filtered = getFilteredWorks();
    const visibleIds = new Set(filtered.map((item) => item.id));
    Array.from(selectedWorkIds).forEach((id) => {
      if (!visibleIds.has(id)) selectedWorkIds.delete(id);
    });

    const count = selectedWorkIds.size;
    if (worksSelectionBar) worksSelectionBar.hidden = !isWorksDeleteMode;
    if (worksSelectionCount) worksSelectionCount.textContent = `${count} selected`;
    if (worksDeleteSelectedBtn) {
      worksDeleteSelectedBtn.disabled = count === 0;
      worksDeleteSelectedBtn.textContent = count > 0 ? `Delete Selected (${count})` : "Delete Selected";
    }
    if (worksSelectAllBtn) {
      const allSelected = filtered.length > 0 && count === filtered.length;
      worksSelectAllBtn.textContent = allSelected ? "Unselect All" : "Select All";
      worksSelectAllBtn.disabled = filtered.length === 0;
    }
    if (toggleDeleteWorksBtn) {
      toggleDeleteWorksBtn.textContent = isWorksDeleteMode ? "Selection Off" : "Delete Work";
    }
  }

  function toggleWorkSelection(workId) {
    if (selectedWorkIds.has(workId)) {
      selectedWorkIds.delete(workId);
    } else {
      selectedWorkIds.add(workId);
    }
    renderWorks(currentFilter);
  }

  // Render work cards that navigate directly to the dedicated Work Open Page (work.html?id=...)
  function renderWorks(filter = currentFilter) {
    if (!worksGrid) return;
    currentFilter = filter;
    const works = getWorks();
    updateWorkCounts(works);

    const filtered = getFilteredWorks();
    updateWorksSelectionUI();

    worksGrid.innerHTML = "";
    worksGrid.classList.toggle("is-delete-mode", isWorksDeleteMode);

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "works-empty-note";
      empty.textContent = "No projects in this category yet. Use the ⋮ menu to upload a work.";
      worksGrid.appendChild(empty);
      return;
    }

    filtered.forEach((work) => {
      const card = document.createElement("article");
      const isSelected = isWorksDeleteMode && selectedWorkIds.has(work.id);
      card.className = isSelected ? "work-card is-selected" : "work-card";

      if (isWorksDeleteMode) {
        const selectPill = document.createElement("button");
        selectPill.type = "button";
        selectPill.className = isSelected ? "card-select-pill is-on" : "card-select-pill";
        selectPill.textContent = isSelected ? "ON ✓" : "OFF";
        selectPill.setAttribute("aria-pressed", String(isSelected));
        selectPill.setAttribute("aria-label", `Toggle selection for ${work.title}`);
        selectPill.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWorkSelection(work.id);
        });
        card.appendChild(selectPill);

        card.addEventListener("click", (e) => {
          if (e.target.closest(".work-ext-link")) return;
          e.preventDefault();
          toggleWorkSelection(work.id);
        });
      }

      const openLink = document.createElement("a");
      openLink.className = "work-card-link";
      openLink.href = `work.html?id=${encodeURIComponent(work.id)}`;
      openLink.setAttribute("aria-label", `Open work: ${work.title}`);
      if (isWorksDeleteMode) {
        openLink.addEventListener("click", (e) => {
          e.preventDefault();
        });
      }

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

  function getSelectableReels() {
    return getReels().filter((item) => item.type !== "etc");
  }

  function updateReelsSelectionUI() {
    const selectable = getSelectableReels();
    const validIds = new Set(selectable.map((item) => item.id));
    Array.from(selectedReelIds).forEach((id) => {
      if (!validIds.has(id)) selectedReelIds.delete(id);
    });

    const count = selectedReelIds.size;
    if (reelsSelectionBar) reelsSelectionBar.hidden = !isReelsDeleteMode;
    if (reelsSelectionCount) reelsSelectionCount.textContent = `${count} selected`;
    if (reelsDeleteSelectedBtn) {
      reelsDeleteSelectedBtn.disabled = count === 0;
      reelsDeleteSelectedBtn.textContent = count > 0 ? `Delete Selected (${count})` : "Delete Selected";
    }
    if (reelsSelectAllBtn) {
      const allSelected = selectable.length > 0 && count === selectable.length;
      reelsSelectAllBtn.textContent = allSelected ? "Unselect All" : "Select All";
      reelsSelectAllBtn.disabled = selectable.length === 0;
    }
    if (toggleDeleteReelsBtn) {
      toggleDeleteReelsBtn.textContent = isReelsDeleteMode ? "Selection Off" : "Delete Video";
    }
  }

  function toggleReelSelection(reelId) {
    if (selectedReelIds.has(reelId)) {
      selectedReelIds.delete(reelId);
    } else {
      selectedReelIds.add(reelId);
    }
    renderReels();
    syncReelDeck(false);
  }

  function renderReels() {
    if (!reelsTrack) return;
    const reels = getReels();
    updateReelsSelectionUI();
    reelsTrack.innerHTML = "";
    reelsTrack.classList.toggle("is-delete-mode", isReelsDeleteMode);
    if (reelsDots) reelsDots.innerHTML = "";

    reels.forEach((reel, index) => {
      const card = document.createElement("article");
      card.className = "reel-card";
      card.dataset.index = String(index);

      card.addEventListener("click", () => {
        if (suppressNextReelClick) return;
        if (index !== activeReelIndex) {
          setActiveReel(index, !isReelsDeleteMode);
          return;
        }
        if (isReelsDeleteMode && reel.type !== "etc") {
          toggleReelSelection(reel.id);
        }
      });

      const isSelected = isReelsDeleteMode && selectedReelIds.has(reel.id);
      const frame = document.createElement("div");
      frame.className = isSelected ? "reel-frame is-selected" : "reel-frame";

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
      } else if (reel.type === "behance-video") {
        const behanceCard = document.createElement("div");
        behanceCard.className = "reel-behance-card";

        const cover = document.createElement("img");
        cover.className = "reel-behance-img";
        cover.src = reel.image || reel.fallback || "";
        cover.alt = reel.title || `Reel ${reel.num}`;
        cover.setAttribute("referrerpolicy", "no-referrer");
        cover.addEventListener("error", () => {
          if (reel.fallback && cover.src !== reel.fallback) {
            cover.src = reel.fallback;
          }
        });

        const overlay = document.createElement("div");
        overlay.className = "reel-behance-overlay";

        const titleEl = document.createElement("p");
        titleEl.className = "reel-behance-title";
        titleEl.textContent = reel.title || `Behance Reel ${reel.num}`;

        const watchLink = document.createElement("a");
        watchLink.className = "reel-etc-link";
        watchLink.href = reel.url || "https://www.behance.net/thwahaahnaf";
        watchLink.target = "_blank";
        watchLink.rel = "noopener noreferrer";
        watchLink.innerHTML = "Watch on Behance &nearr;";
        watchLink.addEventListener("click", (e) => e.stopPropagation());

        overlay.append(titleEl, watchLink);
        behanceCard.append(cover, overlay);
        frame.appendChild(behanceCard);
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
          if (isReelsDeleteMode) {
            toggleReelSelection(reel.id);
            return;
          }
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

      if (isReelsDeleteMode && reel.type !== "etc") {
        const selectPill = document.createElement("button");
        selectPill.type = "button";
        selectPill.className = isSelected ? "reel-select-pill is-on" : "reel-select-pill";
        selectPill.textContent = isSelected ? "ON ✓" : "OFF";
        selectPill.setAttribute("aria-pressed", String(isSelected));
        selectPill.setAttribute("aria-label", `Toggle selection for reel ${reel.num}`);
        selectPill.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleReelSelection(reel.id);
        });
        frame.appendChild(selectPill);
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
        if (now - lastWheelStepTime < 260) return;
        lastWheelStepTime = now;

        setActiveReel(activeReelIndex + (movingForward ? 1 : -1), true);
      },
      { passive: false }
    );

    let swipeStartX = null;
    let swipeStartY = null;
    reelsStage.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button.reel-sound-btn, button.reel-select-pill")) return;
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

  const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB limit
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
      uploadDropLabel.textContent = "Choose image file (PNG, JPG, WebP · up to 100 MB)";
      uploadFileInput.accept = "image/png,image/jpeg,image/webp,image/gif";
      uploadWorkFields.hidden = false;
      uploadWorkTitle.required = true;
    } else {
      uploadModalKicker.textContent = "UPLOAD / REEL VIDEO";
      uploadModalTitle.textContent = "Upload New Video";
      uploadDropLabel.textContent = "Choose video file (MP4, WebM, MOV · up to 100 MB)";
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

  function setWorksDeleteMode(enabled) {
    isWorksDeleteMode = Boolean(enabled);
    if (!isWorksDeleteMode) {
      selectedWorkIds.clear();
    }
    renderWorks(currentFilter);
  }

  function setReelsDeleteMode(enabled) {
    isReelsDeleteMode = Boolean(enabled);
    if (!isReelsDeleteMode) {
      selectedReelIds.clear();
    }
    renderReels();
    syncReelDeck(false);
  }

  function openConfirmDialog(title, message, onConfirm) {
    if (!confirmModal) return;
    pendingConfirmAction = onConfirm;
    if (confirmTitle) confirmTitle.textContent = title;
    if (confirmMessage) confirmMessage.textContent = message;
    if (confirmOkBtn) confirmOkBtn.disabled = false;
    confirmModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeConfirmDialog() {
    if (!confirmModal) return;
    confirmModal.hidden = true;
    document.body.style.overflow = "";
    pendingConfirmAction = null;
  }

  async function deleteSelectedWorks() {
    const targets = getWorks().filter((item) => selectedWorkIds.has(item.id));
    if (!targets.length) return;

    let deletedOnServer = false;
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch("/api/delete-work", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ids: targets.map((w) => w.id),
            items: targets.map((w) => ({ id: w.id, url: w.url || "" }))
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.works)) {
            if (window.PortfolioUploadStore) window.PortfolioUploadStore.clearWorksCache();
            if (Array.isArray(data.hidden)) {
              window.PORTFOLIO_HIDDEN_GALLERIES = data.hidden;
            }
            window.PORTFOLIO_WORKS = data.works;
            deletedOnServer = true;
          }
        }
      } catch {
        // Static host fallback below
      }
    }

    if (!deletedOnServer && window.PortfolioUploadStore) {
      await window.PortfolioUploadStore.deleteLocalWorks(targets);
    }

    selectedWorkIds.clear();
    setWorksDeleteMode(false);
  }

  async function deleteSelectedReels() {
    const targets = getSelectableReels().filter((item) => selectedReelIds.has(item.id));
    if (!targets.length) return;
    const targetIds = targets.map((r) => r.id);

    let deletedOnServer = false;
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch("/api/delete-video", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: targetIds })
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.reels)) {
            if (Array.isArray(data.hiddenReels)) {
              window.PORTFOLIO_HIDDEN_REELS = data.hiddenReels;
            }
            window.PORTFOLIO_REELS = data.reels;
            deletedOnServer = true;
          }
        }
      } catch {
        // Static host fallback below
      }
    }

    if (!deletedOnServer && window.PortfolioUploadStore) {
      await window.PortfolioUploadStore.deleteLocalReels(targetIds);
    }

    const remaining = getReels();
    activeReelIndex = Math.max(0, Math.min(remaining.length - 1, activeReelIndex));
    selectedReelIds.clear();
    setReelsDeleteMode(false);
    syncReelDeck(true);
  }

  if (toggleDeleteWorksBtn) {
    toggleDeleteWorksBtn.addEventListener("click", () => {
      closeAllMenus();
      setWorksDeleteMode(!isWorksDeleteMode);
    });
  }
  if (worksSelectionOffBtn) {
    worksSelectionOffBtn.addEventListener("click", () => setWorksDeleteMode(false));
  }
  if (worksSelectAllBtn) {
    worksSelectAllBtn.addEventListener("click", () => {
      const filtered = getFilteredWorks();
      const allSelected = filtered.length > 0 && selectedWorkIds.size === filtered.length;
      if (allSelected) {
        selectedWorkIds.clear();
      } else {
        filtered.forEach((item) => selectedWorkIds.add(item.id));
      }
      renderWorks(currentFilter);
    });
  }
  if (worksDeleteSelectedBtn) {
    worksDeleteSelectedBtn.addEventListener("click", () => {
      const count = selectedWorkIds.size;
      if (!count) return;
      openConfirmDialog(
        "Delete Selected Works?",
        `Remove ${count} selected work${count > 1 ? "s" : ""} from your portfolio?`,
        deleteSelectedWorks
      );
    });
  }

  if (toggleDeleteReelsBtn) {
    toggleDeleteReelsBtn.addEventListener("click", () => {
      closeAllMenus();
      setReelsDeleteMode(!isReelsDeleteMode);
    });
  }
  if (reelsSelectionOffBtn) {
    reelsSelectionOffBtn.addEventListener("click", () => setReelsDeleteMode(false));
  }
  if (reelsSelectAllBtn) {
    reelsSelectAllBtn.addEventListener("click", () => {
      const selectable = getSelectableReels();
      const allSelected = selectable.length > 0 && selectedReelIds.size === selectable.length;
      if (allSelected) {
        selectedReelIds.clear();
      } else {
        selectable.forEach((item) => selectedReelIds.add(item.id));
      }
      renderReels();
      syncReelDeck(false);
    });
  }
  if (reelsDeleteSelectedBtn) {
    reelsDeleteSelectedBtn.addEventListener("click", () => {
      const count = selectedReelIds.size;
      if (!count) return;
      openConfirmDialog(
        "Delete Selected Videos?",
        `Remove ${count} selected video${count > 1 ? "s" : ""} from Videography & Editing?`,
        deleteSelectedReels
      );
    });
  }

  if (confirmCloseBtn) confirmCloseBtn.addEventListener("click", closeConfirmDialog);
  if (confirmCancelBtn) confirmCancelBtn.addEventListener("click", closeConfirmDialog);
  if (confirmModal) {
    confirmModal.addEventListener("click", (e) => {
      if (e.target === confirmModal) closeConfirmDialog();
    });
  }
  if (confirmOkBtn) {
    confirmOkBtn.addEventListener("click", async () => {
      const action = pendingConfirmAction;
      if (!action) {
        closeConfirmDialog();
        return;
      }
      confirmOkBtn.disabled = true;
      try {
        await action();
      } finally {
        closeConfirmDialog();
      }
    });
  }

  if (syncBehanceNowBtn) {
    syncBehanceNowBtn.addEventListener("click", async () => {
      const originalText = syncBehanceNowBtn.textContent;
      syncBehanceNowBtn.textContent = "Syncing...";
      if (typeof window.syncPortfolioWorksFromBehance === "function") {
        await window.syncPortfolioWorksFromBehance(true);
        renderWorks(currentFilter);
        renderReels();
      }
      syncBehanceNowBtn.textContent = "Synced ✓";
      setTimeout(() => {
        syncBehanceNowBtn.textContent = originalText;
        closeAllMenus();
      }, 900);
    });
  }

  const isLocalServerHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);

  function bindGithubSyncButton(btn) {
    if (!btn) return;
    if (!isLocalServerHost) {
      btn.hidden = true;
      return;
    }
    btn.addEventListener("click", async () => {
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Pushing...";
      try {
        const res = await fetch("/api/github-sync", { method: "POST" });
        const data = await res.json();
        btn.textContent = data.ok ? (data.message || "GitHub Synced ✓") : "Auth Needed";
      } catch {
        btn.textContent = "Server Offline";
      } finally {
        btn.disabled = false;
        setTimeout(() => {
          btn.textContent = originalText;
          closeAllMenus();
        }, 1400);
      }
    });
  }

  bindGithubSyncButton(syncGithubWorksBtn);
  bindGithubSyncButton(syncGithubReelsBtn);

  if (uploadFileInput) {
    uploadFileInput.addEventListener("change", () => {
      clearUploadPreview();
      const file = uploadFileInput.files && uploadFileInput.files[0];
      if (!file) {
        uploadFileName.textContent = "No file selected";
        return;
      }

      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      uploadFileName.textContent = `${file.name} (${sizeMb} MB)`;
      if (file.size > MAX_UPLOAD_BYTES) {
        uploadStatus.textContent = `File size (${sizeMb} MB) exceeds the 100 MB limit.`;
        uploadSubmitBtn.disabled = true;
        return;
      }
      uploadStatus.textContent = "";
      uploadSubmitBtn.disabled = false;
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
      if (file.size > MAX_UPLOAD_BYTES) {
        uploadStatus.textContent = "File exceeds the 100 MB maximum limit.";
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
        let githubSynced = false;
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
                githubSynced = Boolean(data.githubSynced);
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
          ? (githubSynced ? "Work saved & pushed to GitHub ✓" : "Work saved locally.")
          : "Work saved locally in browser.";
        setTimeout(closeUploadModal, 650);
      } else {
        let savedToServer = false;
        let githubSynced = false;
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
                githubSynced = Boolean(data.githubSynced);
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
          ? (githubSynced ? "Video saved & pushed to GitHub ✓" : "Video saved to assets/videos.")
          : "Video saved locally in browser.";
        setTimeout(closeUploadModal, 650);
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

        if (railCurrent) {
          railCurrent.textContent = `0${idx}`;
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

  // Smooth Momentum Vertical Scroll + Fluid Rail & Anchor Transitions
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;
  let scrollCurrentY = window.scrollY;
  let scrollTargetY = window.scrollY;
  let scrollRafId = null;

  function updateContinuousRail() {
    if (!railFill) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const fillPct = 20 + ratio * 80;
    railFill.style.height = `${fillPct.toFixed(1)}%`;
  }

  function stepSmoothScroll() {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    scrollTargetY = Math.max(0, Math.min(maxScroll, scrollTargetY));
    const diff = scrollTargetY - scrollCurrentY;

    if (Math.abs(diff) < 0.45) {
      scrollCurrentY = scrollTargetY;
      window.scrollTo({ top: scrollCurrentY, behavior: "instant" });
      scrollRafId = null;
      document.documentElement.classList.remove("is-smooth-lerp");
      updateContinuousRail();
      return;
    }

    scrollCurrentY += diff * 0.115;
    window.scrollTo({ top: scrollCurrentY, behavior: "instant" });
    updateContinuousRail();
    scrollRafId = requestAnimationFrame(stepSmoothScroll);
  }

  function smoothScrollToY(destY) {
    if (prefersReducedMotion || !isFinePointer) {
      window.scrollTo({ top: destY, behavior: prefersReducedMotion ? "auto" : "smooth" });
      return;
    }
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    scrollCurrentY = window.scrollY;
    scrollTargetY = Math.max(0, Math.min(maxScroll, destY));
    document.documentElement.classList.add("is-smooth-lerp");
    if (!scrollRafId) {
      scrollRafId = requestAnimationFrame(stepSmoothScroll);
    }
  }

  function smoothScrollToPage(pageEl) {
    if (!pageEl) return;
    const top = pageEl.getBoundingClientRect().top + window.scrollY;
    smoothScrollToY(top);
  }

  if (!prefersReducedMotion && isFinePointer) {
    window.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || e.defaultPrevented) return;
        if ((uploadModal && !uploadModal.hidden) || (confirmModal && !confirmModal.hidden)) return;
        if (e.target.closest("textarea, select, .kebab-menu")) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

        let deltaPx = e.deltaY;
        if (e.deltaMode === 1) deltaPx *= 36;
        else if (e.deltaMode === 2) deltaPx *= window.innerHeight * 0.85;

        if (!deltaPx) return;
        e.preventDefault();

        if (!scrollRafId) {
          scrollCurrentY = window.scrollY;
          scrollTargetY = window.scrollY;
        }
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        scrollTargetY = Math.max(0, Math.min(maxScroll, scrollTargetY + deltaPx));
        document.documentElement.classList.add("is-smooth-lerp");
        if (!scrollRafId) {
          scrollRafId = requestAnimationFrame(stepSmoothScroll);
        }
      },
      { passive: false }
    );
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollRafId) {
        scrollCurrentY = window.scrollY;
        scrollTargetY = window.scrollY;
      }
      updateContinuousRail();
    },
    { passive: true }
  );

  // Smooth anchor scrolling for top nav & Page 1 scroll cue
  document.querySelectorAll('a[href^="#page-"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href").slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      e.preventDefault();
      smoothScrollToPage(targetEl);
    });
  });

  // Keyboard shortcuts: Esc closes menus/modal; 1-5 jump between pages; Left/Right navigate reels
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllMenus();
      if (confirmModal && !confirmModal.hidden) {
        closeConfirmDialog();
        return;
      }
      if (uploadModal && !uploadModal.hidden) {
        closeUploadModal();
      }
      return;
    }
    if ((uploadModal && !uploadModal.hidden) || (confirmModal && !confirmModal.hidden)) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

    if (["1", "2", "3", "4", "5"].includes(e.key)) {
      const targetPage = document.getElementById(`page-${e.key}`);
      if (targetPage) {
        smoothScrollToPage(targetPage);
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
  if (coverSection && coverFrame && isFinePointer) {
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

  // GPU-composited monochrome cursor ring (no layout thrash on scroll)
  if (cursorRing && isFinePointer) {
    let cursorX = -100;
    let cursorY = -100;
    let cursorRaf = null;

    document.addEventListener("mousemove", (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
      cursorRing.classList.add("is-visible");
      if (!cursorRaf) {
        cursorRaf = requestAnimationFrame(() => {
          cursorRing.style.setProperty("--cx", `${cursorX}px`);
          cursorRing.style.setProperty("--cy", `${cursorY}px`);
          cursorRaf = null;
        });
      }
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
  updateContinuousRail();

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
      renderReels();
    }
  })();
})();
