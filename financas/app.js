/* Finanças · organizador pessoal. Os dados ficam na conta da pessoa (Supabase, ver nuvem.js)
   e numa cópia local por conta, para abrir rápido e funcionar sem internet. */
"use strict";
(() => {
const COR_VESTUARIO = "#e0559a";
const CORES = ["#f26a1b","#ffb81c","#d93a26","#2a9d8f","#3d6fb6","#8a5cb8","#6b8e23","#c2577a","#a07a4a","#5e6472"];
const $ = (s, el = document) => el.querySelector(s);
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const compacto = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
const R = v => moeda.format(v || 0);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const r2 = n => Math.round(n * 100) / 100;
const corOk = c => /^#[0-9a-f]{6}$/i.test(c) ? c : "#5e6472";

/* ---------- datas ---------- */
const p2 = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const hoje = () => iso(new Date());
const mesDe = s => s.slice(0, 7);
function somaMes(k, n) {
  let [y, m] = k.split("-").map(Number);
  m += n; y += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1;
  return `${y}-${p2(m)}`;
}
const ultimoDia = k => { const [y, m] = k.split("-").map(Number); return new Date(y, m, 0).getDate(); };
function dataMais(d, n) {
  const k = somaMes(mesDe(d), n);
  return `${k}-${p2(Math.min(Number(d.slice(8, 10)), ultimoDia(k)))}`;
}
const difMeses = (a, b) => { const [ya, ma] = a.split("-").map(Number), [yb, mb] = b.split("-").map(Number); return (yb - ya) * 12 + (mb - ma); };
function nomeMes(k, curto) {
  const [y, m] = k.split("-").map(Number), d = new Date(y, m - 1, 1);
  if (curto) return d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  const s = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return s[0].toUpperCase() + s.slice(1);
}
function nomeDia(d) {
  if (d === hoje()) return "Hoje";
  if (d === iso(new Date(Date.now() - 864e5))) return "Ontem";
  if (d === iso(new Date(Date.now() + 864e5))) return "Amanhã";
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(y, m - 1, dd).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "short" });
}
const dataCurta = d => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

/* ---------- valores ---------- */
function num(v) {
  if (typeof v === "number") return v;
  let s = String(v ?? "").replace(/[R$\s]/g, "");
  if (!s) return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}
const milhar = d => d.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
function paraCampo(n) {
  if (!n) return "";
  const [i, d] = Math.abs(r2(n)).toFixed(2).split(".");
  return (n < 0 ? "-" : "") + milhar(i) + (d === "00" ? "" : "," + d);
}
/* coloca os pontos de milhar enquanto a pessoa digita (1500 vira 1.500; vírgula para centavos) */
function mascaraMoeda(inp, ev) {
  let v = inp.value, pos = inp.selectionStart ?? v.length;
  if (ev && ev.data === "." && !v.slice(0, pos - 1).includes(",")) { v = v.slice(0, pos - 1) + "," + v.slice(pos); } // teclado com ponto decimal
  const neg = inp.dataset.moeda === "neg" && /^\s*-/.test(v);
  const antes = v.slice(0, pos).replace(/[^\d,]/g, "").length;
  const limpo = v.replace(/[^\d,]/g, ""), virg = limpo.indexOf(",");
  let int = (virg >= 0 ? limpo.slice(0, virg) : limpo).replace(/^0+(?=\d)/, "");
  const dec = virg >= 0 ? limpo.slice(virg + 1).replace(/,/g, "").slice(0, 2) : null;
  if (!int && dec !== null) int = "0";
  const novo = (neg ? "-" : "") + milhar(int.slice(0, 12)) + (dec !== null ? "," + dec : "");
  if (novo === inp.value) return;
  inp.value = novo;
  let n = 0, p = neg ? 1 : 0;
  while (p < novo.length && n < antes) { if (/[\d,]/.test(novo[p])) n++; p++; }
  if (document.activeElement === inp) inp.setSelectionRange(p, p);
}

/* ---------- dados ---------- */
function padrao() {
  const c = (nome, i) => ({ id: uid(), nome, cor: CORES[i % CORES.length] });
  const out = ["Moradia", "Alimentação", "Transporte", "Saúde", "Educação", "Lazer", "Compras", "Assinaturas", "Contas", "Outros"].map(c);
  out.splice(7, 0, { id: uid(), nome: "Vestuário", cor: COR_VESTUARIO });
  return {
    v: 1, saldoInicial: 0, ultimoBackup: null, config: { poupanca: 10, migr: ["vestuario"] },
    cats: {
      out,
      in: ["Salário", "Freelas e projetos", "Bolsa e auxílios", "Investimentos", "Outros"].map((n, i) => c(n, i + 3))
    },
    tx: [], orc: {}, metas: [], fixos: []
  };
}
function migrar(d) {
  const p = padrao();
  if (!d || typeof d !== "object") return p;
  const cats = l => Array.isArray(l) && l.length ? l.filter(c => c && c.id).map(c => ({ id: String(c.id), nome: String(c.nome || "Sem nome").slice(0, 30), cor: corOk(c.cor), ...(c.transf ? { transf: true } : {}) })) : null;
  // toda conta tem uma categoria "Transferências" de cada lado (id fixo, para não duplicar entre aparelhos)
  // categorias novas da plataforma entram uma vez em contas antigas (se a pessoa excluir depois, não volta)
  const migr = Array.isArray(d.config?.migr) ? d.config.migr.filter(x => typeof x === "string") : [];
  const comVestuario = l => {
    if (migr.includes("vestuario") || l.some(c => /vestu/i.test(c.nome))) return l;
    const i = l.findIndex(c => /^compras$/i.test(c.nome)), novo = [...l];
    novo.splice(i >= 0 ? i + 1 : Math.max(0, novo.findIndex(c => /^outr/i.test(c.nome))), 0, { id: "cat-vestuario", nome: "Vestuário", cor: COR_VESTUARIO });
    return novo;
  };
  const comTransf = (l, tipo) => l.some(c => c.transf) ? l : [...l, { id: "transf-" + tipo, nome: "Transferências", cor: "#9a968c", transf: true }];
  return {
    v: 1,
    saldoInicial: Number(d.saldoInicial) || 0,
    ultimoBackup: d.ultimoBackup || null,
    cats: { out: comVestuario(comTransf(cats(d.cats?.out) || p.cats.out, "out")), in: comTransf(cats(d.cats?.in) || p.cats.in, "in") },
    config: { poupanca: Math.min(80, Math.max(0, Number(d.config?.poupanca ?? 10) || 0)), migr: [...new Set([...migr, "vestuario"])] },
    tx: Array.isArray(d.tx) ? d.tx.filter(t => t && t.id && /^\d{4}-\d{2}-\d{2}$/.test(t.data) && Number.isFinite(Number(t.valor)))
      .map(t => ({ ...t, valor: Number(t.valor), tipo: t.tipo === "in" ? "in" : "out", desc: String(t.desc || "").slice(0, 80), pago: !!t.pago })) : [],
    orc: d.orc && typeof d.orc === "object" ? d.orc : {},
    metas: Array.isArray(d.metas) ? d.metas.filter(m => m && m.id) : [],
    fixos: Array.isArray(d.fixos) ? d.fixos.filter(f => f && f.id && Number.isFinite(Number(f.valor)) && /^\d{4}-\d{2}$/.test(f.inicio))
      .map(f => ({ ...f, grupo: ["salario", "extra", "gasto"].includes(f.grupo) ? f.grupo : "gasto", valor: Number(f.valor),
        desc: String(f.desc || "").slice(0, 60), dia: Math.min(31, Math.max(1, parseInt(f.dia, 10) || 1)),
        fim: /^\d{4}-\d{2}$/.test(f.fim) ? f.fim : "", pulados: Array.isArray(f.pulados) ? f.pulados : [] })) : []
  };
}
let S = padrao();
// cada mudança vai para a cópia local e, logo depois, para a nuvem
function salvar() { Nuvem.alterado(); }
try { navigator.storage?.persist?.(); } catch (e) { /* opcional */ }

const todasCats = () => [...S.cats.out, ...S.cats.in];
const cat = id => todasCats().find(c => c.id === id) || { id: "", nome: "Sem categoria", cor: "#5e6472" };
const doMes = k => S.tx.filter(t => mesDe(t.data) === k);
function totais(l) {
  const t = { ent: 0, sai: 0, pEnt: 0, pSai: 0 };
  for (const x of l) {
    if (x.tipo === "in") { t.ent += x.valor; if (!x.pago) t.pEnt += x.valor; }
    else { t.sai += x.valor; if (!x.pago) t.pSai += x.valor; }
  }
  return t;
}
const saldoAte = k => S.tx.reduce((s, t) => mesDe(t.data) <= k ? s + (t.tipo === "in" ? t.valor : -t.valor) : s, S.saldoInicial);
const ordenar = l => l.sort((a, b) => b.data.localeCompare(a.data) || (b.criado || 0) - (a.criado || 0));

/* ---------- salário, extras e gastos fixos: viram lançamentos pendentes sozinhos, mês a mês ---------- */
const GRUPOS = {
  salario: { nome: "Salário", novo: "Novo salário", ph: "Ex.: salário, estágio", tipo: "in", catPadrao: /sal[aá]rio/i, dia: 5 },
  extra: { nome: "Extras", novo: "Nova renda extra", ph: "Ex.: freela fixo, bolsa, aluguel recebido", tipo: "in", catPadrao: /freela|extra|bolsa/i, dia: 10 },
  gasto: { nome: "Gastos fixos", novo: "Novo gasto fixo", ph: "Ex.: aluguel, internet, academia", tipo: "out", catPadrao: /moradia|contas/i, dia: 10 }
};
const tipoFixo = f => GRUPOS[f.grupo].tipo;
const fixoAtivo = (f, k) => f.inicio <= k && (!f.fim || k <= f.fim);
const idFixo = (f, k) => `fx-${f.id}-${k}`;
function gerarFixos(ate) {
  let novos = 0;
  const existe = new Set(S.tx.map(t => t.id)), agora = Date.now();
  for (const f of S.fixos) {
    const limite = f.fim && f.fim < ate ? f.fim : ate;
    for (let k = f.inicio, voltas = 0; k <= limite && voltas < 240; k = somaMes(k, 1), voltas++) {
      if (existe.has(idFixo(f, k)) || f.pulados.includes(k)) continue;
      S.tx.push({ id: idFixo(f, k), tipo: tipoFixo(f), valor: f.valor, desc: f.desc, cat: f.cat, data: `${k}-${p2(Math.min(f.dia, ultimoDia(k)))}`,
        pago: false, fixo: f.id, criado: agora + novos });
      novos++;
    }
  }
  return novos;
}

