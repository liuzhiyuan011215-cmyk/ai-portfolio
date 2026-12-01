(() => {
  const state = {
    data: null,
    category: "all",
    view: "gallery",
    demoOnly: false,
    query: ""
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function demoListOf(p) {
    if (Array.isArray(p.demos)) return p.demos;
    return p.demoUrl ? [{ label: p.demoLabel || "라이브 데모", url: p.demoUrl }] : [];
  }

  function repoListOf(p) {
    if (Array.isArray(p.repos)) return p.repos;
    return p.repoUrl ? [{ label: "GitHub", url: p.repoUrl }] : [];
  }

  function renderHero(data) {
    const { owner, projects } = data;
    document.getElementById("owner-course").textContent = owner.course;
    document.getElementById("headline-1").textContent = owner.headlineLine1;
    document.getElementById("headline-2").textContent = owner.headlineLine2;
    document.getElementById("owner-intro").textContent = owner.intro;

    document.getElementById("nav-github").href = owner.githubProfile;
    document.getElementById("github-link").href = owner.githubProfile;
    const em = document.getElementById("email-link");
    em.href = `mailto:${owner.email}`;
    em.textContent = owner.email;

    const liveCount = projects.reduce((acc, p) => acc + demoListOf(p).length, 0);
    const metrics = [
      { num: String(projects.length).padStart(2, "0"), label: "정리한 프로젝트" },
      { num: String(liveCount).padStart(2, "0"), label: "즉시 체험 데모" },
      { num: "04", label: "스토리 단계" },
      { num: "JSON", label: "무수정 확장" }
    ];

    const wrap = document.getElementById("stats");
    wrap.innerHTML = "";
    metrics.forEach((m) => {
      const item = el("div", "metric");
      item.appendChild(el("span", "metric-num", m.num));
      item.appendChild(el("span", "metric-label", m.label));
      wrap.appendChild(item);
    });
  }

  function renderFilters(data) {
    const wrap = document.getElementById("category-filters");
    wrap.innerHTML = "";
    data.categories.forEach((cat) => {
      const count =
        cat.id === "all"
          ? data.projects.length
          : data.projects.filter((p) => p.category === cat.id).length;
      const btn = el(
        "button",
        `filter-btn${state.category === cat.id ? " active" : ""}`,
        `${cat.label} ${count}`
      );
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(state.category === cat.id));
      btn.addEventListener("click", () => {
        state.category = cat.id;
        renderFilters(data);
        renderProjects(data);
      });
      wrap.appendChild(btn);
    });
  }

  function matches(p) {
    if (state.category !== "all" && p.category !== state.category) return false;
    if (state.demoOnly && demoListOf(p).length === 0) return false;
    if (!state.query) return true;
    const text = [
      p.title,
      p.subtitle,
      p.summary,
      p.highlight,
      p.role,
      p.period,
      ...p.tags,
      p.story.why,
      p.story.problem,
      p.story.iteration,
      p.story.result
    ]
      .join(" ")
      .toLowerCase();
    return text.includes(state.query);
  }

  function buildStage(p) {
    const stage = el("div", "stage");
    stage.setAttribute("role", "button");
    stage.setAttribute("tabindex", "0");
    stage.setAttribute("aria-label", `${p.title} 스토리 자세히 보기`);

    const frame = el("div", "stage-frame");
    const img = el("img", "stage-img");
    img.src = p.image;
    img.alt = `${p.title} 실제 화면`;
    img.loading = p.featured ? "eager" : "lazy";
    frame.appendChild(img);
    stage.appendChild(frame);

    const open = () => openStoryModal(p);
    stage.addEventListener("click", open);
    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
    return stage;
  }

  function buildInlineStory(p) {
    const grid = el("div", "inline-story");
    const steps = [
      { label: "01 · WHY", text: p.story.why, key: false },
      { label: "02 · PROBLEM", text: p.story.problem, key: false },
      { label: "03 · AI 협업 · 시행착오 · 수정", text: p.story.iteration, key: true },
      { label: "04 · RESULT & 검증", text: p.story.result, key: true }
    ];
    steps.forEach((s) => {
      const box = el("div", `story-item${s.key ? " key" : ""}`);
      box.appendChild(el("div", "story-item-label", s.label));
      box.appendChild(el("p", "story-item-text", s.text));
      grid.appendChild(box);
    });
    return grid;
  }

  function renderProjects(data) {
    const root = document.getElementById("projects-root");
    root.innerHTML = "";
    const visible = data.projects.filter(matches);

    if (visible.length === 0) {
      root.appendChild(el("div", "empty-state", "검색 조건에 맞는 프로젝트가 없습니다."));
      return;
    }

    const grid = el("div", "gallery-grid");
    const showSpotlight = state.category === "all" && !state.query && !state.demoOnly;

    visible.forEach((p, idx) => {
      const isSpotlight = showSpotlight && idx === 0 && p.featured;
      const card = el("article", `card${isSpotlight ? " card-featured" : ""}`);
      card.appendChild(buildStage(p));

      const content = el("div", "card-content");
      const demos = demoListOf(p);
      const repos = repoListOf(p);
      const kickerRow = el("div", "card-kicker-row");
      kickerRow.appendChild(el("span", "card-kicker", p.period));
      kickerRow.appendChild(
        el("span", `status-pill${demos.length > 0 ? " live" : ""}`, demos.length > 0 ? "LIVE DEMO" : "DESKTOP APP")
      );
      content.appendChild(kickerRow);
      content.appendChild(el("h3", "card-title", p.title));
      content.appendChild(el("p", "card-summary", p.summary));
      content.appendChild(el("p", "card-highlight", p.highlight));

      const footer = el("div", "card-footer");
      const links = el("div", "card-links");

      if (demos.length > 0) {
        demos.forEach((d) => {
          const a = el("a", "btn btn-primary btn-sm", `${d.label} ↗`);
          a.href = d.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          links.appendChild(a);
        });
      } else if (p.demoNote) {
        links.appendChild(el("span", "desktop-note", p.demoNote));
      }

      repos.forEach((r) => {
        const a = el("a", "btn btn-ghost btn-sm", `${r.label} ↗`);
        a.href = r.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        links.appendChild(a);
      });

      footer.appendChild(links);

      const storyBtn = el("button", "btn btn-story", "스토리 읽기 →");
      storyBtn.type = "button";
      storyBtn.addEventListener("click", () => openStoryModal(p));
      footer.appendChild(storyBtn);

      content.appendChild(footer);
      card.appendChild(content);

      if (state.view === "story") {
        card.appendChild(buildInlineStory(p));
      }

      grid.appendChild(card);
    });

    root.appendChild(grid);
  }

  function openStoryModal(p) {
    const modal = document.getElementById("story-modal");
    document.getElementById("modal-period").textContent = p.period;
    const body = document.getElementById("modal-body");
    body.innerHTML = "";

    const h2 = el("h2", "modal-title", p.title);
    h2.id = "modal-title";
    body.appendChild(h2);
    body.appendChild(el("p", "modal-sub", p.subtitle));

    const stage = el("div", "modal-stage");
    const img = el("img");
    img.src = p.image;
    img.alt = `${p.title} 실제 화면`;
    stage.appendChild(img);
    body.appendChild(stage);

    const actions = el("div", "modal-actions");
    demoListOf(p).forEach((d) => {
      const a = el("a", "btn btn-primary btn-sm", `${d.label} 열기 ↗`);
      a.href = d.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      actions.appendChild(a);
    });
    repoListOf(p).forEach((r) => {
      const a = el("a", "btn btn-ghost btn-sm", `${r.label} 코드 ↗`);
      a.href = r.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      actions.appendChild(a);
    });
    if (actions.childNodes.length > 0) body.appendChild(actions);

    const roleP = el("p", "modal-role");
    roleP.appendChild(el("strong", "", "본인 역할 · "));
    roleP.appendChild(document.createTextNode(p.role));
    body.appendChild(roleP);

    const tags = el("div", "modal-tags");
    p.tags.forEach((t) => tags.appendChild(el("span", "modal-tag", t)));
    body.appendChild(tags);

    const timeline = el("div", "story-timeline");
    const steps = [
      { num: "STEP 01", name: "왜 만들었는가 (Why)", text: p.story.why, key: false },
      { num: "STEP 02", name: "어떤 문제가 있었는가", text: p.story.problem, key: false },
      { num: "STEP 03", name: "AI 협업 · 시행착오 · 수정", text: p.story.iteration, key: true },
      { num: "STEP 04", name: "결과 및 검증 (Output)", text: p.story.result, key: true }
    ];

    steps.forEach((s) => {
      const row = el("div", `timeline-step${s.key ? " key" : ""}`);
      const head = el("div", "timeline-step-head");
      head.appendChild(el("span", "", s.num));
      head.appendChild(document.createTextNode(s.name));
      row.appendChild(head);
      row.appendChild(el("p", "", s.text));
      timeline.appendChild(row);
    });

    body.appendChild(timeline);

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("modal-close").focus();
  }

  function closeStoryModal() {
    const modal = document.getElementById("story-modal");
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  async function init() {
    const root = document.getElementById("projects-root");
    try {
      const res = await fetch("projects.json?v=7");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
      renderHero(state.data);
      renderFilters(state.data);
      renderProjects(state.data);
    } catch (err) {
      root.appendChild(el("div", "empty-state", `데이터 로드 실패: ${err.message}`));
      return;
    }

    document.querySelectorAll(".view-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view;
        document.querySelectorAll(".view-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderProjects(state.data);
      });
    });

    const demoBtn = document.getElementById("demo-only-btn");
    demoBtn.classList.add("off");
    demoBtn.addEventListener("click", () => {
      state.demoOnly = !state.demoOnly;
      demoBtn.classList.toggle("off", !state.demoOnly);
      renderProjects(state.data);
    });

    const searchInput = document.getElementById("search-input");
    searchInput.addEventListener("input", (e) => {
      state.query = e.target.value.trim().toLowerCase();
      renderProjects(state.data);
    });

    document.getElementById("search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.query = searchInput.value.trim().toLowerCase();
      renderProjects(state.data);
      document.getElementById("projects").scrollIntoView({ behavior: "smooth" });
    });

    document.querySelectorAll("[data-open-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = state.data.projects.find((p) => p.id === btn.dataset.openId);
        if (target) openStoryModal(target);
      });
    });

    document.getElementById("modal-close").addEventListener("click", closeStoryModal);
    document.getElementById("story-modal").addEventListener("click", (e) => {
      if (e.target.id === "story-modal") closeStoryModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("story-modal").hidden) {
        closeStoryModal();
      }
    });
  }

  init();
})();
