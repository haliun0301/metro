export type WordCloudPrototypeAccount = {
  personId: string;
  name: {
    en: string;
    zh: string;
  };
  role: {
    en: string;
    zh: string;
  };
  paragraphs: string[];
};

export const WORD_CLOUD_PROTOTYPE_ACCOUNTS: WordCloudPrototypeAccount[] = [
  {
    personId: 'prototype-account-01',
    name: {
      en: 'Prototype account 01',
      zh: '原型账户 01',
    },
    role: {
      en: 'Prototype commuter · sample',
      zh: '原型通勤者 · 示例',
    },
    paragraphs: [
      'Before the subway, Longgang and Dapeng felt far from Nanshan; a round trip took planning, and I was afraid of losing a whole day. Now I can travel wherever I need to go.',
      'The subway widened my radius of influence and changed my world. Places that felt limited are convenient to reach, and the extra convenience leaves more leisure time to play.',
    ],
  },
  {
    personId: 'prototype-account-02',
    name: {
      en: 'Prototype account 02',
      zh: '原型账户 02',
    },
    role: {
      en: 'Prototype student · sample',
      zh: '原型学生 · 示例',
    },
    paragraphs: [
      'Nanshan, Longgang, and even Dapeng used to feel far away; I was afraid a round trip would use the whole day. The subway now takes me wherever friends meet.',
      'The wider radius of influence has changed my world. My choices are less limited, travel is more convenient, and the convenience leaves leisure time to play.',
    ],
  },
  {
    personId: 'prototype-account-03',
    name: {
      en: 'Prototype account 03',
      zh: '原型账户 03',
    },
    role: {
      en: 'Prototype caregiver · sample',
      zh: '原型照护者 · 示例',
    },
    paragraphs: [
      'Before the subway, going from Nanshan toward Longgang or Dapeng felt far. I was afraid a round trip would be tiring, so my plans stayed limited to nearby places and I rarely went wherever I wanted.',
      'Now the subway expands my radius of influence and changes my world. Travel is convenient, the convenience matters, and we have more leisure time to play.',
    ],
  },
  {
    personId: 'prototype-account-04',
    name: {
      en: 'Prototype account 04',
      zh: '原型账户 04',
    },
    role: {
      en: 'Prototype worker · sample',
      zh: '原型工作者 · 示例',
    },
    paragraphs: [
      'Without the subway, I thought Nanshan, Longgang, and Dapeng were far, and a round trip took too long. I was afraid of committing a whole day, so I stayed in a limited radius of influence.',
      'Now I can travel wherever I need to. The subway has changed my world; going is convenient, the convenience is real, and I have more leisure time to play.',
    ],
  },
];