/* ---------- saúde financeira: métricas, nota e alertas ---------- */
const ehTransf = t => !!cat(t.cat).transf;
const reais = l => l.filter(t => !ehTransf(t));                       // sem transferências entre contas suas
const ehVariavel = t => t.tipo === "out" && !t.fixo && !ehTransf(t);   // gasto do dia a dia (sem contas fixas)
const soma = l => l.reduce((s, t) => s + t.valor, 0);
const media = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
// até 3 meses anteriores a k que tenham algum lançamento
function historico(k, n = 3) {
  const out = [];
  for (let m = somaMes(k, -1), i = 0; i < 12 && out.length < n; m = somaMes(m, -1), i++) if (reais(doMes(m)).length) out.push(m);
  return out;
}
const faixa = v => v === null ? "na" : v >= .75 ? "bom" : v >= .4 ? "meio" : "ruim";
function saude(k) {
  const l = reais(doMes(k)), ent = soma(l.filter(t => t.tipo === "in")), sai = soma(l.filter(t => t.tipo === "out"));
  const hist = historico(k), agora = mesDe(hoje()), emCurso = k === agora;
  const ind = [];
  // 1) taxa de poupança
  const poup = ent > 0 ? (ent - sai) / ent : null;
  ind.push({ id: "poupanca", nome: emCurso ? "Taxa de poupança (prevista)" : "Taxa de poupança", peso: 35,
    valor: poup === null ? "—" : `${Math.round(poup * 100)}%`, nota: poup === null ? null : Math.max(0, Math.min(1, poup / .2)),
    detalhe: poup === null ? "sem receitas neste mês" : poup >= .2 ? "acima dos 20% recomendados" : poup >= .1 ? "entre 10% e 20%: dá para melhorar" : poup >= 0 ? "abaixo de 10%" : "gastou mais do que ganhou" });
  // 2) peso dos gastos fixos
  const fx = S.fixos.filter(f => fixoAtivo(f, k));
  const rendaFixa = fx.filter(f => f.grupo !== "gasto").reduce((s, f) => s + f.valor, 0), gastoFixo = fx.filter(f => f.grupo === "gasto").reduce((s, f) => s + f.valor, 0);
  const base = rendaFixa || ent, peso = gastoFixo && base ? gastoFixo / base : null;
  ind.push({ id: "fixos", nome: "Peso dos gastos fixos", peso: 20,
    valor: peso === null ? "—" : `${Math.round(peso * 100)}%`, nota: peso === null ? null : Math.max(0, Math.min(1, (.7 - peso) / .35)),
    detalhe: peso === null ? (S.fixos.some(f => f.inicio > k) && !fx.length ? `seus fixos começam em ${nomeMes(S.fixos.map(f => f.inicio).filter(i => i > k).sort()[0]).toLowerCase()}` : "cadastre seus gastos fixos em Orçamento") : peso <= .35 ? "confortável (até 35%)" : peso <= .5 ? "no limite (35% a 50%)" : "alto: sobra pouco para imprevistos" });
  // 3) reserva de emergência em meses
  const custo = hist.length ? media(hist.map(m => soma(reais(doMes(m)).filter(t => t.tipo === "out")))) : (sai || null);
  const metaRes = S.metas.find(m => /reserva|emerg/i.test(m.nome)), guardado = metaRes ? metaRes.guardado : 0;
  const meses = custo ? guardado / custo : null;
  ind.push({ id: "reserva", nome: "Reserva de emergência", peso: 30,
    valor: meses === null ? "—" : `${meses.toFixed(1).replace(".", ",")} ${meses >= 1 && meses < 2 ? "mês" : "meses"}`, nota: meses === null ? null : Math.min(1, meses / 6),
    detalhe: !metaRes ? "crie a meta “Reserva de emergência”" : meses === null ? "precisa de gastos registrados" : meses >= 6 ? "completa (6 meses ou mais)" : meses >= 3 ? "boa, siga até 6 meses" : `o mínimo recomendado é ${R(custo * 3)} (3 meses)` });
  // 4) ritmo de gastos do dia a dia comparado com a sua média
  let ritmo = null, esperado = null, feito = null;
  if (hist.length) {
    const mediaVar = media(hist.map(m => soma(doMes(m).filter(ehVariavel))));
    const frac = emCurso ? Number(hoje().slice(8)) / ultimoDia(k) : 1;
    feito = soma(doMes(k).filter(t => ehVariavel(t) && (!emCurso || t.data <= hoje())));
    esperado = mediaVar * frac;
    ritmo = esperado > 0 ? feito / esperado : null;
  }
  ind.push({ id: "ritmo", nome: emCurso ? "Ritmo de gastos" : "Gastos vs. sua média", peso: 15,
    valor: ritmo === null ? "—" : `${Math.round(ritmo * 100)}%`, nota: ritmo === null ? null : Math.max(0, Math.min(1, (1.5 - ritmo) / .5)),
    detalhe: ritmo === null ? "começa quando houver 1 mês completo de histórico" : ritmo <= 1 ? "dentro do seu normal" : ritmo <= 1.2 ? "um pouco acima do normal" : "bem acima do normal",
    feito, esperado });
  const validos = ind.filter(i => i.nota !== null), pesoTot = validos.reduce((s, i) => s + i.peso, 0);
  const nota = pesoTot ? Math.round(validos.reduce((s, i) => s + i.nota * i.peso, 0) / pesoTot * 100) : null;
  return { ind, nota, ent, sai, hist, custo, emCurso };
}
// quanto dá para gastar por dia até o fim do mês (só no mês atual)
function livreParaGastar() {
  const k = mesDe(hoje()), dia = Number(hoje().slice(8)), restantes = ultimoDia(k) - dia + 1;
  const ent = soma(reais(doMes(k)).filter(t => t.tipo === "in"));
  const guardar = Math.max(0, ent * (S.config.poupanca || 0) / 100);
  const livre = saldoAte(k) - guardar;  // saldo previsto no fim do mês (com o que ainda vai entrar e sair), menos o que você quer guardar
  return { livre, guardar, restantes, porDia: livre / restantes, fim: `${p2(ultimoDia(k))}/${k.slice(5)}` };
}
const EXPLICA = {
  poupanca: ["Taxa de poupança", "Quanto da sua renda sobra no mês depois de todos os gastos (transferências entre contas suas não contam).\n\nReferência: guardar de 10% a 20% da renda.\n\nComo melhorar: separe o valor de guardar assim que o salário cair (“pague-se primeiro”) e corte primeiro os gastos pequenos que se repetem, como delivery e corridas de app."],
  fixos: ["Peso dos gastos fixos", "Quanto dos seus ganhos fixos (salário e extras) já está comprometido com contas que vêm todo mês: aluguel, energia, internet, academia, assinaturas.\n\nReferência: até 35% é confortável; acima de 50% sobra pouco para o resto e para imprevistos.\n\nComo melhorar: renegocie planos, cancele assinaturas que usa pouco e evite assumir novas parcelas."],
  reserva: ["Reserva de emergência", "Por quantos meses você se manteria se a renda parasse, com o que já guardou na meta “Reserva de emergência”.\n\nReferência: de 3 a 6 meses dos seus gastos, num lugar seguro e que permita sacar no mesmo dia.\n\nComo melhorar: guarde um valor fixo todo mês nessa meta antes de pensar em outras, como viagens."],
  ritmo: ["Ritmo de gastos", "Compara seus gastos do dia a dia (tudo menos contas fixas e transferências) com o que você costuma gastar até esta altura do mês, pela média dos seus últimos meses.\n\nReferência: até 100% está dentro do seu normal. Acima disso, o mês tende a fechar com menos sobra.\n\nComo melhorar: veja em “Para onde foi o dinheiro” qual categoria puxou o aumento e segure ela nos próximos dias."],
  livre: ["Livre para gastar", "É o saldo que deve sobrar no fim do mês (contando o que ainda vai entrar e as contas que faltam pagar), menos o valor que você quer guardar, dividido pelos dias que faltam.\n\nSe gastar até esse valor por dia, você fecha o mês no azul e ainda guarda o que planejou.\n\nO percentual para guardar fica em Ajustes."],
  nota: ["Nota de saúde financeira", "Uma nota de 0 a 100 que junta os quatro indicadores: taxa de poupança (35%), reserva de emergência (30%), peso dos gastos fixos (20%) e ritmo de gastos (15%). Indicadores sem dados ficam de fora da conta.\n\n80 ou mais: ótima · 60 a 79: boa · 40 a 59: atenção · abaixo de 40: crítica.\n\nÉ um guia para acompanhar sua evolução mês a mês, não um diagnóstico."]
};
const explicar = id => perguntar({ titulo: EXPLICA[id][0], msg: EXPLICA[id][1], botoes: [{ v: "ok", txt: "Entendi" }], cancelar: false });

function cardSaude(sd) {
  const cor = n => n === null ? "var(--mute)" : n >= 80 ? "var(--in)" : n >= 60 ? "#6b8e23" : n >= 40 ? "#c98a00" : "var(--out)";
  const rot = n => n === null ? "Sem dados ainda" : n >= 80 ? "Ótima" : n >= 60 ? "Boa" : n >= 40 ? "Atenção" : "Crítica";
  const n = sd.nota, arco = n === null ? 0 : n / 100 * 125.66;
  return `<div class="tit"><h3>Saúde financeira</h3><button class="lnk" type="button" data-explica="nota">Como funciona?</button></div>
    <div class="card saude">
      <div class="nota-box" role="img" aria-label="Nota ${n === null ? "indisponível" : n + " de 100, " + rot(n)}">
        <svg viewBox="0 0 100 58" aria-hidden="true"><path d="M10 50a40 40 0 0 1 80 0" fill="none" style="stroke:var(--sand)" stroke-width="10" stroke-linecap="round"/>
          <path d="M10 50a40 40 0 0 1 80 0" fill="none" stroke="${cor(n)}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${arco.toFixed(1)} 200"/></svg>
        <b style="color:${cor(n)}">${n === null ? "—" : n}</b><span>${rot(n)}</span>
      </div>
      <ul class="inds">${sd.ind.map(i => `<li><button type="button" data-explica="${i.id}" class="ind ${faixa(i.nota)}">
        <span class="sinal" aria-hidden="true"></span><span class="txt"><b>${esc(i.nome)}</b><small>${esc(i.detalhe)}</small></span><span class="v num">${esc(i.valor)}</span><span class="q" aria-hidden="true">?</span></button></li>`).join("")}</ul>
    </div>`;
}

function alertasSaude(k, sd) {
  const al = [], agora = mesDe(hoje()), h = hoje();
  const fmt = (txt, tipo = "") => `<div class="alerta-b ${tipo}"><span>${txt}</span></div>`;
  if (k === agora) {
    const lv = livreParaGastar();
    if (lv.livre < 0) al.push(fmt(`<b>Atenção:</b> pelas contas do mês faltam ${R(-lv.livre)} para fechar no azul${lv.guardar ? ", já contando o que você quer guardar" : ""}.`, "x"));
    const r = sd.ind.find(i => i.id === "ritmo");
    if (r.feito !== null && r.esperado > 0 && r.feito > r.esperado * 1.15 && r.feito - r.esperado >= 30)
      al.push(fmt(`<b>Ritmo acima do normal:</b> ${R(r.feito)} em gastos do dia a dia até agora, ${Math.round((r.feito / r.esperado - 1) * 100)}% acima do que você costuma gastar até o dia ${Number(h.slice(8))} (${R(r.esperado)}).`));
  }
  // categoria acima da sua média
  if (sd.hist.length) {
    const acima = [];
    for (const c of S.cats.out) {
      if (c.transf) continue;
      const atual = soma(doMes(k).filter(t => t.tipo === "out" && t.cat === c.id && (k !== agora || t.data <= h)));
      const md = media(sd.hist.map(m => soma(doMes(m).filter(t => t.tipo === "out" && t.cat === c.id))));
      if (md > 0 && atual > md * 1.25 && atual - md >= 30)
        acima.push({ exc: atual - md, html: `<div class="alerta-b"><i class="dot" style="--c:${c.cor}"></i><span><b>${esc(c.nome)}</b>: ${R(atual)} ${k === agora ? "até agora" : "no mês"}, ${Math.round((atual / md - 1) * 100)}% acima da sua média (${R(md)}).</span></div>` });
    }
    acima.sort((a, b) => b.exc - a.exc).slice(0, 2).forEach(x => al.push(x.html)); // só as 2 que mais passaram, para não poluir
  }
  // contas a pagar vencidas ou vencendo em até 3 dias
  const em3 = iso(new Date(Date.now() + 3 * 864e5));
  const atrasadas = S.tx.filter(t => t.tipo === "out" && !t.pago && t.data < h && !ehTransf(t)).sort((a, b) => a.data.localeCompare(b.data));
  const logo = S.tx.filter(t => t.tipo === "out" && !t.pago && t.data >= h && t.data <= em3 && !ehTransf(t)).sort((a, b) => a.data.localeCompare(b.data));
  const nome = t => esc(t.desc || cat(t.cat).nome);
  if (atrasadas.length === 1) al.push(fmt(`<b>${nome(atrasadas[0])}</b> (${R(atrasadas[0].valor)}) venceu em ${dataCurta(atrasadas[0].data)} e ainda está pendente.`, "x"));
  else if (atrasadas.length > 1) al.push(fmt(`<b>${atrasadas.length} contas vencidas</b> ainda pendentes, somando ${R(soma(atrasadas))}. A mais antiga é ${nome(atrasadas[0])}, de ${dataCurta(atrasadas[0].data)}.`, "x"));
  for (const t of logo.slice(0, 3)) {
    const quando = t.data === h ? "vence hoje" : t.data === iso(new Date(Date.now() + 864e5)) ? "vence amanhã" : `vence em ${dataCurta(t.data)}`;
    al.push(fmt(`<b>${nome(t)}</b> ${quando} (${R(t.valor)}).`));
  }
  return al;
}

