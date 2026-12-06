import type { L } from '../i18n';

/**
 * The CV download, or null to hide every CV link. To publish one, put a copy without the phone
 * number in public/ and set this to `${import.meta.env.BASE_URL}<file name>.pdf`.
 */
const CV: string | null = null;

export const LINKS: { email: string; github: string; cv: string | null } = {
  email: 'cyrusyin97@hotmail.com',
  github: 'https://github.com/cyrusyin97',
  cv: CV,
};

export const SECTIONS = [
  { id: 'profile', index: '01', label: { en: 'Profile', zh: '簡介', zhHans: '简介' } },
  { id: 'experience', index: '02', label: { en: 'Experience', zh: '經歷', zhHans: '经历' } },
  { id: 'skills', index: '03', label: { en: 'Skills', zh: '技能', zhHans: '技能' } },
  { id: 'projects', index: '04', label: { en: 'Projects', zh: '專案', zhHans: '项目' } },
  { id: 'contact', index: '05', label: { en: 'Contact', zh: '聯絡', zhHans: '联系' } },
] as const satisfies readonly { id: string; index: string; label: L }[];

export const HERO = {
  role: { en: 'Senior Mobile Software Engineer', zh: '資深行動端軟體工程師', zhHans: '高级移动端软件工程师' },
  aside: { en: 'builds for mobile.', zh: '為行動端而生。', zhHans: '为移动端而生。' },
  place: { en: 'Singapore · 1.35°N 103.82°E', zh: '新加坡 · 1.35°N 103.82°E', zhHans: '新加坡 · 1.35°N 103.82°E' },
  lede: {
    en: 'Mobile engineer working on React Native feeds, media autoplay and rendering performance.',
    zh: '行動端工程師，主要做 React Native 資訊流、媒體自動播放與渲染效能。',
    zhHans: '移动端工程师，主要做 React Native 信息流、媒体自动播放与渲染性能。',
  },
  ctaProjects: { en: 'See the projects', zh: '查看專案', zhHans: '查看项目' },
  ctaCv: { en: 'Download CV', zh: '下載履歷', zhHans: '下载简历' },
  available: { en: 'Open to new roles', zh: '開放新機會', zhHans: '开放新机会' },
  scroll: { en: 'Scroll', zh: '向下捲動', zhHans: '向下滚动' },
  explodedCaption: {
    en: 'Exploded view · the layers behind a feed card',
    zh: '爆炸圖 · 一張 Feed 卡片背後的分層',
    zhHans: '爆炸图 · 一张 Feed 卡片背后的分层',
  },
  layers: [
    { tag: '01', name: { en: 'Feed UI', zh: 'Feed 介面', zhHans: 'Feed 界面' }, tech: 'React Native' },
    { tag: '02', name: { en: 'Autoplay logic', zh: '自動播放邏輯', zhHans: '自动播放逻辑' }, tech: 'which card plays' },
    { tag: '03', name: { en: 'JS runtime', zh: 'JS 執行環境', zhHans: 'JS 运行环境' }, tech: 'TypeScript' },
    { tag: '04', name: { en: 'Native players', zh: '原生播放器', zhHans: '原生播放器' }, tech: 'iOS · Android' },
  ],
  ticker: ['React Native', 'TypeScript', 'JavaScript', 'React', 'Next.js', 'Redux', 'Node.js', 'Webpack', 'Jest', 'GitLab CI/CD'],
} as const;

