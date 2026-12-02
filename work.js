(() => {
  "use strict";

  const WORKS = window.PORTFOLIO_WORKS || [];
  if (!WORKS.length) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");
  const currentIndex = Math.max(
    0,
    WORKS.findIndex((item) => item.id === requestedId)
  );
  const work = WORKS[currentIndex];
  const prevWork = WORKS[(currentIndex - 1 + WORKS.length) % WORKS.length];
  const nextWork = WORKS[(currentIndex + 1) % WORKS.length];

  document.title = `${work.title} — Thwaha Ahnaf`;

  const indexLabel = document.getElementById("workIndexLabel");
  const dateLabel = document.getElementById("workDateLabel");
  const categoryLabel = document.getElementById("workCategoryLabel");
  const titleEl = document.getElementById("workTitle");
  const descEl = document.getElementById("workDesc");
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

  indexLabel.textContent = `WORK / ${work.num} OF 0${WORKS.length}`;
  dateLabel.textContent = work.date.toUpperCase();
  categoryLabel.textContent = work.categoryLabel;
  titleEl.textContent = work.title;
  descEl.textContent = work.description;
  viewsEl.textContent = String(work.views);
  likesEl.textContent = String(work.appreciations);

  tagsEl.innerHTML = "";
  work.tags.forEach((tagText) => {
    const tag = document.createElement("span");
    tag.className = "work-open-tag";
    tag.textContent = tagText;
    tagsEl.appendChild(tag);
  });

  heroImg.src = work.image;
  heroImg.alt = work.title;
  heroImg.onerror = () => {
    if (heroImg.src !== work.fallback) {
      heroImg.src = work.fallback;
    }
  };

  behanceCta.href = work.url;

  prevLink.href = `work.html?id=${encodeURIComponent(prevWork.id)}`;
  prevTitle.textContent = prevWork.title;
  nextLink.href = `work.html?id=${encodeURIComponent(nextWork.id)}`;
  nextTitle.textContent = nextWork.title;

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
})();
