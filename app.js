(() => {
  const state = {
    data: null,
    category: "all",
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
    return p.demoUrl ? [{ label: p.demoLabel || "라이브 데모 열기", url: p.demoUrl }] : [];
  }

  function repoListOf(p) {
    if (Array.isArray(p.repos)) return p.repos;
    return p.repoUrl ? [{ label: "GitHub 코드", url: p.repoUrl }] : [];
  }

  function renderHeader(data) {
    const { owner, projects } = data;
    document.getElementById("owner-course").textContent = owner.course;
    document.getElementById("owner-name").textContent = owner.name;
    document.getElementById("owner-affiliation").textContent = owner.affiliation;
    document.getElementById("owner-tagline").textContent = owner.tagline;
    document.getElementById("owner-intro").textContent = owner.intro;

    const gh = document.getElementById("github-link");
    gh.href = owner.githubProfile;
    const em = document.getElementById("email-link");
    em.href = `mailto:${owner.email}`;
    em.textContent = owner.email;

    const liveDemoCount = projects.reduce((acc, p) => acc + demoListOf(p).length, 0);
    const courseCount = projects.filter((p) => p.category === "course" || p.category === "exam").length;
    const stats = [
      { value: `${projects.length}개`, label: "정리된 프로젝트" },
      { value: `${liveDemoCount}개`, label: "즉시 체험 라이브 데모" },
      { value: `${courseCount}개`, label: "수업 · 실기 결과물" },
      { value: "JSON 기반", label: "코드 수정 없이 추가 가능" }
    ];

    const statsWrap = document.getElementById("stats");
    statsWrap.innerHTML = "";
    stats.forEach((item) => {
      const box = el("div", "stat-box");
      box.appendChild(el("span", "stat-value", item.value));
      box.appendChild(el("span", "stat-label", item.label));
      statsWrap.appendChild(box);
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
        `${cat.label} (${count})`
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

  function matchesFilter(project) {
    if (state.category !== "all" && project.category !== state.category) return false;
    if (state.demoOnly && demoListOf(project).length === 0) return false;
    if (!state.query) return true;
    const haystack = [
      project.title,
      project.summary,
      project.role,
      project.period,
      ...project.tags,
      project.story.why,
      project.story.problem,
      project.story.iteration,
      project.story.result
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(state.query);
  }

  function buildStoryStep(label, text, extraClass) {
    const step = el("div", `story-step${extraClass ? ` ${extraClass}` : ""}`);
    step.appendChild(el("div", "story-label", label));
    step.appendChild(el("p", "story-text", text));
    return step;
  }

  function renderProjects(data) {
    const list = document.getElementById("projects-list");
    list.innerHTML = "";
    const visible = data.projects.filter(matchesFilter);

    if (visible.length === 0) {
      list.appendChild(el("div", "empty-state", "조건에 맞는 프로젝트가 없습니다. 필터나 검색어를 초기화해 보세요."));
      return;
    }

    visible.forEach((p) => {
      const demos = demoListOf(p);
      const repos = repoListOf(p);
      const card = el("article", `project-card${p.featured ? " featured" : ""}`);

      const head = el("div", "card-head");
      const titleGroup = el("div");
      const meta = el("div", "card-meta");
      meta.appendChild(el("span", "period-pill", p.period));
      if (p.featured) meta.appendChild(el("span", "featured-pill", "대표 프로젝트"));
      if (demos.length > 0) meta.appendChild(el("span", "live-pill", "LIVE DEMO"));
      titleGroup.appendChild(meta);
      titleGroup.appendChild(el("h2", "project-title", p.title));
      head.appendChild(titleGroup);

      const actions = el("div", "card-actions");
      if (demos.length > 0) {
        demos.forEach((d) => {
          const demoBtn = el("a", "btn btn-primary", `${d.label} ↗`);
          demoBtn.href = d.url;
          demoBtn.target = "_blank";
          demoBtn.rel = "noopener noreferrer";
          actions.appendChild(demoBtn);
        });
      } else if (p.demoNote) {
        actions.appendChild(el("span", "btn btn-muted", p.demoNote));
      }

      repos.forEach((r) => {
        const repoBtn = el("a", "btn", `${r.label} ↗`);
        repoBtn.href = r.url;
        repoBtn.target = "_blank";
        repoBtn.rel = "noopener noreferrer";
        actions.appendChild(repoBtn);
      });

      head.appendChild(actions);
      card.appendChild(head);

      card.appendChild(el("p", "project-summary", p.summary));

      const roleP = el("p", "project-role");
      roleP.appendChild(el("strong", "", "본인 역할 · "));
      roleP.appendChild(document.createTextNode(p.role));
      card.appendChild(roleP);

      const tagsWrap = el("div", "tags");
      p.tags.forEach((t) => tagsWrap.appendChild(el("span", "tag", t)));
      card.appendChild(tagsWrap);

      const storyGrid = el("div", "story-grid");
      storyGrid.appendChild(buildStoryStep("01 · 왜 만들었는가 (Why)", p.story.why));
      storyGrid.appendChild(buildStoryStep("02 · 어떤 문제가 있었는가 (Problem)", p.story.problem));
      storyGrid.appendChild(
        buildStoryStep("03 · AI 협업 · 시행착오 · 수정 (Iteration)", p.story.iteration, "iteration")
      );
      storyGrid.appendChild(buildStoryStep("04 · 결과 및 검증 (Output)", p.story.result, "result"));
      card.appendChild(storyGrid);

      list.appendChild(card);
    });
  }

  async function init() {
    const list = document.getElementById("projects-list");
    try {
      const res = await fetch("projects.json?v=4");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
      renderHeader(state.data);
      renderFilters(state.data);
      renderProjects(state.data);
    } catch (err) {
      list.appendChild(
        el("div", "empty-state", `projects.json을 불러오지 못했습니다 (${err.message}). 웹 서버 또는 GitHub Pages에서 열어 주세요.`)
      );
      return;
    }

    document.getElementById("demo-only").addEventListener("change", (e) => {
      state.demoOnly = e.target.checked;
      renderProjects(state.data);
    });

    document.getElementById("search-input").addEventListener("input", (e) => {
      state.query = e.target.value.trim().toLowerCase();
      renderProjects(state.data);
    });
  }

  init();
})();
