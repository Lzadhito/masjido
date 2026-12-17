// SAMPLE DATA ONLY: invented details for the cp1 preview. The shape maps 1:1 to the cp4 tables.
// Lists (categories, halalLevels) are data, so labels change without touching screens.

export type Lang = "en" | "ko";
/** Text per language; English is required, Korean falls back to English. */
export type L = { en: string; ko?: string };

export type Category = {
	id: string;
	label: L;
	order: number;
	color: string;
	/** Explore chip this category falls under; masjid and musalla share "prayer". */
	filterGroup: string;
	/** Only these categories carry a halal level (restaurant, mart). */
	takesHalal: boolean;
};
/** One chip on Explore, covering every category whose `filterGroup` is this id. */
export type FilterGroup = { id: string; label: L; order: number };
export type HalalLevel = { id: string; label: L; order: number };
/** What a masjid or musalla offers; `categories` lists the place categories it applies to. */
export type Offer = {
	id: string;
	label: L;
	order: number;
	categories: string[];
};
export type Contacts = {
	kakao?: string;
	whatsapp?: string;
	instagram?: string;
	web?: string;
};
/** Offers apply to masjid and musalla; programs and contacts to masjid only. */
export type Community = {
	offers?: string[];
	programs?: L[];
	contacts?: Contacts;
};

export const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof days)[number];
/** "HH:MM" start and end; an end before the start runs past midnight, "24:00" ends at midnight. */
export type TimeRange = [string, string];
/** "24h" = always open; otherwise ranges per weekday, and a missing day is closed. Read in Seoul time. */
export type OpeningHours = "24h" | Partial<Record<Day, TimeRange[]>>;
export const prayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
export type Prayer = (typeof prayers)[number];
/** The masjid's own times ("HH:MM"); a prayer left out falls back to the calculated time. */
export type PrayerTimes = Partial<Record<Prayer, string>>;
export const ownerships = ["waqf", "owned"] as const;
export type Ownership = (typeof ownerships)[number];

export type Place = {
	id: string;
	category: string;
	name: L;
	area: L;
	address: L;
	region: string;
	country: string;
	lat: number;
	lng: number;
	phone?: string;
	/** Structured hours for "Open now"; absent means unknown, not closed. */
	openingHours?: OpeningHours;
	/** Free text for exceptions ("Closed on Chuseok"). */
	hoursNote?: L;
	/** Masjid and musalla only; one entry per khutbah, in order. */
	jumuah?: string[];
	/** Masjid only: times typed by the masjid, overriding the calculated ones. */
	prayerTimes?: PrayerTimes;
	/** YYYY-MM-DD the masjid's times were last updated. */
	prayerTimesUpdated?: string;
	/** Masjid only. */
	ownership?: Ownership;
	/** Nearest station, e.g. "Itaewon Station, exit 3". */
	station?: L;
	/** Only for restaurant and mart; exactly one level. */
	halal?: string;
	/** Storage paths in the place-photos bucket (see lib/photos.ts). */
	photos?: string[];
	accessNotes?: L;
	verified?: { date: string; by: string };
	/** Offers, programs and contacts (cp8); each part is rendered only when present. */
	community?: Community;
};

// Korean labels for musalla and prayer room are placeholders; Byungchan sets them as admin.
export const categories: Category[] = [
	{
		id: "masjid",
		label: { en: "Masjid", ko: "모스크" },
		order: 1,
		color: "#047857",
		filterGroup: "prayer",
		takesHalal: false,
	},
	{
		id: "musalla",
		label: { en: "Musalla", ko: "무살라" },
		order: 2,
		color: "#0d9488",
		filterGroup: "prayer",
		takesHalal: false,
	},
	{
		// Multi-faith room (airport, mall, office): no qibla mark or wudu promised.
		id: "prayer-room",
		label: { en: "Prayer room", ko: "기도실" },
		order: 3,
		color: "#0369a1",
		filterGroup: "prayer-room",
		takesHalal: false,
	},
	{
		id: "restaurant",
		label: { en: "Halal restaurant", ko: "할랄 식당" },
		order: 4,
		color: "#ea580c",
		filterGroup: "restaurant",
		takesHalal: true,
	},
	{
		id: "mart",
		label: { en: "Halal mart", ko: "할랄 마트" },
		order: 5,
		color: "#7c3aed",
		filterGroup: "mart",
		takesHalal: true,
	},
];

