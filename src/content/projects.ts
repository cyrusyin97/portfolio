import type { L } from '../i18n';

export type ProjectId = 'ufc' | 'bg' | 'polaris';

export interface PerfItem {
  title: L;
  body: L;
  /** A recorded before → after figure, when the repository has one. */
  metric?: string;
  metricLabel?: L;
}

export interface OutlineStep {
  label: L;
  tech: string;
  desc: L;
  /** Designed but not built yet; drawn dashed. */
  planned?: boolean;
}

export interface Project {
  id: ProjectId;
  index: string;
  name: string;
  repo: string;
  github: string;
  live?: string;
  /** A playable deployment to embed. Unset, or unreachable at view time, shows screenshots only. */
  demo?: string;
  accent: string;
  status: { label: L; live: boolean };
  /** Shown instead of `status` while the playable demo answers. */
  demoStatus?: L;
  kicker: L;
  tagline: L;
  notice?: L;
  idea: L[];
  facts: { value: string; label: L }[];
  performance: PerfItem[];
  /** Where the performance figures come from and what they do not cover. */
  perfNote: L;
  outline: OutlineStep[];
  stack: string[];
}

const ufc: Project = {
  id: 'ufc',
  index: '01',
  name: 'UFC Data Board',
  repo: 'cyrusyin97/ufcDataBoard',
  github: 'https://github.com/cyrusyin97/ufcDataBoard',
  live: 'https://ufc-data-board-gamma.vercel.app/rankings',
  accent: 'var(--c-ufc)',
  status: { label: { en: 'Live · data updated weekly', zh: '已上線 · 資料每週更新', zhHans: '已上线 · 数据每周更新' }, live: true },
  kicker: { en: 'Sports data site · Next.js', zh: '運動資料網站 · Next.js', zhHans: '运动数据网站 · Next.js' },
  tagline: {
    en: 'A rankings board for the UFC: browse every division, open a fighter’s history and compare the two fighters of a bout.',
    zh: 'UFC 排名看板：瀏覽各個量級、查看選手的對戰紀錄，並比較一場比賽的雙方。',
    zhHans: 'UFC 排名看板：浏览各个量级、查看选手的对战记录，并比较一场比赛的双方。',
  },
  idea: [
    {
      en: 'The board is built around a dial instead of a table. Turn it to move through the 11 weight divisions and 176 ranked fighters, and the selected fighter’s profile follows.',
      zh: '這個看板的主角是一個轉盤，而不是表格。轉動它就能在 11 個量級、176 位排名選手之間移動，選中的選手資料會跟著切換。',
      zhHans: '这个看板的主角是一个转盘，而不是表格。转动它就能在 11 个量级、176 位排名选手之间移动，选中的选手数据会跟着切换。',
    },
    {
      en: 'From a fighter you can open the full recorded history, jump to any opponent, and open a single bout to compare both fighters on five axes: striking, clinching, grappling, damage and tank.',
      zh: '從任一位選手可以打開完整的對戰紀錄、跳到任何一位對手，或打開單場比賽，以打擊、纏抱、地面、傷害與承傷五個維度比較雙方。',
      zhHans: '从任一位选手可以打开完整的对战记录、跳到任何一位对手，或打开单场比赛，以打击、缠抱、地面、伤害与承伤五个维度比较双方。',
    },
  ],
  facts: [
    { value: '11', label: { en: 'weight divisions', zh: '個量級', zhHans: '个量级' } },
    { value: '176', label: { en: 'ranked fighters', zh: '位排名選手', zhHans: '位排名选手' } },
    { value: '5', label: { en: 'axes to compare a bout', zh: '個對戰比較維度', zhHans: '个对战比较维度' } },
  ],
  performance: [
    {
      title: { en: 'The dial moves before the data arrives', zh: '轉盤先動，資料後到', zhHans: '转盘先动，数据后到' },
      body: {
        en: 'Turning the dial used to wait for the next fighter’s data and portrait. Now the dial follows the input right away, and the profile swaps in once it is ready.',
        zh: '原本轉動轉盤要等下一位選手的資料與肖像載入。現在轉盤會立刻跟著操作移動，選手資料準備好後再切換。',
        zhHans: '原本转动转盘要等下一位选手的数据与肖像加载。现在转盘会立刻跟着操作移动，选手数据准备好后再切换。',
      },
      metric: '283 ms → 15 ms',
      metricLabel: { en: 'first dial movement, with a 250 ms delayed response', zh: '轉盤首次移動（回應延遲 250 ms 的情境）', zhHans: '转盘首次移动（响应延迟 250 ms 的场景）' },
    },
    {
      title: { en: 'Load in parallel', zh: '平行載入', zhHans: '并行加载' },
      body: {
        en: 'The selected fighter and the portrait start loading at the same time as the bout data, instead of after it.',
        zh: '選中的選手資料與肖像，改為與對戰資料同時開始載入，而不是排在後面。',
        zhHans: '选中的选手数据与肖像，改为与对战数据同时开始加载，而不是排在后面。',
      },
      metric: '459 ms → 319 ms',
      metricLabel: { en: 'opening a bout, with 100 ms delayed responses', zh: '打開一場對戰（回應延遲 100 ms 的情境）', zhHans: '打开一场对战（响应延迟 100 ms 的场景）' },
    },
    {
      title: { en: 'Reuse prepared portraits', zh: '重用已準備好的肖像', zhHans: '重用已准备好的肖像' },
      body: {
        en: 'The last four decoded portraits are kept, so going back to a recent fighter skips the image preparation.',
        zh: '保留最近四張已解碼的肖像，回到剛看過的選手時就不必重新準備圖片。',
        zhHans: '保留最近四张已解码的肖像，回到刚看过的选手时就不必重新准备图片。',
      },
      metric: '18 ms → 1.6 ms',
      metricLabel: { en: 'preparing the next fighter when warm', zh: '已載入過時，準備下一位選手', zhHans: '已加载过时，准备下一位选手' },
    },
    {
      title: { en: 'Preload on intent', zh: '依意圖預載', zhHans: '按意图预加载' },
      body: {
        en: 'Resting the pointer on a link for a moment starts loading its target. Moving away cancels it.',
        zh: '游標在連結上停留片刻，就會開始預載目標內容；移開則取消。',
        zhHans: '光标在链接上停留片刻，就会开始预加载目标内容；移开则取消。',
      },
    },
    {
      title: { en: 'Static, cacheable data', zh: '靜態、可快取的資料', zhHans: '静态、可缓存的数据' },
      body: {
        en: 'Fighter data is plain JSON under a versioned path, so it can be cached for a long time and no database is queried while browsing.',
        zh: '選手資料是放在帶版本路徑下的 JSON 檔，可以長時間快取，瀏覽時不需要查詢資料庫。',
        zhHans: '选手数据是放在带版本路径下的 JSON 文件，可以长时间缓存，浏览时不需要查询数据库。',
      },
    },
    {
      title: { en: 'Measure before changing', zh: '先量測，再調整', zhHans: '先测量，再调整' },
      body: {
        en: 'A small recorder, off by default, times each interaction, so the changes above could be compared before and after.',
        zh: '內建一個預設關閉的小型記錄器，為每次互動計時，上面這些調整才有前後數據可以比較。',
        zhHans: '内置一个默认关闭的小型记录器，为每次交互计时，上面这些调整才有前后数据可以比较。',
      },
    },
  ],
  perfNote: {
    en: 'Figures are medians from local before/after runs recorded in the repository (docs/m8-report.md). They are not measurements of the deployed site.',
    zh: '數字是 repo 中記錄的本機前後對照測試中位數（docs/m8-report.md），並非線上站的實測結果。',
    zhHans: '数字是 repo 中记录的本地前后对比测试中位数（docs/m8-report.md），并非线上网站的实测结果。',
  },
  outline: [
    {
      label: { en: 'Collect', zh: '收集', zhHans: '收集' },
      tech: 'Python · weekly',
      desc: { en: 'A script gathers fighter and bout data once a week.', zh: '每週由腳本收集一次選手與對戰資料。', zhHans: '每周由脚本收集一次选手与对战数据。' },
    },
    {
      label: { en: 'Export', zh: '匯出', zhHans: '导出' },
      tech: 'JSON',
      desc: { en: 'The data is checked and exported as static JSON files.', zh: '資料檢查後匯出成靜態 JSON 檔。', zhHans: '数据检查后导出成静态 JSON 文件。' },
    },
    {
      label: { en: 'Site', zh: '網站', zhHans: '网站' },
      tech: 'Next.js · Vercel',
      desc: { en: 'Next.js renders the first view and serves the JSON files.', zh: 'Next.js 負責渲染首屏並提供這些 JSON 檔。', zhHans: 'Next.js 负责渲染首屏并提供这些 JSON 文件。' },
    },
    {
      label: { en: 'Browser', zh: '瀏覽器', zhHans: '浏览器' },
      tech: 'React · GSAP',
      desc: { en: 'React runs the dial, history and bout views; GSAP drives the transitions.', zh: 'React 負責轉盤、紀錄與對戰畫面；GSAP 負責轉場動畫。', zhHans: 'React 负责转盘、记录与对战画面；GSAP 负责转场动画。' },
    },
  ],
  stack: ['Next.js', 'React', 'TypeScript', 'GSAP', 'Tailwind CSS', 'Python', 'Vercel'],
};

