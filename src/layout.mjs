export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAV = [['/paris-sportifs/', 'Paris sportifs'], ['/poker/', 'Poker'], ['/operateurs/', 'Opérateurs'], ['/verifier-un-site/', 'Vérifier un site'], ['/guides/', 'Guides'], ['/jeu-responsable/', 'Jeu responsable']];
const FOOT = [['/fonctionnement-du-comparateur/', 'Fonctionnement du comparateur'], ['/a-propos/', 'À propos'], ['/contact/', 'Contact'], ['/mentions-legales/', 'Mentions légales'], ['/confidentialite/', 'Confidentialité et cookies'], ['/conditions/', 'Conditions d’utilisation'], ['/jeu-responsable/', 'Jeu responsable']];

// Espaces insécables françaises, uniquement dans le texte (ni balises, ni scripts).
export const nbsp = html => html.split(/(<script[\s\S]*?<\/script>|<[^>]+>)/).map((s, i) => i % 2 ? s : s
  .replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/(\d) (?=h\b)/g, '$1\u00a0')).join('');

export function layout(page, { cfg, prod, base, frDate, licences }) {
  const { path, title, desc, body, crumb, nav: section } = page;
  const nav = NAV.map(([h, t]) => `<li><a href="${h}"${path === h ? ' aria-current="page"' : section === h ? ' aria-current="true"' : ''}>${t}</a></li>`).join('');
  const index = prod && path !== '/404.html';
  return nbsp(`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${base}${path}">` : '<meta name="robots" content="noindex">'}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css">
<link rel="stylesheet" href="/assets/brands.css">
${cfg.robotoBold ? '<link rel="stylesheet" href="/assets/roboto.css">\n' : ''}<script src="/assets/app.js" type="module"></script>
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(cfg.siteName)}"><meta property="og:locale" content="fr_FR"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<div class="age"><div class="wrap"><b aria-hidden="true">-18</b><span>Contenu interdit aux moins de 18 ans. Les jeux d’argent sont interdits aux mineurs.</span></div></div>
<header class="top"><div class="wrap">
<a class="brand" href="/"><img src="/favicon.svg" alt="" width="37" height="37">${esc(cfg.siteName)}</a>
<nav aria-label="Navigation principale"><ul>${nav}</ul></nav>
</div></header>
<main id="contenu">
${crumb ? `<div class="wrap crumb"><a href="/">Accueil</a>${crumb.map(([h, t]) => ` / ${h ? `<a href="${h}">${t}</a>` : `<span aria-current="page">${t}</span>`}`).join('')}</div>` : ''}
${body}
</main>
<footer><div class="wrap">
<p class="statement">Tous les liens de ce site vers des sites de jeux mènent exclusivement à des opérateurs agréés en France par l’Autorité nationale des jeux (ANJ).</p>
<p>${esc(cfg.siteName)} est un site de comparaison. Il n’organise aucun jeu, ne prend aucun pari, n’encaisse aucun dépôt et n’est pas un site officiel de l’ANJ. Agréments relevés sur anj.fr le ${frDate(cfg.anjCheckedAt)}.</p>
<p class="licences">Titulaires et numéros d’agrément ANJ. ${licences.map(l => `<span>${esc(l)}</span>`).join(' ')}</p>
<ul>${FOOT.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
<p>Aide aux joueurs et à leurs proches : <a href="https://www.joueurs-info-service.fr/">joueurs-info-service.fr</a>, <a href="tel:+33974751313">09 74 75 13 13</a> (appel non surtaxé). Se faire interdire de jeux : <a href="https://interdictiondejeux.anj.fr/">interdictiondejeux.anj.fr</a>.</p>
</div></footer>
<a class="legal${cfg.govLogo ? ' has-gov' : ''}" href="https://www.joueurs-info-service.fr/"><span><span class="l1">LES JEUX D’ARGENT ET DE HASARD PEUVENT ÊTRE DANGEREUX : PERTES D’ARGENT, CONFLITS FAMILIAUX, ADDICTION…</span><span class="l2">RETROUVEZ NOS CONSEILS SUR JOUEURS-INFO-SERVICE.FR (09-74-75-13-13 - APPEL NON SURTAXÉ)</span></span>${cfg.govLogo ? `<span class="gov"><img src="/assets/${esc(cfg.govLogo)}" alt="Gouvernement"></span>` : ''}</a>
</body>
</html>
`);
}
