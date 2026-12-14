import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { KYIV_TIME_ZONE } from '@/shared/constants/timeZone';

import { CITY_FIXTURES } from '../cities';

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_DAY = 24 * 60;

/** How a fixture company gets its logo: an image URL, or none, so the letter fallback shows. */
interface LogoSpec {
  letter: string;
  color: string;
  /** Pixel size of the image; a wide logo makes the card handle non-square images. */
  width: number;
  height: number;
}

const COMPANY_LOGOS: Record<string, LogoSpec | null> = {
  Техносфера: { letter: 'Т', color: '#0074ad', width: 96, height: 96 },
  'Карпатські Системи': { letter: 'К', color: '#2e7d32', width: 96, height: 96 },
  'Галичина Фуд': { letter: 'Г', color: '#c2410c', width: 96, height: 96 },
  'Синій Кіт': null,
  'Швидка Пошта': { letter: 'Ш', color: '#7b1fa2', width: 96, height: 96 },
  Технопарк: { letter: 'ТЛ', color: '#00796b', width: 200, height: 80 },
  'Дніпро Логістик': null,
  'Мрія Будівельна': { letter: 'М', color: '#ad1457', width: 96, height: 96 },
  'Еко Маркет': { letter: 'Е', color: '#2e7d32', width: 96, height: 96 },
};

/** A fixture vacancy as written by hand: its date is `ago` minutes before the time it is built at. */
interface VacancySpec {
  title: string;
  company: string;
  cityId: number | null;
  salary?: { from?: number; to?: number };
  remote?: boolean;
  tags?: string[];
  /** Minutes before `now` the vacancy was published. */
  ago: number;
  isHot?: boolean;
  isClosed?: boolean;
  isFavorite?: boolean;
  description?: string;
}

const LONG_TITLE =
  'Провідний інженер з автоматизації тестування розподілених систем обробки фінансових даних для банків';

const NINE_TAGS = [
  'React',
  'TypeScript',
  'Redux',
  'GraphQL',
  'Jest',
  'Webpack',
  'CI/CD',
  'Git',
  'Agile',
];

const MULTI_LINE_DESCRIPTION = [
  'Шукаємо людину, яка візьме на себе повний цикл розробки нового продукту.',
  '',
  "Обов'язки:",
  '- проєктувати та розвивати клієнтську частину;',
  '- переглядати код колег і ділитися досвідом;',
  '- брати участь у плануванні спринтів.',
  '',
  'Пропонуємо гнучкий графік і медичне страхування.',
].join('\n');

function logoDataUri(spec: LogoSpec | null | undefined): string | null {
  if (!spec) {
    return null;
  }

  const { letter, color, width, height } = spec;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" fill="${color}"/>` +
    `<text x="50%" y="50%" fill="#ffffff" font-family="sans-serif" font-size="${Math.round(height / 2)}" text-anchor="middle" dominant-baseline="central">${letter}</text>` +
    '</svg>';

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function describeVacancy(title: string, company: string): string {
  return [
    `Компанія «${company}» запрошує на посаду «${title}».`,
    'Ми цінуємо відповідальність, ініціативність і вміння працювати в команді.',
    'Пропонуємо офіційне працевлаштування та можливість професійного росту.',
  ].join('\n');
}

const KYIV_WALL_CLOCK = new Intl.DateTimeFormat('en-CA', {
  timeZone: KYIV_TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});

/** The Kyiv wall clock at `instant`, read as if it were UTC, so two such values subtract. */
function kyivWallClockAsUtc(instant: Date): number {
  const parts = KYIV_WALL_CLOCK.formatToParts(instant);
  const read = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value);

  return Date.UTC(
    read('year'),
    read('month') - 1,
    read('day'),
    read('hour'),
    read('minute'),
    read('second'),
  );
}

/** Noon on the Kyiv calendar day before the one `now` falls in, whatever zone the machine is in. */
function yesterdayNoonInKyiv(now: Date): Date {
  const kyivNow = new Date(kyivWallClockAsUtc(now));
  const noonAsUtc = Date.UTC(
    kyivNow.getUTCFullYear(),
    kyivNow.getUTCMonth(),
    kyivNow.getUTCDate() - 1,
    12,
  );
  // Noon is hours from a clock change, so the offset at the guess is the offset at noon.
  const offset = kyivWallClockAsUtc(new Date(noonAsUtc)) - noonAsUtc;

  return new Date(noonAsUtc - offset);
}

function minutesSince(now: Date, then: Date): number {
  return Math.round((now.getTime() - then.getTime()) / MS_PER_MINUTE);
}

/**
 * The vacancies the mock API serves, 35 of them across four pages. Dates are relative to `now`
 * (minutes, hours, yesterday, days, over a week, last year), so the list reads the same any day.
 * "Yesterday" is a day of the Europe/Kyiv calendar, so it reads the same on any machine's zone.
 * Ids run 1..35 and are stable.
 */