export const filterGroups: FilterGroup[] = [
	{
		id: "prayer",
		label: { en: "Mosques & Musallas", ko: "모스크·무살라" },
		order: 1,
	},
	{ id: "prayer-room", label: { en: "Prayer rooms", ko: "기도실" }, order: 2 },
	{ id: "restaurant", label: { en: "Restaurants", ko: "식당" }, order: 3 },
	{ id: "mart", label: { en: "Marts", ko: "마트" }, order: 4 },
];

// Working defaults, to be confirmed with Byungchan.
export const halalLevels: HalalLevel[] = [
	{ id: "certified", label: { en: "Certified", ko: "인증" }, order: 1 },
	{
		id: "muslim-owned",
		label: { en: "Muslim-owned", ko: "무슬림 운영" },
		order: 2,
	},
	{
		id: "muslim-friendly",
		label: { en: "Muslim-friendly", ko: "무슬림 친화" },
		order: 3,
	},
	{
		id: "pork-free",
		label: { en: "Pork-free", ko: "돼지고기 없음" },
		order: 4,
	},
	{
		id: "self-declared",
		label: { en: "Self-declared", ko: "자체 표기" },
		order: 5,
	},
];

const areas = {
	itaewon: {
		en: "Itaewon, Seoul",
		ko: "서울 이태원",
		lat: 37.534,
		lng: 126.9948,
		region: "Seoul",
	},
	hannam: {
		en: "Hannam, Seoul",
		ko: "서울 한남",
		lat: 37.5342,
		lng: 127.0021,
		region: "Seoul",
	},
	dongdaemun: {
		en: "Dongdaemun, Seoul",
		ko: "서울 동대문",
		lat: 37.5714,
		lng: 127.0097,
		region: "Seoul",
	},
	myeongdong: {
		en: "Myeongdong, Seoul",
		ko: "서울 명동",
		lat: 37.5636,
		lng: 126.9822,
		region: "Seoul",
	},
	hongdae: {
		en: "Hongdae, Seoul",
		ko: "서울 홍대",
		lat: 37.5563,
		lng: 126.9236,
		region: "Seoul",
	},
	gangnam: {
		en: "Gangnam, Seoul",
		ko: "서울 강남",
		lat: 37.4979,
		lng: 127.0276,
		region: "Seoul",
	},
	guro: {
		en: "Guro, Seoul",
		ko: "서울 구로",
		lat: 37.4954,
		lng: 126.8874,
		region: "Seoul",
	},
	nampo: {
		en: "Nampo, Busan",
		ko: "부산 남포",
		lat: 35.0979,
		lng: 129.0307,
		region: "Busan",
	},
	haeundae: {
		en: "Haeundae, Busan",
		ko: "부산 해운대",
		lat: 35.1631,
		lng: 129.1639,
		region: "Busan",
	},
	seomyeon: {
		en: "Seomyeon, Busan",
		ko: "부산 서면",
		lat: 35.1579,
		lng: 129.0599,
		region: "Busan",
	},
	sasang: {
		en: "Sasang, Busan",
		ko: "부산 사상",
		lat: 35.1527,
		lng: 128.991,
		region: "Busan",
	},
} as const;
type AreaKey = keyof typeof areas;

let n = 0;
function mk(
	id: string,
	category: string,
	en: string,
	ko: string | undefined,
	area: AreaKey,
	o: Partial<Place> = {},
): Place {
	const a = areas[area];
	n += 1;
	return {
		id,
		category,
		name: { en, ko },
		area: { en: a.en, ko: a.ko },
		address: {
			en: `${n * 3} ${a.en.split(",")[0]}-ro, ${a.region}`,
			ko: ko ? `${a.ko} ${n * 3}번지` : undefined,
		},
		region: a.region,
		country: "KR",
		lat: a.lat + (((n * 7) % 10) - 5) * 0.0008,
		lng: a.lng + (((n * 3) % 10) - 5) * 0.0008,
		...o,
	};
}