export const PROFILE = {
  note: { en: 'About me', zh: '關於我', zhHans: '关于我' },
  statement: {
    en: ['Five years building ', 'feeds', ' at Shopee, and a few ', 'side projects', ' since.'],
    zh: ['在 Shopee 做了五年的', '資訊流', '，工作之餘也做幾個', '個人專案', '。'],
    zhHans: ['在 Shopee 做了五年的', '信息流', '，工作之余也做几个', '个人项目', '。'],
  },
  paragraphs: [
    {
      en: 'I joined Shopee in Singapore in 2021 as a Mobile Software Engineer and became a Senior Engineer in 2023. Most of my work was on the recommendation feed: media autoplay, livestream cards and image carousels, and layout changes such as the move from a grid to a waterfall.',
      zh: '2021 年我加入新加坡 Shopee 擔任行動端工程師，2023 年升為資深工程師。主要負責推薦資訊流：媒體自動播放、直播卡片、輪播圖，以及 Grid 轉瀑布流這類版面調整。',
      zhHans: '2021 年我加入新加坡 Shopee 担任移动端工程师，2023 年升为高级工程师。主要负责推荐信息流：媒体自动播放、直播卡片、轮播图，以及 Grid 转瀑布流这类布局调整。',
    },
    {
      en: 'In 2026 I started three side projects, shown further down this page: a UFC rankings board, a browser auto-battler and a small two-player mobile game.',
      zh: '2026 年我開始做三個個人專案，都放在本頁下方：UFC 排名看板、瀏覽器上的自走棋，以及一個雙人手機小遊戲。',
      zhHans: '2026 年我开始做三个个人项目，都放在本页下方：UFC 排名看板、浏览器上的自走棋，以及一个双人手机小游戏。',
    },
  ],
  sheet: [
    { k: { en: 'Name', zh: '姓名', zhHans: '姓名' }, v: { en: 'Zhanghaoxiang (Cyrus) Yin', zh: 'Zhanghaoxiang (Cyrus) Yin', zhHans: 'Zhanghaoxiang (Cyrus) Yin' } },
    { k: { en: 'Role', zh: '職位', zhHans: '职位' }, v: { en: 'Senior Mobile Software Engineer', zh: '資深行動端軟體工程師', zhHans: '高级移动端软件工程师' } },
    { k: { en: 'Base', zh: '所在地', zhHans: '所在地' }, v: { en: 'Singapore · Permanent Resident', zh: '新加坡 · 永久居民', zhHans: '新加坡 · 永久居民' } },
    { k: { en: 'Focus', zh: '專注領域', zhHans: '专注领域' }, v: { en: 'React Native · feeds · media playback', zh: 'React Native · 資訊流 · 媒體播放', zhHans: 'React Native · 信息流 · 媒体播放' } },
    { k: { en: 'Degree', zh: '學歷', zhHans: '学历' }, v: { en: 'M.S. Information Science, Pitt', zh: '匹茲堡大學 資訊科學碩士', zhHans: '匹兹堡大学 信息科学硕士' } },
  ],
  statusKey: { en: 'Status', zh: '狀態', zhHans: '状态' },
} as const;

