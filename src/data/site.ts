export const SITE = {
  title: '你所不知道的物語;',
  subtitle: '萌之上，即爲蕩漾',
  description: '萌之上，即爲蕩漾 — Hitagi 的技術原稿與物語記錄',
  author: 'Hitagi',
  url: 'https://www.hitagi.icu',
  email: '2838985911@qq.com',
  qq: '2838985911',
  github: 'https://github.com/Echo-xzp',
  publishDate: '2022-07-15',
  announcement: '遇到了我的話，請和我說話啊。',
  bangumiQuote: '其實，我也沒有上過學。',
  subtitles: [
    '要是能流行起來就好了',
    '『 戰場原，蕩漾。 』',
    '萌之上，即爲蕩漾。',
  ],
  defaultCovers: [
    '/img/cover1.png',
    '/img/cover2.png',
    '/img/cover3.png',
    '/img/cover4.png',
    '/img/cover5.png',
    '/img/cover6.png',
    '/img/cover7.png',
    '/img/cover8.png',
    '/img/cover9.png',
    '/img/cover10.png',
  ],
  gitalk: {
    clientId: 'c2e02f1625dd3048e2af',
    clientSecret: process.env.GITALK_TOKEN || '',
    repo: 'echo-xzp.github.io',
    owner: 'echo-xzp',
    admin: ['echo-xzp'],
    proxy: 'https://cors-server.hitagi.icu/github_access_token',
  },
} as const;

export interface VolumeMeta {
  name: string;
  subtitle: string;
  kanji: string;
  accent: string;
  cover: string;
}

export const CATEGORY_VOLUMES: Record<string, VolumeMeta> = {
  Java: {
    name: 'Java',
    subtitle: '拾遺物語・後端構筑',
    kanji: '爪',
    accent: '#6d2d7a',
    cover: '/img/cover1.png',
  },
  Linux: {
    name: 'Linux',
    subtitle: '深層物語・內核與系統',
    kanji: '核',
    accent: '#9e2a4c',
    cover: '/img/cover2.png',
  },
  计算机网络: {
    name: '计算机网络',
    subtitle: '經緯物語・封包與路由',
    kanji: '網',
    accent: '#4a4e8c',
    cover: '/img/cover4.png',
  },
  前端: {
    name: '前端',
    subtitle: '鏡像物語・交互與界面',
    kanji: '鏡',
    accent: '#b83b70',
    cover: '/img/cover3.png',
  },
  杂项: {
    name: '杂项',
    subtitle: '斷片物語・隨筆與紀行',
    kanji: '雜',
    accent: '#593d6e',
    cover: '/img/cover5.png',
  },
};

export function getVolumeMeta(category: string): VolumeMeta {
  return (
    CATEGORY_VOLUMES[category] ?? {
      name: category || '未分類',
      subtitle: '番外物語・技術斷章',
      kanji: '外',
      accent: '#6d2d7a',
      cover: '/img/cover6.png',
    }
  );
}
