import type { Language } from './ui/UIContext';
import type { EffectCategory, EffectCost, EffectInteraction } from './types';

type LocaleText = {
  siteTitle: string;
  /** For search results and share cards; `{count}` is replaced with the number of effects. */
  siteDescription: string;
  navGithubLabel: string;
  /** Written in the other language, for those who cannot read this one. */
  switchLanguage: string;
  similarEffects: string;
  showSimilar: string;
  navThemeToggle: string;
  themeLight: string;
  themeDark: string;
  /** `{count}` is replaced with the number of effects. */
  heroTagline: string;
  heroOpen: string;
  heroBrowse: string;
  heroPlaylist: string;
  heroAgent: string;
  heroAgentCopied: string;
  randomEffect: string;
  skipToContent: string;
  skipToEffects: string;
  motionPause: string;
  motionPlay: string;
  resultCount: string;
  filterAll: string;
  filterLightBackground: string;
  filterLightBackgroundHint: string;
  filterLightOnly: string;
  filterLightOnlyHint: string;
  sortLabel: string;
  brandColor: string;
  brandColorHint: string;
  brandColorClear: string;
  sortFeatured: string;
  sortNewest: string;
  sortLightest: string;
  noResults: string;
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  favorite: string;
  favoriteRemove: string;
  filterFavorites: string;
  noFavorites: string;
  resetFilters: string;
  openEffect: string;
  notFoundTitle: string;
  loadFailed: string;
  reload: string;
  notFoundButton: string;
  tabConfig: string;
  tabCode: string;
  backToGallery: string;
  prevEffect: string;
  nextEffect: string;
  effectPager: string;
  pagePreview: string;
  pagePreviewHint: string;
  dimLabel: string;
  resetConfig: string;
  randomizeConfig: string;
  shareLink: string;
  linkCopied: string;
  showControls: string;
  hideControls: string;
  expandControls: string;
  collapseControls: string;
  groupPresets: string;
  groupStyles: string;
  styleSave: string;
  styleSaved: string;
  styleHint: string;
  /** `{n}` is replaced with a number. */
  styleDefaultName: string;
  styleName: string;
  styleDelete: string;
  styleFailed: string;
  presetOriginal: string;
  groupContent: string;
  groupColors: string;
  groupSettings: string;
  groupToggles: string;
  codeAgent: string;
  codeHintAgent: string;
  codeHintAgentChoose: string;
  agentPromptTask: string;
  agentPromptChoose: string;
  agentPromptGuide: string;
  agentPromptLook: string;
  agentPromptDefault: string;
  agentPromptPlace: string;
  codeFullHtml: string;
  codeJsOnly: string;
  codeNpm: string;
  codeReact: string;
  codeHintNpm: string;
  codeHintReact: string;
  tabExport: string;
  exportFormat: string;
  exportImage: string;
  exportVideo: string;
  exportNoVideo: string;
  exportSize: string;
  exportSizeView: string;
  exportSizeLandscape: string;
  exportSizeUhd: string;
  exportSizeSquare: string;
  exportSizePortrait: string;
  exportLength: string;
  exportSeconds: string;
  exportSimulatePointer: string;
  exportSimulateClicks: string;
  exportHintView: string;
  exportHintViewVideo: string;
  exportHintFixed: string;
  exportDownloadImage: string;
  exportRecordVideo: string;
  exportPreparing: string;
  exportRecording: string;
  exportCancel: string;
  exportFailed: string;
  mockNav: string[];
  mockTitle: string;
  mockSubtitle: string;
  mockPrimary: string;
  mockSecondary: string;
  codeHint: string;
  detailCopy: string;
  detailCopied: string;
};

