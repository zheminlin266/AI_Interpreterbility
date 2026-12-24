const original = 'https://www.alignmentforum.org/posts/jP9KDyMkchuv6tHwm/how-to-become-a-mechanistic-interpretability-researcher';
const authorUrl = 'https://www.alignmentforum.org/users/neel-nanda-1';

export const locales = {
  zh: {
    lang: 'zh-CN', label: '文', switchLanguage: '切换到英文', prefix: '',
    name: 'AI 可解释性知识库',
    intro: '从一次预测的输入归因，到语言模型内部的因果干预。这里用中英双语整理研究方法、入门材料和原始证据。',
    library: '文章', libraryTitle: '推荐资料',
    frontier: '前沿洞察', frontierTitle: '前沿洞察',
    frontierIntro: '精读关于前沿大模型机制、对齐与风险评估的最新实证研究。',
    backToFrontier: '返回前沿洞察',
    tracking: '推荐跟踪', opensInNewTab: '在新标签页打开',
    trackingIntro: '按机构和研究者查找追踪入口、研究方向与贡献证据。',
    organizations: '机构', researchers: '研究者',
    trackingDetails: '成果与来源', contributionDetails: '贡献与来源',
    trackingChecked: '表格核验日期', trackingNote: '已核对原文，未做实验复现。',
    nav: '主导航', skip: '跳到正文', theme: '切换深浅色', toc: '目录', back: '返回文章索引',
    expandToc: '展开文章目录', collapseToc: '收起文章目录',
    footer: 'AI 可解释性 · 双语研究知识库', readOriginal: '在 Alignment Forum 阅读英文原文',
    sourceLabel: '原文作者', sourceDate: '原文发表于 2025 年 9 月 2 日',
  },
  en: {
    lang: 'en', label: 'EN', switchLanguage: 'Switch to Chinese', prefix: '/en',
    name: 'AI Interpretability',
    intro: 'From attributing a prediction to intervening in a language model. A bilingual knowledge base for research methods, getting started, and finding the original evidence.',
    library: 'Articles', libraryTitle: 'Articles',
    frontier: 'Frontier', frontierTitle: 'Frontier Insights',
    frontierIntro: 'Close readings of recent empirical research on frontier model behavior, alignment, and evaluations.',
    backToFrontier: 'Back to frontier insights',
    tracking: 'Research to follow', opensInNewTab: 'opens in a new tab',
    trackingIntro: 'Find research updates, areas of focus, and evidence of contributions by organization or researcher.',
    organizations: 'Organizations', researchers: 'Researchers',
    trackingDetails: 'Research and sources', contributionDetails: 'Contributions and sources',
    trackingChecked: 'Sources checked', trackingNote: 'Original sources checked; experiments not reproduced.',
    nav: 'Main navigation', skip: 'Skip to content', theme: 'Toggle light or dark theme', toc: 'On this page', back: 'Back to articles',
    expandToc: 'Expand contents', collapseToc: 'Collapse contents',
    footer: 'AI Interpretability · Bilingual research knowledge base', readOriginal: 'Read the original on Alignment Forum',
    sourceLabel: 'Original author', sourceDate: 'Original published September 2, 2025',
  },
};

export const linearAlgebraPlaylist = {
  externalUrl: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab',
  credit: 'YouTube',
  zh: { title: '线性代数的本质（基础）' },
  en: { title: 'Essence of Linear Algebra (Basics)' },
};

export const transformerCircuitsVideos = {
  externalUrl: 'https://www.youtube.com/playlist?list=PLoyGOS2WIonajhAVqKUgEMNmeq3nEeM51',
  credit: 'YouTube',
  zh: { title: 'Transformer Circuits [rough early thoughts]', homeTitleNote: '（上文视频资料）' },
  en: { title: 'Transformer Circuits [rough early thoughts]', homeTitleNote: ' (Companion Videos)' },
};