/**
 * The public demo host of the game (docs/DEPLOY.md in its repository, 方式 C), with `?noart` so
 * the page never asks for card art: 'https://demo.example.com/?noart'. That host must list this
 * site in its `frame-ancestors`. Leave empty until the host exists.
 */
const BG_DEMO_URL = 'https://bg.cyrusyin.dev/?noart';

const bg: Project = {
  id: 'bg',
  index: '02',
  name: 'Battlegrounds Counterfeit',
  repo: 'cyrusyin97/HSBattlegroundsCounterfeit',
  github: 'https://github.com/cyrusyin97/HSBattlegroundsCounterfeit',
  ...(BG_DEMO_URL ? { demo: BG_DEMO_URL } : {}),
  accent: 'var(--c-bg)',
  status: { label: { en: 'Playable locally · proof of concept', zh: '可在本機遊玩 · 概念驗證', zhHans: '可在本地运行 · 概念验证' }, live: false },
  demoStatus: { en: 'Playable demo · proof of concept', zh: '可線上試玩 · 概念驗證', zhHans: '可在线试玩 · 概念验证' },
  kicker: { en: 'Browser game · Three.js', zh: '瀏覽器遊戲 · Three.js', zhHans: '浏览器游戏 · Three.js' },
  tagline: {
    en: 'A Battlegrounds-style auto-battler in the browser: one player against seven bots on a 3D table.',
    zh: '在瀏覽器裡玩的酒館戰棋風格自走棋：一位玩家在 3D 牌桌上對戰七個 Bot。',
    zhHans: '在浏览器里玩的酒馆战棋风格自走棋：一位玩家在 3D 牌桌上对战七个 Bot。',
  },
  notice: {
    en: 'Unofficial fan project, not affiliated with Blizzard Entertainment. Screenshots use placeholder art; the repository contains no official artwork.',
    zh: '非官方粉絲專案，與 Blizzard Entertainment 無任何關聯。截圖使用佔位美術，repo 內不含任何官方美術素材。',
    zhHans: '非官方粉丝项目，与 Blizzard Entertainment 无任何关联。截图使用占位美术，repo 内不含任何官方美术素材。',
  },
  idea: [
    {
      en: 'A personal, local-only take on the Hearthstone Battlegrounds format. You sit in an eight-player lobby against seven scripted bots: recruit minions, arrange your warband, then watch the combat play out.',
      zh: '一個只在本機執行、個人用途的《爐石戰記：英雄戰場》風格作品。你坐在八人對局中對上七個腳本 Bot：招募隨從、排好戰隊，然後看戰鬥自動進行。',
      zhHans: '一个只在本地运行、个人用途的《炉石传说：酒馆战棋》风格作品。你在八人对局中对战七个脚本 Bot：招募随从、排好战队，然后看战斗自动进行。',
    },
    {
      en: 'The rules are not re-implemented here: an existing engine (TavernGym) runs them. The project is about the table itself — dragging cards to buy, play and sell, keyword effects you can read at a glance, and a replay of each combat.',
      zh: '規則並不是重新實作的，而是交給現成的引擎（TavernGym）。這個專案的重點是牌桌本身：拖曳卡牌來購買、打出與出售，一眼就能看懂的關鍵字特效，以及每場戰鬥的重播。',
      zhHans: '规则并不是重新实现的，而是交给现成的引擎（TavernGym）。这个项目的重点是牌桌本身：拖拽卡牌来购买、打出与出售，一眼就能看懂的关键字特效，以及每场战斗的回放。',
    },
  ],
  facts: [
    { value: '8', label: { en: 'seats: one player, seven bots', zh: '個座位：一位玩家、七個 Bot', zhHans: '个座位：一位玩家、七个 Bot' } },
    { value: '10', label: { en: 'fixed demo scenarios', zh: '個固定示範情境', zhHans: '个固定演示场景' } },
    { value: '3', label: { en: 'interface languages', zh: '種介面語言', zhHans: '种界面语言' } },
  ],
  performance: [
    {
      title: { en: 'From CSS animations to one WebGL scene', zh: '從 CSS 動畫改為單一 WebGL 場景', zhHans: '从 CSS 动画改为单一 WebGL 场景' },
      body: {
        en: 'The table was first drawn with CSS. For the same combat that version reached 107 DOM elements and 16 concurrent animations; the Three.js version keeps the page at about 64 elements.',
        zh: '牌桌最初是用 CSS 畫的。同一場戰鬥中，CSS 版本達到 107 個 DOM 元素與 16 個同時進行的動畫；改用 Three.js 後，頁面維持在約 64 個元素。',
        zhHans: '牌桌最初是用 CSS 画的。同一场战斗中，CSS 版本达到 107 个 DOM 元素与 16 个同时进行的动画；改用 Three.js 后，页面维持在约 64 个元素。',
      },
      metric: '107 → 64',
      metricLabel: { en: 'DOM elements during the same combat', zh: '同一場戰鬥中的 DOM 元素數', zhHans: '同一场战斗中的 DOM 元素数' },
    },
    {
      title: { en: 'A light frame', zh: '每一幀都很輕', zhHans: '每一帧都很轻' },
      body: {
        en: 'In that comparison the WebGL table used about 0.1 ms of CPU per frame on average, with 21–25 draw calls and under 1,000 triangles.',
        zh: '在同一次比較中，WebGL 牌桌平均每幀約用 0.1 ms 的 CPU，21–25 次 draw call，三角形數不到 1,000。',
        zhHans: '在同一次比较中，WebGL 牌桌平均每帧约用 0.1 ms 的 CPU，21–25 次 draw call，三角形数不到 1,000。',
      },
      metric: '≈ 0.1 ms',
      metricLabel: { en: 'average CPU time per frame', zh: '平均每幀 CPU 時間', zhHans: '平均每帧 CPU 时间' },
    },
    {
      title: { en: 'Cards are kept, not rebuilt', zh: '卡牌保留而不重建', zhHans: '卡牌保留而不重建' },
      body: {
        en: 'Each card is a persistent object that is moved and updated between states, rather than created again on every update.',
        zh: '每張卡牌都是持續存在的物件，在狀態變化時移動與更新，而不是每次更新都重新建立。',
        zhHans: '每张卡牌都是持续存在的对象，在状态变化时移动与更新，而不是每次更新都重新创建。',
      },
    },
    {
      title: { en: 'Load only what is on the table', zh: '只載入牌桌上看得到的', zhHans: '只加载牌桌上看得到的' },
      body: {
        en: 'Only the images of visible cards are loaded, and each one is decoded before it is shown.',
        zh: '只載入可見卡牌的圖片，並在顯示前先完成解碼。',
        zhHans: '只加载可见卡牌的图片，并在显示前先完成解码。',
      },
    },
    {
      title: { en: 'Effects clean up after themselves', zh: '特效結束後自行清理', zhHans: '特效结束后自行清理' },
      body: {
        en: 'Temporary effects remove their meshes and textures when they finish.',
        zh: '暫時性的特效在結束時會移除自己的 mesh 與貼圖。',
        zhHans: '暂时性的特效在结束时会移除自己的 mesh 与纹理。',
      },
    },
    {
      title: { en: 'A stats overlay', zh: '效能資訊面板', zhHans: '性能信息面板' },
      body: {
        en: 'Adding ?stats to the URL shows frame rate, CPU frame time and draw counts while playing.',
        zh: '在網址加上 ?stats，遊玩時就會顯示幀率、CPU 幀時間與 draw 次數。',
        zhHans: '在网址后加上 ?stats，运行时就会显示帧率、CPU 帧时间与 draw call 次数。',
      },
    },
  ],
  perfNote: {
    en: 'Figures come from a one-off comparison noted in the repository (docs/HANDOVER.md). GPU time was not measured.',
    zh: '數字來自 repo 中記錄的一次性比較（docs/HANDOVER.md），未量測 GPU 時間。',
    zhHans: '数字来自 repo 中记录的一次性比较（docs/HANDOVER.md），未测量 GPU 时间。',
  },
  outline: [
    {
      label: { en: 'Table', zh: '牌桌', zhHans: '牌桌' },
      tech: 'Three.js · TypeScript',
      desc: { en: 'The browser draws the shop, warband and hand, and handles dragging.', zh: '瀏覽器負責繪製商店、戰隊與手牌，並處理拖曳操作。', zhHans: '浏览器负责绘制商店、战队与手牌，并处理拖拽操作。' },
    },
    {
      label: { en: 'Game service', zh: '遊戲服務', zhHans: '游戏服务' },
      tech: 'Python · FastAPI',
      desc: { en: 'A local service keeps the game state and says which actions are allowed.', zh: '本機服務保存對局狀態，並告訴瀏覽器目前可以做哪些動作。', zhHans: '本地服务保存对局状态，并告诉浏览器当前可以执行哪些操作。' },
    },
    {
      label: { en: 'Rules engine', zh: '規則引擎', zhHans: '规则引擎' },
      tech: 'TavernGym',
      desc: { en: 'An existing engine applies the rules and resolves combat.', zh: '由現成的引擎套用規則並結算戰鬥。', zhHans: '由现成的引擎应用规则并结算战斗。' },
    },
    {
      label: { en: 'Bots', zh: 'Bot', zhHans: 'Bot' },
      tech: 'scripted',
      desc: { en: 'Seven scripted bots take the other seats.', zh: '其餘七個座位由腳本 Bot 擔任。', zhHans: '其余七个座位由脚本 Bot 担任。' },
    },
  ],
  stack: ['TypeScript', 'Three.js', 'Vite', 'Python', 'FastAPI'],
};

