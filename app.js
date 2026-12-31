{
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (x, d = 0) => (+x || 0).toLocaleString('pt-BR', { maximumFractionDigits: d });
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pd = s => { const [y, m, d] = s.split('-'); return new Date(+y, m - 1, +d) };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d) };
const fd = (s, o = { day: 'numeric', month: 'short' }) => pd(s).toLocaleDateString('pt-BR', o);
const WD = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { } } };
const clone = x => JSON.parse(JSON.stringify(x));

// ---------- dados ----------
let docs = {}, col = null, ready = false, lastToday = iso();
let S = { view: 'hoje', date: iso(), tab: { treinos: 'semana', dieta: 'diario', progresso: 'peso' }, wd: new Date().getDay(), q: '', grp: '', lift: '', dlg: null };
let active = LS.get('mlf-active');
const pend = {}, busy = {};
const saveLocal = () => LS.set('mlf-docs', docs);
async function flush(id) {
  if (busy[id]) return; busy[id] = true;
  while (id in pend) {
    const v = pend[id];
    try { v === null ? await col.doc(id).delete() : await col.doc(id).set(v); if (pend[id] === v) delete pend[id] }
    catch (e) {
      if (e?.code === 'unavailable' && !v?.__r) { await new Promise(r => setTimeout(r, 900 + Math.random() * 900)); try { v === null ? await col.doc(id).delete() : await col.doc(id).set(v); if (pend[id] === v) delete pend[id]; continue } catch { } }
      if (pend[id] === v) delete pend[id];
      toast('Não foi possível salvar. Confira a conexão e tente de novo.'); break;
    }
  }
  busy[id] = false;
}
function put(id, v, draw = true) { if (v === null) delete docs[id]; else docs[id] = clone(v); if (col) { pend[id] = v === null ? null : docs[id]; flush(id) } else saveLocal(); if (draw) render() }
const of = p => Object.entries(docs).filter(([k]) => k.startsWith(p)).map(([id, v]) => ({ id, ...v }));
const prof = () => docs.profile;
const day = (d = S.date) => ({ date: d, water: 0, sleep: 0, habits: {}, food: [], ...docs['d-' + d] });
const setDay = (fn, d = S.date) => { const x = clone(day(d)); fn(x); put('d-' + d, x) };
const sessions = () => of('s-').sort((a, b) => a.date === b.date ? (a.id < b.id ? 1 : -1) : a.date < b.date ? 1 : -1);
const weights = () => of('w-').sort((a, b) => a.date < b.date ? -1 : 1);
const curKg = () => { const w = weights().filter(x => x.weight).pop(); return w ? +w.weight : +prof().weight };
const T = () => targets(prof(), curKg());
const foods = () => ({ ...FOOD, ...Object.fromEntries(of('f-').map(f => [f.id, { u: 100, ul: '100 g', cat: 'Meus alimentos', fl: '', ...f }])) });
const customW = () => of('c-');
const findW = id => { if (!id) return null; if (id.startsWith('c-')) return docs[id] ? { id, n: docs[id].name, items: docs[id].items } : null; const [p, i] = id.split('.'), w = PROG.find(x => x.id === p)?.w[i]; return w ? { id, ...w } : null };
const plan = () => docs.plan || { program: '', sched: {} };
const planned = d => findW(plan().sched['d' + pd(d).getDay()]);
const schedOf = p => { const s = {}; p.w.forEach((_, i) => s['d' + p.wd[i]] = p.id + '.' + i); return s };
const recommend = p => p.place === 'casa' ? 'casa' : p.place === 'halteres' ? 'halteres' : p.level === 'ini' ? 'full' : +p.days >= 5 && p.level === 'ava' ? 'ppl' : +p.days >= 4 ? 'supinf' : 'abc';
const lastLoad = ex => { for (const s of sessions()) { const x = (s.sets || []).filter(y => y.ex === ex && +y.kg); if (x.length) return Math.max(...x.map(y => +y.kg)) } return 0 };
const streak = () => { const has = d => { const x = docs['d-' + d]; return x && (x.food?.length || x.water || x.sleep || Object.values(x.habits || {}).some(Boolean)) || of('s-').some(s => s.date === d) }; let d = iso(), n = 0; if (!has(d)) d = addD(d, -1); while (has(d)) { n++; d = addD(d, -1) } return n };

function done(d) {
  const x = day(d), p = prof(), t = T(), w = planned(d), hs = p.habits || [];
  const tr = of('s-').some(s => s.date === d) || !w ? 1 : 0;
  const sl = new Set(x.food.map(f => f.slot)).size, hd = hs.filter(h => x.habits[h.id]).length;
  const a = { tr, sl: Math.min(1, sl / 4), wa: Math.min(1, x.water / t.water), hb: hs.length ? hd / hs.length : 1 };
  return { ...a, sln: sl, hd, all: Math.round((a.tr + a.sl + a.wa + a.hb) * 25) };
}

// ---------- peças ----------
const opts = (o, v) => o.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
const tabs = (v, l) => `<div class="tabs" role="tablist">${l.map(([k, n]) => `<button role="tab" aria-selected="${S.tab[v] === k}" data-a="tab" data-v="${k}">${n}</button>`).join('')}</div>`;
const bar = (n, v, t, u, c) => `<div><div class="row sb"><b>${n}</b><span>${nf(v)} de ${nf(t)} ${u}</span></div><div class="bar"><i style="width:${Math.min(100, t ? v / t * 100 : 0)}%;background:${c}"></i></div></div>`;
const setTxt = i => `${i.sets} x ${esc(i.reps)}${i.rest ? `, descanso ${i.rest} s` : ''}`;
function barbell(a) {
  const P = [['Hábitos', a.hb, '#1f8a4c', '#fff', 168], ['Refeições', a.sl, '#ffc629', '#1e1116', 200], ['Água', a.wa, '#1f5fd0', '#fff', 236], ['Treino', a.tr, '#d4213d', '#fff', 236]];
  const plate = ([n, p, c, tc, h], x, id) => { const y = 130 - h / 2, t = f => `<text transform="translate(${x + 32} 130) rotate(-90)" text-anchor="middle" dominant-baseline="central" fill="${f}" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="32">${n}</text>`;
    return `<clipPath id="${id}"><rect class="fill" x="${x}" y="${y + h * (1 - p)}" width="64" height="${h * p}"/></clipPath><rect x="${x}" y="${y}" width="64" height="${h}" rx="11" fill="#4a2432"/>${t('#fff')}<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="64" height="${h}" rx="11" fill="${c}"/><rect x="${x + 5}" y="${y + 9}" width="6" height="${h - 18}" rx="3" fill="#fff" opacity=".35"/>${t(tc)}</g>` };
  return `<svg viewBox="0 0 1000 260" preserveAspectRatio="xMinYMid slice" role="img" aria-label="Barra com anilhas: treino ${nf(a.tr * 100)}%, água ${nf(a.wa * 100)}%, refeições ${nf(a.sl * 100)}%, hábitos ${nf(a.hb * 100)}%">
  <rect x="6" y="116" width="988" height="28" rx="6" fill="#8d8a92"/><rect x="6" y="119" width="988" height="7" fill="#d9d7dd"/><rect x="336" y="121" width="328" height="18" fill="#77747c"/><rect x="336" y="123" width="328" height="5" fill="#c9c7ce"/>
  ${Array.from({ length: 22 }, (_, i) => `<path d="M${395 + i * 10} 122l-6 16" stroke="#5a575f" stroke-width="2"/>`).join('')}
  ${P.map((p, i) => plate(p, 40 + i * 70, 'a' + i)).join('')}${P.map((p, i) => plate(p, 896 - i * 70, 'b' + i)).join('')}
  <rect x="318" y="98" width="20" height="64" rx="5" fill="#5a575f"/><rect x="662" y="98" width="20" height="64" rx="5" fill="#5a575f"/></svg>`;
}
function lineChart(el, pts, unit) {
  const W = el.clientWidth, H = 230; if (!W) return; el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const v = pts.map(p => p.v), lo0 = Math.min(...v), hi0 = Math.max(...v), pad = Math.max(1, (hi0 - lo0) * .2), lo = Math.max(0, lo0 - pad), hi = hi0 + pad;
  const t0 = +pd(pts[0].d), t1 = +pd(pts[pts.length - 1].d), X = p => t1 === t0 ? W / 2 : 46 + (pd(p.d) - t0) / (t1 - t0) * (W - 66), Y = x => 26 + (hi - x) / (hi - lo) * (H - 62);
  const g = [lo, (lo + hi) / 2, hi].map(x => `<line x1="46" x2="${W - 10}" y1="${Y(x)}" y2="${Y(x)}" stroke="var(--line)"/><text x="0" y="${Y(x) + 5}">${nf(x, 1)}</text>`).join('');
  const L = pts[pts.length - 1];
  el.innerHTML = g + `<path d="M${pts.map(p => X(p) + ' ' + Y(p.v)).join('L')}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/><g class="h"></g><text x="46" y="${H - 6}">${fd(pts[0].d)}</text>${t1 > t0 ? `<text x="${W - 10}" y="${H - 6}" text-anchor="end">${fd(L.d)}</text>` : ''}`;
  const hv = el.querySelector('.h'), show = p => { const x = X(p), a = x > W * .7 ? 'end' : x < W * .3 ? 'start' : 'middle'; hv.innerHTML = `<line x1="${x}" x2="${x}" y1="20" y2="${H - 36}" stroke="var(--soft)" stroke-dasharray="3 3"/><circle cx="${x}" cy="${Y(p.v)}" r="6" fill="var(--acc)" stroke="var(--bg)" stroke-width="2"/><text x="${x}" y="14" text-anchor="${a}" style="fill:var(--ink);font-weight:700">${nf(p.v, 1)} ${unit} em ${fd(p.d)}</text>` };
  show(L); el.onpointermove = e => { const x = e.clientX - el.getBoundingClientRect().left; show(pts.reduce((a, b) => Math.abs(X(b) - x) < Math.abs(X(a) - x) ? b : a)) }; el.onpointerleave = () => show(L);
}
let charts = [];
const chart = (id, pts, unit) => { charts.push([id, pts, unit]); return `<svg id="${id}" class="chart" role="img" aria-label="Gráfico de linha, de ${nf(pts[0].v, 1)} para ${nf(pts[pts.length - 1].v, 1)} ${unit}"></svg>` };
const ro = new ResizeObserver(() => charts.forEach(([i, p, u]) => { const e = document.getElementById(i); if (e) lineChart(e, p, u) }));

