# Changelog

## 1.13.0

### Minor Changes

- [#356](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/356) [`6cece8a`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/6cece8a70ecc0d24aa9280c00ef48f76d7607ecb) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): 기본 OG 이미지를 README 배너와 같은 디자인으로 교체
  
  흰 배경에 두 줄 제목과 설명을 두던 이미지를, 파란 그라데이션에 아바타와 한 줄 제목을 둔 이미지로 바꿨어요.
  글마다 만드는 OG 카드는 그대로예요.

### Patch Changes

- [#349](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/349) [`db3e2c0`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/db3e2c0d2bb209fa187ee0d18eb5ce472b624f86) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(core): knip export 검사 적용과 미사용 코드 제거
  
  knip이 미사용 export를 검사하지 않아, 자기 테스트에서만 쓰이는 ButtonGroup과 Separator가 남아 있었어요.
  제외 설정을 지우고, 검사에 걸린 컴포넌트·의존성·배럴 export를 정리했어요.

## 1.12.6

### Patch Changes

- [#329](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/329) [`9a43c05`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/9a43c057c19f8a17e0ba7a65be59b5fff09b3468) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(core): 오류 화면의 다시 시도 동작 수정과 전역 오류 화면 추가
  
  다시 시도를 눌러도 데이터를 다시 가져오지 않아 일시적인 오류가 복구되지 않을 수 있었어요.
  버튼이 데이터까지 다시 가져오게 하고, 루트 레이아웃에서 난 오류도 같은 화면으로 안내해요.

## 1.12.5

### Patch Changes

- [#321](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/321) [`624ff5b`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/624ff5bebe857ae4a89d1e11d3b5383057a68307) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - build(deps): clsx·tailwind-merge를 cn 패키지로 교체
  
  shadcn이 배포하는 cn 패키지가 두 라이브러리의 역할을 의존성 없이 대신해요. shadcn 레지스트리 컴포넌트처럼 cn을 패키지에서 직접 가져오도록 바꾸고 공용 유틸의 래퍼를 제거했어요. clsx는 class-variance-authority의 의존성으로만 남아요.

- [#319](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/319) [`f5358eb`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/f5358ebf359fee28529afde6ef4377ac9dec3a62) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 글 검색 실패 시 다시 시도 버튼 추가
  
  글 목록을 불러오지 못하면 검색창을 닫았다가 다시 열어야 했어요.
  실패 문구 아래 버튼으로 바로 다시 불러올 수 있게 했어요.

## 1.12.4

### Patch Changes

- [#314](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/314) [`60a8f55`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/60a8f55a96200b4bcd61bd84e51cb12f661de859) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(core): 이미지 최적화 캐시 TTL을 31일로 확대
  
  Next 16 기본값인 4시간마다 Vercel이 원본을 다시 받아 재변환해서, 그 시점의 방문자는 느린 이미지를 받았어요.
  글 이미지는 Blob의 고정 경로에 올라가 바뀌지 않으므로 31일 동안 캐시해요.

- [#317](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/317) [`64ff7fa`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/64ff7fa01340e8adf8315a9643df95b15f6d2e31) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(core): 태그·발표 목록의 og:url이 홈을 가리키던 문제 수정
  
  루트 메타데이터에 홈 전용 값(canonical, og:url)이 있어서 openGraph를 따로 정의하지 않은 페이지가 홈 주소를 물려받았어요.
  루트에서 두 값을 빼고, 경로 하나로 canonical과 og:url을 같이 만드는 createPageMetadata를 홈·태그·발표 목록에 적용해요.

## 1.12.3

### Patch Changes

- [#310](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/310) [`b37d37e`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/b37d37e5d09dbed7217db0d3101c9c79706ec447) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 다음 글을 불러오지 못하면 요청을 반복하지 않도록 수정
  
  요청이 실패하면 자동 요청을 멈추고 "다시 시도" 버튼을 보여줘요.
  E2E에 요청 실패, 뒤로 가기, 브라우저 오류 검사를 추가했어요.

## 1.12.2

### Patch Changes

- [#286](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/286) [`dcbdf77`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/dcbdf7706114a9ac305bf4cd08447fceee487f94) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - build(deps): Dependabot 보안 알림 대응
  
  lockfile의 전이 의존성을 패치 버전으로 갱신했어요(fast-uri, js-yaml, svgo, browserslist, babel, semver, source-map-js, ws).
  부모가 취약 버전으로 범위를 묶은 css-what과 postcss-selector-parser는 overrides로 올렸어요.

- [#287](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/287) [`39be8b3`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/39be8b370c8fd1874102fe51420e349bb64985db) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - build(deps): 의존성 업데이트
  
  next 16.5, TanStack Query 5.108, lucide-react 1.94 등 직접 의존성을 최신 minor·patch로 올렸어요.
  next-mdx-remote-client 3, @changesets/changelog-github 2로 메이저 업데이트했고, Vite+는 1.11.1로 맞췄어요.

- [#282](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/282) [`43cba64`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/43cba645878efeaf040bb02818cff23a92fe150e) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(article): 곡선 계산·검색어 강조·태그 목록에 es-toolkit과 함수형 적용
  
  누적 변수를 바꿔 가던 루프를 sumBy·range·windowed, split, stringify로 바꿨어요.
  "전체" 없는 getArticleTagList를 내보내 쓰는 쪽의 id !== 'all' 조건을 없앴어요.

- [#284](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/284) [`cfdf395`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/cfdf395cbbcd5e0ca79047a81244ba190c79b04b) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - chore(deps,article): react-simplikit 1.0 업데이트와 댓글 가드에 useIsClient 적용
  
  useIntersectionObserver를 옵션 객체 하나로 받는 v1 시그니처에 맞췄어요.
  v2에서 없어질 useDebounce를 useDebouncedCallback으로 바꿨어요.
  댓글의 useSyncExternalStore 클라이언트 가드를 useIsClient로 바꿨어요.

## 1.12.1

### Patch Changes

- [#278](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/278) [`470a156`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/470a15682d58fff55fae88904aed563793571c9a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(config): React Compiler 적용

## 1.12.0

### Minor Changes

- [#271](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/271) [`1565b85`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/1565b8539f419abc13f4086dd5a921f3ebb0fc6a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(article): 썸네일 없는 글에 제목 OG 카드 추가
  
  썸네일이 없는 글은 openGraph를 덮어써서 공유 미리보기에 이미지가 없었어요.
  
  - /articles/[slug]/og에서 기본 OG와 같은 팔레트·아바타로 글 제목 카드를 만들고, 썸네일 없는 글의 og:image·twitter:image로 지정
  - 썸네일이 있는 글은 기존처럼 썸네일 URL을 그대로 사용
  - Satori가 <img>만 지원해서 이 라우트에서만 no-img-element 규칙을 끔

- [#272](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/272) [`b0776fa`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/b0776fa260a901c2661c8297948c679b1467b238) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(article): ⌘K 글 검색 추가
  
  글이 늘어 목록을 넘기며 찾기 어려워져 제목·설명·태그로 바로 찾을 수 있게 했어요.
  
  - 헤더 검색 버튼이나 ⌘K/Ctrl+K로 검색 서랍을 열고, 결과를 누르면 이동하면서 닫힘
  - 서랍을 처음 열 때 기존 글 목록 API로 전체 목록을 한 번 받아 클라이언트에서 필터링
  - LazyDrawer가 트리거를 누르지 않고 open으로 열 때도 서랍을 그리도록 수정
  - Header는 도메인을 import하지 않도록 search 슬롯으로 검색 버튼을 받음

- [#269](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/269) [`346236d`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/346236d186f36d94404c8e3369b3864e22dca024) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(article): RSS 피드, 구조화 데이터, 읽는 시간 추가
  
  구독할 방법이 없고 검색 결과에 글 정보가 드러나지 않아 함께 추가했어요.
  
  - /feed.xml에 RSS 2.0 피드를 만들고 홈·목록에 자동 발견 링크 추가
  - 글 상세에 BlogPosting JSON-LD 추가
  - 글 상세 날짜 옆에 읽는 시간 표시 (공백·코드 블록·링크 주소를 뺀 분당 500자)
  - 절대 URL용 SITE_URL을 공용 상수로 내보내고 sitemap에도 적용

### Patch Changes

- [#267](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/267) [`bc118e3`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/bc118e3b1663cbb4d27ec42e7c213078f28e85d0) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(core): 기본 OG 이미지를 아바타와 사이트 팔레트로 교체
  
  - 1536×1024 일러스트 대신 아바타 SVG와 사이트 색으로 1200×630 표준 비율 이미지를 새로 만들고 메타데이터 크기 수정

- [#275](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/275) [`ca1677f`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/ca1677f3f729f85a15246362797bd43ecd01f67d) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(seo): noindex 페이지의 홈 canonical 상속 제거
  
  오프라인 페이지와 404 페이지가 루트 metadata의 canonical('/')을 물려받아,
  noindex와 홈을 가리키는 canonical이 함께 나가던 문제를 고쳤어요.
  
  - offline, not-found metadata에 canonical: null을 지정해 상속을 끊음

- [#273](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/273) [`4edfaab`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/4edfaab0ffe54cb188731b200ff96e7f24797d8a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(article): 검색을 화면 가운데 검색 창으로 개편
  
  하단 서랍 대신 문서 사이트에서 익숙한 검색 창 형태로 바꿨어요.
  
  - 네이티브 dialog로 화면 위쪽에 창을 띄우고 배경을 흐리게 처리. ESC 버튼, Esc 키, 바깥 클릭으로 닫기
  - 열 때는 살짝 큰 크기에서 줄어들며 나타나고 닫을 때는 커지며 사라지는 0.3초 전환과 배경 페이드 적용
  - 검색어를 입력해야 결과를 보여 주고 제목·설명·태그에서 찾은 글자를 강조
  - 위·아래 화살표로 결과를 고르고 Enter로 이동 (한글 조합 중 입력은 무시)
  - 헤더 검색 버튼은 다른 헤더 버튼과 같은 아이콘 버튼으로 통일
  - 검색에만 쓰던 LazyDrawer의 autoFocus와 린트 예외 제거

## 1.11.0

### Minor Changes

- [#265](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/265) [`e9789c3`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/e9789c3af19c670ef464591ed613eaee97767484) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(pwa): 홈 화면 설치와 오프라인 폴백 지원
  
  블로그를 앱처럼 홈 화면에 설치하고, 연결이 끊겨도 읽었던 글은 다시 열 수 있게 했어요.
  
  - manifest와 192·512·maskable 아이콘, 라이트·다크 theme-color 추가
  - 직접 쓴 서비스 워커로 페이지는 네트워크 우선, `/_next/static`은 캐시 우선으로 저장
  - 캐시에 없는 페이지는 오프라인 안내 페이지(/offline)로 대신 보여 줌
  - 서비스 워커는 프로덕션에서만 등록하고 /sw.js는 캐시하지 않게 헤더 지정

## 1.10.3

### Patch Changes

- [#257](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/257) [`aa2e09e`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/aa2e09ec41444ba6c671a08159575c72fbd8eb0a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(core): 애플 터치 아이콘 404와 Server Action 탐색 요청 경고 해소
  
  Vercel 로그에 iOS 기기의 /apple-touch-icon.png 404와, 봇이 Server Action을 찔러 보는 요청의 경고가 반복해서 남았어요.
  
  - 아바타로 만든 180×180 애플 터치 아이콘을 추가하고 메타데이터에 연결
  - Server Action을 쓰지 않으므로 next-action 헤더가 붙은 요청을 Vercel 방화벽에서 거부

## 1.10.2

### Patch Changes

- [#251](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/251) [`5a7e509`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/5a7e509b9e201fa7b684662e1024228d153dedd6) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 노션 글 제목·설명·슬러그 잘림과 빈 썸네일 값 수정
  
  - 서식이 섞여 rich text가 여러 조각으로 나뉘면 첫 조각만 읽던 것을 모두 이어 붙이도록 수정
  - 썸네일이 없는 글의 thumbnailImageUrl을 빈 문자열 대신 undefined로 통일

- [#252](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/252) [`054f21d`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/054f21d080e12ae7cd8a5f39adea3b1694739b46) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 글이 100개를 넘으면 사이트맵에서 빠지는 문제 수정
  
  사이트맵이 글 목록을 100개까지만 읽어서 그 뒤의 글이 빠졌어요.
  상한을 없애고, 태그 집계의 1000개 상한도 같은 방식으로 맞췄어요.

- [#250](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/250) [`40abd2e`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/40abd2e85336a18a8bdfb49e1818b2e6eebefdb9) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(shared): 시스템 다크 모드에서 테마 버튼이 첫 클릭에 반응하지 않는 문제 수정
  
  저장된 테마 값(system)을 기준으로 전환해서, OS가 다크 모드면 첫 클릭이 system → dark로 바뀌어 화면이 그대로였어요.
  실제 적용된 테마(resolvedTheme)를 기준으로 전환하도록 바꿨어요.

## 1.10.1

### Patch Changes

- [#247](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/247) [`1df3064`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/1df3064e1bbe78f725365e56cbbad11d01e0b934) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(shared): 프로필 직함을 Frontend Engineer로 변경
  
  프로필 카드에 표시되는 직함을 Frontend Developer에서 Frontend Engineer로 바꿔요.

## 1.10.0

### Minor Changes

- [#229](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/229) [`8844def`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/8844def24bcdec44fddecf7edbc17afc1004222f) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(article): 홈 정적 렌더링 전환과 태그 경로 분리
  
  홈이 태그·정렬 쿼리를 서버에서 읽어 요청마다 렌더링됐어요.
  
  - 홈은 쿼리를 읽지 않고 1시간 주기로 재생성
  - 태그 필터를 /tags/[tag] 경로로 옮기고 태그별 페이지를 미리 생성
  - 기존 /?tag= 링크는 /tags/[tag]로 리다이렉트
  - 정렬 기능과 쓰는 곳이 없어진 Select 컴포넌트, @radix-ui/react-select 제거

### Patch Changes

- [#233](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/233) [`d848e3c`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/d848e3c68a1a79d2e1981a37212185bec7f2db8b) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(shared): 서랍 트리거에 호버·터치·포커스 시 vaul 미리 받기 추가
  
  서랍을 처음 열 때 vaul 청크를 받는 동안 열림이 늦었어요.
  트리거에 포인터가 닿거나 포커스가 가면 청크를 미리 받아요.

- [#230](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/230) [`f981616`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/f9816167b57b9abf087e4efc98930b8db191a513) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(shared,article): 서랍을 열 때만 vaul을 불러오도록 지연 로드 적용
  
  헤더 모바일 메뉴와 목차 서랍에만 쓰는 vaul이 데스크톱을 포함한 모든 페이지의 첫 로드 JS에 실렸어요.
  
  - 처음 열 때 vaul 청크를 받는 LazyDrawer 추가
  - 헤더 메뉴와 목차 서랍을 LazyDrawer로 전환
  - vaul이 첫 로드에 다시 실리지 않도록 Drawer export를 shared index에서 제외
  - 첫 로드 JS가 gzip 194.0KB에서 178.1KB로 감소

- [#238](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/238) [`daa1408`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/daa1408fd209ff319c1d8ce95720a4bcd2a87a74) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 노션 요청 제한 시 재시도를 지수 백오프로 강화
  
  여러 빌드가 동시에 노션을 호출하면 429가 이어졌고, 같은 간격으로 세 번만 재시도해 빌드가 실패했어요.
  
  - 재시도 횟수를 3회에서 4회로 늘림
  - 기다리는 시간을 재시도마다 두 배로 늘리되 한 번에 최대 10초로 제한해, 노션 클라이언트의 요청 타임아웃(60초) 안에 끝나게 함
  - 최대 1초의 무작위 값을 더해 재시도가 한꺼번에 몰리지 않게 함

- [#243](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/243) [`abab948`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/abab9482e3c068985f313bff806d0023ed9f8d8e) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 노션 요청 제한으로 빌드가 실패하는 원인 해소
  
  빌드가 겹치면 노션이 429와 함께 15초 뒤에 다시 요청하라고 답했는데, 재시도 대기를 10초로 제한해 둔 탓에 그보다 일찍 다시 요청해 계속 실패했어요.
  
  - 글 상세가 글마다 노션 데이터베이스를 조회하지 않고, 받아 둔 글 목록에서 찾도록 변경
  - 재시도가 노션이 알려 준 시간(최대 30초)만큼은 기다리고, 그 두 배까지 무작위로 늘려 한꺼번에 몰리지 않게 함
  - 재시도를 기다릴 수 있도록 노션 클라이언트의 요청 타임아웃을 270초로, 페이지 생성 타임아웃을 600초로 늘림

- [#241](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/241) [`bf9df79`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/bf9df79e2d15e6cbead77bea1334748851731220) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(shared): React Doctor 경고 정리
  
  React Doctor 전체 검사에서 경고 9건이 나왔어요.
  
  - 테마 토글 아이콘의 transition-all을 실제로 바뀌는 transform만 전환하도록 변경
  - NEXT_PUBLIC_SITE_URL이 없거나 잘못되면 원인을 알려 주는 에러로 실패하도록 검사 추가
  - shadcn 관례상 컴포넌트와 variants를 함께 내보내므로 only-export-components 규칙 끄기

- [#234](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/234) [`bb5a436`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/bb5a436db4441db75484675c04e154542a242018) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(article): 무한스크롤과 코드 복사 버튼에 react-simplikit 훅 적용
  
  이미 쓰고 있는 react-simplikit으로 대체할 수 있는 코드와 의존성이 남아 있었어요.
  
  - 무한스크롤 감지를 useIntersectionObserver로 바꾸고 react-intersection-observer 제거
  - 코드 복사 버튼의 직접 관리하던 타이머를 useDebounce로 대체

- [#232](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/232) [`92ae5ae`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/92ae5aef73f82473640aa0b8b7a174e6af8f0c2f) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(article): 글 본문과 목차를 한 번의 MDX 컴파일로 생성
  
  글 상세가 목차를 뽑으려고 본문 MDX를 한 번 더 컴파일했어요.
  
  - 본문 요소와 목차를 함께 돌려주는 renderArticleMDX로 CustomMDX 대체
  - 목차 추출용 compile 호출 제거
  - 목차용 컴파일에만 걸려 화면 결과에 영향이 없던 rehype-sanitize 제거

- [#244](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/244) [`49cff5b`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/49cff5b3464accf9ece9d7dbda1986bb62c7ff88) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(article): sitemap에 태그 페이지 추가
  
  태그별 글 목록을 `/tags/[tag]` 페이지로 옮겼지만 sitemap에는 빠져 있어 검색 엔진이 찾기 어려웠어요.
  
  fix(article): 태그 페이지의 canonical을 자기 주소로 수정
  
  태그 페이지가 루트 메타데이터의 canonical(`/`)을 그대로 물려받아, 검색 엔진에 홈의 중복 페이지로 알리고 있었어요.

- [#245](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/245) [`b7dc465`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/b7dc4655b43edfb2deccf74a3bf564b9d6ea359d) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(article): 태그 주소를 소문자·하이픈으로 변경
  
  노션 태그 이름을 그대로 주소에 써서 `/tags/Code%20Review`, `/tags/shadcn%2Fui`처럼 대문자와 인코딩된 문자가 보였어요. `/tags/code-review`, `/tags/shadcn-ui`처럼 바꾸고, 예전 `/?tag=` 주소는 새 주소로 옮겨 줘요.

- [#227](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/227) [`14465e8`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/14465e83781f08c00d3ec120beac87f4fd9e844f) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(core): 렌더 차단 CSS 제거와 폰트·이미지 로딩 최적화
  
  모든 페이지가 외부 이모지 폰트 CSS와 2MB Pretendard 폰트를 기다린 뒤에야 첫 화면을 그렸어요.
  
  - 외부 이모지 폰트 stylesheet를 지우고 @font-face를 로컬 CSS로 옮겨 font-display: swap 적용
  - Pretendard를 unicode-range로 나뉜 dynamic subset으로 교체하고 preload 제거
  - 우선 로드하는 썸네일을 LCP 후보 한 장으로 줄이고 priority 대신 fetchPriority 사용
  - 본문 이미지 크기를 못 구하면 16:9로 높이를 예약
  - /api/articles 응답에 CDN 캐시 헤더 추가

- [#231](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/231) [`c7d3feb`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/c7d3febe3b1e37eef441ffbdaf08fafe82062819) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(article,author): YouTube 영상을 재생 버튼 클릭 시 로드하도록 변경
  
  Talk 상세는 첫 화면에 iframe이 있어 페이지를 열자마자 YouTube 플레이어가 로드됐어요.
  
  - 썸네일과 재생 버튼을 먼저 보여 주고, 누르면 자동 재생 iframe으로 교체
  - Talk 상세는 기존 썸네일을 우선 로드 이미지로 사용
  - 글 본문 영상은 항상 존재하는 hqdefault 썸네일 사용

## 1.9.2

### Patch Changes

- [#224](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/224) [`556f49f`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/556f49f417e4af856f03c6a663e6e37c7765fa9d) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - refactor(article): 태그 집계와 재시도 대기에 es-toolkit 적용
  
  태그 개수를 셀 때 reduce 안에서 누적 객체를 직접 바꾸던 코드를 es-toolkit의 countBy로 바꿨어요.
  fetchWithRetry의 직접 만든 sleep 함수도 es-toolkit의 delay로 바꿨어요.

## 1.9.1

### Patch Changes

- [#222](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/222) [`0d40952`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/0d40952e40d3841a237a00c4272ac3c03df62867) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(author): SSAFYnale 발표 회고 링크를 바뀐 글 slug로 수정
  
  SSAFYnale 2024·2025 회고 글의 slug가 2024-ssafynale, 2025-ssafynale로 돌아가면서 발표 상세의 회고 링크가 없는 글을 가리켰어요.
  retrospectiveSlug를 새 slug로 맞췄어요.

## 1.9.0

### Minor Changes

- [#211](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/211) [`a202496`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a202496c41a95179a97a9b339f4ea73865ee5105) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(author): 발표 상세 페이지 추가
  
  발표마다 공유할 수 있는 상세 페이지(/talks/[slug])를 만들고 영상, 회고 링크, OG 미리보기를 넣었어요.
  발표 목록은 바로 재생하는 대신 썸네일 카드로 상세 페이지에 이동하게 바꾸고 최신순으로 정렬했어요.
  영상이 아직 공개되지 않은 SSAFYnale 2024, 2025 발표도 추가했어요.

### Patch Changes

- [#214](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/214) [`c99eef8`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/c99eef853f7d98770c1bc7a18a1a72f01e1df519) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(article): 글 본문 이미지를 next/image로 최적화
  
  본문 이미지를 next/image로 렌더링해 AVIF·WebP 변환과 화면 크기별 srcset을 적용했어요.
  서버에서 이미지 크기를 읽어 width/height를 지정해 로딩 중 레이아웃이 밀리지 않게 했어요.
  스크린샷 가독성을 위해 본문 이미지 품질을 85로 올리고, 최적화 허용 호스트를 한 곳에서 관리하도록 했어요.

- [#217](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/217) [`a539fcb`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a539fcbfb02d4489d9d2507c2f84a7a65a9e9a97) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(shared): 뱃지 색상과 크기 조정
  
  뱃지 글자를 13px로 키우고 좌우 여백과 뱃지 사이 간격을 넓혀 태그가 더 잘 읽히게 했어요.
  회색 뱃지는 글자색을 한 단계 연하게, 파란 뱃지는 전용 연한 배경색을 써서 본문과 구분되게 했어요.

- [#213](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/213) [`28a7e32`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/28a7e32f871cf673bfd343e2fe356016d0e0d968) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(shared): 페이지 진입·스크롤 fade 애니메이션 제거
  
  글과 발표 페이지에 처음 들어올 때의 fade-in과 스크롤할 때 카드가 나타나는 효과를 없애 콘텐츠가 바로 보이게 했어요.
  더 이상 쓰지 않는 fade-in, fade-up 키프레임과 reveal-on-scroll 스타일도 지웠어요.

- [#215](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/215) [`661b67b`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/661b67b52fc400db89298c65db04222e0f8ea068) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): sitemap 새 글 미반영 및 글 상세 Notion 중복 조회 수정
  
  sitemap이 빌드 때 한 번만 생성돼 새 글이 다음 배포 전까지 빠지던 문제를 1시간 주기 재생성으로 고쳤어요.
  글 상세의 generateMetadata와 페이지가 각각 Notion을 조회하던 것을 React cache로 한 번으로 줄였어요.

- [#218](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/218) [`4395027`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/439502713a0f5aae08f916970ca1e45eb6bc370a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(shared): 모바일에서 Tossface 이모지 미적용 수정
  
  Pretendard의 fallback 목록에 있던 system-ui가 Tossface보다 앞에 와서, 모바일과 Safari에서는 시스템 이모지로 표시되던 문제를 고쳤어요.

## 1.8.0

### Minor Changes

- [#209](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/209) [`00b5e5d`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/00b5e5d7237190104c6c6edbfa32c80bda3d68c2) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(author): 발표 영상 페이지 추가
  
  컨퍼런스 발표 영상을 모아 페이지 안에서 바로 볼 수 있는 발표 페이지(/talks)를 추가했어요.
  헤더와 모바일 메뉴에 Posts, Talks 링크를 넣고, 사이트맵에도 등록했어요.

## 1.7.0

### Minor Changes

- [#208](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/208) [`8a0dcd5`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/8a0dcd50f5ddcade4aec027da0fc55a31c6e2f32) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - feat(article): 홈·글 상세 화면 UI 개편
  
  홈 상단에 대표 글을 보여주고, 태그 필터를 가로 목록으로 바꿔 정렬과 한 줄에 배치해요.
  글 상세는 본문 폭을 좁히고 목차 레일과 코드 복사 버튼을 추가했으며, 프로필 카드를 글 하단으로 옮겼어요.
  색상 토큰을 정리하고 쓰지 않는 Card, ScrollFloatingActionButtonGroup 컴포넌트를 삭제했어요.

### Patch Changes

- [#206](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/206) [`b2d963f`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/b2d963feeb208565b494e9946595d361a19420be) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(shared): next-themes 테마 스크립트로 인한 React script 태그 경고 제거
  
  React 19는 클라이언트에서 렌더되는 script 태그에 경고를 띄워요.
  테마 스크립트는 서버 HTML에서만 실행되면 되므로, 클라이언트에서는 type을 application/json으로 바꿔 경고를 없애요.

## 1.6.5

### Patch Changes

- [#204](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/204) [`f27c3f2`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/f27c3f21febdce0ee2d4c3244c9b59ddefaa0dd4) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(article): 태그 필터·정렬을 캐시된 전체 글 목록에서 처리해 조합마다 Notion을 호출하지 않도록 개선
  
  글 목록 캐시가 tag, sort 조합마다 따로 생겨 처음 누르는 조합은 매번 Notion을 호출했어요.
  전체 글 목록 하나만 1시간 캐시하고 필터, 정렬, 페이지 나누기는 메모리에서 처리해요.
  nextCursor는 Notion 커서 대신 오프셋 문자열로 바뀌어요.

## 1.6.4

### Patch Changes

- [#202](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/202) [`eea8725`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/eea872530f7b3b3d2908766ad6797b843e3753f6) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - perf(article): 글 목록 Notion 조회 결과를 1시간 캐시해 요청마다 Notion을 호출하지 않도록 개선
  
  홈은 tag, sort 쿼리 때문에 요청마다 렌더링되는데 캐시가 없어 방문할 때마다 Notion API를 호출했어요.
  getPublishedArticleList를 unstable_cache로 감싸 인자 조합별로 결과를 1시간 재사용해요.
  홈 목록, /api/articles 무한 스크롤, 태그 필터, sitemap이 모두 이 캐시를 거쳐요.
  Pre-Published 글이 프로덕션 캐시에 섞이지 않도록 환경 구분을 캐시 키에 포함해요.

## 1.6.3

### Patch Changes

- [#201](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/201) [`418b4be`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/418b4beab192bf325c1998c199974bb1e367c57a) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 날짜가 비어 있는 글이 있으면 sitemap 빌드가 실패하던 문제 수정
  
  Notion Date가 비어 있으면 빈 문자열을 반환해 sitemap의 undefined 체크를 통과하지 못하고
  new Date("").toISOString()에서 RangeError가 발생했어요. 글 상세의 formatDate도 같은 값으로 실패해요.
  비어 있는 날짜는 타입 선언대로 undefined를 반환해 모든 사용처의 기존 분기가 동작하게 해요.

- [#199](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/199) [`c227b07`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/c227b071c2d28a0856c7371fa600d632bacbbbda) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(article): 다크모드에서 Giscus 댓글이 light 테마로 첫 렌더링되던 문제 수정
  
  theme 대신 resolvedTheme을 사용해 system 설정을 실제 테마로 해석하고,
  클라이언트 마운트 후에만 Giscus를 렌더링해 첫 iframe이 올바른 테마로 로드되게 해요.
  giscus 위젯은 iframe 로드 전의 테마 변경을 전달하지 않아 SSR 기본값(light)이 노출됐어요.

- [#200](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/200) [`19ee635`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/19ee63546d1ef099d748e5e3735d2154b40f3bc6) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - fix(shared): 헤더의 GitHub·LinkedIn 아이콘이 잘려서 렌더링되던 문제 수정
  
  SVGR의 SVGO preset-default가 viewBox를 제거해, 24px 기준 아이콘이
  Button의 size-4(16px)로 줄어들 때 확대되지 않고 잘려 보였어요.
  removeViewBox를 비활성화해 viewBox를 유지해요.

- [#196](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/196) [`25812f0`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/25812f036e19a9c9962804dcf2d6ee6ec6828b02) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - Version PR 머지 후 `v{version}` 태그와 GitHub Release가 생성되지 않던 문제를 수정했어요. changesets/action v2는 `publish-script`가 없으면 publish 단계를 건너뛰어서, `pnpm changeset publish`를 명시했어요. 이 저장소는 private 패키지라 npm 배포 없이 태그만 만들어요.

## 1.6.2

### Patch Changes

- [#194](https://github.com/JeongHwan-dev/jeonghwan-blog/pull/194) [`8ef2f0b`](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/8ef2f0b6bc5616644c4626d57495b0eb2ad6adf9) Thanks [@JeongHwan-dev](https://github.com/JeongHwan-dev)! - semantic-release를 changesets로 교체하고 브랜치 전략을 main 단일 브랜치(TBD)로 전환했어요. dev에 쌓여 있던 변경도 함께 포함돼요: oxlint·oxfmt 마이그레이션([#189](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/189)), react-perf 규칙 조정([#190](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/190)), 워크플로 정비 및 knip·compressed-size 도입([#191](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/191)), pnpm 12.3.4 고정([#192](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/192)), 미사용 코드·의존성 정리 및 패키지 최신화([#193](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/193)), /commit·/pr 슬래시 명령어 추가([#188](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/188)).

## [1.6.1](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.6.0...v1.6.1) (2026-03-27)

### 🐛 Bug Fixes

* **article:** rehypePlugins 선언 순서 이슈 수정 ([#186](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/186)) ([05c7f1b](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/05c7f1bb9c215a2e75a7ce2969ddcc5eaba3dade))

## [1.6.0](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.5.1...v1.6.0) (2026-02-01)

### ✨ Features

* **article:** CustomMDX의 커스텀 컴포넌트에 YouTubePlayer 추가 ([#184](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/184)) ([86737e5](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/86737e5d247860b3753b0aaea51af6c3fc6c7a43))
* **shared:** AuthorAvatar 컴포넌트 사용 시 aria-hidden 활성화 ([#178](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/178)) ([a5f2cab](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a5f2cabb4990f08e96107fc175828c6e4420edc4))

### ♻️ Code Refactoring

* **shared:** JeonghwanAvatar svg 파일 사용 코드를 AuthorAvatar 컴포넌트로 대체 ([#177](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/177)) ([d04e552](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/d04e552637f500f1af7fad53be62bf7067932373))
* **shared:** ScrollFloatingActionButtonGroup 컴포넌트에 ButtonGroup 컴포넌트 활용 ([#185](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/185)) ([8eab0fd](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/8eab0fd1a0a2861c511a35dd18b0c720af890ccc))

### 🔧 Miscellaneous Chores

* **biome:** biome에 Tailwind CSS class 선언 순서 규칙 추가 ([#179](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/179)) ([2d104db](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/2d104db75db17a04b18a004231e7cb13169b3fc7))
* **core:** ESLint 설정 및 패키지 삭제 ([#173](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/173)) ([98f4cd7](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/98f4cd756c3cc6200358b7b70478ad566c53d5c9))
* **core:** ESLint, Prettier를 Biome으로 마이그레이션 ([#172](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/172)) ([dc19eda](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/dc19eda762ecbd1992e5e109dabbe17585133997))
* **core:** lint-staged에 gitleaks 확인 로직 추가 ([#171](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/171)) ([db3af37](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/db3af37a7175ca0f7076698672f5fc04e6a93f78))
* **core:** Tailwind CSS Class Function VSCode 설정 추가 ([#174](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/174)) ([a68c653](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a68c653d9ad906eb354dc8405610f3502fc0d43b))
* **github:** generate-label 스크립트의 import 경로 오타 수정 ([#181](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/181)) ([eb44c3d](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/eb44c3dbc1d864445c147995238df30a553a774e))
* **github:** generate-labels 스크립트의 labeler 생성 로직 수정 ([#183](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/183)) ([1d4daf2](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/1d4daf28d2238ebdc1ac139276a238b6497f2b9b))
* **label:** labels.config.mjs 업데이트에 따라 관련 파일 자동 동기화 ([e34483b](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/e34483b9b349aff1a5f80c593757373446a6947b))
* **label:** labels.config.mjs 업데이트에 따라 관련 파일 자동 동기화 ([a08e563](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a08e56351e9f87e9bccc8411102744f7a96cc88d))
* **lint-staged:** lint-staged 설정에 CI 환경 시 스킵 로직 추가 ([#182](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/182)) ([15dcdd6](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/15dcdd6504ceb14b3e8b37f6816b75eb13a0a6a6))
* **tsconfig:** public 폴더 alias path 변경 ([#176](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/176)) ([518a709](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/518a709a7008507ec7fd86f0bb3ad760503b8de3))

### 👷 CI

* **core:** CI Workflow 추가 ([#175](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/175)) ([0185598](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/018559867246f1600e216cddeb47f5293f89315d))

## [1.5.1](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.5.0...v1.5.1) (2026-01-18)

### 📝 Documentation

* **core:** AI Skills 문서 추가 ([#169](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/169)) ([91f4634](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/91f463445297c21c4635a6bf58346cb1aa61e7a9))

### 🔧 Miscellaneous Chores

* **core:** 보안 취약 패키지 업데이트 ([#168](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/168)) ([d230808](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/d2308084cb572645ed1c29d1fe0f07095406f6fc))

## [1.5.0](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.4.0...v1.5.0) (2026-01-11)

### ✨ Features

* **article:** 아티클 조희 시 status 옵션에 Pre-Published 상태 로직 추가 ([#165](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/165)) ([cf24191](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/cf241911ba01761b01114d77d19aefc3cdc929e7))

### 🔧 Miscellaneous Chores

* **github:** main 브랜치 PR에 release 라벨 자동 적용 미동작 이슈 수정 ([#166](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/166)) ([f6ad7fb](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/f6ad7fbc80825ba991bd7498108da4aa785b949b))

## [1.4.0](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.3.1...v1.4.0) (2026-01-11)

### ✨ Features

* **author:** ProfileCard 웹 접근성 요소 개선 ([#163](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/163)) ([4d67aa5](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/4d67aa5bae05cab36a6b8a060a3f3795ae1a1f4e))

## [1.3.1](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.3.0...v1.3.1) (2026-01-11)

### ⚡️ Performance Improvements

* **article:** 아티클 목록 페이지의 무한 스크롤 prefetch 시점 개선 ([#160](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/160)) ([cb6426b](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/cb6426b44dd56f085d1ff3f91f3a00c808922ae6))

## [1.3.0](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.2.0...v1.3.0) (2026-01-11)

### ✨ Features

* **article:** ArticleCard 컴포넌트 웹 접근성 요소 개선 ([#157](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/157)) ([05f3ecd](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/05f3ecd8675f64bcc28bd89e41da25092ca9b3f2))
* **article:** 아티클 상세 페이지 웹 접근성 개선 ([#158](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/158)) ([2185e48](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/2185e48ecd45da7622258df7486200511651216d))

### 💄 Styles

* **article:** TableOfContentsLink 컴포넌트의 className 선언 형식 변경 ([#154](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/154)) ([31579ed](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/31579ed6d82beefd55c4dfc9682c000d975d2783))

### ♻️ Code Refactoring

* **author:** ProfileCard 컴포넌트 코드 개선 ([#155](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/155)) ([f20d430](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/f20d430c656c148e6cb46e819556564e9a324faa))

### 🔧 Miscellaneous Chores

* **package:** Node.js 요구 버전을 24로 업데이트 ([#156](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/156)) ([2b71fca](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/2b71fcad5059beb624a5795b0fa5227437dafbb0))

## [1.2.0](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.1.0...v1.2.0) (2026-01-04)

### ✨ Features

* **article:** TagFilterListSkeleton의 아이템 개수 변경 ([#152](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/152)) ([a91fae0](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a91fae0fe997c0690d39ab97ad18a806b1588dfc))
* **article:** 블로그 글 상세 페이지 revalidate 타임 1시간으로 변경 ([#150](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/150)) ([dbbdb9a](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/dbbdb9a2da1726b4d8f767ed75274a7e0136024c))

### ♻️ Code Refactoring

* **article:** SortSelect 컴포넌트의 중복 코드 개선 ([#141](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/141)) ([713c2e8](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/713c2e850e394874ee0eae953de92871f71d390d))
* **article:** 무한스크롤 로직을 useInfiniteScroll 훅으로 추상화 ([#148](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/148)) ([04af3ee](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/04af3ee55473e66f8f946ba2be021a843e7709c5))
* **next.config:** compact 함수를 활용한 코드 개선 ([#151](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/151)) ([26445d1](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/26445d1e5d5f67aa9fd9d44319c57d38c587edbf))
* **repeat:** es-toolkit을 활용한 Repeat 컴포넌트 코드 개선 ([#149](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/149)) ([b4c40ae](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/b4c40ae0a1dbe718f2341ead8964f1434fc05f43))
* **shared:** renderTimes 유틸 함수를 Repeat 컴포넌트로 대체 ([#147](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/147)) ([16c5474](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/16c5474e68730e26da6a4cdd26156b90576bf10e))

### 🔧 Miscellaneous Chores

* **github:** 라벨 관련 파일을 .github/labels 폴더로 이동 ([#146](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/146)) ([c86ee72](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/c86ee72b4ef4180d64c179e6c6b8239a27ca5871))
* **label:** label 동기화 설정 ([#142](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/142)) ([bf6d71b](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/bf6d71b899af40749f84ea1fbdeee07291b59063))
* **package:** lint-staged 설정에 .mjs, .json, .md 파일 포맷팅 추가 ([#144](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/144)) ([3e5afa0](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/3e5afa0f140b361dc449c5dc70b5da1b8a20db84))
* **releaserc:** 배포 완료 라벨을 🏷️ released로 변경 ([#143](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/143)) ([a743ef6](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a743ef6e893ece1a8abd12994b2b1861f0b6816d))
* **workflows:** PR 관련 workflow 파일명을 auto-pr- 패턴으로 통일 ([#145](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/145)) ([060a909](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/060a909e2855bd1f2bf31e7a3a886c606db53c8f))

## [1.1.0](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.0.15...v1.1.0) (2025-12-29)

### ✨ Features

* ArticleCardSkeleton 컴포넌트 스타일 수정 ([#129](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/129)) ([0a32366](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/0a32366b8e06b854631b1259dde431e42d0f72a8))

### 📝 Documentation

* Cursor Rules 파일 정리 및 최적화 ([#137](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/137)) ([16934e1](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/16934e166d0cc692f87cb173d3c765906bd82915))

### 💄 Styles

* JSX props 정렬 순서를 커스텀 그룹으로 개선 ([#134](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/134)) ([853dd14](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/853dd145a849531fd0d176d12fededc52ff30073))

### ♻️ Code Refactoring

* barrel export를 명시적 named export로 변경 ([#133](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/133)) ([e5601ee](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/e5601eed72f057818e655296122e9b7368d7cfbc))
* Tailwind CSS h-*, w-* 유틸리티를 size-*로 통합 ([#130](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/130)) ([4bfb07c](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/4bfb07c5d40ec8106a76a8547b9aea2887c86472))
* 디렉터리 구조 개선 ([#135](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/135)) ([e9d61aa](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/e9d61aa68dad77f3076689155aa03c50286bfb4d))

### 🔧 Miscellaneous Chores

* @next/bundle-analyzer 추가 ([#132](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/132)) ([11319c5](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/11319c5a2207103691aed66de2b206fa66f8a014))
* **commitizen:** commit 템플릿에 scope, description 항목 추가 ([#139](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/139)) ([5e4b6fb](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/5e4b6fb77c006a164474adfe1cf7599d586826b3))
* labeler에 breaking, release 옵션 추가 ([#131](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/131)) ([0d094f3](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/0d094f336ac4ca13f122e922678f389862408c07))
* Prettier 관련 scripts, lint-staged 설정 변경 ([#136](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/136)) ([a5056d7](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a5056d770fdc24911008c93192941a33de27402d))
* releaserc 설정 변경 ([#138](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/138)) ([c4ef922](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/c4ef922501fcc0d9b0bfb01c8fa7edcaaec1ce0e))

## [1.0.15](https://github.com/JeongHwan-dev/jeonghwan-blog/compare/v1.0.14...v1.0.15) (2025-12-28)

### 🔧 Miscellaneous Chores

* semantic-release 호환성을 위한 Node.js 버전 설정 ([#127](https://github.com/JeongHwan-dev/jeonghwan-blog/issues/127)) ([a2d3b4e](https://github.com/JeongHwan-dev/jeonghwan-blog/commit/a2d3b4ebce0bc49f90e54bc582a052d27cfe1a19))