const polaris: Project = {
  id: 'polaris',
  index: '03',
  name: 'Polaris',
  repo: 'cyrusyin97/polaris',
  github: 'https://github.com/cyrusyin97/polaris',
  accent: 'var(--c-polaris)',
  status: { label: { en: 'In development · early prototype', zh: '開發中 · 早期原型', zhHans: '开发中 · 早期原型' }, live: false },
  kicker: { en: 'Mobile game · Flutter', zh: '手機遊戲 · Flutter', zhHans: '手机游戏 · Flutter' },
  tagline: {
    en: 'A binary-choice social game: pick fast, then find out how often you align — solo, or with a friend on the same Wi-Fi.',
    zh: '二選一的社交遊戲：快速選擇，然後看看你們有多合拍——可以單人，也可以和同一個 Wi-Fi 下的朋友一起玩。',
    zhHans: '二选一的社交游戏：快速选择，然后看看你们有多合拍——可以单人，也可以和同一个 Wi-Fi 下的朋友一起玩。',
  },
  idea: [
    {
      en: 'Two people get the same either/or question and five seconds to answer. Pick the same side and the streak continues; pick differently and the run ends.',
      zh: '兩個人拿到同一道二選一的題目，各有五秒可以回答。選同一邊，連勝繼續；選得不同，這一輪就結束。',
      zhHans: '两个人拿到同一道二选一的题目，各有五秒可以回答。选同一边，连胜继续；选得不同，这一轮就结束。',
    },
    {
      en: 'The idea is to find out how alike two people are through quick choices rather than profiles. The current build is an early iOS prototype: solo practice, an endless streak mode, sound and haptic feedback, and pairing two phones nearby by comparing a four-digit code.',
      zh: '想法是透過快速的選擇，而不是個人檔案，來看兩個人有多相像。目前是早期的 iOS 原型：單人練習、無上限的連勝模式、音效與觸覺回饋，以及用比對四位數代碼的方式配對附近的兩支手機。',
      zhHans: '想法是通过快速的选择，而不是个人资料，来看两个人有多相像。目前是早期的 iOS 原型：单人练习、无上限的连胜模式、音效与触觉反馈，以及用核对四位数字码的方式配对附近的两台手机。',
    },
  ],
  facts: [
    { value: '5s', label: { en: 'to answer each question', zh: '回答每一題的時間', zhHans: '回答每一题的时间' } },
    { value: '2', label: { en: 'players, on the same Wi-Fi', zh: '位玩家，同一個 Wi-Fi', zhHans: '位玩家，同一个 Wi-Fi' } },
    { value: '4', label: { en: 'digits to pair, no password', zh: '位數完成配對，不需密碼', zhHans: '位数字完成配对，无需密码' } },
  ],
  performance: [
    {
      title: { en: 'Sound without a gap', zh: '音效沒有空檔', zhHans: '音效没有停顿' },
      body: {
        en: 'Sounds are preloaded when the app starts, so a pick is answered without a loading pause.',
        zh: '音效在 App 啟動時就預先載入，選擇後能立刻得到回應，不會有載入的停頓。',
        zhHans: '音效在 App 启动时就预先加载，选择后能立刻得到响应，不会有加载的停顿。',
      },
    },
    {
      title: { en: 'One controller for the result animation', zh: '結果動畫只用一個控制器', zhHans: '结果动画只用一个控制器' },
      body: {
        en: 'The result animation and its particles are driven by a single controller and drawn in one painter, inside their own repaint area.',
        zh: '結果動畫與粒子由同一個控制器驅動、在同一個 painter 中繪製，並有自己獨立的重繪區域。',
        zhHans: '结果动画与粒子由同一个控制器驱动、在同一个 painter 中绘制，并有自己独立的重绘区域。',
      },
    },
    {
      title: { en: 'No layout jumps', zh: '版面不跳動', zhHans: '布局不跳动' },
      body: {
        en: 'Cards keep their position and size through selection and reveal, so nothing reflows in the middle of a round.',
        zh: '卡片在選擇與揭曉的過程中維持原本的位置與大小，一回合中途不會重新排版。',
        zhHans: '卡片在选择与揭晓的过程中维持原本的位置与大小，一回合中途不会重新排版。',
      },
    },
    {
      title: { en: 'Runs on the device', zh: '在裝置上執行', zhHans: '在设备上运行' },
      body: {
        en: 'Solo play runs entirely on the phone with local storage, so no round waits for a network call.',
        zh: '單人模式完全在手機上執行並存在本機，任何一回合都不需要等待網路請求。',
        zhHans: '单人模式完全在手机上运行并保存在本地，任何一回合都不需要等待网络请求。',
      },
    },
    {
      title: { en: 'A steady clock', zh: '穩定的計時', zhHans: '稳定的计时' },
      body: {
        en: 'The countdown runs on a monotonic stopwatch, so changes to the system time do not affect it.',
        zh: '倒數使用單調遞增的計時器，不會受到系統時間變動的影響。',
        zhHans: '倒计时使用单调递增的计时器，不会受到系统时间变动的影响。',
      },
    },
    {
      title: { en: 'Reduced motion', zh: '減少動態效果', zhHans: '减少动态效果' },
      body: {
        en: 'With Reduce Motion on, the feedback switches to a simple fade.',
        zh: '開啟「減少動態效果」時，回饋會改為單純的淡入淡出。',
        zhHans: '打开“减少动态效果”时，反馈会改为单纯的淡入淡出。',
      },
    },
  ],
  perfNote: {
    en: 'The design targets 60 fps and visual feedback within one frame. These are targets; they have not been measured on devices yet.',
    zh: '設計目標是 60 fps，並在一幀內給出視覺回饋。這些是目標，尚未在實機上量測。',
    zhHans: '设计目标是 60 fps，并在一帧内给出视觉反馈。这些是目标，尚未在真机上测量。',
  },
  outline: [
    {
      label: { en: 'Screens', zh: '畫面', zhHans: '画面' },
      tech: 'Flutter',
      desc: { en: 'Home, question cards and results.', zh: '首頁、題目卡片與結果畫面。', zhHans: '首页、题目卡片与结果画面。' },
    },
    {
      label: { en: 'Game rules', zh: '遊戲規則', zhHans: '游戏规则' },
      tech: 'Dart',
      desc: { en: 'Round, timer and streak logic, kept separate from the screens.', zh: '回合、計時與連勝邏輯，與畫面分開。', zhHans: '回合、计时与连胜逻辑，与画面分开。' },
    },
    {
      label: { en: 'On-device storage', zh: '本機儲存', zhHans: '本地存储' },
      tech: 'SQLite',
      desc: { en: 'Runs and settings are saved on the phone.', zh: '遊玩紀錄與設定存在手機上。', zhHans: '游戏记录与设置保存在手机上。' },
    },
    {
      label: { en: 'Nearby pairing', zh: '近距離配對', zhHans: '近距离配对' },
      tech: 'Swift · iOS',
      desc: { en: 'Finds another phone on the same Wi-Fi and connects the two.', zh: '找到同一個 Wi-Fi 下的另一支手機並建立連線。', zhHans: '找到同一个 Wi-Fi 下的另一台手机并建立连接。' },
    },
    {
      label: { en: 'Backend', zh: '後端', zhHans: '后端' },
      tech: 'planned',
      planned: true,
      desc: { en: 'Online play is designed but not built yet.', zh: '線上對戰已有設計，尚未實作。', zhHans: '在线对战已有设计，尚未实现。' },
    },
  ],
  stack: ['Flutter', 'Dart', 'Swift', 'SQLite'],
};