export const EXPERIENCE = {
  note: { en: 'May 2021 — June 2026', zh: '2021 年 5 月 — 2026 年 6 月', zhHans: '2021 年 5 月 — 2026 年 6 月' },
  company: 'Shopee Pte. Ltd.',
  location: { en: 'Singapore', zh: '新加坡', zhHans: '新加坡' },
  roles: [
    { title: { en: 'Mobile Software Engineer', zh: '行動端軟體工程師', zhHans: '移动端软件工程师' }, from: '2021.05', to: '2023.07', months: 26 },
    { title: { en: 'Senior Mobile Software Engineer', zh: '資深行動端軟體工程師', zhHans: '高级移动端软件工程师' }, from: '2023.07', to: '2026.06', months: 35 },
  ],
  title: { en: 'React Native & Mobile Development', zh: 'React Native 與行動端開發', zhHans: 'React Native 与移动端开发' },
  bullets: [
    {
      en: 'Owned end-to-end delivery of media autoplay in Shopee’s recommendation feed, from technical design through implementation and full multi-region rollout.',
      zh: '端到端負責 Shopee 推薦資訊流的媒體自動播放：從技術設計、實作到多地區全量上線。',
      zhHans: '端到端负责 Shopee 推荐信息流的媒体自动播放：从技术设计、实现到多地区全量上线。',
    },
    {
      en: 'Integrated rich media experiences — video autoplay, livestream cards and auto-swiping image carousels — into high-traffic feeds and landing pages, evolving playback orchestration across multiple product iterations.',
      zh: '將影片自動播放、直播卡片與自動輪播圖等豐富媒體體驗整合進高流量資訊流與落地頁，並在多次產品迭代中持續演進播放調度機制。',
      zhHans: '将视频自动播放、直播卡片与自动轮播图等丰富媒体体验整合到高流量信息流与落地页，并在多次产品迭代中持续演进播放调度机制。',
    },
    {
      en: 'Led layout revamps of feeds and landing pages, including the grid-to-waterfall migration, and drove rendering performance optimization for media-heavy pages.',
      zh: '主導資訊流與落地頁的版面改版（包含 Grid 轉瀑布流遷移），並推動重媒體頁面的渲染效能優化。',
      zhHans: '主导信息流与落地页的布局改版（包含 Grid 转瀑布流迁移），并推动重媒体页面的渲染性能优化。',
    },
    {
      en: 'Built and maintained internal tooling and dependency libraries (NPM packages) to standardize development environments and accelerate cross-team engineering velocity.',
      zh: '建置並維護內部工具與相依函式庫（NPM 套件），統一開發環境並提升跨團隊的工程效率。',
      zhHans: '搭建并维护内部工具与依赖库（NPM 包），统一开发环境并提升跨团队的工程效率。',
    },
    {
      en: 'Maintained and customized automated workflows using GitLab CI/CD scripts.',
      zh: '維護並客製化以 GitLab CI/CD 腳本驅動的自動化流程。',
      zhHans: '维护并定制由 GitLab CI/CD 脚本驱动的自动化流程。',
    },
  ],
  lab: {
    title: { en: 'Feed autoplay, illustrated', zh: 'Feed 自動播放示意', zhHans: 'Feed 自动播放示意' },
    kicker: { en: 'Interactive sketch', zh: '互動示意', zhHans: '交互示意' },
    blurb: {
      en: 'Scroll the feed. Only one card plays at a time: the one that is visible enough.',
      zh: '滑動這個 Feed。同一時間只有一張卡片會播放：露出比例足夠的那一張。',
      zhHans: '滑动这个 Feed。同一时间只有一张卡片会播放：露出比例足够的那一张。',
    },
    disclaimer: {
      en: 'A simplified illustration written for this page. Not Shopee source code.',
      zh: '為本頁撰寫的簡化示意，並非 Shopee 原始碼。',
      zhHans: '为本页编写的简化示意，并非 Shopee 源代码。',
    },
    layout: { en: 'Layout', zh: '版面', zhHans: '布局' },
    grid: { en: 'Grid', zh: 'Grid', zhHans: 'Grid' },
    waterfall: { en: 'Waterfall', zh: '瀑布流', zhHans: '瀑布流' },
    threshold: { en: 'Visibility threshold', zh: '可見比例門檻', zhHans: '可见比例阈值' },
    autoScroll: { en: 'Auto-scroll', zh: '自動捲動', zhHans: '自动滚动' },
    nowPlaying: { en: 'Now playing', zh: '正在播放', zhHans: '正在播放' },
    nothing: { en: 'nothing eligible', zh: '沒有符合條件的卡片', zhHans: '没有符合条件的卡片' },
    log: { en: 'Event log', zh: '事件紀錄', zhHans: '事件日志' },
    visible: { en: 'visible', zh: '可見', zhHans: '可见' },
  },
} as const;

export const EDUCATION = {
  title: { en: 'Education', zh: '學歷', zhHans: '学历' },
  items: [
    {
      school: { en: 'University of Pittsburgh', zh: '匹茲堡大學', zhHans: '匹兹堡大学' },
      place: { en: 'Pittsburgh, Pennsylvania', zh: '美國賓州匹茲堡', zhHans: '美国宾州匹兹堡' },
      degree: { en: 'Master of Information Science', zh: '資訊科學碩士', zhHans: '信息科学硕士' },
      period: '2019.08 — 2021.05',
    },
    {
      school: { en: 'Sun Yat-sen University', zh: '中山大學', zhHans: '中山大学' },
      place: { en: 'Guangzhou, China', zh: '中國廣州', zhHans: '中国广州' },
      degree: { en: 'Bachelor of Engineering', zh: '工學學士', zhHans: '工学学士' },
      period: '2015.08 — 2019.06',
    },
  ],
} as const;

