// 필요한 HTML 요소를 먼저 선택합니다.
// main.js 안에서 HTML 파일 이름을 지정하는 건 아니에요. 대신 index.html:22가 <script src="js/main.js">로 이 JavaScript 파일을 불러옵니다.
// 그때 브라우저의 document는 현재 열려 있는 index.html 문서를 가리켜요. 그래서 document.querySelector("#nav-menu") 같은 코드는 그 HTML 안에서 해당 요소를 찾습니다.
// defer가 있어서 브라우저가 HTML을 먼저 다 읽은 뒤 main.js를 실행해요. 따라서 JavaScript가 필요한 HTML 요소를 찾을 수 있습니다.
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#nav-menu");
const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const header = document.querySelector(".site-header");
const backToTop = document.querySelector("#back-to-top");
const projectGrid = document.querySelector("#projects-grid");
const projectStatus = document.querySelector("#project-status");
const retryButton = document.querySelector("#retry-button");
const contactForm = document.querySelector("#contact-form");

document.querySelector("#current-year").textContent = new Date().getFullYear();
// new는 새 객체를 만들어라는 JavaScript 키워드예요.

// STATE는 화면에 영향을 주는 현재 값을 한곳에서 관리합니다.
// const는 상수 선언이지만, 정확히는 변수 이름이 다른 값으로 다시 연결되는 것을 막아요. 그 안에 객체가 있으면 객체의 속성은 바꿀 수 있습니다.
// 그래서 이 코드도 STATE라는 객체 자체는 유지하면서 theme이나 menuOpen 같은 값은 계속 바꿉니다.

// const STATE = { theme: "light" };
// STATE.theme = "dark"; // 가능
// STATE = {};           // 불가능

// STATE를 대문자로 쓴 건 JavaScript 문법이 아니라 작성자의 이름 짓기 방식이에요. 보통 대문자는 바뀌지 않는 상수에 쓰지만,
// 여기서는 여러 기능이 공유하는 상태 객체라는 점을 눈에 띄게 하려는 의도로 보입니다.

// 이벤트 핸들러는 STATE를 변경하고, render 함수는 STATE를 DOM에 반영합니다.
const STATE = {
  theme: localStorage.getItem("portfolio-theme") || "light",
  // 브라우저 저장소에서 portfolio-theme라는 키의 값을 읽습니다.
  // 저장된 값이 있으면 그 값으로 시작하고, 없으면 getItem()이 null을 반환하므로 "light"를 기본값으로 사용해요. 
  // 테마 버튼을 누르면 바뀐 값을 localStorage.setItem(...)으로 다시 저장해서, 다음에 페이지를 열 때도 기억합니다.
  menuOpen: false,
  scrollY: window.scrollY,
  // 브라우저가 현재 스크롤 위치를 자동으로 추적해 window.scrollY에 넣어 둬요. JavaScript가 그 값을 읽는 거예요.
  // 페이지가 처음 열릴 때 STATE를 만들며 현재 값을 읽습니다 (main.js:37).
  // 사용자가 스크롤하면 브라우저가 scroll 이벤트를 발생시키고, 등록된 코드가 새 값을 STATE.scrollY에 저장합니다 (main.js:65).
  // 즉, 브라우저가 위치를 추적하고 JavaScript가 그 값을 읽어 저장하는 것입니다.
  projectsStatus: "idle", // idle | loading | success | empty | error
  repositories: [],
  formErrors: { name: "", email: "", message: "" }
};

