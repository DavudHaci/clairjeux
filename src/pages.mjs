import { esc } from './layout.mjs';
import { brands, pdf } from './brands.mjs';
const CAT = { sport: 'Paris sportifs', hippique: 'Paris hippiques', cercle: 'Jeux de cercle (poker)' };
const ANJ = 'https://anj.fr/offre-de-jeu-et-marche/operateurs-agrees';

export function pages({ cfg, ops, frDate, todo }) {
  const date = frDate(cfg.anjCheckedAt), upd = frDate(cfg.policiesUpdatedAt);
  const val = (v, what) => (v ? esc(v) : todo(what));
  const link = (v, cat) => (v && typeof v === 'object' ? v[cat] : v);
  const names = l => l.map(o => o.name).join(', ');
  const paid = ops.filter(o => typeof o.affiliateUrl === 'string' ? o.affiliateUrl : Object.values(o.affiliateUrl || {}).some(Boolean));
  // Seuls les opérateurs sous contrat (cfg.contracts) sont présentés. Les autres ne servent qu'au vérificateur d'adresse.
  const eligible = ops.filter(o => o.cats.includes('sport') || o.cats.includes('cercle'));
  const shown = eligible.filter(o => cfg.contracts.includes(o.id));
  const others = eligible.length - shown.length;
  const unpaid = shown.filter(o => !paid.includes(o));
  const contractText = `L’éditeur a conclu un contrat d’affiliation avec chacun des opérateurs présentés : ${esc(names(shown))}. Les marques agréées qui ne sont pas couvertes par un contrat ne sont pas présentées.`;
  const payText = paid.length
    ? `L’éditeur perçoit une commission lorsqu’un joueur s’inscrit chez un opérateur après avoir suivi un lien portant la mention « Annonce » (${esc(names(paid))}).${unpaid.length ? ` À ce jour, le lien vers ${esc(names(unpaid))} n’est pas rémunéré.` : ''}`
    : 'Les contrats prévoient une commission à l’inscription. À ce jour, aucun lien vers un opérateur n’est rémunéré ; les liens concernés porteront la mention « Annonce ».';
  const orderText = 'L’ordre d’affichage est alphabétique. Aucune rémunération ne permet d’être affiché plus haut.';

  const goLink = (o, cat, label = `Aller sur ${o.name}`) => {
    const ad = link(o.affiliateUrl, cat), href = ad || link(o.url, cat);
    if (!href || brands[o.id]?.alert) return `<span class="ad">${esc(o.note || 'Lien indisponible')}</span>`;
    return `${o.catAlert?.[cat] ? `<span class="ad">${esc(o.catAlert[cat])}</span>` : ''}${ad ? '<span class="ad"><strong>Annonce</strong> : lien rémunéré, sans effet sur l’ordre</span>' : ''}<a class="go" href="${esc(href)}" rel="${ad ? 'sponsored ' : ''}nofollow noopener" target="_blank" aria-label="${esc(label)}, ${esc(o.domains[0])} (${ad ? 'annonce, ' : ''}nouvel onglet)">${esc(label)} <span aria-hidden="true">↗</span></a>`;
  };

  // catNote : une activité agréée pour l’exploitant mais proposée sur une autre adresse
  const catLabel = (o, c, names) => names[c] + (o.catNote?.[c] ? ` (${esc(o.catNote[c])})` : '');
  const mark = o => o.logo ? `<img src="/assets/logos/${esc(o.logo)}" alt="${esc(o.name)}">` : `<span class="mark">${esc(o.name)}</span>`;
  const brandUrl = o => `/operateurs/${o.id}/`;
  // Accueil : une carte par marque, toutes de même taille. Le nom ouvre la fiche, le bouton ouvre le site (ou le lien « Annonce »).
  const homeCat = o => ['sport', 'cercle'].find(c => o.cats.includes(c) && link(o.affiliateUrl, c)) || ['sport', 'cercle'].find(c => o.cats.includes(c));
  const wall = list => `<ul class="wall">${list.map(o => `<li class="tile"><a class="name b-${o.id}${o.logo ? ' has-logo' : ''}" href="${brandUrl(o)}">${mark(o)}<span class="more">Voir la fiche</span></a><p class="info"><span class="tags">${brands[o.id].alert ? 'En liquidation' : [o.cats.includes('sport') && 'Sport', o.cats.includes('cercle') && 'Poker'].filter(Boolean).join(', ')}</span><span class="entity">${esc(o.entity)}</span>${o.homeNote ? `<span class="caution">${esc(o.homeNote)}</span>` : ''}</p><div class="act">${goLink(o, homeCat(o))}</div></li>`).join('')}<li class="tile other"><a class="name" href="#verifier"><span class="mark">Autre site ?</span></a><p class="info"><span class="tags">Vérifier</span><span class="entity">Contrôlez une adresse dans la liste de l’ANJ</span></p><div class="act"><a class="go" href="#verifier">Vérifier un site</a></div></li></ul>`;
  const relation = (list, cat) => {
    const p = paid.filter(o => list.includes(o) && (!cat || link(o.affiliateUrl, cat)));
    return p.length ? `L’éditeur perçoit une commission lorsqu’un joueur s’inscrit après avoir suivi un lien « Annonce » de ce site (${esc(names(p))}).` : 'Aucun lien de cette liste n’est rémunéré à ce jour.';
  };
  const HOW = '<a href="/fonctionnement-du-comparateur/">Comment fonctionne ce comparateur</a>';
  const summary = list => `Cette liste n’est pas exhaustive : elle présente, par ordre alphabétique, les ${list.length} opérateurs agréés par l’ANJ avec lesquels l’éditeur a un contrat d’affiliation. Le référencement est donc payant. ${relation(list)} ${HOW}`;
  const listHead = (h1, cat) => {
    const list = shown.filter(o => o.cats.includes(cat)), rest = ops.filter(o => o.cats.includes(cat)).length - list.length, noun = cat === 'sport' ? 'paris sportifs' : 'jeux de cercle, dont le poker';
    return `<section class="hero"><div class="wrap"><h1>${list.length} ${h1}</h1><div class="facts">
<p><strong>Classement :</strong> ordre alphabétique du nom du site. Ce n’est pas un classement de qualité.</p>
<p><strong>Étendue :</strong> liste non exhaustive de ${list.length} sites. Au ${date}, l’ANJ indique ${rest} autres marques agréées pour les ${noun}, que nous ne présentons pas : <a href="${ANJ}">liste officielle</a>.</p>
<p><strong>Référencement payant :</strong> seuls figurent des opérateurs agréés avec lesquels l’éditeur a un contrat d’affiliation rémunéré. ${relation(list, cat)}${paid.length ? ' La rémunération n’influence pas l’ordre.' : ''} ${HOW}</p>
</div></div></section>`;
  };

  const register = cat => {
    const list = shown.filter(o => o.cats.includes(cat));
    return `
<table class="register" role="table"><caption id="count" aria-live="polite">${list.length} sites présentés</caption>
<thead role="rowgroup"><tr role="row"><th scope="col">Site et exploitant</th><th scope="col">Adresse agréée</th><th scope="col">Activités agréées</th><th scope="col">Service client</th><th scope="col">Lien</th></tr></thead>
<tbody role="rowgroup">${list.map(o => `
<tr role="row" id="${o.id}"><th scope="row" role="rowheader" class="b-${o.id}${o.logo ? ' has-logo' : ''}"><a href="${brandUrl(o)}" aria-label="${esc(o.name)}, voir la fiche">${mark(o)}</a><span class="entity">${esc(o.entity)}</span><span class="more" aria-hidden="true">Voir la fiche</span></th>
<td role="cell" data-l="Adresse agréée"><span class="dom">${esc(o.domains[0])}</span></td>
<td role="cell" data-l="Activités agréées">${o.cats.map(c => catLabel(o, c, { sport: 'Sport', hippique: 'Hippique', cercle: 'Poker' })).join(', ')}</td>
<td role="cell" data-l="Service client">${esc(o.service.join(', '))}</td>
<td role="cell">${goLink(o, cat)}</td></tr>`).join('')}
</tbody></table>
<p class="note">Sources : <a href="${ANJ}">liste des opérateurs agréés</a> et <a href="https://anj.fr/services-clients-des-operateurs-agrees">services clients des opérateurs</a>, ANJ, relevées le ${date}. La colonne « Service client » reprend les moyens de contact publiés par l’ANJ ; un opérateur peut en proposer d’autres.</p>`;
  };

  const checker = `<form id="checker" class="checker" novalidate>
<label for="domain">Adresse du site à vérifier</label>
<div class="field"><input type="text" id="domain" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="exemple.fr"><button type="submit">Vérifier</button></div>
<div id="checker-result" class="result" role="status"></div>
<noscript><p>Cet outil a besoin de JavaScript. Vous pouvez chercher l’adresse dans la <a href="${ANJ}">liste de l’ANJ</a>.</p></noscript>
<p class="note">Recherche dans la liste de l’ANJ relevée le ${date}. La saisie reste dans votre navigateur. <a href="${ANJ}">Consulter la liste officielle</a></p>
</form>
<script type="application/json" id="registre">${JSON.stringify({ date, sites: ops.flatMap(o => {
    // domainCats : adresses dont l’agrément ne couvre qu’une partie des activités de l’exploitant
    const dc = o.domainCats || {}, site = (domains, cats) => ({ entity: o.entity, domains, cats: cats.map(c => catLabel(o, c, CAT).toLowerCase()), warn: brands[o.id]?.alert ? 1 : undefined });
    return [site(o.domains.filter(d => !dc[d]), o.cats), ...Object.entries(dc).map(([d, c]) => site([d], c))];
  }) }).replace(/</g, '\\u003c')}</script>`;

  // Une page par marque, même structure pour toutes. Contenu : src/brands.mjs
  const short = { sport: 'Paris sportifs', hippique: 'Paris hippiques', cercle: 'Poker et jeux de cercle' };
  const plus5 = d => new Date(Date.UTC(+d.slice(0, 4) + 5, +d.slice(5, 7) - 1, 1)).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const relText = o => paid.includes(o)
    ? `Lien rémunéré : l’éditeur perçoit une commission si vous vous inscrivez chez ${esc(o.name)} après avoir suivi un lien « Annonce ».`
    : `L’éditeur a un contrat d’affiliation avec ${esc(o.name)} (commission à l’inscription) ; ce lien n’est pas rémunéré à ce jour.`;
  const goLinks = o => {
    const cats = ['sport', 'cercle'].filter(c => o.cats.includes(c));
    const target = c => link(o.affiliateUrl, c) || link(o.url, c);
    return new Set(cats.map(target)).size > 1 ? cats.map(c => `<div>${goLink(o, c, `${o.name} : ${c === 'sport' ? 'paris sportifs' : 'poker'}`)}</div>`).join('') : `<div>${goLink(o, cats[0])}</div>`;
  };
  const and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0];
  const brandPage = (o, i) => {
    const b = brands[o.id], prev = shown[i - 1], next = shown[i + 1];
    const same = shown.filter(x => b.same?.includes(x.id));
    const first = b.lic.map(l => l[2] || l[3]).sort()[0];
    return { path: brandUrl(o), nav: '/operateurs/', crumb: [['/operateurs/', 'Opérateurs'], [null, esc(o.name)]],
      title: b.alert ? `${o.name} : société en liquidation judiciaire` : `${o.name} en France : société, agréments et contacts`,
      desc: b.alert ? `La société qui exploite ${o.name} est en liquidation judiciaire : ce qu’il faut savoir, dates du jugement et contact du liquidateur.` : `${o.name} : ${o.entity}, activités agréées par l’ANJ, numéros d’agrément, histoire de la marque et moyens de contact.`,
      body: `<section class="brand-head b-${o.id}"><div class="wrap"><div><h1>${esc(o.name)}</h1><p class="lead">${b.tagline}</p></div>
<div class="cta"><p>Page éditée par ${esc(cfg.siteName)} : ce n’est ni le site officiel ni le service client ${/^[AEIOU]/.test(o.name) ? 'd’' : 'de '}${esc(o.name)}.</p><p>${relText(o)}</p>${goLinks(o)}</div></div></section>
<div class="wrap brand-body">
${b.alert ? `<p class="alert"><strong>À savoir avant tout.</strong> ${b.alert}</p>` : ''}
<div class="side"><aside class="card" aria-label="En bref"><dl>
<div><dt>Exploitant</dt><dd>${esc(o.entity)}</dd></div>
<div><dt>Groupe</dt><dd>${b.group}</dd></div>
<div><dt>Siège</dt><dd>${b.seat}</dd></div>
<div><dt>Adresse${o.domains.length > 1 ? 's' : ''} agréée${o.domains.length > 1 ? 's' : ''}</dt><dd>${o.domains.map(d => `<span class="dom">${esc(d)}</span>`).join('<br>')}</dd></div>
<div><dt>Activités agréées</dt><dd>${o.cats.map(c => catLabel(o, c, short)).join('<br>')}</dd></div>
<div><dt>Premier agrément de l’exploitant</dt><dd>${frDate(first)}</dd></div>
</dl></aside></div>
<div class="prose">
<h2>Qui est derrière ${esc(o.name)} ?</h2>${b.intro.map(t => `<p>${t}</p>`).join('')}
${b.extra ? `<h2>${b.extra[0]}</h2><p>${b.extra[1]}</p>` : ''}
${b.sport ? `<h2>Paris sportifs</h2><p>${b.sport}</p>` : ''}
${b.cercle ? `<h2>Poker</h2><p>${b.cercle}</p>` : ''}
<h2>Dates à retenir</h2><dl class="dates">${b.time.map(([d, t]) => `<div><dt>${d}</dt><dd>${t}</dd></div>`).join('')}</dl>
<h2>Agréments</h2>
<p>${o.cats.length > 1 ? 'Chaque activité a son propre agrément.' : 'Une seule activité est agréée.'} Un agrément est délivré pour cinq ans. Il peut être renouvelé, mais pas cédé à une autre société.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Agréments de ${esc(o.name)}"><table class="example lic stack" role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Activité et numéro</th><th scope="col" role="columnheader">En vigueur depuis</th><th scope="col" role="columnheader">Échéance</th><th scope="col" role="columnheader">Décision (PDF)</th></tr></thead><tbody role="rowgroup">${b.lic.map(([c, n, , d, dec, f]) => `<tr role="row"><th scope="row" role="rowheader">${short[c]}<span class="dom">${n}</span></th><td role="cell" data-l="En vigueur depuis">${frDate(d)}</td><td role="cell" data-l="Échéance">${plus5(d)}</td><td role="cell" data-l="Décision (PDF)"><a href="${pdf(f)}" aria-label="Décision n° ${dec} (PDF, anj.fr)">n° ${dec}</a></td></tr>`).join('')}</tbody></table></div>
<h2>${b.alert ? 'Contacts' : 'Joindre le service client'}</h2><dl class="dates">${b.contact.map(([k, t, u]) => `<div><dt>${k}</dt><dd>${u ? `<a href="${esc(u)}"${/^https/.test(u) ? ' rel="nofollow noopener" target="_blank"' : ''}>${esc(t)}</a>` : esc(t)}</dd></div>`).join('')}</dl>
<p class="note">${b.alert ? 'E-mail publié par l’ANJ. Coordonnées du liquidateur publiées au BODACC.' : 'Moyens de contact publiés par l’ANJ ; l’opérateur peut en proposer d’autres.'}</p>
${b.alert ? '' : `<h2>Avant d’ouvrir un compte</h2>
<ul><li>Vérifiez que l’adresse affichée par votre navigateur est bien <span class="dom">${esc(o.domains[0])}</span>.</li><li>Lisez les conditions de retrait et le règlement des offres : nous ne publions pas les bonus, car ils changent souvent.</li><li>Fixez vos <a href="/guides/limites-de-jeu/">limites de dépôt et de mise</a> avant de jouer.</li><li>En cas de litige, suivez les étapes de notre guide <a href="/guides/choisir-un-site-agree/">Choisir un site agréé</a>.</li></ul>`}
${same.length ? `<h2>Marques liées</h2><p>${b.sameWhy || 'La même société exploite aussi'} ${and(same.map(x => `<a href="${brandUrl(x)}">${esc(x.name)}</a>`))}.</p>` : ''}
<h2>Sources</h2><ul class="src"><li><a href="${ANJ}">Liste des opérateurs agréés</a> et <a href="https://anj.fr/services-clients-des-operateurs-agrees">services clients</a>, ANJ, relevées le ${date}</li>${b.src.map(([t, u]) => `<li>${u ? `<a href="${esc(u)}">${esc(t)}</a>` : esc(t)}</li>`).join('')}</ul>
<p class="note">Page rédigée à partir de ces sources, sans test du site. Aucun opérateur n’a relu ni validé ce texte. Une erreur ? <a href="/contact/">Écrivez-nous</a>.</p>
</div>
<nav class="pager" aria-label="Autres opérateurs">${prev ? `<a href="${brandUrl(prev)}"><span>Précédent</span>${esc(prev.name)}</a>` : '<span></span>'}<a href="/operateurs/"><span>Tous</span>Les ${shown.length} opérateurs</a>${next ? `<a href="${brandUrl(next)}"><span>Suivant</span>${esc(next.name)}</a>` : '<span></span>'}</nav>
</div>` };
  };

  const head = (h1, lead) => `<div class="wrap page-head"><h1>${h1}</h1><p class="lead">${lead}</p></div>`;
  const text = html => `<div class="wrap"><div class="prose">${html}</div></div>`;
  const G = [['/guides/lire-une-cote/', 'Lire une cote et calculer la marge', 'Convertir une cote en probabilité et voir ce que l’opérateur garde en moyenne.'],
    ['/guides/cote-du-pot/', 'La cote du pot au poker', 'Savoir quelle équité il faut pour suivre une mise, calcul à l’appui.'],
    ['/guides/choisir-un-site-agree/', 'Choisir un site agréé', 'Les points à lire avant d’ouvrir un compte, et que faire en cas de litige.'],
    ['/guides/limites-de-jeu/', 'Régler ses limites de jeu', 'Dépôts, mises, temps de jeu : ce que l’opérateur doit vous demander.']];
  const guideList = `<ul class="guides">${G.map(([h, t, d]) => `<li><a href="${h}">${t}</a><p>${d}</p></li>`).join('')}</ul>`;
  const gc = t => [['/guides/', 'Guides'], [null, t]];

  return [
{ path: '/', title: `${cfg.siteName} : sites de paris sportifs et de poker agréés en France`, desc: `Vérifiez si un site de paris sportifs ou de poker est agréé par l’ANJ et comparez ${shown.length} opérateurs agréés en France.`,
  body: `<section class="hero"><div class="wrap"><h1>Paris sportifs et poker : ${shown.length} sites agréés en France</h1>
<p class="lead">${summary(shown)}</p>
${wall(shown)}
<p class="private">Le nom d’une marque ouvre sa fiche : exploitant, agréments et contacts. Le bouton « Aller sur » ouvre le site de l’opérateur.<br>Site privé : ${esc(cfg.siteName)} n’est ni l’Autorité nationale des jeux (ANJ) ni un service de l’État.</p></div></section>
<section class="band" id="verifier"><div class="wrap"><div><h2>Le site que vous cherchez n’est pas dans la liste ?</h2><p>Il peut être agréé sans figurer ici : nous ne présentons que ${shown.length} opérateurs, alors que l’ANJ en agrée d’autres. En ligne, seuls les opérateurs agréés par l’ANJ peuvent proposer des paris sportifs ou du poker. Vérifiez l’adresse avant d’ouvrir un compte.</p></div>${checker}</div></section>
<div class="wrap"><h2>Comparer ces ${shown.length} sites</h2>
<p class="prose">Pour chaque site : la société qui l’exploite, ses activités agréées et les moyens de joindre son service client. ${orderText}</p>
<div class="pair">
<div><h3><a href="/paris-sportifs/">Paris sportifs</a></h3><p>${shown.filter(o => o.cats.includes('sport')).length} sites agréés présentés : adresse, activités et service client.</p></div>
<div><h3><a href="/poker/">Poker</a></h3><p>${shown.filter(o => o.cats.includes('cercle')).length} sites agréés présentés pour les jeux de cercle, la catégorie juridique dont relève le poker en ligne.</p></div>
</div>
<h2>Et le casino en ligne ?</h2>
<p class="prose">Les agréments de l’ANJ portent sur trois activités en ligne : les paris sportifs, les paris hippiques et les jeux de cercle. Aucun ne couvre les machines à sous, la roulette ou le blackjack en ligne. Un site qui en propose à des joueurs en France le fait donc sans agrément, et nous n’y renvoyons jamais.</p>
<h2>Comprendre avant de parier</h2>${guideList}
<h2>Qui paie ce site ?</h2><div class="prose"><p>${contractText}</p><p>${payText}</p></div></div>` },

{ path: '/paris-sportifs/', crumb: [[null, 'Paris sportifs']], title: `${shown.filter(o => o.cats.includes('sport')).length} sites de paris sportifs agréés ANJ : comparatif`, desc: `${esc(names(shown.filter(o => o.cats.includes('sport'))))} : exploitant, activités agréées par l’ANJ et service client, par ordre alphabétique. Liste non exhaustive.`,
  body: `${listHead('sites de paris sportifs agréés en France', 'sport')}<div class="wrap">${register('sport')}
<div class="prose"><h2>Ce que ce tableau ne dit pas</h2><p>Nous n’attribuons ni note ni étoile, et nous ne publions pas les montants des bonus : ils changent souvent et dépendent de conditions que seul le règlement de l’opérateur fixe. Lisez ce règlement avant d’accepter une offre, en particulier les conditions de mise et de retrait.</p>
<p>Les cotes varient d’un match à l’autre et d’un site à l’autre. Pour comparer deux sites sur une même rencontre, relevez leurs cotes au même moment et utilisez notre <a href="/guides/lire-une-cote/">calculateur de marge</a>.</p>
<h2>Prix du service</h2><p>Le montant misé est choisi par le joueur. Vérifiez dans les conditions de l’opérateur les éventuels frais, montants minimaux et délais liés aux dépôts et aux retraits.</p>
<p>En moyenne, parier fait perdre de l’argent, puisque les cotes intègrent une marge. <a href="/jeu-responsable/">Garder le contrôle de son jeu</a></p></div></div>` },

{ path: '/poker/', crumb: [[null, 'Poker']], title: `${shown.filter(o => o.cats.includes('cercle')).length} sites de poker agréés ANJ : comparatif`, desc: `${esc(names(shown.filter(o => o.cats.includes('cercle'))))} : sites agréés par l’ANJ pour les jeux de cercle, dont le poker. Exploitant, activités et service client. Liste non exhaustive.`,
  body: `${listHead('sites de poker agréés en France', 'cercle')}<div class="wrap">${register('cercle')}
<div class="prose"><h2>Agrément et offre réelle</h2><p>L’agrément autorise un opérateur à proposer des jeux de cercle. Il ne garantit pas que ses tables soient ouvertes ni quels formats y sont proposés. Regardez sur le site de l’opérateur les variantes, les limites et les tournois disponibles.</p>
<h2>Ce que le poker coûte</h2><p>Vous jouez contre d’autres joueurs, mais la salle se rémunère. En parties d’argent, elle prélève une part de chaque pot, appelée commission ou <span lang="en">rake</span>. En tournoi, elle ajoute des frais au droit d’entrée. Ces montants figurent dans les conditions de chaque salle : comparez-les pour la limite à laquelle vous jouez.</p>
<h2>Une limite de temps obligatoire</h2><p>Avant votre première mise, l’opérateur doit vous demander de fixer une durée de jeu maximale par période de sept jours. <a href="/guides/limites-de-jeu/">Comment régler ses limites</a></p></div></div>` },

{ path: '/operateurs/', crumb: [[null, 'Opérateurs']], title: 'Opérateurs agréés : sociétés, groupes et marques', desc: `Quelle société et quel groupe se trouvent derrière ${esc(names(shown))}, sites agréés en France.`,
  body: `<section class="hero"><div class="wrap"><h1>Qui est derrière chaque marque ?</h1><p class="lead">${summary(shown)}</p></div></section>
<div class="wrap"><h2>Marques, sociétés et groupes</h2><p class="prose">Le nom affiché sur un site n’est pas toujours celui de la société qui l’exploite. C’est pourtant elle qui détient l’agrément et avec elle que vous signez le contrat de jeu. Choisissez une marque pour lire sa fiche.</p>
<table class="register companies" role="table"><caption>${shown.length} marques, par ordre alphabétique</caption>
<thead role="rowgroup"><tr role="row"><th scope="col">Marque</th><th scope="col">Exploitant</th><th scope="col">Groupe</th><th scope="col">Premier agrément de l’exploitant</th></tr></thead>
<tbody role="rowgroup">${shown.map(o => { const b = brands[o.id]; return `<tr role="row"><th scope="row" role="rowheader" class="b-${o.id}${o.logo ? ' has-logo' : ''}"><a href="${brandUrl(o)}" aria-label="${esc(o.name)}, voir la fiche">${mark(o)}</a>${b.alert ? '<span class="entity">En liquidation</span>' : ''}<span class="more" aria-hidden="true">Voir la fiche</span></th><td role="cell" data-l="Exploitant">${esc(o.entity)}</td><td role="cell" data-l="Groupe">${b.group}</td><td role="cell" data-l="Premier agrément">${frDate(b.lic.map(l => l[2] || l[3]).sort()[0])}</td></tr>`; }).join('')}</tbody></table>
<p class="note">La date concerne la société qui exploite le site aujourd’hui : une marque peut avoir été agréée plus tôt au nom d’une autre société. Les sources figurent sur la page de chaque marque.</p></div>` },
...shown.map(brandPage),

{ path: '/verifier-un-site/', crumb: [[null, 'Vérifier un site']], title: 'Vérifier si un site de paris ou de poker est agréé ANJ', desc: 'Saisissez l’adresse d’un site de paris ou de poker pour savoir si elle figure dans la liste des opérateurs agréés par l’ANJ.',
  body: `${head('Vérifier un site de paris ou de poker', 'Saisissez l’adresse exacte affichée dans votre navigateur.')}<div class="wrap"><div class="prose">${checker}
<h2>Trois vérifications à faire vous-même</h2><ol class="steps">
<li><strong>L’adresse exacte.</strong> Les sites agréés utilisent une adresse en .fr. La même marque en .com n’est pas le site agréé.</li>
<li><strong>L’activité.</strong> Un agrément pour les paris sportifs n’autorise pas à proposer du poker. Regardez les deux.</li>
<li><strong>La liste officielle.</strong> Elle peut changer après notre relevé. En cas de doute, seule la <a href="${ANJ}">liste publiée par l’ANJ</a> fait foi.</li></ol>
<h2>Pourquoi c’est important</h2><p>Un site agréé doit vous proposer des limites de dépôt et de mise, bloquer les personnes interdites de jeux et permettre un recours au médiateur des jeux. Sur un site sans agrément, vous n’avez pas ces garanties.</p></div></div>` },

{ path: '/guides/', crumb: [[null, 'Guides']], title: 'Guides : cotes, poker et limites de jeu', desc: 'Des guides courts et chiffrés pour comprendre les cotes, la cote du pot, le choix d’un site agréé et les limites de jeu.',
  body: `${head('Guides', 'Des explications courtes, avec les calculs. Aucun pronostic, aucune promesse de gain.')}<div class="wrap">${guideList}</div>` },

{ path: G[0][0], crumb: gc('Lire une cote'), title: 'Lire une cote et calculer la marge du bookmaker', desc: 'Convertir une cote décimale en probabilité, calculer la marge intégrée et le coût théorique d’une mise. Calculateur gratuit.',
  body: `${head('Lire une cote et calculer la marge', 'Une cote dit combien vous touchez si le pari passe. Elle cache aussi ce que l’opérateur garde.')}${text(`
<h2>De la cote à la probabilité</h2><p>En France, les cotes sont décimales. Une mise de 10 € à une cote de 2,50 rapporte 25 € si le pari est gagnant : 15 € de gain et vos 10 € de mise.</p>
<p>La probabilité que la cote sous-entend est 1 divisé par la cote. Pour 2,50, c’est 1 ÷ 2,50, soit 40 %.</p>
<h2>Où se trouve la marge</h2><p>Prenons un match dont les trois issues sont cotées ainsi (exemple fictif) :</p>
<div class="scroll"><table class="example"><thead><tr><th scope="col">Issue</th><th scope="col">Cote</th><th scope="col">1 ÷ cote</th></tr></thead><tbody><tr><td>Victoire à domicile</td><td>2,10</td><td>47,6 %</td></tr><tr><td>Match nul</td><td>3,30</td><td>30,3 %</td></tr><tr><td>Victoire à l’extérieur</td><td>3,40</td><td>29,4 %</td></tr><tr><td>Total</td><td></td><td>107,3 %</td></tr></tbody></table></div>
<p>Les probabilités réelles d’un match totalisent 100 %. Ici, elles totalisent 107,3 %. Les 7,3 points en trop sont la marge. En théorie, sur 100 € misés dans ces proportions, environ 93,20 € reviennent aux joueurs.</p>
<h2 id="calculateur">Calculateur de marge</h2>
<form id="margin" class="calc" novalidate><div class="grid"><div><label for="c1">Cote 1</label><input type="text" inputmode="decimal" id="c1" value="2,10"></div><div><label for="c2">Cote 2 (ou nul)</label><input type="text" inputmode="decimal" id="c2" value="3,30"></div><div><label for="c3">Cote 3, si besoin</label><input type="text" inputmode="decimal" id="c3" value="3,40"></div></div>
<dl id="margin-out" class="out" aria-live="polite"></dl></form>
<p>Saisissez toutes les issues d’un même marché. Pour un match de tennis, deux cotes suffisent.</p>
<h2>Et dans un pari combiné ?</h2><p>Les cotes se multiplient, et la part redistribuée baisse à chaque sélection. Avec trois sélections dont chacune redistribue 93 % en théorie, le combiné en redistribue 0,93 × 0,93 × 0,93, soit environ 80 %. La cote affichée est plus élevée, le coût aussi.</p>
<h2>Ce que ce calcul ne fait pas</h2><p>Il mesure un coût, il ne prédit aucun résultat. Une marge faible ne rend pas un pari gagnant : à long terme, elle fait seulement perdre moins vite.</p>`)}` },

{ path: G[1][0], crumb: gc('La cote du pot'), title: 'Cote du pot au poker : méthode et calculateur', desc: 'Calculer la cote du pot et l’équité minimale pour suivre une mise au poker, avec exemple et calculateur gratuit.',
  body: `${head('La cote du pot au poker', 'Avant de suivre une mise, comparez ce qu’elle coûte à ce qu’il y a à gagner.')}${text(`
<h2>Le principe</h2><p>L’équité est votre chance d’emporter le pot. Pour que suivre ne coûte rien en moyenne, elle doit atteindre au moins :</p><p><strong>montant à suivre ÷ (pot + montant à suivre)</strong></p>
<h2>Un exemple</h2><p>Le pot contient 60 €. Votre adversaire mise 30 €, ce qui porte le pot à 90 €. Il vous faut payer 30 € : 30 ÷ (90 + 30) = 25 %. En dessous de 25 % d’équité, suivre perd de l’argent en moyenne, sans tenir compte des mises à venir.</p>
<h2>Calculateur</h2>
<form id="pot" class="calc" novalidate><div class="grid"><div><label for="pot-size">Pot, mise adverse comprise (€)</label><input type="text" inputmode="decimal" id="pot-size" value="90"></div><div><label for="pot-call">Montant à suivre (€)</label><input type="text" inputmode="decimal" id="pot-call" value="30"></div></div><dl id="pot-out" class="out" aria-live="polite"></dl></form>
<h2>Estimer son équité</h2><p>Comptez vos cartes utiles, celles qui vous donnent la meilleure main. Avec un tirage couleur après trois cartes communes, il reste 9 cartes utiles parmi 47 inconnues. La chance d’en toucher une à la carte suivante est de 9 ÷ 47, soit 19,1 %. Sur les deux cartes à venir, elle est d’environ 35 %.</p>
<p>Le premier chiffre s’applique si une nouvelle mise peut arriver au tour suivant. Le second suppose de voir les deux cartes sans rien payer de plus.</p>
<h2>Les limites du calcul</h2><p>La commission de la salle réduit le pot que vous gagnez vraiment, donc il faut un peu plus d’équité que le résultat affiché. Et une décision juste en moyenne peut perdre longtemps : ne jouez que l’argent que vous pouvez perdre.</p>`)}` },

{ path: G[2][0], crumb: gc('Choisir un site agréé'), title: 'Choisir un site de paris ou de poker agréé', desc: 'Agrément, règlement, retraits, bonus, service client : les points à vérifier avant d’ouvrir un compte de jeu en France.',
  body: `${head('Choisir un site agréé', 'Cinq points à regarder avant de confier votre identité et votre argent à un opérateur.')}${text(`
<h2>L’agrément et l’adresse</h2><p>Vérifiez que l’adresse exacte figure dans la liste de l’ANJ, pour l’activité qui vous intéresse. <a href="/verifier-un-site/">Notre outil</a> le fait en une saisie.</p>
<h2>Les conditions de retrait</h2><p>Cherchez dans le règlement le montant minimal, les moyens de paiement acceptés, les délais annoncés et les justificatifs demandés. Lisez-les avant votre premier dépôt : c’est au moment du retrait que les surprises coûtent.</p>
<h2>Les conditions des bonus</h2><p>Un bonus n’est pas un cadeau sans contrepartie. Regardez s’il est versé en argent retirable ou en crédit de jeu, combien de fois il faut le miser, à partir de quelle cote et avant quelle date. Si vous ne comprenez pas une condition, n’acceptez pas l’offre.</p>
<h2>Le service client</h2><p>Posez une question simple avant de vous inscrire. Le délai et la clarté de la réponse vous en diront plus qu’un argument publicitaire. Nos tableaux indiquent les moyens de contact publiés par l’ANJ.</p>
<h2>Les outils de protection</h2><p>Repérez où se règlent les limites et l’auto-exclusion dans votre compte. <a href="/guides/limites-de-jeu/">Voir les limites obligatoires</a></p>
<h2>En cas de litige</h2><ol class="steps"><li>Adressez une réclamation écrite à l’opérateur et gardez-en une copie datée.</li><li>Rassemblez les preuves : captures d’écran, numéros de paris, échanges.</li><li>Si le désaccord persiste, vous pouvez saisir gratuitement le médiateur des jeux, dans l’année qui suit votre réclamation écrite, sur <a href="https://www.mediateurdesjeuxenligne.fr/">mediateurdesjeuxenligne.fr</a> ou à <a href="mailto:mediation@anj.fr">mediation@anj.fr</a>.</li></ol>`)}` },

{ path: G[3][0], crumb: gc('Régler ses limites'), title: 'Limites de dépôt, de mise et de temps : le guide', desc: 'Les limites de jeu que tout opérateur agréé doit vous demander, les délais de modification et les règles de 2027.',
  body: `${head('Régler ses limites de jeu', 'Les opérateurs agréés doivent vous demander des limites. Encore faut-il choisir des montants utiles.')}${text(`
<h2>Ce que l’opérateur doit vous demander</h2><div class="scroll"><table class="example"><thead><tr><th scope="col">Limite sur sept jours</th><th scope="col">Quand elle est demandée</th></tr></thead><tbody><tr><td>Total des dépôts</td><td>Avant le premier dépôt</td></tr><tr><td>Total des mises</td><td>Avant la première mise</td></tr><tr><td>Temps de jeu (poker)</td><td>Avant la première mise</td></tr></tbody></table></div>
<p>Baisser un plafond de dépôts ou de mises prend effet tout de suite. L’augmenter demande au moins 48 heures. Ce délai existe pour éviter une décision prise dans l’élan d’une perte.</p>
<h2>Choisir un montant</h2><p>Partez de votre budget de loisirs, une fois le loyer, les factures, les courses et l’épargne payés. Puis raisonnez sur l’année : 20 € par semaine représentent 1 040 € par an. Si ce total vous gêne, la limite est trop haute.</p>
<p>Ne fixez pas un plafond « au cas où ». Une limite que vous n’atteignez jamais ne vous protège pas.</p>
<h2>Les règles applicables à partir du 1er janvier 2027</h2><p>La loi n° 2026-725 du 3 août 2026 ajoute les pertes aux montants que le joueur peut plafonner. Pour les joueurs de 18 à 25 ans, relever un plafond demande un délai fixé par décret, d’au moins deux semaines. L’ANJ peut aussi plafonner leurs pertes, pour un an au plus. Le décret peut ne pas être encore paru : consultez les <a href="https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000054608060">textes sur Légifrance</a> pour leur version en vigueur.</p>
<h2>Faire une pause</h2><p>Vous pouvez aussi vous exclure vous-même d’un site, pour une durée de 24 heures à 12 mois. Cette auto-exclusion ne vaut que chez l’opérateur où vous la demandez.</p>
<h2>Le seuil de reversement</h2><p>L’opérateur vous fait aussi fixer un seuil de reversement : au-delà de ce montant, l’argent de votre compte de jeu est viré sur votre compte bancaire.</p>
<h2>Quand une limite ne suffit plus</h2><p>Si vous contournez vos plafonds en ouvrant des comptes ailleurs, une limite par site ne suffira pas. L’interdiction volontaire de jeux s’applique à tous les sites agréés à la fois. <a href="/jeu-responsable/">Voir les solutions d’aide</a></p>
<p class="note">Références : décret n° 2010-518 du 19 mai 2010, articles 16 à 18 ; code de la sécurité intérieure, article L. 320-11.</p>`)}` },

{ path: '/jeu-responsable/', crumb: [[null, 'Jeu responsable']], title: 'Jeu responsable : aide, auto-évaluation, interdiction', desc: 'Joueurs Info Service, auto-évaluation, interdiction volontaire de jeux : les aides gratuites et officielles pour les joueurs et leurs proches.',
  body: `${head('Garder le contrôle, trouver de l’aide', 'Si le jeu vous inquiète, pour vous ou pour un proche, vous pouvez en parler dès maintenant.')}${text(`
<div class="help"><p><strong>Joueurs Info Service</strong></p><a class="tel" href="tel:+33974751313">09 74 75 13 13</a><p>Tous les jours de 8 h à 2 h. Appel anonyme et non surtaxé.</p><p><a href="https://www.joueurs-info-service.fr/">joueurs-info-service.fr</a></p></div>
<h2>Des signes à prendre au sérieux</h2><ul><li>Vous rejouez pour récupérer ce que vous avez perdu.</li><li>Vous augmentez vos mises pour ressentir la même chose.</li><li>Vous cachez vos pertes ou votre temps de jeu.</li><li>Vous empruntez, ou repoussez une facture, pour jouer.</li><li>Vous jouez pour échapper à un souci ou à une humeur.</li></ul>
<p>Ces signes ne sont pas un diagnostic. Un seul suffit pour en parler à quelqu’un.</p>
<h2>Faire le point</h2><p>L’ANJ propose <a href="https://www.evalujeu.fr/">Evalujeu</a>, un site pour évaluer votre pratique et recevoir des conseils.</p>
<h2>Faire une pause sur un site</h2><p>L’auto-exclusion se demande dans votre compte de jeu. Elle dure de 24 heures à 12 mois et ne vaut que pour cet opérateur. Pour bloquer tous les sites agréés à la fois, demandez une interdiction volontaire.</p>
<h2>Se faire interdire de jeux</h2><p>Vous pouvez demander à l’ANJ une interdiction volontaire de jeux. Elle est personnelle et confidentielle, et vous interdit :</p><ul><li>les sites de paris sportifs, de paris hippiques et de poker agréés ;</li><li>les casinos et les clubs de jeux ;</li><li>les jeux de la FDJ et du PMU réalisés avec un compte joueur.</li></ul>
<p>Elle dure trois ans au minimum et reste en vigueur tant que vous n’en demandez pas la levée. Il faut une pièce d’identité en cours de validité. La demande se fait sur <a href="https://interdictiondejeux.anj.fr/">interdictiondejeux.anj.fr</a>.</p>
<h2>Protéger les mineurs</h2><p>Les jeux d’argent sont interdits aux moins de 18 ans. Ne laissez pas un compte de jeu ouvert sur un appareil partagé, n’enregistrez pas vos identifiants et ne jouez jamais au nom d’un mineur. Des filtres de contrôle parental permettent aussi de bloquer l’accès aux sites de jeux.</p>
<h2>Notre part</h2><p>Nous ne publions ni pronostics, ni témoignages de gains, ni montants de bonus. Nous n’envoyons aucun message publicitaire et ne constituons aucun fichier de joueurs.</p>`)}` },

{ path: '/fonctionnement-du-comparateur/', crumb: [[null, 'Fonctionnement du comparateur']], title: 'Fonctionnement du comparateur et rémunération', desc: 'Critères, ordre d’affichage, liens contractuels, rémunération et mise à jour : comment fonctionne ce comparateur.',
  body: `${head('Fonctionnement du comparateur', 'Ce que nous comparons, dans quel ordre, et qui nous paie.')}${text(`
<h2>Critère de classement</h2><p>${orderText} Nous ne désignons pas de « meilleur » site.</p>
<h2>Relations avec les opérateurs</h2><p>${contractText}</p><p>${cfg.capitalLinks == null ? todo('existence ou absence de lien capitalistique avec les opérateurs') : esc(cfg.capitalLinks || 'Il n’existe aucun lien capitalistique entre l’éditeur et les opérateurs présentés.')}</p>
<h2>Rémunération</h2><p>${payText}</p><p>La rémunération n’a aucun effet sur l’ordre ni sur les informations affichées. En revanche, elle détermine quels sites sont présentés : sans contrat d’affiliation, un opérateur ne figure pas dans la liste. Un lien rémunéré ne modifie pas le prix que vous payez à l’opérateur.</p>
<h2>Sites présentés</h2><p>La liste n’est pas exhaustive. Un site y figure à deux conditions : être agréé par l’ANJ pour les paris sportifs ou les jeux de cercle, et être lié à l’éditeur par un contrat d’affiliation. Au ${date}, ${shown.length} marques les remplissent. L’ANJ indique ${others} autres marques agréées pour ces activités, que nous ne présentons pas : consultez la <a href="${ANJ}">liste officielle</a>. L’outil <a href="/verifier-un-site/">Vérifier un site</a> couvre, lui, toute la liste de l’ANJ.</p>
<h2>Informations comparées</h2><p>Nom de l’exploitant, adresse agréée, activités agréées et moyens de contact, tels que l’ANJ les publie. Chaque marque a aussi une <a href="/operateurs/">page de présentation</a>, construite de la même façon pour toutes. Elle s’appuie sur les décisions de l’ANJ, le registre des entreprises, les publications des sociétés, Wikipédia et la presse spécialisée ; les sources sont citées en bas de page. Nous contrôlons les liens vers les opérateurs lors de nos relevés. Certains sites bloquent les connexions depuis l’étranger : leur lien peut ne pas avoir été ouvert jusqu’au bout. Nous n’avons testé ni les jeux ni les services des sites.</p>
<h2>Prix</h2><p>Le montant misé est choisi par le joueur. Des frais ou des montants minimaux peuvent s’appliquer aux dépôts et aux retraits : ils figurent dans les conditions de chaque opérateur.</p>
<h2>Mise à jour</h2><p>Nous comparons nos données à la liste de l’ANJ ${val(cfg.updateFrequency, 'fréquence de contrôle, par exemple « au moins une fois par mois »')}. Dernier relevé : ${date}. Un site présenté est retiré s’il ne figure plus dans cette liste ou si le contrat d’affiliation prend fin.</p>
<h2>Signaler une erreur</h2><p>Écrivez-nous depuis la page <a href="/contact/">Contact</a> en précisant la page et la source.</p>
<p class="note">Rubrique prévue par les articles L. 111-7, D. 111-6 et D. 111-7 du code de la consommation.</p>`)}` },

{ path: '/a-propos/', crumb: [[null, 'À propos']], title: `À propos de ${cfg.siteName}`, desc: 'Qui édite ce comparateur, dans quel but et selon quelles règles éditoriales.',
  body: `${head('À propos', 'Un comparateur financé par l’affiliation, limité aux opérateurs avec lesquels nous avons un contrat.')}${text(`
<p>${esc(cfg.siteName)} aide les adultes résidant en France à reconnaître un site de paris sportifs ou de poker agréé et à comprendre ce que coûte le jeu.</p>
<p>Le nom du site résume son but : rendre claires, avant tout pari, trois informations : quelle société exploite le site, quelles activités l’ANJ lui permet de proposer, et ce que l’opérateur garde en moyenne sur les mises.</p>
<h2>Qui édite ce site</h2><p>${val(cfg.editor.fullName, 'prénom et nom de l’éditeur')}, personne physique, responsable de la publication et des contenus. Ses coordonnées complètes figurent dans les <a href="/mentions-legales/">mentions légales</a>.</p>
<h2>Nos règles</h2><ul><li>Tous nos liens vers des sites de jeux mènent à des sites agréés par l’ANJ.</li><li>Chaque information sur un opérateur vient d’une source publique, indiquée sous le tableau ou en bas de la page de la marque.</li><li>Pas de note, pas d’avis inventé, pas de promesse de gain.</li><li>Nous ne présentons que des opérateurs avec lesquels nous avons un contrat, et nous le disons sur chaque liste.</li><li>Les liens rémunérés sont signalés à côté du lien.</li></ul>
<h2>Comment le site est financé</h2><p>${contractText}</p><p>${payText} <a href="/fonctionnement-du-comparateur/">Tous les détails</a></p>`)}` },

{ path: '/contact/', crumb: [[null, 'Contact']], title: 'Contact', desc: 'Contacter l’éditeur du comparateur : erreur à signaler, question sur le site ou sur vos données.',
  body: `${head('Contact', 'Une erreur à signaler, une question sur le site ou sur vos données ?')}${text(`
<p>E-mail : ${cfg.editor.email ? `<a href="mailto:${esc(cfg.editor.email)}">${esc(cfg.editor.email)}</a>` : todo('adresse e-mail')}</p>${cfg.editor.phone ? `<p>Téléphone : ${esc(cfg.editor.phone)}</p>` : ''}<p>Adresse : ${val(cfg.editor.address, 'adresse postale')}</p>
<p class="note">N’indiquez pas d’informations sur votre santé dans vos messages.</p>
<h2>Une question sur votre compte de jeu ?</h2><p>Nous n’avons accès à aucun compte joueur. Adressez-vous au service client de l’opérateur : l’ANJ publie <a href="https://anj.fr/services-clients-des-operateurs-agrees">leurs coordonnées</a>.</p>
<h2>Besoin d’aide face au jeu ?</h2><p>Appelez Joueurs Info Service au <a href="tel:+33974751313">09 74 75 13 13</a>, tous les jours de 8 h à 2 h (appel anonyme et non surtaxé).</p>`)}` },

{ path: '/mentions-legales/', crumb: [[null, 'Mentions légales']], title: 'Mentions légales', desc: 'Identité de l’éditeur, directeur de la publication et hébergeur du site.',
  body: `${head('Mentions légales', 'Qui édite et héberge ce site.')}${text(`
<h2>Éditeur</h2><dl class="id"><dt>Nom</dt><dd>${val(cfg.editor.fullName, 'prénom et nom')} (personne physique)</dd><dt>Adresse</dt><dd>${val(cfg.editor.address, 'adresse postale complète')}</dd>${cfg.editor.phone ? `<dt>Téléphone</dt><dd>${esc(cfg.editor.phone)}</dd>` : ''}<dt>E-mail</dt><dd>${val(cfg.editor.email, 'e-mail')}</dd>${cfg.editor.registration ? `<dt>Immatriculation</dt><dd>${esc(cfg.editor.registration)}</dd>` : ''}<dt>Directeur de la publication</dt><dd>${val(cfg.editor.fullName, 'prénom et nom')}</dd></dl>
<h2>Hébergeur</h2><dl class="id"><dt>Nom</dt><dd>${val(cfg.host.name, 'nom de l’hébergeur')}</dd><dt>Adresse</dt><dd>${val(cfg.host.address, 'adresse de l’hébergeur')}</dd><dt>Téléphone</dt><dd>${val(cfg.host.phone, 'téléphone de l’hébergeur')}</dd></dl>
<h2>Activité</h2><p>Ce site est un comparateur. L’éditeur a conclu avec les opérateurs présentés des contrats d’affiliation qui prévoient une commission à l’inscription. Les liens rémunérés portent la mention « Annonce ». L’éditeur n’est pas un opérateur de jeux et ne détient pas d’agrément de l’ANJ. Tous les liens vers des sites de jeux mènent exclusivement à des opérateurs agréés en France par l’ANJ.</p>
<h2>Marques</h2><p>Les noms et marques des opérateurs appartiennent à leurs titulaires. Ils sont cités pour identifier les sites comparés.${shown.every(o => o.logo) ? '' : ' Les couleurs des vignettes sans logo sont indicatives.'}</p>`)}` },

{ path: '/confidentialite/', crumb: [[null, 'Confidentialité et cookies']], title: 'Confidentialité et cookies', desc: 'Aucun cookie, aucun traceur publicitaire : quelles données ce site traite, pourquoi, et quels sont vos droits.',
  body: `${head('Confidentialité et cookies', 'Ce site ne dépose aucun cookie et n’utilise ni mesure d’audience ni traceur publicitaire.')}${text(`
<h2>Responsable du traitement</h2><p>${val(cfg.editor.fullName, 'prénom et nom')}, ${val(cfg.editor.address, 'adresse postale')}, ${val(cfg.editor.email, 'e-mail')}.</p>${cfg.euRepresentative ? `<p>Représentant dans l’Union européenne (article 27 du RGPD) : ${esc(cfg.euRepresentative)}</p>` : ''}
<h2>Données traitées</h2><div class="scroll"><table class="example"><thead><tr><th scope="col">Données</th><th scope="col">Finalité et base légale</th><th scope="col">Durée</th></tr></thead><tbody><tr><td>Journaux techniques de l’hébergeur (adresse IP, page, date, navigateur)</td><td>Sécurité et fonctionnement du site ; intérêt légitime</td><td>${val(cfg.host.logRetention, 'durée de conservation des journaux')}</td></tr><tr><td>Messages que vous nous envoyez</td><td>Vous répondre ; intérêt légitime</td><td>12 mois après le dernier échange</td></tr></tbody></table></div>
<p>Les adresses et montants saisis dans nos outils sont calculés dans votre navigateur. Ils ne nous sont pas transmis.</p>
<h2>Destinataires</h2><p>L’éditeur, son hébergeur (${val(cfg.host.name, 'nom de l’hébergeur')}) et son fournisseur de messagerie (${val(cfg.mail.provider, 'fournisseur de messagerie')}). Vos données ne sont ni vendues ni transmises aux opérateurs.</p><p>${val(cfg.mail.transfers, 'transferts hors de l’Union européenne, ou leur absence')} ${val(cfg.mail.safeguard, 'garantie applicable aux transferts du fournisseur de messagerie')}</p><p>N’indiquez pas d’informations sur votre santé dans vos messages.</p>
<h2>Liens vers les opérateurs</h2><p>Lorsque vous suivez un lien, vous quittez ce site et la politique de l’opérateur s’applique. ${paid.length ? 'Un lien portant la mention « Annonce » contient des paramètres de suivi qui indiquent à l’opérateur que votre visite vient d’un comparateur. L’opérateur peut déposer ses propres cookies, selon vos choix sur son site.' : 'L’opérateur peut déposer ses propres cookies, selon vos choix sur son site.'}</p>
<h2>Cookies</h2><p>Aucun cookie ni stockage local. C’est pourquoi aucun bandeau de consentement ne s’affiche. Si nous ajoutions un traceur non indispensable, il ne serait activé qu’après votre accord.</p>
<h2>Vos droits</h2><p>Vous pouvez demander l’accès à vos données, leur rectification, leur effacement ou la limitation de leur traitement, et vous opposer à celui-ci, en écrivant à l’adresse ci-dessus. Vous pouvez définir des directives sur le sort de vos données après votre décès. Vous pouvez aussi adresser une réclamation à la <a href="https://www.cnil.fr/">CNIL</a>.</p><p class="note">Mise à jour : ${upd}</p>`)}` },

{ path: '/conditions/', crumb: [[null, 'Conditions d’utilisation']], title: 'Conditions d’utilisation', desc: 'Les conditions d’utilisation du comparateur : public, contenu, responsabilité et liens.',
  body: `${head('Conditions d’utilisation', 'Les règles qui s’appliquent lorsque vous utilisez ce site.')}${text(`
<h2>Public</h2><p>Ce site s’adresse aux personnes de 18 ans et plus qui résident en France. Son utilisation est gratuite.</p>
<h2>Objet</h2><p>Le site présente des opérateurs de paris sportifs et de poker agréés par l’ANJ avec lesquels l’éditeur a un contrat d’affiliation. La liste n’est pas exhaustive. Il ne propose aucun jeu et ne reçoit ni mise ni dépôt. Rien n’y constitue un pronostic ou un conseil financier.</p>
<h2>Exactitude</h2><p>Les informations sur les agréments sont celles relevées à la date indiquée. La liste publiée par l’ANJ fait foi. Les calculateurs donnent un résultat théorique qui ne prédit aucun gain.</p>
<h2>Relation avec les opérateurs</h2><p>Si vous ouvrez un compte, le contrat est conclu entre vous et l’opérateur, à ses conditions. L’éditeur n’y est pas partie.</p>
<h2>Propriété intellectuelle</h2><p>Les textes et outils du site ne peuvent être reproduits sans accord, sauf exceptions prévues par la loi.</p>
<h2>Droit applicable</h2><p>Le droit français s’applique. Ces conditions ne privent le consommateur d’aucune protection légale.</p><p class="note">Mise à jour : ${upd}</p>`)}` },

{ path: '/404.html', title: 'Page introuvable', desc: 'Cette page n’existe pas ou a été déplacée.', body: `${head('Page introuvable', 'Cette adresse n’existe pas ou a changé.')}<div class="wrap"><p><a href="/">Revenir à l’accueil</a> ou <a href="/verifier-un-site/">vérifier un site de paris ou de poker</a>.</p></div>` }
  ];
}