export const PROJECTS: readonly Project[] = [ufc, bg, polaris];

/* ───────────────────────── Per-project exhibit copy ───────────────────────── */

export const BG_SHOTS = [
  { file: 'bg-effects.webp', caption: { en: 'Every keyword effect on one warband: taunt shield, divine bubble, stealth smoke, reborn glass, windfury and a golden minion.', zh: '同一支戰隊上的所有關鍵字特效：嘲諷盾、聖盾泡泡、潛行煙霧、重生玻璃、風怒與金色隨從。', zhHans: '同一支战队上的所有关键字特效：嘲讽盾、圣盾泡泡、潜行烟雾、重生玻璃、风怒与金色随从。' } },
  { file: 'bg-combat.webp', caption: { en: 'Combat replay with lunges, damage bursts and shield breaks. The hand stays visible.', zh: '戰鬥重播：衝刺、傷害爆點與破盾，手牌全程保持可見。', zhHans: '战斗回放：冲刺、伤害爆点与破盾，手牌全程保持可见。' } },
  { file: 'bg-targeting.webp', caption: { en: 'A targeted spell turns into an aiming arrow.', zh: '指向性法術會變成瞄準箭頭。', zhHans: '指向性法术会变成瞄准箭头。' } },
  { file: 'bg-mid-game.webp', caption: { en: 'Mid-game: hovering a player shows rank, last warband, hero power and trinkets.', zh: '遊戲中期：滑過玩家可查看排名、上一場戰隊、英雄技能與飾品。', zhHans: '游戏中期：鼠标悬停在玩家上可查看排名、上一场战队、英雄技能与饰品。' } },
  { file: 'bg-freeze.webp', caption: { en: 'A frozen shop.', zh: '被凍結的商店。', zhHans: '被冻结的商店。' } },
  { file: 'bg-effects-warband.webp', caption: { en: 'Close-up: cards are spaced by the width of their effects, so shields and bubbles do not cover a neighbour.', zh: '特寫：卡牌依特效寬度排開，護盾與泡泡不會蓋住旁邊的卡。', zhHans: '特写：卡牌按特效宽度排开，护盾与泡泡不会盖住旁边的卡。' } },
] as const satisfies readonly { file: string; caption: L }[];

