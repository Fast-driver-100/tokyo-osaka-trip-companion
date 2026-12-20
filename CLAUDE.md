# 제이워크 (J-Walk)

공항에서 10분 만에 오사카(일부 도쿄) 여행의 큰 틀을 잡게 해 주는 모바일 우선 웹앱.
Lovable로 생성·연동된 TanStack Start(React 19 + Vite 8) 프로젝트. 백엔드/DB 없음 — 모든 콘텐츠는 `src/data/`의 타입 상수, 사용자 상태는 `localStorage`.

@AGENTS.md

> AGENTS.md의 Lovable 규칙(푸시된 히스토리 재작성 금지, 생성 파일 수정 금지 등)과 프로젝트 결정 사항을 반드시 따를 것.

## 명령어

Node 22 (nvm). `npm install`은 npm 10의 peer 해석 버그(`reading 'edgesOut'`) 때문에 `--legacy-peer-deps`가 필요하다.

```
npm run dev      # http://localhost:8080
npm run build    # nitro → .output/ (Cloudflare worker)
npm test         # vitest (jsdom)
npm run lint
```

- `--legacy-peer-deps`는 peer를 자동 설치하지 않으므로, RTL의 peer인 `@testing-library/dom`을 devDependencies에 명시해 두었다.
- 패키지 매니저 원본은 bun(`bun.lock`). npm은 로컬 실행용.

## 디렉터리

```
src/
  routes/            파일 기반 라우팅 (routeTree.gen.ts는 자동 생성 — 수정 금지)
  components/        앱 컴포넌트 (AppShell, PlaceCard, CourseRow, StayAreaCard, Phrasebook …)
  components/ui/     shadcn/ui 원본 — 직접 수정 지양
  context/           SavedContext.tsx(Provider+hook) / saved-context.ts(context 객체만; Fast Refresh용 분리)
  data/              하드코딩 콘텐츠 (아래 "데이터")
  lib/               순수 로직: itinerary.ts, itinerary-state.ts, stay.ts, maps.ts, storage.ts, track.ts
  hooks/             use-apply-course, use-mobile
  config/            links.ts — 모든 외부 링크(예약 제휴 포함)·GA_ID·공식 링크의 유일한 위치
  test/              vitest — phase별 규칙 테스트
  router.tsx, start.ts, server.ts   TanStack Start 엔트리 (Lovable 템플릿)
```

## 라우팅

`__root.tsx` → `QueryClientProvider > SavedProvider > AppShell > <Outlet/>`. 각 라우트는 자체 `head()`로 메타를 선언한다.
AppShell은 상단 헤더 + 하단 5탭(숙소 · 홈 · 여행 · 저장 · 일정)을 그리며, `/briefing/*`에서는 둘 다 숨긴다.

| URL | 파일 | 내용 |
| --- | --- | --- |
| `/` | `index.tsx` | 홈. 첫 방문자(`isReturningVisitor()` false)는 `/stay`로 replace 이동 |
| `/stay` | `stay.index.tsx` | 여행 스타일 선택 → 숙소 동네 추천 (`lib/stay.ts`) + 팁 |
| `/stay/areas` | `stay.areas.tsx` | 오사카 숙소 동네 전체를 tier별로 |
| `/stay/$id` | `stay.$id.tsx` | 숙소 동네 상세 (loader에서 `AREAS` 조회, 없으면 notFound) |
| `/destinations` | `destinations.tsx` | 도시 목록 (`cityList`, 준비 중 도시 포함) |
| `/city/$id` | `city.$id.tsx` | 도시 가이드: 숙소/가볼 곳/먹을 곳/쇼핑/알아두기/흡연 섹션 |
| `/briefing/$id` | `briefing.$id.tsx` | 6단계 공항 브리핑. 실제로는 `osaka`만 지원 |
| `/saved` | `saved.tsx` | 하트한 장소 목록 |
| `/itinerary` | `itinerary.tsx` | 저장 장소 → 자동 일정 생성·편집·복사 |
| `/shopping/list` | `shopping/list.tsx` | 쇼핑 체크리스트 (자체 storage 키) |
| `/shopping/must-know` | `shopping/must-know.tsx` | 쇼핑 전 알아둘 것 |
| `/profile` | `profile.tsx` | `beforeLoad`에서 `/`로 redirect (숨김) |

## 데이터

### `data/cities.ts` — 도시·장소의 단일 원천
- `City { id, name, tagline, flightTime, areas, stayAreas, places, goodToKnow, smokingTips, smokingSpots? }`
- `Place { id, city, area, name, category, stayMin, timeSlot, tags, note, mapQuery, mealKind?, fullDay?, closedDay?, storeType?, nameJa?, sourceType? }`
  - `category`: sight | food | shop | night | experience / `timeSlot`: morning | afternoon | evening | night | any
