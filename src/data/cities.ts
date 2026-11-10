export type Category = "sight" | "food" | "shop" | "night" | "experience";
export type TimeSlot = "morning" | "afternoon" | "evening" | "night" | "any";

export interface Place {
  id: string;
  city: string;
  area: string;
  name: string;
  category: Category;
  stayMin: number;
  tags: string[];
  timeSlot: TimeSlot;
  note: string;
  mapQuery: string;
}

export interface StayArea {
  area: string;
  vibe: string;
  pros: string[];
  cons: string[];
  keywords: string[];
}

export interface GoodToKnow {
  key: string;
  title: string;
  body: string;
}

export interface City {
  id: string;
  name: string;
  tagline: string;
  flightTime: string;
  areas: string[];
  stayAreas: StayArea[];
  places: Place[];
  goodToKnow: GoodToKnow[];
  smokingTips: string[];
}

export const STAY_STYLES = ["첫 여행", "관광 위주", "쇼핑 위주", "맛집 위주", "밤 문화", "이동 최소화"];

const TAX_FREE =
  "면세 (2026.11 제도 변경): 2026년 11월 1일부터 일본 면세는 '환급 방식'이에요. 매장에서는 세금 포함 가격으로 결제하고, 출국할 때 세관의 반출 확인을 받은 뒤 소비세 상당액을 돌려받아요. 환급 방법과 수수료, 구매 금액 조건은 매장마다 다를 수 있으니 계산대에서 꼭 확인하세요.";

const SMOKING = [
  "길거리 흡연 금지 지역이 많아요.",
  "흡연은 지정된 흡연 구역에서만 하세요.",
  "휴대용 재떨이를 챙기는 걸 권장해요.",
  "전자담배도 일반 담배와 같은 규칙이 적용돼요.",
];

const commonGood = (transit: string): GoodToKnow[] => [
  { key: "transit", title: "교통", body: transit },
  { key: "cash", title: "현금", body: "카드 결제가 늘었지만 작은 식당이나 노점은 현금만 받는 곳이 있어요. 소액 현금을 챙겨두세요." },
  { key: "conv", title: "편의점", body: "편의점에서 간단한 식사, ATM, 교통카드 충전까지 해결할 수 있어요." },
  { key: "manner", title: "에티켓", body: "전철 안 통화는 자제하고, 에스컬레이터는 한쪽 줄 서기 문화가 있어요." },
  { key: "trash", title: "쓰레기", body: "길에 쓰레기통이 드물어요. 작은 봉투를 챙겨 숙소나 편의점에서 버리세요." },
  { key: "taxfree", title: "면세", body: TAX_FREE },
];