// 테마 상태 -> html 요소의 클래스 -> CSS 변수 변경 순서로 화면을 갱신합니다.
// theme-dark 클래스를 추가하면 다크 테마가 적용되고, 제거하면 기본(라이트) 스타일로 돌아갑니다. 
// 단, 실제 동작은 CSS에 .theme-dark를 사용하는 규칙이 있고, 자바스크립트가 그 클래스를 추가·제거해야 합니다.
function renderTheme() {
  const isDark = STATE.theme === "dark";
  document.documentElement.classList.toggle("theme-dark", isDark);
  // document.documentElement는 HTML 문서의 가장 바깥 요소인 <html>이에요.
  // toggle은 보통 “있으면 빼고, 없으면 붙이기”라는 뜻인데, 두 번째 인수 isDark를 주면 동작이 달라져요. 클래스를 무조건 그 값에 맞춥니다.
  // isDark가 true → theme-dark 클래스를 붙임 (add와 같음)
  // isDark가 false → theme-dark 클래스를 제거 (remove와 같음)
  // 여기서 isDark는 바로 위에서 STATE.theme === "dark"로 계산했어요. 그래서 현재 테마가 어두우면 HTML에 어두운 테마용 표시를 붙이는 코드입니다.
  themeIcon.textContent = isDark ? "☀" : "☾";
  // 다크 모드일 때는 밝은 테마로 바꾸는 해 아이콘, 라이트 모드일 때는 다크 테마로 바꾸는 달 아이콘을 보여주는 방식입니다.
  themeToggle.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
}

renderTheme();

// addEventListener는 요소에 이벤트가 발생했을 때 실행할 함수를 등록하는 메서드입니다.
// addEventListener를 쓰면 HTML 구조와 동작 코드를 분리할 수 있고,
// 같은 요소에 이벤트를 여러 개 등록하거나 제거하기 쉬워 유지보수에 유리합니다.
themeToggle.addEventListener("click", () => {
  STATE.theme = STATE.theme === "dark" ? "light" : "dark"; // 상태 변경
  localStorage.setItem("portfolio-theme", STATE.theme); // 새로고침 후 복원할 값 저장
  renderTheme(); // 화면 업데이트
});


// 화면이 767px 이하가 되면 모바일 화면용 CSS가 적용되기 때문이에요. style.css의 @media (max-width: 767px) 안에서 메뉴를 기본적으로 숨기도록 설정되어 있음.
// .nav-menu {
//   opacity: 0;
//   visibility: hidden;
// }

// .nav-menu.active {
//   opacity: 1;
//   visibility: visible;
// }
// CSS의 .nav-menu.active는 같은 요소가 두 클래스를 모두 가진 경우를 선택해요.
// 반면 .nav-menu .active처럼 띄어 쓰면, nav-menu 요소 안에 있는 자식 요소 중 active 클래스를 가진 요소를 뜻합니다.
// active가 붙으면 css에서 설정에 따라 메뉴가 보여지므로, 이 스타일들이 적용된 상자가 창처럼 나타나는 것임.
// 2. 모바일 메뉴: 버튼 클릭 -> active 클래스 변경 -> 메뉴 표시/숨김.
function renderMenu() {
  navMenu.classList.toggle("active", STATE.menuOpen);
  menuToggle.classList.toggle("active", STATE.menuOpen);
  menuToggle.setAttribute("aria-expanded", String(STATE.menuOpen));
  menuToggle.setAttribute("aria-label", STATE.menuOpen ? "메뉴 닫기" : "메뉴 열기");
}

// renderMenu()가 작동하면 active가 붙으면 메뉴가 보여지므로, 이 스타일들이 적용된 상자가 창처럼 나타나는 것임.
menuToggle.addEventListener("click", () => {
  STATE.menuOpen = !STATE.menuOpen; // 클릭할 때 메뉴 상태를 반전
  renderMenu();
});

// link는 href가 아니라, HTML의 <a> 요소 자체를 담는 JavaScript 변수예요. 
// querySelectorAll("a")가 메뉴 안의 <a> 요소들을 찾고, forEach가 하나씩 꺼내 link라는 이름으로 부르는 거죠.
// 여기에서 js는 단순히 클릭 이벤트를 감지하고, 메뉴를 닫는 상태로 바꾸고, renderMenu()를 호출해 화면을 갱신합니다.
// 그럼 실제 웹 화면에서의 이동은 브라우저가 <a> 요소의 href를 보고 클릭이나 키보드 포커스 후에 엔터가 트리거가 되어 이동 처리합니다.
navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    STATE.menuOpen = false;
    renderMenu();
  });
});