export const localeText: Record<Language, LocaleText> = {
  zh: {
    siteTitle: 'CanvasHub - 好看的 Canvas 动态网页背景',
    siteDescription: '{count} 个可互动的 Canvas 网页背景。在线实时调参，复制一段独立的 HTML/JS 代码就能用。',
    navGithubLabel: '打开 GitHub 仓库',
    switchLanguage: 'Switch to English',
    similarEffects: '相似效果',
    showSimilar: '相似',
    navThemeToggle: '切换明暗模式',
    themeLight: '浅色',
    themeDark: '夜间',
    heroTagline: '{count} 个会动的网页背景。实时调参，复制一段代码就能放进你的页面。',
    heroOpen: '打开这个效果',
    heroBrowse: '浏览全部',
    heroPlaylist: '精选效果',
    heroAgent: '让 AI 帮你加',
    heroAgentCopied: '已复制，发给你的 AI 助手',
    randomEffect: '随机来一个',
    skipToContent: '跳到主要内容',
    skipToEffects: '跳到效果列表',
    motionPause: '暂停动画',
    motionPlay: '播放动画',
    resultCount: '找到 {n} 个效果',
    filterAll: '全部',
    filterLightBackground: '浅色背景',
    filterLightBackgroundHint: '只显示有浅色样子的效果，适合白底网站',
    filterLightOnly: '仅轻量',
    filterLightOnlyHint: '只显示每帧开销低的效果，适合手机和低配设备',
    sortLabel: '排序方式',
    brandColor: '你的颜色',
    brandColorHint: '用你网站的颜色看所有效果',
    brandColorClear: '恢复原来的颜色',
    sortFeatured: '推荐排序',
    sortNewest: '最新',
    sortLightest: '最轻量',
    noResults: '没有符合条件的效果',
    searchPlaceholder: '搜索效果',
    searchLabel: '按名称或描述搜索效果',
    clearSearch: '清空搜索',
    favorite: '收藏',
    favoriteRemove: '取消收藏',
    filterFavorites: '收藏',
    noFavorites: '还没有收藏。点效果卡片右上角的心形，就会出现在这里。',
    resetFilters: '清除筛选',
    openEffect: '打开',
    notFoundTitle: '未找到该背景',
    loadFailed: '这里没有加载出来。可能是网络断开了，或者网站刚刚更新过。',
    reload: '重新加载',
    notFoundButton: '返回作品库',
    tabConfig: '参数',
    tabCode: '代码',
    backToGallery: '返回作品库',
    prevEffect: '上一个',
    nextEffect: '下一个',
    effectPager: '切换效果',
    pagePreview: '放到页面上',
    pagePreviewHint: '在效果上叠一个示例落地页，看看文字压在上面是否清楚',
    dimLabel: '压暗',
    resetConfig: '重置',
    randomizeConfig: '随机',
    shareLink: '分享',
    linkCopied: '链接已复制',
    showControls: '调参',
    hideControls: '收起面板',
    expandControls: '展开面板',
    collapseControls: '缩小面板',
    groupPresets: '预设',
    groupStyles: '我的样式',
    styleSave: '保存当前样式',
    styleSaved: '已保存',
    styleHint: '调出喜欢的样子后可以保存在这里，只存在这个浏览器里。',
    styleDefaultName: '样式 {n}',
    styleName: '样式名称',
    styleDelete: '删除样式',
    styleFailed: '没有保存成功：这个浏览器不允许网站存储数据，或空间已满。可以用“分享”复制链接来保留。',
    presetOriginal: '原版',
    groupContent: '内容',
    groupColors: '颜色',
    groupSettings: '参数',
    groupToggles: '开关',
    codeAgent: '给 AI',
    codeHintAgent: '复制后发给你的 AI 编程助手（如 Claude Code、Cursor），它会按你现在调好的样子把效果加进项目。',
    codeHintAgentChoose: '想让它自己挑效果？把这个说明发给它',
    agentPromptChoose: '读 {url} ，给这个网站加一个合适的背景。',
    agentPromptTask: '把 CanvasHub 的背景效果“{name}”加到这个项目里。',
    agentPromptGuide: '先读这份说明，并按它的步骤做：{url}',
    agentPromptLook: '用我调好的样子，把下面的内容作为 mount 的第二个参数：',
    agentPromptDefault: '用默认的样子，mount 不需要第二个参数。',
    agentPromptPlace: '除非我另外说明，就放在整页内容的后面。做完后确认动画在动、上面的文字清晰可读、控制台没有报错。',
    codeFullHtml: '完整 HTML',
    codeJsOnly: '仅 JS',
    codeNpm: 'npm',
    codeReact: 'React',
    codeHintNpm: '先运行 npm install canvashub。页面里放一个 id 为 bg 的 <canvas>，效果会铺满窗口；画布放在其他元素里时会铺满那个元素。',
    codeHintReact: '先运行 npm install canvashub。组件会铺满它的父元素；示例里用 fixed 定位做成整页背景。',
    tabExport: '导出',
    exportFormat: '格式',
    exportImage: '图片',
    exportVideo: '视频',
    exportNoVideo: '这个浏览器不支持录制视频，可以换用 Chrome、Edge 或 Safari。',
    exportSize: '尺寸',
    exportSizeView: '当前画面',
    exportSizeLandscape: '横屏 1080p',
    exportSizeUhd: '横屏 4K',
    exportSizeSquare: '方形',
    exportSizePortrait: '竖屏',
    exportLength: '时长',
    exportSeconds: '{n} 秒',
    exportSimulatePointer: '模拟鼠标移动',
    exportSimulateClicks: '模拟点击',
    exportHintView: '保存你现在看到的这一帧，包括鼠标留下的效果。',
    exportHintViewVideo: '录下这里正在播放的画面。录制时把鼠标移到画面上，互动也会被录进去。',
    exportHintFixed: '按这个尺寸另外渲染一遍，和页面上的画面互不影响。',
    exportDownloadImage: '下载 PNG',
    exportRecordVideo: '录制视频',
    exportPreparing: '正在准备…',
    exportRecording: '正在录制 {elapsed} / {total} 秒',
    exportCancel: '取消',
    exportFailed: '导出没有成功，请再试一次；如果还不行，换个尺寸试试。',
    mockNav: ['产品', '价格', '博客'],
    mockTitle: '把想法变成让人记住的产品',
    mockSubtitle: '这是一段示例文案，用来检查背景特效上的文字是否清晰易读。',
    mockPrimary: '免费开始',
    mockSecondary: '了解更多',
    codeHint: '完整 HTML 可以直接保存成文件打开；仅 JS 需要页面里有一个 id 为 canvas 的 <canvas> 元素。',
    detailCopy: '复制',
    detailCopied: '已复制',
  },
  en: {
    siteTitle: 'CanvasHub - Beautiful Canvas Backgrounds',
    siteDescription: '{count} interactive canvas backgrounds for websites. Tune each one live and copy a standalone HTML/JS snippet.',
    navGithubLabel: 'Open GitHub repository',
    switchLanguage: '切换到中文',
    similarEffects: 'Similar effects',
    showSimilar: 'Similar',
    navThemeToggle: 'Toggle theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    heroTagline: '{count} moving backgrounds for your website. Tune one live, then copy a snippet into your page.',
    heroOpen: 'Open this one',
    heroBrowse: 'Browse all',
    heroPlaylist: 'Featured effects',
    heroAgent: 'Let your AI add one',
    heroAgentCopied: 'Copied. Paste it to your AI',
    randomEffect: 'Surprise me',
    skipToContent: 'Skip to content',
    skipToEffects: 'Skip to effects',
    motionPause: 'Pause animations',
    motionPlay: 'Play animations',
    resultCount: '{n} effects found',
    filterAll: 'All',
    filterLightBackground: 'Light background',
    filterLightBackgroundHint: 'Only effects with a light look, for sites with a white page',
    filterLightOnly: 'Lightweight',
    filterLightOnlyHint: 'Only effects with a low per-frame cost, good for phones and low-end devices',
    sortLabel: 'Sort by',
    brandColor: 'Your color',
    brandColorHint: 'See every effect in the color of your site',
    brandColorClear: 'Back to the original colors',
    sortFeatured: 'Featured',
    sortNewest: 'Newest',
    sortLightest: 'Lightest',
    noResults: 'No effects match these filters',
    searchPlaceholder: 'Search effects',
    searchLabel: 'Search effects by name or description',
    clearSearch: 'Clear search',
    favorite: 'Favorite',
    favoriteRemove: 'Remove from favorites',
    filterFavorites: 'Favorites',
    noFavorites: 'No favorites yet. Select the heart at the top right of an effect to keep it here.',
    resetFilters: 'Clear filters',
    openEffect: 'Open',
    notFoundTitle: 'Background not found',
    loadFailed: 'This part didn’t load. The connection may have dropped, or the site was just updated.',
    reload: 'Reload',
    notFoundButton: 'Return to Gallery',
    tabConfig: 'Config',
    tabCode: 'Code',
    backToGallery: 'Back to gallery',
    prevEffect: 'Previous',
    nextEffect: 'Next',
    effectPager: 'Browse effects',
    pagePreview: 'On a page',
    pagePreviewHint: 'Overlay a sample landing page to check that text stays readable on top',
    dimLabel: 'Dim',
    resetConfig: 'Reset',
    randomizeConfig: 'Shuffle',
    shareLink: 'Share',
    linkCopied: 'Link copied',
    showControls: 'Controls',
    hideControls: 'Hide panel',
    expandControls: 'Expand panel',
    collapseControls: 'Shrink panel',
    groupPresets: 'Presets',
    groupStyles: 'My styles',
    styleSave: 'Save this style',
    styleSaved: 'Saved',
    styleHint: 'Tune the effect to your liking and save it here. Styles stay in this browser.',
    styleDefaultName: 'Style {n}',
    styleName: 'Style name',
    styleDelete: 'Delete style',
    styleFailed: 'Not saved: this browser blocks site storage, or it is full. Use Share to keep a link instead.',
    presetOriginal: 'Original',
    groupContent: 'Content',
    groupColors: 'Colors',
    groupSettings: 'Settings',
    groupToggles: 'Switches',
    codeAgent: 'AI prompt',
    codeHintAgent: 'Paste this into your coding agent (Claude Code, Cursor and others). It adds the effect to your project as you tuned it here.',
    codeHintAgentChoose: 'Want it to choose an effect? Give it this guide',
    agentPromptChoose: 'Read {url} and add a background that suits this site.',
    agentPromptTask: 'Add the CanvasHub background effect "{name}" to this project.',
    agentPromptGuide: 'First read this guide and follow its steps: {url}',
    agentPromptLook: 'Use the look I tuned. Pass this as the second argument of mount:',
    agentPromptDefault: 'Use the default look; mount needs no second argument.',
    agentPromptPlace: 'Unless I say otherwise, place it behind the whole page. When done, check that it moves, that the text on top is easy to read and that the console has no errors.',
    codeFullHtml: 'Full HTML',
    codeJsOnly: 'JS only',
    codeNpm: 'npm',
    codeReact: 'React',
    codeHintNpm: 'Run npm install canvashub first. Put a <canvas id="bg"> on the page: in <body> it fills the window, inside another element it fills that element.',
    codeHintReact: 'Run npm install canvashub first. The component fills its parent; the example uses fixed positioning for a full-page background.',
    tabExport: 'Export',
    exportFormat: 'Format',
    exportImage: 'Image',
    exportVideo: 'Video',
    exportNoVideo: 'This browser can’t record video. Try Chrome, Edge or Safari.',
    exportSize: 'Size',
    exportSizeView: 'Current view',
    exportSizeLandscape: 'Landscape 1080p',
    exportSizeUhd: 'Landscape 4K',
    exportSizeSquare: 'Square',
    exportSizePortrait: 'Portrait',
    exportLength: 'Length',
    exportSeconds: '{n}s',
    exportSimulatePointer: 'Simulate pointer movement',
    exportSimulateClicks: 'Simulate clicks',
    exportHintView: 'Saves the frame you see right now, pointer effects included.',
    exportHintViewVideo: 'Records the effect as it plays here. Move your pointer over it while recording to capture the interaction.',
    exportHintFixed: 'Rendered separately at this size, so the page view is unaffected.',
    exportDownloadImage: 'Download PNG',
    exportRecordVideo: 'Record video',
    exportPreparing: 'Preparing…',
    exportRecording: 'Recording {elapsed} / {total}s',
    exportCancel: 'Cancel',
    exportFailed: 'The export didn’t finish. Try again, or pick another size.',
    mockNav: ['Product', 'Pricing', 'Blog'],
    mockTitle: 'Turn ideas into products people remember',
    mockSubtitle: 'Sample copy to check how readable text is on top of the background effect.',
    mockPrimary: 'Get started',
    mockSecondary: 'Learn more',
    codeHint: 'Full HTML runs as-is when saved to a file. JS only expects a <canvas id="canvas"> on your page.',
    detailCopy: 'Copy',
    detailCopied: 'Copied!',
  },
};

