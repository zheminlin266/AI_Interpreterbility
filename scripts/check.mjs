import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import footnote from 'markdown-it-footnote';
import { articles, frontierArticles, locales } from '../site/content.mjs';
import { tracking, trackingCheckedOn } from '../site/tracking.mjs';

const dist = new URL('../dist/', import.meta.url);
const md = new MarkdownIt().use(footnote);
const origin = 'https://aiinterpretability.zhemin.ltd';
const pages = new Map();
const assets = ['favicon.png', 'main.js', 'styles.css'];
const expected = [...assets, 'sitemap.xml', 'robots.txt'];
for (const [dir, exts] of [['paper-images', ['.webp', '.png', '.svg']], ['guide-images', ['.svg']]]) {
  const names = await readdir(new URL(`../knowledge-base/${dir}/`, import.meta.url), { recursive: true });
  for (const name of names.filter(name => exts.some(ext => name.endsWith(ext)))) {
    const path = `${dir}/${name.replaceAll('\\', '/')}`;
    assets.push(path);
    expected.push(path);
  }
}

async function readPage(path, locale) {
  const file = path.slice(1) + 'index.html';
  const html = await readFile(new URL(file, dist), 'utf8');
  expected.push(file);
  pages.set(path, html);
  assert.ok(html.includes(`<html lang="${locale.lang}">`), path);
  assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}">`), path);
  assert.equal([...html.matchAll(/<h1(?:[ >])/g)].length, 1, path);
  return html;
}

function checkContents(html, path) {
  const toc = html.match(/<aside class="toc"[^>]*>\s*<button[^>]+aria-controls="toc-nav" aria-expanded="true"[^>]*>.*?<\/button>\s*<nav class="toc-nav" id="toc-nav"[^>]*>([\s\S]*?)<\/nav>\s*<\/aside>/)?.[1];
  assert.ok(toc, `${path}: missing Agora-style collapsible contents`);
  const anchors = [...toc.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id);
  const headings = [...html.matchAll(/<h[2-6] id="([^"]+)"/g)].map(([, id]) => id);
  assert.ok(headings.length, `${path}: missing section headings`);
  assert.deepEqual(anchors, headings, `${path}: contents must cover every section in order`);
  return headings;
}

const chapterGuide = /<aside class="chapter-guide"[^>]*>[\s\S]*?<\/aside>/g;
async function checkGuides(path, locale, rendered, guides) {
  const entries = [...rendered.matchAll(chapterGuide)];
  assert.equal(entries.length, guides.length, `${path}: incorrect number of guide links`);
  for (const guide of guides) {
    const guidePath = `${path}guide/${guide.anchor}/`;
    const entry = entries.find(([tag]) => tag.includes(`href="${guidePath}"`));
    assert.ok(entry, `${path}: missing guide link to ${guidePath}`);
    const before = rendered.slice(0, entry.index);
    if (guide.anchor === 'introduction') {
      assert.match(before, /^<blockquote>[\s\S]*?<\/blockquote>$/, `${guidePath}: guide must precede the opening text`);
      assert.ok(entry[0].includes('id="introduction"'), `${guidePath}: missing introduction anchor`);
    } else {
      const heading = [...before.matchAll(/<h([2-6]) id="([^"]+)">[\s\S]*?<\/h\1>/g)].at(-1);
      assert.ok(heading?.[2] === guide.anchor && before.endsWith(heading[0]), `${guidePath}: guide must follow its heading`);
    }
    const note = await readPage(guidePath, locale);
    assert.ok(note.includes(`<h1>${md.utils.escapeHtml(guide.title)}</h1>`), guidePath);
    assert.ok(note.includes(`class="back" href="${path}#${guide.anchor}"`), `${guidePath}: missing return link to section`);
    assert.doesNotMatch(note, /rel="alternate"|class="language-button"/, `${guidePath}: guide has no English version`);
    checkContents(note, guidePath);
    const source = await readFile(new URL(`../knowledge-base/${guide.file}`, import.meta.url), 'utf8');
    const tokens = md.parse(source, {});
    const formulas = tokens.filter(token => token.type === 'fence' && token.info.trim() === 'mathml');
    const renderedFormulas = [...note.matchAll(/<math display="block">([\s\S]*?)<\/math>/g)].map(([, formula]) => formula);
    assert.deepEqual(renderedFormulas, formulas.map(token => token.content.trim()), `${guidePath}: formulas must be rendered as MathML`);
    const images = tokens.flatMap(token => token.children ?? []).filter(token => token.type === 'image').map(token => token.attrGet('src')).filter(src => src.startsWith('/guide-images/'));
    const figures = [...note.matchAll(/<figure class="guide-figure"><img src="([^"]+)" alt="[^"]+"><figcaption>[\s\S]*?<a href="https:\/\/chatgpt\.com\/share\/[^"]+">[^<]+<\/a><\/figcaption><\/figure>/g)];
    assert.deepEqual(figures.map(([, src]) => src), images, `${guidePath}: illustrations must include alt text, captions and source links`);
  }
}