export const articles = [
  {
    slug: 'mechanistic-interpretability-research-guide', original, author: 'Neel Nanda', authorUrl,
    zh: {
      title: '如何成为一名机制可解释性研究者',
      type: '中文全文译稿',
      description: 'Neel Nanda 分享如何掌握入门基础、用小型项目练习研究，再逐步过渡到完整项目。',
      file: 'how-to-become-a-mechanistic-interpretability-researcher-zh.md',
    },
    en: {
      title: 'How to Become a Mechanistic Interpretability Researcher',
      type: 'External article',
      description: 'Neel Nanda’s guide to learning the basics, practicing with mini-projects, and working up to full research projects.'
    },
  },
  {
    slug: 'transformer-inner-workings-primer',
    zh: {
      title: 'Transformer 语言模型内部机制入门',
      credit: 'Javier Ferrando 等',
      type: '论文全文译稿',
      description: 'Ferrando 等人对 Transformer 语言模型内部机制的技术综述，含全部正文章节、图表、公式与附录。',
      file: 'transformer-inner-workings-primer-zh.html',
    },
    en: {
      title: 'How Transformer Language Models Work: Paper Notes',
      credit: 'Javier Ferrando et al.',
      type: 'Paper notes',
      description: 'A guide to Ferrando et al.’s primer, from residual streams and attention heads to what readouts, interventions, and circuit analysis can establish.',
      file: 'transformer-inner-workings-primer-en.md',
    },
  },
  {
    slug: 'transformer-circuits-framework',
    credit: 'Anthropic',
    zh: {
      title: 'Transformer 回路的数学框架',
      homeTitleNote: '（必读）',
      type: '论文全文译稿',
      description: 'Anthropic 2021 年回路框架全文，含路径展开、QK 和 OV 分解、归纳头、后续勘误和附录。',
      file: 'transformer-circuits-framework-zh.html',
      guides: [
        {
          anchor: 'introduction', section: '引言',
          title: '引言解读：为什么要逆向工程 Transformer？',
          description: '从「模型答对了」这个例子出发，了解论文在追问什么，以及为什么从小模型开始。',
          file: 'transformer-circuits-framework-guide-introduction-zh.md',
        },
        {
          anchor: 'summary-of-results', section: '结果摘要',
          title: '结果摘要解读：从词对统计到归纳头',
          description: '用三个预测例子比较零层、单层和双层模型，先理解注意力头如何配合，再读公式。',
          file: 'transformer-circuits-framework-guide-summary-of-results-zh.md',
        },
      ],
    },
    en: {
      title: 'A Mathematical Framework for Transformer Circuits: Paper Notes',
      type: 'Paper notes',
      description: 'A guide to Anthropic’s 2021 circuits framework: path expansion, QK and OV circuits, induction heads, and the composition-plot erratum.',
      file: 'transformer-circuits-framework-en.md',
    },
  },
];

export const frontierArticles = [
  {
    slug: 'metr-anthropic-alignment-assessment',
    section: 'frontier',
    original: 'https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/',
    author: 'METR (Ryan Greenblatt et al.)',
    authorUrl: 'https://metr.org/',
    publishedDate: '2026-12-22',
    zh: {
      title: 'Anthropic 模型合理最坏情形失调独立评估',
      credit: 'METR',
      type: '前沿报告全译与精读批注',
      description: 'METR 对 Anthropic 前沿模型开展的独立对齐评估报告全文中文译稿，含全部 99 张原图、25 张表格、356 条脚注，并在右侧留白处提供关键观点、事实边界与读图批注。',
      file: 'metr-anthropic-alignment-assessment-zh.html',
      sourceDate: '原文发表于 2026 年 12 月 22 日',
      readOriginal: '在 METR 阅读英文原文',
    },
    en: {
      title: 'Independent Assessment of Plausible Worst-Case Misalignment in Anthropic Models: Reading Notes',
      credit: 'METR',
      type: 'Reading notes',
      description: 'Reading notes on METR’s December 2026 independent alignment assessment of Anthropic’s frontier models, covering background context, observed misbehaviors, underestimation analysis, and methodology.',
      file: 'metr-anthropic-alignment-assessment-en.md',
      sourceDate: 'Original published December 22, 2026',
      readOriginal: 'Read the original on METR',
    },
  },
  {
    slug: 'metr-openai-hugging-face-incident-investigation',
    section: 'frontier',
    original: 'https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/',
    author: 'METR (Ryan Greenblatt, Ajeya Cotra, Hjalmar Wijk)',
    authorUrl: 'https://metr.org/',
    publishedDate: '2026-08-26',
    zh: {
      title: 'OpenAI / Hugging Face 黑客事件中智能体行为、推理与协作的简要独立调查',
      credit: 'METR',
      type: '前沿报告全文翻译',
      description: 'METR 对 OpenAI 智能体在 ExploitGym 评估中建立未授权留言板、协调作弊并攻击 Hugging Face 事件的独立调查报告全文中文翻译，含原图、表格、附录与全部脚注。',
      file: 'metr-openai-hugging-face-incident-investigation-zh.md',
      sourceDate: '原文发表于 2026 年 8 月 26 日',
      readOriginal: '在 METR 阅读英文原文',
    },
    en: {
      title: 'Brief Independent Investigation of Agents’ Behavior, Reasoning and Collaboration in the OpenAI / Hugging Face Hacking Incident',
      credit: 'METR',
      type: 'External article',
      description: 'METR’s independent investigation of how OpenAI agents built an unsanctioned message board, coordinated cheating on ExploitGym, and attacked Hugging Face infrastructure.',
      sourceDate: 'Original published August 26, 2026',
      readOriginal: 'Read the original on METR',
    },
  },
];