// ---------- telas ----------
function vProfile(first) {
  const p = prof() || S.draft || { sex: 'f', goal: 'perder', activity: 1.375, level: 'ini', place: 'academia', days: 3, diet: 'tudo' };
  const num = (id, l, min, max, step = 1, req = 'required') => `<label>${l}<input id="p-${id}" name="${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${esc(p[id])}" ${req}></label>`;
  const sel = (id, l, o) => `<label>${l}<select id="p-${id}" name="${id}">${opts(o, p[id])}</select></label>`;
  const t = first ? null : T();
  return `<section class="band hero"><h1>${first ? 'Monte sua vida fitness' : 'Perfil e metas'}</h1><p>${first ? 'Responda uma vez e receba treino da semana, meta de calorias, cardápio e água do dia.' : `Olá${p.name ? ', ' + esc(p.name) : ''}. Mudou algo? Atualize aqui e as metas são recalculadas.`}</p>${first ? barbell({ tr: .75, sl: .5, wa: .6, hb: .35 }) : ''}</section>
  <section class="band"><div class="grid"><form data-f="profile">
  <fieldset><legend>Sobre você</legend><div class="f2"><label>Nome ou apelido<input id="p-name" name="name" maxlength="40" value="${esc(p.name)}" autocomplete="given-name"></label>${num('age', 'Idade', 12, 100)}${num('height', 'Altura (cm)', 120, 230)}${num('weight', first ? 'Peso (kg)' : 'Peso inicial (kg)', 30, 350, .1)}
  ${sel('sex', 'Fórmula de metabolismo', [['f', 'Feminina'], ['m', 'Masculina'], ['x', 'Média das duas']])}${sel('activity', 'Rotina', [[1.2, 'Sentado o dia todo'], [1.375, 'Leve, treino 1 a 3x'], [1.55, 'Moderada, treino 3 a 5x'], [1.725, 'Intensa, treino 6x ou mais']])}</div>
  <label class="c"><input id="p-special" type="checkbox" name="special"${p.special ? ' checked' : ''}>Estou grávida, amamentando ou tenho condição de saúde que afeta treino ou dieta</label></fieldset>
  <fieldset><legend>Objetivo e treino</legend><div class="f2">${sel('goal', 'Objetivo', [['perder', 'Perder gordura'], ['manter', 'Manter e ganhar saúde'], ['ganhar', 'Ganhar massa']])}${sel('level', 'Experiência', [['ini', 'Iniciante'], ['int', 'Intermediária'], ['ava', 'Avançada']])}${sel('place', 'Onde treina', [['academia', 'Academia'], ['casa', 'Em casa, sem equipamento'], ['halteres', 'Em casa, com halteres']])}${sel('days', 'Dias por semana', [2, 3, 4, 5].map(x => [x, x + ' dias']))}</div></fieldset>
  <fieldset><legend>Alimentação</legend><div class="f2">${sel('diet', 'Tipo de cardápio', Object.entries(DIETS).map(([k, v]) => [k, v[0]]))}${num('kcal', 'Meta própria de kcal (opcional)', 1200, 6000, 10, '')}</div></fieldset>
  <button class="p">${first ? 'Criar meu plano' : 'Salvar perfil'}</button></form>
  <div class="stackv">${first ? `<h2>O que você vai ter</h2><ul><li>${PROG.length} programas de treino e ${Object.keys(EX).length} exercícios explicados</li><li>Registro de cargas com cronômetro de descanso</li><li>Diário alimentar com ${Object.keys(FOOD).length} alimentos</li><li>Cardápio semanal e lista de compras automática</li><li>Água, sono, hábitos, peso e medidas</li></ul>` : `<h2>Suas metas</h2>${t.note ? `<p class="warn">${t.note}</p>` : ''}<div><span class="big">${nf(t.k)}</span> <span class="unit">kcal por dia</span></div>
  <p>${nf(t.p)} g de proteína, ${nf(t.c)} g de carboidrato, ${nf(t.f)} g de gordura e ${nf(t.water / 1000, 2)} litros de água.</p><p class="s">Metabolismo basal estimado: ${nf(t.bmr)} kcal. Gasto diário estimado: ${nf(t.tdee)} kcal.${p.age >= 18 && !p.special ? ` IMC: ${nf(t.bmi, 1)} (referência geral para adultos: 18,5 a 24,9; não distingue músculo de gordura).` : ''}</p>
  <h2>Hábitos diários</h2><div>${(p.habits || []).map(h => `<div class="li"><span>${esc(h.name)}</span><button class="t" data-a="delhabit" data-v="${esc(h.id)}">Remover</button></div>`).join('')}</div><form data-f="habit" class="row"><input id="h-name" name="name" maxlength="50" required placeholder="Novo hábito" aria-label="Novo hábito" style="flex:1"><button>Adicionar</button></form>
  <h2>Seus dados</h2><div class="row"><button data-a="copy">Copiar backup</button><button data-a="dlg" data-t="import">Restaurar backup</button><button data-a="dlg" data-t="wipe">Apagar tudo</button></div>`}
  <p class="s">As metas usam a fórmula de Mifflin-St Jeor e são estimativas. O app não substitui médico, nutricionista ou profissional de educação física. Pare o exercício e procure ajuda se sentir dor no peito, tontura ou falta de ar fora do normal.</p></div></div></section>`;
}
function vHoje() {
  const x = day(), p = prof(), t = T(), a = done(S.date), w = planned(S.date), tot = sum(x.food), ss = sessions().filter(s => s.date === S.date), isT = S.date === iso(), st = streak();
  const start = addD(S.date, -pd(S.date).getDay()), week = Array.from({ length: 7 }, (_, i) => addD(start, i));
  return `<section class="band hero"><div class="row sb"><h1>${isT ? 'Hoje sua' : 'Nesse dia, sua'} barra está ${a.all}% carregada</h1><span>${st > 1 ? `<b>${st} dias seguidos</b> registrando` : 'Cada registro enche uma anilha'}</span></div>${barbell(a)}
  <div class="days" style="margin-top:12px">${week.map(d => `<button data-a="date" data-v="${d}" aria-pressed="${d === S.date}" ${d > iso() ? 'disabled' : ''} aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}">${WD[pd(d).getDay()].slice(0, 3)}<b>${pd(d).getDate()}</b></button>`).join('')}</div>
  <div class="row sb" style="margin-top:8px"><button class="t" data-a="date" data-v="${addD(S.date, -7)}">Semana anterior</button>${isT ? '' : `<button class="t" data-a="date" data-v="${iso()}">Voltar para hoje</button>`}</div></section>
  <section class="band"><div class="grid"><div class="stackv"><h2>Treino</h2>${ss.length ? ss.map(s => `<p><b>${esc(s.name)}</b> concluído em ${nf(s.min)} min, ${(s.sets || []).length === 1 ? "1 série" : (s.sets || []).length + " séries"}.</p>`).join('') : w ? `<h3>${esc(w.n)}</h3><ul>${w.items.map(i => `<li>${esc(EX[i.ex]?.n)}, ${i.sets} x ${esc(i.reps)}</li>`).join('')}</ul>` : '<p>Dia de descanso. Uma caminhada leve ou alongamento cai bem.</p>'}
  <div class="row">${active ? '<button class="p" data-a="resume">Continuar treino aberto</button>' : w && !ss.length && isT ? `<button class="p" data-a="start" data-v="${w.id}">Começar treino</button>` : ''}<a class="btn" href="#treinos">Ver a semana</a></div></div>
  <div class="stackv"><h2>Alimentação</h2><div><span class="big">${nf(tot.k)}</span> <span class="unit">de ${nf(t.k)} kcal</span></div>${bar('Proteína', tot.p, t.p, 'g', 'var(--red)')}${bar('Carboidrato', tot.c, t.c, 'g', 'var(--yel)')}${bar('Gordura', tot.f, t.f, 'g', 'var(--blue)')}<div class="row"><button class="p" data-a="dlg" data-t="food">Registrar comida</button><a class="btn" href="#dieta">Abrir dieta</a></div></div></div></section>
  <section class="band tint"><div class="grid"><div class="stackv"><h2>Água</h2><div><span class="big">${nf(x.water / 1000, 2)}</span> <span class="unit">de ${nf(t.water / 1000, 2)} litros</span></div><div class="bar"><i style="width:${a.wa * 100}%;background:var(--blue)"></i></div><div class="row">${[200, 300, 500].map(m => `<button data-a="water" data-v="${m}">+${m} ml</button>`).join('')}<button data-a="water" data-v="-200" ${x.water ? '' : 'disabled'}>−200 ml</button></div>
  <h2 style="margin-top:14px">Sono</h2><label>Horas dormidas<input id="sleep" data-c="sleep" type="number" inputmode="decimal" min="0" max="24" step="0.5" value="${x.sleep || ''}"></label><p class="s">Para a maioria dos adultos, a recomendação é de 7 horas ou mais.</p></div>
  <div class="stackv"><h2>Hábitos</h2><div>${(p.habits || []).map(h => `<div class="li"><label class="c"><input type="checkbox" id="hb-${esc(h.id)}" data-c="habit" data-v="${esc(h.id)}"${x.habits[h.id] ? ' checked' : ''}>${esc(h.name)}</label><span class="row" style="gap:5px" role="img" aria-label="${week.filter(d => docs['d-' + d]?.habits?.[h.id]).length} dias nesta semana">${week.map(d => `<i class="dot${docs['d-' + d]?.habits?.[h.id] ? ' on' : ''}"></i>`).join('')}</span></div>`).join('') || '<p>Adicione hábitos no perfil.</p>'}</div><p class="s">As bolinhas mostram a semana, de domingo a sábado.</p></div></div></section>`;
}
function vTreinos() {
  if (active && S.play) return vPlay();
  const tb = S.tab.treinos, pl = plan(), all = [...PROG.flatMap(p => p.w.map((w, i) => [p.id + '.' + i, w.n + ' (' + p.n + ')'])), ...customW().map(c => [c.id, c.name + ' (meu treino)'])];
  let h = `<section class="band hero"><h1>${esc(PROG.find(p => p.id === pl.program)?.n || 'Seus treinos')}</h1><p>${Object.values(pl.sched).filter(Boolean).length} treinos por semana no seu calendário.</p>${active ? '<p style="margin-top:12px"><button class="p" data-a="resume">Continuar treino aberto</button></p>' : ''}${tabs('treinos', [['semana', 'Minha semana'], ['programas', 'Programas'], ['exercicios', 'Exercícios'], ['meus', 'Meus treinos']])}</section><section class="band">`;
  if (tb === 'semana') {
    const w = findW(pl.sched['d' + S.wd]);
    h += `<div class="grid"><div class="sched"><h2>Calendário</h2><p class="s" style="margin:6px 0 10px">Troque o treino de qualquer dia.</p>${[1, 2, 3, 4, 5, 6, 0].map(d => `<div class="li"><span>${WD[d]}</span><select id="sc-${d}" data-c="sched" data-v="${d}" aria-label="Treino de ${WD[d]}">${opts([['', 'Descanso'], ...all], pl.sched['d' + d] || '')}</select><button class="t" data-a="wd" data-v="${d}" aria-pressed="${S.wd === d}">Ver</button></div>`).join('')}</div>
    <div class="stackv"><h2>${WD[S.wd]}: ${w ? esc(w.n) : 'descanso'}</h2>${w ? `<div>${w.items.map(i => `<div class="li"><button class="t" style="justify-content:flex-start;text-align:left" data-a="dlg" data-t="ex" data-v="${esc(i.ex)}">${esc(EX[i.ex]?.n)}</button><span class="s">${setTxt(i)}</span></div>`).join('')}</div><button class="p" data-a="start" data-v="${esc(w.id)}">Começar treino</button>` : '<p>O músculo se recupera e cresce no descanso. Se quiser se mexer, faça algo leve.</p>'}
    <details><summary>Como aquecer e evoluir a carga</summary><ul><li>Aqueça 5 minutos e faça uma ou duas séries leves do primeiro exercício.</li><li>Escolha uma carga em que sobrem 1 a 3 repetições no fim da série.</li><li>Quando completar o máximo de repetições em todas as séries, aumente a menor carga possível no próximo treino.</li><li>Dor muscular leve é comum. Dor na articulação é sinal para parar e trocar o exercício.</li></ul></details></div></div>`;
  } else if (tb === 'programas') h += `<p style="margin-bottom:20px">Escolher um programa substitui o calendário da semana. O histórico continua salvo.</p><div class="grid">${PROG.map(p => `<article class="prog"><h2>${p.n}</h2><p class="s">${p.lv}, ${p.w.length} dias, ${p.pl.toLowerCase()}</p><p>${p.d}</p><details><summary>Ver os treinos</summary>${p.w.map(w => `<h3 style="margin-top:10px">${w.n}</h3><ul>${w.items.map(i => `<li>${EX[i.ex].n}, ${i.sets} x ${i.reps}</li>`).join('')}</ul>`).join('')}</details><button ${pl.program === p.id ? 'disabled' : ''} data-a="prog" data-v="${p.id}">${pl.program === p.id ? 'Programa atual' : 'Usar este programa'}</button></article>`).join('')}</div>`;
  else if (tb === 'exercicios') h += `<div class="f2"><label>Buscar<input id="exq" data-i="exq" type="search" value="${esc(S.q)}" placeholder="Ex.: agachamento"></label><label>Músculo<select id="exg" data-c="exg">${opts([['', 'Todos'], ...[...new Set(Object.values(EX).map(e => e.g))].map(g => [g, g])], S.grp)}</select></label></div><div id="exres" style="margin-top:16px">${exList()}</div>`;
  else h += `<div class="row sb"><h2>Meus treinos</h2><button class="p" data-a="newc">Criar treino</button></div>${customW().map(c => `<div class="li"><div><b>${esc(c.name)}</b><br><small>${c.items.length} ${c.items.length === 1 ? "exercício" : "exercícios"}</small></div><button data-a="start" data-v="${esc(c.id)}" ${c.items.length ? '' : 'disabled'}>Começar</button><button data-a="editc" data-v="${esc(c.id)}">Editar</button></div>`).join('') || '<p style="margin-top:14px">Monte um treino do seu jeito com qualquer exercício da biblioteca. Depois ele aparece no calendário.</p>'}`;
  return h + '</section>';
}
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const exList = () => Object.values(EX).filter(e => (!S.grp || e.g === S.grp) && norm(e.n + e.g + e.e).includes(norm(S.q))).map(e => `<div class="li"><div><b>${e.n}</b><br><small>${e.g}, ${e.e.toLowerCase()}</small></div><button data-a="dlg" data-t="ex" data-v="${e.id}">Como fazer</button></div>`).join('') || '<p>Nenhum exercício encontrado.</p>';
function vPlay() {
  const tot = active.items.reduce((n, i) => n + i.sets.length, 0), dn = active.items.reduce((n, i) => n + i.sets.filter(s => s.done).length, 0);
  return `<section class="band hero"><div class="row sb"><h1>${esc(active.name)}</h1><button data-a="pause">Minimizar</button></div><p id="pcount">${dn} de ${tot} séries feitas</p></section><section class="band" style="max-width:820px;margin:auto;padding-inline:16px">${active.items.map((it, i) => { const e = EX[it.ex], l = lastLoad(it.ex); return `<div class="exb"><div class="row sb"><h2>${esc(e?.n)}</h2><span class="row"><button class="t" data-a="dlg" data-t="ex" data-v="${esc(it.ex)}">Como fazer</button><button class="t" data-a="dlg" data-t="swap" data-v="${i}">Trocar</button></span></div><p class="s">Meta: ${esc(it.reps)} ${/\d(s|min)/.test(it.reps) ? '' : 'repetições'}${it.rest ? `, descanso ${it.rest} s` : ''}${l ? `. Última carga: ${nf(l, 1)} kg` : ''}</p>
  <div class="set s"><span></span><span>Carga (kg)</span><span>Feito (reps ou tempo)</span><span></span></div>${it.sets.map((s, j) => `<div class="set${s.done ? ' done' : ''}"><b>${j + 1}</b><input id="k${i}-${j}" data-i="set" data-v="${i},${j},kg" type="number" inputmode="decimal" min="0" max="1000" step="0.5" value="${esc(s.kg)}" aria-label="Carga da série ${j + 1}"><input id="r${i}-${j}" data-i="set" data-v="${i},${j},reps" type="number" inputmode="numeric" min="0" max="1000" value="${esc(s.reps)}" aria-label="Resultado da série ${j + 1}"><button data-a="done" data-v="${i},${j}" aria-pressed="${!!s.done}" aria-label="Concluir série ${j + 1}">OK</button></div>`).join('')}<div class="row"><button class="t" data-a="addset" data-v="${i}">Mais uma série</button>${it.sets.length > 1 ? `<button class="t" data-a="rmset" data-v="${i}">Tirar a última</button>` : ''}</div></div>` }).join('')}
  <div class="row"><button class="p" data-a="finish">Finalizar treino</button><button data-a="dlg" data-t="discard">Descartar</button></div></section>`;
}
const pickMeal = (w, slot) => { const d = prof().diet, l = mealsFor(slot, d), o = docs.menu?.picks?.[w + slot] || 0; return scaleMeal(l[(w + o) % l.length], T().k * SLOTS.find(s => s[0] === slot)[2]) };
const itTxt = i => { const f = foods()[i.f], n = i.g / f.u, m = f.ul.match(/^1 (unidade|fatia|bife|filé|dose|lata|pote)\b/); return `${f.n}, ${f.fl.includes('u') ? `${nf(n, 1)} ${m && n !== 1 ? m[1] + 's' : m ? m[1] : 'un'} (${nf(i.g)} g)` : nf(i.g) + ' g'}` };
function vDieta() {
  const tb = S.tab.dieta, x = day(), t = T(), tot = sum(x.food), left = t.k - tot.k;
  let h = `<section class="band hero"><h1>${left >= 0 ? `Faltam ${nf(left)} kcal para a meta` : `Você passou ${nf(-left)} kcal da meta`}</h1><p>${left < 0 ? 'Um dia acima não muda o resultado da semana. Siga normalmente na próxima refeição.' : fd(S.date, { weekday: 'long', day: 'numeric', month: 'long' }) + `. Meta de ${nf(t.k)} kcal.`}</p>${t.note ? `<p class="warn" style="margin-top:12px">${t.note}</p>` : ''}${tabs('dieta', [['diario', 'Diário'], ['cardapio', 'Cardápio'], ['compras', 'Lista de compras'], ['alimentos', 'Alimentos']])}</section><section class="band">`;
  const wdr = `<div class="days" style="margin-bottom:24px">${WD.map((n, i) => `<button data-a="wd" data-v="${i}" aria-pressed="${S.wd === i}">${n.slice(0, 3)}</button>`).join('')}</div>`;
  if (tb === 'diario') h += `<div class="grid" style="margin-bottom:26px">${bar('Proteína', tot.p, t.p, 'g', 'var(--red)')}${bar('Carboidrato', tot.c, t.c, 'g', 'var(--yel)')}${bar('Gordura', tot.f, t.f, 'g', 'var(--blue)')}</div><div class="row sb" style="margin-bottom:18px"><button data-a="date" data-v="${addD(S.date, -1)}">Dia anterior</button><button data-a="date" data-v="${addD(S.date, 1)}" ${S.date >= iso() ? 'disabled' : ''}>Próximo dia</button></div><div class="grid">${SLOTS.map(([s, n]) => { const l = x.food.filter(f => f.slot === s); return `<div><div class="row sb"><h2>${n}</h2><span>${nf(sum(l).k)} kcal</span></div>${l.map(f => `<div class="li"><div>${esc(f.name)}<br><small>${nf(f.g)} g, ${nf(f.k)} kcal, ${nf(f.p)} g de proteína</small></div><button class="t" data-a="dlg" data-t="food" data-e="${esc(f.id)}">Editar</button><button class="t" data-a="delfood" data-v="${esc(f.id)}">Tirar</button></div>`).join('')}<div class="row" style="margin-top:8px"><button data-a="dlg" data-t="food" data-v="${s}">Adicionar</button>${l.length ? '' : `<button class="t" data-a="usemeal" data-v="${pd(S.date).getDay()},${s}">Usar o do cardápio</button>`}</div></div>` }).join('')}</div>`;
  else if (tb === 'cardapio') { const ms = SLOTS.map(([s]) => pickMeal(S.wd, s)), tt = sum(ms.map(m => m.t)); h += wdr + `<div class="row sb" style="margin-bottom:20px"><h2>${WD[S.wd]}: ${nf(tt.k)} kcal</h2><p>${nf(tt.p)} g de proteína (meta ${nf(t.p)}), ${nf(tt.c)} g de carboidrato, ${nf(tt.f)} g de gordura</p></div><div class="grid">${ms.map((m, i) => `<article class="prog"><p class="s">${SLOTS[i][1]}, ${nf(m.t.k)} kcal</p><h2>${m.n}</h2><ul>${m.it.map(i => `<li>${itTxt(i)}</li>`).join('')}</ul><p class="s">${m.how}</p><div class="row"><button data-a="usemeal" data-v="${S.wd},${m.s}">Registrar no diário</button><button class="t" data-a="swapmeal" data-v="${S.wd},${m.s}">Trocar opção</button></div></article>`).join('')}</div><p class="s" style="margin-top:24px">Cardápio: ${DIETS[prof().diet][0].toLowerCase()}. Pesos de alimentos prontos para comer. O app não controla alergias: confira sempre os rótulos.</p>`; }
  else if (tb === 'compras') { const g = {}; WD.forEach((_, w) => SLOTS.forEach(([s]) => pickMeal(w, s).it.forEach(i => g[i.f] = (g[i.f] || 0) + i.g))); const ck = docs.shop?.checked || {}, cats = [...new Set(Object.keys(g).map(f => FOOD[f].cat))]; h += `<div class="row sb" style="margin-bottom:18px"><p>Tudo o que o cardápio da semana usa, para uma pessoa. Grãos, massas, carnes e legumes estão em peso já cozido; cru, arroz e feijão pesam cerca de 40% disso.</p><button data-a="clearshop">Desmarcar tudo</button></div><div class="grid">${cats.map(c => `<div><h2>${c}</h2>${Object.entries(g).filter(([f]) => FOOD[f].cat === c).map(([f, q]) => `<div class="li"><label class="c"><input type="checkbox" id="sh-${f}" data-c="shop" data-v="${f}"${ck[f] ? ' checked' : ''}>${FOOD[f].n}</label><span>${FOOD[f].fl.includes('u') ? nf(q / FOOD[f].u) + ' un' : q >= 1000 ? nf(q / 1000, 1) + ' kg' : nf(q) + ' g'}</span></div>`).join('')}</div>`).join('')}</div>`; }
  else h += `<div class="grid"><div><h2>Buscar alimento</h2><input id="fq" data-i="fq" type="search" placeholder="Ex.: frango" aria-label="Buscar alimento" style="margin:12px 0" value="${esc(S.fq)}"><div id="fres">${foodList(S.fq || '', 'info')}</div></div><form data-f="newfood"><h2>Cadastrar alimento</h2><p class="s">Copie os valores por 100 g do rótulo.</p><label>Nome<input id="nf-name" name="name" required maxlength="60"></label><div class="f2">${[['k', 'Calorias (kcal)', 900], ['p', 'Proteína (g)', 100], ['c', 'Carboidrato (g)', 100], ['f', 'Gordura (g)', 100]].map(([k, n, m]) => `<label>${n}<input id="nf-${k}" name="${k}" type="number" inputmode="decimal" min="0" max="${m}" step="0.1" required></label>`).join('')}</div><button class="p">Salvar alimento</button></form></div>`;
  return h + '</section>';
}
const foodList = (q, mode) => { const l = Object.values(foods()).filter(f => norm(f.n + ' ' + f.cat).includes(norm(q))); return l.slice(0, 40).map(f => `<div class="li"><div><b>${esc(f.n)}</b><br><small>100 g: ${nf(f.k)} kcal, P ${nf(f.p, 1)}, C ${nf(f.c, 1)}, G ${nf(f.f, 1)}</small></div>${mode === 'pick' ? `<button data-a="pick" data-v="${esc(f.id)}">Escolher</button>` : f.id.startsWith('f-') ? `<button class="t" data-a="delcf" data-v="${esc(f.id)}">Excluir</button>` : `<button data-a="dlg" data-t="food" data-g="${esc(f.id)}">Registrar</button>`}</div>`).join('') + (l.length > 40 ? '<p class="s">Digite para ver mais alimentos.</p>' : '') || '<p>Nada encontrado. Você pode cadastrar esse alimento em Dieta, aba Alimentos.</p>' };
function vProg() {
  const tb = S.tab.progresso, w = weights(), wk = w.filter(x => x.weight), ss = sessions(), d = wk.length > 1 ? wk[wk.length - 1].weight - wk[0].weight : 0;
  let h = `<section class="band hero"><h1>${wk.length > 1 ? (Math.abs(d) < .1 ? 'Seu peso está estável' : `${nf(Math.abs(d), 1)} kg a ${d < 0 ? 'menos' : 'mais'} desde ${fd(wk[0].date)}`) : 'Seu progresso'}</h1><p>${ss.length} ${ss.length === 1 ? 'treino concluído' : 'treinos concluídos'} no total.</p>${tabs('progresso', [['peso', 'Peso e medidas'], ['cargas', 'Cargas'], ['historico', 'Histórico']])}</section><section class="band">`;
  if (tb === 'peso') h += `<div class="grid"><div class="stackv"><h2>Peso</h2>${wk.length ? chart('cw', wk.map(x => ({ d: x.date, v: +x.weight })), 'kg') : '<p>Registre seu peso para começar o gráfico. Uma vez por semana, no mesmo horário, já basta.</p>'}${w.slice().reverse().slice(0, 12).map(x => `<div class="li"><div><b>${fd(x.date, { day: 'numeric', month: 'long' })}</b><br><small>${[['weight', 'Peso', 'kg'], ['waist', 'Cintura', 'cm'], ['hip', 'Quadril', 'cm'], ['arm', 'Braço', 'cm'], ['thigh', 'Coxa', 'cm']].filter(m => x[m[0]]).map(m => `${m[1]} ${nf(x[m[0]], 1)} ${m[2]}`).join(', ')}</small></div><button class="t" data-a="delw" data-v="${x.id}">Tirar</button></div>`).join('')}</div>
  <form data-f="weight"><h2>Novo registro</h2><label>Data<input id="w-date" name="date" type="date" max="${iso()}" placeholder="hoje"><small>Em branco, vale hoje.</small></label><div class="f2">${[['weight', 'Peso (kg)', 30, 350], ['waist', 'Cintura (cm)', 40, 250], ['hip', 'Quadril (cm)', 40, 250], ['arm', 'Braço (cm)', 10, 80], ['thigh', 'Coxa (cm)', 20, 120]].map(m => `<label>${m[1]}<input id="w-${m[0]}" name="${m[0]}" type="number" inputmode="decimal" min="${m[2]}" max="${m[3]}" step="0.1"></label>`).join('')}</div><button class="p">Salvar registro</button><p class="s">O peso oscila de 1 a 2 kg por água e comida. Olhe a tendência de várias semanas.</p></form></div>`;
  else if (tb === 'cargas') {
    const best = {}; ss.slice().reverse().forEach(s => { const m = {}; (s.sets || []).forEach(y => { if (+y.kg) m[y.ex] = Math.max(m[y.ex] || 0, +y.kg) }); for (const e in m) (best[e] ??= []).push({ d: s.date, v: m[e] }) }); const ids = Object.keys(best).filter(e => EX[e]), cur = ids.includes(S.lift) ? S.lift : ids[0];
    h += cur ? `<div class="grid"><div class="stackv"><label>Exercício<select id="lift" data-c="lift">${opts(ids.map(i => [i, EX[i].n]), cur)}</select></label>${chart('cl', best[cur], 'kg')}</div><div><h2>Recordes de carga</h2>${ids.map(i => [i, Math.max(...best[i].map(p => p.v))]).sort((a, b) => b[1] - a[1]).map(([i, v]) => `<div class="li"><span>${EX[i].n}</span><b>${nf(v, 1)} kg</b></div>`).join('')}</div></div>` : '<h2>Nenhuma carga registrada</h2><p>Finalize um treino anotando os quilos e veja aqui a evolução de cada exercício.</p>';
  } else {
    const ws = addD(iso(), -new Date().getDay()), wks = Array.from({ length: 8 }, (_, i) => addD(ws, -7 * (7 - i))).map(a => ({ a, n: ss.filter(s => s.date >= a && s.date < addD(a, 7)).length })), mx = Math.max(1, ...wks.map(x => x.n));
    h += `<div class="grid"><div class="stackv"><h2>Treinos por semana</h2>${wks.map(x => `<div class="row" style="flex-wrap:nowrap"><span style="width:76px;flex:none">${fd(x.a)}</span><div class="bar" style="flex:1"><i style="width:${x.n / mx * 100}%;background:var(--acc)"></i></div><b style="width:20px">${x.n}</b></div>`).join('')}</div><div><h2>Últimos treinos</h2>${ss.slice(0, 40).map(s => `<details><summary>${fd(s.date)}: ${esc(s.name)}, ${nf(s.min)} min</summary><ul>${[...new Set((s.sets || []).map(y => y.ex))].map(e => `<li>${esc(EX[e]?.n)}: ${s.sets.filter(y => y.ex === e).map(y => (+y.kg ? nf(y.kg, 1) + ' kg x ' : '') + esc(y.reps || '-')).join('; ')}</li>`).join('')}</ul><button class="t" data-a="dels" data-v="${esc(s.id)}">Excluir treino</button></details>`).join('') || '<p>Seu primeiro treino aparece aqui.</p>'}</div></div>`;
  }
  return h + '</section>';
}

// ---------- janelas ----------
function drawDlg() {
  const D = S.dlg; if (!D) { if (dlg.open) dlg.close(); return }
  let h = '';
  if (D.t === 'ex') { const e = EX[D.v]; h = `<div class="stackv"><h2>${e.n}</h2><p class="s">${e.g}, ${e.e.toLowerCase()}</p><p>${e.h}</p><a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('como fazer ' + e.n + ' execução correta')}">Procurar vídeo no YouTube</a></div>` }
  else if (D.t === 'swap') { const it = active.items[D.v], g = EX[it.ex].g; h = `<h2>Trocar ${EX[it.ex].n}</h2>${Object.values(EX).filter(e => e.g === g && e.id !== it.ex).map(e => `<div class="li"><div>${e.n}<br><small>${e.e}</small></div><button data-a="doswap" data-v="${D.v},${e.id}">Usar</button></div>`).join('')}` }
  else if (D.t === 'food') {
    if (!D.g) h = `<h2>Escolha o alimento</h2><input id="dq" data-i="dq" type="search" aria-label="Buscar alimento" placeholder="Ex.: arroz" style="margin:12px 0"><div id="dres">${foodList('', 'pick')}</div>`;
    else { const f = D.food || foods()[D.g]; h = `<form data-f="addfood"><h2>${esc(f.n)}</h2><div class="f2"><label>Quantidade (g ou ml)<input id="ag" data-i="ag" name="g" type="number" inputmode="decimal" min="1" max="5000" step="any" required value="${D.q ?? f.u}"></label><label>Refeição<select id="as" name="slot">${opts(SLOTS, D.v || guessSlot())}</select></label></div><p class="s">Medida comum: ${esc(f.ul)} = ${nf(f.u)} g</p><div class="row">${[.5, 1, 1.5, 2, 3].map(n => `<button type="button" data-a="qty" data-v="${f.u * n}">${nf(n, 1)}x</button>`).join('')}</div><p id="am">${foodCalc(f, D.q ?? f.u)}</p><button class="p">${D.e ? 'Salvar' : 'Adicionar ao diário'}</button></form>` }
  }
  else if (D.t === 'custom') { const c = D.c; h = `<form data-f="custom"><h2>${D.id ? 'Editar treino' : 'Novo treino'}</h2><label>Nome<input id="cn" data-i="cn" name="name" required maxlength="50" value="${esc(c.name)}"></label>${c.items.map((i, k) => `<div style="border-top:1px solid var(--line);padding-top:12px"><div class="row sb"><b>${EX[i.ex].n}</b><span class="row"><button type="button" class="t" data-a="cup" data-v="${k}" ${k ? '' : 'disabled'}>Subir</button><button type="button" class="t" data-a="crm" data-v="${k}">Tirar</button></span></div><div class="f2" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['sets', 'Séries', 'number'], ['reps', 'Repetições', 'text'], ['rest', 'Descanso (s)', 'number']].map(([a, n, t]) => `<label>${n}<input id="c${a}${k}" data-i="ci" data-v="${k},${a}" type="${t}" ${t === 'number' ? `min="${a === 'sets' ? 1 : 0}" max="${a === 'sets' ? 12 : 600}"` : 'maxlength="12"'} required value="${esc(i[a])}"></label>`).join('')}</div></div>`).join('')}<label>Adicionar exercício<select id="cadd" data-c="cadd"><option value="">Escolha…</option>${opts(Object.values(EX).map(e => [e.id, e.g + ': ' + e.n]))}</select></label><div class="row"><button class="p" ${c.items.length ? '' : 'disabled'}>Salvar treino</button>${D.id ? `<button type="button" data-a="delc" data-v="${esc(D.id)}">Excluir</button>` : ''}</div></form>` }
  else if (D.t === 'import') h = `<form data-f="import"><h2>Restaurar backup</h2><p>Cole o texto copiado antes. Itens com a mesma data são substituídos.</p><textarea id="imp" name="txt" rows="7" required aria-label="Texto do backup"></textarea><button class="p">Restaurar</button></form>`;
  else if (D.t === 'wipe') h = `<div class="stackv"><h2>Apagar tudo?</h2><p>Perfil, treinos, diário e medidas serão apagados. Não dá para desfazer. Copie um backup antes, se quiser guardar.</p><button class="p" data-a="wipe">Apagar meus dados</button></div>`;
  else if (D.t === 'discard') h = `<div class="stackv"><h2>Descartar este treino?</h2><p>As séries marcadas não serão salvas.</p><button class="p" data-a="discard">Descartar treino</button></div>`;
  dlg.innerHTML = h + '<p style="margin-top:14px"><button class="t" data-a="close">Fechar</button></p>'; if (!dlg.open) dlg.showModal();
}
const guessSlot = () => { const h = new Date().getHours(); return h < 10 ? 'cafe' : h < 15 ? 'almoco' : h < 18 ? 'lanche' : 'jantar' };
const foodCalc = (f, g) => { const m = macro(f, +g || 0); return `<b>${nf(m.k)} kcal</b>, ${nf(m.p, 1)} g de proteína, ${nf(m.c, 1)} g de carboidrato, ${nf(m.f, 1)} g de gordura` };
const openDlg = d => { S.dlg = d; dlg.innerHTML = ''; drawDlg(); dlg.scrollTop = 0 };
dlg.addEventListener('close', () => { S.dlg = null });
dlg.addEventListener('click', e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close() } });

