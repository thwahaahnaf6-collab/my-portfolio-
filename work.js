(() => {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");

  const indexLabel = document.getElementById("workIndexLabel");
  const dateLabel = document.getElementById("workDateLabel");
  const categoryLabel = document.getElementById("workCategoryLabel");
  const titleEl = document.getElementById("workTitle");
  const descEl = document.getElementById("workDesc");
  const statRow = document.querySelector(".work-open-stat-row");
  const viewsEl = document.getElementById("workViews");
  const likesEl = document.getElementById("workLikes");
  const tagsEl = document.getElementById("workTags");
  const heroImg = document.getElementById("workHeroImg");
  const behanceCta = document.getElementById("workBehanceCta");
  const copyBtn = document.getElementById("copyWorkLinkBtn");
  const prevLink = document.getElementById("prevWorkLink");
  const prevTitle = document.getElementById("prevWorkTitle");
  const nextLink = document.getElementById("nextWorkLink");
  const nextTitle = document.getElementById("nextWorkTitle");
  const cursorRing = document.getElementById("cursorRing");

  function renderWorkPage() {
    const works = window.PORTFOLIO_WORKS || [];
    if (!works.length) return;

    const matchedIndex = works.findIndex((item) => item.id === requestedId);
    const currentIndex = matchedIndex >= 0 ? matchedIndex : 0;
    const work = works[currentIndex];
    const prevWork = works[(currentIndex - 1 + works.length) % works.length];
    const nextWork = works[(currentIndex + 1) % works.length];

    document.title = `${work.title} — Thwaha Ahnaf`;

    const totalPadded = String(works.length).padStart(2, "0");
    indexLabel.textContent = `WORK / ${work.num} OF ${totalPadded}`;
    dateLabel.textContent = String(work.date || "Recent").toUpperCase();
    categoryLabel.textContent = work.categoryLabel;
    titleEl.textContent = work.title;
    descEl.textContent = work.description;

    if (statRow) {
      if (work.views != null) {
        statRow.hidden = false;
        viewsEl.textContent = String(work.views);
        likesEl.textContent = String(work.appreciations ?? 0);
      } else {
        statRow.hidden = true;
      }
    }

    tagsEl.innerHTML = "";
    const tagList = Array.isArray(work.tags) ? work.tags : (work.tags ? [work.tags] : []);
    tagList.forEach((tagText) => {
      const tag = document.createElement("span");
      tag.className = "work-open-tag";
      tag.textContent = tagText;
      tagsEl.appendChild(tag);
    });

    heroImg.src = work.image || work.fallback || "";
    heroImg.alt = work.title;
    heroImg.onerror = () => {
      if (work.fallback && heroImg.src !== work.fallback) {
        heroImg.src = work.fallback;
      }
    };

    behanceCta.href = work.url;

    prevLink.href = `work.html?id=${encodeURIComponent(prevWork.id)}`;
    prevTitle.textContent = prevWork.title;
    nextLink.href = `work.html?id=${encodeURIComponent(nextWork.id)}`;
    nextTitle.textContent = nextWork.title;
  }

  renderWorkPage();

  (async () => {
    if (window.PortfolioUploadStore) {
      await window.PortfolioUploadStore.loadLocalWorks();
      renderWorkPage();
    }
    if (typeof window.syncPortfolioWorksFromBehance === "function") {
      await window.syncPortfolioWorksFromBehance();
      renderWorkPage();
    }
  })();

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        copyBtn.textContent = "Link Copied ✓";
      } catch {
        copyBtn.textContent = "Copied";
      }
      setTimeout(() => {
        copyBtn.textContent = "Copy Link";
      }, 2200);
    });
  }

  // Custom monochrome cursor ring
  if (cursorRing && window.matchMedia("(pointer: fine)").matches) {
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
})();