export const cities: City[] = [
  {
    id: "tokyo",
    name: "도쿄",
    tagline: "골목마다 다른 얼굴, 끝없이 걷고 싶은 도시",
    flightTime: "인천에서 약 2시간 20분",
    areas: ["신주쿠", "시부야", "하라주쿠", "아사쿠사·우에노", "긴자·도쿄역", "아키하바라"],
    stayAreas: [
      { area: "신주쿠", vibe: "교통 허브이자 밤이 늦게까지 밝은 동네", pros: ["노선이 많아 어디든 가기 쉬움", "식당·쇼핑 선택지가 풍부"], cons: ["역이 크고 복잡함", "번화가는 붐빔"], keywords: ["첫 여행", "밤 문화", "이동 최소화", "맛집 위주"] },
      { area: "시부야", vibe: "트렌디한 쇼핑과 젊은 에너지", pros: ["쇼핑 동선이 좋음", "하라주쿠와 가까움"], cons: ["주말에 사람이 많음"], keywords: ["쇼핑 위주", "밤 문화", "첫 여행"] },
      { area: "아사쿠사·우에노", vibe: "옛 도쿄 정취가 남은 차분한 동네", pros: ["전통 명소와 가까움", "비교적 조용함"], cons: ["서쪽 번화가까지는 이동이 김"], keywords: ["관광 위주", "맛집 위주"] },
      { area: "긴자·도쿄역", vibe: "깔끔하고 정돈된 도심", pros: ["공항·신칸센 접근이 좋음", "백화점 쇼핑"], cons: ["밤엔 일찍 조용해짐"], keywords: ["이동 최소화", "쇼핑 위주", "첫 여행"] },
    ],
    places: [
      { id: "tk-sensoji", city: "tokyo", area: "아사쿠사·우에노", name: "센소지", category: "sight", stayMin: 60, tags: ["사원", "전통"], timeSlot: "morning", note: "도쿄에서 가장 오래된 사원, 아침 일찍 가면 한결 여유로워요.", mapQuery: "浅草寺 Senso-ji" },
      { id: "tk-crossing", city: "tokyo", area: "시부야", name: "시부야 스크램블 교차로", category: "sight", stayMin: 30, tags: ["랜드마크", "사진"], timeSlot: "evening", note: "수많은 사람이 한꺼번에 건너는 도쿄의 상징 같은 장면.", mapQuery: "渋谷スクランブル交差点 Shibuya Crossing" },
      { id: "tk-meiji", city: "tokyo", area: "하라주쿠", name: "메이지 신궁", category: "sight", stayMin: 60, tags: ["신사", "숲길"], timeSlot: "morning", note: "도심 한가운데 울창한 숲길을 걷는 기분이 특별해요.", mapQuery: "明治神宮 Meiji Jingu" },
      { id: "tk-gyoen", city: "tokyo", area: "신주쿠", name: "신주쿠 교엔", category: "sight", stayMin: 90, tags: ["정원", "산책"], timeSlot: "afternoon", note: "넓은 잔디와 정원, 쉬어가기 좋은 도심 속 공원.", mapQuery: "新宿御苑 Shinjuku Gyoen" },
      { id: "tk-tsukiji", city: "tokyo", area: "긴자·도쿄역", name: "츠키지 장외시장", category: "food", stayMin: 60, tags: ["시장", "해산물"], timeSlot: "morning", note: "해산물과 길거리 간식을 조금씩 맛보는 재미가 있어요.", mapQuery: "築地場外市場 Tsukiji Outer Market" },
      { id: "tk-omoide", city: "tokyo", area: "신주쿠", name: "오모이데 요코초", category: "food", stayMin: 60, tags: ["골목", "꼬치"], timeSlot: "night", note: "좁은 골목의 작은 꼬치집들이 이어진 레트로한 거리.", mapQuery: "思い出横丁 Omoide Yokocho" },
      { id: "tk-ramen-street", city: "tokyo", area: "긴자·도쿄역", name: "도쿄 라멘 스트리트", category: "food", stayMin: 45, tags: ["라멘", "역 안"], timeSlot: "any", note: "도쿄역 안에서 여러 라멘 가게를 한 번에 만날 수 있어요.", mapQuery: "東京ラーメンストリート Tokyo Ramen Street" },
      { id: "tk-takeshita", city: "tokyo", area: "하라주쿠", name: "다케시타 거리", category: "shop", stayMin: 60, tags: ["패션", "디저트"], timeSlot: "afternoon", note: "개성 넘치는 패션과 달콤한 간식이 가득한 거리.", mapQuery: "竹下通り Takeshita Street" },
      { id: "tk-akiba", city: "tokyo", area: "아키하바라", name: "아키하바라 전자상가", category: "shop", stayMin: 90, tags: ["전자제품", "애니"], timeSlot: "afternoon", note: "전자제품과 애니메이션 굿즈의 성지.", mapQuery: "秋葉原電気街 Akihabara Electric Town" },
      { id: "tk-ginza", city: "tokyo", area: "긴자·도쿄역", name: "긴자 거리", category: "shop", stayMin: 90, tags: ["백화점", "브랜드"], timeSlot: "afternoon", note: "백화점과 플래그십 스토어가 늘어선 고급 쇼핑가.", mapQuery: "銀座 Ginza" },
    ],
    goodToKnow: commonGood("교통카드(Suica, PASMO) 하나면 전철과 버스, 편의점 결제까지 편해요."),
    smokingTips: SMOKING,
  },
  {
    id: "osaka",
    name: "오사카",
    tagline: "먹다 지칠 때까지, 유쾌한 맛의 도시",
    flightTime: "인천에서 약 1시간 40분",
    areas: ["난바·도톤보리", "우메다", "신세카이·텐노지", "오사카성", "유니버설시티"],
    stayAreas: [
      { area: "난바·도톤보리", vibe: "먹거리와 네온사인이 가득한 오사카의 심장", pros: ["맛집이 걸어서 닿는 거리", "공항 직행 열차"], cons: ["밤늦게까지 시끄러울 수 있음"], keywords: ["첫 여행", "맛집 위주", "밤 문화", "쇼핑 위주"] },
      { area: "우메다", vibe: "교통이 편한 세련된 도심", pros: ["교토·고베 등 근교 이동이 편함", "대형 쇼핑몰"], cons: ["역 지하가 복잡함"], keywords: ["이동 최소화", "쇼핑 위주", "첫 여행"] },
      { area: "신세카이·텐노지", vibe: "레트로한 서민 정취", pros: ["관광 명소와 가까움", "로컬 분위기"], cons: ["밤엔 다소 한산함"], keywords: ["관광 위주", "맛집 위주"] },
      { area: "유니버설시티", vibe: "테마파크 바로 앞", pros: ["유니버설 스튜디오 접근 최고"], cons: ["시내 관광은 이동 필요"], keywords: ["관광 위주"] },
    ],
    places: [
      { id: "os-castle", city: "osaka", area: "오사카성", name: "오사카성", category: "sight", stayMin: 90, tags: ["성", "공원"], timeSlot: "morning", note: "넓은 공원과 함께 둘러보는 오사카의 대표 명소.", mapQuery: "大阪城 Osaka Castle" },
      { id: "os-dotonbori", city: "osaka", area: "난바·도톤보리", name: "도톤보리", category: "sight", stayMin: 60, tags: ["네온", "운하"], timeSlot: "evening", note: "화려한 간판과 운하, 오사카 하면 떠오르는 그 풍경.", mapQuery: "道頓堀 Dotonbori" },
      { id: "os-tsutenkaku", city: "osaka", area: "신세카이·텐노지", name: "츠텐카쿠", category: "sight", stayMin: 45, tags: ["전망", "레트로"], timeSlot: "afternoon", note: "레트로한 신세카이 거리의 상징 같은 타워.", mapQuery: "通天閣 Tsutenkaku" },
      { id: "os-usj", city: "osaka", area: "유니버설시티", name: "유니버설 스튜디오 재팬", category: "experience", stayMin: 480, tags: ["테마파크", "하루 코스"], timeSlot: "any", note: "하루를 통째로 비워둘 만한 테마파크.", mapQuery: "ユニバーサル・スタジオ・ジャパン Universal Studios Japan" },
      { id: "os-kuromon", city: "osaka", area: "난바·도톤보리", name: "구로몬 시장", category: "food", stayMin: 60, tags: ["시장", "해산물"], timeSlot: "morning", note: "'오사카의 부엌'이라 불리는 활기찬 시장.", mapQuery: "黒門市場 Kuromon Market" },
      { id: "os-takoyaki", city: "osaka", area: "난바·도톤보리", name: "도톤보리 타코야키 거리", category: "food", stayMin: 30, tags: ["타코야키", "길거리"], timeSlot: "any", note: "오사카에 왔다면 갓 구운 타코야키는 꼭.", mapQuery: "道頓堀 たこ焼き Dotonbori Takoyaki" },
      { id: "os-kushikatsu", city: "osaka", area: "신세카이·텐노지", name: "신세카이 쿠시카츠 골목", category: "food", stayMin: 60, tags: ["쿠시카츠", "로컬"], timeSlot: "evening", note: "소스는 한 번만 찍는 게 규칙인 오사카식 꼬치튀김.", mapQuery: "新世界 串カツ Shinsekai Kushikatsu" },
      { id: "os-shinsaibashi", city: "osaka", area: "난바·도톤보리", name: "신사이바시스지 상점가", category: "shop", stayMin: 90, tags: ["아케이드", "드럭스토어"], timeSlot: "afternoon", note: "비 와도 걱정 없는 긴 지붕 아래 쇼핑 거리.", mapQuery: "心斎橋筋商店街 Shinsaibashi-suji" },
      { id: "os-umeda", city: "osaka", area: "우메다", name: "우메다 스카이 빌딩", category: "night", stayMin: 60, tags: ["전망대", "야경"], timeSlot: "night", note: "공중 정원에서 내려다보는 오사카 야경.", mapQuery: "梅田スカイビル Umeda Sky Building" },
    ],
    goodToKnow: commonGood("교통카드(ICOCA 등) 하나면 전철과 버스를 편하게 탈 수 있어요."),
    smokingTips: SMOKING,
  },
];

