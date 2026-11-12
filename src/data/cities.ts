import { OSAKA_SHOPPING_SPOTS } from "@/data/osakaShopping";
export type Category = "sight" | "food" | "shop" | "night" | "experience";
export type TimeSlot = "morning" | "afternoon" | "evening" | "night" | "any";

export interface Place {
  id: string;
  city: string;
  area: string;
  name: string;
  category: Category;
  stayMin: number;
  mealKind?: "snack" | "light" | "full";
  fullDay?: boolean;
  tags: string[];
  timeSlot: TimeSlot;
  note: string;
  mapQuery: string;
  closedDay?: string;
  storeType?: "official" | "resale" | "street";
  nameJa?: string;
  sourceType?: "official" | "youtuberPick" | "youtuberTip";
}

export interface SmokingSpot {
  area: string;
  name: string;
  mapQuery: string;
  setting: string;
  hours: string;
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
  smokingSpots?: SmokingSpot[];
}

export const STAY_STYLES = ["첫 여행", "관광 위주", "쇼핑 위주", "맛집 위주", "밤 문화", "이동 최소화"];

const TAX_FREE =
  "면세 (2026.11 제도 변경): 2026년 11월 1일부터 일본 면세는 '환급 방식'이에요. 매장에서는 세금 포함 가격으로 결제하고, 출국할 때 세관의 반출 확인을 받은 뒤 소비세 상당액을 돌려받아요. 환급 방법과 수수료, 구매 금액 조건은 매장마다 다를 수 있으니 계산대에서 꼭 확인하세요.";

const SMOKING = [
  "길거리 흡연 금지 지역이 많아요.",
  "흡연은 지정된 흡연 구역에서만 하세요.",
];

const OSAKA_SMOKING_RULES = [
  "오사카시는 2025년 1월부터 시내 전역에서 길거리 흡연이 금지예요. 가열식 담배도 포함이에요.",
  "공공장소에서 피우면 현장에서 과태료 1,000엔이 부과될 수 있어요. 휴대용 재떨이가 있어도 길에서는 피울 수 없어요.",
  "실내는 원칙적으로 금연이에요. 오사카부에서는 객석 면적이 약 30㎡ 이하인 작은 가게만 흡연이 가능해요. 입구의 '喫煙可' 표시를 확인하세요.",
  "20세 미만은 흡연 구역에 들어갈 수 없어요.",
  "가게나 상업시설 안의 흡연실은 그 시설을 이용하는 사람만 쓸 수 있어요.",
  "가열식 담배도 길거리 흡연 금지 대상이에요.",
];

const sp = (area: string, name: string, mapQuery: string, setting: string, hours: string): SmokingSpot => ({ area, name, mapQuery, setting, hours });
const OSAKA_SMOKING_SPOTS: SmokingSpot[] = [
  sp("우메다", "THE TOBACCO UMEDA (오사카역 앞 제1빌딩 1층)", "THE TOBACCO UMEDA 大阪駅前第1ビル", "실내", "월~금(공휴일 포함) 9~21시"),
  sp("우메다", "니시우메다공원 흡연소", "西梅田公園喫煙所", "옥외 개방형", "24시간"),
  sp("신사이바시·미나미호리에", "THE TOBACCO YOTSUBASHI (미나미호리에, 지하 1층)", "THE TOBACCO YOTSUBASHI 三共四ツ橋ビル", "실내", "월~금(공휴일 포함) 7~24시"),
  sp("신사이바시·미나미호리에", "요츠바시스지 교차로 흡연소", "四ツ橋筋交差点喫煙所 新町", "옥외 개방형", "24시간"),
  sp("난바·도톤보리", "난바 흡연소 (난바 5초메)", "なんば喫煙所 難波5丁目", "옥외 폐쇄형", "7~23시"),
  sp("난바·도톤보리", "호텔 닛세이 지정 흡연소", "ホテルニッセイ大阪市指定喫煙所 難波千日前", "옥외 폐쇄형", "6~23시"),
  sp("신세카이·텐노지", "텐노지역 공원 출구 흡연소", "天王寺駅公園口喫煙所", "옥외 개방형", "24시간"),
  sp("오사카성", "오사카성 공원 남쪽 흡연소", "大阪城公園南喫煙所", "옥외 폐쇄형", "7~20시"),
  sp("오사카성", "오사카성 버스 주차장 흡연소", "大阪城バス駐車場喫煙所", "옥외 개방형", "24시간"),
  sp("오사카성", "오사카성 야구장 옆 흡연소", "大阪城野球場横喫煙所", "옥외 개방형", "24시간"),
  sp("유니버설시티", "유니버설시티역 앞 흡연소", "ユニバーサルシティ駅前喫煙所", "옥외 폐쇄형", "7~20시"),
  sp("유니버설시티", "사쿠라지마 북공원 흡연소", "桜島北公園喫煙所", "옥외 폐쇄형", "7~22시"),
];

