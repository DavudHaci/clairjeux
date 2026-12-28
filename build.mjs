import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { layout } from './src/layout.mjs';
import { pages } from './src/pages.mjs';
import { brands } from './src/brands.mjs';
const read = async f => JSON.parse(await readFile(new URL(f, import.meta.url)));
const at = f => new URL(f, import.meta.url);
// Vercel: Production = yayım, Preview = qaralama. Dəyişən yoxdursa dayan, yoxsa canlı sayta qaralama çıxardı
const vercel = process.argv.includes('--vercel');
if (vercel && !process.env.VERCEL_ENV) { console.error('VERCEL_ENV yoxdur: Vercel → Settings → Environment Variables → "Automatically expose System Environment Variables" seçimini aç'); process.exit(1); }
const prod = process.argv.includes('--prod') || (vercel && process.env.VERCEL_ENV === 'production');
const cfg = await read('./site.config.json');
// Naşirin şəxsi məlumatı git-ə düşməyən ayrıca fayldadır (.gitignore)
if (existsSync(at('./site.config.private.json'))) Object.assign(cfg.editor, (await read('./site.config.private.json')).editor);
// Vercel-də həmin fayl yoxdur: eyni JSON EDITOR_JSON mühit dəyişənindən oxunur
else if (process.env.EDITOR_JSON) Object.assign(cfg.editor, JSON.parse(process.env.EDITOR_JSON).editor);
const ops = (await read('./data/operators.json')).sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
const errors = [], warnings = [];
const todo = what => `<span class="todo">[À COMPLÉTER : ${what}]</span>`;
const frDate = s => new Date(s + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const req = { siteUrl: cfg.siteUrl, contracts: cfg.contracts, updateFrequency: cfg.updateFrequency, 'mail.provider': cfg.mail.provider, 'mail.transfers': cfg.mail.transfers, 'mail.safeguard': cfg.mail.safeguard, 'host.logRetention': cfg.host.logRetention, robotoBold: cfg.robotoBold };
for (const k of ['fullName', 'address', 'email']) req['editor.' + k] = cfg.editor[k];
for (const k of ['name', 'address', 'phone']) req['host.' + k] = cfg.host[k];
for (const [k, v] of Object.entries(req)) if (!v) errors.push(`${k} : boşdur`);
// Google ayrıca tələb etmir, yerli hüquq tələb edir: yayımı dayandırmır, yalnız xatırladır
if (!cfg.editor.phone) warnings.push('editor.phone : boşdur (Fransa LCEN qanunu naşirin telefonunu tələb edir)');
if (!cfg.govLogo) warnings.push('govLogo : boşdur (Fransanın 2023 reklam qaydası xəbərdarlıq lövhəsində Hökumət loqosu tələb edir)');
if (cfg.euRepresentative == null) warnings.push('euRepresentative : boşdur (GDPR 27; hüquqşünas lazım olmadığını təsdiqləyibsə "")');
if (cfg.capitalLinks == null) errors.push('capitalLinks : pay yoxdursa "", varsa fransızca izah');
if (cfg.siteUrl && !/^https:\/\/[^/]+$/.test(cfg.siteUrl)) errors.push('siteUrl : https://domen.com formatında, sonda / olmadan');
const contracts = cfg.contracts;
if (!Array.isArray(contracts) || !contracts.length) { console.error('contracts : saytda görünəcək müqaviləli operatorların id siyahısı olmalıdır, məsələn ["bwin"]'); process.exit(1); }
for (const id of contracts) if (!ops.some(o => o.id === id && o.cats.some(c => c === 'sport' || c === 'cercle'))) errors.push(`contracts : naməlum və ya uyğun olmayan operator ${id}`);
for (const o of ops) {
  const all = v => (v ? (typeof v === 'string' ? [v] : Object.values(v).filter(Boolean)) : []);
  for (const u of all(o.url)) if (!u.startsWith('https://') || !o.domains.some(d => new URL(u).hostname === d || new URL(u).hostname.endsWith('.' + d))) errors.push(`${o.id} : url https deyil və ya agréé domendə deyil`);
  for (const u of all(o.affiliateUrl)) if (!/^https:\/\/[^/\s]+\.[^/\s]+/.test(u) || !URL.canParse(u)) errors.push(`${o.id} : affiliateUrl https deyil`);
    else {
      const { hostname: h } = new URL(u), on = l => l.some(d => h === d || h.endsWith('.' + d));
      if (!on(o.domains) && !on(cfg.trackingHosts || [])) errors.push(`${o.id} : affiliateUrl domeni (${h}) nə operatorun lisenziyalı domenidir, nə də trackingHosts siyahısındadır`);
    }
  for (const f of ['url', 'affiliateUrl']) {
    if (o[f] && typeof o[f] === 'object') for (const k of Object.keys(o[f])) if (!['sport', 'cercle'].includes(k) || !o.cats.includes(k)) errors.push(`${o.id} : ${f} içində "${k}" bu operator üçün göstərilən kateqoriya deyil`);
  }
  if (all(o.affiliateUrl).length && !o.cats.some(c => c === 'sport' || c === 'cercle')) errors.push(`${o.id} : saytda göstərilmir, affiliateUrl ola bilməz`);
  if (all(o.affiliateUrl).length && !contracts.includes(o.id)) errors.push(`${o.id} : linki var, amma contracts siyahısında yoxdur`);
}
const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
for (const o of ops.filter(o => o.cats.some(c => c === 'sport' || c === 'cercle'))) {
  if (!Array.isArray(o.brand) || o.brand.length !== 2 || !o.brand.every(h => /^#[0-9a-f]{6}$/i.test(h))) { errors.push(`${o.id} : brand ["#fon", "#mətn"] formatında olmalıdır`); continue; }
  const [a, b] = o.brand.map(lum).sort((x, y) => y - x);
  if ((a + 0.05) / (b + 0.05) < 4.5) errors.push(`${o.id} : brand rənglərinin kontrastı 4.5-dən azdır`);
  const page = brands[o.id];
  if (!page) { console.error(`${o.id} : src/brands.mjs içində brend səhifəsi yoxdur`); process.exit(1); }
  if (page.alert && (o.url || o.affiliateUrl)) errors.push(`${o.id} : xəbərdarlığı (alert) olan operatora link qoymaq olmaz`);
  if ([...new Set(page.lic.map(l => l[0]))].sort().join() !== [...o.cats].sort().join()) errors.push(`${o.id} : brands.mjs lisenziyaları (lic) operatorun kateqoriyaları ilə uyğun gəlmir`);
  for (const [c, , , d] of page.lic) if (Date.UTC(+d.slice(0, 4) + 5, +d.slice(5, 7) - 1, +d.slice(8)) < Date.now()) errors.push(`${o.id} : ${c} lisenziyasının 5 ili bitib, brands.mjs-də yenilə`);
  if (o.logo && !existsSync(at(`./static/assets/logos/${o.logo}`))) errors.push(`static/assets/logos/${o.logo} tapılmadı`);
}
const visible = ops.filter(o => contracts.includes(o.id)), logos = visible.filter(o => o.logo).length;
if (logos && logos < visible.length) errors.push(`logo : ya bütün ${visible.length} operator üçün, ya da heç biri üçün (indi ${logos})`);
for (const f of [cfg.govLogo, cfg.robotoBold]) if (f && !existsSync(at(`./static/assets/${f}`))) errors.push(`static/assets/${f} tapılmadı`);
const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
for (const k of ['anjCheckedAt', 'updatedAt', 'policiesUpdatedAt']) if (!isDate(cfg[k]) || Date.parse(cfg[k]) > Date.now() + 864e5) errors.push(`${k} : düzgün tarix deyil (məsələn 2026-12-26)`);
const age = (Date.now() - Date.parse(cfg.anjCheckedAt)) / 864e5;
if (age > 30) errors.push(`ANJ yoxlaması ${Math.floor(age)} gün əvvəldir: npm run check, sonra anjCheckedAt-i yenilə`);
if (prod && errors.length) { console.error('YAYIM DAYANDIRILDI:\n- ' + errors.join('\n- ')); process.exit(1); }

const base = cfg.siteUrl || '';
await rm(at('./dist/'), { recursive: true, force: true });
await cp(at('./static/'), at('./dist/'), { recursive: true });
// Google: footer-də lisenziya sahibi və nömrəsi (brands.mjs-dən yığılır)
const LIC = { sport: 'paris sportifs', cercle: 'jeux de cercle' };
const licences = visible.map(o => `${o.name} : ${o.entity}, ${brands[o.id].lic.filter(l => LIC[l[0]]).map(l => `${LIC[l[0]]} ${l[1]}`).join(' et ')}.`);
const list = pages({ cfg, ops, frDate, todo });
for (const p of list) {
  const file = p.path.endsWith('/') ? `./dist${p.path}index.html` : `./dist${p.path}`;
  await mkdir(new URL('.', at(file)), { recursive: true });
  await writeFile(at(file), layout(p, { cfg, prod, base, frDate, licences }));
}
await writeFile(at('./dist/assets/brands.css'), visible.filter(o => o.brand).map(o => `.b-${o.id}{--b:${o.brand[0]};--f:${o.brand[1]}}`).join('\n') + '\n');
if (cfg.robotoBold) await writeFile(at('./dist/assets/roboto.css'), `@font-face{font-family:"Roboto Legal";src:url("/assets/${cfg.robotoBold}") format("woff2");font-weight:700;font-display:swap}\n`);
await writeFile(at('./dist/robots.txt'), prod ? `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
if (prod) await writeFile(at('./dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.filter(p => p.path !== '/404.html').map(p => `<url><loc>${base}${p.path}</loc><lastmod>${cfg.updatedAt}</lastmod></url>`).join('\n')}\n</urlset>\n`);
const H = { 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', 'Strict-Transport-Security': 'max-age=31536000' };
await writeFile(at('./dist/_headers'), '/*\n' + Object.entries(H).map(([k, v]) => `  ${k}: ${v}`).join('\n') + '\n');
await writeFile(at('./dist/.htaccess'), `ErrorDocument 404 /404.html\n<IfModule mod_headers.c>\n${Object.entries(H).map(([k, v]) => `Header always set ${k} "${v}"`).join('\n')}\n</IfModule>\n`);
console.log(`${list.length} səhifə quruldu (${prod ? 'yayım' : 'qaralama, noindex'})`);
if (warnings.length) console.log('Xəbərdarlıq:\n- ' + warnings.join('\n- '));
if (errors.length) console.log('Yayımdan əvvəl doldurulmalı:\n- ' + errors.join('\n- '));