/* ---------- análises: por dia, dia da semana, lugares, hábitos ---------- */
const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const SEMANA_CURTA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const nasSemana = i => (i === 0 || i === 6 ? "aos " : "às ") + SEMANA[i].toLowerCase() + "s";
// data em que o gasto realmente aconteceu (a observação "Data real: dd/mm/aaaa" vale mais que a data do lançamento)
function dataReal(t) {
  const m = /Data real:\s*(\d{2})\/(\d{2})\/(\d{4})/.exec(t.obs || "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : t.data;
}
const diaSemana = d => { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd).getDay(); };
const gastoFeito = t => t.tipo === "out" && !ehTransf(t) && (t.pago || t.data <= hoje());   // já aconteceu
const nomeLugar = t => (t.desc || cat(t.cat).nome).replace(/\s*\(.*?\)\s*/g, " ").trim();

function rAnalises() {
  const agora = mesDe(hoje()), emCurso = mes === agora, ult = ultimoDia(mes);
  const diasPassados = emCurso ? Number(hoje().slice(8)) : mes < agora ? ult : 0;
  const naCat = t => !anCat || t.cat === anCat;
  const doMesTodo = doMes(mes).filter(t => gastoFeito(t) && naCat(t));
  if (!doMesTodo.length) return `<div class="card vazio" style="margin-top:14px"><b>Sem gastos para analisar</b>${anCat ? `Nenhum gasto em ${esc(cat(anCat).nome)} em ${esc(nomeMes(mes))}.` : mes > agora ? `${esc(nomeMes(mes))} ainda não começou.` : `Nenhum gasto registrado em ${esc(nomeMes(mes))}.`}</div>`;
  const varMes = doMesTodo.filter(t => !t.fixo);
  const noMes = doMesTodo.filter(t => mesDe(dataReal(t)) === mes);     // pela data real
  const fora = doMesTodo.length - noMes.length;
  const total = soma(doMesTodo), totalVar = soma(varMes);

  // por dia
  const porDia = Array.from({ length: ult }, () => ({ v: 0, n: 0 }));
  for (const t of noMes) { const d = Number(dataReal(t).slice(8)) - 1; porDia[d].v += t.valor; porDia[d].n++; }
  const maior = porDia.reduce((b, x, i) => x.v > b.v ? { v: x.v, n: x.n, i } : b, { v: 0, n: 0, i: -1 });
  const mediaDia = diasPassados ? totalVar / diasPassados : 0;
  const semGasto = porDia.slice(0, diasPassados).filter(x => !x.n).length;
  const futuros = emCurso ? soma(doMes(mes).filter(t => t.tipo === "out" && !ehTransf(t) && !t.pago && t.data > hoje())) : 0;
  const projecao = emCurso ? total + mediaDia * (ult - diasPassados) + futuros : total;
  const ticket = varMes.length ? totalVar / varMes.length : 0;

  let h = `<div class="grid kpis" style="margin-top:14px">
    <div class="card kpi" style="--c:var(--o)"><small>Média por dia</small><b class="num">${R(mediaDia)}</b><em>gastos do dia a dia</em></div>
    <div class="card kpi" style="--c:var(--y)"><small>${emCurso ? "Previsão do mês" : "Total do mês"}</small><b class="num neg">${R(projecao)}</b><em>${emCurso ? "se seguir nesse ritmo" : `${doMesTodo.length} gastos`}</em></div>
    <div class="card kpi" style="--c:var(--r)"><small>Gasto médio</small><b class="num">${R(ticket)}</b><em>${varMes.length} compras e Pix</em></div>
    <div class="card kpi" style="--c:var(--g)"><small>Dias sem gastar</small><b class="num">${semGasto}</b><em>de ${diasPassados} ${diasPassados === 1 ? "dia" : "dias"}</em></div>
  </div>`;

  // gráfico dia a dia
  const W = 620, H = 240, L = 8, T = 30, B = 34, ch = H - T - B, bw = (W - L * 2) / ult;
  const max = Math.max(1, ...porDia.map(x => x.v));
  let g = "";
  if (mediaDia > 0) { const y = T + ch - Math.min(mediaDia, max) / max * ch; g += `<line x1="${L}" x2="${W - L}" y1="${y}" y2="${y}" style="stroke:var(--mute)" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${W - L}" y="${y - 7}" text-anchor="end" font-size="20" font-weight="700" style="fill:var(--mute)">média ${esc(R(mediaDia))}</text>`; }
  porDia.forEach((x, i) => {
    const d = `${mes}-${p2(i + 1)}`, fds = [0, 6].includes(diaSemana(d)), hj = emCurso && i + 1 === diasPassados;
    const hgt = x.v ? Math.max(3, x.v / max * ch) : 0;
    const cor = i === maior.i ? "#d93a26" : fds ? "#ffb81c" : "#2a9d8f";
    const info = `${SEMANA[diaSemana(d)]}, ${dataCurta(d)}: ${x.n ? `${R(x.v)} em ${x.n} ${x.n === 1 ? "gasto" : "gastos"}` : "nenhum gasto"}`;
    g += `<rect x="${(L + i * bw + 1.5).toFixed(1)}" y="${T + ch - hgt}" width="${Math.max(2, bw - 3).toFixed(1)}" height="${hgt}" rx="2" fill="${cor}" ${hj ? `stroke="var(--ink)" stroke-width="2"` : ""}/>
      <rect x="${(L + i * bw).toFixed(1)}" y="${T}" width="${bw.toFixed(1)}" height="${ch}" fill="transparent" data-acao="dia" data-info="${esc(info)}" style="cursor:pointer"><title>${esc(info)}</title></rect>`;
    if (i === 0 || (i + 1) % 5 === 0) g += `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="20" style="fill:var(--mute)">${i + 1}</text>`;
  });
  h += `<div class="tit"><h3>Gastos dia a dia</h3><small>toque num dia</small></div>
    <div class="card barras"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gastos por dia em ${esc(nomeMes(mes))}" font-family="DM Sans,sans-serif">${g}</svg>
      <div class="legenda"><span><i class="dot" style="--c:#2a9d8f"></i>Dia útil</span><span><i class="dot" style="--c:#ffb81c"></i>Fim de semana</span><span><i class="dot" style="--c:#d93a26"></i>Maior dia</span></div>
      ${maior.i >= 0 ? `<p class="destaque">Dia em que mais gastou: <b>${SEMANA[diaSemana(`${mes}-${p2(maior.i + 1)}`)].toLowerCase()}, ${dataCurta(`${mes}-${p2(maior.i + 1)}`)}</b>, com ${R(maior.v)} em ${maior.n} ${maior.n === 1 ? "gasto" : "gastos"}.</p>` : ""}
      ${fora ? `<p class="dica" style="margin:6px 0 0">${fora} ${fora === 1 ? "lançamento feito" : "lançamentos feitos"} em outro mês (pela data real) ${fora === 1 ? "fica" : "ficam"} fora deste gráfico.</p>` : ""}
    </div>`;

  // dia da semana (mês atual + até 2 meses anteriores, pela data real)
  const meses = [mes, ...historico(mes, 2)].sort();
  const ini = `${meses[0]}-01`, fim = emCurso ? hoje() : `${mes}-${p2(ult)}`;
  const sem = Array.from({ length: 7 }, () => ({ v: 0, n: 0, dias: 0 }));
  for (let d = ini; d <= fim; d = iso(new Date(new Date(d + "T12:00").getTime() + 864e5))) sem[diaSemana(d)].dias++;
  for (const t of S.tx) { if (!gastoFeito(t) || t.fixo || !naCat(t)) continue; const d = dataReal(t); if (d < ini || d > fim) continue; sem[diaSemana(d)].v += t.valor; sem[diaSemana(d)].n++; }
  const medSem = sem.map((x, i) => ({ i, m: x.dias ? x.v / x.dias : 0, n: x.n }));
  const ordem = [1, 2, 3, 4, 5, 6, 0], topo = medSem.reduce((b, x) => x.m > b.m ? x : b, medSem[0]), maxSem = Math.max(1, ...medSem.map(x => x.m));
  const leve = medSem.filter(x => x.m > 0).reduce((b, x) => x.m < b.m ? x : b, topo);
  h += `<div class="tit"><h3>Dia da semana</h3><small>${meses.length > 1 ? `últimos ${meses.length} meses` : esc(nomeMes(mes).toLowerCase())}</small></div>
    <div class="card"><ul class="semana">${ordem.map(i => { const x = medSem[i]; return `<li class="${x.i === topo.i && x.m ? "top" : ""}"><span>${SEMANA_CURTA[i]}</span><i style="width:${(x.m / maxSem * 100).toFixed(1)}%"></i><b class="num">${R(x.m)}</b></li>`; }).join("")}</ul>
      ${topo.m ? `<p class="destaque">Você gasta mais <b>${nasSemana(topo.i)}</b>: em média ${R(topo.m)} por dia${leve.i !== topo.i ? `, contra ${R(leve.m)} ${nasSemana(leve.i)}` : ""}.</p>` : ""}
      <p class="dica" style="margin:4px 0 0">Média de gastos do dia a dia em cada dia da semana (sem contas fixas).</p></div>`;

  // onde mais gasta
  const lugares = {};
  for (const t of varMes) { const k = nomeLugar(t).toLowerCase(); lugares[k] ||= { nome: nomeLugar(t), v: 0, n: 0, cor: cat(t.cat).cor }; lugares[k].v += t.valor; lugares[k].n++; }
  const topL = Object.values(lugares).sort((a, b) => b.v - a.v).slice(0, 5);
  const freq = Object.values(lugares).sort((a, b) => b.n - a.n || b.v - a.v)[0];
  h += `<div class="grid duas"><div><div class="tit"><h3>Onde você mais gasta</h3></div><div class="card"><ol class="rank">${topL.map(x => `<li><i class="dot" style="--c:${x.cor}"></i><span>${esc(x.nome)}<small>${x.n} ${x.n === 1 ? "vez" : "vezes"}</small></span><b class="num">${R(x.v)}</b></li>`).join("")}</ol>
      ${freq && freq.n > 2 ? `<p class="destaque">Mais frequente: <b>${esc(freq.nome)}</b>, ${freq.n} vezes no mês (${R(freq.v)}).</p>` : ""}</div></div>`;
  const topG = [...varMes].sort((a, b) => b.valor - a.valor).slice(0, 5);
  h += `<div><div class="tit"><h3>Maiores gastos</h3></div><ul class="lista">${topG.map(txItem).join("")}</ul></div></div>`;

  // hábitos
  const fds = varMes.filter(t => [0, 6].includes(diaSemana(dataReal(t)))), pFds = totalVar ? soma(fds) / totalVar : 0;
  const pequenos = varMes.filter(t => t.valor < 30);
  const naQuinzena = (t, a, b) => mesDe(dataReal(t)) === mes && Number(dataReal(t).slice(8)) >= a && Number(dataReal(t).slice(8)) <= b;
  const q1 = soma(varMes.filter(t => naQuinzena(t, 1, 15))), q2 = soma(varMes.filter(t => naQuinzena(t, 16, 31)));
  const assin = doMesTodo.filter(t => /assinatura/i.test(cat(t.cat).nome));
  h += `<div class="tit"><h3>Hábitos do mês</h3></div><div class="card habitos">
    <div><b class="num">${Math.round(pFds * 100)}%</b><span>dos gastos foram no fim de semana (${R(soma(fds))})</span></div>
    <div><b class="num">${pequenos.length}</b><span>gastos pequenos, abaixo de R$ 30, que somaram ${R(soma(pequenos))}</span></div>
    <div><b class="num">${R(q1)} · ${R(q2)}</b><span>${emCurso && diasPassados <= 15 ? "gastos da 1ª quinzena até agora" : `1ª e 2ª quinzena${q1 > q2 * 1.3 ? ": o começo do mês pesa mais" : q2 > q1 * 1.3 ? ": o fim do mês pesa mais" : ""}`}</span></div>
    ${assin.length ? `<div><b class="num">${R(soma(assin))}</b><span>em assinaturas (${assin.map(t => esc(nomeLugar(t))).join(", ")}), ${R(soma(assin) * 12)} por ano</span></div>` : ""}
  </div>`;

  // comparação com o mês anterior
  const ant = somaMes(mes, -1), gAnt = doMes(ant).filter(t => gastoFeito(t) && naCat(t));
  if (gAnt.length) {
    const linhas = S.cats.out.filter(c => !c.transf).map(c => {
      const a = soma(doMesTodo.filter(t => t.cat === c.id)), b = soma(gAnt.filter(t => t.cat === c.id));
      return { c, a, b, d: a - b };
    }).filter(x => x.a || x.b).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 6);
    h += `<div class="tit"><h3>Comparado a ${esc(nomeMes(ant, true))}</h3><small>${emCurso ? "mês atual até agora" : ""}</small></div><div class="card"><ul class="compara">${linhas.map(x =>
      `<li><i class="dot" style="--c:${x.c.cor}"></i><span>${esc(x.c.nome)}</span><small class="num">${R(x.b)} → ${R(x.a)}</small><b class="num ${x.d > 0 ? "neg" : "pos"}">${x.d > 0 ? "▲" : x.d < 0 ? "▼" : ""} ${R(Math.abs(x.d))}</b></li>`).join("")}</ul></div>`;
  } else {
    h += `<p class="dica" style="margin-top:18px;text-align:center">A comparação com o mês anterior aparece quando houver gastos em ${esc(nomeMes(ant).toLowerCase())}.</p>`;
  }
  return h;
}