type F = [string, string, string, string, number, TimeSlot, string | undefined, string[], string];
const food = (rows: F[]): Place[] => rows.map(([id, area, name, mapQuery, stayMin, timeSlot, closedDay, tags, note]): Place => ({ id, city: "osaka", area, name, category: "food", mapQuery, stayMin, timeSlot, tags, note, ...(closedDay ? { closedDay } : {}) }));
const OSAKA_FOOD = food([
  ["umeda-hanadako", "우메다", "하나다코", "はなだこ 新梅田食道街 Hanadako Umeda", 20, "any", undefined, [], "파가 듬뿍 올라간 네기마요 타코야키로 유명해요. 줄이 길어도 회전이 빠른 편이에요."],
  ["umeda-ikayaki", "우메다", "한신 이카야키", "阪神名物 いか焼き 阪神百貨店梅田本店 スナックパーク", 20, "any", undefined, [], "오징어가 들어간 쫀득한 오사카식 간식이에요. 앉아서 먹으려면 한신백화점 지하 1층 스낵파크 점포로 가세요."],
  ["umeda-kiji", "우메다", "오코노미야키 키지 본점", "お好み焼 きじ 新梅田食道街 Okonomiyaki Kiji", 60, "afternoon", "일요일", [], "오사카를 대표하는 오코노미야키 가게예요. 대기가 1시간 넘을 수 있고 1인 1메뉴가 원칙이에요. 좁은 계단을 올라가야 해서 캐리어는 먼저 맡기고 가세요."],
  ["namba-mizuno", "난바·도톤보리", "미즈노", "お好み焼 美津の 道頓堀 Okonomiyaki Mizuno", 60, "afternoon", undefined, [], "도톤보리의 오코노미야키 노포예요. 직원이 철판에서 직접 구워줘요. 늦은 시간에는 줄 서기가 마감될 수 있어요."],
  ["namba-wanaka", "난바·도톤보리", "와나카 센니치마에 본점", "たこ焼道楽 わなか 千日前本店 Takoyaki Wanaka Sennichimae", 20, "any", undefined, ["현금 위주 (리뷰 기준)"], "겉은 바삭하고 속은 촉촉한 타코야키 전문점이에요. 카드가 안 될 수 있으니 현금을 준비하세요."],
  ["namba-kinryu", "난바·도톤보리", "킨류라멘 도톤보리점", "金龍ラーメン 道頓堀店 Kinryu Ramen Dotonbori", 30, "night", undefined, [], "24시간 영업하는 돈코츠 라멘집이에요. 자판기로 주문하고, 김치와 마늘 토핑을 무료로 더 넣을 수 있어요."],
  ["shinsekai-yaekatsu", "신세카이·텐노지", "쿠시카츠 야에카츠", "新世界 串カツ 八重勝 Yaekatsu Shinsekai", 60, "evening", "목요일", [], "신세카이에서 현지 손님이 많은 쿠시카츠 가게예요. 바로 튀겨서 내주는 꼬치를 맥주와 함께 즐기기 좋아요."],
  ["shinsekai-daruma", "신세카이·텐노지", "쿠시카츠 다루마 신세카이 총본점", "元祖串かつ だるま 新世界総本店 Kushikatsu Daruma Shinsekai", 60, "evening", undefined, [], "쿠시카츠의 대표 가게예요. 카운터에서 1인으로도 편하게 먹을 수 있고, 줄이 길 수 있어요."],
  ["tennoji-yamachan", "신세카이·텐노지", "아베노 타코야키 야마짱 본점", "あべのたこやき やまちゃん 本店 Takoyaki Yamachan Honten", 20, "evening", undefined, ["현금 위주 (리뷰 기준)"], "소스 없이도 감칠맛이 진하게 먹을 수 있는 타코야키예요. 앉을 자리가 없어서 서서 먹고, 리뷰 기준으로 현금 위주예요."],
  ["castle-goodspoon", "오사카성", "굿 스푼 조테라스점", "good spoon JO-TERRACE OSAKA 大阪城公園", 60, "afternoon", undefined, [], "오사카성 공원 바로 앞 조테라스 2층에 있는 식당이에요. QR 코드로 주문해요."],
  ["castle-tokumasa", "오사카성", "도쿠마사 모리노미야점", "得正 森ノ宮店 Tokumasa Udon Morinomiya", 40, "afternoon", "월요일", [], "카레 우동이 대표 메뉴예요. 점심 시간대만 영업하니 오사카성 가기 전에 들르세요."],
  ["castle-friendship", "오사카성", "양식과 맥주 프렌드십", "洋食とビール フレンドシップ 森ノ宮 Friendship Morinomiya", 50, "afternoon", undefined, ["현금 위주 (리뷰 기준)"], "오므라이스와 튀김 정식을 파는 경양식집이에요. 리뷰 기준으로 현금 위주이며, 점심과 저녁 사이에 쉬는 시간이 있어요."],
  ["usj-shakeshack", "유니버설시티", "쉐이크쉑 (더 파크 프론트 호텔)", "Shake Shack ザ パーク フロント ホテル アット ユニバーサル・スタジオ・ジャパン", 40, "evening", undefined, [], "파크 밖에서 햄버거로 식사를 해결하기 좋아요. 키오스크에서 언어를 고를 수 있어요."],
  ["usj-fugetsu", "유니버설시티", "츠루하시 후게츠 시티워크점", "鶴橋風月 ユニバーサル・シティウォーク大阪店", 60, "evening", undefined, [], "직원이 테이블 철판에서 구워주는 오코노미야키예요. 저녁에는 대기가 길 수 있어요."],
  ["usj-pomme", "유니버설시티", "폼노키 시티워크점", "ポムの樹 ユニバーサル・シティウォーク大阪店", 50, "evening", undefined, [], "사이즈를 고를 수 있는 오므라이스 전문점이에요. 태블릿 주문 화면에서 영어를 선택할 수 있어요."],
]);

