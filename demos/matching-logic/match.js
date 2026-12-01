// 매칭 알고리즘 로직: 필터링(거르기) -> 점수 산출 -> 사유 생성
// 화면(DOM)과 분리된 순수 함수 모듈로 작성되어 Node.js 및 브라우저에서 모두 실행 가능

const INTERESTS = ["등산", "영화", "요리", "독서", "사진", "게임", "운동", "여행", "음악", "카페", "반려동물", "그림"];

// 가상 프로필 저장소 (24명: 여성 12명, 남성 12명)
const PROFILES = [
  { name: "김민준", gender: "남성", age: 26, height: 178, job: "백엔드 개발자", mbti: "INTJ", religion: "무교", smoker: false, rhythm: "아침형", city: "충주", interests: ["등산", "영화", "운동"] },
  { name: "이서연", gender: "여성", age: 24, height: 163, job: "초등교사", mbti: "ENFP", religion: "무교", smoker: false, rhythm: "아침형", city: "충주", interests: ["등산", "영화", "요리", "사진"] },
  { name: "박지훈", gender: "남성", age: 29, height: 175, job: "웹 디자이너", mbti: "ISTP", religion: "기독교", smoker: true, rhythm: "저녁형", city: "서울", interests: ["게임", "음악", "영화"] },
  { name: "최유나", gender: "여성", age: 23, height: 160, job: "사서", mbti: "INFJ", religion: "천주교", smoker: false, rhythm: "아침형", city: "대전", interests: ["독서", "카페", "그림"] },
  { name: "정하윤", gender: "여성", age: 25, height: 166, job: "수의테크니션", mbti: "ISFP", religion: "무교", smoker: false, rhythm: "저녁형", city: "충주", interests: ["요리", "독서", "여행", "반려동물"] },
  { name: "강도현", gender: "남성", age: 31, height: 182, job: "건축사", mbti: "ESTJ", religion: "불교", smoker: false, rhythm: "아침형", city: "부산", interests: ["등산", "여행", "사진"] },
  { name: "윤소희", gender: "여성", age: 22, height: 158, job: "음대생", mbti: "ENFJ", religion: "무교", smoker: false, rhythm: "저녁형", city: "서울", interests: ["음악", "카페", "영화", "그림"] },
  { name: "한지우", gender: "남성", age: 27, height: 172, job: "셰프", mbti: "ESFP", religion: "무교", smoker: true, rhythm: "저녁형", city: "충주", interests: ["등산", "게임", "요리"] },
  { name: "오세진", gender: "남성", age: 28, height: 170, job: "물리치료사", mbti: "ISFJ", religion: "기독교", smoker: false, rhythm: "아침형", city: "충주", interests: ["운동", "독서", "요리"] },
  { name: "서예린", gender: "여성", age: 24, height: 165, job: "마케터", mbti: "ENTP", religion: "무교", smoker: false, rhythm: "아침형", city: "서울", interests: ["영화", "사진", "여행", "카페"] },
  { name: "임태양", gender: "남성", age: 33, height: 176, job: "게임 기획자", mbti: "INTP", religion: "무교", smoker: false, rhythm: "저녁형", city: "대전", interests: ["게임", "영화"] },
  { name: "권나은", gender: "여성", age: 26, height: 168, job: "약사", mbti: "INFJ", religion: "불교", smoker: false, rhythm: "아침형", city: "충주", interests: ["등산", "요리", "반려동물", "독서", "사진", "여행"] },
  { name: "황준서", gender: "남성", age: 25, height: 180, job: "스포츠 트레이너", mbti: "ESTP", religion: "무교", smoker: false, rhythm: "아침형", city: "부산", interests: ["운동", "등산", "음악"] },
  { name: "송다은", gender: "여성", age: 21, height: 161, job: "미대생", mbti: "INFP", religion: "천주교", smoker: false, rhythm: "저녁형", city: "서울", interests: ["그림", "음악", "반려동물"] },
  { name: "조현우", gender: "남성", age: 30, height: 174, job: "사운드 엔지니어", mbti: "ISTP", religion: "무교", smoker: true, rhythm: "저녁형", city: "서울", interests: ["게임", "음악", "카페"] },
  { name: "배수아", gender: "여성", age: 27, height: 164, job: "영양사", mbti: "ESFJ", religion: "무교", smoker: false, rhythm: "아침형", city: "충주", interests: ["영화", "요리"] },
  { name: "신우진", gender: "남성", age: 24, height: 177, job: "대학생", mbti: "ENFP", religion: "기독교", smoker: false, rhythm: "저녁형", city: "충주", interests: ["등산", "영화", "요리", "운동"] },
  { name: "문채원", gender: "여성", age: 29, height: 159, job: "출판 에디터", mbti: "INTJ", religion: "무교", smoker: false, rhythm: "아침형", city: "대전", interests: ["독서", "여행", "카페"] },
  { name: "류건우", gender: "남성", age: 35, height: 171, job: "공무원", mbti: "ISTJ", religion: "불교", smoker: false, rhythm: "아침형", city: "충주", interests: ["등산", "사진"] },
  { name: "남가영", gender: "여성", age: 23, height: 167, job: "바리스타", mbti: "ENFJ", religion: "무교", smoker: false, rhythm: "아침형", city: "충주", interests: ["영화", "여행", "반려동물", "등산", "요리", "음악", "독서", "카페"] },
  { name: "홍시우", gender: "남성", age: 26, height: 173, job: "데이터 분석가", mbti: "ENTJ", religion: "무교", smoker: false, rhythm: "저녁형", city: "부산", interests: ["운동", "게임", "여행"] },
  { name: "안지민", gender: "여성", age: 25, height: 162, job: "간호사", mbti: "ISFJ", religion: "기독교", smoker: false, rhythm: "아침형", city: "서울", interests: ["요리", "독서", "그림"] },
  { name: "고은찬", gender: "남성", age: 28, height: 179, job: "영상 PD", mbti: "ENFP", religion: "무교", smoker: false, rhythm: "아침형", city: "충주", interests: ["영화", "운동", "사진"] },
  { name: "노하은", gender: "여성", age: 20, height: 156, job: "대학생", mbti: "INFP", religion: "무교", smoker: false, rhythm: "저녁형", city: "충주", interests: ["음악", "그림", "게임"] },
];