export const CONTACT = {
  note: { en: 'Singapore · GMT+8', zh: '新加坡 · GMT+8', zhHans: '新加坡 · GMT+8' },
  headline: {
    en: ['Get in ', 'touch', '.'],
    zh: ['歡迎', '聯絡', '我。'],
    zhHans: ['欢迎', '联系', '我。'],
  },
  copy: { en: 'Copy email', zh: '複製信箱', zhHans: '复制邮箱' },
  copied: { en: 'Copied', zh: '已複製', zhHans: '已复制' },
  footer: {
    en: 'Built with React, TypeScript and Vite.',
    zh: '以 React、TypeScript 與 Vite 製作。',
    zhHans: '以 React、TypeScript 与 Vite 制作。',
  },
  hint: { en: 'Press I to inspect the layout · ⌘K for commands', zh: '按 I 檢視版面邊界 · ⌘K 開啟指令面板', zhHans: '按 I 查看布局边界 · ⌘K 打开命令面板' },
} as const;

/** Shared labels for the collapse / expand controls. */
export const FOLD_UI = {
  collapse: { en: 'Collapse', zh: '收合', zhHans: '收起' },
  expand: { en: 'Expand', zh: '展開', zhHans: '展开' },
  collapseAll: { en: 'Collapse all sections', zh: '收合全部區塊', zhHans: '收起全部板块' },
  expandAll: { en: 'Expand all sections', zh: '展開全部區塊', zhHans: '展开全部板块' },
} as const;

/** Navigation and landmark labels. */
export const NAV_UI = {
  skipToContent: { en: 'Skip to main content', zh: '跳至主要內容', zhHans: '跳至主要内容' },
  sections: { en: 'Sections', zh: '頁面章節', zhHans: '页面章节' },
  backToTop: { en: 'Cyrus Yin, back to top', zh: 'Cyrus Yin，返回頂部', zhHans: 'Cyrus Yin，返回顶部' },
  openMenu: { en: 'Menu & commands', zh: '選單與指令', zhHans: '菜单与命令' },
  menuShort: { en: 'Menu', zh: '選單', zhHans: '菜单' },
} as const;

/** Command palette (⌘K) labels. */
export const PALETTE_UI = {
  title: { en: 'Command palette', zh: '指令面板', zhHans: '命令面板' },
  searchLabel: { en: 'Search commands', zh: '搜尋指令', zhHans: '搜索命令' },
  close: { en: 'Close', zh: '關閉', zhHans: '关闭' },
  goTo: { en: 'Go to', zh: '前往', zhHans: '前往' },
  projects: { en: 'Projects', zh: '專案', zhHans: '项目' },
  actions: { en: 'Actions', zh: '動作', zhHans: '操作' },
  cv: { en: 'Download CV (PDF)', zh: '下載履歷 (PDF)', zhHans: '下载简历 (PDF)' },
  email: { en: 'Copy email address', zh: '複製 Email', zhHans: '复制 Email' },
  showBounds: { en: 'Show layout bounds', zh: '顯示版面邊界', zhHans: '显示布局边界' },
  hideBounds: { en: 'Hide layout bounds', zh: '關閉版面邊界', zhHans: '关闭布局边界' },
  placeholder: { en: 'Type a command or search…', zh: '輸入指令或搜尋…', zhHans: '输入命令或搜索…' },
  empty: { en: 'No matching command', zh: '找不到符合的指令', zhHans: '没有匹配的命令' },
  navigate: { en: 'navigate', zh: '選擇', zhHans: '选择' },
  run: { en: 'run', zh: '執行', zhHans: '运行' },
  switchLanguage: { en: 'Switch language', zh: '切換語言', zhHans: '切换语言' },
} as const;

/** "Switch to …" labels, written in the target language so a reader can always find their own. */
export const SWITCH_TO = {
  en: 'Switch to English',
  zh: '切換為繁體中文',
  zhHans: '切换为简体中文',
} as const;