const v = (date: string, by: string) => ({ date, by });
/** The same range on each of `ds` (sheet form: `mon-sun 05:00-22:00`). */
const h = (ds: readonly Day[], from: string, to: string) =>
	Object.fromEntries(ds.map((d) => [d, [[from, to]]])) as Partial<
		Record<Day, TimeRange[]>
	>;

export const places: Place[] = [
	// Masjids
	mk(
		"seoul-central-masjid",
		"masjid",
		"Seoul Central Masjid",
		"서울중앙성원",
		"itaewon",
		{
			phone: "+82 2 0000 0001",
			openingHours: h(days, "05:00", "22:00"),
			hoursNote: {
				en: "Open longer during Ramadan.",
				ko: "라마단 기간에는 더 오래 엽니다.",
			},
			jumuah: ["13:00", "14:30"],
			prayerTimes: { isha: "20:30" },
			prayerTimesUpdated: "2026-12-01",
			ownership: "waqf",
			station: { en: "Itaewon Station, exit 3", ko: "이태원역 3번 출구" },
			verified: v("2026-11-20", "Byungchan"),
			accessNotes: {
				en: "Main gate open all day. Women's entrance is on the left side.",
				ko: "정문은 하루 종일 열려 있습니다. 여성 입구는 왼쪽입니다.",
			},
			community: {
				offers: [
					"wudu",
					"parking",
					"friday-khutbah-en",
					"classes-adults",
					"iftar",
					"womens-area",
					"quran-copies",
				],
				programs: [
					{
						en: "Saturday Quran class for kids, 10:00",
						ko: "토요 어린이 꾸란 수업 10:00",
					},
				],
				contacts: { kakao: "https://open.kakao.com/o/example" },
			},
		},
	),
	mk(
		"busan-fatah-masjid",
		"masjid",
		"Busan Al-Fatah Masjid",
		"부산 알파타 성원",
		"sasang",
		{
			phone: "+82 51 000 0002",
			openingHours: h(days, "05:00", "22:00"),
			jumuah: ["13:15"],
			ownership: "owned",
			station: { en: "Sasang Station, exit 5", ko: "사상역 5번 출구" },
			verified: v("2026-10-02", "Busan community"),
			community: {
				offers: ["traveller-stay"],
				programs: [{ en: "Sunday school", ko: "일요 학교" }],
			},
		},
	),
	mk(
		"guro-community-masjid",
		"masjid",
		"Guro Community Masjid",
		"구로 커뮤니티 성원",
		"guro",
		{ hoursNote: { en: "Prayer times only", ko: "예배 시간에만 개방" } },
	),
	mk(
		"dongdaemun-masjid",
		"masjid",
		"Dongdaemun Masjid",
		undefined,
		"dongdaemun",
		{
			verified: v("2026-06-11", "Seoul community"),
			openingHours: h(days, "05:00", "21:30"),
		},
	),
	mk(
		"haeundae-masjid",
		"masjid",
		"Haeundae Prayer Hall Masjid",
		"해운대 기도원",
		"haeundae",
		{ verified: v("2026-09-15", "Busan community") },
	),
	// Multi-faith prayer rooms
	mk(
		"gimpo-terminal-room",
		"prayer-room",
		"Gimpo Terminal Prayer Room",
		"김포 터미널 기도실",
		"guro",
		{
			openingHours: "24h",
			accessNotes: {
				en: "Ask at the information desk to open the door.",
				ko: "안내 데스크에 문의하면 문을 열어 줍니다.",
			},
			verified: v("2026-11-05", "Byungchan"),
		},
	),
	mk(
		"myeongdong-musalla",
		"musalla",
		"Myeongdong Mall Musalla",
		"명동 몰 무살라",
		"myeongdong",
		{
			openingHours: h(days, "10:00", "21:00"),
			station: { en: "Myeongdong Station, exit 6", ko: "명동역 6번 출구" },
			accessNotes: {
				en: "Door locked. Ask at the front desk, open 10:00–21:00. Code changes monthly.",
				ko: "문이 잠겨 있습니다. 프런트에 문의하세요. 10:00–21:00.",
			},
			verified: v("2026-11-27", "Byungchan"),
		},
	),
	mk(
		"hongdae-musalla",
		"musalla",
		"Hongdae Guesthouse Musalla",
		"홍대 게스트하우스 무살라",
		"hongdae",
		{
			verified: v("2026-04-02", "Seoul community"),
			community: { offers: ["womens-area", "wudu"] },
		},
	),
	mk(
		"gangnam-tower-prayer-room",
		"prayer-room",
		"Gangnam Tower Prayer Room",
		"강남 타워 기도실",
		"gangnam",
		{
			openingHours: h(days.slice(0, 5), "09:00", "18:00"),
			station: { en: "Gangnam Station, exit 11", ko: "강남역 11번 출구" },
			accessNotes: {
				en: "Register at the lobby.",
				ko: "로비에서 등록하세요.",
			},
		},
	),
	mk(
		"nampo-musalla",
		"musalla",
		"Nampo Market Musalla",
		"남포 시장 무살라",
		"nampo",
		{
			openingHours: h(days, "09:00", "20:00"),
			verified: v("2026-10-21", "Busan community"),
		},
	),
	mk(
		"seomyeon-musalla",
		"musalla",
		"Seomyeon Hotel Musalla",
		undefined,
		"seomyeon",
		{
			accessNotes: {
				en: "The hotel may have removed this room. Please check.",
				ko: undefined,
			},
		},
	),
	mk(
		"haeundae-beach-prayer-room",
		"prayer-room",
		"Haeundae Beach Prayer Room",
		"해운대 해변 기도실",
		"haeundae",
		{
			openingHours: h(days, "10:00", "19:00"),
			verified: v("2026-08-30", "Busan community"),
		},
	),
	mk(
		"dongdaemun-musalla",
		"musalla",
		"Dongdaemun Shopping Musalla",
		"동대문 쇼핑 무살라",
		"dongdaemun",
		{
			openingHours: h(days, "10:00", "23:00"),
			jumuah: ["13:30"],
			verified: v("2026-11-10", "Seoul community"),
		},
	),
	// Restaurants
	mk(
		"itaewon-kebab",
		"restaurant",
		"Itaewon Kebab House",
		"이태원 케밥 하우스",
		"itaewon",
		{
			halal: "certified",
			openingHours: {
				...h(["sun", "mon", "tue", "wed", "thu"], "11:00", "23:00"),
				...h(["fri", "sat"], "11:00", "02:00"),
			},
			hoursNote: { en: "Kitchen closes 30 minutes earlier." },
			station: { en: "Itaewon Station, exit 1", ko: "이태원역 1번 출구" },
			phone: "+82 2 0000 0010",
			verified: v("2026-11-18", "Byungchan"),
		},
	),
	mk(
		"hannam-grill",
		"restaurant",
		"Hannam Halal Grill",
		"한남 할랄 그릴",
		"hannam",
		{
			halal: "certified",
			openingHours: h(days, "11:30", "22:00"),
			verified: v("2026-11-01", "Byungchan"),
		},
	),
	mk(
		"silk-road-bistro",
		"restaurant",
		"Silk Road Bistro",
		"실크로드 비스트로",
		"itaewon",
		{
			halal: "muslim-owned",
			openingHours: h(days, "12:00", "22:00"),
			verified: v("2026-09-09", "Seoul community"),
		},
	),
	mk(
		"anatolia-kitchen",
		"restaurant",
		"Anatolia Kitchen",
		"아나톨리아 키친",
		"itaewon",
		{ halal: "muslim-owned", openingHours: h(days, "11:00", "22:30") },
	),
	mk(
		"bombay-curry",
		"restaurant",
		"Bombay Curry Point",
		"봄베이 커리",
		"dongdaemun",
		{
			halal: "muslim-friendly",
			openingHours: h(days, "11:00", "21:00"),
			verified: v("2026-07-14", "Seoul community"),
		},
	),
	mk(
		"dhaka-biryani",
		"restaurant",
		"Dhaka Biryani",
		"다카 비리야니",
		"dongdaemun",
		{
			halal: "muslim-owned",
			openingHours: h(days, "10:00", "22:00"),
			verified: v("2026-10-12", "Seoul community"),
		},
	),
	mk(
		"myeongdong-noodle",
		"restaurant",
		"Myeongdong Halal Noodles",
		"명동 할랄 국수",
		"myeongdong",
		{ halal: "pork-free", openingHours: h(days, "10:30", "21:00") },
	),
	mk(
		"hongdae-falafel",
		"restaurant",
		"Hongdae Falafel Bar",
		"홍대 팔라펠",
		"hongdae",
		{ halal: "self-declared", openingHours: h(days, "12:00", "23:00") },
	),
	mk(
		"gangnam-bbq",
		"restaurant",
		"Gangnam Halal BBQ",
		"강남 할랄 바비큐",
		"gangnam",
		{
			halal: "certified",
			openingHours: h(days, "17:00", "23:00"),
			verified: v("2026-11-25", "Byungchan"),
		},
	),
	mk(
		"guro-uzbek",
		"restaurant",
		"Samarkand Uzbek Restaurant",
		"사마르칸트",
		"guro",
		{
			halal: "muslim-owned",
			openingHours: h(days, "10:00", "22:00"),
			verified: v("2026-08-02", "Seoul community"),
		},
	),
	mk("guro-pakistan", "restaurant", "Lahore Tikka", undefined, "guro", {
		halal: "muslim-owned",
		openingHours: h(days, "10:00", "22:00"),
	}),
	mk(
		"nampo-seafood",
		"restaurant",
		"Nampo Seafood (pork-free)",
		"남포 해산물",
		"nampo",
		{
			halal: "pork-free",
			openingHours: h(days, "11:00", "21:00"),
			verified: v("2026-10-01", "Busan community"),
		},
	),
	mk(
		"haeundae-kebab",
		"restaurant",
		"Haeundae Turkish Kebab",
		"해운대 터키 케밥",
		"haeundae",
		{
			halal: "muslim-owned",
			openingHours: h(days, "11:00", "23:00"),
			verified: v("2026-11-12", "Busan community"),
		},
	),
	mk(
		"seomyeon-indian",
		"restaurant",
		"Seomyeon Spice Garden",
		"서면 스파이스 가든",
		"seomyeon",
		{ halal: "muslim-friendly", openingHours: h(days, "11:00", "22:00") },
	),
	mk(
		"sasang-halal-kitchen",
		"restaurant",
		"Sasang Halal Kitchen",
		"사상 할랄 키친",
		"sasang",
		{
			halal: "certified",
			openingHours: h(days, "10:00", "21:00"),
			verified: v("2026-09-28", "Busan community"),
		},
	),
	mk(
		"hannam-cafe",
		"restaurant",
		"Hannam Halal Cafe",
		"한남 할랄 카페",
		"hannam",
		{ halal: "self-declared", openingHours: h(days, "09:00", "20:00") },
	),
	mk(
		"itaewon-pizza",
		"restaurant",
		"Itaewon Halal Pizza",
		"이태원 할랄 피자",
		"itaewon",
		{
			halal: "muslim-friendly",
			openingHours: h(days, "12:00", "23:00"),
			verified: v("2026-05-20", "Seoul community"),
		},
	),
	mk(
		"dongdaemun-shawarma",
		"restaurant",
		"Dongdaemun Shawarma",
		"동대문 샤와르마",
		"dongdaemun",
		{
			halal: "certified",
			openingHours: h(days, "10:00", "24:00"),
			verified: v("2026-11-22", "Seoul community"),
		},
	),
	// Marts
	mk(
		"itaewon-halal-mart",
		"mart",
		"Itaewon Halal Mart",
		"이태원 할랄 마트",
		"itaewon",
		{
			halal: "muslim-owned",
			openingHours: h(days, "09:00", "22:00"),
			verified: v("2026-11-15", "Byungchan"),
		},
	),
	mk(
		"dongdaemun-mart",
		"mart",
		"Dongdaemun Halal Foods",
		"동대문 할랄 푸드",
		"dongdaemun",
		{
			halal: "muslim-owned",
			openingHours: h(days, "09:00", "21:00"),
			verified: v("2026-10-29", "Seoul community"),
		},
	),
	mk(
		"guro-global-mart",
		"mart",
		"Guro Global Mart",
		"구로 글로벌 마트",
		"guro",
		{ halal: "muslim-friendly", openingHours: h(days, "09:00", "22:00") },
	),
	mk(
		"hongdae-meat",
		"mart",
		"Hongdae Halal Butcher",
		"홍대 할랄 정육점",
		"hongdae",
		{
			halal: "certified",
			openingHours: h(days, "10:00", "20:00"),
			verified: v("2026-11-03", "Seoul community"),
		},
	),
	mk(
		"gangnam-grocer",
		"mart",
		"Gangnam Halal Grocer",
		"강남 할랄 식료품",
		"gangnam",
		{ halal: "self-declared", openingHours: h(days, "10:00", "21:00") },
	),
	mk(
		"sasang-halal-mart",
		"mart",
		"Sasang Halal Mart",
		"사상 할랄 마트",
		"sasang",
		{
			halal: "muslim-owned",
			openingHours: h(days, "09:00", "21:00"),
			verified: v("2026-09-18", "Busan community"),
		},
	),
	mk(
		"nampo-spice-mart",
		"mart",
		"Nampo Spice Mart",
		"남포 향신료 마트",
		"nampo",
		{ halal: "muslim-friendly", openingHours: h(days, "09:30", "20:00") },
	),
	mk(
		"haeundae-mart",
		"mart",
		"Haeundae Halal Store",
		"해운대 할랄 스토어",
		"haeundae",
		{
			halal: "pork-free",
			openingHours: h(days, "10:00", "21:00"),
			verified: v("2026-08-11", "Busan community"),
		},
	),
	mk(
		"seomyeon-mart",
		"mart",
		"Seomyeon Muslim Mart",
		"서면 무슬림 마트",
		"seomyeon",
		{
			halal: "muslim-owned",
			openingHours: h(days, "09:00", "22:00"),
			verified: v("2026-11-08", "Busan community"),
		},
	),
];

