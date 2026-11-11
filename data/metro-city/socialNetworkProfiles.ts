import { PeopleData } from '../metro-people/people';

export type Language = 'en' | 'zh';
export type Localized = Record<Language, string>;
export type DimensionKey = 'job' | 'age' | 'location' | 'socialGroup';

export interface PersonProfile {
  id: string;
  image: string;
  age: string;
  job: string;
  location: string;
  socialGroup: string;
  metroInteractions?: string[];
  name: string;
  nickname: string;
  occupation: string;
  yearOfBirth: number | null;
  shenzhenBorn: boolean | null;
}

export interface CategoryDef {
  id: string;
  dimension: DimensionKey;
  label: Localized;
}

export const DIMENSIONS: Array<{ key: DimensionKey; label: Localized; note: Localized }> = [
  { key: 'job', label: { en: 'JOBS', zh: '职业' }, note: { en: 'Grouped from each interviewee’s stated occupation.', zh: '根据受访者填写的职业归类。' } },
  { key: 'age', label: { en: 'AGE', zh: '年龄' }, note: { en: 'Computed from year of birth (reference year 2026).', zh: '由出生年份计算（以2026年为基准）。' } },
  {
    key: 'location',
    label: { en: 'LOCATION', zh: '居住地' },
    note: { en: 'PLACEHOLDER: districts are mock values until residence data is collected.', zh: '占位：居住区为示意数据，待补充真实居住地。' },
  },
  {
    key: 'socialGroup',
    label: { en: 'SOCIAL GROUPS', zh: '社会群体' },
    note: { en: 'Derived by transparent rules from job and age (see panel).', zh: '根据职业与年龄按透明规则推导。' },
  },
];

export const CATEGORIES: CategoryDef[] = [
  { id: 'Businessman', dimension: 'job', label: { en: 'Businessman', zh: '商务人士' } },
  { id: 'Researcher', dimension: 'job', label: { en: 'Researcher', zh: '研究/教育' } },
  { id: 'Student', dimension: 'job', label: { en: 'Student', zh: '学生' } },
  { id: 'Service Worker', dimension: 'job', label: { en: 'Service Worker', zh: '服务业' } },
  { id: 'Other job', dimension: 'job', label: { en: 'Other', zh: '其他' } },
  { id: '≤25', dimension: 'age', label: { en: '≤25', zh: '≤25' } },
  { id: '26–35', dimension: 'age', label: { en: '26–35', zh: '26–35' } },
  { id: '36–55', dimension: 'age', label: { en: '36–55', zh: '36–55' } },
  { id: '56+', dimension: 'age', label: { en: '56+', zh: '56+' } },
  { id: 'Futian', dimension: 'location', label: { en: 'Futian', zh: '福田' } },
  { id: 'Nanshan', dimension: 'location', label: { en: 'Nanshan', zh: '南山' } },
  { id: 'Luohu', dimension: 'location', label: { en: 'Luohu', zh: '罗湖' } },
  { id: 'Urban Village', dimension: 'location', label: { en: 'Urban Village', zh: '城中村' } },
  { id: 'Other location', dimension: 'location', label: { en: 'Other', zh: '其他' } },
  { id: 'University Students', dimension: 'socialGroup', label: { en: 'University Students', zh: '在校学生' } },
  { id: 'Young Professionals', dimension: 'socialGroup', label: { en: 'Young Professionals', zh: '青年职场人' } },
  { id: 'Service Workers', dimension: 'socialGroup', label: { en: 'Service Workers', zh: '服务业从业者' } },
  { id: 'Older Residents', dimension: 'socialGroup', label: { en: 'Older Residents', zh: '年长居民' } },
  { id: 'Other group', dimension: 'socialGroup', label: { en: 'Other groups', zh: '其他群体' } },
];

export const SOCIAL_GROUP_RULES: Localized = {
  en: 'Rules: student job → University Students; age 56+ → Older Residents; service job → Service Workers; age 26–35 non-student → Young Professionals; otherwise Other.',
  zh: '规则：学生→在校学生；56岁以上→年长居民；服务业→服务业从业者；26–35岁非学生→青年职场人；其余→其他。',
};

export const CURRENT_YEAR = 2026;

const JOB_RULES: Array<[string, RegExp]> = [
  ['Student', /student/i],
  ['Researcher', /teacher|professor|lecturer|research|counselor|education|planner/i],
  ['Service Worker', /service|catering|salesperson|beautic|express|labour|driver|shop|restaurant|tea shop|repair|clerk|tourism|pharmac|community|housewife/i],
  ['Businessman', /executive|manag|owner|business|self-employed|operator|director|bank|financ|account|insurance|real estate|e-commerce|enterprise|company|trade|engineer|telecom|\bIT\b|internet|design|logistics|lawyer|government|state-owned|construction|airport|employee|staff/i],
];

function jobOf(occupation: string) {
  return JOB_RULES.find(([, re]) => re.test(occupation))?.[0] ?? 'Other job';
}

function ageBand(year: number | null) {
  if (year === null) return null;
  const age = CURRENT_YEAR - year;
  if (age <= 25) return '≤25';
  if (age <= 35) return '26–35';
  if (age <= 55) return '36–55';
  return '56+';
}

// Placeholder districts: deterministic pseudo-random, NOT real residence data.
const PLACEHOLDER_LOCATIONS = ['Futian', 'Nanshan', 'Luohu', 'Urban Village', 'Other location'];
function placeholderLocation(index: number) {
  const h = Math.imul(index + 1, 2654435761) >>> 0;
  return PLACEHOLDER_LOCATIONS[(h >>> 7) % PLACEHOLDER_LOCATIONS.length];
}

function socialGroupOf(job: string, age: string) {
  if (job === 'Student') return 'University Students';
  if (age === '56+') return 'Older Residents';
  if (job === 'Service Worker') return 'Service Workers';
  if (age === '26–35') return 'Young Professionals';
  return 'Other group';
}

export const PERSON_PROFILES: PersonProfile[] = PeopleData.map((p, index) => {
  const job = jobOf(p.occupation);
  const age = ageBand(p.yearOfBirth) ?? 'Other';
  return {
    id: p.id,
    image: p.profileImage?.src ?? '',
    age,
    job,
    location: placeholderLocation(index),
    socialGroup: socialGroupOf(job, age),
    name: p.name,
    nickname: p.nickname,
    occupation: p.occupation,
    yearOfBirth: p.yearOfBirth,
    shenzhenBorn: p.shenzhenBorn,
  } as PersonProfile;
});

export const METRO_INTERACTION_LABELS: Record<string, Localized> = {
  commuting: { en: 'Commuting', zh: '通勤' },
  transfers: { en: 'Transfers', zh: '换乘' },
  education: { en: 'Education', zh: '教育' },
  work: { en: 'Work', zh: '工作' },
  shopping: { en: 'Shopping', zh: '购物' },
  leisure: { en: 'Leisure', zh: '休闲' },
  healthcare: { en: 'Healthcare', zh: '医疗' },
  social: { en: 'Social activities', zh: '社交活动' },
};
