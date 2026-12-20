import { OFFICIAL_LINKS } from "@/config/links";
import type { Place } from "@/data/cities";

export type SourceType = "official" | "youtuberPick" | "youtuberTip";
export interface SourcedLine { text: string; sourceType: SourceType }
export interface MustKnowCard { title: string; sourceType: SourceType; lines: string[]; tip?: SourcedLine; /** Overrides the default "as of" label. */ checked?: string; link?: { href: string; label: string } }
export interface ShoppingItem { id: string; name: string; nameJa: string; reason: string; caution?: string; sourceType: SourceType; tip?: SourcedLine }
export interface ShoppingCategory { id: string; title: string; note?: SourcedLine; items: ShoppingItem[]; bottom?: SourcedLine }

export const SOURCE_LABEL: Record<SourceType, { badge: string; sub?: string }> = {
  official: { badge: "공식 확인", sub: "2026년 11월 기준" },
  youtuberPick: { badge: "유튜버 추천" },
  youtuberTip: { badge: "유튜버 팁", sub: "시기에 따라 달라질 수 있어요" },
};

export const MUST_KNOW: MustKnowCard[] = [
  { title: "면세는 이제 '나중에 돌려받는' 방식이에요", sourceType: "official", checked: "2026년 12월 기준", link: { href: OFFICIAL_LINKS.kixTaxRefund, label: "오사카 세관 간사이공항 환급 안내 (한국어 PDF)" }, lines: [
    "2026년 11월 1일부터 면세 매장에서도 세금이 포함된 가격으로 먼저 결제해요.",
    "같은 매장에서 하루에 산 금액이 세금 빼고 5,000엔 이상이어야 대상이에요.",
    "출국할 때 공항에서 세관 확인을 받으면 나중에 세금을 돌려받아요. 받는 방법과 수수료는 매장마다 다르니 계산할 때 물어보세요.",
    "간사이공항에서는 국제선 출발 로비의 전용 키오스크에 여권을 스캔하거나, 전용 와이파이에 연결해 Visit Japan Web으로 해요. 1터미널은 4층이에요.",
    "화면이 녹색이면 끝이에요. 빨간색이면 세관 검사 장소에서 산 물건을 보여 줘야 해요.",
    "세관 확인은 캐리어를 부치기 전, 보안검색을 통과하기 전에 해야 해요. 먼저 부치면 돌려받지 못할 수 있으니 공항에 일찍 가세요.",
    "확인은 영수증 단위예요. 한 영수증에 있는 물건 중 하나라도 없으면 그 영수증 전체를 돌려받지 못해요.",
    "일본에서 뜯어서 쓰거나 먹은 물건은 돌려받지 못해요.",
    "산 날부터 90일 안에 출국하면서 확인받아야 해요.",
  ], tip: { sourceType: "youtuberTip", text: "현지에서 바로 먹거나 쓸 물건은 계산할 때 따로 계산해 달라고 하세요. 면세 영수증과 섞이지 않게요." } },
  { title: "한국에 가져오면 안 되는 것", sourceType: "official", lines: [
    "이브(EVE) 진통제: 국내 반입이 금지된 성분이 들어 있어요.",
    "곤약젤리: 컵 모양도, 파우치 모양도 반입이 제한돼요.",
    "고기가 들어간 음식: 만두, 소시지처럼 고기가 들어간 음식은 폐기 대상이에요. 신고하지 않으면 과태료가 나올 수 있어요.",
    "의약품: 6병 이하라도 3개월 복용량을 넘으면 세금이 붙거나 반입이 제한될 수 있어요.",
  ] },
  { title: "한국 입국 면세 한도", sourceType: "official", lines: [
    "기본 면세 한도는 1인당 800달러예요.",
    "술은 따로 계산해요. 합계 2L 이하이면서 400달러 이하면 돼요. 병 수 제한은 없어요.",
    "담배는 궐련 200개비까지예요. 종류를 섞어 가져오면 한 종류만 면세돼요.",
  ] },
  { title: "보조배터리 규정이 또 바뀌어요", sourceType: "official", checked: "2026년 12월 기준", lines: [
    "보조배터리는 캐리어에 넣지 말고 직접 들고 타야 해요. 1인당 2개까지예요.",
    "보조배터리 용량은 한 개에 100Wh 이하로 챙기세요. 2026년 12월 31일까지는 160Wh 이하지만, 2027년 1월 1일부터 일본 항공사들이 100Wh 이하로 줄여요. 흔히 쓰는 10,000~20,000mAh는 대부분 100Wh 이하예요.",
    "기내에서는 보조배터리를 충전하거나, 보조배터리로 휴대폰을 충전하면 안 돼요. 머리 위 선반에도 넣지 마세요.",
    "보조배터리 규정은 항공사마다 다를 수 있으니 타기 전에 항공사 안내를 확인하세요.",
  ] },
  { title: "비행기 탈 때 주의할 것", sourceType: "official", lines: [
    "라이터는 1인당 1개만, 주머니에 직접 지니고 타야 해요. 가방이나 캐리어에 넣으면 안 돼요.",
    "토치·터보 라이터는 아예 비행기에 가지고 탈 수 없어요.",
    "기내에 들고 타는 액체는 한 병에 100ml 이하만 돼요. 소스, 스프레이, 술은 캐리어에 넣으세요.",
  ] },
];