export const categoryLabels: Record<Language, Record<EffectCategory, string>> = {
  zh: { gradient: '渐变', particles: '粒子', fireworks: '烟花', nature: '自然', lines: '线条', geometry: '几何', pixel: '像素', text: '文字', space: '太空' },
  en: { gradient: 'Gradient', particles: 'Particles', fireworks: 'Fireworks', nature: 'Nature', lines: 'Lines', geometry: 'Geometry', pixel: 'Pixel', text: 'Text', space: 'Space' },
};

export const interactionLabels: Record<Language, Record<EffectInteraction, string>> = {
  zh: { none: '自动播放', hover: '跟随鼠标', click: '点击触发' },
  en: { none: 'Ambient', hover: 'Pointer', click: 'Click' },
};

export const costLabels: Record<Language, Record<EffectCost, string>> = {
  zh: { low: '轻量', medium: '中等', high: '较重' },
  en: { low: 'Light', medium: 'Medium', high: 'Heavy' },
};

const zhBackgroundText: Record<string, { name: string; description: string }> = {
  'aurora-veil': {
    name: '极光幕帘',
    description: '由细密光束组成的北极光幕帘在星空下缓缓摇曳，柔和地向上消散。',
  },
  'flow-field': {
    name: '流场丝线',
    description: '数百个粒子沿着看不见的噪声流场游走，织出丝绸般的轨迹；鼠标会搅出一个漩涡。',
  },
  'ripple-pond': {
    name: '雨落池塘',
    description: '雨滴和点击在幽暗的水面上激起一圈圈涟漪，彼此交叠后渐渐散去。',
  },
  'ink-wash': {
    name: '水墨晕染',
    description: '墨滴落在湿润的宣纸上，沿着纤维洇开，再慢慢干去；鼠标像毛笔一样留下墨迹，点击会落下一大滴墨。',
  },
  'soft-bokeh': {
    name: '柔光光斑',
    description: '失焦的灯光化成一个个浅色圆斑，交叠着慢慢飘过，时亮时暗。适合放在文字后面。',
  },
  'morning-mist': {
    name: '晨雾',
    description: '几层薄雾在低低的太阳前交错流过，时聚时散。适合放在文字后面。',
  },
  'floating-dust': {
    name: '浮尘',
    description: '灰尘在一束阳光里缓缓飘动，翻转时闪一下；靠近镜头的虚化成柔和的光点。适合放在文字后面。',
  },
  'dandelion-drift': {
    name: '蒲公英',
    description: '蒲公英的种子撑着细细的绒毛随风飘过；移动鼠标会带起一阵风。',
  },
  fireflies: {
    name: '萤火虫',
    description: '萤火虫在夜色下的草地上飞舞，一阵一阵地明灭，草叶随风轻摆；它们会聚到鼠标周围。',
  },
  kaleidoscope: {
    name: '万花筒',
    description: '彩色玻璃片在镜子之间翻动，拼成缓缓旋转的星形图案；移动鼠标可以转动镜筒。',
  },
  'spiral-galaxy': {
    name: '旋涡星系',
    description: '数千颗恒星沿旋臂绕着发光的核心旋转；移动鼠标可以倾斜星系盘面。',
  },
  'mesh-glow': {
    name: '流光渐变',
    description: '大块柔和色斑缓慢漂移、相互融合，像流动的网格渐变，并轻轻跟随鼠标。很适合放在文字后面。',
  },
  'glitch-text': {
    name: '故障文字',
    description: '自定义文字像信号不良一样撕裂错位、色彩分离，扫描线缓缓爬动，鼠标经过的地方干扰更强。',
  },
  'pixel-fire': {
    name: '像素火焰',
    description: '复古游戏风格的粗颗粒火焰从底部燃起，火星四溅，鼠标碰到哪里，哪里就会烧起来。',
  },
  'low-poly': {
    name: '低多边形',
    description: '三角面拼成的表面像折纸一样缓缓起伏，一束柔光跟着鼠标移动。很适合放在文字后面。',
  },
  'voronoi-mosaic': {
    name: '晶格镶嵌',
    description: '缓缓漂移的种子点把画面切成一块块 Voronoi 晶格，像嵌在灰缝里的瓷砖；鼠标会带着一块发光的晶格移动。',
  },
  'iso-blocks': {
    name: '等距方块',
    description: '等距视角下的一片方柱随漂移的噪声地形起伏，鼠标周围的方块会被抬起。',
  },
  'liquid-gradient': {
    name: '流体渐变',
    description: '几种颜色像缓慢流动的颜料一样相互卷入、交融，鼠标划过会搅出一个柔和的漩涡。',
  },
  'silk-waves': {
    name: '丝绸波浪',
    description: '几层半透明的渐变色带像丝绸一样在屏幕上起伏，每层边缘带着一道细细的光泽。',
  },
  nebula: {
    name: '星云',
    description: '带着发光团块的宇宙尘埃云在闪烁的星空中缓缓飘动，移动鼠标时各层按远近产生视差。',
  },
  'meteor-shower': {
    name: '流星雨',
    description: '流星划过宁静的夜空后燃尽，点击或轻触会从那个位置射出一阵流星。',
  },
  'topo-lines': {
    name: '等高线地形',
    description: '缓慢变化的噪声地形被实时描成等高线，鼠标会隆起一座小山，线条随之绕行。',
  },
  'retro-horizon': {
    name: '复古地平线',
    description: '发光的透视网格向你滚动而来，远处是一轮条纹落日；鼠标会左右平移视角。',
  },
  'glyph-rain': {
    name: '字符雨',
    description: '一列列字符带着亮色头部落下并留下渐隐尾迹；可选字符集，鼠标附近的字符会被点亮。',
  },
  particles: {
    name: '粒子网络',
    description: '可交互的连接粒子网络，适合科技感与数据感场景。',
  },
  waves: {
    name: '海浪曲面',
    description: '多层正弦波叠加形成柔和流动感，适合品牌展示页。',
  },
  gradient: {
    name: '流体渐变',
    description: '有机流动的径向渐变色块，适合视觉主屏和活动页。',
  },
  confetti: {
    name: '彩屑漂流',
    description: '彩色粒子缓慢飘落并受鼠标水平影响，氛围感更轻松活泼。',
  },
  'text-flow': {
    name: '文字流场',
    description: '粒子从文字中喷涌并在流场和重力影响下运动，适合品牌主视觉。',
  },
  magnetic: {
    name: '磁性流场',
    description: '发光粒子会被鼠标吸引并带出拖尾，适合科技感主视觉。',
  },
  'antigravity-ring': {
    name: '反重力环流',
    description: '空心环状短划粒子场，跟随鼠标并带有局部色带变化。',
  },
  'cursor-trail': {
    name: '鼠标尾迹',
    description: '高密度微粒随鼠标扰动并留下柔滑尾迹，适合深色背景。',
  },
  'stardust-burst': {
    name: '星尘爆发',
    description: '点击触发星尘爆发，支持拖尾、重力和颜色漂移，适合活动页和主视觉。',
  },
  'fireworks-burst': {
    name: '烟花爆发',
    description: '点击或触摸触发彩色粒子爆发，并带有冲击波圆环扩散效果。',
  },
  'edge-link': {
    name: '边缘连线',
    description: '粒子从四周缓慢进入并呼吸闪烁，接近鼠标时形成动态连线网络。',
  },
  'starfield-warp': {
    name: '星际穿梭',
    description: '复古 3D 星空穿梭效果，支持 Warp 拖尾与透视速度调节。',
  },
  'orbit-trails': {
    name: '轨道尾迹',
    description: '围绕鼠标轨道旋转的粒子尾迹，按住可增强扩散半径。',
  },
  'dot-countdown': {
    name: '粒子倒计时',
    description: '彩色粒子先在空间游走，再聚合成倒计时数字与 GO 文案。',
  },
  'classic-fireworks': {
    name: '经典烟花',
    description: '火箭升空后在空中爆炸，粒子叠加出明亮的经典烟花拖尾。',
  },
  'branch-lines': {
    name: '分形线生长',
    description: '线条从中心开始分叉扩张，叠加出彩色霓虹分形轨迹。',
  },
  'magic-dust': {
    name: '魔法尘粒',
    description: '鼠标移动会散发发光尘粒，背景中还有持续漂浮的柔和粒子。',
  },
  'flow-triangles': {
    name: '流场三角粒子',
    description: '三角粒子由鼠标发射并沿噪声流场运动，形成灵动的彩色轨迹。',
  },
  'rain-shower': {
    name: '暴雨飞溅',
    description: '高性能雨线与水花飞溅效果，支持风向、强度和鼠标交互调节。',
  },
  'ambient-fireworks': {
    name: '环境烟花',
    description: '自动爆发式彩色粒子烟花，带拖尾残影和可配置混合亮度。',
  },
  'snow-drift': {
    name: '雪花漂移',
    description: '轻柔雪花随风下落并带有横向摆动，可开启鼠标风力交互。',
  },
  'pixel-field': {
    name: '像素力场网格',
    description: '高密度像素网格受鼠标力场扰动后回弹，形成丝滑的流体拉扯感。',
  },
  'pixel-grid-trail': {
    name: '像素格子尾迹',
    description: '深色格子被鼠标发射的彩色像素点亮并渐隐，形成电子霓虹拖尾效果。',
  },
  'wave-dots': {
    name: '波动点阵',
    description: '点阵会随鼠标邻域放大并叠加正弦扰动，形成流动的波纹视觉。',
  },
  'bubble-drift': {
    name: '气泡漂流',
    description: '发光气泡从底部缓慢上浮，接近鼠标时会柔和避让，氛围轻盈宁静。',
  },
  'bubble-bounce': {
    name: '反弹气泡',
    description: '蓝色描边气泡在屏幕内弹跳，可调节尺寸、速度与拖尾强度，风格简洁干净。',
  },
};

