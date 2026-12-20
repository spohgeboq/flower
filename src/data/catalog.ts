export type BouquetCategory = 'all' | 'peony' | 'pastel' | 'mono' | 'vase';

export interface BouquetItem {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  seasonNote: string;
  price: number;
  stemsCount: number;
  heightCm: number;
  category: Exclude<BouquetCategory, 'all'>;
  heroSlide?: boolean;
  /** Soft pastel flood color for Hero & Story */
  pastelBg: string;
  /** Softer tint for shop cards */
  cardBg: string;
  /** Deep botanical accent for ink/chips */
  accent: string;
  /** Transparent alpha cutout for STRIDE Hero & Story stage */
  cutoutImage: string;
  /** Full framed editorial portrait for Lantern Gallery & Cards */
  editorialImage: string;
  /** Poetic editorial description */
  description: string;
  /** Exact stem breakdown */
  composition: string[];
  /** Longevity & care note */
  longevity: string;
}

export interface BuilderStem {
  id: string;
  name: string;
  latin: string;
  price: number;
  stemsPerUnit: number;
  swatchBg: string;
  accent: string;
  moodWord: string;
  image: string;
  /** Layering coordinates in the visual bouquet composition stage */
  slot: {
    x: number; // % offset from center
    y: number; // % offset from center
    rotate: number; // deg
    scale: number;
    zIndex: number;
  };
}

export interface SizeOption {
  id: 'S' | 'M' | 'L' | 'XL';
  label: string;
  stems: string;
  priceDelta: number;
}

export interface WrapOption {
  id: 'vellum' | 'ribbon' | 'vase';
  label: string;
  note: string;
  priceDelta: number;
}

export const SIZE_OPTIONS: SizeOption[] = [
  { id: 'S', label: 'S · Камерный', stems: '15 стеблей', priceDelta: -8000 },
  { id: 'M', label: 'M · Авторский', stems: '25 стеблей', priceDelta: 0 },
  { id: 'L', label: 'L · Пышный', stems: '39 стеблей', priceDelta: 14000 },
  { id: 'XL', label: 'Гранд', stems: '55 стеблей', priceDelta: 28000 },
];

export const WRAP_OPTIONS: WrapOption[] = [
  {
    id: 'vellum',
    label: 'Матовая калька',
    note: 'Аквабокс и шёлковая лента',
    priceDelta: 0,
  },
  {
    id: 'ribbon',
    label: 'Только лента',
    note: 'Без бумаги, открытые стебли',
    priceDelta: 0,
  },
  {
    id: 'vase',
    label: 'Керамическая ваза',
    note: 'Ручная работа, молочный тон',
    priceDelta: 14000,
  },
];

export const ROOM_PREVIEW_IMAGE = '/images/room-preview.webp';