const WEIGHT_LABELS = {
  interests: "관심사 일치도",
  rhythm: "생활 패턴",
  city: "거주 지역",
  religion: "종교",
  age: "나이 차이",
  height: "키 적합도",
};

// ① 필터링(거르기): 제외 사유를 반환하고, 조건 충족 시 null 반환
function rejectReason(me, prefs, p) {
  const myGender = me.gender || "남성";
  if (p.gender && p.gender === myGender) {
    return `동성 프로필 (${p.gender} · 이성 매칭 대상 제외)`;
  }
  if (p.age < prefs.ageMin || p.age > prefs.ageMax) {
    return `나이 ${p.age}세 (희망 범위: ${prefs.ageMin}~${prefs.ageMax}세 초과/미달)`;
  }
  if (prefs.noSmoker && p.smoker) {
    return "흡연자 (비흡연 희망 조건 불일치)";
  }
  if (prefs.sameCity && p.city !== me.city) {
    return `거주 지역이 ${p.city}로 본인(${me.city})과 다름 (동일 지역 필수)`;
  }
  if (prefs.sameReligion && p.religion !== me.religion) {
    return `종교가 ${p.religion}으로 본인(${me.religion})과 다름 (동일 종교 필수)`;
  }
  return null;
}

// 필터링에서 이미 '동일 필수'로 설정한 항목은 통과된 전원의 유사도가 1이 되므로,
// 점수 계산 시 모든 후보자에게 동일 점수를 부여하여 타 항목의 가중치를 왜곡시키는 것을 방지하기 위해 가중치를 0으로 처리
function effectiveWeights(prefs, weights) {
  const w = { ...weights };
  if (prefs.sameCity) w.city = 0;
  if (prefs.sameReligion) w.religion = 0;
  return w;
}

