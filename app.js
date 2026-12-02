(() => {
  "use strict";

  const WORKS = window.PORTFOLIO_WORKS || [];
  const worksGrid = document.getElementById("worksGrid");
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

  // Active page observer for nav & vertical rail
  const pageObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const idx = entry.target.getAttribute("data-page-index");
        if (!idx) return;

        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.dataset.page === idx);
        });

        if (railCurrent && railFill) {
          railCurrent.textContent = `0${idx}`;
          railFill.style.height = `${Number(idx) * 25}%`;
        }
      });
    },
    { threshold: 0.45 }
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

  // Keyboard shortcuts: 1-4 jump between the 4 pages
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (["1", "2", "3", "4"].includes(e.key)) {
      const targetPage = document.getElementById(`page-${e.key}`);
      if (targetPage) {
        targetPage.scrollIntoView({ behavior: "smooth" });
      }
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

  // Copy Behance URL helper on Page 4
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
})();
