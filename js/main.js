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

// 4. Intersection Observer: 화면에 들어온 섹션을 보여줍니다.
const observer = new IntersectionObserver((entries, currentObserver) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

// 5. GitHub API: 로딩 -> 성공/빈 상태 또는 에러 상태로 화면을 전환합니다.
const githubUsername = typeof GITHUB_USERNAME !== "undefined" ? GITHUB_USERNAME.trim() : "";
const githubProfileUrl = githubUsername && githubUsername !== "YOUR_GITHUB_USERNAME"
  ? `https://github.com/${encodeURIComponent(githubUsername)}`
  : "https://github.com/";

document.querySelector("#github-profile-link").href = githubProfileUrl;
document.querySelector("#footer-github-link").href = githubProfileUrl;

function showProjectStatus(message, type = "info") {
  projectStatus.hidden = false;
  projectStatus.className = `project-status ${type}`;
  projectStatus.replaceChildren(document.createTextNode(message));
}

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

async function loadGitHubProjects() {
  projectGrid.replaceChildren();
  retryButton.hidden = true;
  STATE.projectsStatus = "loading";

  if (!githubUsername || githubUsername === "YOUR_GITHUB_USERNAME") {
    showProjectStatus("GitHub 사용자 이름을 설정하면 저장소 목록이 여기에 표시됩니다.");
    return;
  }

  showProjectStatus("GitHub 프로젝트를 불러오는 중...");
  const spinner = document.createElement("span");
  spinner.className = "spinner";
  projectStatus.prepend(spinner);

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(githubUsername)}/repos?sort=updated&per_page=12`
    );

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error("GitHub API 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요.");
      }
      if (response.status === 404) {
        throw new Error("GitHub 사용자를 찾을 수 없습니다. 사용자 이름을 확인해 주세요.");
      }
      throw new Error(`프로젝트를 불러오지 못했습니다. (HTTP ${response.status})`);
    }

    const repositories = await response.json();
    const publicRepositories = repositories.filter((repo) => !repo.fork); // 1. 포크 저장소 제외
    STATE.repositories = publicRepositories;

    if (publicRepositories.length === 0) {
      STATE.projectsStatus = "empty";
      showProjectStatus("표시할 프로젝트가 없습니다.", "empty");
      return;
    }

    const cards = publicRepositories.map(createProjectCard); // 2. 남은 저장소를 카드 DOM으로 변환
    STATE.projectsStatus = "success";
    projectGrid.replaceChildren(...cards);
    projectStatus.hidden = true;
    projectGrid.querySelectorAll(".reveal").forEach((card) => observer.observe(card));
  } catch (error) {
    STATE.projectsStatus = "error";
    showProjectStatus(error.message || "프로젝트를 불러올 수 없습니다.", "error");
    retryButton.hidden = false;
  }
}

retryButton.addEventListener("click", loadGitHubProjects);
loadGitHubProjects();

// 6. 문의 폼: 입력값 검증 후 실제 전송 대신 데모 성공 상태를 표시합니다.
const validationRules = {
  name: (value) => value.trim() ? "" : "이름을 입력해 주세요.",
  email: (value) => {
    if (!value.trim()) return "이메일을 입력해 주세요.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "올바른 이메일 형식으로 입력해 주세요.";
  },
  message: (value) => value.trim() ? "" : "메시지를 입력해 주세요."
};

function validateField(fieldName) {
  const field = contactForm.elements[fieldName];
  const errorElement = document.querySelector(`#${fieldName}-error`);
  const errorMessage = validationRules[fieldName](field.value);
  STATE.formErrors[fieldName] = errorMessage;
  errorElement.textContent = STATE.formErrors[fieldName];
  field.classList.toggle("invalid", Boolean(errorMessage));
  field.setAttribute("aria-invalid", String(Boolean(errorMessage)));
  return !errorMessage;
}

Object.keys(validationRules).forEach((fieldName) => {
  contactForm.elements[fieldName].addEventListener("input", () => validateField(fieldName));
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const isValid = Object.keys(validationRules).map(validateField).every(Boolean);
  const feedback = document.querySelector("#form-feedback");

  if (!isValid) {
    feedback.textContent = "입력 내용을 확인해 주세요.";
    return;
  }

  const formData = new FormData(contactForm);
  const { name } = Object.fromEntries(formData.entries());
  feedback.textContent = `${name}님, 입력이 확인되었습니다. 실제 이메일 전송 기능은 아직 연결되지 않았습니다.`;
  contactForm.reset();
  Object.keys(validationRules).forEach((fieldName) => {
    document.querySelector(`#${fieldName}-error`).textContent = "";
    contactForm.elements[fieldName].classList.remove("invalid");
    contactForm.elements[fieldName].setAttribute("aria-invalid", "false");
  });
});
