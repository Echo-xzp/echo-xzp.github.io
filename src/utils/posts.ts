import { createHash } from 'node:crypto';
import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE } from '../data/site';

export type PostEntry = CollectionEntry<'posts'>;

const SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000;

export interface EnrichedPost {
  entry: PostEntry;
  slug: string;
  url: string;
  gitalkId: string;
  title: string;
  date: Date;
  categories: string[];
  primaryCategory: string;
  tags: string[];
  cover: string;
  excerpt: string;
  fragment: string;
  plainText: string;
  wordCount: number;
  readingMinutes: number;
  episodeNo: string;
}

/**
 * Matches hexo-abbrlink (alg: crc32, rep: hex) by hashing UTF-8 bytes of post title.
 */
export function crc32HexUtf8(input: string): string {
  const buf = Buffer.from(input, 'utf8');
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16);
}

/**
 * Matches Hexo's tag URL slugization (spaces and underscores -> hyphen).
 */
export function slugifyTag(tag: string): string {
  return tag
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function tagUrl(tag: string): string {
  return `/tags/${encodeURIComponent(slugifyTag(tag))}/`;
}

export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/`/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/gm, ' ')
    .replace(/\|/g, ' ')
    .replace(/[*_~>-]{2,}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(md: string): number {
  const plain = stripMarkdown(md);
  const cjk = (plain.match(/[\u4e00-\u9fff\u3040-\u30ff]/g) || []).length;
  const latin = (plain.replace(/[\u4e00-\u9fff\u3040-\u30ff]/g, ' ').match(/[a-zA-Z0-9_]+/g) || []).length;
  return cjk + latin;
}

// Hand-crafted literary/technical hooks keyed by exact post title
const CURATED_FRAGMENTS: Record<string, string> = {
  'DPDK获取光模块信息': '繞過常規路徑直探驅動與寄存器，透過 DPDK 讀出光模塊的每一幀脈搏。',
  'gVisor的入门学习（其一）': '在宿主機與容器之間架起一道用戶態內核，以沙箱隔絕未知的怪異。',
  '博客摆烂中': '所謂停筆與擺爛，不過是為下一場物語預留的空白頁。',
  'Hyper-V部署K8S踩坑记录': '在虛擬機與網絡橋接的迷宮裡，一步步點亮屬於自己的集群星圖。',
  '关于流量控制的学习（其一）': '當數據如潮水湧來，令牌桶與漏桶便是維繫秩序的精密刻度。',
  '记自旋触发内核看门狗导致系统重启的思考': '死循環鎖死了時間本身，直到內核看門狗敲響重啟的鐘聲。',
  '关于Netfilter的五个钩子的思考': '每一個數據包穿行內核的旅途，都要經過五道無聲的審判之門。',
  '浅谈NPTv6的实现': '在無狀態前綴轉換的鏡面之中，地址悄然改換了去向。',
  '浅谈NAT与代理': '地址轉譯與代理轉發，皆是網絡世界裡精妙的替身之術。',
  'ARP代理的业务实现': '代為應答未知的呼喚，讓跨網段的訊號得以彼此重逢。',
  '关于DNS的学习记录 其一': '從根域到權威服務器，一次域名解析便是一場跨越全球的問答。',
  '关于DNS的学习记录 其二': '遞歸與迭代交錯成網，把人類的名字翻譯成機器的座標。',
  'Linux中对CPU加压的思考': '刻意製造負載的風暴，只為在極限邊緣觀察系統的呼吸。',
  'Linux中Cron定时任务的踩坑': '環境變量隱去蹤跡之時，準點響起的定時任務也會失約。',
  '师大残酷青春物语': '那些看似荒誕卻無比真實的校園歲月，終究寫成了我的青春物語。',
  '2023秋招总结': '在無數場面試與等待之間，寫下步入下一個章節的序言。',
  '消息队列MQ总结 其一': '把同步的焦慮交給異步的隊列，以削峰填谷換取系統的從容。',
  '阿里面试记录': '一場高密度的技術對談，將零散的知識淬煉成完整的體系。',
  '招银网络一面总结': '從底層原理到工程實戰，每一個提問都在校準思維的深度。',
  '关于Mybatis四大核心组件的思考': '執行器、參數、語句與結果集，四重奏出持久層的秩序。',
  '浅谈Redis的HyperLogLog': '僅憑十二千字節的微末空間，便能估算億萬基數的輪廓。',
  '虚拟线程尝鲜': '輕如羽翼的虛擬線程，讓高並發不必再背負沉重的代價。',
  'ES面试总结 其一': '倒排索引在海量文本間編織捷徑，令檢索於毫秒之間落定。',
  'nacos面试总结(其一)': '服務發現與動態配置，讓分散各處的微服務彼此知曉歸處。',
  '暑假实习总结': '從書本走進真實的代碼庫，才算真正推開工程世界的大門。',
  '由JS引发的对异步/同步与阻塞/非阻塞的思考': '同步或異步關乎消息的回響，阻塞與否則取決於等待的姿態。',
  'Butterfly解决Gitalk密钥暴露的问题': '曾為評論區與代理奔波的那些夜，如今都化作改版的養分。',
  'Hexo博客搭建': '最初搭起這座個人空間的那一天，物語便從第一行配置開始。',
};

function extractFragment(title: string, description: string | null | undefined, body: string): string {
  if (CURATED_FRAGMENTS[title]) return CURATED_FRAGMENTS[title];
  const base = (description && stripMarkdown(description)) || stripMarkdown(body);
  const sentences = base
    .split(/[。！？!?\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12 && !s.startsWith('http'));
  const candidate = sentences[0] || title;
  const trimmed =
    candidate.length > 38
      ? candidate.slice(0, 36).trim() + '……'
      : candidate + (/[。！？…]$/.test(candidate) ? '' : '。');
  return trimmed;
}

export function toKanjiNum(n: number): string {
  const digits = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  return String(n)
    .padStart(2, '0')
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('');
}

/**
 * Always format dates in Asia/Shanghai (+08:00), independent of host/CI TZ.
 */
export function formatDate(date: Date): string {
  const shanghai = new Date(date.getTime() + SHANGHAI_OFFSET_MS);
  const y = shanghai.getUTCFullYear();
  const m = String(shanghai.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shanghai.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getShanghaiYear(date: Date): number {
  return new Date(date.getTime() + SHANGHAI_OFFSET_MS).getUTCFullYear();
}

export function formatKanjiYear(year: number): string {
  const digits = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  return String(year)
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('');
}

let cachedPosts: EnrichedPost[] | null = null;

export async function getAllPosts(): Promise<EnrichedPost[]> {
  if (cachedPosts) return cachedPosts;
  const raw = await getCollection('posts');

  const sorted = [...raw].sort((a, b) => {
    const da = a.data.date ? a.data.date.getTime() : 0;
    const db = b.data.date ? b.data.date.getTime() : 0;
    return db - da;
  });

  const usedSlugs = new Set<string>();
  const total = sorted.length;

  cachedPosts = sorted.map((entry, idx) => {
    const title = entry.data.title || entry.id;
    const rawSlug = entry.data.abbrlink || crc32HexUtf8(title);
    let slug = rawSlug;
    let suffix = 1;
    while (usedSlugs.has(slug)) {
      slug = `${rawSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const url = `/posts/${slug}/`;
    const gitalkId = createHash('md5').update(url).digest('hex');

    const date = entry.data.date ?? new Date('2022-07-15T00:00:00+08:00');
    const categories = entry.data.categories.length > 0 ? entry.data.categories : ['杂项'];
    const primaryCategory = categories[0];
    const tags = entry.data.tags;

    const coverCandidate = entry.data.cover?.trim();
    const cover =
      coverCandidate && (coverCandidate.startsWith('/') || coverCandidate.startsWith('http'))
        ? coverCandidate
        : SITE.defaultCovers[idx % SITE.defaultCovers.length];

    const body = entry.body ?? '';
    const plainText = stripMarkdown(body);
    const cleanDesc = entry.data.description ? stripMarkdown(entry.data.description) : '';
    const excerpt =
      cleanDesc ||
      (plainText.length > 130 ? plainText.slice(0, 128).trim() + '…' : plainText || title);

    const fragment = entry.data.fragment?.trim() || extractFragment(title, entry.data.description, body);
    const wordCount = countWords(body);
    const readingMinutes = Math.max(1, Math.ceil(wordCount / 380));
    const episodeNo = `第${toKanjiNum(total - idx)}話`;

    return {
      entry,
      slug,
      url,
      gitalkId,
      title,
      date,
      categories,
      primaryCategory,
      tags,
      cover,
      excerpt,
      fragment,
      plainText,
      wordCount,
      readingMinutes,
      episodeNo,
    };
  });

  return cachedPosts;
}
