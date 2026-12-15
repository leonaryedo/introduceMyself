// 필요한 HTML 요소를 먼저 선택합니다.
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

// STATE는 화면에 영향을 주는 현재 값을 한곳에서 관리합니다.
// 이벤트 핸들러는 STATE를 변경하고, render 함수는 STATE를 DOM에 반영합니다.
const STATE = {
  theme: localStorage.getItem("portfolio-theme") || "light",
  menuOpen: false,
  scrollY: window.scrollY,
  projectsStatus: "idle", // idle | loading | success | empty | error
  repositories: [],
  formErrors: { name: "", email: "", message: "" }
};

// 테마 상태 -> html 요소의 클래스 -> CSS 변수 변경 순서로 화면을 갱신합니다.
function renderTheme() {
  const isDark = STATE.theme === "dark";
  document.documentElement.classList.toggle("theme-dark", isDark);
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
}

renderTheme();

// addEventListener를 쓰면 HTML 구조와 동작 코드를 분리할 수 있고,
// 같은 요소에 이벤트를 여러 개 등록하거나 제거하기 쉬워 유지보수에 유리합니다.
themeToggle.addEventListener("click", () => {
  STATE.theme = STATE.theme === "dark" ? "light" : "dark"; // 상태 변경
  localStorage.setItem("portfolio-theme", STATE.theme); // 새로고침 후 복원할 값 저장
  renderTheme(); // 화면 업데이트
});

// 2. 모바일 메뉴: 버튼 클릭 -> active 클래스 변경 -> 메뉴 표시/숨김.
function renderMenu() {
  navMenu.classList.toggle("active", STATE.menuOpen);
  menuToggle.classList.toggle("active", STATE.menuOpen);
  menuToggle.setAttribute("aria-expanded", String(STATE.menuOpen));
  menuToggle.setAttribute("aria-label", STATE.menuOpen ? "메뉴 닫기" : "메뉴 열기");
}

menuToggle.addEventListener("click", () => {
  STATE.menuOpen = !STATE.menuOpen; // 클릭할 때 메뉴 상태를 반전
  renderMenu();
});

navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    STATE.menuOpen = false;
    renderMenu();
  });
});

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