export const BOUQUETS: BouquetItem[] = [
  {
    id: 'lilac-mist',
    index: '01',
    name: 'Сиреневый туман',
    subtitle: 'Пион, сирень и душистый горошек',
    seasonNote: 'Утренняя срезка · Алматы',
    price: 36000,
    stemsCount: 25,
    heightCm: 48,
    category: 'pastel',
    heroSlide: true,
    pastelBg: '#D6CCE2',
    cardBg: '#E2DAE9',
    accent: '#544369',
    cutoutImage: '/images/bouquet-lilac-cutout.webp',
    editorialImage: '/images/bouquet-lilac.webp',
    description:
      'Прохладный утренний воздух и тонкий аромат мокрой сирени. Лёгкая асимметричная сборка в полупрозрачной матовой кальке с длинной шёлковой лентой.',
    composition: [
      'Пион Сара Бернар (5 шт.)',
      'Садовая сирень Лаванда (6 веток)',
      'Французский ранункулюс (7 шт.)',
      'Душистый горошек (7 веток)',
    ],
    longevity: '7–9 дней при ежедневной смене прохладной воды',
  },
  {
    id: 'sarah-bernhardt',
    index: '02',
    name: 'Сара Бернар',
    subtitle: 'Пудровый пион и кремовый ранункулюс',
    seasonNote: 'Голландский аукцион · 05:30',
    price: 42000,
    stemsCount: 27,
    heightCm: 46,
    category: 'peony',
    heroSlide: true,
    pastelBg: '#E8D4D8',
    cardBg: '#F1E3E6',
    accent: '#7E4856',
    cutoutImage: '/images/bouquet-peony-cutout.webp',
    editorialImage: '/images/bouquet-peony.webp',
    description:
      'Пышные махровые бутоны, которые медленно раскрываются дома — от плотного шёлкового шара до невесомого облака пудровых лепестков.',
    composition: [
      'Пион Сара Бернар (9 шт.)',
      'Ранункулюс Клуни Блаш (9 шт.)',
      'Садовая роза Пинк Охара (9 шт.)',
    ],
    longevity: '8–10 дней, бутоны раскрываются постепенно',
  },
  {
    id: 'morning-sage',
    index: '03',
    name: 'Утренний шалфей',
    subtitle: 'Белая гортензия и эвкалипт Синерея',
    seasonNote: 'Чистая ботаника · Без окрашивания',
    price: 34000,
    stemsCount: 23,
    heightCm: 50,
    category: 'pastel',
    heroSlide: true,
    pastelBg: '#CDD8CA',
    cardBg: '#DCE4DA',
    accent: '#3E5540',
    cutoutImage: '/images/bouquet-sage-cutout.webp',
    editorialImage: '/images/bouquet-sage.webp',
    description:
      'Тихий аромат свежего эвкалипта и хруст утренних стеблей. Спокойная бело-шалфейная палитра для тех, кто любит чистоту и воздух.',
    composition: [
      'Облачная гортензия Вайт (3 ветки)',
      'Садовая роза Вайт Охара (9 шт.)',
      'Полевая ромашка Матрикария (5 веток)',
      'Серебристый эвкалипт Синерея (6 веток)',
    ],
    longevity: '9–12 дней, гортензия любит прохладное опрыскивание',
  },
  {
    id: 'silk-peach',
    index: '04',
    name: 'Шёлковый персик',
    subtitle: 'Садовая роза Джульетта и фрезия',
    seasonNote: 'Тёплая коллекция · Лимит 6 шт./день',
    price: 39000,
    stemsCount: 25,
    heightCm: 47,
    category: 'peony',
    heroSlide: true,
    pastelBg: '#EEDECF',
    cardBg: '#F5E9DF',
    accent: '#825138',
    cutoutImage: '/images/bouquet-peach-cutout.webp',
    editorialImage: '/images/bouquet-peach.webp',
    description:
      'Оттенок закатного шёлка и лёгкий фруктовый аромат английской розы. Собран по свободной спирали, чтобы каждый бутон свободно дышал.',
    composition: [
      'Роза Дэвида Остина Джульетта (7 шт.)',
      'Абрикосовый ранункулюс (8 шт.)',
      'Пудровый душистый горошек (5 веток)',
      'Молочная фрезия (5 веток)',
    ],
    longevity: '7–9 дней, яркий живой аромат в первые 4 дня',
  },
  {
    id: 'cream-cloud',
    index: '05',
    name: 'Сливочное облако',
    subtitle: 'Белый ранункулюс, калла и анемон',
    seasonNote: 'Монохромная серия · Архитектура',
    price: 38000,
    stemsCount: 25,
    heightCm: 45,
    category: 'mono',
    heroSlide: true,
    pastelBg: '#E9E3D8',
    cardBg: '#F1ECE4',
    accent: '#594F44',
    cutoutImage: '/images/bouquet-cream-cutout.webp',
    editorialImage: '/images/bouquet-cream.webp',
    description:
      'Чистая графика молочных лепестков и бархатных сердцевин анемона. Выглядит как тихая живая скульптура в любом современном интерьере.',
    composition: [
      'Белый ранункулюс Ханой (9 шт.)',
      'Мини-калла Кристал Блаш (5 шт.)',
      'Кремовый пион Дюшес (5 шт.)',
      'Анемон Панда (6 шт.)',
    ],
    longevity: '8–10 дней, стебли любят неглубокий уровень воды',
  },
  {
    id: 'twilight-magnolia',
    index: '06',
    name: 'Сумеречная магнолия',
    subtitle: 'Ветви магнолии и морозник в керамике',
    seasonNote: 'Галерейный зал · В комплекте с вазой',
    price: 54000,
    stemsCount: 19,
    heightCm: 58,
    category: 'vase',
    pastelBg: '#DDD4DA',
    cardBg: '#E8E1E5',
    accent: '#4F3E48',
    cutoutImage: '/images/gallery-twilight.webp',
    editorialImage: '/images/gallery-twilight.webp',
    description:
      'Скульптурная асимметричная икебана с цветущей веткой магнолии и пудровыми розами в матовой графитовой вазе ручной лепки.',
    composition: [
      'Цветущая ветвь розовой магнолии (3 шт.)',
      'Садовая роза Мокка (7 шт.)',
      'Морозник пудровый (5 веток)',
      'Каменная ваза ручной работы (входит в цену)',
    ],
    longevity: '10–14 дней, почки магнолии распускаются прямо в доме',
  },
  {
    id: 'white-orchid',
    index: '07',
    name: 'Белая орхидея',
    subtitle: 'Каскадный фаленопсис и жасмин',
    seasonNote: 'Галерейный зал · В комплекте с вазой',
    price: 58000,
    stemsCount: 21,
    heightCm: 62,
    category: 'vase',
    pastelBg: '#E6E1D9',
    cardBg: '#EFEBE5',
    accent: '#4A443D',
    cutoutImage: '/images/gallery-orchid.webp',
    editorialImage: '/images/gallery-orchid.webp',
    description:
      'Архитектурный каскад белых орхидей с мягким шлейфом живого жасмина в ребристой керамике цвета топлёного молока.',
    composition: [
      'Срезанный каскад фаленопсиса (4 ветки)',
      'Английская кремовая роза (9 шт.)',
      'Вьющийся жасмин (8 веток)',
      'Ребристая ваза слоновой кости (входит в цену)',
    ],
    longevity: '12–14 дней благодаря встроенным микро-колбам для орхидей',
  },
  {
    id: 'morning-etude',
    index: '08',
    name: 'Утренний этюд',
    subtitle: 'Ранункулюс и горошек в дымчатом стекле',
    seasonNote: 'Галерейный зал · В комплекте с вазой',
    price: 46000,
    stemsCount: 24,
    heightCm: 44,
    category: 'vase',
    pastelBg: '#E7DDD6',
    cardBg: '#F0E8E2',
    accent: '#685042',
    cutoutImage: '/images/gallery-ranunculus.webp',
    editorialImage: '/images/gallery-ranunculus.webp',
    description:
      'Тонкая игра полутонов: тёплый абрикосовый ранункулюс, невесомый лавандовый горошек и ребристая ваза из дымчатого стекла.',
    composition: [
      'Абрикосовый ранункулюс (9 шт.)',
      'Лавандовый душистый горошек (8 веток)',
      'Пудровый пион (7 шт.)',
      'Ваза из дымчатого стекла (входит в цену)',
    ],
    longevity: '7–9 дней, ваза остаётся на память',
  },
];