// 페이지를 스크롤할 때마다 현재 위치를 확인하고, 그 위치에 따라 헤더와 맨 위로 가기 버튼의 스타일을 바꿉니다
// window.scrollY: 페이지가 세로(Y축)로 얼마나 내려갔는지 픽셀 단위로 가져옵니다.
// passive: true는 이벤트 핸들러가 event.preventDefault()로 브라우저의 기본 동작을 취소하지 않겠다는 표시예요. 
// 3. 스크롤 이벤트: 헤더 스타일과 맨 위로 버튼의 상태를 갱신합니다.
window.addEventListener("scroll", () => {
  STATE.scrollY = window.scrollY;
  header.classList.toggle("scrolled", STATE.scrollY >= 60);
  backToTop.classList.toggle("visible", STATE.scrollY >= 300);
}, { passive: true });

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// =>는 화살표 함수(arrow function)를 만드는 기호예요. 함수의 입력값을 왼쪽에, 실행할 내용을 오른쪽에 씁니다.
// threshold는 콜백이 호출될 시점을 정하는 설정이에요. 
// 0.2는 관찰 대상 요소의 20%가 화면에 들어왔을 때 콜백을 호출하라는 뜻입니다.
// currentObserver는 이름은 정해진 것이 아니라 변수 이름일 뿐으로, 
// 콜백을 실행한 IntersectionObserver 객체 자신이에요. 브라우저가 콜백을 호출할 때 두 번째 인자로 전달합니다.
// entries: 이번에 상태가 확인된 요소들의 목록으로 변수 이름일 뿐입니다. entry: entries 목록에서 현재 처리 중인 관찰 결과 하나입니다.
// entries = [
//   {
//     target: /* 관찰 중인 .reveal 요소 */,
//     isIntersecting: true,
//     intersectionRatio: 0.25
//     // 그 밖의 위치·시간 정보도 있음
//   }
// ];
// 4. Intersection Observer: 화면에 들어온 섹션을 보여줍니다.
// 사용자가 페이지를 스크롤해 해당 요소가 화면에 들어오면 JS가 is-visible을 붙이고, CSS가 위 효과를 보여주는 구조입니다.
const observer = new IntersectionObserver((entries, currentObserver) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });


// observe()는 IntersectionObserver 객체에 관찰할 요소를 등록하는 메서드예요.
// 1. .reveal 요소들을 찾아 각각 observer.observe(element)로 등록합니다.
// 2. 브라우저가 등록된 요소의 화면 위치를 확인합니다.
// 3. 요소의 화면 진입 상태가 확인되면 브라우저가 콜백을 호출합니다.
document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

// 5. GitHub API: 로딩 -> 성공/빈 상태 또는 에러 상태로 화면을 전환합니다.
// GITHUB_USERNAME은 config.js에 설정된 사용자 이름입니다. 현재 값은 "leonaryedo"예요.
// .trim()은 사용자 이름 앞뒤에 실수로 들어간 공백을 제거합니다.
const githubUsername = typeof GITHUB_USERNAME !== "undefined" ? GITHUB_USERNAME.trim() : "";
// ( githubUsername ) && ( githubUsername !== "YOUR_GITHUB_USERNAME" )이렇게 구분 된다. 앞에서 순서대로
const githubProfileUrl = githubUsername && githubUsername !== "YOUR_GITHUB_USERNAME"
  ? `https://github.com/${encodeURIComponent(githubUsername)}`
  : "https://github.com/";
// encodeURIComponent()는 문자열을 URL의 한 부분으로 안전하게 넣을 수 있도록 변환하는 JavaScript 내장 함수입니다.
// 예를 들어 공백이나 /처럼 URL에서 특별한 의미를 가질 수 있는 문자는 퍼센트 인코딩됩니다.
// encodeURIComponent("my name") // "my%20name"
// encodeURIComponent("a/b")     // "a%2Fb"


document.querySelector("#github-profile-link").href = githubProfileUrl;
document.querySelector("#footer-github-link").href = githubProfileUrl;

