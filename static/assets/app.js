const $ = (s, r = document) => r.querySelector(s);
const pct = n => n.toLocaleString('fr-FR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const eur = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const num = v => Number(String(v).trim().replace(/\s/g, '').replace(',', '.'));
const el = (t, s) => { const e = document.createElement(t); e.textContent = s.replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); return e; };

// Vérificateur de domaine
const checker = $('#checker');
if (checker) {
  const { date, sites } = JSON.parse($('#registre').textContent);
  const out = $('#checker-result');
  const show = (cls, title, ...lines) => {
    out.className = 'result ' + cls;
    out.replaceChildren(el('strong', title), ...lines.map(l => el('p', l)));
  };
  checker.addEventListener('submit', e => {
    e.preventDefault();
    let host = '';
    const raw = $('#domain').value.replace(/\s+/g, '').toLowerCase();
    try { host = new URL(/^[a-z]+:\/\//.test(raw) ? raw : 'https://' + raw).hostname.replace(/^www\./, ''); } catch { /* saisie invalide */ }
    if (!/^[^.\s]+(\.[^.\s]+)+$/.test(host)) return show('', 'Adresse incomplète', 'Saisissez l’adresse avec son extension, par exemple « nomdusite.fr ».');
    const hit = sites.find(s => s.domains.some(d => host === d || host.endsWith('.' + d)));
    if (host === 'fdj.fr') return show('', `${host} relève d’un autre régime`, 'Ce site n’est pas dans la liste des opérateurs agréés, car la FDJ exploite les loteries sous droits exclusifs. Ce régime est légal, mais différent de l’agrément.');
    if (host.endsWith('.fdj.fr')) return show('', `${host} ne figure pas dans la liste relevée`, 'Cette adresse dépend de fdj.fr. Consultez la liste officielle de l’ANJ.');
    const parent = hit?.domains.find(d => host === d || host.endsWith('.' + d));
    if (hit?.warn) return show('no', `${host} : société en liquidation judiciaire`, 'N’y déposez pas d’argent. Cette adresse figure encore dans la liste de l’ANJ, mais son exploitant est en liquidation.', `Exploitant : ${hit.entity}.`, `Liste relevée le ${date}.`);
    if (hit) return show('ok', parent === host ? `${host} figure dans la liste de l’ANJ` : `${host} dépend de ${parent}, qui figure dans la liste de l’ANJ`, `Exploitant : ${hit.entity}.`, `Activités agréées : ${hit.cats.join(', ')}.`, `Liste relevée le ${date}.`);
    const label = host.split('.').slice(-2)[0];
    const near = sites.filter(s => !s.warn).flatMap(s => s.domains).find(d => d.split('.')[0] === label);
    show('no', `${host} ne figure pas dans la liste relevée`,
      near ? `Attention à l’extension : c’est ${near} qui est agréé, pas ${host}.` : 'N’y déposez pas d’argent avant d’avoir consulté la liste officielle de l’ANJ.',
      `Liste relevée le ${date}.`);
  });
}

const fill = (dl, rows) => dl.replaceChildren(...rows.map(([k, v]) => { const d = document.createElement('div'); d.append(el('dt', k), el('dd', v)); return d; }));

// Marge d'un marché
const margin = $('#margin');
if (margin) {
  const run = () => {
    const odds = [...margin.querySelectorAll('input')].map(i => i.value.trim()).filter(Boolean).map(num);
    const out = $('#margin-out');
    if (odds.length < 2 || odds.some(o => !(o > 1))) return fill(out, [['Résultat', 'Saisissez au moins deux cotes supérieures à 1']]);
    const sum = odds.reduce((a, o) => a + 1 / o, 0);
    if (sum < 1) return fill(out, [['Résultat', 'Issue manquante ? La somme est inférieure à 100 %']]);
    fill(out, [
      ['Marge intégrée aux cotes', pct(sum - 1)],
      ['Part redistribuée en théorie', pct(1 / sum)],
      ['Coût théorique pour 10 € misés', eur(10 * (1 - 1 / sum))],
      ...odds.map((o, i) => [`Issue ${i + 1}, probabilité sans marge`, pct(1 / o / sum)])
    ]);
  };
  margin.addEventListener('input', run); margin.addEventListener('submit', e => e.preventDefault()); run();
}

// Cote du pot
const pot = $('#pot');
if (pot) {
  const run = () => {
    const p = num($('#pot-size').value), c = num($('#pot-call').value), out = $('#pot-out');
    if (!(p > 0 && c > 0)) return fill(out, [['Résultat', 'Saisissez deux montants positifs']]);
    fill(out, [['Équité minimale pour suivre', pct(c / (p + c))], ['Cote du pot', `${(p / c).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} contre 1`]]);
  };
  pot.addEventListener('input', run); pot.addEventListener('submit', e => e.preventDefault()); run();
}