export const HERO_BOUQUETS = BOUQUETS.filter((b) => b.heroSlide);

export const STORY_BEATS = [
  {
    num: '01',
    title: 'Срезка на рассвете',
    short: 'ФЕРМЫ И АУКЦИОН',
    body: 'Отбираем бутоны на утренней поставке в 05:30 — через 4 часа после срезки они уже пьют холодную воду в нашей мастерской.',
    icon: 'sunrise' as const,
  },
  {
    num: '02',
    title: 'Воздух, а не плотный ком',
    short: 'АВТОРСКАЯ СПИРАЛЬ',
    body: 'Собираем букет по свободной французской спирали: стебли не пережаты, поэтому пионы и розы раскрываются дома ещё 7–10 дней.',
    icon: 'wind' as const,
  },
  {
    num: '03',
    title: 'Шёлк и матовая калька',
    short: 'ТАКТИЛЬНАЯ ПОДАЧА',
    body: 'Никакого шуршащего целлофана и ярких бантиков — только полупрозрачная калька, шёлковая лента и скрытый аквабокс для дороги.',
    icon: 'ribbon' as const,
  },
  {
    num: '04',
    title: 'У двери за 90 минут',
    short: 'ФОТО ДО ОТПРАВКИ',
    body: 'Присылаем честное фото готового букета в дневном свете до выезда курьера, подписываем открытку от руки и кладём подкормку.',
    icon: 'clock' as const,
  },
];