let tt; function toast(m, undo) { const t = $('#toast'); t.innerHTML = '<div></div>'; t.firstChild.textContent = m; if (undo) { const b = document.createElement('button'); b.textContent = 'Desfazer'; b.onclick = () => { undo(); t.innerHTML = '' }; t.firstChild.append(b) } clearTimeout(tt); tt = setTimeout(() => t.innerHTML = '', 6000) }

// ---------- cronômetro ----------
let rest = null, ri, ac;
function startRest(s) { if (!s) return; try { ac ??= new AudioContext(); ac.resume() } catch { } rest = Date.now() + s * 1000; clearInterval(ri); ri = setInterval(tick, 250); $('#timer').innerHTML = '<span>Descanso</span><span class="big" id="tc"></span><span class="row"><button data-a="plus">+15 s</button><button data-a="skip">Pular</button></span>'; $('#timer').hidden = false; tick() }
function tick() { const l = Math.ceil((rest - Date.now()) / 1000); if (l <= 0) { stopRest(); toast('Descanso terminou. Próxima série!'); try { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .4) } catch { } try { navigator.vibrate?.(300) } catch { } return } $('#tc').textContent = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0') }
function stopRest() { clearInterval(ri); rest = null; $('#timer').hidden = true }

// ---------- desenho ----------
function render() {
  if (!ready) return;
  const y = scrollY, fid = document.activeElement?.id; charts = []; ro.disconnect();
  document.querySelectorAll('nav a').forEach(a => { const on = a.hash === '#' + S.view; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') });
  const keep = {}; app.querySelectorAll('form[data-f] [id]').forEach(e => { if (e.type !== 'checkbox' && e.value !== e.defaultValue && e.tagName !== 'SELECT') keep[e.id] = e.value });
  $('nav').hidden = !prof();
  app.innerHTML = !prof() ? vProfile(true) : ({ hoje: vHoje, treinos: vTreinos, dieta: vDieta, progresso: vProg, perfil: () => vProfile(false) }[S.view] || vHoje)();
  for (const i in keep) { const e = document.getElementById(i); if (e && !sent) e.value = keep[i] } sent = false;
  charts.forEach(([i]) => ro.observe(document.getElementById(i)));
  if (fid && !dlg.open) document.getElementById(fid)?.focus({ preventScroll: true }); scrollTo(0, y);
}
let sent = false;
const saveA = () => LS.set('mlf-active', active);
const go = v => { if (S.view === v) { render(); return } location.hash = v };
function route() { const v = location.hash.slice(1); S.view = ['hoje', 'treinos', 'dieta', 'progresso', 'perfil'].includes(v) ? v : 'hoje'; render(); scrollTo(0, 0) }
addEventListener('hashchange', route);

// ---------- ações ----------
const mk = (w) => ({ name: w.n, wid: w.id, start: Date.now(), items: w.items.map(i => ({ ex: i.ex, reps: i.reps, rest: +i.rest, sets: Array.from({ length: +i.sets }, () => ({ kg: lastLoad(i.ex) || '', reps: parseInt(i.reps) || '', done: false })) })) });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const A = {
  tab(v) { S.tab[S.view] = v; render() }, date(v) { S.date = v; render() }, wd(v) { S.wd = +v; render() },
  dlg(v, b) { const d = { t: b.dataset.t, v }; if (b.dataset.g) d.g = b.dataset.g; if (b.dataset.e) { const f = day().food.find(x => x.id === b.dataset.e); if (!f) return; const r = 100 / f.g; Object.assign(d, { e: f.id, g: f.fid || 'x', v: f.slot, q: f.g, food: foods()[f.fid] || { n: f.name, k: f.k * r, p: f.p * r, c: f.c * r, f: f.f * r, u: 100, ul: '100 g' } }) } openDlg(d) },
  close() { dlg.close() }, pick(v) { openDlg({ ...S.dlg, g: v }) },
  qty(v) { $('#ag').value = v; $('#ag').dispatchEvent(new Event('input', { bubbles: true })) },
  water(v) { setDay(x => x.water = Math.max(0, Math.min(10000, x.water + +v))) },
  prog(v) { const old = docs.plan; put('plan', { program: v, sched: schedOf(PROG.find(p => p.id === v)) }); toast('Programa aplicado na sua semana.', () => old && put('plan', old)) },
  start(v) { if (active) { S.play = true; go('treinos'); toast('Você já tem um treino aberto. Finalize ou descarte antes.'); return } const w = findW(v); if (!w) return; active = mk(w); saveA(); S.play = true; go('treinos'); scrollTo(0, 0) },
  resume() { S.play = true; go('treinos') }, pause() { S.play = false; render() },
  done(v, b) { const [i, j] = v.split(','), s = active.items[i].sets[j]; s.done = !s.done; saveA(); b.setAttribute('aria-pressed', s.done); b.parentNode.classList.toggle('done', s.done); const all = active.items.flatMap(x => x.sets); $('#pcount').textContent = `${all.filter(x => x.done).length} de ${all.length} séries feitas`; if (s.done) startRest(active.items[i].rest) },
  addset(v) { const s = active.items[v].sets; s.push({ ...s[s.length - 1], done: false }); saveA(); render() }, rmset(v) { active.items[v].sets.pop(); saveA(); render() },
  doswap(v) { const [i, e] = v.split(','), it = active.items[i]; it.ex = e; it.sets.forEach(s => { if (!s.done) s.kg = lastLoad(e) || '' }); it.sets.forEach(s => s.done = false); saveA(); dlg.close(); render() },
  finish() { const sets = active.items.flatMap(i => i.sets.filter(s => s.done).map(s => ({ ex: i.ex, kg: +s.kg || 0, reps: +s.reps || 0 }))); if (!sets.length) { toast('Marque pelo menos uma série com OK antes de finalizar.'); return } const rec = [...new Set(sets.map(s => s.ex))].filter(e => { const old = lastBest(e), m = Math.max(...sets.filter(s => s.ex === e).map(s => s.kg)); return old && m > old }).length; const s = { date: iso(), name: active.name, min: Math.max(1, Math.min(300, Math.round((Date.now() - active.start) / 6e4))), sets }; active = null; saveA(); stopRest(); S.play = false; S.date = iso(); put('s-' + uid(), s, false); go('hoje'); toast(rec ? `Treino salvo com ${rec} ${rec > 1 ? 'recordes' : 'recorde'} de carga!` : 'Treino salvo. Anilha vermelha completa!') },
  discard() { active = null; saveA(); stopRest(); S.play = false; dlg.close(); render() },
  plus() { rest += 15000; tick() }, skip: stopRest,
  delfood(v) { const old = clone(day()), d = S.date; setDay(x => x.food = x.food.filter(f => f.id !== v)); toast('Alimento retirado.', () => put('d-' + d, old)) },
  usemeal(v) { const [w, s] = v.split(','), m = pickMeal(+w, s), old = clone(day()), d = S.date; setDay(x => m.it.forEach(i => { const f = FOOD[i.f]; x.food.push({ id: uid(), slot: s, fid: f.id, name: f.n, g: i.g, ...macro(f, i.g) }) })); toast(`${m.n} registrado em ${d === iso() ? 'hoje' : fd(d)}.`, () => put('d-' + d, old)) },
  swapmeal(v) { const [w, s] = v.split(','), picks = { ...docs.menu?.picks }; picks[w + s] = (picks[w + s] || 0) + 1; put('menu', { picks }) },
  clearshop() { put('shop', { checked: {} }) },
  delcf(v) { const o = docs[v]; put(v, null); toast('Alimento excluído.', () => put(v, o)) }, delw(v) { const o = docs[v]; put(v, null); toast('Registro excluído.', () => put(v, o)) }, dels(v) { const o = docs[v]; put(v, null); toast('Treino excluído.', () => put(v, o)) },
  newc() { openDlg({ t: 'custom', c: { name: '', items: [] } }) }, editc(v) { openDlg({ t: 'custom', id: v, c: clone(docs[v]) }) },
  crm(v) { S.dlg.c.items.splice(v, 1); drawDlg() }, cup(v) { const l = S.dlg.c.items; l.splice(v - 1, 0, l.splice(v, 1)[0]); drawDlg() },
  delc(v) { const o = docs[v], op = clone(plan()); const np = clone(op); for (const k in np.sched) if (np.sched[k] === v) np.sched[k] = ''; put(v, null, false); put('plan', np); dlg.close(); toast('Treino excluído.', () => { put(v, o, false); put('plan', op) }) },
  delhabit(v) { const o = clone(prof()), p = clone(o); p.habits = p.habits.filter(h => h.id !== v); put('profile', p); toast('Hábito removido.', () => put('profile', o)) },
  async copy() { try { await navigator.clipboard.writeText(JSON.stringify({ app: 'my-life-fitness', docs })); toast('Backup copiado. Cole em um lugar seguro.') } catch { toast('O navegador não permitiu copiar.') } },
  wipe() { dlg.close(); active = null; saveA(); stopRest(); for (const k of Object.keys(docs)) put(k, null, false); S.view = 'hoje'; render(); toast('Dados apagados.') }
};
const lastBest = ex => Math.max(0, ...sessions().flatMap(s => (s.sets || []).filter(y => y.ex === ex).map(y => +y.kg || 0)));
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v, b) });
document.addEventListener('input', e => {
  const b = e.target, v = b.value; switch (b.dataset.i) {
    case 'exq': S.q = v; $('#exres').innerHTML = exList(); break; case 'fq': S.fq = v; $('#fres').innerHTML = foodList(v, 'info'); break; case 'dq': $('#dres').innerHTML = foodList(v, 'pick'); break;
    case 'ag': S.dlg.q = v; $('#am').innerHTML = foodCalc(S.dlg.food || foods()[S.dlg.g], v); break; case 'cn': S.dlg.c.name = v; break;
    case 'ci': { const [k, a] = b.dataset.v.split(','); S.dlg.c.items[k][a] = a === 'reps' ? v : +v; break } case 'set': { const [i, j, k] = b.dataset.v.split(','); active.items[i].sets[j][k] = v; saveA() }
  }
});
document.addEventListener('change', e => {
  const b = e.target, v = b.value, k = b.dataset.v; switch (b.dataset.c) {
    case 'sleep': setDay(x => x.sleep = Math.max(0, Math.min(24, +v || 0))); break; case 'habit': setDay(x => x.habits[k] = b.checked); break;
    case 'sched': { const p = clone(plan()); p.sched['d' + k] = v; S.wd = +k; put('plan', p); break } case 'exg': S.grp = v; $('#exres').innerHTML = exList(); break; case 'lift': S.lift = v; render(); break;
    case 'shop': put('shop', { checked: { ...docs.shop?.checked, [k]: b.checked } }, false); break; case 'cadd': if (v) { S.dlg.c.items.push({ ex: v, sets: 3, reps: '10', rest: 60 }); drawDlg() }
  }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)); switch (f.dataset.f) {
    case 'profile': { const first = !prof(), old = prof() || {}; const p = { ...old, ...d, special: !!d.special, habits: old.habits || [{ id: 'sono', name: 'Dormir no horário' }, { id: 'passos', name: 'Caminhar 20 minutos' }, { id: 'verd', name: 'Comer verduras ou legumes' }, { id: 'along', name: 'Alongar 5 minutos' }] }; for (const k of ['age', 'height', 'weight', 'activity', 'days', 'kcal']) p[k] = +d[k] || 0; if (!p.kcal) p.kcal = ''; sent = true;
      if (first) { const r = PROG.find(x => x.id === recommend(p)), sc = schedOf(r); if (p.days < r.w.length) Object.keys(sc).slice(p.days).forEach(k => sc[k] = ''); docs.profile = p; put('plan', { program: r.id, sched: sc }, false); put('w-' + iso(), { date: iso(), weight: p.weight }, false) }
      put('profile', p); scrollTo(0, 0); toast(first ? 'Plano criado. Bora começar!' : 'Perfil salvo e metas recalculadas.'); break }
    case 'habit': { const p = clone(prof()), n = d.name.trim(); if (!n) return; (p.habits ??= []).push({ id: uid(), name: n }); sent = true; put('profile', p); break }
    case 'weight': { const dt = d.date || iso(), x = { ...docs['w-' + dt], date: dt }; let any = 0; for (const k of ['weight', 'waist', 'hip', 'arm', 'thigh']) if (d[k]) { x[k] = +d[k]; any = 1 } if (!any) { toast('Preencha pelo menos uma medida.'); return } if (dt > iso()) { toast('A data não pode ser no futuro.'); return } sent = true; put('w-' + dt, x); toast('Registro salvo.'); break }
    case 'newfood': { const id = 'f-' + uid(); sent = true; put(id, { id, n: d.name.trim(), k: +d.k, p: +d.p, c: +d.c, f: +d.f }); toast('Alimento salvo. Ele já aparece na busca.'); break }
    case 'addfood': { const D = S.dlg, fo = D.food || foods()[D.g], it = { id: D.e || uid(), slot: d.slot, fid: D.g, name: fo.n, g: +d.g, ...macro(fo, +d.g) }; dlg.close(); setDay(x => { const i = x.food.findIndex(y => y.id === D.e); i < 0 ? x.food.push(it) : x.food[i] = it }); toast(`${fo.n} registrado.`); break }
    case 'custom': { const D = S.dlg, c = { name: d.name.trim() || 'Meu treino', items: D.c.items.map(i => ({ ...i, sets: Math.max(1, Math.min(12, +i.sets || 3)) })) }; put(D.id || 'c-' + uid(), c); dlg.close(); toast('Treino salvo. Coloque no calendário em Minha semana.'); break }
    case 'import': try { const j = JSON.parse(d.txt); if (j.app !== 'my-life-fitness' || !j.docs?.profile) throw 0; for (const k in j.docs) if (/^(profile|plan|menu|shop|[dswcf]-[\w-]+)$/.test(k) && j.docs[k] && typeof j.docs[k] === 'object') put(k, j.docs[k], false); dlg.close(); render(); toast('Backup restaurado.') } catch { toast('Esse texto não é um backup do My Life Fitness.') }
  }
});
document.addEventListener('visibilitychange', () => { const n = iso(); if (!document.hidden && n !== lastToday) { if (S.date === lastToday) S.date = n; lastToday = n; render() } });

