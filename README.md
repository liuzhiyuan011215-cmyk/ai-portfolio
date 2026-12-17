# AI 데이터 서사 & Vibe Coding 포트폴리오

국립한국교통대학교 **AI 데이터 서사 · Vibe Coding** 수업에서 한 학기 동안 수행한 프로젝트와 개인 확장 작업을 한 페이지에 정리한 포트폴리오입니다.

- **라이브 사이트**: https://liuzhiyuan011215-cmyk.github.io/ai-portfolio/
- **작성자**: LIU ZHIYUAN (유지원)

## 특징
1. **한 페이지 아카이브**: 카테고리 필터·라이브 데모 필터·키워드 검색으로 모든 프로젝트를 한눈에 볼 수 있습니다.
2. **스토리 중심 기록**: 단순 결과물 나열이 아니라 모든 프로젝트에 `Why(동기) → Problem(문제) → Iteration(AI 협업·시행착오·수정) → Output(결과·검증)` 4단계 스토리를 담았습니다.
3. **실제 데모 연결**: GitHub Pages에 배포된 5개 프로젝트는 버튼 클릭으로 바로 체험할 수 있습니다.
4. **지속 확장 가능한 구조**: 모든 프로젝트 데이터는 `projects.json`으로 분리되어 있어, 앞으로 새 프로젝트를 만들 때 HTML/CSS 수정 없이 JSON 항목 하나만 추가하면 자동 반영됩니다.

## 새 프로젝트 추가 방법
1. `projects.json`의 `projects` 배열 맨 앞에 새 항목을 추가합니다.
2. `git add projects.json && git commit -m "add: 새 프로젝트" && git push` 하면 GitHub Pages에 자동 배포됩니다.

## 기술 스택
- HTML5 / CSS3 / Vanilla JavaScript (프레임워크 없는 정적 웹)
- JSON 기반 데이터 분리 (`projects.json`) · GitHub Pages 배포

## 로컬 실행 방법
```bash
git clone https://github.com/liuzhiyuan011215-cmyk/ai-portfolio.git
cd ai-portfolio
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

## 본인 역할
- 개인 과제 (100% 본인 기획·구조 설계·데이터 정리·GitHub Pages 배포)