/* ---------- estado da tela ---------- */
let mes = mesDe(hoje());
let aba = "resumo";
let vista = "geral"; // dentro do Resumo: "geral" ou "analises"
const filtro = { q: "", tipo: "todos", cat: "" };
let anCat = ""; // categoria escolhida em Análises ("" = todas)
// caixa de escolha de categoria (despesas e, se pedido, receitas)
function seletorCat(id, valor, comReceitas, rotulo) {
  const op = l => l.map(c => `<option value="${esc(c.id)}"${c.id === valor ? " selected" : ""}>${esc(c.nome)}</option>`).join("");
  return `<label class="sr" for="${id}">Filtrar por categoria</label><select id="${id}" class="sel-cat${valor ? " ativo" : ""}">
    <option value="">${rotulo}</option>${comReceitas ? `<optgroup label="Despesas">${op(S.cats.out)}</optgroup><optgroup label="Receitas">${op(S.cats.in)}</optgroup>` : op(S.cats.out.filter(c => !c.transf))}</select>`;
}

/* ---------- pedaços de interface ---------- */
function txItem(t) {
  const c = cat(t.cat), nome = t.desc || c.nome;
  const serie = t.serie ? (t.serie.tipo === "parc" ? `<span class="tag p">${t.serie.i}/${t.serie.n}</span>` : `<span class="tag">fixo</span>`)
    : t.fixo && S.fixos.some(f => f.id === t.fixo) ? `<span class="tag">todo mês</span>` : "";
  const rot = t.tipo === "in" ? (t.pago ? "Recebido" : "Marcar como recebido") : (t.pago ? "Pago" : "Marcar como pago");
  return `<li class="tx${t.pago ? "" : " pend"}">
    <button type="button" class="ab" data-acao="editar" data-id="${esc(t.id)}" aria-label="Editar ${esc(nome)}">
      <span class="ico" style="--c:${c.cor}" aria-hidden="true">${esc(c.nome[0] || "?")}</span>
      <span class="txt"><b>${esc(nome)}</b><small>${esc(c.nome)}${serie}${t.pago ? "" : ` · ${t.tipo === "in" ? "a receber" : "a pagar"}`}</small>${t.obs ? `<small class="obs">${esc(t.obs)}</small>` : ""}</span>
    </button>
    <span class="val num ${t.tipo === "in" ? "pos" : "neg"}">${t.tipo === "in" ? "+" : "−"}${R(t.valor)}</span>
    <button type="button" class="chk" data-acao="pago" data-id="${esc(t.id)}" aria-pressed="${t.pago}" aria-label="${rot}" title="${rot}">✓</button>
  </li>`;
}

function rosca(itens, total) {
  let acc = 0;
  const arcos = itens.map(it => {
    const p = it.v / total * 100;
    const s = `<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${it.cor}" stroke-width="6.5" stroke-dasharray="${p.toFixed(3)} ${(100 - p).toFixed(3)}" stroke-dashoffset="${(25 - acc).toFixed(3)}"/>`;
    acc += p; return s;
  }).join("");
  const desc = itens.map(i => `${i.nome} ${R(i.v)}`).join(", ");
  return `<svg viewBox="0 0 42 42" role="img" aria-label="Despesas por categoria: ${esc(desc)}">
    <circle r="15.9155" cx="21" cy="21" fill="none" style="stroke:var(--sand)" stroke-width="6.5"/>${arcos}
    <text x="21" y="19.6" text-anchor="middle" font-size="3.3" style="fill:var(--mute)" font-family="DM Sans,sans-serif">despesas</text>
    <text x="21" y="25" text-anchor="middle" font-size="${R(total).length > 12 ? 3.2 : R(total).length > 9 ? 3.7 : 4.4}" font-weight="700" style="fill:var(--ink)" font-family="Chakra Petch,sans-serif">${esc(R(total))}</text></svg>`;
}