// projectStatus는 위에서 벌써 만들었음.
// className은 클래스를 추가하는 게 아니라 기존 클래스 전체를 지정한 문자열로 교체
// replaceChildren()은 해당 태그 안의 기존 자식 요소를 전부 지우고, 괄호 안에 전달한 새 노드를 넣습니다.
// // createTextNode(message) 는 단순히 텍스트를 담은 노드를 만들어서 DOM에 넣을 때 사용합니다.
// 즉. 시작태그와 종료태그 사이에 텍스트를 넣는 것과 같은 효과예요.
//  innerHTML = message처럼 쓰면 HTML 태그가 포함된 문자열이 들어올 때 위험할 수 있으므로, 단순 텍스트를 넣을 때는 createTextNode()를 권장합니다.
// 이 함수는 프로젝트 상태를 보여주는 영역을 여러 상황에서 같은 방식으로 업데이트하려고 필요합니다.
// 이 파일에서는 프로젝트를 불러오는 과정에서 다음 상황을 각각 표시해야 합니다.
//    GitHub 사용자 이름이 설정되지 않음
//    프로젝트를 불러오는 중
//    표시할 프로젝트가 없음
//    불러오기 오류 발생
// 매번 각 상황마다 hidden 설정, 클래스 지정, 기존 내용 지우기, 메시지 넣기를 반복하는 대신, showProjectStatus()에 한 번 모아둔 거예요. 그러면 호출할 때는 메시지만 전달하면 됩니다.
function showProjectStatus(message, type = "info") {
  projectStatus.hidden = false;
  projectStatus.className = `project-status ${type}`;
  projectStatus.replaceChildren(document.createTextNode(message));
}


// createProjectCard(repo)는 GitHub API에서 받은 저장소 정보 하나(repo)를 프로젝트 카드 HTML 요소로 만들어 반환하는 함수예요. 
// 이 함수 자체가 화면에 카드를 바로 넣지는 않고, DOM 요소를 조립해 return합니다. 
// 나중에 호출한 쪽에서 그 요소들을 화면에 추가합니다.
// 결과적으로 카드의 구조는 대략 다음과 같습니다.
  // <article class="project-card reveal">
  //   <a class="project-card-link" href="저장소 주소" target="_blank">
  //     <div class="project-card-top">
  //       <span>REPOSITORY</span>
  //       <span aria-hidden="true">↗</span>
  //     </div>
  //     <h3>저장소 이름</h3>
  //     <p>저장소 설명</p>
  //     <div class="project-meta">
  //       <span>언어</span>
  //       <span>★ 별 개수</span>
  //       <span>⑂ 포크 개수</span>
  //     </div>
  //   </a>
  // </article>
// append()로 추가한 요소들은 호출한 요소의 안쪽 자식이 됩니다.
// 여러 요소를 한 번에 넣으면 그 요소들은 부모 안에서 서로 같은 단계의 형제 요소가 돼요.
function createProjectCard(repo) {
  const { name, description, html_url, language, stargazers_count, forks_count } = repo;
  const article = document.createElement("article");
  article.className = "project-card reveal";

  const top = document.createElement("div");
  top.className = "project-card-top";
  top.innerHTML = `<span>REPOSITORY</span><span aria-hidden="true">↗</span>`;

  const title = document.createElement("h3");
  title.textContent = name;

  const summary = document.createElement("p");
  summary.textContent = description || "저장소 설명이 아직 등록되지 않았습니다.";

  const meta = document.createElement("div");
  meta.className = "project-meta";
  const languageText = document.createElement("span");
  languageText.textContent = language || "언어 미지정";
  const starsText = document.createElement("span");
  starsText.textContent = `★ ${stargazers_count}`;
  const forksText = document.createElement("span");
  forksText.textContent = `⑂ ${forks_count}`;
  meta.append(languageText, starsText, forksText);

  const link = document.createElement("a");
  link.href = html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `${name} GitHub 저장소 새 창에서 열기`);
  link.append(top, title, summary, meta);
  link.className = "project-card-link";
  article.append(link);
  return article;
}