export interface CityListItem {
  id: string;
  name: string;
  tagline: string;
  ready: boolean;
}

export const cityList: CityListItem[] = [
  ...cities.map((c) => ({ id: c.id, name: c.name, tagline: c.tagline, ready: true })),
  { id: "kyoto", name: "교토", tagline: "준비 중이에요", ready: false },
  { id: "fukuoka", name: "후쿠오카", tagline: "준비 중이에요", ready: false },
];

export const getCity = (id: string) => cities.find((c) => c.id === id);

export const OSAKA_AREA_ORDER = ["우메다", "난바·도톤보리", "신세카이·텐노지", "오사카성", "유니버설시티"];

export interface BriefingArea {
  area: string;
  character: string;
  goodDay: string;
  placeIds: string[];
  position: string;
  editorNote: string;
}

export const osakaBriefingAreas: BriefingArea[] = [
  { area: "우메다", character: "큰 쇼핑몰과 야경이 어우러진 도심이에요.", goodDay: "쇼핑과 야경을 함께 즐기는 날", placeIds: ["os-umeda"], position: "미도스지선 우메다역", editorNote: "여기에 직접 다녀온 사람의 팁이 들어가요 (샘플)" },
  { area: "난바·도톤보리", character: "먹거리와 네온사인이 가득한 동네예요.", goodDay: "먹고 걷고 쇼핑하는 날", placeIds: ["os-dotonbori", "os-kuromon", "os-shinsaibashi"], position: "미도스지선 난바역", editorNote: "여기에 직접 다녀온 사람의 팁이 들어가요 (샘플)" },
  { area: "신세카이·텐노지", character: "레트로한 거리에서 로컬 분위기를 만나요.", goodDay: "옛 거리와 꼬치튀김을 즐기는 날", placeIds: ["os-tsutenkaku", "os-kushikatsu"], position: "미도스지선 텐노지역", editorNote: "여기에 직접 다녀온 사람의 팁이 들어가요 (샘플)" },
  { area: "오사카성", character: "성 주변 공원을 여유롭게 걷는 곳이에요.", goodDay: "공원에서 산책하는 날", placeIds: ["os-castle"], position: "별도 이동", editorNote: "여기에 직접 다녀온 사람의 팁이 들어가요 (샘플)" },
  { area: "유니버설시티", character: "테마파크에 하루를 맡기는 동네예요.", goodDay: "테마파크를 즐기는 날", placeIds: ["os-usj"], position: "별도 이동", editorNote: "여기에 직접 다녀온 사람의 팁이 들어가요 (샘플)" },
];