- 오사카 `places` = 기본 장소 + `OSAKA_FOOD` + `OSAKA_VENUES`(신사이바시 식당, 술집, 카페. `venue: "bar" | "cafe"`로 구분) + `OSAKA_SHOPS` + `OSAKA_SHOPPING_SPOTS`(osakaShopping.ts에서 import)
- `mealKind`(snack/light/full), `stayMin`, `fullDay`는 각 장소 데이터에 **직접** 적는다. 런타임에 장소 객체를 바꾸는 코드를 추가하지 말 것. 식사 장소의 관례: snack 20분, light 40분 이상, full 70분 이상.
- 장소 조회는 `allPlaces`, `placeById(id)`, `isKnownPlaceId(id)`만 사용한다. `cities.flatMap(...).find(...)`를 새로 쓰지 말 것.
- 그 외: `cityList`, `getCity`, `areaOrder`/`OSAKA_AREA_ORDER`(일정 정렬 순서), 브리핑 콘텐츠(`osakaBriefing*`), `sampleOsakaPlaceIds`(저장 0개일 때 일정 기본값)
- 숙소: 도쿄만 `stayAreas`(`TokyoStayArea`)와 `TOKYO_STAY_STYLES`를 가진다. 오사카 숙소 데이터를 여기에 추가하지 말 것.

### 기타 데이터
- `osakaStay.ts` — **오사카 숙소의 단일 원천.** 동네(`AREAS`, `StayArea`), `TRAVEL_STYLES`, `STYLE_MATCH`, 팁(`TOP5`, `BETWEEN_SPOTS`, `MISTAKES`). 제공받은 원문 그대로 유지. `/stay/*`와 `/city/osaka` 숙소 섹션이 모두 이 데이터와 `lib/stay.ts`(`toggleStayStyle`, `recommendStay`)를 쓴다.
- `osakaShopping.ts` — 쇼핑 카테고리/아이템, `MUST_KNOW`, `SourceType`(출처 배지), 그리고 일정에 들어가는 쇼핑 스팟 `Place[]`.
- `courses.ts` — 추천 코스. `placeIds`에 기존 오사카 장소 ID를 방문 순서대로 적는다(이름으로 찾지 않음). 코스는 항상 하루이고 `start`가 출발 시각이다.
- `phrases.ts` — 일본어 회화.

### localStorage (`lib/storage.ts`, 모든 키에 `jwalk:` 접두사)
읽기는 반드시 hydration 후 `useEffect`에서, 검증 함수와 함께 `readStorage`로.

| 키 | 값 | 사용처 |
| --- | --- | --- |
| `saved` | `string[]` 장소 ID | SavedContext |
| `itinerary` | `ItineraryState` (`lib/itinerary-state.ts`) | itinerary.tsx, use-apply-course |
| `briefing-step` | `0–5` | briefing |
| `stay-intro-seen` | `boolean` | index, stay.index, `isReturningVisitor` |
| `home-hint-dismissed` | `boolean` | HomeScreenHint |
| 쇼핑 체크리스트 키 | `{ picked, bought }` | shopping/list.tsx |

`ItineraryState`는 장소 객체가 아니라 **ID만** 저장한다(`itinerary: {city, placeIds}[]`, `savedSnapshot`, `stayOverrides`, `daysTouched`). 화면에서는 `hydrateDays()`로 `Place`를 복원한다.

## 일정 생성 규칙 (`lib/itinerary.ts`)
- 기본 일수 `ceil(장소 수/4)`, 1–5일. 도시별 → `areaOrder` 순으로 정렬, `fullDay`(USJ)는 하루를 따로 쓰고, 같은 동네 식당만 파크 뒤에 최대 2곳 붙는다.
- 하루 부하 = 체류 합 + (n−1)×25분 이동, 600분 초과 시 날짜를 쪼갠다. 밤 10시를 넘겨도 쪼갠다. 식사는 12시/18시 이후로, `evening` 장소는 17시, `night` 장소는 18시 이후로 밀린다(뒤에 낮 장소가 오도록 사용자가 옮긴 경우는 제외). `lunchOnly` 식당은 저녁으로 쓰지 않는다.
- 추천 코스는 `makeCourseState`로 코스 순서 그대로 하루를 만든다. 저장한 곳이 따로 있으면 "새로 시작/더하기"를 묻는다.
- 순수 함수이므로 규칙 변경 시 `src/test/itinerary.test.ts`, `phase5.test.ts`도 함께 갱신할 것.

## 작업 규칙
- 콘텐츠 추가는 `src/data/`에, 로직은 `src/lib/`의 순수 함수로 — 컴포넌트에 데이터 하드코딩 금지.
- 외부 URL은 `src/config/links.ts`에만. 외부 링크 버튼은 `ConfiguredLink`로 그리며, 값이 빈 문자열이면 버튼이 숨겨진다. 예약 링크(agoda/myrealtrip)는 현재 제휴 코드 없는 홈페이지 주소다.
- 구글 지도 검색 주소는 `lib/maps.ts`의 `mapSearchUrl`만 쓴다. 장소 하나의 지도 버튼은 `PlaceMapLink`로 그린다.
- 표기 통일: 난카이, 텐노지, 요츠바시, 편집숍, 구로몬 시장 (`src/test/content-2026-12.test.tsx`가 검사).
- 제휴 코드가 실제로 들어가기 전에는 링크에 `affiliate`를 붙이지 않는다.
- 페이지 제목은 각 라우트의 `head()` 하나로만 관리한다. `document.title`을 직접 바꾸지 말 것. 없는 경로(404)는 루트 기본 제목 "제이워크 (J-Walk)"가 나온다.
- UI 문구는 한국어, 해요체.
