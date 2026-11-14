# Tokyo Osaka Trip Companion

# 제이워크(J-Walk) 프로토타입 — 1단계: 뼈대와 둘러보기 화면

## 전제
- 실제 서비스가 아니라 디자인과 UX 느낌을 확인하는 프로토타입이에요. 백엔드, 로그인, DB, Supabase, 외부 API는 쓰지 마세요. 모든 데이터는 src/data/cities.ts에 하드코딩해주세요.
- 한국어 UI로 만들고, 모바일(폭 390px)을 우선으로 해주세요. 데스크톱에서는 화면 가운데에 max-w-md 모바일 프레임으로 보여주세요.
- 서비스명은 "제이워크 (J-Walk)"예요.
- 가짜 별점, 가짜 후기, 가짜 사용자 이름은 절대 만들지 마세요.
- 저장한 장소 상태는 React Context(SavedContext)로 전역 관리해주세요. localStorage는 쓰지 않아도 돼요(새로고침하면 초기화돼도 OK).

## 디자인
- 첨부한 로고를 헤더 로고와 파비콘으로 쓰고, 로고의 색감에서 포인트 컬러 1개와 중립색을 뽑아 버튼, 하트, 활성 탭에 일관되게 적용해주세요. 배경은 밝은 톤으로 해주세요.
- 폰트는 Pretendard를 쓰고, 없으면 시스템 폰트로 대체해주세요.
- 큰 radius의 카드, 넉넉한 여백, 얇은 그림자로 깔끔하고 여행 앱다운 느낌을 내주세요. 아이콘은 lucide-react를 써주세요.
- 하단 탭바는 5개예요: 홈, 여행, 저장, 일정, 프로필. 활성 탭은 포인트 컬러로 표시해주세요.
- 장소 카드는 사진 대신 카테고리별 은은한 그라디언트 + lucide 아이콘으로 만들어주세요. 사진은 홈 히어로와 도시 대표 이미지에만 쓰고, 없으면 그라디언트로 대체해주세요.

## 라우트
/, /destinations, /city/:id(tokyo, osaka), /briefing/:id, /saved, /itinerary, /profile
- /briefing/:id, /saved, /itinerary, /profile은 지금은 제목과 "곧 만들어져요" 빈 상태만 보여주세요. 2단계에서 채울 거예요.

## 데이터 (src/data/cities.ts)
- City 필드: id, name, tagline, flightTime, areas[], stayAreas[], places[], goodToKnow[], smokingTips[]
- Place 필드: id, city, area, name, category(sight|food|shop|night|experience), stayMin, tags[], timeSlot(morning|afternoon|evening|night|any), note(한줄평 1문장), mapQuery(구글맵 검색어, 현지어+영어)
- StayArea 필드: area, vibe(한 줄 설명), pros[], cons[], keywords[](선택 칩과 매칭용)
- 도쿄 권역: 신주쿠, 시부야, 하라주쿠, 아사쿠사·우에노, 긴자·도쿄역, 아키하바라
- 오사카 권역: 난바·도톤보리, 우메다, 신세카이·텐노지, 오사카성, 유니버설시티
- 도시당 장소는 8~10곳으로 하고, 누구나 아는 대표 명소, 맛집, 쇼핑 위주로 넣어주세요. 확실하지 않은 영업시간, 가격, 세부 위치는 쓰지 마세요.
- 교토와 후쿠오카는 데이터 없이 "준비 중" 도시로만 목록에 표시해주세요.

## 화면
1. 홈(/)
  - 히어로: 이미지 위에 "검색은 끝났어요. 공항에서 10분이면 여행 준비 끝." 서브카피는 "계획 없이 떠나도, 걸음은 J처럼"으로 해주세요.
  - 메인 버튼 "10분 공항 브리핑 시작하기"(/briefing/tokyo), 보조 버튼 "도시 고르기"(/destinations)
  - "여행 준비, 세 단계" 섹션: 도시를 알아보고 → 가고 싶은 곳에 하트 → 일정 자동 완성
  - 도시 카드 가로 스크롤: 도쿄, 오사카는 열림, 교토와 후쿠오카는 흐린 "준비 중" 카드
2. 여행(/destinations)
  - 도시 카드를 세로 리스트로 보여주고, 준비 중 도시에는 비활성 "오픈 알림 받기" 버튼을 둬주세요.
3. 도시 상세(/city/:id)
  - 상단에 대표 이미지, 도시명, tagline, flightTime을 보여주세요. "브리핑으로 보기" 버튼은 /briefing/:id로 연결해주세요.
  - 상단 고정 섹션 칩(숙소 / 가볼 곳 / 먹을 곳 / 쇼핑 / 알아두기 / 흡연)을 누르면 해당 섹션으로 스크롤해주세요.
  - 숙소 섹션: 스타일 칩을 복수 선택할 수 있게 해주세요(첫 여행, 관광 위주, 쇼핑 위주, 맛집 위주, 밤 문화, 이동 최소화). 선택하면 stayAreas.keywords와 겹치는 개수가 많은 순으로 1~2곳을 추천 카드로 보여주세요. 카드에는 vibe, 장점, 단점과 "아고다에서 보기", "마이리얼트립에서 보기" 버튼(각각 "제휴" 라벨, 클릭 동작 없음)을 넣어주세요.
  - 가볼 곳, 먹을 곳, 쇼핑 섹션: category로 나눠 장소 카드를 보여주세요. 카드에는 아이콘 그라디언트, 이름, "권역 · 머무름 N분", 한줄평, 태그, 하트 버튼을 넣어주세요. 하트를 누르면 SavedContext에 저장/해제돼야 해요.
  - 알아두기 섹션은 goodToKnow 항목들(교통, 현금, 편의점, 에티켓, 쓰레기, 면세)을 카드로 보여주세요. 면세 항목은 아래 문구로 해주세요.
    "면세 (2026.11 제도 변경): 2026년 11월 1일부터 일본 면세는 '환급 방식'이에요. 매장에서는 세금 포함 가격으로 결제하고, 출국할 때 세관의 반출 확인을 받은 뒤 소비세 상당액을 돌려받아요. 환급 방법과 수수료, 구매 금액 조건은 매장마다 다를 수 있으니 계산대에서 꼭 확인하세요."
  - 흡연 섹션: 규칙 4줄(길거리 흡연 금지 지역이 많음, 지정 구역에서만, 휴대용 재떨이 권장, 전자담배도 같은 규칙)을 보여주고, 권역마다 "구글맵에서 근처 흡연소 찾기" 버튼을 만들어 https://www.google.com/maps/search/?api=1&query=喫煙所+{권역명} 으로 연결해주세요. 과태료는 "지역(구)마다 다르고, 적발 시 현장에서 부과될 수 있어요"로만 적고 금액은 쓰지 마세요. 팁 한 줄도 넣어주세요: "일본은 2020년부터 실내 금연이 원칙이에요. 가게 입구에 '喫煙可' 표시가 있는지 확인하세요."
  - 페이지 하단에 "정보 기준: 2026년 11월 · 현지 사정에 따라 바뀔 수 있어요"와 제휴 고지(작은 글씨)를 넣어주세요. 제휴 고지는 "일부 링크는 제휴 링크이며 제이워크가 수수료를 받을 수 있어요. 가격은 달라지지 않아요."예요.

## 완료 후
수정한 화면 목록만 한 줄로 알려주세요.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0ead0b92-026c-4faa-a45b-8d0ae1fd5dd5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