export const PROJECT_UI = {
  note: { en: 'Three side projects', zh: '三個個人專案', zhHans: '三个个人项目' },
  intro: {
    en: 'Each project has the idea behind it, a preview, the performance work and a short outline of how it is put together.',
    zh: '每個專案都包含背後的想法、預覽、效能優化，以及一段簡短的組成說明。',
    zhHans: '每个项目都包含背后的想法、预览、性能优化，以及一段简短的组成说明。',
  },
  agentNote: {
    en: 'These projects were developed together with AI coding agents.',
    zh: '這些專案是與 AI agent 配合開發的。',
    zhHans: '这些项目是与 AI agent 配合开发的。',
  },
  idea: { en: 'The idea', zh: '想法', zhHans: '想法' },
  preview: { en: 'Preview', zh: '預覽', zhHans: '预览' },
  playable: { en: 'Play it here', zh: '在這裡玩玩看', zhHans: '在这里试玩' },
  screenshots: { en: 'Screenshots', zh: '截圖', zhHans: '截图' },
  performance: { en: 'Performance', zh: '效能優化', zhHans: '性能优化' },
  outline: { en: 'How it is put together', zh: '基本架構', zhHans: '基本架构' },
  planned: { en: 'Planned', zh: '規劃中', zhHans: '规划中' },
  source: { en: 'Source', zh: '原始碼', zhHans: '源代码' },
  live: { en: 'Live site', zh: '線上站', zhHans: '线上网站' },
  stack: { en: 'Built with', zh: '使用技術', zhHans: '使用技术' },
  frame: {
    interact: { en: 'Click to interact', zh: '點擊以開始互動', zhHans: '点击以开始交互' },
    interactHint: { en: 'Move the pointer out to scroll the page again', zh: '將游標移出即可恢復頁面捲動', zhHans: '将光标移出即可恢复页面滚动' },
    desktop: { en: 'Desktop', zh: '桌面', zhHans: '桌面' },
    mobile: { en: 'Mobile', zh: '手機', zhHans: '手机' },
    reload: { en: 'Reload', zh: '重新載入', zhHans: '重新加载' },
    open: { en: 'Open in a new tab', zh: '在新分頁開啟', zhHans: '在新标签页打开' },
    loading: { en: 'Connecting to the live deployment…', zh: '正在連線到線上部署…', zhHans: '正在连接到线上部署…' },
    liveNote: { en: 'This is the production site, embedded live.', zh: '這是即時內嵌的正式線上站。', zhHans: '这是实时嵌入的正式线上网站。' },
    demoNote: {
      en: 'A live demo server: one player against seven bots, with placeholder card faces. Built for a desktop pointer.',
      zh: '這是即時連線的試玩伺服器：一名玩家對戰七個 bot，卡面為佔位圖。操作以桌面滑鼠為主。',
      zhHans: '这是实时连接的试玩服务器：一名玩家对战七个 bot，卡面为占位图。操作以桌面鼠标为主。',
    },
  },
  gallery: {
    title: { en: 'Screenshots', zh: '截圖', zhHans: '截图' },
    of: { en: 'of', zh: '/', zhHans: '/' },
    prev: { en: 'Previous screenshot', zh: '上一張截圖', zhHans: '上一张截图' },
    next: { en: 'Next screenshot', zh: '下一張截圖', zhHans: '下一张截图' },
    pause: { en: 'Pause slideshow', zh: '暫停輪播', zhHans: '暂停轮播' },
    play: { en: 'Play slideshow', zh: '播放輪播', zhHans: '播放轮播' },
    slide: { en: 'Screenshot', zh: '截圖', zhHans: '截图' },
    chooseSlide: { en: 'Choose a screenshot', zh: '選擇截圖', zhHans: '选择截图' },
  },
  polaris: {
    playTitle: { en: 'Play it here', zh: '在這裡玩玩看', zhHans: '在这里试玩' },
    playBlurb: {
      en: 'A small web version of the game loop, written for this page. The opponent is simulated.',
      zh: '為本頁另外寫的 Web 版小遊戲，重現遊戲的基本循環。對手為模擬。',
      zhHans: '为本页另外写的 Web 版小游戏，重现游戏的基本循环。对手为模拟。',
    },
    rulesTitle: { en: 'How a round works', zh: '一回合怎麼進行', zhHans: '一回合怎么进行' },
    rules: [
      { en: 'Both players see the same either/or question.', zh: '雙方看到同一道二選一的題目。', zhHans: '双方看到同一道二选一的题目。' },
      { en: 'Each has five seconds to pick a side.', zh: '各自有五秒可以選邊。', zhHans: '各自有五秒可以选边。' },
      { en: 'Same pick: the streak goes up by one. Different pick: the run ends.', zh: '選得一樣：連勝加一。選得不同：這一輪結束。', zhHans: '选得一样：连胜加一。选得不同：这一轮结束。' },
      { en: 'No pick in time: one side is chosen at random.', zh: '時間內沒選：隨機選一邊。', zhHans: '时间内没选：随机选一边。' },
    ],
  },
} as const;