const P = "youtuberPick" as const;
type Row = [string, string, string] | [string, string, string, string];
const items = (prefix: string, rows: Row[]): ShoppingItem[] => rows.map(([name, nameJa, reason, caution], i) => ({ id: `${prefix}-${i + 1}`, name, nameJa, reason, sourceType: P, ...(caution ? { caution } : {}) }));

export const SHOPPING_CATEGORIES: ShoppingCategory[] = [
  { id: "drug", title: "돈키호테·드럭스토어", items: items("drug", [
    ["얼룩제거 펜", "LION トップ シミとりレスキュー", "라멘 국물이나 커피가 옷에 튀었을 때 물 없이 바로 지울 수 있어요."],
    ["오타이산 · 카베진", "太田胃散 / キャベジンコーワα", "많이 먹고 많이 마시는 여행에 챙겨 가는 소화제예요."],
    ["로키소닌S 테이프 · 휴족시간", "ロキソニンSテープ / 休足時間", "하루 종일 걷는 여행에서 다리 피로를 풀 때 많이 사요.", "⚠️ 휴족시간은 오래 두면 마르니 쓸 만큼만 사세요."],
    ["V로토 프리미엄 · 로토 디지아이 안약", "Vロートプレミアム / ロートデジアイ", "눈이 피곤할 때 쓰는 일본 대표 안약이에요.", "⚠️ 렌즈를 끼면 'コンタクト' 표시가 있는 제품을 고르세요."],
    ["케이프 헤어스프레이 (보라색)", "ケープ 3Dエクストラキープ", "딱딱하게 굳지 않고 앞머리를 오래 고정해 준다는 평이 많아요.", "⚠️ 스프레이라 캐리어에 넣어야 해요."],
    ["브레스케어", "小林製薬 ブレスケア", "고기·마늘·술 먹은 뒤 입 냄새를 잡을 때 많이 사요. 씹지 않고 삼키는 캡슐이에요."],
  ]) },
  { id: "gift", title: "선물·기념품", items: items("gift", [
    ["베이크 크리미 치즈", "森永 ベイク クリーミーチーズ", "작은 치즈케이크 같은 과자라 나눠 주기 좋아요."],
    ["슈가버터나무", "シュガーバターの木", "포장이 고급스러워 회사나 부모님 선물로 반응이 좋아요. 우메다 한큐 백화점 지하 식품관에서 살 수 있어요."],
    ["그랑칼비", "グランカルビー", "일반 감자칩보다 훨씬 두꺼운 백화점 한정 감자칩이에요."],
    ["후리카케", "のりたま / おとなのふりかけ", "가볍고 부피가 작아 부담 없이 사 가기 좋아요.", "⚠️ 고기 성분이 들어간 맛은 피하세요."],
  ]) },
  { id: "alcohol", title: "술", items: items("alcohol", [
    ["산토리 가쿠빈 · 산토리 올드", "角瓶 / サントリーオールド", "하이볼이나 온더락용으로 많이 사요."],
    ["히비키 · 야마자키 · 하쿠슈", "響 / 山崎 / 白州", "일본 대표 위스키예요.", "⚠️ 정가 매물은 품절이 잦아요."],
    ["편의점 위스키 하이볼 캔", "山崎・白州ハイボール缶", "보이면 바로 집으라는 말이 나올 만큼 한정 수량이에요. 숙소에서 마시기 좋아요."],
  ]), bottom: { sourceType: "official", text: "술은 합계 2L 이하, 400달러 이하까지 면세예요. 캐리어에 넣어 부치세요." } },
  { id: "conv", title: "편의점 (먹고 오기)", note: { sourceType: "official", text: "고기가 들어간 음식은 한국에 가져올 수 없어요. 일본에서 먹고 오세요." }, items: items("conv", [
    ["세븐일레븐 금(킨) 함바그", "セブンプレミアム ゴールド 金のハンバーグ", "숙소에서 맥주 안주로 많이 추천해요."],
    ["로손 가라아게군", "からあげクン", "한입 크기 치킨이라 걸으면서 먹기 좋아요. 계산대에서 주문해요."],
    ["브륄레 아이스크림", "オハヨー ブリュレ", "설탕 코팅을 깨 먹는 디저트예요. 저녁엔 품절이 잦아요."],
    ["타마고 산도", "たまごサンド", "아침으로 간단하게 먹기 좋은 계란 샌드위치예요."],
  ]) },
  { id: "fashion", title: "패션·신발", items: items("fashion", [
    ["유니클로 일본 한정 UT", "UNIQLO UT", "일본에서 먼저 나오는 애니 콜라보 티셔츠가 인기예요.", "⚠️ 인기 사이즈는 빨리 빠져요."],
    ["아식스 스포츠스타일", "ASICS SportStyle", "일본 브랜드라 대형 매장에 모델이 다양해요."],
    ["오니츠카 타이거 니폰 메이드", "Onitsuka Tiger NIPPON MADE", "일본에서 만드는 고급 라인이에요.", "⚠️ 중심가 매장은 줄이 길어요."],
    ["옴므 플리세 이세이미야케", "HOMME PLISSÉ ISSEY MIYAKE", "구김이 안 가서 여행용으로 편하다는 평이 많아요."],
  ]).map((item) => item.id === "fashion-4" ? { ...item, tip: { sourceType: "youtuberTip" as const, text: "검은색은 행거에 없을 때가 많아요. 직원에게 있는지 물어보세요." } } : item) },
  { id: "goods", title: "잡화·문구", items: items("goods", [
    ["쿠루토가 샤프", "クルトガ", "쓸 때마다 심이 돌아가 뾰족함이 유지되는 샤프예요.", "⚠️ 상위 모델은 품절이 심하고 구매 수량 제한이 있을 수 있어요."],
    ["제트스트림 볼펜", "ジェットストリーム", "부드럽게 써지는 일본 대표 볼펜이에요."],
    ["그린벨 손톱깎이", "GREEN BELL 匠の技", "한 번 사면 오래 쓴다는 평이 많아 선물로도 좋아요.", "⚠️ 캐리어에 넣으세요."],
    ["3COINS 캐리어 결합 폴딩백", "3COINS 折りたたみバッグ", "쇼핑으로 짐이 늘었을 때 캐리어 손잡이에 끼워 쓰기 좋아요."],
  ]) },
  { id: "chara", title: "캐릭터·가챠", items: items("chara", [
    ["닌텐도 오사카 · 포켓몬센터 오사카", "Nintendo OSAKA / ポケモンセンターオーサカ", "오사카 매장 한정 굿즈가 있어요. 다이마루 우메다점에 있어요."],
    ["가챠 (캡슐토이)", "ガチャガチャ", "남은 100엔 동전을 털기 좋아요.", "⚠️ 동전을 미리 챙기세요."],
  ]).map((item) => item.id === "chara-1" ? { ...item, tip: { sourceType: "youtuberTip" as const, text: "주말과 오후에는 계산 줄이 매우 길어요. 평일 오전이 나아요." } } : item) },
  { id: "smoker", title: "흡연자 아이템", note: { sourceType: "official", text: "오사카시는 길거리 흡연이 전면 금지예요. 휴대용 재떨이가 있어도 지정 흡연소에서만 피우세요." }, items: items("smoker", [
    ["휴대용 재떨이", "携帯灰皿", "흡연소에 재떨이가 없을 때를 대비해 현지인들이 많이 들고 다녀요."],
    ["민티아", "MINTIA", "주머니에 쏙 들어가는 크기라 흡연 후 입가심용으로 좋아요."],
  ]), bottom: { sourceType: "official", text: "라이터는 1인당 1개만 주머니에 지니고 비행기에 탈 수 있어요. 토치·터보 라이터는 안 돼요." } },
];

