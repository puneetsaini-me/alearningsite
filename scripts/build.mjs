// Pre-renders every lesson to static HTML (SEO), plus sitemap/robots/404. Run: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';

const C = JSON.parse(fs.readFileSync('data/curriculum.json', 'utf8'));
const S = C.site, U = S.url.replace(/\/+$/, ''), O = 'dist';
const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
fs.rmSync(O, { recursive: true, force: true });
for (const d of ['assets', 'js', 'workers']) fs.cpSync(d, `${O}/${d}`, { recursive: true });
const V = Date.now().toString(36); // cache-buster so browsers always load the newest CSS/JS
const today = new Date().toISOString().slice(0, 10), built = [];
const L = Object.fromEntries(C.lessons.map(l => [l.day, l]));
const url = p => U + '/' + p.replace('index.html', '');
const write = (p, s) => { fs.mkdirSync(path.dirname(`${O}/${p}`), { recursive: true }); fs.writeFileSync(`${O}/${p}`, s); };
const pad = n => String(n).padStart(2, '0');
const lp = l => `lessons/day-${pad(l.day)}-${l.slug}/`;

function page(p, title, desc, body, { noindex = false, ld = [] } = {}) {
  const b = '../'.repeat(p.split('/').length - 1);
  const cur = p.startsWith('lessons/') ? 'roadmap.html' : p;
  const links = [['index.html', 'Home'], ['roadmap.html', 'Roadmap'], ['playground.html', 'Playground'], ['progress.html', 'Progress']]
    .map(([h, t]) => `<a href="${b}${h}"${h === cur ? ' class="active" aria-current="page"' : ''}>${t}</a>`).join('');
  const mail = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" fill="#e7e4ff"/><path d="M3 7l9 6 9-6" fill="none" stroke="#171923" stroke-width="1.6"/></svg>';
  const nav = links + '<span class="sp"></span>'
    + `<a class="btn hdr-contact${cur === 'contact.html' ? ' active" aria-current="page' : ''}" href="${b}contact.html">${mail}Contact</a>`
    + `<a class="btn hdr-coffee" href="${S.coffee}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">☕</span>Buy me a coffee</a>`;
  const j = ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('');
  const r = noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(p)}">`;
  write(p, `<!doctype html><html lang="en" data-base="${b}"><head><meta charset="utf-8"><link rel="icon" type="image/svg+xml" href="${b}assets/images/logo.svg"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(title)}</title><meta name="description" content="${E(desc)}">${r}<meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${url(p)}"><meta name="twitter:card" content="summary"><link rel="stylesheet" href="${b}assets/css/style.css?v=${V}">${j}</head><body><header class="site-header"><div class="hdr"><a class="logo" href="${b}index.html" aria-label="Python Learning home"><svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x=".75" y=".75" width="38.5" height="38.5" rx="9" fill="#10252b" stroke="#1d5f5d" stroke-width="1.5"/><rect x="8" y="10" width="24" height="20" rx="3" fill="none" stroke="#3fd0c0" stroke-width="1.6"/><path d="M8 15h24" stroke="#3fd0c0" stroke-width="1.6"/><circle cx="11.5" cy="12.5" r=".9" fill="#3fd0c0"/><circle cx="14.5" cy="12.5" r=".9" fill="#3fd0c0"/><path d="M17.5 21l-3 2.5 3 2.5M22.5 21l3 2.5-3 2.5M20.5 20l-1.5 6" stroke="#ff704f" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="brand">Python <b>Learning</b></span></a><button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button><nav id="nav" aria-label="Main">${nav}</nav></div></header><main>${body}</main><footer>Free Python course. Progress is saved in your browser only. <a href="${b}contact.html">Contact</a></footer><script type="module" src="${b}js/app.js?v=${V}"></script></body></html>`);
  if (!noindex && p !== '404.html') built.push(p);
}

const ex = (code, run = true) => `<div class="ex"><pre><code>${E(code)}</code></pre>${run ? '<div class="bar"><button data-run>Run</button><button data-stop>Stop</button><button data-copy>Copy</button><a href="#" class="btn2" data-play>Open in playground</a></div><pre class="out" aria-live="polite"></pre>' : ''}</div>`;
const W = ['Week 1: Python Fundamentals', 'Week 2: Control Flow and Data Structures', 'Week 3: Functions and Practical Python', 'Week 4: OOP and Real-World Projects'];
function roadmapItems() {
  let o = '';
  C.titles.forEach((t, i) => {
    if (i % 7 === 0 && i < 28) o += `<h2>${W[i / 7]}</h2>`;
    const d = i + 1, l = L[d];
    const a = l ? `<a href="${lp(l)}">${E(t)}</a>` : `${E(t)} <em class="muted">(lesson coming soon)</em>`;
    o += `<div class="row" data-day="${d}"><span class="n">Day ${d}</span><span>${a}</span><span class="st muted"></span></div>`;
  });
  return o;
}

const ldc = { '@context': 'https://schema.org', '@type': 'Course', name: '30-Day Python Course for Beginners', description: 'Learn Python from scratch with lessons, exercises and quizzes that run in your browser.', provider: { '@type': 'Organization', name: S.name, url: U }, isAccessibleForFree: true };
page('index.html', 'Learn Python Online Free: 30-Day Beginner Course', 'A practical 30-day roadmap to learn Python from scratch with lessons, in-browser coding exercises, quizzes and projects. No install needed.',
  `<section class="hero"><h1>Learn Python, One Day at a Time.</h1><p>A practical 30-day roadmap to learn Python from scratch through lessons, coding exercises, quizzes and projects.</p><p><a class="btn" href="${lp(C.lessons[0])}">Start Learning</a> <a class="btn2" href="roadmap.html">Explore Roadmap</a></p></section><section id="stats" class="grid"></section><section><h2>Course roadmap</h2>${roadmapItems()}</section>`, { ld: [ldc] });
