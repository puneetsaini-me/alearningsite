"""Pre-renders every lesson to static HTML (SEO), plus sitemap/robots/404. Run: python3 scripts/build.py"""
import json,html,os,shutil,datetime
C=json.load(open('data/curriculum.json'));S=C['site'];U=S['url'].rstrip('/');O='dist';E=html.escape
os.makedirs(O,exist_ok=True)
for d in('assets','js','workers'):shutil.copytree(d,f'{O}/{d}',dirs_exist_ok=True)
today=datetime.date.today().isoformat();built=[];L={l['day']:l for l in C['lessons']}
def url(p):return U+'/'+p.replace('index.html','')
def page(p,title,desc,body,noindex=False,ld=None):
    b='../'*p.count('/')
    nav=''.join(f'<a href="{b}{h}">{t}</a>' for h,t in[('index.html','Home'),('roadmap.html','Roadmap'),('playground.html','Playground'),('progress.html','Progress'),('contact.html','Contact')])
    j=''.join(f'<script type="application/ld+json">{json.dumps(x)}</script>' for x in(ld or[]))
    r='<meta name="robots" content="noindex">' if noindex else f'<link rel="canonical" href="{url(p)}">'
    h=f'''<!doctype html><html lang="en" data-base="{b}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)}</title><meta name="description" content="{E(desc)}">{r}<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="{url(p)}"><meta name="twitter:card" content="summary"><link rel="stylesheet" href="{b}assets/css/style.css">{j}</head><body><header><a class="logo" href="{b}index.html">Python Learning</a><nav>{nav}</nav></header><main>{body}</main><footer>Free Python course. Progress is saved in your browser only. <a href="{b}contact.html">Contact</a></footer><script type="module" src="{b}js/app.js"></script></body></html>'''
    os.makedirs(os.path.dirname(f'{O}/{p}') or O,exist_ok=True);open(f'{O}/{p}','w').write(h)
    if not noindex and p!='404.html':built.append(p)
def lp(l):return 'lessons/day-%02d-%s/'%(l['day'],l['slug'])
def ex(code,run=True):
    bar='<div class="bar"><button data-run>Run</button><button data-stop>Stop</button><button data-copy>Copy</button><a href="#" class="btn2" data-play>Open in playground</a></div><pre class="out" aria-live="polite"></pre>' if run else ''
    return f'<div class="ex"><pre><code>{E(code)}</code></pre>{bar}</div>'
W=['Week 1: Python Fundamentals','Week 2: Control Flow and Data Structures','Week 3: Functions and Practical Python','Week 4: OOP and Real-World Projects']
def roadmap_items(b):
    o=''
    for i,t in enumerate(C['titles']):
        if i%7==0 and i<28:o+=f'<h2>{W[i//7]}</h2>'
        d=i+1;l=L.get(d);a=f'<a href="{b}{lp(l)}">{E(t)}</a>' if l else f'{E(t)} <em class="muted">(lesson coming soon)</em>'
        o+=f'<div class="row" data-day="{d}"><span class="n">Day {d}</span><span>{a}</span><span class="st muted"></span></div>'
    return o