type S = [string, string, string, "official" | "resale" | "street", string, number, string];
const HORIE = "신사이바시·미나미호리에";
const OSAKA_SHOPS: Place[] = ([
  ["horie-orange", HORIE, "오렌지 스트리트", "street", "立花通り オレンジストリート 南堀江 Orange Street Osaka", 120, "미나미호리에에 있는 패션 거리예요. 스트릿 브랜드 매장, 중고 편집숍, 카페가 모여 있어요."],
  ["horie-supreme", HORIE, "슈프림 오사카", "official", "Supreme Osaka 南堀江1-9-8", 40, "오렌지 스트리트 일대에 있는 슈프림 공식 매장이에요. 매장 안 촬영이 제한될 수 있어요."],
  ["horie-bape", HORIE, "베이프 스토어 오사카", "official", "BAPE STORE OSAKA 南堀江1-19-2", 40, "미나미호리에에 있는 베이프 공식 매장이에요. 세컨드 라인 AAPE 매장도 가까이에 있어요."],
  ["horie-hoods", HORIE, "후즈 오사카 (NEIGHBORHOOD·WTAPS)", "official", "HOODS OSAKA 南堀江1-19-22", 30, "네이버후드와 더블탭스를 다루는 매장이에요. 시기에 따라 재고가 적을 수 있어요."],
  ["horie-undefeated", HORIE, "언디피티드 오사카", "official", "UNDEFEATED OSAKA 南堀江1-15-13", 30, "스니커즈와 스트릿웨어를 다루는 공식 매장이에요."],
  ["horie-palace", HORIE, "팔라스 오사카", "official", "PALACE SKATEBOARDS OSAKA 南船場3-3-21", 30, "미나미센바에 있는 팔라스 공식 매장이에요. 신상 발매일에는 구매 제한이 있을 수 있어요."],
  ["umeda-chromehearts", "우메다", "크롬하츠 우메다", "official", "CHROME HEARTS グランフロント大阪 南館", 30, "그랑프론트 오사카 남관 1층에 있는 크롬하츠 공식 매장이에요."],
  ["horie-kindal-horie", HORIE, "킨달 호리에점", "resale", "kindal 堀江店 南堀江1-24-10", 60, "오렌지 스트리트 안에 있는 중고 편집숍이에요. 의류, 신발, 가방을 다뤄요."],
  ["amemura-kindal", HORIE, "킨달 아메리카무라점", "resale", "kindal アメリカ村店 西心斎橋2-18-7", 60, "아메리카무라에 있는 대형 중고 매장이에요. 2~4층으로 나뉘어 있어요."],
  ["horie-rinkan", HORIE, "린칸 미나미호리에점", "resale", "RINKAN 南堀江店 南堀江1-9-1", 40, "명품과 스트릿 브랜드의 중고·리셀 매장이에요."],
] as S[]).map(([id, area, name, storeType, mapQuery, stayMin, note]): Place => ({ id, city: "osaka", area, name, category: "shop", storeType, mapQuery, stayMin, timeSlot: "afternoon", tags: [], note }));