const zhConfigLabelMap: Record<string, string> = {
  'Paper Color': '纸张颜色',
  'Ink Color': '墨色',
  'Accent Amount': '强调色比例',
  'Drops per Second': '每秒墨滴数',
  'Drop Size': '墨滴大小',
  'Ink Strength': '墨色浓度',
  'Bleed': '洇开程度',
  'Edge Darkness': '边缘深度',
  'Paper Grain': '纸张纹理',
  'Pointer Ink': '鼠标墨量',
  'Grass Color': '草地颜色',
  'Firefly Color': '萤火虫颜色',
  'Firefly Count': '萤火虫数量',
  'Firefly Size': '萤火虫大小',
  'Blink Speed': '闪烁速度',
  'Blink Together': '同步闪烁',
  'Grass Height': '草的高度',
  'Mirrors': '镜面数量',
  'Shape Count': '图形数量',
  'Shape Size': '图形大小',
  'Rotation': '旋转速度',
  'Shape Opacity': '图形透明度',
  'Pointer Turn': '鼠标转动幅度',
  'Text Color': '文字颜色',
  'Text Size': '文字大小',
  'Glitches per Second': '每秒故障次数',
  'Color Split': '色彩分离',
  'Scanlines': '扫描线',
  'Pixel Size': '像素大小',
  'Flame Height': '火焰高度',
  'Sparks': '火星数量',
  'Pointer Heat': '鼠标热度',
  'Facet Size': '三角面大小',
  'Irregularity': '不规则程度',
  'Relief': '起伏程度',
  'Light Radius': '光照范围',
  'Light Strength': '光照强度',
  'Top Color': '顶部颜色',
  'Ribbons': '光带数量',
  'Curtain Height': '光幕高度',
  'Waviness': '波动幅度',
  'Turbulence': '湍流强度',
  'Pointer Swirl': '鼠标漩涡',
  'Surface Color': '水面颜色',
  'Deep Color': '深水颜色',
  'Ring Color': '涟漪颜色',
  'Highlight Color': '高光颜色',
  'Raindrops per Second': '每秒雨滴数',
  'Ripple Speed': '涟漪速度',
  'Ripple Size': '涟漪大小',
  'Rings per Ripple': '每次涟漪圈数',
  'Perspective': '透视压扁',
  'Pointer Wake': '鼠标尾波',
  'Arm Color': '旋臂颜色',
  'Arms': '旋臂数量',
  'Twist': '旋臂缠绕',
  'Arm Spread': '旋臂发散',
  'Galaxy Size': '星系大小',
  'Tilt': '倾斜角度',
  'Pointer Tilt': '鼠标倾斜幅度',
  'Accent Color': '强调色',
  'Accent Every': '强调线间隔',
  'Cell Count': '晶格数量',
  'Gap': '缝隙宽度',
  'Shimmer': '闪烁',
  'Pointer Cell': '鼠标晶格',
  'Low Color': '低处颜色',
  'High Color': '高处颜色',
  'Tile Size': '方块大小',
  'Max Height': '最大高度',
  'Height Steps': '高度分级',
  'Side Shade': '侧面阴影',
  'Pointer Lift': '鼠标抬升',
  'Edge Opacity': '描边透明度',
  Warp: '扭曲',
  Layers: '层数',
  'Layer Opacity': '每层透明度',
  Sheen: '光泽',
  'Dust Color': '尘埃颜色',
  Twinkle: '闪烁',
  'Horizon Glow': '地平线辉光',
  'Meteor Color': '流星颜色',
  'Meteors per Second': '每秒流星数',
  'Tail Length': '尾迹长度',
  Angle: '角度',
  'Blob Count': '色斑数量',
  'Blob Size': '色斑大小',
  'Character Set': '字符集',
  'Contour Levels': '等高线数量',
  'Font Size': '字号',
  'Glow': '辉光',
  'Glyph Color': '字符颜色',
  'Grain': '颗粒感',
  'Grid Color': '网格颜色',
  'Grid Scale': '网格间距',
  'Head Color': '头部颜色',
  'Horizon Height': '地平线高度',
  'Intensity': '强度',
  'Line Opacity': '线条透明度',
  'Parallax': '视差',
  'Pointer Hill': '鼠标山丘高度',
  'Pointer Pull': '鼠标吸引',
  'Show Sun': '显示太阳',
  'Sky Color': '天空颜色',
  'Sun Bottom Color': '太阳底部颜色',
  'Sun Size': '太阳大小',
  'Sun Top Color': '太阳顶部颜色',
  'Background Color': '背景颜色',
  'Particle Color': '粒子颜色',
  'Particle Count': '粒子数量',
  'Connection Distance': '连线距离',
  'Line Color': '连线颜色',
  'Node Color': '节点颜色',
  'Grid Step': '网格步长',
  'Neighbor Count': '邻居数量',
  'Move Range': '漂移范围',
  'Move Speed': '漂移速度',
  'Confetti Count': '彩屑数量',
  'Size Min': '最小尺寸',
  'Size Max': '最大尺寸',
  'Fall Speed': '下落速度',
  'Horizontal Drift': '水平漂移',
  'Mouse Influence': '鼠标影响',
  'Fade Speed': '淡入淡出速度',
  'Color A': '颜色 A',
  'Color B': '颜色 B',
  'Color C': '颜色 C',
  'Color D': '颜色 D',
  'Color E': '颜色 E',
  Text: '文字',
  Flow: '流场力度',
  'Top Speed': '最大速度',
  Lifespan: '生命周期',
  'Flow Offset': '流场偏移',
  'Gravity Direction': '重力方向',
  'Gravity Force': '重力强度',
  'Particle Scale': '粒子缩放',
  Speed: '速度',
  'Wave Color Start': '波形起始色',
  'Wave Color End': '波形结束色',
  'Wave Count': '波浪层数',
  Amplitude: '振幅',
  Frequency: '频率',
  'Color 1': '颜色 1',
  'Color 2': '颜色 2',
  'Color 3': '颜色 3',
  'Glow Color': '辉光颜色',
  'Particle Size': '粒子大小',
  'Pointer Radius': '鼠标影响半径',
  'Pointer Smoothing': '鼠标平滑度',
  'Node Radius Min': '节点最小半径',
  'Node Radius Max': '节点最大半径',
  'Line Width': '线宽',
  'Idle Line Alpha': '空闲线透明度',
  'Idle Node Alpha': '空闲点透明度',
  'Idle Drift': '空闲漂移',
  'Pointer Force': '鼠标牵引力',
  Friction: '阻尼',
  Drift: '随机漂移',
  'Ring Radius': '环半径',
  'Ring Width': '环宽 1',
  'Ring Width 2': '环宽 2',
  'Ring Displacement': '环位移强度',
  'Noise Amount': '噪声强度',
  Density: '密度',
  'Particle Limit': '粒子上限',
  'Particles Scale': '粒子缩放',
  'Max Velocity': '最大速度',
  'Mouse Radius': '鼠标影响范围',
  'Mouse Strength': '鼠标强度',
  'Trail Alpha': '尾迹透明度',
  'Point Size': '粒子尺寸',
  Jitter: '随机扰动',
  Scale: '缩放',
  'Max Particle Size': '粒子最大尺寸',
  'Color Variation': '颜色波动',
  'Background Fade': '背景淡化',
  'Auto Burst': '自动爆发',
  'Auto Burst Interval': '自动爆发间隔',
  'Particle Radius Min': '粒子最小半径',
  'Particle Radius Max': '粒子最大半径',
  'Spread Min': '最小扩散半径',
  'Spread Max': '最大扩散半径',
  'Duration Min': '最短时长',
  'Duration Max': '最长时长',
  'Ring Radius Min': '圆环最小半径',
  'Ring Radius Max': '圆环最大半径',
  'Ring Line Width': '圆环线宽',
  'Fade Alpha': '残影透明度',
  'Auto Burst Jitter': '自动爆发抖动',
  'Stop Auto On Interact': '交互后停止自动',
  'Ball Count': '球体数量',
  'Ball Radius': '球体半径',
  'Speed Min': '最小速度',
  'Speed Max': '最大速度',
  'Distance Limit': '连线阈值距离',
  'Pulse Speed': '呼吸速度',
  'Enable Mouse Node': '启用鼠标节点',
  'Spawn Padding': '出生边距',
  'Bounds Padding': '边界留白',
  'Star Color': '星点颜色',
  'Star Count': '星点数量',
  'Focal Length': '焦距',
  'Base Speed': '基础速度',
  'Warp Enabled': '启用 Warp',
  'Warp Speed': 'Warp 速度',
  'Trail Fade': '拖尾淡化',
  'Max Depth': '最大深度',
  'Star Size': '星点尺寸',
  'Min Opacity': '最小透明度',
  'Max Opacity': '最大透明度',
  'Orbit Radius': '轨道半径',
  'Orbit Scale Max': '最大扩散倍率',
  'Luma Min': '亮度下限',
  'Luma Max': '亮度上限',
  'Hue Min': '色相下限',
  'Hue Max': '色相上限',
  'Press Boost': '按住增强',
  'Dot Count': '点数量',
  'Dot Radius': '点半径',
  'Sample Gap': '采样间隔',
  'Hold Time': '停留时长',
  'Step Duration (ms)': '步进时长(ms)',
  'Move Ease': '移动缓动',
  'Roam Alpha': '游走透明度',
  'Form Alpha': '成形透明度',
  'Start Number': '起始数字',
  'End Number': '终止数字',
  'Loop Countdown': '循环倒计时',
  'Hue Shift Speed': '色相变化速度',
  'Auto Launch Interval': '自动发射间隔',
  'Hold Launch Interval': '按住发射间隔',
  'Rocket Start Speed': '火箭初始速度',
  'Rocket Acceleration': '火箭加速度',
  'Rocket Trail Length': '火箭拖尾长度',
  'Particle Speed Min': '粒子最小速度',
  'Particle Speed Max': '粒子最大速度',
  'Particle Friction': '粒子阻尼',
  'Particle Gravity': '粒子重力',
  'Particle Decay Min': '粒子最小衰减',
  'Particle Decay Max': '粒子最大衰减',
  'Particle Trail Length': '粒子拖尾长度',
  'Min Distance': '最小距离',
  'Max Distance': '最大距离',
  'Initial Width': '初始宽度',
  'Max Lines': '最大线段数',
  'Initial Lines': '初始线段数',
  'Spawn Interval': '生成间隔',
  'Spawn Chance': '生成概率',
  'Branch Chance': '分叉概率',
  'Die Chance': '终止概率',
  'Width Decay': '宽度衰减',
  'Shadow Blur': '阴影模糊',
  'Ambient Count': '环境粒子数',
  'Burst Count': '喷发粒子数',
  'Life Min': '最短生命周期',
  'Life Max': '最长生命周期',
  'Glow Strength': '辉光强度',
  'Cell Size': '网格尺寸',
  'Force Strength': '流场强度',
  'Noise Scale': '噪声缩放',
  'Time Scale': '时间尺度',
  'Spawn Per Frame': '每帧发射数',
  'Emitter Lerp': '发射器跟随',
  'Particle Drag': '粒子阻尼',
  'Alpha Decay': '透明度衰减',
  'Triangle Spread': '三角扩散',
  'Hue Saturation': '色相饱和度',
  'Lightness Min': '亮度下限',
  'Lightness Max': '亮度上限',
  'Rain Color': '雨滴颜色',
  'Spawn Rate': '生成频率',
  Wind: '风力',
  'Splash Count': '飞溅数量',
  'Line Length': '雨线长度',
  'Max Rain': '最大雨滴数',
  'Max Drops': '最大水花数',
  Gravity: '重力',
  'Drop Max Speed': '水花最大速度',
  'Drop Size Min': '水花最小尺寸',
  'Drop Size Max': '水花最大尺寸',
  Interaction: '交互开关',
  'Pointer Wind': '鼠标风力',
  'Pointer Spawn Boost': '鼠标增雨强度',
  'Burst Count Jitter': '爆发粒子抖动',
  'Particle Size Min': '粒子最小尺寸',
  'Particle Size Max': '粒子最大尺寸',
  'Burst Margin': '爆发边距',
  'Color Mode': '颜色模式',
  'Spark Color': '火花颜色',
  'Triangle Color': '三角形颜色',
  random: '随机',
  rainbow: '彩虹',
  fixed: '固定颜色',
  'Click Burst': '点击爆发',
  'Snow Color': '雪花颜色',
  'Drift Min': '最小横向漂移',
  'Drift Max': '最大横向漂移',
  'Sway Amount': '摆动幅度',
  Rows: '行数',
  Cols: '列数',
  Spacing: '点间距',
  Margin: '边距',
  Thickness: '力场范围',
  Drag: '阻尼',
  Ease: '回弹速度',
  'Auto Motion': '自动轨迹',
  'Motion Scale': '自动轨迹幅度',
  Interlace: '隔帧渲染',
  'Base Cell Color': '基础网格色',
  'Dot Color': '点阵颜色',
  'Max Scale': '最大缩放',
  'Radius Gain': '半径增益',
  'Wave Speed': '波动速度',
  'Wave Amplitude': '波动振幅',
  'Wave Frequency': '波动频率',
  'Bubble Count': '气泡数量',
  'Radius Min': '最小半径',
  'Radius Max': '最大半径',
  'Repel Radius': '排斥半径',
  'Repel Strength': '排斥强度',
  'Core Color': '核心颜色',
  'Mid Color': '中间颜色',
  'Edge Color': '边缘颜色',
  'Outline Alpha': '描边透明度',
  'Circle Count': '圆圈数量',
  'Stroke Width': '描边宽度',
  'Bounce Loss': '反弹损耗',
  'Light Count': '光斑数量',
  'Light Size': '光斑大小',
  'Softness': '柔和度',
  'Brightness': '亮度',
  'Mist Color': '雾的颜色',
  'Sun Color': '阳光颜色',
  'Sun Strength': '阳光强度',
  'Sun Position': '太阳位置',
  'Mist Height': '雾的高度',
  'Light Color': '光线颜色',
  'Dust Count': '灰尘数量',
  'Dust Size': '灰尘大小',
  'Sparkle': '闪烁',
  'Depth Blur': '景深虚化',
  'Beam Strength': '光束强度',
  'Beam Angle': '光束角度',
  'Beam Width': '光束宽度',
  'Tuft Color': '绒毛颜色',
  'Seed Color': '种子颜色',
  'Seed Count': '种子数量',
  'Seed Size': '种子大小',
  'Pointer Gust': '鼠标带风',
  'Sway': '摇摆',
};