ldc={"@context":"https://schema.org","@type":"Course","name":"30-Day Python Course for Beginners","description":"Learn Python from scratch with lessons, exercises and quizzes that run in your browser.","provider":{"@type":"Organization","name":S['name'],"url":U},"isAccessibleForFree":True}
page('index.html','Learn Python Online Free: 30-Day Beginner Course',"A practical 30-day roadmap to learn Python from scratch with lessons, in-browser coding exercises, quizzes and projects. No install needed.",
f'<section class="hero"><h1>Learn Python, One Day at a Time.</h1><p>A practical 30-day roadmap to learn Python from scratch through lessons, coding exercises, quizzes and projects.</p><p><a class="btn" href="{lp(C["lessons"][0])}">Start Learning</a> <a class="btn2" href="roadmap.html">Explore Roadmap</a></p></section><section id="stats" class="grid"></section><section><h2>Course roadmap</h2>{roadmap_items("")}</section>',ld=[ldc])
page('roadmap.html','Python Learning Roadmap: 30 Days from Zero to Projects','See the full 30-day Python roadmap: fundamentals, data structures, functions and object-oriented Python.',f'<h1>Python Learning Roadmap</h1><div class="bar"><button data-f="all">All</button><button data-f="todo">Not started</button><button data-f="done">Completed</button></div>{roadmap_items("")}',ld=[ldc])
page('playground.html','Online Python Playground: Run Python in Your Browser','Write and run real Python code in your browser with Pyodide. Nothing is uploaded to a server.','<h1>Python Playground</h1><p class="muted">Runs locally with Pyodide. Packages needing native extensions may not work. <code>input()</code> is not supported yet.</p><div class="ex"><textarea id="code" spellcheck="false" aria-label="Python code">print("Hello, Python!")</textarea><div class="bar"><button data-run>Run</button><button data-stop>Stop</button><button data-copy>Copy</button><button id="clear">Clear</button></div><pre class="out"></pre></div>')
page('progress.html','Your Progress','Your local learning progress.','<h1>Your Progress</h1><div id="stats" class="grid"></div><p><button id="export">Export progress (JSON)</button> <button id="reset">Reset all progress</button></p>',noindex=True)
bk=f'<a class="btn" href="{S["booking_url"]}" target="_blank" rel="noopener noreferrer">Book a 1:1 session</a>' if S['booking_url'] else '<span class="muted">Booking opens soon.</span>'
page('contact.html','Contact & Support','Get in touch about Python Learning or support the project.',f'<p><a href="index.html">← All tools</a></p><h1>Contact &amp; Support</h1><p class="muted">Get in touch or support the project</p><h2>Contact</h2><p>Questions, bug reports, or a tool you would like to see here? Email me:</p><p><a class="btn2" href="mailto:{S["email"]}">{S["email"]}</a></p><h2>Work with me</h2><p>Need personal help? Book a 1:1 session with me for mock interviews (coding and system design), resume review, career guidance, salary negotiation or mentorship.</p><p>{bk}</p><h2>Support this project</h2><p>Every tool is free. If it saved you some time, you can buy me a coffee.</p><p><a class="btn" href="{S["coffee"]}" target="_blank" rel="noopener noreferrer">☕ Buy me a coffee</a></p>')
page('404.html','Page not found','Page not found.',f'<h1>Page not found</h1><p><a href="{U}/">Back to home</a></p>',noindex=True)
for l in C['lessons']:
    d=l['day'];q=''
    for i,(t,o,a,w) in enumerate(l['quiz']):
        q+=f'<fieldset data-a="{a}"><legend>{i+1}. {E(t)}</legend>'+''.join(f'<label><input type="radio" name="q{i}" value="{j}"> {E(x)}</label>' for j,x in enumerate(o))+f'<p class="why muted" hidden>{E(w)}</p></fieldset>'
    nv=''.join('<a href="../../%s">%sDay %d: %s%s</a>'%(lp(L[k]),'← ' if k<d else '',k,E(L[k]['title'].split(':')[0]),' →' if k>d else '') for k in(d-1,d+1) if k in L)
    body=(f'<nav class="crumbs"><a href="../../index.html">Home</a> › <a href="../../roadmap.html">Roadmap</a> › Day {d}</nav><h1>{E(l["title"])}</h1><p class="muted">Day {d} · about {l["minutes"]} minutes</p><h2>Learning objectives</h2><ul>'
     +''.join(f'<li>{E(x)}</li>' for x in l['obj'])+f'</ul><h2>What is it?</h2>{l["explain"]}<h2>Syntax</h2>{ex(l["syntax"],False)}<h2>Examples</h2>'
     +''.join(f'<h3>{E(n)}</h3>{ex(c)}' for n,c in l['examples'])+'<h2>Common mistakes</h2><ul>'+''.join(f'<li>{m}</li>' for m in l['mistakes'])
     +f'</ul><h2>Exercise</h2><p>{E(l["exercise"])}</p><p><a href="../../playground.html">Try it in the playground</a></p><h2>Knowledge check</h2><form class="quiz" data-day="{d}">{q}<button type="submit">Submit answers</button> <span class="score"></span></form><p><button class="btn" data-complete="{d}">Mark as complete</button> <span class="muted"></span></p><div class="pn">{nv}</div>')
    ld=[{"@context":"https://schema.org","@type":"LearningResource","name":l['title'],"description":l['desc'],"educationalLevel":"Beginner","inLanguage":"en","isAccessibleForFree":True,"url":url(lp(l)),"timeRequired":f"PT{l['minutes']}M"},{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":u} for i,(n,u) in enumerate([("Home",U+'/'),("Roadmap",U+'/roadmap.html'),(l['title'],url(lp(l)))])]}]
    page(lp(l)+'index.html',l['title']+' | Python Learning',l['desc'],body,ld=ld)
open(f'{O}/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{url(p)}</loc><lastmod>{today}</lastmod></url>' for p in built)+'</urlset>')
open(f'{O}/robots.txt','w').write(f'User-agent: *\nAllow: /\nDisallow: /progress.html\nSitemap: {U}/sitemap.xml\n')
print(len(built),'indexable pages')