function createVacancyFixtures(now: Date): Vacancy[] {
  const yesterday = minutesSince(now, yesterdayNoonInKyiv(now));

  const sameDayLastYear = new Date(now);
  sameDayLastYear.setUTCFullYear(sameDayLastYear.getUTCFullYear() - 1);
  const lastYear = minutesSince(now, sameDayLastYear);

  const specs: VacancySpec[] = [
    {
      title: 'Senior React Developer',
      company: 'Техносфера',
      cityId: 1,
      salary: { from: 90000, to: 130000 },
      tags: ['React', 'TypeScript', 'Redux'],
      ago: 5,
      isHot: true,
      description: MULTI_LINE_DESCRIPTION,
    },
    {
      title: 'Frontend-розробник (Vue)',
      company: 'Карпатські Системи',
      cityId: 2,
      salary: { from: 60000 },
      tags: ['Vue', 'JavaScript'],
      ago: 45,
      isFavorite: true,
    },
    {
      title: 'Менеджер з продажу',
      company: 'Галичина Фуд',
      cityId: 2,
      salary: { to: 40000 },
      tags: ['B2B', 'CRM'],
      ago: 180,
    },
    // Under 12 h, so it is always newer than yesterday's noon whatever the time of day.
    { title: 'Бухгалтер', company: 'Синій Кіт', cityId: 3, ago: 10 * 60 },
    {
      title: 'QA-інженер',
      company: 'Техносфера',
      cityId: 1,
      salary: { from: 45000, to: 70000 },
      remote: true,
      tags: ['Cypress', 'Playwright'],
      ago: yesterday,
    },
    {
      title: 'Кур’єр',
      company: 'Швидка Пошта',
      cityId: 4,
      salary: { from: 20000 },
      ago: 2 * MINUTES_PER_DAY,
    },
    {
      title: 'Product Manager',
      company: 'Технопарк',
      cityId: null,
      salary: { from: 100000, to: 150000 },
      remote: true,
      tags: ['Product', 'Analytics'],
      ago: 3 * MINUTES_PER_DAY,
      isHot: true,
    },
    {
      title: LONG_TITLE,
      company: 'Дніпро Логістик',
      cityId: 5,
      tags: ['Java', 'Kafka'],
      ago: 4 * MINUTES_PER_DAY,
    },
    {
      title: 'Адміністратор готелю',
      company: 'Мрія Будівельна',
      cityId: 6,
      salary: { from: 22000, to: 28000 },
      ago: 5 * MINUTES_PER_DAY,
      isFavorite: true,
    },
    {
      title: 'Backend-розробник (Node.js)',
      company: 'Карпатські Системи',
      cityId: 1,
      salary: { from: 80000, to: 120000 },
      remote: true,
      tags: NINE_TAGS,
      ago: 6 * MINUTES_PER_DAY,
    },
    {
      title: 'Маркетолог',
      company: 'Еко Маркет',
      cityId: 7,
      salary: { from: 30000 },
      tags: ['SMM', 'SEO'],
      ago: 7 * MINUTES_PER_DAY,
    },
    {
      title: 'Складський працівник',
      company: 'Дніпро Логістик',
      cityId: 5,
      salary: { to: 25000 },
      ago: 8 * MINUTES_PER_DAY,
    },
    {
      title: 'DevOps-інженер',
      company: 'Технопарк',
      cityId: null,
      salary: { from: 95000, to: 140000 },
      remote: true,
      tags: ['Kubernetes', 'AWS', 'Terraform'],
      ago: 9 * MINUTES_PER_DAY,
    },
    {
      title: 'Офіціант',
      company: 'Галичина Фуд',
      cityId: 2,
      salary: { from: 18000, to: 24000 },
      ago: 10 * MINUTES_PER_DAY,
      isClosed: true,
    },
    {
      title: 'UI/UX дизайнер',
      company: 'Карпатські Системи',
      cityId: 1,
      salary: { from: 55000, to: 85000 },
      remote: true,
      tags: ['Figma', 'Design System'],
      ago: 12 * MINUTES_PER_DAY,
    },
    {
      title: 'Менеджер з персоналу',
      company: 'Мрія Будівельна',
      cityId: 6,
      salary: { from: 28000 },
      ago: 14 * MINUTES_PER_DAY,
    },
    {
      title: 'Data Analyst',
      company: 'Техносфера',
      cityId: 3,
      salary: { from: 65000, to: 90000 },
      tags: ['SQL', 'Python', 'Power BI'],
      ago: 16 * MINUTES_PER_DAY,
    },
    {
      title: 'Водій категорії C',
      company: 'Дніпро Логістик',
      cityId: 5,
      salary: { from: 35000, to: 45000 },
      ago: 18 * MINUTES_PER_DAY,
    },
    {
      title: 'Контент-менеджер',
      company: 'Еко Маркет',
      cityId: null,
      salary: { to: 30000 },
      remote: true,
      tags: ['Копірайтинг'],
      ago: 21 * MINUTES_PER_DAY,
    },
    {
      title: 'React Native Developer',
      company: 'Карпатські Системи',
      cityId: 2,
      salary: { from: 70000, to: 105000 },
      remote: true,
      tags: ['React Native', 'TypeScript'],
      ago: 25 * MINUTES_PER_DAY,
    },
    {
      title: 'Продавець-консультант',
      company: 'Еко Маркет',
      cityId: 8,
      salary: { from: 17000 },
      ago: 28 * MINUTES_PER_DAY,
      isClosed: true,
    },
    {
      title: 'Системний адміністратор',
      company: 'Синій Кіт',
      cityId: 9,
      salary: { from: 32000, to: 42000 },
      tags: ['Linux', 'Zabbix'],
      ago: 33 * MINUTES_PER_DAY,
    },
    {
      title: 'Фінансовий аналітик',
      company: 'Технопарк',
      cityId: 1,
      salary: { from: 60000, to: 80000 },
      tags: ['Excel', 'Power BI'],
      ago: 40 * MINUTES_PER_DAY,
    },
    { title: 'Інженер-технолог', company: 'Галичина Фуд', cityId: 2, ago: 47 * MINUTES_PER_DAY },
    {
      title: 'SMM-менеджер',
      company: 'Швидка Пошта',
      cityId: 4,
      salary: { from: 25000, to: 35000 },
      remote: true,
      tags: ['SMM', 'Reels'],
      ago: 55 * MINUTES_PER_DAY,
    },
    {
      title: 'Java Developer',
      company: 'Техносфера',
      cityId: 3,
      salary: { from: 85000, to: 125000 },
      tags: ['Java', 'Spring'],
      ago: 63 * MINUTES_PER_DAY,
    },
    {
      title: 'Прибиральник',
      company: 'Мрія Будівельна',
      cityId: 10,
      salary: { to: 16000 },
      ago: 72 * MINUTES_PER_DAY,
    },
    {
      title: 'Frontend Developer (Angular)',
      company: 'Технопарк',
      cityId: 1,
      salary: { from: 75000 },
      tags: ['Angular', 'RxJS'],
      ago: 90 * MINUTES_PER_DAY,
    },
    {
      title: 'Юрист',
      company: 'Синій Кіт',
      cityId: 7,
      salary: { from: 40000, to: 60000 },
      ago: 120 * MINUTES_PER_DAY,
    },
    {
      title: 'Керівник проєктів',
      company: 'Технопарк',
      cityId: 1,
      salary: { from: 80000, to: 110000 },
      tags: ['Scrum', 'Jira'],
      ago: 135 * MINUTES_PER_DAY,
    },
    {
      title: 'Технічний письменник',
      company: 'Карпатські Системи',
      cityId: null,
      salary: { from: 40000 },
      remote: true,
      tags: ['Documentation'],
      ago: 150 * MINUTES_PER_DAY,
    },
    {
      title: 'Інструктор з фітнесу',
      company: 'Мрія Будівельна',
      cityId: 8,
      salary: { from: 20000, to: 30000 },
      ago: 200 * MINUTES_PER_DAY,
      isClosed: true,
    },
    {
      title: 'PHP-розробник',
      company: 'Дніпро Логістик',
      cityId: 5,
      salary: { from: 50000, to: 75000 },
      tags: ['PHP', 'MySQL'],
      ago: lastYear,
    },
    {
      title: 'Бариста',
      company: 'Еко Маркет',
      cityId: 1,
      salary: { from: 19000, to: 23000 },
      ago: lastYear + 20 * MINUTES_PER_DAY,
    },
    {
      title: 'HR-директор',
      company: 'Техносфера',
      cityId: 1,
      salary: { from: 110000 },
      ago: lastYear + 45 * MINUTES_PER_DAY,
      isClosed: true,
    },
  ];

  return specs.map((spec, index): Vacancy => {
    const city = CITY_FIXTURES.find((candidate) => candidate.id === spec.cityId);

    return {
      id: index + 1,
      title: spec.title,
      company: {
        name: spec.company,
        logo: logoDataUri(COMPANY_LOGOS[spec.company]),
      },
      city: city ? { ...city } : null,
      salary: spec.salary ?? null,
      remote: spec.remote ?? false,
      tags: spec.tags ?? [],
      description: spec.description ?? describeVacancy(spec.title, spec.company),
      publishedAt: new Date(now.getTime() - spec.ago * MS_PER_MINUTE).toISOString(),
      isHot: spec.isHot ?? false,
      isClosed: spec.isClosed ?? false,
      isFavorite: spec.isFavorite ?? false,
    };
  });
}

export { createVacancyFixtures };
