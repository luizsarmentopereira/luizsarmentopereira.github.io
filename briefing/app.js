/* Briefing de identidade visual: renderiza as etapas, salva as respostas neste navegador e monta o prompt final. */
(() => {
const B = window.BRIEF, E = B.ETAPAS, KEY = 'ls-briefing-v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S = {step: 0, a: {}};
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && typeof j === 'object' && j.a && typeof j.a === 'object') S = {step: Math.min(Math.max(+j.step || 0, 0), E.length - 1), a: j.a}; } catch (e) {}
const A = () => S.a;
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); flashSaved(); } catch (e) {} }, 250); };
const flashSaved = () => { const s = $('#salvo'); if (!s) return; s.classList.add('on'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('on'), 1400); };
const arr = k => Array.isArray(A()[k]) ? A()[k] : (A()[k] = []);
const obj = k => (A()[k] && typeof A()[k] === 'object' && !Array.isArray(A()[k])) ? A()[k] : (A()[k] = {});
const filled = v => Array.isArray(v) ? v.length > 0 : (v && typeof v === 'object') ? Object.keys(v).length > 0 : String(v ?? '').trim() !== '';

/* ---------- campos ---------- */
const lab = (f, id) => f.l ? `<label class="lb" for="${id}">${esc(f.l)}${f.req ? ' <b class="req" aria-hidden="true">*</b>' : ''}</label>` : '';
const legend = f => f.l ? `<legend class="lb">${esc(f.l)}</legend>` : '';
const help = f => f.h ? `<p class="hp" id="h-${f.k}">${esc(f.h)}</p>` : '';
const R = {
 text: f => { const t = {text: 'text', email: 'email', tel: 'tel', url: 'url'}[f.t] || 'text';
  return `${lab(f, 'f-' + f.k)}<input id="f-${f.k}" type="${t}" data-k="${f.k}" value="${esc(A()[f.k])}" placeholder="${esc(f.ph || '')}"${f.req ? ' required aria-required="true"' : ''}${f.h ? ` aria-describedby="h-${f.k}"` : ''} autocomplete="${{pessoa: 'name', email: 'email', whats: 'tel', marca: 'organization'}[f.k] || 'off'}">${help(f)}<p class="err" id="e-${f.k}" hidden></p>`; },
 area: f => `${lab(f, 'f-' + f.k)}<textarea id="f-${f.k}" data-k="${f.k}" rows="${f.r || 3}" placeholder="${esc(f.ph || '')}">${esc(A()[f.k])}</textarea>${help(f)}`,
 select: f => `${lab(f, 'f-' + f.k)}<select id="f-${f.k}" data-k="${f.k}"><option value="">Selecione...</option>${f.o.map(o => `<option${A()[f.k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`,
 radio: f => `<fieldset>${legend(f)}<div class="rad">${f.o.map(([v, t]) => `<label class="opt"><input type="radio" name="r-${f.k}" data-k="${f.k}" value="${v}"${A()[f.k] === v ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`,
 chips: f => { const sel = arr(f.k); return `<fieldset>${legend(f)}${help(f)}<div class="chips">${f.o.map(o => `<button type="button" class="chip" data-act="chip" data-k="${f.k}" data-v="${esc(o)}" aria-pressed="${sel.includes(o)}">${esc(o)}</button>`).join('')}</div>${f.outro ? `<input class="outro" type="text" data-k="${f.k}_outro" value="${esc(A()[f.k + '_outro'])}" placeholder="Outros (separe por vírgula)" aria-label="${esc(f.l)}: outros">` : ''}</fieldset>`; },
 check: f => { const sel = arr(f.k); return `<fieldset>${legend(f)}<div class="checks">${f.o.map(o => `<label class="ck"><input type="checkbox" data-act="check" data-k="${f.k}" value="${esc(o)}"${sel.includes(o) ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`; },
 scale: f => { const v = obj(f.k); return `<div class="scales">${f.o.map(([id, l, r]) => { const x = v[id] ?? 4; return `<div class="sc${v[id] ? ' set' : ''}"><span class="sl" aria-hidden="true">${esc(l)}</span><input type="range" min="1" max="7" step="1" value="${x}" data-s="${id}" data-k="${f.k}" aria-label="${esc(l)} ou ${esc(r)}" aria-valuetext="${esc(scaleTxt(x, l, r))}"><span class="sr" aria-hidden="true">${esc(r)}</span></div>`; }).join('')}</div>`; },
 arq: f => { const sel = arr(f.k); return `<fieldset>${legend(f)}${help(f)}<div class="cards arq">${B.ARQ.map(([id, n, d, ex]) => `<button type="button" class="card" data-act="pick" data-max="${f.max}" data-k="${f.k}" data-v="${id}" aria-pressed="${sel.includes(id)}"><b>${esc(n)}</b><span>${esc(d)}</span><small>Ex.: ${esc(ex)}</small></button>`).join('')}</div></fieldset>`; },
 mood: f => { const v = obj(f.k); return `<div class="moods">${B.MOODS.map(m => `<div class="mood ${v[m.id] ? 'm-' + v[m.id] : ''}" role="group" aria-label="${esc(m.n)}"><div class="art">${m.art()}</div><div class="mi"><b>${esc(m.n)}</b><span>${esc(m.d)}</span><div class="pal" aria-hidden="true">${m.pal.map(c => `<i style="background:${c}"></i>`).join('')}</div></div><div class="tri">${[['amo', 'Amei'], ['talvez', 'Talvez'], ['nao', 'Não']].map(([k, t]) => `<button type="button" data-act="tri" data-k="${f.k}" data-id="${m.id}" data-v="${k}" aria-pressed="${v[m.id] === k}">${t}</button>`).join('')}</div></div>`).join('')}</div>`; },
 cores: f => { const v = obj(f.k); return `<div class="leg"><span><i class="lg-amo"></i>Amo</span><span><i class="lg-ev"></i>Evitar</span></div><div class="sw">${B.CORES.map(([hex, n, s]) => { const st = v[hex] || ''; return `<button type="button" class="swc ${st ? 's-' + st : ''}" data-act="cyc" data-k="${f.k}" data-id="${hex}" aria-label="${esc(n)}: ${stTxt(st)}"><i style="background:${hex}"></i><b>${esc(n)}</b><small>${esc(s)}</small><em aria-hidden="true">${st === 'amo' ? '♥' : st === 'evitar' ? '✕' : ''}</em></button>`; }).join('')}</div>`; },
 paletas: f => { const sel = arr(f.k); return `<fieldset>${legend(f)}${help(f)}<div class="pals">${B.PALETAS.map(([n, cs]) => `<button type="button" class="palc" data-act="pick" data-max="${f.max}" data-k="${f.k}" data-v="${esc(n)}" aria-pressed="${sel.includes(n)}"><span class="strip">${cs.map(c => `<i style="background:${c}"></i>`).join('')}</span><b>${esc(n)}</b></button>`).join('')}</div></fieldset>`; },
 tipos: f => { const v = obj(f.k); return `<div class="leg"><span><i class="lg-amo"></i>Amo</span><span><i class="lg-ev"></i>Evitar</span></div><div class="tps">${B.TIPOS.map(([id, n, fam, amostra, sens]) => { const st = v[id] || ''; return `<button type="button" class="tpc ${st ? 's-' + st : ''}" data-act="cyc" data-k="${f.k}" data-id="${id}" aria-label="${esc(n)}: ${stTxt(st)}"><span class="smp" style="font-family:'${fam}'">${esc(amostra)}</span><b>${esc(n)}</b><small>${esc(sens)}</small><em aria-hidden="true">${st === 'amo' ? '♥' : st === 'evitar' ? '✕' : ''}</em></button>`; }).join('')}</div>`; },
 logos: f => { const sel = arr(f.k); return `<fieldset>${legend(f)}${help(f)}<div class="cards lgs">${B.LOGOS.map(([id, n, d, art]) => `<button type="button" class="card" data-act="pick" data-max="${f.max}" data-k="${f.k}" data-v="${id}" aria-pressed="${sel.includes(id)}"><svg viewBox="0 0 120 76" aria-hidden="true">${art}</svg><b>${esc(n)}</b><span>${esc(d)}</span></button>`).join('')}</div></fieldset>`; },
 list: f => { const rows = arr(f.k); if (!rows.length) rows.push({}); return `<fieldset>${legend(f)}<div class="list">${rows.map((r, i) => `<div class="row">${f.cols.map(([c, t]) => `<input type="text" data-k="${f.k}" data-i="${i}" data-c="${c}" value="${esc(r[c])}" placeholder="${esc(t)}" aria-label="${esc(f.l)} ${i + 1}: ${esc(t)}">`).join('')}<button type="button" class="x" data-act="rm" data-k="${f.k}" data-i="${i}" aria-label="Remover linha ${i + 1}">✕</button></div>`).join('')}</div>${rows.length < (f.max || 5) ? `<button type="button" class="add" data-act="add" data-k="${f.k}">+ Adicionar</button>` : ''}</fieldset>`; },
 keep: f => { const cs = arr(f.k); return `<fieldset>${legend(f)}<div class="keep">${cs.map((c, i) => `<span class="kc"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(c) ? c : '#000000'}" data-k="${f.k}" data-i="${i}" aria-label="Cor ${i + 1}"><code>${esc(c)}</code><button type="button" class="x" data-act="rmc" data-k="${f.k}" data-i="${i}" aria-label="Remover cor ${i + 1}">✕</button></span>`).join('')}${cs.length < (f.max || 4) ? `<button type="button" class="add" data-act="addc" data-k="${f.k}">+ Adicionar cor</button>` : ''}</div></fieldset>`; }
};
R.email = R.tel = R.url = R.text;
const stTxt = st => st === 'amo' ? 'amo' : st === 'evitar' ? 'evitar' : 'sem marcação';
function scaleTxt(v, l, r) { v = +v; if (v === 4) return 'equilíbrio'; const s = v < 4 ? l : r, d = Math.abs(v - 4); return (d === 3 ? 'totalmente ' : d === 2 ? 'bem ' : 'um pouco ') + s.toLowerCase(); }
const fieldHTML = f => `<div class="fld f-${f.t}" data-f="${f.k}"${f.show && !f.show(A()) ? ' hidden' : ''}>${R[f.t](f)}</div>`;

/* ---------- etapas e navegação ---------- */
const main = $('#etapa'), nav = $('#passos'), bar = $('#prog i');
function drawNav() {
 nav.innerHTML = E.map((e, i) => `<li><button type="button" data-go="${i}" aria-current="${i === S.step ? 'step' : 'false'}" class="${stepDone(i) ? 'ok' : ''}"><span>${i + 1}</span><em>${esc(e.t)}</em></button></li>`).join('');
 bar.style.width = (S.step / (E.length - 1) * 100) + '%';
 const cur = nav.querySelector('[aria-current=step]'); if (cur) nav.scrollLeft = cur.parentElement.offsetLeft - nav.clientWidth / 2 + cur.offsetWidth / 2;
 $('#prog').setAttribute('aria-valuenow', S.step + 1);
}
const stepDone = i => E[i].f.some(f => filled(A()[f.k]));
function draw(focus) {
 const e = E[S.step];
 main.innerHTML = `<p class="kick">Etapa ${S.step + 1} de ${E.length}</p><h2 tabindex="-1">${esc(e.t)}</h2><p class="intro">${esc(e.i)}</p>` +
  (e.id === 'enviar' ? revisao() : e.f.map(fieldHTML).join('')) +
  `<div class="navb">${S.step > 0 ? '<button type="button" class="btn" data-act="prev">← Voltar</button>' : '<span></span>'}${S.step < E.length - 1 ? `<button type="button" class="btn p" data-act="next">${S.step === E.length - 2 ? 'Revisar e enviar →' : 'Próximo →'}</button>` : ''}</div>`;
 drawNav(); document.body.dataset.step = S.step;
 if (focus) { scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); $('h2', main).focus({preventScroll: true}); }
 try { history.replaceState(null, '', '#' + e.id); } catch (er) {}
}
const go = i => { S.step = Math.min(Math.max(i, 0), E.length - 1); save(); draw(true); };
function redrawField(k, focusSel) {
 const f = E[S.step].f.find(x => x.k === k); const el = main.querySelector(`.fld[data-f="${k}"]`); if (!f || !el) return;
 el.outerHTML = fieldHTML(f); if (focusSel) { const n = main.querySelector(focusSel); n && n.focus(); }
}
const syncShow = () => E[S.step].f.forEach(f => { if (!f.show) return; const el = main.querySelector(`.fld[data-f="${f.k}"]`); if (el) el.hidden = !f.show(A()); });
function validar() {
 let ok = true, first;
 const bad = (k, msg) => { const e = $('#e-' + k); const i = $('#f-' + k); if (e) { e.textContent = msg; e.hidden = !msg; } if (i) i.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg) { ok = false; first = first || i; } };
 const a = A();
 bad('marca', filled(a.marca) ? '' : 'Informe o nome da marca.');
 bad('pessoa', filled(a.pessoa) ? '' : 'Informe o seu nome.');
 const em = String(a.email || '').trim(), wa = String(a.whats || '').replace(/\D/g, '');
 bad('email', em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? 'Confira o e-mail.' : '');
 bad('whats', !em && wa.length < 10 ? 'Informe um WhatsApp com DDD ou um e-mail.' : (wa && wa.length < 10 ? 'Confira o número com DDD.' : ''));
 if (first) first.focus();
 return ok;
}
const okInicio = () => { const a = A(), em = String(a.email || '').trim(), wa = String(a.whats || '').replace(/\D/g, ''); return filled(a.marca) && filled(a.pessoa) && (wa.length >= 10 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)); };

/* ---------- eventos ---------- */
main.addEventListener('input', ev => {
 const t = ev.target, k = t.dataset.k; if (!k) return;
 if (t.dataset.s) { obj(k)[t.dataset.s] = +t.value; const sc = t.closest('.sc'); sc.classList.add('set'); const [, l, r] = B.ESCALAS.find(x => x[0] === t.dataset.s); t.setAttribute('aria-valuetext', scaleTxt(t.value, l, r)); }
 else if (t.dataset.c) { const rows = arr(k); rows[+t.dataset.i] = {...rows[+t.dataset.i], [t.dataset.c]: t.value}; }
 else if (t.type === 'color') { arr(k)[+t.dataset.i] = t.value; t.nextElementSibling.textContent = t.value; }
 else if (t.type === 'checkbox' || t.type === 'radio') return;
 else { A()[k] = t.value; if (t.getAttribute('aria-invalid') === 'true') { t.removeAttribute('aria-invalid'); const e = $('#e-' + k); if (e) e.hidden = true; } }
 save(); syncShow();
});
main.addEventListener('change', ev => {
 const t = ev.target, k = t.dataset.k; if (!k) return;
 if (t.type === 'radio') A()[k] = t.value;
 else if (t.type === 'checkbox') { const s = arr(k); const i = s.indexOf(t.value); t.checked ? (i < 0 && s.push(t.value)) : (i >= 0 && s.splice(i, 1)); }
 else if (t.tagName === 'SELECT') A()[k] = t.value;
 else return;
 save(); syncShow();
});
main.addEventListener('click', ev => {
 const b = ev.target.closest('[data-act]'); if (!b) return;
 const act = b.dataset.act, k = b.dataset.k;
 if (act === 'next') { if (S.step === 0 && !validar()) return; go(S.step + 1); return; }
 if (act === 'prev') { go(S.step - 1); return; }
 if (act === 'chip' || act === 'pick') {
  const s = arr(k), v = b.dataset.v, i = s.indexOf(v), max = +b.dataset.max || E[S.step].f.find(f => f.k === k).max || 99;
  if (i >= 0) s.splice(i, 1); else if (s.length >= max) { aviso(b, `Você pode escolher até ${max}. Desmarque uma opção para trocar.`); return; } else s.push(v);
  b.setAttribute('aria-pressed', i < 0); save(); return;
 }
 if (act === 'tri') { const o = obj(k), id = b.dataset.id, v = b.dataset.v; o[id] = o[id] === v ? undefined : v; if (!o[id]) delete o[id];
  const card = b.closest('.mood'); card.className = 'mood' + (o[id] ? ' m-' + o[id] : ''); card.querySelectorAll('[data-act=tri]').forEach(x => x.setAttribute('aria-pressed', o[id] === x.dataset.v)); save(); return; }
 if (act === 'cyc') { const o = obj(k), id = b.dataset.id, n = {'': 'amo', amo: 'evitar', evitar: ''}[o[id] || '']; if (n) o[id] = n; else delete o[id]; save(); redrawField(k, `[data-act=cyc][data-id="${CSS.escape(id)}"]`); return; }
 if (act === 'add') { arr(k).push({}); save(); redrawField(k, `[data-k="${k}"][data-i="${arr(k).length - 1}"]`); return; }
 if (act === 'rm') { const s = arr(k); s.splice(+b.dataset.i, 1); save(); redrawField(k, `.fld[data-f="${k}"] .add, .fld[data-f="${k}"] input`); return; }
 if (act === 'addc') { arr(k).push('#f26a1b'); save(); redrawField(k, `[data-k="${k}"][data-i="${arr(k).length - 1}"]`); return; }
 if (act === 'rmc') { arr(k).splice(+b.dataset.i, 1); save(); redrawField(k, `.fld[data-f="${k}"] .add`); return; }
 if (act === 'goto') { go(+b.dataset.i); return; }
 if (act === 'wa') { enviarWA(); return; }
 if (act === 'mail') { enviarMail(); return; }
 if (act === 'baixar') { baixar(); return; }
 if (act === 'copiar') { copiar(b); return; }
});
nav.addEventListener('click', ev => { const b = ev.target.closest('[data-go]'); if (!b) return; const i = +b.dataset.go; if (S.step === 0 && i > 0 && !okInicio()) { validar(); return; } go(i); });
function aviso(el, msg) { const a = $('#aviso'); a.textContent = msg; a.classList.add('on'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('on'), 3200); el.classList.add('nope'); setTimeout(() => el.classList.remove('nope'), 400); }
$('#reset').addEventListener('click', () => { if (!confirm('Apagar todas as respostas e começar de novo?')) return; S = {step: 0, a: {}}; try { localStorage.removeItem(KEY); } catch (e) {} draw(true); });

/* ---------- prompt ---------- */
const L = (lbl, v) => filled(v) ? `- **${lbl}:** ${String(v).trim().replace(/\n+/g, ' / ')}\n` : '';
const opt = (k, v) => { for (const e of E) { const f = e.f.find(x => x.k === k); if (f && f.o) { const o = f.o.find(x => Array.isArray(x) && x[0] === v); return o ? o[1] : v; } } return v; };
const lista = k => { const s = [...arr(k)]; const o = String(A()[k + '_outro'] || '').split(',').map(x => x.trim()).filter(Boolean); return s.concat(o).join(', '); };
function prompt() {
 const a = A(), M = B.MOODS, data = new Date().toLocaleDateString('pt-BR');
 let p = `# Briefing de identidade visual · ${a.marca || 'Marca'}\n\n_Gerado em ${data} pelo questionário de luizsarmentopereira.github.io/briefing._\n\n`;
 p += `## Seu papel\nVocê é um diretor de arte e designer de marcas sênior. A partir do briefing abaixo, desenvolva a identidade visual desta marca. Use as respostas do cliente como fonte principal; quando houver contradição entre respostas, aponte e proponha um caminho.\n\n`;
 p += `## Cliente\n` + L('Responsável', [a.pessoa, a.cargo].filter(Boolean).join(', ')) + L('WhatsApp', a.whats) + L('E-mail', a.email) + '\n';
 p += `## 1. Contexto\n` + L('Marca', a.marca) + L('Tipo', a.tipo && opt('tipo', a.tipo)) + L('Segmento', a.segmento === 'Outro' ? a.segmento_outro : a.segmento) + L('Região de atuação', a.local) + L('Momento', a.estagio && opt('estagio', a.estagio)) + L('Links atuais', a.links) + '\n';
 p += `## 2. História e essência\n` + L('Como nasceu', a.origem) + L('Significado do nome', a.nome_sig) + L('O que faz', a.oferta) + L('Problema que resolve', a.missao) + L('Valores', lista('valores')) + L('Diferencial', a.diferencial) + L('Frase-resumo', a.frase) + L('Slogan atual', a.slogan) + L('Visão de 5 anos', a.futuro) + '\n';
 p += `## 3. Público\n` + L('Faixa etária', arr('idade').join(', ')) + L('Gênero predominante', a.genero && opt('genero', a.genero)) + L('Perfil de consumo', a.renda && opt('renda', a.renda)) + L('Cliente ideal', a.persona) + L('Dores e desejos', a.dor) + L('Pontos de contato', lista('pontos')) + L('Canal principal', a.canal_principal) + '\n';
 const rows = k => arr(k).filter(r => r && (r.nome || r.link || r.nota)).map(r => `  - ${[r.nome, r.link && `(${r.link})`].filter(Boolean).join(' ')}${r.nota ? `: ${r.nota}` : ''}`).join('\n');
 p += `## 4. Mercado e referências\n` + (rows('concorrentes') ? `- **Concorrentes:**\n${rows('concorrentes')}\n` : '') + (rows('admira') ? `- **Marcas que admira:**\n${rows('admira')}\n` : '') + L('Pasta de referências', a.pinterest) + L('Nunca deve parecer', a.nao_quer) + '\n';
 const esc_ = obj('escalas'); const ks = B.ESCALAS.filter(([id]) => esc_[id]);
 p += `## 5. Personalidade\n` + (ks.length ? `- **Escalas (1 = esquerda, 7 = direita):**\n` + ks.map(([id, l, r]) => `  - ${l} ↔ ${r}: ${esc_[id]}/7, ${scaleTxt(esc_[id], l, r)}`).join('\n') + '\n' : '');
 const aq = arr('arquetipos').map(id => B.ARQ.find(x => x[0] === id)).filter(Boolean);
 p += (aq.length ? `- **Arquétipos:** ${aq.map(x => `${x[1]} (${x[2]})`).join('; ')}\n` : '') + L('Tom de voz', arr('tom').join(', ')) + L('Se fosse uma pessoa', a.pessoa_marca) + '\n';
 const mv = obj('moods'); const mg = st => M.filter(m => mv[m.id] === st);
 const mdesc = m => `  - ${m.n}: ${m.d} Paleta ${m.pal.join(' ')}; tipografia de referência ${m.f}.`;
 p += `## 6. Moodboard\n` + (mg('amo').length ? `- **Amou:**\n${mg('amo').map(mdesc).join('\n')}\n` : '') + (mg('talvez').length ? `- **Talvez:** ${mg('talvez').map(m => m.n).join(', ')}\n` : '') + (mg('nao').length ? `- **Não combina:** ${mg('nao').map(m => m.n).join(', ')}\n` : '') + L('Outras referências imaginadas', a.mood_obs) + '\n';
 const cv = obj('cores'); const cg = st => B.CORES.filter(c => cv[c[0]] === st).map(c => `${c[1]} ${c[0]} (${c[2]})`).join('; ');
 const pals = arr('paletas').map(n => B.PALETAS.find(x => x[0] === n)).filter(Boolean);
 p += `## 7. Cores\n` + L('Cores que ama', cg('amo')) + L('Cores a evitar', cg('evitar')) + (pals.length ? `- **Paletas favoritas:**\n${pals.map(([n, cs]) => `  - ${n}: ${cs.join(' ')}`).join('\n')}\n` : '') + L('Temperatura', a.temperatura && opt('temperatura', a.temperatura)) + L('Intensidade', a.intensidade && opt('intensidade', a.intensidade)) + L('Clima', a.fundo && opt('fundo', a.fundo)) + L('Cores obrigatórias', arr('cores_fixas').join(', ')) + L('Observações', a.cores_obs) + '\n';
 const tv = obj('tipos'); const tg = st => B.TIPOS.filter(t => tv[t[0]] === st).map(t => `${t[1]} (ex.: ${t[2]}; transmite ${t[4]})`).join('; ');
 p += `## 8. Tipografia\n` + L('Estilos que ama', tg('amo')) + L('Estilos a evitar', tg('evitar')) + L('Observações', a.tipo_obs) + '\n';
 const lg = arr('logos').map(id => B.LOGOS.find(x => x[0] === id)).filter(Boolean);
 p += `## 9. Logo\n` + L('Tipos preferidos', lg.map(x => x[1]).join(', ')) + L('Elementos desejados', a.elementos) + L('Elementos a evitar', a.evitar) + L('Logo atual', a.logo_atual && opt('logo_atual', a.logo_atual)) + L('Sobre o logo atual', a.logo_atual_obs) + '\n';
 p += `## 10. Projeto\n` + L('Entregáveis', arr('entregaveis').join('; ')) + L('Prazo', a.prazo && opt('prazo', a.prazo)) + L('Data importante', a.data_marco) + L('Investimento', a.investimento && opt('investimento', a.investimento)) + L('Quem aprova', a.decisores) + L('Observações finais', a.obs) + '\n';
 p += `## Tarefa\n1. **Síntese estratégica:** posicionamento em 2 frases, 3 palavras-chave da marca e as tensões ou contradições do briefing (com a sua sugestão para resolvê-las).\n2. **Três rotas criativas** bem diferentes entre si. Para cada uma:\n   - nome do conceito e ideia central em uma frase;\n   - por que ela responde a este briefing (cite as respostas);\n   - paleta com 5 a 6 cores em HEX, o papel de cada cor e os pares de texto e fundo que passam no contraste WCAG AA;\n   - tipografia de títulos e de texto (de preferência fontes livres do Google Fonts), com o motivo da escolha;\n   - descrição detalhada do logo (forma, construção, proporções) e das versões: horizontal, vertical, ícone e monocromática;\n   - grafismos, padrões, estilo de ícones, fotografia ou ilustração;\n   - três exemplos de frases no tom de voz da marca;\n   - como aplicar nos pontos de contato informados.\n3. **Recomendação:** qual rota seguir e por quê.\n4. **Próximos passos:** o que validar com o cliente antes de finalizar.\n\n`;
 p += `## Restrições\n` + L('Evitar no visual', [a.nao_quer, cg('evitar') && 'cores: ' + B.CORES.filter(c => cv[c[0]] === 'evitar').map(c => c[1]).join(', '), tg('evitar') && 'letras: ' + B.TIPOS.filter(t => tv[t[0]] === 'evitar').map(t => t[1]).join(', '), a.evitar].filter(Boolean).join(' · ')) + `- Garanta legibilidade em tamanhos pequenos (favicon, avatar de rede social) e em uma cor só.\n- Responda em português do Brasil.\n`;
 return p.replace(/## [^\n]+\n\n(?=## )/g, '');
}

/* ---------- revisão e envio ---------- */
function revisao() {
 const blocos = E.slice(0, -1).map((e, i) => { const n = e.f.filter(f => (!f.show || f.show(A())) && filled(A()[f.k])).length, tot = e.f.filter(f => !f.show || f.show(A())).length;
  return `<li><span><b>${esc(e.t)}</b><small>${n} de ${tot} respondidas</small></span><button type="button" class="lnk" data-act="goto" data-i="${i}">Editar</button></li>`; }).join('');
 const pronto = okInicio();
 return `<ul class="rev">${blocos}</ul>
 ${pronto ? '' : '<p class="err">Faltam dados obrigatórios na etapa 1 (nome da marca, seu nome e um contato). <button type="button" class="lnk" data-act="goto" data-i="0">Ir para a etapa 1</button></p>'}
 <div class="envio"${pronto ? '' : ' hidden'}>
  <h3>Enviar para o Luiz</h3>
  <p>Escolha um jeito de enviar. O WhatsApp e o e-mail já abrem com tudo escrito: é só tocar em enviar.</p>
  <div class="btns">
   <button type="button" class="btn p" data-act="wa">Enviar pelo WhatsApp</button>
   <button type="button" class="btn" data-act="mail">Enviar por e-mail</button>
  </div>
  <p class="hp">Se a mensagem chegar cortada, baixe o arquivo e anexe na conversa, ou copie o texto completo.</p>
  <div class="btns sm">
   <button type="button" class="btn" data-act="baixar">Baixar arquivo (.md)</button>
   <button type="button" class="btn" data-act="copiar">Copiar texto completo</button>
  </div>
  <p class="ok" id="enviado" role="status"></p>
 </div>
 <details class="prev"><summary>Ver o texto que será enviado</summary><pre id="pv"></pre></details>`;
}
const slug = s => String(s || 'marca').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'marca';
const marcou = msg => { const o = $('#enviado'); if (o) o.textContent = msg; };
function enviarWA() { const t = `Olá, Luiz! Preenchi o briefing de identidade visual da marca ${A().marca}.\n\n` + prompt(); window.open(`https://wa.me/${B.CONTATO.whats}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); marcou('Abrimos o WhatsApp com o briefing. Confira e toque em enviar.'); }
function enviarMail() { const s = `Briefing de identidade visual · ${A().marca}`; location.href = `mailto:${B.CONTATO.email}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(prompt())}`; marcou('Abrimos o seu programa de e-mail com o briefing. Confira e envie.'); }
function baixar() { const blob = new Blob([prompt()], {type: 'text/markdown;charset=utf-8'}); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = `briefing-${slug(A().marca)}.md`; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); marcou('Arquivo baixado. Anexe no WhatsApp ou no e-mail.'); }
async function copiar(b) { try { await navigator.clipboard.writeText(prompt()); marcou('Texto copiado. Cole no WhatsApp ou no e-mail.'); } catch (e) { const pv = $('#pv'); const d = pv.closest('details'); d.open = true; const r = document.createRange(); r.selectNodeContents(pv); const s = getSelection(); s.removeAllRanges(); s.addRange(r); marcou('Selecionei o texto abaixo: use Ctrl+C (ou toque e segure) para copiar.'); } }
main.addEventListener('toggle', ev => { if (ev.target.matches('details.prev') && ev.target.open) $('#pv').textContent = prompt(); }, true);

/* ---------- tema ---------- */
const thm = $('#thm'), mq = matchMedia('(prefers-color-scheme: dark)');
const cur = () => document.documentElement.dataset.theme || (mq.matches ? 'dark' : 'light');
const paint = () => { const d = cur() === 'dark'; thm.textContent = d ? '☀' : '☾'; thm.setAttribute('aria-label', d ? 'Ativar modo claro' : 'Ativar modo escuro'); thm.title = thm.getAttribute('aria-label'); };
thm.addEventListener('click', () => { const n = cur() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('ls-theme', n); } catch (e) {} paint(); });
mq.addEventListener && mq.addEventListener('change', paint); paint();

const h = location.hash.slice(1); const hi = E.findIndex(e => e.id === h); if (hi > 0 && okInicio()) S.step = hi;
draw(false);
})();