// async는 이 함수 안에서 await를 사용할 수 있게 해줍니다. 
// async는 함수 안에서 await를 사용할 수 있게 합니다.
// await는 fetch() 같은 비동기 작업이 끝날 때까지 기다린 뒤 결과를 받습니다.
// 기다리는 동안 브라우저 전체가 멈추는 것은 아닙니다.
// await 지점에서 잠시 멈춰 응답을 기다리는 동안, 
// 브라우저가 화면을 그리고 클릭 같은 다른 이벤트도 처리할 수 있어요.
async function loadGitHubProjects() {
  // projectGrid.replaceChildren();는 projectGrid 요소 안의 모든 자식 노드를 제거하는 메서드입니다.
  projectGrid.replaceChildren();
  retryButton.hidden = true;
  STATE.projectsStatus = "loading";

  if (!githubUsername || githubUsername === "YOUR_GITHUB_USERNAME") {
    showProjectStatus("GitHub 사용자 이름을 설정하면 저장소 목록이 여기에 표시됩니다.");
    // GitHub 사용자 이름이 없거나 기본값이면: 첫 번째 메시지만 표시되고 return으로 함수가 종료됩니다.
    // GitHub 사용자 이름이 정상적으로 설정되어 있으면, showProjectStatus는 건너뛰고 
    // 아래의 showProjectStatus가 표시됩니다.
    return;
  }

  showProjectStatus("GitHub 프로젝트를 불러오는 중...");
  const spinner = document.createElement("span");
  spinner.className = "spinner";
  // prepend는 “앞에 덧붙이다”, **“앞에 삽입하다”**라는 뜻입니다.
  // prepend는 요소의 첫 번째 자식 앞에 새 내용을 넣는 메서드입니다. 
  // 즉, 맨 앞에 삽입하게 된다.
  projectStatus.prepend(spinner);

  try {
    // 앞에서 저장한 주소는 사용자 GitHub 프로필 페이지 주소이고, 
    // 여기 주소는 저장소 목록을 가져오기 위한 API 주소라서 목적이 달라요.
    // fetch(...): 괄호 안 URL로 HTTP 요청을 보냅니다.
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(githubUsername)}/repos?sort=updated&per_page=12`
    );
//repos?sort=updated&per_page=12는 GitHub API 주소의 일부로, 저장소 목록을 어떤 기준으로 가져올지 정합니다.
// repos: 사용자의 저장소 목록을 요청합니다.
// ?: 뒤에 요청 옵션(쿼리 매개변수)이 시작된다는 표시입니다.
// sort=updated: 최근 업데이트된 저장소부터 정렬합니다.
// &: 옵션을 이어 붙입니다.
// per_page=12: 응답 한 페이지에 최대 12개를 요청합니다.
// 즉, **“최근 업데이트 순으로 저장소를 최대 12개 가져와 줘”**라는 뜻입니다.

    if (!response.ok) {
      if (response.status === 403) {
        // throw는 오류를 발생시키고 현재 실행 흐름을 중단하는 JavaScript 명령어입니다.
        throw new Error("GitHub API 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요.");
      }
      if (response.status === 404) {
        throw new Error("GitHub 사용자를 찾을 수 없습니다. 사용자 이름을 확인해 주세요.");
      }
      throw new Error(`프로젝트를 불러오지 못했습니다. (HTTP ${response.status})`);
    }

    const repositories = await response.json();
    // GitHub API가 저장소 정보가 담긴 JSON 응답을 보내고,
    // response.json()이 그 내용을 JavaScript 값으로 변환합니다. 
    // 그 값은 배열일 수도 있고, 객체·문자열·숫자일 수도 있어요.
    // 그런데 지금의 경우에는 변환된 값이 저장소 객체들의 배열의 형태가 된다.
    // await는 JSON 변환이 끝날 때까지 기다립니다.
    // 1. 포크 저장소 제외
    // .filter()는 배열의 항목을 원래 순서대로 하나씩 조건(함수)에 전달합니다.
    // .filter(조건)으로 조건이 참이면 통과인데,
    // 조건에 화살표 함수가 넣어져 있음. 입력 => 출력
    // 예
    // [
    //   { name: "내 프로젝트", fork: false },
    //   { name: "복사한 프로젝트", fork: true }
    // ]
    // !repo.fork: repo.fork가 false이면 true가 되어 통과시킵니다. fork가 true이면 제외합니다.
    // repo.fork는 해당 저장소가 포크인지 나타내는 값으로 다른 사람의 저장소를 내 계정으로 복사했는지 확인
    const publicRepositories = repositories.filter((repo) => !repo.fork);
    STATE.repositories = publicRepositories;

    if (publicRepositories.length === 0) {
      STATE.projectsStatus = "empty";
      showProjectStatus("표시할 프로젝트가 없습니다.", "empty");
      return;
    }

    // map은 원래 배열을 바꾸지 않고, 변환된 새 배열을 반환합니다.
    // 즉, A.map(f)는 배열 A의 각 요소를 순서대로 함수 f에 넣고, 각 함수 실행 결과를 모아 새 배열로 반환합니다.
    // const A = [1, 2, 3];
    // const B = A.map((x) => x * 2);
    // B는 [2, 4, 6] 
    const cards = publicRepositories.map(createProjectCard); // 2. 남은 저장소를 카드 DOM으로 변환
    STATE.projectsStatus = "success";
    // ...는 배열의 요소들을 하나씩 펼치는(spread) 문법입니다.
    // 예를 들어 cards가 [카드1, 카드2]라면, 호출은 다음처럼 됩니다.
    //     projectGrid.replaceChildren(...cards);
    //     projectGrid.replaceChildren(카드1, 카드2);
    // replaceChildren이 projectGrid의 기존 내용을 지우고, 만들어 둔 카드들을 자식 요소로 넣습니다. 
    projectGrid.replaceChildren(...cards);
    projectStatus.hidden = true;
    projectGrid.querySelectorAll(".reveal").forEach((card) => observer.observe(card));
  } catch (error) {
    STATE.projectsStatus = "error";
    showProjectStatus(error.message || "프로젝트를 불러올 수 없습니다.", "error");
    retryButton.hidden = false;
  }
}

// 클릭했을 때 loadGitHubProjects를 실행하도록 등록합니다. 
// 여기서는 ()가 없으므로 함수를 지금 실행하는 게 아니라, 함수 자체를 클릭 이벤트에 넘깁니다.
// 따라서 처음에는 아래의 loadGitHubProjects()로 페이지 로드로 실행되고, 
// 불러오기에 실패해 재시도 버튼이 표시되면 
// 사용자가 클릭해서 다시 실행할 수 있어요.
retryButton.addEventListener("click", loadGitHubProjects);
loadGitHubProjects();

// 6. 문의 폼: 입력값 검증 후 실제 전송 대신 데모 성공 상태를 표시합니다.
const validationRules = {
  name: (value) => value.trim() ? "" : "이름을 입력해 주세요.",
  email: (value) => {
    if (!value.trim()) return "이메일을 입력해 주세요.";
    // .test(value): value가 이 패턴에 맞으면 true, 아니면 false
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "올바른 이메일 형식으로 입력해 주세요.";
  },
  message: (value) => value.trim() ? "" : "메시지를 입력해 주세요."
};

function validateField(fieldName) {
  const field = contactForm.elements[fieldName];
  //  <input name="email">
  // fieldName이 "email"일 때,
  //  contactForm.elements[fieldName]
  // 는 위 <input> 요소를 가져옵니다. 그래서 이후에 field.value로 입력된 이메일 값을 읽을 수 있어요.
  const errorElement = document.querySelector(`#${fieldName}-error`);
  // validationRules[fieldName]은 객체에서 fieldName에 해당하는 함수를 꺼내고, 
  // 바로 뒤의 ()가 그 함수를 실행해요. 
  const errorMessage = validationRules[fieldName](field.value);
  STATE.formErrors[fieldName] = errorMessage;
  errorElement.textContent = STATE.formErrors[fieldName];
  field.classList.toggle("invalid", Boolean(errorMessage));
  // toggle("invalid", true): invalid 클래스 추가
  // toggle("invalid", false): invalid 클래스 제거
  // Boolean(errorMessage): 오류 메시지가 있으면 true, 빈 문자열이면 false
  field.setAttribute("aria-invalid", String(Boolean(errorMessage)));
  // 오류 메시지가 있으면 "true", 없으면 "false"가 됩니다. 
  // 그래서 결과적으로 오류가 있을 때는:  
  //  aria-invalid="true" 추가 됨
  return !errorMessage;
}