export const getPlace = (id: string) => places.find((p) => p.id === id);

// Mirrors the offers rows in supabase/migrations (sample app reads these until the database is wired).
export const offers: Offer[] = [
	{
		id: "traveller-stay",
		label: { en: "Traveller stay", ko: "여행자 숙박" },
		order: 1,
		categories: ["masjid"],
	},
	{
		id: "womens-area",
		label: { en: "Women's prayer area", ko: "여성 기도 공간" },
		order: 2,
		categories: ["masjid", "musalla"],
	},
	{
		id: "wudu",
		label: { en: "Wudu facilities", ko: "우두(세정) 시설" },
		order: 3,
		categories: ["masjid", "musalla"],
	},
	{
		id: "classes-kids",
		label: { en: "Classes for kids", ko: "어린이 수업" },
		order: 4,
		categories: ["masjid"],
	},
	{
		id: "classes-adults",
		label: { en: "Classes for adults", ko: "성인 수업" },
		order: 5,
		categories: ["masjid"],
	},
	{
		id: "friday-khutbah-en",
		label: { en: "Friday khutbah in English", ko: "영어 금요 설교" },
		order: 6,
		categories: ["masjid"],
	},
	{
		id: "parking",
		label: { en: "Parking", ko: "주차" },
		order: 7,
		categories: ["masjid", "musalla"],
	},
	{
		id: "iftar",
		label: { en: "Iftar", ko: "이프타르" },
		order: 8,
		categories: ["masjid"],
	},
	{
		id: "quran-copies",
		label: { en: "Qur'an available", ko: "꾸란 비치" },
		order: 9,
		categories: ["masjid", "musalla"],
	},
];