export const ALL_SHOPPING_ITEMS = SHOPPING_CATEGORIES.flatMap((c) => c.items);

export const SHOPPING_TIPS: SourcedLine[] = [
  { sourceType: "official", text: "다이마루 백화점: 외국인 여권을 보여주면 세금 포함 3,000엔 이상 결제 시 5% 할인 쿠폰을 쓸 수 있어요. 시계, 해외 명품, 식품, 특가 상품은 제외예요. (쿠폰 유효기간 2027년 8월 31일)" },
  ...[
    "한큐 백화점도 인포메이션에서 외국인 할인 쿠폰을 받을 수 있다는 후기가 있어요.",
    "돈키호테는 모바일 할인 쿠폰이 있어요. 바코드의 '사용' 버튼은 직원이 누르게 하세요.",
    "OS드럭은 면세가 안 되고 현금만 받는 대신 기본 가격이 싸다는 평이 많아요. 일본에서 바로 쓸 물건 사기 좋아요.",
    "도톤보리 돈키호테가 너무 붐비면 텐노지 쪽 매장이 훨씬 한산해요.",
    "중심가 매장에 품절된 물건이 텐노지·아베노 쪽 매장에는 남아 있는 경우가 많아요.",
  ].map((text) => ({ sourceType: "youtuberTip" as const, text })),
];