export const BUILDER_STEMS: BuilderStem[] = [
  {
    id: 'peony',
    name: 'Пион Сара Бернар',
    latin: 'Paeonia lactiflora',
    price: 8500,
    stemsPerUnit: 3,
    swatchBg: '#E8D4D8',
    accent: '#8B4F5D',
    moodWord: 'пудровая нежность',
    image: '/images/stem-peony-cutout.webp',
    slot: { x: -16, y: -6, rotate: -14, scale: 1.05, zIndex: 24 },
  },
  {
    id: 'ranunculus',
    name: 'Ранункулюс Клуни',
    latin: 'Ranunculus asiaticus',
    price: 7200,
    stemsPerUnit: 4,
    swatchBg: '#F0DFCE',
    accent: '#9A6345',
    moodWord: 'шёлковый свет',
    image: '/images/stem-ranunculus-cutout.webp',
    slot: { x: 18, y: -4, rotate: 15, scale: 1.02, zIndex: 23 },
  },
  {
    id: 'hydrangea',
    name: 'Пудровая гортензия',
    latin: 'Hydrangea macrophylla',
    price: 7800,
    stemsPerUnit: 2,
    swatchBg: '#D8D2E6',
    accent: '#5C507A',
    moodWord: 'облачный объём',
    image: '/images/stem-hydrangea-cutout.webp',
    slot: { x: 0, y: -14, rotate: -2, scale: 1.12, zIndex: 20 },
  },
  {
    id: 'rose',
    name: 'Роза Джульетта',
    latin: 'Rosa David Austin',
    price: 8000,
    stemsPerUnit: 3,
    swatchBg: '#EED6C8',
    accent: '#91543E',
    moodWord: 'тёплый персик',
    image: '/images/stem-rose-cutout.webp',
    slot: { x: 4, y: 8, rotate: 6, scale: 0.98, zIndex: 28 },
  },
  {
    id: 'sweetpea',
    name: 'Душистый горошек',
    latin: 'Lathyrus odoratus',
    price: 6400,
    stemsPerUnit: 5,
    swatchBg: '#DFD2E6',
    accent: '#6F5485',
    moodWord: 'летящий воздух',
    image: '/images/stem-sweetpea-cutout.webp',
    slot: { x: -24, y: -16, rotate: -24, scale: 0.94, zIndex: 18 },
  },
  {
    id: 'eucalyptus',
    name: 'Эвкалипт Синерея',
    latin: 'Eucalyptus cinerea',
    price: 4800,
    stemsPerUnit: 4,
    swatchBg: '#CCD8C9',
    accent: '#425E44',
    moodWord: 'прохладный шалфей',
    image: '/images/stem-eucalyptus-cutout.webp',
    slot: { x: 25, y: -15, rotate: 24, scale: 1.0, zIndex: 16 },
  },
];

export function formatKZT(amount: number): string {
  return `${Math.round(amount).toLocaleString('ru-RU')} ₸`;
}