export const osakaBriefingSteps = ["도시 한눈에", "동네별 성격", "이동 방법", "먹기와 쇼핑", "이것만은 지켜요", "가고 싶은 곳 고르기"];
export const briefingRemainingMinutes = (step: number) => (6 - step) * 3;
export const osakaBriefingCore: Record<number, { title: string; points: string[]; details: string[] }> = {
  2: {
    title: "이동 방법",
    points: ["1. 간사이공항에서 난바까지는 난카이 라피트가 편해요.", "2. 교통 IC카드는 도착하자마자 준비하세요.", "3. 오사카 핵심은 미도스지선 하나로 이어져요."],
    details: ["패스는 방문할 곳과 이용할 노선을 먼저 정한 뒤 비교해 보세요. 모든 교통수단에 쓸 수 있는 것은 아니에요.", "환승할 때는 노선 이름과 진행 방향을 확인하세요. 같은 역 이름이어도 운영 회사에 따라 개찰구가 다를 수 있어요."],
  },
  3: {
    title: "먹기와 쇼핑",
    points: ["1. 오사카는 '먹다가 망한다'는 말이 있을 만큼 먹는 도시예요.", "2. 길거리 음식은 도톤보리와 구로몬시장 쪽에 몰려 있어요.", "3. 쇼핑은 난바와 우메다에 모여 있어요."],
    details: [],
  },
  4: {
    title: "이것만은 지켜요",
    points: ["1. 길거리 흡연은 금지된 곳이 많아요. 지정 구역에서만 피우세요.", "2. 작은 가게는 현금만 받는 곳이 있어요.", "3. 에스컬레이터는 오사카에서는 보통 오른쪽에 서요."],
    details: ["과태료는 지역(구)마다 다르고, 적발 시 현장에서 부과될 수 있어요.", "일본은 2020년부터 실내 금연이 원칙이에요. 가게 입구에 '喫煙可' 표시가 있는지 확인하세요."],
  },
};

export const briefingTaxFree = {
  title: "면세 (2026.11 제도 변경)",
  body: "2026년 11월 1일부터 일본 면세는 '환급 방식'이에요. 매장에서는 세금 포함 가격으로 결제하고, 출국할 때 세관의 반출 확인을 받은 뒤 소비세 상당액을 돌려받아요. 환급 방법과 수수료, 구매 금액 조건은 매장마다 다를 수 있으니 계산대에서 꼭 확인하세요.",
};

export const sampleOsakaPlaceIds = ["os-castle", "os-dotonbori", "os-tsutenkaku", "os-usj", "os-kuromon", "os-takoyaki", "os-kushikatsu", "os-shinsaibashi"];

export function areaOrder(cityId: string): string[] {
  return cityId === "osaka" ? OSAKA_AREA_ORDER : getCity(cityId)?.areas ?? [];
}