export const SHOPPING_FOOTNOTE = "상품 추천은 여러 유튜버 영상을 참고했어요. 재고와 판매 여부는 시기에 따라 달라질 수 있어요.";

// "신사이바시스지 상점가" already exists in city data, so it is skipped here.
type SpotRow = [string, string, string, string, string, string, SourceType];
export const OSAKA_SHOPPING_SPOTS: Place[] = ([
  ["spot-lucua", "우메다", "루쿠아 · 루쿠아 1100", "ルクア大阪", "오사카역과 바로 연결된 쇼핑몰이에요. 비 오는 날 실내에서 다 돌 수 있어요.", "LUCUA osaka", P],
  ["spot-grandfront", "우메다", "그랜드 프론트 오사카", "グランフロント大阪", "오사카역 북쪽의 대형 쇼핑몰이에요.", "Grand Front Osaka", P],
  ["spot-hankyu", "우메다", "한큐 우메다 본점", "阪急うめだ本店", "지하 식품관에서 백화점 한정 과자와 선물을 사기 좋아요.", "Hankyu Umeda Main Store", P],
  ["spot-daimaru-umeda", "우메다", "다이마루 우메다점", "大丸梅田店", "닌텐도 오사카와 포켓몬센터 오사카가 있어요.", "Daimaru Umeda", P],
  ["spot-yodobashi", "우메다", "요도바시 카메라 우메다", "ヨドバシカメラ マルチメディア梅田", "전자제품, 카메라, 피규어, 가챠까지 한 건물에서 볼 수 있어요.", "Yodobashi Camera Multimedia Umeda", P],
  ["spot-daimaru-shinsaibashi", "신사이바시·미나미호리에", "다이마루 신사이바시점 · 신사이바시 파르코", "大丸心斎橋店 / 心斎橋PARCO", "두 건물이 연결돼 있고 캐릭터숍과 편집숍이 많아요.", "Daimaru Shinsaibashi", P],
  ["spot-namba-parks", "난바·도톤보리", "난바 파크스 · 난바 시티", "なんばパークス / なんばCITY", "편집숍과 아웃도어 매장이 많은 쇼핑몰이에요.", "Namba Parks", P],
  ["spot-biccamera", "난바·도톤보리", "빅카메라 난바점", "ビックカメラ なんば店", "전자제품, 시계, 술까지 살 수 있어요.", "Bic Camera Namba", P],
  ["spot-donki-midosuji", "난바·도톤보리", "돈키호테 도톤보리 미도스지점", "ドン・キホーテ 道頓堀御堂筋店", "강변 도톤보리점이 너무 붐빌 때 대안으로 많이 가요.", "Don Quijote Dotonbori Midosuji", "youtuberTip"],
  ["spot-abeno-qs", "신세카이·텐노지", "아베노 큐즈몰", "あべのキューズモール", "중심가보다 덜 붐벼서 품절템이 남아 있는 경우가 많다는 평이에요.", "Abeno Q's Mall", "youtuberTip"],
  ["spot-tennoji-mio", "신세카이·텐노지", "텐노지 미오", "天王寺ミオ", "텐노지역과 바로 연결된 쇼핑몰이에요.", "Tennoji MIO", P],
  ["spot-miraiza", "오사카성", "미라이자 오사카성", "ミライザ大阪城", "천수각 바로 앞에 있는 기념품숍과 식당가 건물이에요.", "MIRAIZA OSAKA-JO", P],
  ["spot-citywalk", "유니버설시티", "유니버설 시티워크 오사카", "ユニバーサル・シティウォーク大阪", "USJ 바로 앞 식당가와 기념품숍이에요.", "Universal CityWalk Osaka", P],
] as SpotRow[]).map(([id, area, name, nameJa, note, mapQuery, sourceType]): Place => ({ id, city: "osaka", area, name, nameJa, category: "shop", stayMin: 60, timeSlot: "afternoon", tags: [], note, mapQuery, sourceType }));