// ② 점수 계산: 각 항목별로 0~1 사이의 유사도를 도출하고 가중치를 반영하여 100점 만점으로 환산
function scoreOf(me, prefs, rawWeights, p) {
  const weights = effectiveWeights(prefs, rawWeights);
  const common = me.interests.filter((x) => p.interests.includes(x));
  const union = new Set([...me.interests, ...p.interests]);
  
  const sims = {
    interests: {
      sim: union.size ? common.length / union.size : 0,
      note: `${common.length}개 일치${common.length ? "(" + common.join(", ") + ")" : ""}, 총 ${union.size}개 중 (교집합 ÷ 합집합)`,
    },
    rhythm: {
      sim: p.rhythm === me.rhythm ? 1 : 0,
      note: `${p.rhythm} (본인과 ${p.rhythm === me.rhythm ? "일치" : "다름"})`,
    },
    city: {
      sim: p.city === me.city ? 1 : 0,
      note: `${p.city} (${p.city === me.city ? "동일 지역" : "타 지역"})`,
    },
    religion: {
      sim: p.religion === me.religion ? 1 : 0,
      note: `${p.religion} (본인과 ${p.religion === me.religion ? "동일 종교" : "다름"})`,
    },
    age: {
      sim: Math.max(0, 1 - Math.abs(p.age - me.age) / 10),
      note: `${p.age}세 (본인과 ${Math.abs(p.age - me.age)}세 차이, 10세 이상 차이 시 0점)`,
    },
    height: {
      sim: Math.max(0, 1 - Math.abs(p.height - prefs.idealHeight) / 15),
      note: `${p.height}cm (이상형 ${prefs.idealHeight}cm와 ${Math.abs(p.height - prefs.idealHeight)}cm 차이, 15cm 이상 차이 시 0점)`,
    },
  };

  const sumW = Object.values(weights).reduce((a, b) => a + b, 0);
  const parts = Object.keys(sims).map((key) => ({
    key,
    label: WEIGHT_LABELS[key],
    weight: weights[key],
    sim: sims[key].sim,
    note: sims[key].note + (rawWeights[key] && !weights[key] ? "; 필터링 필수 조건으로 점수 산정 제외" : ""),
    points: sumW ? ((weights[key] * sims[key].sim) / sumW) * 100 : 0,
  }));

  return { total: parts.reduce((a, b) => a + b.points, 0), parts };
}

// ③ 사유 생성: 순위별 핵심 가산 요소를 자연어 문장으로 도출
function explain(rank, item, next) {
  const top = [...item.parts].sort((a, b) => b.points - a.points).filter((x) => x.points > 0).slice(0, 2);
  let s = `${item.p.name} 님은 총점 ${item.total.toFixed(1)}점이며, ` +
    (top.length ? `주로 ${top.map((x) => `${x.label}(+${x.points.toFixed(1)}점)`).join(", ")} 항목에서 높은 점수를 받았습니다.` : "두드러진 가산 항목이 없습니다.");
  if (next) {
    s += ` ${rank === 1 ? "2위" : "다음 순위"} ${next.p.name} 님보다 ${(item.total - next.total).toFixed(1)}점 높습니다.`;
  }
  return s;
}

function recommend(me, prefs, weights, pool = PROFILES) {
  const ranked = [];
  const rejected = [];
  let selfExcluded = 0;

  for (const p of pool) {
    if (p.name === me.name) {
      selfExcluded++;
      continue; // 본인은 추천 대상에서 제외
    }
    const why = rejectReason(me, prefs, p);
    if (why) {
      rejected.push({ p, why });
    } else {
      ranked.push({ p, ...scoreOf(me, prefs, weights, p) });
    }
  }

  ranked.sort((a, b) => b.total - a.total);
  ranked.forEach((r, i) => (r.reason = explain(i + 1, r, ranked[i + 1])));

  return { ranked, rejected, selfExcluded };
}

if (typeof module !== "undefined") {
  module.exports = { INTERESTS, PROFILES, WEIGHT_LABELS, effectiveWeights, rejectReason, scoreOf, recommend };
}