export const foodNote = "확인일 2026.11.11 · 구글 장소 데이터 기준이에요. 정기휴무와 영업시간은 바뀔 수 있으니 방문 전 구글맵에서 확인하세요.";
export const streetShoppingTips = {
  title: "스트릿 패션 쇼핑 팁",
  lines: [
    "미나미호리에의 오렌지 스트리트에 스트릿 브랜드 매장과 중고 편집숍이 모여 있어요.",
    "가격은 환율과 품목에 따라 달라요. 한국 가격과 꼭 비교해보세요.",
    "매장에 따라 시착이 제한될 수 있어요. 사이즈는 미리 확인하세요.",
    "대부분의 매장이 저녁 8시 전후에 문을 닫아요. 매장마다 달라요.",
    "중고·리셀 매장은 '중고·리셀' 라벨로 구분했어요. 제품 상태는 직접 확인하세요.",
  ],
};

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
    areas: ["우메다", "신사이바시·미나미호리에", "난바·도톤보리", "신세카이·텐노지", "오사카성", "유니버설시티"],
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
      ...OSAKA_FOOD,
      ...OSAKA_SHOPS,
      ...OSAKA_SHOPPING_SPOTS,
    ],
    goodToKnow: commonGood("교통카드(ICOCA 등) 하나면 전철과 버스를 편하게 탈 수 있어요."),
    smokingTips: OSAKA_SMOKING_RULES,
    smokingSpots: OSAKA_SMOKING_SPOTS,
  },
];