export function getBackgroundLocalized(
  language: Language,
  id: string,
  fallbackName: string,
  fallbackDescription: string
) {
  if (language === 'zh' && zhBackgroundText[id]) {
    return zhBackgroundText[id];
  }
  return { name: fallbackName, description: fallbackDescription };
}

export function getConfigLabelLocalized(language: Language, label: string) {
  if (language === 'zh') {
    return zhConfigLabelMap[label] ?? label;
  }
  return label;
}

const zhPresetNameMap: Record<string, string> = {
  'Paper Lanterns': '纸灯笼',
  'Morning Window': '清晨窗边',
  'Mint Glass': '薄荷玻璃',
  'City Rain': '雨夜街灯',
  'First Light': '第一缕光',
  'Blue Hour': '蓝调时刻',
  'Sea Fog': '海雾',
  'Pine Forest': '松林',
  'Reading Room': '阅览室',
  'Clean Slate': '净白',
  'Projector': '放映机',
  'Spring Morning': '春日清晨',
  'Golden Field': '金色田野',
  'Botanical Plate': '植物图鉴',
  'Night Breeze': '夜风',
  'Vermilion': '朱砂',
  'Indigo': '靛蓝',
  'Night Ink': '夜墨',
  'Watercolor': '水彩',
  'Summer Dusk': '夏日黄昏',
  'Deep Forest': '密林',
  'Blue Ghost': '蓝色幽光',
  'In Unison': '齐明',
  'Rose Window': '玫瑰花窗',
  'Paper Cut': '剪纸',
  'Misprint': '套印错位',
  'Meltdown': '崩溃',
  'Gas Flame': '蓝焰',
  'Wireframe': '线框',
  'Stained Glass': '彩绘玻璃',
  'Porcelain': '白瓷',
  'Lichen': '地衣',
  'Voxel Hills': '体素山丘',
  'City Night': '城市夜景',
  'Clay': '陶土',
  'Peach Milk': '蜜桃牛奶',
  'Molten': '熔岩',
  'Dawn': '晨曦',
  'Deep Sea': '深海',
  'Mint Cream': '薄荷奶油',
  'Orion': '猎户座',
  'Deep Field': '深空',
  'Perseids': '英仙座',
  'Rainfall': '流星暴雨',
  'Amber CRT': '琥珀屏',
  'Andromeda': '仙女座',
  'Arctic': '极地',
  'Black': '纯黑',
  'Blizzard': '暴风雪',
  'Blueprint': '蓝图',
  'Breeze': '微风',
  'Citrus': '柑橘',
  'Comet': '彗尾',
  'Cyan': '青色',
  'Cyan Drift': '青色漂流',
  'Daylight': '白昼',
  'Dusk': '黄昏',
  'Ember': '余烬',
  'Emerald': '翡翠',
  'Fairy': '仙尘',
  'Festival': '庆典',
  'Fine Lines': '细线',
  'Forest': '森林',
  'Frost': '霜',
  'Gold': '金色',
  'Gold Night': '金色夜',
  'Grey Day': '阴天',
  'Hyperspace': '超空间',
  'Ice': '冰蓝',
  'Ink': '墨迹',
  'Koi Pond': '锦鲤池',
  'Lagoon': '泻湖',
  'Lime': '青柠',
  'Midnight': '午夜',
  'Mint': '薄荷',
  'Mist': '薄雾',
  'Mono': '黑白',
  'Moonlit': '月光',
  'Moss': '苔藓',
  'Neon City': '霓虹城市',
  'Night': '夜色',
  'Night Drive': '夜行',
  'Night Storm': '夜雨',
  'Night Survey': '夜间测绘',
  'Ocean': '海洋',
  'Paper': '纸面',
  'Paper Map': '纸质地图',
  'Pastel': '马卡龙',
  'Red Giant': '红巨星',
  'Rose': '玫瑰',
  'Rose Gold': '玫瑰金',
  'Slow Bloom': '慢绽',
  'Slow Night': '静夜',
  'Solar Flare': '日珥',
  'Sunset': '日落',
  'Swarm': '蜂群',
  'Terminal': '终端',
  'Toxic': '荧光绿',
  'Violet Night': '紫夜',
  'Vivid': '鲜艳',
  'Wide Orbit': '大轨道',
};

export function getPresetNameLocalized(language: Language, name: string) {
  if (language === 'zh') {
    return zhPresetNameMap[name] ?? name;
  }
  return name;
}