function barras() {
  const ks = [...Array(6)].map((_, i) => somaMes(mes, i - 5));
  const d = ks.map(k => { const t = totais(doMes(k)); return { k, e: t.ent, s: t.sai }; });
  const max = Math.max(1, ...d.flatMap(x => [x.e, x.s]));
  const W = 600, H = 210, L = 52, T = 10, B = 26, ch = H - T - B, gw = (W - L) / 6, bw = Math.min(30, gw / 3);
  const y = v => T + ch - v / max * ch;
  let g = "";
  [0, .5, 1].forEach(f => {
    const yy = y(max * f);
    g += `<line x1="${L}" x2="${W}" y1="${yy}" y2="${yy}" style="stroke:var(--line)" stroke-width="1"/>
      <text x="${L - 8}" y="${yy + 4}" text-anchor="end" font-size="12" style="fill:var(--mute)">${esc(compacto.format(max * f))}</text>`;
  });
  d.forEach((x, i) => {
    const cx = L + gw * i + gw / 2;
    const he = Math.max(x.e ? 2 : 0, ch - (y(x.e) - T)), hs = Math.max(x.s ? 2 : 0, ch - (y(x.s) - T));
    g += `<rect x="${cx - bw - 2}" y="${T + ch - he}" width="${bw}" height="${he}" rx="2" fill="#2a9d8f"><title>${esc(nomeMes(x.k))}: receitas ${esc(R(x.e))}</title></rect>
      <rect x="${cx + 2}" y="${T + ch - hs}" width="${bw}" height="${hs}" rx="2" fill="#d93a26"><title>${esc(nomeMes(x.k))}: despesas ${esc(R(x.s))}</title></rect>
      <text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="13" style="fill:var(--${x.k === mes ? "ink" : "mute"})" font-weight="${x.k === mes ? 700 : 400}">${esc(nomeMes(x.k, true))}</text>`;
  });
  const desc = d.map(x => `${nomeMes(x.k)}: receitas ${R(x.e)}, despesas ${R(x.s)}`).join("; ");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(desc)}" font-family="DM Sans,sans-serif">${g}</svg>
    <div class="legenda"><span><i class="dot" style="--c:#2a9d8f"></i>Receitas</span><span><i class="dot" style="--c:#d93a26"></i>Despesas</span></div>`;
}

/* ---------- abas ---------- */
function rResumo() {
  const el = $("#aba-resumo");
  if (!S.tx.length) {
    el.innerHTML = `<div class="card vazio" style="padding:34px 18px">
      <b>Comece pelo primeiro lançamento</b>
      Cadastre seu salário, extras e gastos fixos uma vez e eles aparecem sozinhos todo mês. O resto você lança quando acontecer.
      <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button class="btn pri" type="button" data-aba="orcamento">Cadastrar salário e gastos fixos</button>
        <button class="btn" type="button" data-acao="novo">+ Lançamento avulso</button>
        <button class="btn" type="button" data-aba="ajustes">Restaurar um backup</button>
      </div></div>
      <p class="dica" style="text-align:center;margin-top:14px">Tudo fica salvo na sua conta e aparece em qualquer aparelho em que você entrar.</p>`;
    return;
  }
  const alterna = `<div class="seg vista" role="group" aria-label="Tipo de resumo">
    <button type="button" data-acao="vista" data-v="geral" aria-pressed="${vista === "geral"}">Visão geral</button>
    <button type="button" data-acao="vista" data-v="analises" aria-pressed="${vista === "analises"}">Análises</button></div>`;
  if (vista === "analises") { el.innerHTML = alterna + `<div class="filtro-an">${seletorCat("an-cat", anCat, false, "Todas as despesas")}</div>` + rAnalises(); return; }
  const l = doMes(mes), t = totais(l), saldo = t.ent - t.sai, acum = saldoAte(mes);
  const guardou = t.ent > 0 ? Math.round(saldo / t.ent * 100) : null;
  let h = `<div class="grid kpis">
    <div class="card kpi" style="--c:var(--o)"><small>Saldo do mês</small><b class="num ${saldo < 0 ? "neg" : "pos"}">${R(saldo)}</b><em>${guardou === null ? "sem receitas ainda" : guardou >= 0 ? `sobrou ${guardou}% da receita` : "gastou mais do que entrou"}</em></div>
    <div class="card kpi" style="--c:var(--y)"><small>Receitas</small><b class="num pos">${R(t.ent)}</b><em>${t.pEnt ? `${R(t.pEnt)} a receber` : "tudo recebido"}</em></div>
    <div class="card kpi" style="--c:var(--r)"><small>Despesas</small><b class="num neg">${R(t.sai)}</b><em>${t.pSai ? `${R(t.pSai)} a pagar` : "tudo pago"}</em></div>
    <div class="card kpi" style="--c:var(--g)"><small>Saldo acumulado</small><b class="num ${acum < 0 ? "neg" : ""}">${R(acum)}</b><em>no fim de ${esc(nomeMes(mes, true))}</em></div>
  </div>`;

  const sd = saude(mes);
  if (mes === mesDe(hoje())) {
    const lv = livreParaGastar();
    h += `<button type="button" class="card livre ${lv.livre < 0 ? "neg-b" : ""}" data-explica="livre">
      <span class="rot">Livre para gastar até ${lv.fim}</span>
      <b class="num">${lv.livre < 0 ? R(lv.livre) : R(lv.porDia) + "<small> por dia</small>"}</b>
      <span class="sub">${lv.livre < 0 ? "o mês está no vermelho" : `${R(lv.livre)} nos ${lv.restantes} ${lv.restantes === 1 ? "dia que falta" : "dias que faltam"}`}${lv.guardar ? ` · ${R(lv.guardar)} separados para guardar (${S.config.poupanca}%)` : ""}</span>
    </button>`;
  }

  // alertas
  const al = alertasSaude(mes, sd);
  for (const c of S.cats.out) {
    const lim = Number(S.orc[c.id]); if (!lim) continue;
    const g = l.filter(x => x.tipo === "out" && x.cat === c.id).reduce((s, x) => s + x.valor, 0);
    if (g > lim) al.push(`<div class="alerta-b x"><i class="dot" style="--c:${c.cor}"></i><span><b>${esc(c.nome)}</b> passou ${R(g - lim)} do limite de ${R(lim)}.</span></div>`);
    else if (g >= lim * .8) al.push(`<div class="alerta-b"><i class="dot" style="--c:${c.cor}"></i><span><b>${esc(c.nome)}</b> já usou ${Math.round(g / lim * 100)}% do limite. Restam ${R(lim - g)}.</span></div>`);
  }
  const semBackup = S.tx.length >= 15 && (!S.ultimoBackup || difMeses(mesDe(S.ultimoBackup), mesDe(hoje())) >= 1);
  if (semBackup) al.push(`<div class="alerta-b"><span style="flex:1">${S.ultimoBackup ? `Último backup em ${dataCurta(S.ultimoBackup)}.` : "Você ainda não fez backup."} Vale guardar uma cópia extra.</span><button class="btn peq" type="button" data-acao="backup">Fazer backup</button></div>`);
  if (al.length) h += `<div class="alertas" style="margin-top:14px">${al.join("")}</div>`;
  h += cardSaude(sd);

  // pendentes
  const pend = l.filter(x => !x.pago).sort((a, b) => a.data.localeCompare(b.data));
  if (pend.length) {
    h += `<div class="tit"><h3>Pendentes do mês</h3><small>${pend.length} ${pend.length === 1 ? "item" : "itens"}</small></div>
      <ul class="lista">${pend.slice(0, 6).map(txItem).join("")}</ul>
      ${pend.length > 6 ? `<p class="rodape-lista"><span></span><button class="btn peq" type="button" data-acao="ver-pendentes">Ver todos</button></p>` : ""}`;
  }

  // gráficos
  const porCat = {};
  l.filter(x => x.tipo === "out" && !ehTransf(x)).forEach(x => porCat[x.cat] = (porCat[x.cat] || 0) + x.valor);
  let itens = Object.entries(porCat).map(([id, v]) => ({ ...cat(id), v })).sort((a, b) => b.v - a.v);
  if (itens.length > 7) {
    const resto = itens.slice(6).reduce((s, x) => s + x.v, 0);
    itens = [...itens.slice(0, 6), { nome: "Outras", cor: "#9a968c", v: resto }];
  }
  const gastoReal = itens.reduce((s, i) => s + i.v, 0);
  h += `<div class="grid duas" style="margin-top:4px">
    <div><div class="tit"><h3>Para onde foi o dinheiro</h3></div><div class="card">${gastoReal ? `<div class="rosca">${rosca(itens, gastoReal)}<ul>${itens.map(i =>
      `<li>${i.id ? `<button type="button" class="leg" data-acao="ver-cat" data-id="${esc(i.id)}" aria-label="Ver lançamentos de ${esc(i.nome)}">` : `<span class="leg">`}<i class="dot" style="--c:${i.cor}"></i><span>${esc(i.nome)}</span><b class="num">${R(i.v)}</b><i>${Math.round(i.v / gastoReal * 100)}%</i>${i.id ? "</button>" : "</span>"}</li>`).join("")}</ul></div>
      <p class="dica" style="margin:8px 0 0">Toque numa categoria para ver os lançamentos dela.</p>`
      : `<p class="vazio">Nenhuma despesa em ${esc(nomeMes(mes))}.</p>`}</div></div>
    <div><div class="tit"><h3>Últimos 6 meses</h3></div><div class="card barras">${barras()}</div></div>
  </div>`;
  el.innerHTML = alterna + h;
}

function rLancamentos() {
  const el = $("#aba-lancamentos");
  const op = [["todos", "Todos"], ["out", "Despesas"], ["in", "Receitas"], ["pend", "Pendentes"]];
  el.innerHTML = `<div class="filtros">
      <label class="sr" for="busca">Buscar lançamentos</label>
      <input id="busca" type="search" placeholder="Buscar por descrição ou categoria" value="${esc(filtro.q)}" autocomplete="off">
      ${seletorCat("f-cat", filtro.cat, true, "Todas as categorias")}
      <div class="seg" role="group" aria-label="Filtrar">${op.map(([v, n]) => `<button type="button" data-acao="filtro" data-v="${v}" aria-pressed="${filtro.tipo === v}">${n}</button>`).join("")}</div>
    </div><div id="lista-tx"></div>`;
  rLista();
}
function rLista() {
  const box = $("#lista-tx"); if (!box) return;
  const q = filtro.q.trim().toLowerCase();
  let l = doMes(mes).filter(t => {
    if (filtro.tipo === "pend" && t.pago) return false;
    if (filtro.cat && t.cat !== filtro.cat) return false;
    if ((filtro.tipo === "in" || filtro.tipo === "out") && t.tipo !== filtro.tipo) return false;
    if (q && !`${t.desc} ${cat(t.cat).nome} ${t.obs || ""}`.toLowerCase().includes(q)) return false;
    return true;
  });
  ordenar(l);
  if (!l.length) {
    const filtrando = q || filtro.tipo !== "todos" || filtro.cat;
    box.innerHTML = `<div class="card vazio"><b>${filtrando ? "Nada encontrado" : "Nenhum lançamento"}</b>${filtrando ? `Nada ${filtro.cat ? `em ${esc(cat(filtro.cat).nome)} ` : ""}neste mês com esse filtro.${filtro.cat ? ` <button class="lnk" type="button" data-acao="limpar-cat">Ver todas as categorias</button>` : ""}` : `Ainda não há nada em ${esc(nomeMes(mes))}. Toque em “Lançar” para começar.`}</div>`;
    return;
  }
  let h = "", dia = "";
  for (const t of l) {
    if (t.data !== dia) { if (dia) h += "</ul>"; dia = t.data; h += `<p class="dia">${esc(nomeDia(dia))}</p><ul class="lista">`; }
    h += txItem(t);
  }
  h += "</ul>";
  const tt = totais(l);
  h += `<p class="rodape-lista num"><span>${l.length} ${l.length === 1 ? "lançamento" : "lançamentos"}</span><span><span class="pos">+${R(tt.ent)}</span> · <span class="neg">−${R(tt.sai)}</span></span></p>`;
  box.innerHTML = h;
}

function rOrcamento() {
  const el = $("#aba-orcamento");
  const l = doMes(mes).filter(t => t.tipo === "out");
  const gasto = id => l.filter(t => t.cat === id).reduce((s, t) => s + t.valor, 0);
  const cats = S.cats.out.filter(c => !c.transf).sort((a, b) => (Number(S.orc[b.id]) ? 1 : 0) - (Number(S.orc[a.id]) ? 1 : 0) || gasto(b.id) - gasto(a.id));
  const totLim = S.cats.out.reduce((s, c) => s + (Number(S.orc[c.id]) || 0), 0);
  const totG = S.cats.out.filter(c => Number(S.orc[c.id])).reduce((s, c) => s + gasto(c.id), 0);
  const pct = totLim ? Math.min(100, totG / totLim * 100) : 0;
  let h = rFixos() + `<div class="tit" style="margin-top:34px"><h3>Limite de gastos</h3><small>vale para todo mês</small></div>`;
  if (totLim) h += `<div class="card item" style="margin-bottom:14px"><header><b>Total orçado</b><span class="num">${R(totG)} de ${R(totLim)}</span></header>
    <div class="barra ${totG > totLim ? "estouro" : totG >= totLim * .8 ? "alerta" : ""}"><i style="width:${pct}%"></i></div>
    <p>${totG > totLim ? `Passou ${R(totG - totLim)} do total orçado.` : `Ainda pode gastar ${R(totLim - totG)} nas categorias com limite.`}</p></div>`;
  else h += `<p class="dica" style="margin:-4px 0 14px;font-size:14.5px">Defina quanto quer gastar no máximo por categoria. A barra avisa quando chegar perto do limite.</p>`;
  h += `<div class="itens">` + cats.map(c => {
    const lim = Number(S.orc[c.id]) || 0, g = gasto(c.id);
    const p = lim ? Math.min(100, g / lim * 100) : 0;
    const cls = lim && g > lim ? "estouro" : lim && g >= lim * .8 ? "alerta" : "";
    return `<div class="card item"><header><i class="dot" style="--c:${c.cor}"></i><b>${esc(c.nome)}</b><span class="num">${lim ? `${R(g)} de ${R(lim)}` : `${R(g)} gasto`}</span></header>
      ${lim ? `<div class="barra ${cls}" style="--c:${c.cor}"><i style="width:${p}%"></i></div>
      <p>${g > lim ? `Passou ${R(g - lim)} do limite.` : `Restam ${R(lim - g)} · ${Math.round(g / lim * 100)}% usado`}</p>` : ""}
      <div class="acoes"><button class="btn peq" type="button" data-acao="orc" data-id="${esc(c.id)}">${lim ? "Alterar limite" : "Definir limite"}</button></div></div>`;
  }).join("") + `</div>`;
  el.innerHTML = h;
}

function rFixos() {
  const ativos = S.fixos.filter(f => fixoAtivo(f, mes));
  const soma = g => ativos.filter(f => f.grupo === g).reduce((s, f) => s + f.valor, 0);
  const renda = soma("salario") + soma("extra"), fixos = soma("gasto"), sobra = renda - fixos;
  let h = `<div class="tit"><h3>Todo mês</h3><small>entra sozinho nos lançamentos</small></div>
    <div class="card grid tres" style="margin-bottom:6px">
      <div><small class="rot">Renda fixa</small><b class="num pos">${R(renda)}</b></div>
      <div><small class="rot">Gastos fixos</small><b class="num neg">${R(fixos)}</b></div>
      <div><small class="rot">Sobra para o resto</small><b class="num ${sobra < 0 ? "neg" : ""}">${R(sobra)}</b></div>
    </div>`;
  if (renda > 0) h += `<p class="dica" style="margin:0 0 4px">Os gastos fixos levam ${Math.round(fixos / renda * 100)}% da sua renda fixa${sobra > 0 ? `. Sobram ${R(sobra)} para mercado, lazer e o que mais vier.` : "."}</p>`;
  for (const [g, G] of Object.entries(GRUPOS)) {
    const lista = S.fixos.filter(f => f.grupo === g).sort((a, b) => fixoAtivo(b, mes) - fixoAtivo(a, mes) || b.valor - a.valor);
    h += `<div class="tit" style="margin-top:18px"><h3 style="font-size:16px">${G.nome}</h3><button class="btn peq" type="button" data-acao="fixo-novo" data-v="${g}">+ Adicionar</button></div>`;
    if (!lista.length) { h += `<p class="dica" style="margin:0">${g === "salario" ? "Cadastre o seu salário para ele entrar sozinho todo mês." : g === "extra" ? "Rendas que se repetem, como bolsa ou um freela mensal. Extra de um mês só? Use “Lançar”." : "Aluguel, internet, celular, assinaturas, academia…"}</p>`; continue; }
    h += `<ul class="lista">` + lista.map(f => {
      const c = cat(f.cat), ativo = fixoAtivo(f, mes);
      const quando = !ativo ? (f.inicio > mes ? `começa em ${nomeMes(f.inicio).toLowerCase()}` : `terminou em ${nomeMes(f.fim).toLowerCase()}`) : `todo dia ${f.dia}${f.fim ? ` · até ${nomeMes(f.fim, true)}/${f.fim.slice(2, 4)}` : ""}`;
      return `<li class="tx${ativo ? "" : " pend"}"><button type="button" class="ab" data-acao="fixo-editar" data-id="${esc(f.id)}" aria-label="Editar ${esc(f.desc || c.nome)}">
        <span class="ico" style="--c:${c.cor}" aria-hidden="true">${esc((f.desc || c.nome)[0] || "?")}</span>
        <span class="txt"><b>${esc(f.desc || c.nome)}</b><small>${esc(c.nome)} · ${esc(quando)}</small></span></button>
        <span class="val num ${G.tipo === "in" ? "pos" : "neg"}">${R(f.valor)}</span></li>`;
    }).join("") + `</ul>`;
  }
  return h;
}

function rMetas() {
  const el = $("#aba-metas");
  let h = `<div class="tit"><h3>Metas de economia</h3><button class="btn peq" type="button" data-acao="meta-nova">+ Nova meta</button></div>`;
  if (!S.metas.length) {
    h += `<div class="card vazio"><b>Nenhuma meta ainda</b>Crie uma meta (reserva de emergência, viagem, notebook) e acompanhe quanto já juntou.
      <div style="margin-top:14px"><button class="btn pri" type="button" data-acao="meta-nova">+ Criar meta</button></div></div>`;
  } else {
    const agora = mesDe(hoje());
    h += `<div class="itens">` + S.metas.map((m, i) => {
      const p = m.alvo ? Math.min(100, m.guardado / m.alvo * 100) : 0, falta = r2(m.alvo - m.guardado);
      const cor = ["var(--o)", "var(--y)", "var(--r)", "var(--g)"][i % 4];
      let info = `${Math.floor(p)}% · `;
      if (falta <= 0) info = "Meta alcançada!";
      else if (m.prazo) {
        const n = difMeses(agora, m.prazo);
        info += n > 0 ? `faltam ${R(falta)}: guarde ${R(falta / n)} por mês até ${nomeMes(m.prazo).toLowerCase()}` : n === 0 ? `faltam ${R(falta)} e o prazo é este mês` : `faltam ${R(falta)}, o prazo (${nomeMes(m.prazo).toLowerCase()}) já passou`;
      } else info += `faltam ${R(falta)}`;
      return `<div class="card item"><header><b>${esc(m.nome)}</b><span class="num">${R(m.guardado)} de ${R(m.alvo)}</span></header>
        <div class="barra" style="--c:${cor}"><i style="width:${p}%"></i></div><p>${esc(info)}</p>
        <div class="acoes"><button class="btn peq" type="button" data-acao="meta-guardar" data-id="${esc(m.id)}">+ Guardar</button>
        <button class="btn peq" type="button" data-acao="meta-retirar" data-id="${esc(m.id)}">− Retirar</button>
        <button class="btn peq" type="button" data-acao="meta-editar" data-id="${esc(m.id)}">Editar</button></div></div>`;
    }).join("") + `</div>`;
  }
  el.innerHTML = h;
}

function rAjustes() {
  const el = $("#aba-ajustes");
  const lista = tipo => `<ul class="cats">${S.cats[tipo].map(c => `<li>
      <input type="color" value="${c.cor}" data-cat-cor="${esc(c.id)}" aria-label="Cor de ${esc(c.nome)}">
      <input type="text" value="${esc(c.nome)}" data-cat-nome="${esc(c.id)}" maxlength="30" aria-label="Nome da categoria ${esc(c.nome)}">
      <button class="icn" type="button" data-acao="cat-del" data-id="${esc(c.id)}" aria-label="Excluir ${esc(c.nome)}">✕</button></li>`).join("")}</ul>
    <button class="btn peq" type="button" data-acao="cat-add" data-v="${tipo}" style="margin-top:10px">+ Categoria</button>`;
  el.innerHTML = `
    <div class="tit"><h3>Sua conta</h3></div>
    <div class="card bloco"><p>Conectado como <b style="color:var(--ink)">${esc(Nuvem.email)}</b>. Seus dados sincronizam sozinhos entre os aparelhos em que você entrar.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="button" data-acao="sincronizar">Sincronizar agora</button>
      <button class="btn" type="button" data-acao="sair">Sair da conta</button></div></div>
    <div class="tit"><h3>Quanto quer guardar</h3></div>
    <div class="card bloco"><p>Percentual da renda do mês que você quer separar antes de gastar. Ele sai do “Livre para gastar”. O comum é de 10% a 20%.</p>
      <div style="display:flex;align-items:center;gap:8px"><label for="cfg-poup" class="sr">Percentual para guardar</label><input id="cfg-poup" type="number" min="0" max="80" step="1" inputmode="numeric" value="${S.config.poupanca}" style="max-width:96px"><span>% da renda</span></div></div>
    <div class="tit"><h3>Saldo inicial</h3></div>
    <div class="card bloco"><p>Quanto você tinha em conta antes de começar a usar. Entra no saldo acumulado.</p>
      <div><label for="saldo-ini" class="sr">Saldo inicial</label><input id="saldo-ini" inputmode="decimal" data-moeda="neg" value="${esc(paraCampo(S.saldoInicial))}" placeholder="0,00" style="max-width:220px"></div></div>
    <div class="grid duas">
      <div><div class="tit"><h3>Categorias de despesa</h3></div><div class="card">${lista("out")}</div></div>
      <div><div class="tit"><h3>Categorias de receita</h3></div><div class="card">${lista("in")}</div></div>
    </div>
    <p class="dica" style="margin-top:10px">Use <b>Transferências</b> para dinheiro que só muda de conta (entre contas suas, por exemplo). Ela entra no saldo, mas não conta como gasto nem como renda nas métricas.</p>
    <div class="tit"><h3>Backup e exportação</h3><small>${S.ultimoBackup ? `último backup em ${dataCurta(S.ultimoBackup)}/${S.ultimoBackup.slice(0, 4)}` : "nenhum backup ainda"}</small></div>
    <div class="card bloco">
      <p>Seus dados já ficam guardados na sua conta. O backup é uma cópia extra que fica com você, e a planilha abre no Excel ou no Google Planilhas.</p>
      <div class="acoes" style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn pri" type="button" data-acao="backup">Baixar backup</button>
        <button class="btn" type="button" data-acao="restaurar">Restaurar backup</button>
        <button class="btn" type="button" data-acao="csv">Exportar planilha (.csv)</button>
      </div></div>
    <div class="tit"><h3>Zona de perigo</h3></div>
    <div class="card bloco"><p>Apaga todos os lançamentos, metas, limites e categorias da sua conta, em todos os aparelhos.</p>
      <div><button class="btn perigo" type="button" data-acao="apagar">Apagar tudo</button></div></div>
    <p class="dica" style="margin-top:18px;text-align:center">${S.tx.length} lançamentos guardados · feito por <a href="../" style="color:var(--link)">luiz sarmento</a></p>`;
}

const RENDER = { resumo: rResumo, lancamentos: rLancamentos, orcamento: rOrcamento, metas: rMetas, ajustes: rAjustes };
function render() {
  if (S.fixos.length) { const agora = mesDe(hoje()); if (gerarFixos(mes > agora ? mes : agora)) salvar(); }
  $("#mes-nome").textContent = nomeMes(mes);
  $("#barra-mes").hidden = aba === "metas" || aba === "ajustes";
  $(".hoje").hidden = mes === mesDe(hoje());
  RENDER[aba]();
}
function irAba(a) {
  aba = a;
  for (const b of document.querySelectorAll("[data-aba]")) if (b.closest(".abas")) b.setAttribute("aria-current", b.dataset.aba === a ? "page" : "false");
  for (const k of Object.keys(RENDER)) $(`#aba-${k}`).hidden = k !== a;
  render();
  window.scrollTo({ top: 0 });
}