page('roadmap.html', 'Python Learning Roadmap: 30 Days from Zero to Projects', 'See the full 30-day Python roadmap: fundamentals, data structures, functions and object-oriented Python.',
  `<h1>Python Learning Roadmap</h1><div class="bar"><button data-f="all">All</button><button data-f="todo">Not started</button><button data-f="done">Completed</button></div>${roadmapItems()}`, { ld: [ldc] });
page('playground.html', 'Online Python Playground: Run Python in Your Browser', 'Write and run real Python code in your browser with Pyodide. Nothing is uploaded to a server.',
  '<h1>Python Playground</h1><p class="muted">Runs locally with Pyodide. Packages needing native extensions may not work. <code>input()</code> is not supported yet.</p><div class="ex"><textarea id="code" spellcheck="false" aria-label="Python code">print("Hello, Python!")</textarea><div class="bar"><button data-run>Run</button><button data-stop>Stop</button><button data-copy>Copy</button><button id="clear">Clear</button></div><pre class="out"></pre></div>');
page('progress.html', 'Your Progress', 'Your local learning progress.',
  '<h1>Your Progress</h1><div id="stats" class="grid"></div><p><button id="export">Export progress (JSON)</button> <button id="reset">Reset all progress</button></p>', { noindex: true });
const MAIL = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" fill="#e7e4ff"/><path d="M3 7l9 6 9-6" fill="none" stroke="#171923" stroke-width="1.6"/></svg>';
const CAL = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="3" fill="#dfe6ff"/><path d="M3 10h18" stroke="#ff704f" stroke-width="1.8"/><path d="M8 2v4M16 2v4" stroke="#dfe6ff" stroke-width="2" stroke-linecap="round"/></svg>';
const bk = S.booking_url ? `<a class="cbtn book" href="${S.booking_url}" target="_blank" rel="noopener noreferrer">${CAL}Book a 1:1 meeting</a>` : '<span class="muted">Booking opens soon.</span>';
page('contact.html', 'Contact & Support', 'Get in touch about Python Learning, book a 1:1 session or support the project.',
  `<div class="contact"><h1>Contact &amp; Support</h1><p class="muted">Get in touch or support the project</p><p>Questions, bug reports, or a tool you would like to see here? Email me:</p><p><a class="cbtn mail" href="mailto:${S.email}">${MAIL}${S.email}</a></p><h2>Work with me</h2><p class="muted">Need personal help? Book a 1:1 session with me for mock interviews (coding and system design), resume review, career guidance, salary negotiation or mentorship.</p><p>${bk}</p><h2>Support this project</h2><p class="muted">Every tool is free. If it saved you some time, you can buy me a coffee.</p><p><a class="cbtn coffee" href="${S.coffee}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">☕</span>Buy me a coffee</a></p></div>`);
page('404.html', 'Page not found', 'Page not found.', `<h1>Page not found</h1><p><a href="${U}/">Back to home</a></p>`, { noindex: true });

for (const l of C.lessons) {
  const d = l.day;
  const q = l.quiz.map(([t, o, a, w], i) => `<fieldset data-a="${a}"><legend>${i + 1}. ${E(t)}</legend>${o.map((x, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${E(x)}</label>`).join('')}<p class="why muted" hidden>${E(w)}</p></fieldset>`).join('');
  const nv = [d - 1, d + 1].filter(k => L[k]).map(k => `<a href="../../${lp(L[k])}">${k < d ? '← ' : ''}Day ${k}: ${E(L[k].title.split(':')[0])}${k > d ? ' →' : ''}</a>`).join('');
  const body = `<nav class="crumbs"><a href="../../index.html">Home</a> › <a href="../../roadmap.html">Roadmap</a> › Day ${d}</nav><h1>${E(l.title)}</h1><p class="muted">Day ${d} · about ${l.minutes} minutes</p><h2>Learning objectives</h2><ul>${l.obj.map(x => `<li>${E(x)}</li>`).join('')}</ul><h2>What is it?</h2>${l.explain}<h2>Syntax</h2>${ex(l.syntax, false)}<h2>Examples</h2>${l.examples.map(([n, c, r]) => `<h3>${E(n)}</h3>${ex(c, r !== false)}`).join('')}<h2>Common mistakes</h2><ul>${l.mistakes.map(m => `<li>${m}</li>`).join('')}</ul><h2>Exercise</h2><p>${E(l.exercise)}</p><p><a href="../../playground.html">Try it in the playground</a></p><h2>Knowledge check</h2><form class="quiz" data-day="${d}">${q}<button type="submit">Submit answers</button> <span class="score"></span></form><p><button class="btn" data-complete="${d}">Mark as complete</button> <span class="muted"></span></p><div class="pn">${nv}</div>`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'LearningResource', name: l.title, description: l.desc, educationalLevel: 'Beginner', inLanguage: 'en', isAccessibleForFree: true, url: url(lp(l)), timeRequired: `PT${l.minutes}M` },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', U + '/'], ['Roadmap', U + '/roadmap.html'], [l.title, url(lp(l))]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }];
  page(lp(l) + 'index.html', `${l.title} | Python Learning`, l.desc, body, { ld });
}

write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + built.map(p => `<url><loc>${url(p)}</loc><lastmod>${today}</lastmod></url>`).join('') + '</urlset>');
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /progress.html\nSitemap: ${U}/sitemap.xml\n`);
console.log(built.length, 'indexable pages');