// Object는 자바스크립트에 내장된 도구이고, 
// 그 도구의 keys() 메서드에 대상으로 삼을 객체(validationRules)를 전달하는 형태입니다.
// Object.keys(validationRules)는 validationRules 객체의 키 이름만 배열로 가져와요.
Object.keys(validationRules).forEach((fieldName) => {
  contactForm.elements[fieldName].addEventListener("input", () => validateField(fieldName));
  // "input": 입력란에 글자를 입력하거나 지우는 등 값이 바뀔 때 발생하는 이벤트예요.
  // 예를 들어 이메일 입력란에 abc를 입력하면 브라우저가 입력 요소의 value를 "abc"로 갱신하고, 
  // "input" 이벤트가 발생해요. 그때 validateField("email")이 실행되어 최신 field.value를 검사합니다.
});

contactForm.addEventListener("submit", (event) => {
  // event.preventDefault()는 폼 제출 이벤트의 브라우저 기본 동작을 막는 코드예요.
  // 보통 폼을 제출하면 브라우저가 페이지를 새로고침하거나 서버로 이동하는데,
  // 여기서는 그 동작을 막고 자바스크립트로 입력값을 검사한 뒤 화면에 결과를 표시하려는 거예요.
  event.preventDefault();
  const isValid = Object.keys(validationRules).map(validateField).every(Boolean);
  // .map(f)은 배열의 각 항목에 f를 실행하고, 각 실행 결과를 모아 새 배열을 만드는 메서드예요
  // .every(f)는 배열의 모든 항목이 f를 통과하는지 확인해요.
  // 전부 통과하면 true, 하나라도 아니면 false를 반환합니다.
  // 그런데 왜 둘다 함수 뒤에 ()없나?
  // ()가 없는 이유는 지금 실행하는 게 아니라 함수 자체를 .map() .every()에 전달하기 때문이에요.
  // .map() .every()가 배열의 각 값을 validateField Boolean 함수에 넣어 실행합니다
  // validateFiel(), Boolean()처럼 쓰면 배열의 각 항목을 검사하는 게 아니라,
  // Boolean을 즉시 한 번 실행해 그 결과를 .every()에 넘기게 돼요.
  const feedback = document.querySelector("#form-feedback");

  if (!isValid) {
    feedback.textContent = "입력 내용을 확인해 주세요.";
    return;
  }

  const formData = new FormData(contactForm);
  // new FormData(contactForm)는 폼 안의 입력값들을 모아 이름-값 쌍으로 된 FormData 객체를 만들어요.
  // 예를 들어 폼에 name="name"인 입력란에 민지가 들어 있다면, 그 데이터에서 "name" 키로 "민지" 값을 꺼낼 수 있어요. 
  // 정확히는 일반 객체나 배열로 저장되는 게 아니라, 브라우저의 FormData라는 별도 객체(아래 예시 참고)예요. 
  //    name    → "민지"
  //    email   → "a@example.com"
  //    message → "안녕하세요"
  // 그래서 formData.get("name")으로 특정 값을 가져오거나, 
  // formData.entries()로 항목을 하나씩 순회할 수 있어요.
  // 그 안의 값을 ["name", "민지"], ["email", "a@example.com"]처럼 키-값 쌍으로 꺼내요.
  // Object.fromEntries(formData.entries())는
  // 그 쌍들을 일반 객체인 { name: "민지", email: "a@example.com" }로 변환해요.
  // const { name }은 오른쪽의 객체에서 name 속성값을 꺼내 name이라는 변수에 담는 객체 구조 분해 문법이에요
  //   const data = Object.fromEntries(formData.entries());
  //   const name = data.name;
  // 위의 것과 같음
  const { name } = Object.fromEntries(formData.entries());
  feedback.textContent = `${name}님, 입력이 확인되었습니다. 실제 이메일 전송 기능은 아직 연결되지 않았습니다.`;
  contactForm.reset();
  Object.keys(validationRules).forEach((fieldName) => {
    document.querySelector(`#${fieldName}-error`).textContent = "";
    contactForm.elements[fieldName].classList.remove("invalid");
    contactForm.elements[fieldName].setAttribute("aria-invalid", "false");
  });
});