/* ---------- aviso rápido ---------- */
let tAviso;
function aviso(msg, desfazer) {
  const t = $("#toast");
  t.textContent = msg;
  if (desfazer) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = "Desfazer";
    b.onclick = () => { desfazer(); t.classList.remove("on"); };
    t.append(b);
  }
  t.classList.add("on");
  clearTimeout(tAviso);
  tAviso = setTimeout(() => t.classList.remove("on"), desfazer ? 6000 : 2600);
}

/* ---------- pergunta genérica ---------- */
function perguntar(o) {
  return new Promise(res => {
    const d = $("#dlg-ask"), inp = $("#ask-input");
    $("#ask-tit").textContent = o.titulo;
    $("#ask-msg").textContent = o.msg || ""; $("#ask-msg").hidden = !o.msg;
    $("#ask-campo").hidden = !o.campo;
    if (o.campo) { $("#ask-label").textContent = o.campo.label; inp.value = o.campo.valor ?? ""; inp.placeholder = o.campo.ph || "0,00"; }
    const box = $("#ask-botoes"); box.innerHTML = "";
    const cancel = document.createElement("button");
    cancel.type = "button"; cancel.className = "btn"; cancel.textContent = o.cancelar || "Cancelar";
    cancel.onclick = () => d.close("");
    if (o.cancelar !== false) box.append(cancel);
    for (const b of o.botoes) {
      const x = document.createElement("button");
      x.type = "submit"; x.value = b.v; x.className = "btn " + (b.cls ?? "pri"); x.textContent = b.txt;
      box.append(x);
    }
    d.returnValue = "";
    d.addEventListener("close", () => res(d.returnValue ? { v: d.returnValue, txt: inp.value } : null), { once: true });
    d.showModal();
    if (o.campo) { inp.focus(); inp.select(); }
  });
}

