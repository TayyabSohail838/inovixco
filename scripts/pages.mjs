// Writes the inner pages. Header, footer, form and cards are taken from index.html, so there is one copy of each.
import fs from 'node:fs'
import path from 'node:path'
import { services, values, team, projects } from './content.mjs'

// The site's public address. If it moves, change it here and in the head of index.html
const SITE = 'https://inovixco.vercel.app'
const ROOT = path.resolve(import.meta.dirname, '..')
const esc = s => s.replaceAll('&', '&amp;')
const attr = s => esc(s).replaceAll('"', '&quot;')

export function generate() {
  const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replaceAll('\r\n', '\n')
  const cut = (from, to, keep = true) => {
    const a = home.indexOf(from), b = home.indexOf(to, a)
    if (a < 0 || b < 0) throw new Error(`index.html no longer contains: ${from}`)
    return home.slice(a, keep ? b + to.length : b)
  }
  const arrow = '<i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></i>'
  const btn = (href, text, cls = '', more = '') => `<a class="btn ${cls}" href="${href}"${more}><span>${text}</span>${arrow}</a>`
  const out = 'target="_blank" rel="noopener"'
  const dots = (c, b, y) => `<canvas class="dots" data-y="${y}" data-color="${c}" data-base="${b}" aria-hidden="true"></canvas>`
  const pic = (p, sizes, lazy = true) => `<img src="/img/${p.img}.webp" srcset="/img/${p.img}-800.webp 800w, /img/${p.img}.webp 1400w" sizes="${sizes}" alt=""${lazy ? ' loading="lazy"' : ''} decoding="async">`

  // The full stop never wraps away from its word
  const end = s => esc(s).replace(/\S+$/, w => `<span class="nb">${w}<em class="dot">.</em></span>`)

  const hero = (label, lines, sub, extra = '') => `<section class="sheet dark hero page" id="top" data-head="dark">
${dots('62,212,177', '150,165,155', 0.26)}
<div class="hero-in wrap"><p class="label hero-label">${esc(label)}</p>
<h1 aria-label="${attr(lines.join(' '))}">${lines.map((l, i) => `<span class="h-line" aria-hidden="true"><span class="h-in">${i === lines.length - 1 ? end(l) : esc(l)}</span></span>`).join('')}</h1>
<p class="hero-sub">${esc(sub)}</p>${extra && `<div class="row hero-cta">${extra}</div>`}</div>
</section>`
  const closing = `<section class="sheet mint closing" data-head="mint">
${dots('17,22,18', '17,90,72', 0.18)}
<div class="wrap"><p class="label">Start a project</p><h2 class="split-t">Tell us what<br>slows you <span class="nb">down<em class="dot">.</em></span></h2><p class="fade lead">We'll tell you honestly whether software can fix it.</p><div class="fade">${btn('/contact', 'Start a project', 'black')}</div></div>
</section>`

  /* About */
  const about = hero('About', ['A small team that', 'treats your software', 'like our own'], 'We design, build and support custom software for growing businesses, with the same people from first call to launch and beyond.') + `
<section class="sheet light" data-head="light"><div class="wrap split"><p class="label">Our story</p><div>
<p class="statement">Started by builders, for businesses that need <em>more than a template.</em></p>
<div class="prose fade"><p>Inovix &amp; Co began with a simple observation: most growing businesses run on software that was built for someone else. Off-the-shelf tools get them started, then slowly start getting in the way.</p><p>We build the alternative: apps, web apps and products shaped around how a business works. We take published AI research and turn it into practical tools for homes, mills, classrooms and clinics.</p><p>We also follow forward deployed engineering. Our engineers join your team, on-site or online, and add AI to your industry or to the systems you already run. We call it <a href="/services#forward-deployed-ai"><u>Forward Deployed AI</u></a>.</p></div>
<dl class="facts fade"><div><dt>Live products</dt><dd>7</dd></div><div><dt>Industries</dt><dd>5</dd></div><div><dt>People</dt><dd>3</dd></div><div><dt>Years building software</dt><dd>2+</dd></div></dl></div></div></section>
<section class="sheet dark" data-head="dark"><div class="wrap"><p class="label">What we stand by</p><h2 class="split-t gap">Good software<br>starts with <span class="nb">listening<em class="dot">.</em></span></h2>
<div class="ways plain">${values.map(([t, d], i) => `<article class="flood"><p class="kind num">0${i + 1}</p><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></div></section>
<section class="sheet light" data-head="light"><div class="wrap"><p class="label">The team</p><h2 class="split-t gap">Three people<br>build everything <span class="nb">here<em class="dot">.</em></span></h2><p class="fade lead muted">The people you meet on day one are the people writing your code. We keep the team small on purpose.</p>
<div class="people">${team.map(([n, r]) => `<article class="flood"><span class="mono" aria-hidden="true">${n.split(' ').map(w => w[0]).join('')}</span><h3>${n}</h3><p>${r}</p></article>`).join('')}</div>
<div class="mission split"><p class="label">Our mission</p><p class="mid fade">To give every growing business software that fits it as well as it would fit a company ten times its size.</p></div></div></section>
${closing}`

  /* Services: names and tags come from the home page list */
  const list = [...cut('<ul class="srv">', '</ul>').matchAll(/<h3>(.*?)<\/h3><span class="tags">(.*?)<\/span><i/g)]
  if (list.length !== services.length) throw new Error('Service lists do not match')
  const svc = hero('Services', ['Eight services,', 'one small team'], "Apps, web apps, custom products and AI, designed around what your business needs instead of what's off the shelf.") + `
<section class="sheet light" data-head="light"><div class="wrap"><p class="label">What we do</p>
<div class="svcs">${services.map(([slug, text, used], i) => `<article id="${slug}"><span class="num">0${i + 1}</span><h2>${list[i][1].replace('<br>', ' ')}</h2><div class="fade"><p>${text}</p><div class="tags">${list[i][2]}</div>${used.length ? `<p class="used"><span class="small">See it in</span>${used.map(s => { const p = projects.find(p => p.slug === s); return `<a href="/portfolio/${s}">${p.name}</a>` }).join('')}</p>` : ''}</div></article>`).join('')}</div></div></section>
<section class="sheet dark how" data-head="dark"><div class="wrap"><p class="label">How we work</p><h2 class="split-t gap">Five steps, and you<br>see every <span class="nb">one<em class="dot">.</em></span></h2>
${cut('<div class="line">', '</ol>')}
<p class="sub"><span class="num">02</span>Ways to work together</p>
${cut('<div class="ways">', '</article></div>').replaceAll('href="#contact"', 'href="/contact"')}</div></section>
${closing}`

  /* Portfolio */
  // The Work page says more about each product than the home page does
  const cards = projects.reduce((h, p) => {
    const at = h.indexOf('</a>', h.indexOf(`href="/portfolio/${p.slug}"`))
    if (!h.includes(`href="/portfolio/${p.slug}"`)) throw new Error(`No card for ${p.slug}`)
    return `${h.slice(0, at)}<div class="more"><p>${esc(p.summary)}</p><ul>${p.points.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>${h.slice(at)}`
  }, cut('<div class="grid">', '\n', false))
  const work = hero('Work', ['Products we built', 'and still run'], 'Seven live products you can open and try, plus one prototype. Pick one to see the problem, what we built and how it works.') + `
<section class="sheet light work first" data-head="light"><div class="wrap"><h2 class="sr">All products</h2>${cards}</div></section>
${closing}`

  const study = (p, i) => {
    const next = projects[(i + 1) % projects.length]
    return hero(p.tags.join(' / '), [p.name], p.summary, (p.live ? btn(p.live, 'Open the live product', '', ` ${out}`) : '') + `<a class="tlink" href="/portfolio"><span>All work</span>${arrow}</a>`) + `
<section class="sheet light study" data-head="light"><div class="wrap">
<div class="shot">${pic(p, '92vw', false)}</div>
<dl class="meta fade"><div><dt>Made by</dt><dd>Inovix &amp; Co, in-house</dd></div><div><dt>Field</dt><dd>${p.tags[1]}</dd></div><div><dt>What we did</dt><dd>${p.work.join(', ')}</dd></div><div><dt>Status</dt><dd>${p.live ? 'Live' : 'Prototype'}</dd></div></dl>
<div class="split part"><p class="label">The problem</p><p class="mid fade">${p.problem}</p></div>
<div class="split part"><p class="label">What we built</p><p class="mid fade">${p.built}</p></div>
<div class="split part"><p class="label">What it does</p><ul class="feats">${p.points.map((t, k) => `<li class="flood"><span class="num">0${k + 1}</span><p>${t}</p></li>`).join('')}</ul></div>
</div></section>
<section class="sheet dark nextup" data-head="dark"><a href="/portfolio/${next.slug}" data-cursor="Next"><div class="wrap"><p class="label">Next project</p><h2>${end(next.name)}</h2><p>${next.summary}</p></div><div class="next-pic">${pic(next, '(max-width:900px) 92vw, 34vw')}</div></a></section>`
  }

  /* Contact */
  const contact = hero('Contact', ['Tell us about', 'your project'], "Share a few details and we'll get back to you to talk through ideas, timelines and budget.") + `
${cut('<section class="sheet mint contact"', '</section>')}
<section class="sheet light" data-head="light"><div class="wrap"><p class="label">Other ways to reach us</p>
<div class="info"><a class="flood" href="mailto:inovixco@gmail.com"><span class="small">Email</span><h3>inovixco@gmail.com</h3></a><a class="flood" href="tel:+923357704662"><span class="small">Phone</span><h3>+92 335 7704662</h3></a><a class="flood" href="https://www.linkedin.com/company/inovix-co/" ${out}><span class="small">LinkedIn</span><h3>inovix-co</h3></a><a class="flood" href="https://www.instagram.com/inovix.co" ${out}><span class="small">Instagram</span><h3>@inovix.co</h3></a></div>
<p class="fade muted where">We're in Faisalabad, Pakistan. We work with clients online, and on-site when a project needs it.</p></div></section>`

  const lost = hero('Page not found', ["This page isn't", 'here any more'], 'The address may have changed. Everything we make is one click away.', btn('/', 'Go to the home page') + `<a class="tlink" href="/portfolio"><span>See our work</span>${arrow}</a>`)

  const pages = [
    ['about', 'About', 'A small team in Faisalabad, Pakistan that designs, builds and supports custom AI and software for growing businesses.', about, '/about'],
    ['services', 'Services', 'Forward Deployed AI, agentic AI and chatbots, automation, apps, websites, custom products, UI/UX design and support from one small team.', svc, '/services'],
    ['portfolio', 'Work', 'Seven live products from Inovix & Co, plus one prototype, in energy, textiles, education, wellbeing and transport.', work, '/portfolio'],
    ['contact', 'Contact', "Tell Inovix & Co about your project. Share a few details and we'll get back to you.", contact, '/contact'],
    ...projects.map((p, i) => [`portfolio/${p.slug}`, p.name, p.summary, study(p, i), '/portfolio']),
    ['404', 'Page not found', 'This page could not be found.', lost, ''],
  ]
  for (const [file, title, desc, main, nav] of pages) {
    const at = home.indexOf('<main id="main">') + 16
    let html = home.slice(0, at) + '\n' + '@@MAIN@@' + '\n' + home.slice(home.indexOf('</main>'))
    html = html.replace(/<title>.*?<\/title>/, () => `<title>${esc(title)} | Inovix &amp; Co</title>`)
      .replace(/(name="description" content=")[^"]*/, (_, a) => a + attr(desc)).replace(/(og:title" content=")[^"]*/, (_, a) => a + attr(`${title} | Inovix & Co`)).replace(/(og:description" content=")[^"]*/, (_, a) => a + attr(desc))
      .replace('<!doctype html>', '<!doctype html>\n<!-- Written by scripts/pages.mjs. Edit scripts/content.mjs or index.html instead. -->')
      .replaceAll('href="#contact"', 'href="/contact"').replace('href="#top" aria-label="Inovix &amp; Co, back to top"', 'href="/" aria-label="Inovix &amp; Co, home"')
    const url = `${SITE}/${file}`
    html = file === '404' ? html.replace(/<meta property="og:url".*/, '<meta name="robots" content="noindex">') : html.replace(`og:url" content="${SITE}/"`, `og:url" content="${url}"`).replace(`canonical" href="${SITE}/"`, `canonical" href="${url}"`)
    if (nav) html = html.replace(/<nav id="nav".*?<\/nav>/, n => n.replace(`href="${nav}"`, `href="${nav}" aria-current="page"`))
    html = html.replace('@@MAIN@@', () => main)
    const to = path.join(ROOT, `${file}.html`)
    fs.mkdirSync(path.dirname(to), { recursive: true })
    if (!fs.existsSync(to) || fs.readFileSync(to, 'utf8') !== html) fs.writeFileSync(to, html)
  }
  const put = (f, s) => { const to = path.join(ROOT, 'public', f); if (!fs.existsSync(to) || fs.readFileSync(to, 'utf8') !== s) fs.writeFileSync(to, s) }
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...pages.map(([f]) => f).filter(f => f !== '404')].map(f => `<url><loc>${SITE}/${f}</loc></url>`).join('\n')}\n</urlset>\n`)
  put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
  return ['index.html', ...pages.map(([f]) => `${f}.html`)].map(f => path.join(ROOT, f))
}