// Meal categories are planning defaults, not opening hours or verified visit durations.
const snackIds = new Set(["umeda-hanadako", "umeda-ikayaki", "namba-wanaka", "tennoji-yamachan", "os-kuromon", "os-takoyaki", "tk-tsukiji"]);
const lightIds = new Set(["namba-kinryu", "castle-tokumasa", "usj-shakeshack"]);
const fullIds = new Set(["umeda-kiji", "namba-mizuno", "shinsekai-yaekatsu", "shinsekai-daruma", "castle-goodspoon", "castle-friendship", "usj-fugetsu", "usj-pomme"]);
for (const city of cities) {
  for (const place of city.places) {
    if (place.name.includes("유니버설 스튜디오")) place.fullDay = true;
    if (place.category !== "food") continue;
    if (snackIds.has(place.id)) {
      place.mealKind = "snack";
      place.stayMin = 20;
    } else if (lightIds.has(place.id)) {
      place.mealKind = "light";
      place.stayMin = Math.max(40, place.stayMin);
    } else if (fullIds.has(place.id) || place.stayMin < 40) {
      place.mealKind = "full";
      place.stayMin = Math.max(70, place.stayMin);
    }
  }
}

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

export const OSAKA_AREA_ORDER = ["우메다", "신사이바시·미나미호리에", "난바·도톤보리", "신세카이·텐노지", "오사카성", "유니버설시티"];

export interface BriefingArea {
  area: string;
  character: string;
  goodDay: string;
  placeIds: string[];
  position: string;
  editorNote: string;
}

// Fill editorNote with a verified first-hand tip; leave it empty to hide the highlighted box.
export const osakaBriefingAreas: BriefingArea[] = [
  { area: "우메다", character: "큰 쇼핑몰과 야경이 어우러진 도심이에요.", goodDay: "쇼핑과 야경을 함께 즐기는 날", placeIds: ["os-umeda"], position: "미도스지선 우메다역", editorNote: "" },
  { area: "신사이바시·미나미호리에", character: "스트릿 패션 매장과 중고 편집숍이 모인 쇼핑 동네예요.", goodDay: "쇼핑 위주의 하루", placeIds: ["horie-orange", "horie-supreme", "horie-kindal-horie"], position: "신사이바시역에서 걸어갈 수 있고, 요츠바시역이 가까워요.", editorNote: "" },
  { area: "난바·도톤보리", character: "먹거리와 네온사인이 가득한 동네예요.", goodDay: "먹고 걷고 쇼핑하는 날", placeIds: ["os-dotonbori", "os-kuromon", "os-shinsaibashi"], position: "미도스지선 난바역", editorNote: "" },
  { area: "신세카이·텐노지", character: "레트로한 거리에서 로컬 분위기를 만나요.", goodDay: "옛 거리와 꼬치튀김을 즐기는 날", placeIds: ["os-tsutenkaku", "os-kushikatsu"], position: "미도스지선 텐노지역", editorNote: "" },
  { area: "오사카성", character: "성 주변 공원을 여유롭게 걷는 곳이에요.", goodDay: "공원에서 산책하는 날", placeIds: ["os-castle"], position: "별도 이동", editorNote: "" },
  { area: "유니버설시티", character: "테마파크에 하루를 맡기는 동네예요.", goodDay: "테마파크를 즐기는 날", placeIds: ["os-usj"], position: "별도 이동", editorNote: "" },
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
    points: ["1. 오사카는 '먹다가 망한다'는 말이 있을 만큼 먹는 도시예요.", "2. 길거리 음식은 도톤보리와 구로몬시장 쪽에 몰려 있어요.", "3. 스트릿 패션은 미나미호리에의 오렌지 스트리트, 쇼핑몰은 난바와 우메다에 모여 있어요."],
    details: [],
  },
  4: {
    title: "이것만은 지켜요",
    points: ["1. 오사카시는 길거리 흡연이 시내 전역에서 금지예요. 흡연소에서만 피우세요.", "2. 작은 가게는 현금만 받는 곳이 있어요.", "3. 에스컬레이터는 오사카에서는 보통 오른쪽에 서요."],
    details: ["공공장소에서 피우면 현장에서 과태료 1,000엔이 부과될 수 있어요.", "실내는 원칙적으로 금연이에요. 작은 가게만 흡연이 가능하니 입구의 '喫煙可' 표시를 확인하세요."],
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