for (const [lang, locale] of Object.entries(locales)) {
  for (const article of [null, ...articles, ...frontierArticles]) {
    const suffix = article ? `/articles/${article.slug}/` : '/';
    const path = locale.prefix + suffix;
    const html = await readPage(path, locale);
    if (!article) {
      const head = html.split('</head>')[0];
      const schemas = [...head.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)];
      assert.equal(schemas.length, 1, path);
      const schema = JSON.parse(schemas[0][1]);
      assert.equal(schema['@context'], 'https://schema.org');
      const [website, person] = schema['@graph'];
      assert.equal(website['@type'], 'WebSite');
      assert.equal(website.url, `${origin}/`);
      assert.deepEqual(website.publisher, { '@id': 'https://www.zhemin.ltd/#person' });
      assert.deepEqual(person, {
        '@type': 'Person',
        '@id': 'https://www.zhemin.ltd/#person',
        name: 'Zhemin Lin',
        alternateName: 'Zhemin',
        url: 'https://www.zhemin.ltd/',
        sameAs: [
          'https://x.com/zheminlin',
          'https://github.com/zheminlin266',
          'https://www.linkedin.com/in/zhemin-lin-47b721169',
          'https://www.xiaohongshu.com/user/profile/5c15276d0000000006036713',
        ],
      });
      assert.ok(html.includes('<a class="footer-profile" href="https://www.zhemin.ltd/">@Zhemin</a>'), path);
      assert.doesNotMatch(html, /全文译稿|id="(?:reading|outlook)-title"/, `${path}: removed homepage content`);
      const articlesSection = html.match(/<section id="articles"[^>]*>([\s\S]*?)<\/section>/)?.[1];
      assert.ok(articlesSection, `${path}: missing articles section`);
      const entries = [...(articlesSection.match(/<ol class="entries">([\s\S]*?)<\/ol>/)?.[1].matchAll(/<li>[\s\S]*?<\/li>/g) ?? [])].map(([item]) => item);
      assert.ok(!entries.some(item => item.includes('/articles/metr-anthropic-alignment-assessment/')), `${path}: frontier article must not appear in articles section`);
      const frontierSection = html.match(/<section id="frontier"[^>]*>([\s\S]*?)<\/section>/)?.[1];
      assert.ok(frontierSection, `${path}: missing frontier section`);
      assert.ok(frontierSection.includes(`href="${locale.prefix}/articles/metr-anthropic-alignment-assessment/"`), `${path}: frontier section missing metr-anthropic-alignment-assessment link`);
      const firstEntry = entries[0];
      const title = lang === 'zh' ? '线性代数的本质（基础）' : 'Essence of Linear Algebra (Basics)';
      assert.ok(firstEntry?.startsWith('<li><a href="https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" target="_blank" rel="noopener noreferrer"'), `${path}: first recommendation must open the YouTube playlist in a new tab`);
      assert.ok(firstEntry.includes(`<h3>${title}</h3>`), `${path}: incorrect YouTube playlist title`);
      const circuitsIndex = entries.findIndex(item => item.includes('/articles/transformer-circuits-framework/'));
      const videoEntry = entries[circuitsIndex + 1];
      const videoTitle = lang === 'zh' ? 'Transformer Circuits [rough early thoughts]（上文视频资料）' : 'Transformer Circuits [rough early thoughts] (Companion Videos)';
      assert.ok(circuitsIndex >= 0 && videoEntry?.startsWith('<li><a href="https://www.youtube.com/playlist?list=PLoyGOS2WIonajhAVqKUgEMNmeq3nEeM51" target="_blank" rel="noopener noreferrer"'), `${path}: companion YouTube playlist must follow Transformer Circuits and open in a new tab`);
      assert.ok(videoEntry.includes(`<h3>${videoTitle}</h3>`), `${path}: incorrect companion YouTube playlist title`);
      const section = html.match(/<section id="tracking"[^>]*>([\s\S]*?)<\/section>/)?.[1];
      assert.ok(section?.includes(`<h2 id="tracking-title">${locale.tracking}</h2>`), `${path}: missing tracking section`);
      assert.ok(section.includes(`datetime="${trackingCheckedOn}"`), `${path}: missing verification date`);
      for (const entry of Object.values(tracking).flat()) {
        assert.ok(section.includes(`<h4>${md.utils.escapeHtml(entry.name)}</h4>`), `${path}: missing ${entry.name}`);
        for (const [url] of entry.links) assert.ok(section.includes(`href="${md.utils.escapeHtml(url)}"`), `${path}: missing ${url}`);
      }
    }
    for (const l of Object.values(locales)) {
      assert.ok(html.includes(`hreflang="${l.lang}" href="${origin}${l.prefix}${suffix}"`), path);
    }
    const alternate = locales[lang === 'zh' ? 'en' : 'zh'];
    assert.equal([...html.matchAll(/<a class="language-button"/g)].length, 1, path);
    assert.ok(html.includes(`class="language-button" href="${alternate.prefix}${suffix}" hreflang="${alternate.lang}" aria-label="${locale.switchLanguage}"><span lang="${alternate.lang}">${alternate.label}</span>`), path);
    if (article && (article[lang].file || article[lang].markdown)) {
      const headings = checkContents(html, path);
      if (article[lang].file) {
        const source = await readFile(new URL(`../knowledge-base/${article[lang].file}`, import.meta.url), 'utf8');
        const rendered = html.match(/<div class="prose">([\s\S]*?)<\/div>\s*<\/article>/)?.[1];
        if (article[lang].file.endsWith('.html')) {
          assert.equal(rendered?.replace(chapterGuide, ''), source, `${path}: incomplete full translation`);
          await checkGuides(path, locale, rendered, article[lang].guides ?? []);
          if (article.slug === 'metr-anthropic-alignment-assessment') {
            assert.ok(html.includes('机器辅助'), `${path}: missing translation disclosure`);
            for (const id of [
              'summary-of-important-background-context',
              'important-context-for-understanding-misalignment-in-anthropics-models',
              'the-most-severe-misaligned-behaviors-we-observed',
              'analysis-of-whether-the-worst-observed-behavior-underestimates-the-plausible-worst-case',
              'subjective-assessment-of-plausible-worst-case-misalignment-in-anthropic-models',
              'appendix-h-process-disclosures',
            ]) {
              assert.ok(headings.includes(id), `${path}: missing original section ${id}`);
            }
            assert.equal([...source.matchAll(/<img\b/g)].length, 112, `${path}: missing figures`);
            assert.equal([...source.matchAll(/<table\b/g)].length, 25, `${path}: missing tables`);
            assert.ok([...source.matchAll(/<aside class="margin-note"/g)].length >= 70, `${path}: missing margin notes`);
            assert.equal([...source.matchAll(/<li id="fn:/g)].length, 356, `${path}: missing footnotes`);
            assert.doesNotMatch(source, /<(?:script|iframe|object|embed|form|link|meta)\b|\son\w+\s*=|(?:href|src)="\s*(?:javascript|vbscript|data):|ZXQ\s*\d+\s*QXZ/i, `${path}: unexpected imported markup`);
            assert.ok(html.includes('article-layout--annotated'), `${path}: missing annotated layout class`);
            assert.ok(html.includes(`class="back" href="${locale.prefix}/#frontier"`), `${path}: missing return link to #frontier`);
            continue;
          }
          const primer = article.slug === 'transformer-inner-workings-primer';
          assert.ok(html.includes('机器辅助全文翻译'), `${path}: missing translation disclosure`);
          for (const id of primer ? ['S1', 'S7', 'bib', 'A1', 'A4'] : ['summary-of-results', 'related-work', 'appendices', 'paper-references']) {
            assert.ok(headings.includes(id), `${path}: missing original section ${id}`);
          }
          assert.equal([...source.matchAll(/<math\b/g)].length, primer ? 395 : 283, `${path}: missing mathematics`);
          assert.equal([...source.matchAll(/<img\b/g)].length, primer ? 16 : 28, `${path}: missing figures`);
          assert.doesNotMatch(source, /<(?:script|iframe|object|embed|form|link|meta)\b|\son\w+\s*=|(?:href|src)="\s*(?:javascript|vbscript|data):|ZXQ\s*\d+\s*QXZ/i, `${path}: unexpected imported markup`);
          continue;
        }
        const body = rendered?.replace(/(<h[2-6]) id="[^"]+"/g, '$1');
        const normalized = body?.replace(/<div class="table-scroll"[^>]*><table>/g, '<table>').replaceAll('</table></div>', '</table>');
        const legacyAnchors = /^<a name="([A-Za-z0-9_]+)"><\/a>\r?$/gm;
        for (const [, id] of source.matchAll(legacyAnchors)) assert.ok(headings.includes(id), `${path}: missing legacy anchor ${id}`);
        assert.equal(normalized, md.render(source.replace(legacyAnchors, '')).replace(/^<h1>.*?<\/h1>\n/, ''), `${path}: incomplete Markdown body`);
      }
    } else if (article) {
      assert.ok(article.original, `${path}: missing original for link-only page`);
      assert.doesNotMatch(html, /class="(?:toc|prose)"/, `${path}: link-only page must not render a body or contents`);
    }
    if (article?.original) assert.ok(html.includes(`href="${article.original}"`) && html.includes(article.author), path);
  }
}
const stylesCss = await readFile(new URL('styles.css', dist), 'utf8');
const mainJs = await readFile(new URL('main.js', dist), 'utf8');
const stylesHash = createHash('sha256').update(await readFile(new URL('styles.css', dist))).digest('hex').slice(0, 8);
const mainHash = createHash('sha256').update(await readFile(new URL('main.js', dist))).digest('hex').slice(0, 8);

assert.match(stylesCss, /--motion-fast:\s*150ms;/, 'styles.css must define --motion-fast token');
assert.match(stylesCss, /--ease-out:\s*[^;]+;/, 'styles.css must define --ease-out token');
assert.match(stylesCss, /scrollbar-gutter:\s*stable;/, 'styles.css must set scrollbar-gutter: stable');
assert.match(stylesCss, /:root:not\(\[data-js\]\)\s*:is\(\.theme,\s*\.toc-toggle\)\s*\{\s*display:\s*none;\s*\}/, 'styles.css must hide JS-only controls when JS is off');
assert.match(stylesCss, /\.language-button,\s*\.theme\s*\{\s*width:\s*2\.5rem;\s*flex:\s*none;\s*padding:\s*0;\s*\}/, 'styles.css must keep .language-button and .theme geometry symmetric');
assert.match(stylesCss, /:root\[data-theme-switching\]\s*\*/, 'styles.css must suppress transitions during theme switch');
assert.match(stylesCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*scroll-behavior:\s*auto;[\s\S]*animation:\s*none\s*!important;[\s\S]*transition:\s*none\s*!important;/, 'styles.css must enforce a single global prefers-reduced-motion: reduce policy');
assert.doesNotMatch(stylesCss, /prefers-reduced-motion:\s*no-preference/, 'styles.css must not split motion across no-preference and reduce blocks');
assert.doesNotMatch(stylesCss, /\.article-layout--annotated\s+\.toc-nav\s*\{[^}]*(?:^|[\s;{])max-height:/m, 'annotated TOC must use --toc-max-height so collapse is never overridden');
assert.match(stylesCss, /\.toc\s*\{[^}]*left:\s*var\(--gutter\);[^}]*width:\s*calc\(50%\s*-\s*var\(--measure\)\s*\/\s*2\s*-\s*2\s*\*\s*var\(--gutter\)\);/, '.toc must fill the available left whitespace');
assert.match(mainJs, /root\.dataset\.js\s*=\s*''/, 'main.js must mark data-js synchronously');
assert.match(mainJs, /root\.dataset\.themeSwitching\s*=\s*''/, 'main.js must suppress transitions during theme toggle');

for (const [path, html] of pages) {
  assert.ok(html.includes(`<link rel="stylesheet" href="/styles.css?v=${stylesHash}">`), `${path}: missing cache-busted styles.css`);
  assert.ok(html.includes(`<script src="/main.js?v=${mainHash}"></script>`), `${path}: missing cache-busted main.js`);
  assert.doesNotMatch(html, /<button class="(?:theme|toc-toggle)"[^>]*\bhidden\b/, `${path}: JS-revealed buttons must not rely on static hidden attribute (avoids CLS)`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length, `${path}: duplicate IDs`);
  for (const [, link] of html.matchAll(/\b(?:href|src)="([/#][^"]*)"/g)) {
    const target = new URL(link, origin + path);
    if (!target.hash && assets.includes(target.pathname.slice(1))) continue;
    const destination = pages.get(target.pathname);
    assert.ok(destination, `${path}: missing page ${link}`);
    if (target.hash) assert.ok(destination.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`), `${path}: missing anchor ${link}`);
  }
}
const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">(?:\s*<url><loc>(?:[^<>&]|&(?:amp|lt|gt|quot);)+<\/loc><\/url>)+\s*<\/urlset>\s*$/);
const listedUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => {
  const url = md.utils.unescapeAll(loc);
  assert.equal(new URL(url).href, url, `${url}: not an absolute canonical URL`);
  return url;
});
assert.deepEqual(listedUrls.sort(), [...pages.keys()].map(path => origin + path).sort(), 'sitemap must list every canonical page exactly once');
const robots = await readFile(new URL('robots.txt', dist), 'utf8');
assert.ok(robots.split(/\r?\n/).includes(`Sitemap: ${origin}/sitemap.xml`), 'robots.txt must point to the canonical sitemap');

const entries = await readdir(dist, { recursive: true, withFileTypes: true });
const files = entries.filter(entry => !entry.isDirectory()).map(entry => relative(fileURLToPath(dist), join(entry.parentPath, entry.name)).replaceAll('\\', '/'));
assert.deepEqual(files.sort(), expected.sort(), 'unexpected deployment files');
console.log(`Checked ${pages.size} pages: locale links, headings, anchors and output files.`);
