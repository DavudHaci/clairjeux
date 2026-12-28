// Compare data/operators.json aux deux pages de l'ANJ (domaines, exploitant, activités) et teste chaque lien sortant.
import { readFile } from 'node:fs/promises';
const ops = JSON.parse(await readFile(new URL('../data/operators.json', import.meta.url)));
import { brands } from '../src/brands.mjs';
const { contracts } = JSON.parse(await readFile(new URL('../site.config.json', import.meta.url)));
const headers = { 'user-agent': 'Mozilla/5.0', 'accept-language': 'fr-FR,fr;q=0.9' };
const ANJ = 'https://www.anj.fr/';
let bad = 0;
const fail = m => { bad++; console.log('XƏTA   ' + m); };
const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
const page = async p => {
  const r = await fetch(ANJ + p, { headers });
  if (!r.ok) { console.error(`ANJ səhifəsi açılmadı: ${p} (HTTP ${r.status})`); process.exit(1); }
  return flat((await r.text()).replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' '));
};
const list = await page('offre-de-jeu-et-marche/operateurs-agrees');
const contacts = await page('services-clients-des-operateurs-agrees');

const listed = new Set((list.slice(list.lastIndexOf('retrouvez ici la liste')).match(/\b[a-z0-9-]+\.fr\b/g) || []).filter(d => d !== 'anj.fr'));
const ours = new Set(ops.flatMap(o => o.domains));
if (listed.size < 10) { console.error('ANJ səhifəsinin quruluşu dəyişib: əl ilə yoxla'); process.exit(1); }
for (const d of ours) if (!listed.has(d)) fail(`${d} ANJ siyahısında yoxdur, saytdan çıxar`);
for (const d of listed) if (!ours.has(d)) fail(`${d} ANJ-də yenidir, sayta əlavə et`);

const official = list.slice(list.lastIndexOf('retrouvez ici la liste'));
const KEY = { sport: 'paris sportifs', hippique: 'paris hippiques', cercle: 'jeux de cercle' };
const SERVICE = { chat: /live chat/, 'e-mail': /\S@\S/, formulaire: /ormulaire/, téléphone: /telephone/, courrier: /courrier postal/, 'centre d’aide': /centre d.aide/ };
const parts = contacts.split(/noms? des? sites?|nom du site/);
for (const o of ops) {
  const i = parts.findIndex((p, n) => n && p.slice(0, 80).includes(o.domains[0]));
  if (i < 1) { fail(`${o.name}: ANJ əlaqə səhifəsində tapılmadı`); continue; }
  if (!parts[i - 1].slice(-160).includes(flat(o.entity))) fail(`${o.name}: hüquqi şəxs uyğun gəlmir (${o.entity})`);
  // Liste officielle : une société peut y regrouper plusieurs sites, donc on compare l'union des activités par société.
  const at = official.indexOf(flat(o.entity));
  if (at < 0) fail(`${o.name}: ${o.entity} rəsmi lisenziya siyahısında yoxdur`);
  else {
    const block = official.slice(at).split(/categories? ?:/)[1]?.slice(0, 90).split('nom d')[0] ?? '';
    const union = new Set(ops.filter(x => x.entity === o.entity).flatMap(x => x.cats));
    for (const [k, label] of Object.entries(KEY)) if (block.includes(label) !== union.has(k)) fail(`${o.name}: "${label}" rəsmi lisenziya siyahısı ilə uyğun gəlmir`);
  }
  const [cats, ...rest] = parts[i].split('service client');
  const service = rest.join(' ');
  for (const [, , u] of brands[o.id]?.contact || []) if (u?.startsWith('mailto:') && !service.includes(u.slice(7))) fail(`${o.name}: ${u.slice(7)} ANJ əlaqə səhifəsində yoxdur (src/brands.mjs)`);
  for (const [k, re] of Object.entries(SERVICE)) if (re.test(service) !== o.service.includes(k)) fail(`${o.name}: "${k}" əlaqə üsulu ANJ ilə uyğun gəlmir`);
  for (const [k, label] of Object.entries(KEY)) if (cats.includes(label) !== o.cats.includes(k)) fail(`${o.name}: "${label}" fəaliyyəti ANJ ilə uyğun gəlmir`);
}

const urls = v => (v ? (typeof v === 'string' ? [v] : Object.values(v).filter(Boolean)) : []);
await Promise.all(ops.filter(o => contracts.includes(o.id)).flatMap(o => [...urls(o.url).map(u => [o, u, false]), ...urls(o.affiliateUrl).map(u => [o, u, true]), ...(brands[o.id]?.contact || []).filter(c => c[2]?.startsWith('https')).map(c => [o, c[2], false])]).map(async ([o, u, paid]) => {
  if (!URL.canParse(u)) return fail(`${o.name}: ünvan düzgün deyil (${u})`);
  try {
    const r = await fetch(u, { headers, redirect: 'follow', signal: AbortSignal.timeout(20000) });
    const h = new URL(r.url).hostname;
    const guarded = [401, 403, 429, 451].includes(r.status);
    if (guarded && /error code: 10(00|14)|CNAME Cross-User Banned|DNS points to prohibited IP/i.test(await r.text())) return fail(`${o.name}: ${u} DNS xətası (Cloudflare 1000/1014)`);
    if (!o.domains.some(d => h === d || h.endsWith('.' + d))) return paid && guarded ? console.log(`BAXILMALI ${o.name}: ${h}, HTTP ${r.status}`) : fail(`${o.name}: ${u} -> ${h}, HTTP ${r.status}`);
    if (!r.ok && !guarded) return fail(`${o.name}: ${u} HTTP ${r.status}`);
    console.log(`${r.ok ? 'AÇILDI' : 'BAXILMALI'} ${o.name}: ${u} HTTP ${r.status}`);
  } catch (e) {
    const code = e.cause?.code || e.cause?.message || e.name;
    if (/ENOTFOUND|CERT|SELF_SIGNED|ALTNAME|UNABLE_TO|ERR_SSL|EPROTO/.test(code) || (paid && /redirect count|ECONNREFUSED/.test(code))) return fail(`${o.name}: ${u} (${code})`);
    console.log(`BAXILMALI ${o.name}: ${u} (${code})`);
  }
}));
console.log(bad ? `\n${bad} xəta` : `\nXəta yoxdur: ${ops.length} operator, ${ours.size} domen ANJ ilə uyğundur. "BAXILMALI" linkləri Fransadan aç.`);
process.exit(bad ? 1 : 0);