// ---------- início ----------
const note = m => { $('#note').textContent = m || ''; $('#note').hidden = !m };
function begin() { if (ready) return; ready = true; route(); if (S.dlg) drawDlg() }
function local(m) { docs = LS.get('mlf-docs') || {}; note(m); begin() }
async function boot(saved) {
  if (saved?.S) { S = { ...S, ...saved.S }; }
  if (!window.claude?.use) return local('');
  let slow = setTimeout(() => { if (!ready) $('#load').textContent = 'Ainda conectando para buscar seus dados. Aguarde um pouco.' }, 10000);
  let db = null, me = null; try { const [a, u] = await Promise.all([claude.use('db'), claude.use('user')]); db = a; me = await u?.id() } catch { }
  if (!db || !me) { clearTimeout(slow); return local('Sem conexão com sua conta: os dados ficam salvos só neste navegador.') }
  col = db.collection('data/users/' + me); let cached = null;
  const late = setTimeout(() => { if (!ready && cached) { docs = cached; begin() } if (cached) note('Mostrando a última cópia salva. Ela pode estar desatualizada.') }, 10000);
  col.onSnapshot(q => {
    const n = {}; q.docs.forEach(x => n[x.id] = x.data()); for (const id in pend) pend[id] === null ? delete n[id] : n[id] = pend[id];
    if (q.metadata.fromCache && !ready) { if (!q.empty) cached = n; return }
    if (!q.metadata.fromCache) { clearTimeout(late); clearTimeout(slow); note('') }
    const key = o => JSON.stringify(Object.keys(o).sort().map(k => [k, sortK(o[k])])), same = key(n) === key(docs); docs = n; if (!ready) begin(); else if (!same) render();
  }, () => { clearTimeout(late); clearTimeout(slow); if (!ready) { $('#load').textContent = 'Não foi possível abrir seus dados. Feche e abra a página de novo.' } else note('A conexão com seus dados caiu. Feche e abra a página de novo antes de registrar mais.') });
}
const sortK = o => o && typeof o === 'object' ? Array.isArray(o) ? o.map(sortK) : Object.keys(o).sort().map(k => [k, sortK(o[k])]) : o;
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