/* ---------- lançamento ---------- */
const fTx = $("#form-tx"), dTx = $("#dlg-tx");
let editando = null;
const tipoTx = () => fTx.tipo.value;
function preencherCats(sel) {
  const s = fTx.cat;
  s.innerHTML = S.cats[tipoTx()].map(c => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join("");
  if (sel && S.cats[tipoTx()].some(c => c.id === sel)) s.value = sel;
  $("#tx-pago-txt").textContent = tipoTx() === "in" ? "Já foi recebido" : "Já foi pago";
}
function dicaRep() {
  const rep = fTx.rep.value, n = Math.max(2, Math.min(120, parseInt(fTx.vezes.value, 10) || 2)), v = num(fTx.valor.value);
  $("#tx-vezes-c").hidden = rep === "nao";
  $("#tx-vezes-c label").textContent = rep === "parc" ? "Parcelas" : "Quantos meses";
  const dica = $("#tx-rep-dica");
  dica.hidden = rep === "nao";
  if (rep === "fixo") dica.textContent = `Cria o mesmo lançamento em ${n} meses seguidos. Para salário e contas sem data para acabar, use Orçamento → Todo mês.`;
  if (rep === "parc") dica.textContent = v > 0 ? `${n} parcelas de ${R(v / n)} (valor total ${R(v)}).` : `Digite o valor total da compra. Ele será dividido em ${n} parcelas.`;
}
function sugestoes() {
  const vistos = new Set(), op = [];
  for (const t of ordenar([...S.tx])) {
    const k = t.desc.trim().toLowerCase();
    if (!k || vistos.has(k)) continue;
    vistos.add(k); op.push(`<option value="${esc(t.desc)}">`);
    if (op.length >= 40) break;
  }
  $("#tx-sugestoes").innerHTML = op.join("");
}
function abrirTx(t) {
  editando = t || null;
  fTx.reset();
  $("#tx-tit").textContent = t ? "Editar lançamento" : "Novo lançamento";
  $("#tx-excluir").hidden = !t;
  $("#tx-repetir").hidden = !!t;
  fTx.tipo.value = t ? t.tipo : "out";
  preencherCats(t?.cat);
  if (t) {
    fTx.valor.value = paraCampo(t.valor);
    fTx.desc.value = t.desc;
    fTx.data.value = t.data;
    fTx.pago.checked = t.pago;
    fTx.obs.value = t.obs || "";
  } else {
    const h = hoje();
    fTx.data.value = mes === mesDe(h) ? h : `${mes}-${p2(Math.min(Number(h.slice(8)), ultimoDia(mes)))}`;
    fTx.pago.checked = fTx.data.value <= h;
  }
  sugestoes(); dicaRep();
  dTx.showModal();
  if (!t) setTimeout(() => fTx.valor.focus(), 50);
}
fTx.addEventListener("change", e => {
  if (e.target.name === "tipo") preencherCats();
  if (e.target.name === "rep" || e.target.name === "vezes") dicaRep();
  if (e.target.name === "desc" && !editando) {
    const k = fTx.desc.value.trim().toLowerCase();
    const ant = k && ordenar(S.tx.filter(t => t.tipo === tipoTx() && t.desc.trim().toLowerCase() === k))[0];
    if (ant) fTx.cat.value = ant.cat;
  }
});
fTx.addEventListener("input", e => { if (e.target.name === "valor" || e.target.name === "vezes") dicaRep(); });

fTx.addEventListener("submit", async e => {
  e.preventDefault();
  const valor = r2(num(fTx.valor.value));
  if (!(valor > 0)) { aviso("Digite um valor maior que zero."); fTx.valor.focus(); return; }
  const data = fTx.data.value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { aviso("Escolha uma data."); fTx.data.focus(); return; }
  const base = { tipo: tipoTx(), valor, desc: fTx.desc.value.trim().slice(0, 80), cat: fTx.cat.value, data, pago: fTx.pago.checked, obs: fTx.obs.value.trim().slice(0, 140) };

  if (editando) {
    const t = editando;
    const mudou = t.tipo !== base.tipo || t.valor !== base.valor || t.desc !== base.desc || t.cat !== base.cat;
    const proximos = t.serie ? S.tx.filter(x => x.serie?.id === t.serie.id && x.data > t.data) : [];
    let todos = false;
    if (mudou && proximos.length) {
      dTx.close();
      const r = await perguntar({ titulo: "Aplicar a mudança onde?", msg: `Este lançamento faz parte de uma série com mais ${proximos.length} ${proximos.length === 1 ? "mês" : "meses"} pela frente.`,
        botoes: [{ v: "um", txt: "Só neste", cls: "" }, { v: "todos", txt: "Neste e nos próximos" }] });
      if (!r) return;
      todos = r.v === "todos";
    }
    Object.assign(t, base);
    if (todos) for (const x of proximos) Object.assign(x, { tipo: base.tipo, valor: base.valor, desc: base.desc, cat: base.cat });
    salvar(); dTx.close(); render();
    aviso(todos ? `Atualizado em ${proximos.length + 1} meses.` : "Lançamento atualizado.");
    return;
  }

  const rep = fTx.rep.value, n = rep === "nao" ? 1 : Math.max(2, Math.min(120, parseInt(fTx.vezes.value, 10) || 2));
  const sid = n > 1 ? uid() : null, h = hoje(), agora = Date.now();
  const parcela = rep === "parc" ? r2(valor / n) : valor;
  const novos = [];
  for (let i = 0; i < n; i++) {
    const d = dataMais(data, i);
    let v = parcela;
    if (rep === "parc" && i === n - 1) v = r2(valor - parcela * (n - 1));
    novos.push({ id: uid(), ...base, valor: v, data: d, pago: i === 0 ? base.pago : base.pago && d <= h, criado: agora + i,
      ...(sid ? { serie: { id: sid, i: i + 1, n, tipo: rep } } : {}) });
  }
  S.tx.push(...novos);
  salvar(); dTx.close();
  if (mesDe(data) !== mes) mes = mesDe(data);
  render();
  aviso(n > 1 ? (rep === "parc" ? `${n} parcelas lançadas.` : `Lançado em ${n} meses.`) : "Lançamento salvo.");
});

$("#tx-excluir").addEventListener("click", async () => {
  const t = editando; if (!t) return;
  const proximos = t.serie ? S.tx.filter(x => x.serie?.id === t.serie.id && x.data > t.data) : [];
  let ids = [t.id];
  dTx.close();
  if (proximos.length) {
    const r = await perguntar({ titulo: "Excluir lançamento", msg: `Ele faz parte de uma série com mais ${proximos.length} ${proximos.length === 1 ? "mês" : "meses"} pela frente.`,
      botoes: [{ v: "um", txt: "Só este", cls: "perigo" }, { v: "todos", txt: "Este e os próximos", cls: "perigo" }] });
    if (!r) return;
    if (r.v === "todos") ids = [t.id, ...proximos.map(x => x.id)];
  }
  const antes = S.tx.slice();
  for (const x of S.tx) if (ids.includes(x.id) && x.fixo) { const f = S.fixos.find(f => f.id === x.fixo); if (f && !f.pulados.includes(x.id.slice(-7))) f.pulados.push(x.id.slice(-7)); }
  S.tx = S.tx.filter(x => !ids.includes(x.id));
  salvar(); render();
  aviso(ids.length > 1 ? `${ids.length} lançamentos excluídos.` : "Lançamento excluído.", () => { S.tx = antes; salvar(); render(); });
});

/* ---------- salário, extras e gastos fixos ---------- */
const fFixo = $("#form-fixo"), dFixo = $("#dlg-fixo");
let fixoEd = null, fixoGrupo = "gasto";
function abrirFixo(grupo, f) {
  fixoEd = f || null; fixoGrupo = f ? f.grupo : grupo;
  const G = GRUPOS[fixoGrupo];
  fFixo.reset();
  $("#fixo-tit").textContent = f ? { salario: "Editar salário", extra: "Editar renda extra", gasto: "Editar gasto fixo" }[fixoGrupo] : G.novo;
  $("#fixo-excluir").hidden = !f;
  fFixo.desc.placeholder = G.ph;
  const cats = S.cats[G.tipo];
  fFixo.cat.innerHTML = cats.map(c => `<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join("");
  if (f) {
    fFixo.desc.value = f.desc; fFixo.valor.value = paraCampo(f.valor); fFixo.cat.value = f.cat;
    fFixo.dia.value = f.dia; fFixo.inicio.value = f.inicio; fFixo.fim.value = f.fim || "";
  } else {
    fFixo.cat.value = (cats.find(c => G.catPadrao.test(c.nome)) || cats[0]).id;
    fFixo.dia.value = G.dia; fFixo.inicio.value = mes;
  }
  $("#fixo-dica").textContent = G.tipo === "in"
    ? "Entra todo mês como receita “a receber”. Toque no ✓ quando o dinheiro cair."
    : "Entra todo mês como despesa “a pagar”. Toque no ✓ quando pagar.";
  dFixo.showModal();
  setTimeout(() => (f ? fFixo.valor : fFixo.desc).focus(), 50);
}
fFixo.addEventListener("submit", e => {
  e.preventDefault();
  const G = GRUPOS[fixoGrupo];
  const valor = r2(num(fFixo.valor.value)), dia = parseInt(fFixo.dia.value, 10);
  const inicio = fFixo.inicio.value, fim = fFixo.fim.value || "";
  if (!(valor > 0)) { aviso("Digite um valor maior que zero."); fFixo.valor.focus(); return; }
  if (!(dia >= 1 && dia <= 31)) { aviso("O dia precisa ser entre 1 e 31."); fFixo.dia.focus(); return; }
  if (!/^\d{4}-\d{2}$/.test(inicio)) { aviso("Escolha o mês em que começa."); fFixo.inicio.focus(); return; }
  if (fim && fim < inicio) { aviso("O mês final precisa ser depois do início."); fFixo.fim.focus(); return; }
  const dados = { desc: fFixo.desc.value.trim().slice(0, 60), valor, cat: fFixo.cat.value, dia, inicio, fim };
  let f = fixoEd;
  if (f) {
    Object.assign(f, dados);
    // pendentes acompanham a mudança; os já pagos ficam como estão (histórico)
    S.tx = S.tx.filter(t => !(t.fixo === f.id && !t.pago && !fixoAtivo(f, mesDe(t.data))));
    for (const t of S.tx) if (t.fixo === f.id && !t.pago) Object.assign(t, { valor, desc: dados.desc, cat: dados.cat, data: `${mesDe(t.data)}-${p2(Math.min(dia, ultimoDia(mesDe(t.data))))}` });
  } else {
    f = { id: uid(), grupo: fixoGrupo, ...dados, pulados: [] };
    S.fixos.push(f);
  }
  salvar(); dFixo.close(); render();
  aviso(fixoEd ? "Atualizado. Os lançamentos pendentes já mudaram." : `${G.nome === "Salário" ? "Salário" : G.tipo === "in" ? "Renda extra" : "Gasto fixo"} cadastrado. Ele entra sozinho todo mês.`);
});
$("#fixo-excluir").addEventListener("click", async () => {
  const f = fixoEd; if (!f) return;
  dFixo.close();
  const agora = mesDe(hoje());
  const r = await perguntar({ titulo: `Excluir “${f.desc || cat(f.cat).nome}”?`, msg: "Ele para de entrar nos próximos meses. Os lançamentos já pagos continuam no histórico; os pendentes deste mês em diante saem.",
    botoes: [{ v: "ok", txt: "Excluir", cls: "perigo" }] });
  if (!r) return;
  const antesTx = S.tx.slice(), antesFixos = S.fixos.slice();
  S.tx = S.tx.filter(t => !(t.fixo === f.id && !t.pago && mesDe(t.data) >= agora));
  S.fixos = S.fixos.filter(x => x !== f);
  salvar(); render();
  aviso("Excluído.", () => { S.tx = antesTx; S.fixos = antesFixos; salvar(); render(); });
});

/* ---------- metas ---------- */
const fMeta = $("#form-meta"), dMeta = $("#dlg-meta");
let metaEd = null;
function abrirMeta(m) {
  metaEd = m || null;
  fMeta.reset();
  $("#meta-tit").textContent = m ? "Editar meta" : "Nova meta";
  $("#meta-excluir").hidden = !m;
  if (m) { fMeta.nome.value = m.nome; fMeta.alvo.value = paraCampo(m.alvo); fMeta.guardado.value = paraCampo(m.guardado); fMeta.prazo.value = m.prazo || ""; }
  dMeta.showModal();
  setTimeout(() => fMeta.nome.focus(), 50);
}
fMeta.addEventListener("submit", e => {
  e.preventDefault();
  const nome = fMeta.nome.value.trim(), alvo = r2(num(fMeta.alvo.value)), g = fMeta.guardado.value.trim() ? r2(num(fMeta.guardado.value)) : 0;
  if (!nome) { aviso("Dê um nome para a meta."); fMeta.nome.focus(); return; }
  if (!(alvo > 0)) { aviso("Digite quanto quer juntar."); fMeta.alvo.focus(); return; }
  if (!(g >= 0)) { aviso("O valor guardado não é válido."); fMeta.guardado.focus(); return; }
  const dados = { nome: nome.slice(0, 60), alvo, guardado: g, prazo: /^\d{4}-\d{2}$/.test(fMeta.prazo.value) ? fMeta.prazo.value : "" };
  if (metaEd) Object.assign(metaEd, dados); else S.metas.push({ id: uid(), ...dados });
  salvar(); dMeta.close(); render();
  aviso(metaEd ? "Meta atualizada." : "Meta criada.");
});
$("#meta-excluir").addEventListener("click", () => {
  if (!metaEd) return;
  const antes = S.metas.slice();
  S.metas = S.metas.filter(m => m !== metaEd);
  salvar(); dMeta.close(); render();
  aviso("Meta excluída.", () => { S.metas = antes; salvar(); render(); });
});
async function moverMeta(m, sinal) {
  const r = await perguntar({ titulo: sinal > 0 ? `Guardar em “${m.nome}”` : `Retirar de “${m.nome}”`, campo: { label: "Valor (R$)" }, botoes: [{ v: "ok", txt: sinal > 0 ? "Guardar" : "Retirar" }] });
  if (!r) return;
  const v = r2(num(r.txt));
  if (!(v > 0)) { aviso("Valor inválido."); return; }
  m.guardado = Math.max(0, r2(m.guardado + sinal * v));
  salvar(); render();
  aviso(sinal > 0 ? `${R(v)} guardados.` : `${R(v)} retirados.`);
}

/* ---------- arquivos ---------- */
async function entregar(nome, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  try {
    const arq = new File([blob], nome, { type: tipo });
    if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [arq] })) { await navigator.share({ files: [arq], title: nome }); return true; }
  } catch (e) { if (e.name === "AbortError") return false; }
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = nome; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}
async function backup() {
  const h = hoje();
  const ok = await entregar(`financas-backup-${h}.json`, JSON.stringify({ ...S, ultimoBackup: h, app: "financas", exportado: new Date().toISOString() }, null, 1), "application/json");
  if (!ok) return;
  S.ultimoBackup = h; salvar(); render();
  aviso("Backup pronto.");
}
function csv() {
  const c = s => `"${String(s).replace(/"/g, '""')}"`;
  const linhas = [["Data", "Tipo", "Descrição", "Categoria", "Valor", "Situação", "Parcela", "Observação"].join(";")];
  for (const t of [...S.tx].sort((a, b) => a.data.localeCompare(b.data)))
    linhas.push([dataCurta(t.data) + "/" + t.data.slice(0, 4), t.tipo === "in" ? "Receita" : "Despesa", c(t.desc), c(cat(t.cat).nome),
      (t.tipo === "in" ? t.valor : -t.valor).toFixed(2).replace(".", ","), t.pago ? (t.tipo === "in" ? "Recebido" : "Pago") : "Pendente",
      t.serie ? (t.serie.tipo === "parc" ? `${t.serie.i}/${t.serie.n}` : "Fixo") : "", c(t.obs || "")].join(";"));
  entregar(`financas-${hoje()}.csv`, "\ufeff" + linhas.join("\r\n"), "text/csv");
}
$("#arquivo").addEventListener("change", async e => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  let d;
  try { d = JSON.parse(await f.text()); } catch (err) { aviso("Esse arquivo não é um backup válido."); return; }
  if (!d || !Array.isArray(d.tx) || !d.cats) { aviso("Esse arquivo não é um backup deste app."); return; }
  const r = await perguntar({ titulo: "Restaurar backup?", msg: `O arquivo tem ${d.tx.length} lançamentos e ${(d.metas || []).length} metas. Os dados atuais da sua conta serão substituídos.`,
    botoes: [{ v: "ok", txt: "Substituir dados", cls: "perigo" }] });
  if (!r) return;
  S = migrar(d); salvar(); irAba("resumo");
  aviso("Backup restaurado.");
});

