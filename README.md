# 나를 소개하는 웹페이지

순수 HTML, CSS, JavaScript로 만든 반응형 개인 포트폴리오입니다. 외부 프레임워크 없이 DOM 조작, 이벤트 처리, 비동기 API 호출을 연습할 수 있도록 구성했습니다.

## 1. 실행 방법

1. 이 폴더를 VS Code로 엽니다.
2. `js/config.js` 파일을 엽니다.
3. `YOUR_GITHUB_USERNAME`을 본인의 GitHub 아이디로 바꿉니다.
4. VS Code의 Live Server 확장 프로그램으로 `index.html`을 실행합니다.

예시:

```js
const GITHUB_USERNAME = "octocat";
```

GitHub 아이디를 설정하지 않아도 나머지 페이지 기능은 실행됩니다. 이 경우 Projects 영역에 설정 안내가 표시됩니다.

## 2. 폴더 구조

```text
my-introduction-website/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── config.js
│   └── main.js
└── images/
    └── profile.svg
```

## 3. 구현 기능

- 시맨틱 HTML: `header`, `nav`, `main`, `section`, `article`, `footer`
- 반응형 레이아웃: 모바일 우선, 768px / 1024px 구간 적용
- Flexbox: 상단 내비게이션과 정렬
- Grid: 기술 카드와 GitHub 프로젝트 카드
- 모바일 햄버거 메뉴: `classList.toggle()`
- 부드러운 앵커 스크롤: CSS `scroll-behavior`
- 스크롤 상단 버튼: 300px 이상에서 표시
- 내비게이션 배경 변경: 60px 이상에서 적용
- 다크 모드: `data-theme`와 `localStorage`로 설정 유지
- 스크롤 애니메이션: `IntersectionObserver`, threshold 0.2
- 문의 폼: 필수값 및 이메일 형식 검증
- GitHub API: `fetch`, `async/await`, `try/catch`
- API 상태: 로딩 / 성공 / 에러 / 빈 상태
- ES6+: `const`, `let`, 화살표 함수, 구조분해 할당, 템플릿 리터럴, `map`, `filter`, `forEach`

## 4. 과제 기준에 맞춘 동작 기준

| 기능 | 기준 |
|---|---:|
| 상단 내비게이션 배경 변경 | 스크롤 60px 이상 |
| 맨 위로 버튼 표시 | 스크롤 300px 이상 |
| 스크롤 애니메이션 | IntersectionObserver threshold 0.2 |
| 태블릿 레이아웃 | 768px |
| 데스크톱 레이아웃 | 1024px |
| GitHub 저장소 | 공개 저장소 중 포크가 아닌 최근 업데이트 12개 |

GitHub API는 인증 없이 사용할 경우 시간당 요청 횟수 제한이 있습니다. 반복 새로고침을 피하고, 403 오류가 발생하면 잠시 기다린 뒤 다시 시도하세요.

## 5. 수정해야 할 개인 정보

- `js/config.js`: GitHub 아이디
- `index.html`: 자기소개 문장, 관심 분야, 표시 이름 및 소셜 링크
- `images/profile.svg`: 원하는 프로필 이미지로 교체 가능
- `README.md`: 본인 프로젝트 설명과 실제 배포 URL

현재 페이지의 소개 문구는 수정 가능한 예시 문안입니다. 본인의 실제 경험과 관심사에 맞게 고쳐서 사용하세요.

## 6. GitHub Pages 배포

1. GitHub에 새 저장소를 만듭니다.
2. 이 폴더 안의 파일을 저장소 최상위(root)에 업로드하거나 push 합니다.
3. GitHub 저장소의 **Settings → Pages**로 이동합니다.
4. **Deploy from a branch**를 선택합니다.
5. Branch는 `main`, 폴더는 `/ (root)`를 선택하고 Save를 누릅니다.
6. 배포가 완료되면 표시되는 URL로 접속해 확인합니다.

배포 URL 예시 형식: `https://본인아이디.github.io/저장소이름/`

## 7. 문의 폼 안내

현재 문의 폼은 브라우저에서 입력값을 검증하고 성공 안내를 표시하는 프론트엔드 데모입니다. 서버나 이메일 전송 서비스와 연결되어 있지 않으므로 실제 메시지는 전송되지 않습니다. 실제 전송이 필요하면 Formspree 또는 EmailJS 등을 별도로 연동해야 합니다.

## 8. 과제 제출 전 확인

- [ ] GitHub 아이디를 설정했다.
- [ ] About 문장을 내 소개로 수정했다.
- [ ] 데스크톱과 모바일 화면을 확인했다.
- [ ] 다크 모드 전환 후 새로고침해도 설정이 유지된다.
- [ ] 모바일 메뉴가 열리고 닫힌다.
- [ ] GitHub 프로젝트가 표시되거나 적절한 상태 안내가 나온다.
- [ ] 폼의 빈 값과 잘못된 이메일이 검증된다.
- [ ] GitHub Pages 배포 URL을 README에 기록했다.
- [ ] 데스크톱 / 모바일 / 다크 모드 스크린샷을 README 또는 제출 자료에 추가했다.
