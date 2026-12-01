(() => {
  const STORAGE_KEY = "taskflow_demo_state_v1";

  const STUDENTS = [
    ["20261001", "왕학생"], ["20261002", "김민지"], ["20261003", "박도윤"], ["20261004", "서지우"],
    ["20261005", "이서연"], ["20261006", "정예준"], ["20261007", "최시우"], ["20261008", "이준호"],
    ["20261009", "윤하은"], ["20261010", "장민재"], ["20261011", "한지민"], ["20261012", "오건우"],
    ["20261013", "배서진"], ["20261014", "권유찬"], ["20261015", "손수아"], ["20261016", "황지안"],
    ["20261017", "안우진"], ["20261018", "송채원"], ["20261019", "류현우"], ["20261020", "홍가은"],
    ["20261021", "고태양"], ["20261022", "문채은"], ["20261023", "양시현"], ["20261024", "조하린"],
    ["20261025", "백승민"], ["20261026", "남서아"], ["20261027", "심주원"], ["20261028", "노은서"],
    ["20261029", "최영호"], ["20261030", "박은지"], ["20261031", "송태준"], ["20261032", "임수빈"]
  ];

  function createInitialState() {
    const submissions = [];
    let nextSubId = 1;
    STUDENTS.slice(0, 28).forEach(([sid, sname], idx) => {
      const extType = idx % 3;
      const filename =
        extType === 0 ? `${sid}_${sname}_실습1.zip` :
        extType === 1 ? `${sid}_${sname}_실습보고서.docx` :
        `${sid}_${sname}_hw1.pdf`;
      const file_size = extType === 0 ? "1.2 KB" : extType === 1 ? "37.4 KB" : "32.4 KB";
      const min = String(10 + (idx % 45)).padStart(2, "0");
      submissions.push({
        id: nextSubId++,
        hw_id: "hw1",
        student_id: sid,
        filename,
        file_size,
        submitted_at: `2026-09-22 14:${min}:30`,
        grade: "",
        comment: ""
      });
    });

    return {
      user: null,
      is_grade_published: false,
      nextSubId,
      assignments: [
        {
          id: "hw1",
          title: "실습 1: 숙제 확인 시스템 만들기 (과제 제출 확인 시스템)",
          course: "소프트웨어 실무 프로젝트",
          deadline: "2026-09-24 23:59",
          status: "OPEN",
          description: "자신의 노트북을 서버로 하여 프로그램을 띄운 후(0.0.0.0:5000), 같은 Wi-Fi에 있는 교수나 동료에게 링크를 주어 숙제를 올리거나 올린 숙제를 확인하는 시스템을 구축합니다.",
          requirements: "[01] 내 노트북에서 서버를 실행하고 같은 와이파이(IP:5000)로 접속 가능할 것\n[02] 로그인 시 교수/학생 권한이 엄격히 구분될 것\n[03] 교수는 제출물을 한눈에 보고 다운로드할 수 있을 것\n[04] 실행 명령어는 README에 한 줄로 작성할 것"
        },
        {
          id: "hw2",
          title: "실습 2: 데이터베이스 모델링 및 ERD 설계",
          course: "소프트웨어 실무 프로젝트",
          deadline: "2026-10-08 23:59",
          status: "OPEN",
          description: "수강 관리 및 과제 제출 시스템을 위한 다대다(N:M) 관계 엔티티 정의, 정규화(1NF~3NF) 및 SQLite DDL 스크립트를 작성하여 제출합니다.",
          requirements: "[01] ERD 다이어그램 포함 필수 (PDF/이미지)\n[02] 외래키 제약조건 및 인덱스 설계 포함"
        },
        {
          id: "hw3",
          title: "실습 3: RESTful API 및 세션 보안 인가 구현",
          course: "백엔드 시스템 아키텍처",
          deadline: "2026-10-22 23:59",
          status: "PENDING",
          description: "Flask Session 기반 로그인 상태 관리 및 파일 업로드 경로 검증(Path Traversal 방지) 미들웨어를 구현합니다.",
          requirements: "[01] 세션 하이재킹 방지 설정\n[02] 안전한 파일명 해싱 저장 로직 적용"
        }
      ],
      submissions
    };
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return createInitialState();
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch {}
  }

  let db = loadState();

  function jsonRes(obj, status = 200) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { "Content-Type": "application/json" }
    });
  }

  function studentNameOf(sid) {
    const found = STUDENTS.find(([id]) => id === sid);
    return found ? found[1] : sid;
  }

  function formatNow() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function triggerDownload(filename, content, mime = "text/plain;charset=utf-8") {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleApi(path, init = {}) {
    const method = (init.method || "GET").toUpperCase();
    const parseJson = () => {
      try { return init.body ? JSON.parse(init.body) : {}; } catch { return {}; }
    };

    if (path === "/api/session" && method === "GET") {
      return jsonRes({
        is_auth: Boolean(db.user),
        user: db.user,
        demo_mode: true,
        lan_ip: "",
        port: "HTTPS",
        is_grade_published: db.is_grade_published
      });
    }

    if (path === "/api/auth/login" && method === "POST") {
      const { role = "student", id = "", password = "" } = parseJson();
      const uid = id.trim();
      const pwd = password.trim();
      if (role === "professor" && uid === "professor" && pwd === "admin123") {
        db.user = { id: "professor", name: "박교수 (Prof. Park)", role: "professor" };
        saveState(db);
        return jsonRes({ success: true, user: db.user });
      }
      if (role === "student" && pwd === "123456" && STUDENTS.some(([sid]) => sid === uid)) {
        db.user = { id: uid, name: studentNameOf(uid), role: "student" };
        saveState(db);
        return jsonRes({ success: true, user: db.user });
      }
      return jsonRes({ success: false, message: "아이디 또는 비밀번호가 올바르지 않습니다." }, 401);
    }

    if (path === "/api/auth/logout" && method === "POST") {
      db.user = null;
      saveState(db);
      return jsonRes({ success: true });
    }

    if (path === "/api/assignments" && method === "GET") {
      const mySubs = new Set(
        db.user && db.user.role === "student"
          ? db.submissions.filter((s) => s.student_id === db.user.id).map((s) => s.hw_id)
          : []
      );
      const assignments = db.assignments.map((a) => {
        const subs = db.submissions.filter((s) => s.hw_id === a.id);
        const graded = subs.filter((s) => s.grade && s.grade.trim() !== "").length;
        return {
          ...a,
          is_submitted: mySubs.has(a.id),
          enrolled_count: STUDENTS.length,
          submitted_count: subs.length,
          graded_count: graded,
          ungraded_count: subs.length - graded,
          missing_count: STUDENTS.length - subs.length
        };
      });
      return jsonRes({ assignments, is_grade_published: db.is_grade_published });
    }

    if (path === "/api/assignments" && method === "POST") {
      if (!db.user || db.user.role !== "professor") return jsonRes({ message: "교수 권한이 필요합니다." }, 403);
      const data = parseJson();
      const title = (data.title || "").trim();
      const deadline = (data.deadline || "").trim();
      if (!title) return jsonRes({ success: false, message: "과제 제목을 입력해주세요." }, 400);
      if (!deadline) return jsonRes({ success: false, message: "과제 마감 기한을 지정해주세요." }, 400);
      let idx = db.assignments.length + 1;
      let newId = `hw${idx}`;
      while (db.assignments.some((a) => a.id === newId)) newId = `hw${++idx}`;
      db.assignments.push({
        id: newId,
        title,
        course: (data.course || "소프트웨어 실무 프로젝트").trim(),
        deadline,
        status: "진행중",
        description: (data.description || "").trim(),
        requirements: (data.requirements || "ZIP 압축 코드 폴더, PDF/DOCX 보고서").trim()
      });
      saveState(db);
      return jsonRes({ success: true, hw_id: newId, title, message: `새로운 과제 [${title}]가 등록되었습니다.` });
    }

    const hwMatch = path.match(/^\/api\/assignments\/([^/]+)$/);
    if (hwMatch && method === "PUT") {
      if (!db.user || db.user.role !== "professor") return jsonRes({ message: "교수 권한이 필요합니다." }, 403);
      const hwId = decodeURIComponent(hwMatch[1]);
      const target = db.assignments.find((a) => a.id === hwId);
      if (!target) return jsonRes({ success: false, message: "해당 과제를 찾을 수 없습니다." }, 404);
      const data = parseJson();
      target.title = (data.title || "").trim() || target.title;
      target.course = (data.course || target.course).trim();
      target.deadline = (data.deadline || target.deadline).trim();
      target.description = (data.description || "").trim();
      target.requirements = (data.requirements || "").trim();
      saveState(db);
      return jsonRes({ success: true, hw_id: hwId, title: target.title, message: `과제 [${target.title}]가 수정되었습니다.` });
    }

    if (hwMatch && method === "DELETE") {
      if (!db.user || db.user.role !== "professor") return jsonRes({ message: "교수 권한이 필요합니다." }, 403);
      const hwId = decodeURIComponent(hwMatch[1]);
      const { password = "" } = parseJson();
      if (password.trim() !== "admin123") return jsonRes({ success: false, message: "교수 관리자 비밀번호가 일치하지 않습니다." }, 403);
      const target = db.assignments.find((a) => a.id === hwId);
      if (!target) return jsonRes({ success: false, message: "삭제할 과제를 찾을 수 없습니다." }, 404);
      db.assignments = db.assignments.filter((a) => a.id !== hwId);
      db.submissions = db.submissions.filter((s) => s.hw_id !== hwId);
      saveState(db);
      return jsonRes({
        success: true,
        next_hw_id: db.assignments[0] ? db.assignments[0].id : "",
        message: `과제 [${target.title}] 및 제출물이 삭제되었습니다.`
      });
    }

    const subListMatch = path.match(/^\/api\/submissions\/([^/]+)$/);
    if (subListMatch && method === "GET") {
      if (!db.user) return jsonRes({ message: "로그인이 필요합니다." }, 401);
      const hwId = decodeURIComponent(subListMatch[1]);
      if (db.user.role === "student") {
        const sub = db.submissions.find((s) => s.hw_id === hwId && s.student_id === db.user.id);
        return jsonRes({
          role: "student",
          is_grade_published: db.is_grade_published,
          my_submission: sub
            ? { ...sub, grade: db.is_grade_published ? sub.grade : "", is_grade_published: db.is_grade_published }
            : null
        });
      }
      const roster = STUDENTS.map(([sid, sname]) => {
        const sub = db.submissions.find((s) => s.hw_id === hwId && s.student_id === sid);
        return {
          student_id: sid,
          name: sname,
          is_submitted: Boolean(sub),
          submission_id: sub ? sub.id : null,
          filename: sub ? sub.filename : "--",
          file_size: sub ? sub.file_size : "--",
          submitted_at: sub ? sub.submitted_at : "--",
          grade: sub ? sub.grade : "",
          comment: sub ? sub.comment : ""
        };
      });
      return jsonRes({ role: "professor", is_grade_published: db.is_grade_published, roster });
    }

    if (path === "/api/student/submit" && method === "POST") {
      if (!db.user || db.user.role !== "student") return jsonRes({ message: "학생 권한이 필요합니다." }, 403);
      const form = init.body;
      const hw_id = form && form.get ? form.get("hw_id") || "hw1" : "hw1";
      const comment = form && form.get ? String(form.get("comment") || "").trim() : "";
      const file = form && form.get ? form.get("attachment") : null;
      const hasFile = file && file.name;
      if (!hasFile && !comment) {
        return jsonRes({ success: false, message: "과제 본문/링크를 작성하거나 첨부파일을 선택해주세요." }, 400);
      }
      const filename = hasFile ? file.name : `${db.user.id}_${db.user.name}_제출내용.txt`;
      const bytes = hasFile ? file.size : new Blob([comment]).size;
      const file_size = bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
      const now = formatNow();
      const existing = db.submissions.find((s) => s.hw_id === hw_id && s.student_id === db.user.id);
      if (existing) {
        Object.assign(existing, { filename, file_size, submitted_at: now, comment });
      } else {
        db.submissions.push({
          id: db.nextSubId++,
          hw_id,
          student_id: db.user.id,
          filename,
          file_size,
          submitted_at: now,
          grade: "",
          comment
        });
      }
      saveState(db);
      return jsonRes({ success: true, message: "과제가 정상적으로 제출되었습니다. (브라우저 데모 저장)" });
    }

    if (path === "/api/professor/grade" && method === "POST") {
      if (!db.user || db.user.role !== "professor") return jsonRes({ message: "교수 권한이 필요합니다." }, 403);
      const { hw_id, student_id, grade = "", comment = "" } = parseJson();
      const sub = db.submissions.find((s) => s.hw_id === hw_id && s.student_id === student_id);
      if (sub) {
        sub.grade = grade.trim();
        sub.comment = comment.trim();
        saveState(db);
      }
      return jsonRes({ success: true });
    }

    if (path === "/api/professor/batch-save-grades" && method === "POST") {
      if (!db.user || db.user.role !== "professor") return jsonRes({ message: "교수 권한이 필요합니다." }, 403);
      const { password = "" } = parseJson();
      if (password !== "admin123") return jsonRes({ success: false, message: "교수 관리자 비밀번호가 일치하지 않습니다." }, 403);
      saveState(db);
      return jsonRes({ success: true, message: "현재 평가된 채점 내역이 저장되었습니다." });
    }

    if (path === "/api/professor/toggle-publish" && method === "POST") {
      if (!db.user || db.user.role !== "professor") return jsonRes({ message: "교수 권한이 필요합니다." }, 403);
      const { password = "", publish = true } = parseJson();
      if (publish && password !== "admin123") {
        return jsonRes({ success: false, message: "교수 관리자 비밀번호가 올바르지 않습니다." }, 403);
      }
      db.is_grade_published = Boolean(publish);
      saveState(db);
      return jsonRes({
        success: true,
        is_grade_published: db.is_grade_published,
        message: db.is_grade_published
          ? "성적이 전원 학생에게 공개되었습니다."
          : "성적이 비공개 상태로 회수되었습니다."
      });
    }

    const previewMatch = path.match(/^\/api\/preview\/(\d+)$/);
    if (previewMatch && method === "GET") {
      if (!db.user) return jsonRes({ message: "로그인이 필요합니다." }, 401);
      const subId = Number(previewMatch[1]);
      const sub = db.submissions.find((s) => s.id === subId);
      if (!sub) return jsonRes({ message: "제출 기록을 찾을 수 없습니다." }, 404);
      if (db.user.role === "student" && db.user.id !== sub.student_id) {
        return jsonRes({ message: "권한 오류: 타 학생의 과제물은 열람할 수 없습니다." }, 403);
      }
      const sname = studentNameOf(sub.student_id);
      const ext = (sub.filename.split(".").pop() || "txt").toLowerCase();
      const showGrade = db.user.role === "professor" || db.is_grade_published;
      const res = {
        submission_id: sub.id,
        student_id: sub.student_id,
        student_name: sname,
        filename: sub.filename,
        file_size: sub.file_size,
        submitted_at: sub.submitted_at,
        grade: showGrade ? sub.grade : "",
        comment: showGrade ? sub.comment : "",
        file_type: ext.toUpperCase()
      };
      if (ext === "docx") {
        res.docx_paragraphs = [
          `실습 1 보고서 - ${sname} (${sub.student_id})`,
          "본 실습에서는 로컬 노트북을 웹 서버로 가동하여 LAN 환경에서 접속 가능한 시스템을 구축하였습니다.",
          "포트 바인딩: 0.0.0.0:5000 / 교수·학생 권한 분리 및 파일 저장 구현 완료."
        ];
      } else if (ext === "zip") {
        res.zip_tree = [
          { filename: "README.md", file_size: "0.2 KB", is_dir: false },
          { filename: "app.py", file_size: "1.4 KB", is_dir: false },
          { filename: "requirements.txt", file_size: "0.1 KB", is_dir: false }
        ];
      } else if (ext === "pdf") {
        res.pdf_note = "PDF 문서 미리보기 렌더링 지원 (정적 데모 샘플)";
      }
      return jsonRes(res);
    }

    return jsonRes({ message: "Unsupported demo endpoint" }, 404);
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : input.url;
    if (url.startsWith("/api/")) return handleApi(url, init);
    return realFetch(input, init);
  };

  // Handle download & export actions in static GitHub Pages mode
  window.TASKFLOW_DEMO = {
    exportCsv(hwId) {
      if (!db.user || db.user.role !== "professor") return alert("교수 권한이 필요합니다.");
      const rows = [["학번", "이름", "제출상태", "파일명", "파일크기", "제출시각", "성적등급", "교수피드백"]];
      STUDENTS.forEach(([sid, sname]) => {
        const sub = db.submissions.find((s) => s.hw_id === hwId && s.student_id === sid);
        rows.push(
          sub
            ? [sid, sname, "제출완료", sub.filename, sub.file_size, sub.submitted_at, sub.grade || "미채점", sub.comment || ""]
            : [sid, sname, "미제출", "--", "--", "--", "--", "--"]
        );
      });
      const csv = "\ufeff" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
      triggerDownload(`${hwId}_수강생_성적표.csv`, csv, "text/csv;charset=utf-8");
    },
    exportZip(hwId) {
      if (!db.user || db.user.role !== "professor") return alert("교수 권한이 필요합니다.");
      const subs = db.submissions.filter((s) => s.hw_id === hwId);
      const manifest = [
        `# ${hwId} 전체 과제 제출 목록 (GitHub Pages 정적 데모 요약)`,
        `총 제출: ${subs.length} / ${STUDENTS.length}명`,
        "",
        ...subs.map((s) => `- ${s.student_id} ${studentNameOf(s.student_id)} | ${s.filename} (${s.file_size}) | ${s.submitted_at}`)
      ].join("\n");
      triggerDownload(`${hwId}_전체과제_제출목록.txt`, manifest);
    },
    downloadSubmission(subId) {
      const sub = db.submissions.find((s) => s.id === Number(subId));
      if (!sub) return;
      const body = `TaskFlow 제출 파일 데모\n학생: ${sub.student_id} ${studentNameOf(sub.student_id)}\n파일명: ${sub.filename}\n제출시각: ${sub.submitted_at}\n내용/메모: ${sub.comment || "(샘플 제출물)"}\n`;
      triggerDownload(`${sub.filename}.txt`, body);
    }
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="/api/download/"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute("href").split("/").pop();
    window.TASKFLOW_DEMO.downloadSubmission(id);
  });
})();