/* ---------- cliques ---------- */
document.addEventListener("click", async e => {
  const fechar = e.target.closest("[data-fechar]");
  if (fechar) { fechar.closest("dialog").close(); return; }
  if (e.target.tagName === "DIALOG" && e.target.id !== "dlg-ask") { e.target.close(); return; }
  const ex = e.target.closest("[data-explica]");
  if (ex) { explicar(ex.dataset.explica); return; }
  const ab = e.target.closest("[data-aba]");
  if (ab) { irAba(ab.dataset.aba); return; }
  const el = e.target.closest("[data-acao]");
  if (!el) return;
  const id = el.dataset.id, v = el.dataset.v;
  switch (el.dataset.acao) {
    case "mes-ant": mes = somaMes(mes, -1); render(); break;
    case "mes-prox": mes = somaMes(mes, 1); render(); break;
    case "mes-hoje": mes = mesDe(hoje()); render(); break;
    case "novo": abrirTx(); break;
    case "editar": { const t = S.tx.find(x => x.id === id); if (t) abrirTx(t); break; }
    case "pago": {
      const t = S.tx.find(x => x.id === id); if (!t) break;
      t.pago = !t.pago; salvar(); render();
      aviso(t.pago ? (t.tipo === "in" ? "Marcado como recebido." : "Marcado como pago.") : "Marcado como pendente.");
      break;
    }
    case "vista": vista = v; render(); break;
    case "dia": aviso(el.dataset.info); break;
    case "filtro": filtro.tipo = v; for (const b of document.querySelectorAll('[data-acao="filtro"]')) b.setAttribute("aria-pressed", b.dataset.v === v); rLista(); break;
    case "ver-cat": filtro.cat = id; filtro.tipo = "todos"; filtro.q = ""; irAba("lancamentos"); break;
    case "limpar-cat": filtro.cat = ""; rLancamentos(); break;
    case "ver-pendentes": filtro.tipo = "pend"; filtro.q = ""; irAba("lancamentos"); break;
    case "orc": {
      const c = cat(id), atual = Number(S.orc[id]) || 0;
      const r = await perguntar({ titulo: `Limite de ${c.nome}`, msg: "Quanto quer gastar no máximo por mês nesta categoria? Deixe vazio para tirar o limite.",
        campo: { label: "Limite mensal (R$)", valor: paraCampo(atual) }, botoes: [{ v: "ok", txt: "Salvar" }] });
      if (!r) break;
      const n = r.txt.trim() ? r2(num(r.txt)) : 0;
      if (Number.isNaN(n) || n < 0) { aviso("Valor inválido."); break; }
      if (n) S.orc[id] = n; else delete S.orc[id];
      salvar(); render(); aviso(n ? "Limite salvo." : "Limite removido.");
      break;
    }
    case "fixo-novo": abrirFixo(v); break;
    case "fixo-editar": { const f = S.fixos.find(x => x.id === id); if (f) abrirFixo(f.grupo, f); break; }
    case "meta-nova": abrirMeta(); break;
    case "meta-editar": { const m = S.metas.find(x => x.id === id); if (m) abrirMeta(m); break; }
    case "meta-guardar": case "meta-retirar": { const m = S.metas.find(x => x.id === id); if (m) moverMeta(m, el.dataset.acao === "meta-guardar" ? 1 : -1); break; }
    case "cat-add": {
      const l = S.cats[v];
      l.push({ id: uid(), nome: "Nova categoria", cor: CORES[(l.length + (v === "in" ? 3 : 0)) % CORES.length] });
      salvar(); render();
      const inp = document.querySelectorAll(`[data-cat-nome]`);
      const alvo = [...inp].find(i => i.dataset.catNome === l[l.length - 1].id);
      if (alvo) { alvo.focus(); alvo.select(); }
      break;
    }
    case "cat-del": {
      const tipo = S.cats.out.some(c => c.id === id) ? "out" : "in", l = S.cats[tipo];
      if (cat(id).transf) { aviso("A categoria de transferências não pode ser excluída. Dá para renomear."); break; }
      if (l.length <= 1) { aviso("Precisa ficar pelo menos uma categoria."); break; }
      const c = cat(id), usos = S.tx.filter(t => t.cat === id).length;
      const destino = l.find(x => x.id !== id && /^outr/i.test(x.nome)) || l.find(x => x.id !== id);
      const r = await perguntar({ titulo: `Excluir “${c.nome}”?`, msg: usos ? `${usos} ${usos === 1 ? "lançamento vai" : "lançamentos vão"} para “${destino.nome}”.` : "Nenhum lançamento usa esta categoria.",
        botoes: [{ v: "ok", txt: "Excluir", cls: "perigo" }] });
      if (!r) break;
      S.tx.forEach(t => { if (t.cat === id) t.cat = destino.id; });
      S.cats[tipo] = l.filter(x => x.id !== id); delete S.orc[id];
      salvar(); render(); aviso("Categoria excluída.");
      break;
    }
    case "sincronizar": Nuvem.sincronizar(); aviso("Sincronizando…"); break;
    case "sair": {
      if (Nuvem.pendente) {
        const r = await perguntar({ titulo: "Sair da conta?", msg: "Algumas mudanças ainda não subiram para a nuvem (sem internet?). Se sair agora, elas se perdem.",
          botoes: [{ v: "ok", txt: "Sair mesmo assim", cls: "perigo" }] });
        if (!r) break;
      }
      Nuvem.sair();
      break;
    }
    case "backup": backup(); break;
    case "restaurar": $("#arquivo").click(); break;
    case "csv": csv(); break;
    case "apagar": {
      const r = await perguntar({ titulo: "Apagar tudo?", msg: `Isso apaga ${S.tx.length} lançamentos, ${S.metas.length} metas, limites e categorias da sua conta, em todos os aparelhos. Não dá para desfazer, a não ser com um backup.`,
        botoes: [{ v: "ok", txt: "Apagar tudo", cls: "perigo" }] });
      if (!r) break;
      S = padrao(); salvar(); irAba("resumo"); aviso("Tudo apagado.");
      break;
    }
  }
});

document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.catNome) { const c = cat(t.dataset.catNome); const n = t.value.trim().slice(0, 30); if (c.id && n) { c.nome = n; salvar(); aviso("Categoria renomeada."); } else t.value = c.nome; }
  else if (t.dataset.catCor) { const c = cat(t.dataset.catCor); if (c.id) { c.cor = corOk(t.value); salvar(); } }
  else if (t.id === "f-cat") { filtro.cat = t.value; t.classList.toggle("ativo", !!t.value); rLista(); }
  else if (t.id === "an-cat") { anCat = t.value; render(); }
  else if (t.id === "cfg-poup") { const n = Math.min(80, Math.max(0, Math.round(Number(t.value) || 0))); t.value = n; S.config.poupanca = n; salvar(); aviso(`Vamos separar ${n}% da renda para guardar.`); }
  else if (t.id === "saldo-ini") { const n = t.value.trim() ? r2(num(t.value)) : 0; if (Number.isNaN(n)) { aviso("Valor inválido."); t.value = paraCampo(S.saldoInicial); return; } S.saldoInicial = n; salvar(); aviso("Saldo inicial salvo."); }
});
document.addEventListener("input", e => {
  if (e.target.id === "busca") { filtro.q = e.target.value; rLista(); }
  if (e.target.dataset && "moeda" in e.target.dataset) mascaraMoeda(e.target, e);
});

/* tema, igual ao portfólio */
$("#tema").addEventListener("click", () => {
  const r = document.documentElement;
  const atual = r.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const novo = atual === "dark" ? "light" : "dark";
  r.dataset.theme = novo;
  try { localStorage.setItem("ls-theme", novo); } catch (e) { /* ok */ }
});

/* setas do teclado trocam de mês */
document.addEventListener("keydown", e => {
  if (document.querySelector("dialog[open]") || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || $("#barra-mes").hidden) return;
  if (e.key === "ArrowLeft") { mes = somaMes(mes, -1); render(); }
  if (e.key === "ArrowRight") { mes = somaMes(mes, 1); render(); }
});

irAba("resumo");
Nuvem.iniciar({
  obter: () => S,
  aplicar: d => { S = migrar(d); document.body.classList.remove("carregando"); render(); },
  status: (estado, texto) => {
    const el = $("#nuvem"); el.dataset.estado = estado; el.title = texto; el.setAttribute("aria-label", texto);
  },
  perguntar, aviso
}).then(() => { document.body.classList.remove("carregando"); render(); });
})();
