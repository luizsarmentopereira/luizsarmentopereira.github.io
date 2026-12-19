/* Finanças · conta e sincronização com o Supabase.
   Cada pessoa tem uma linha em public.financas_dados (um documento JSON) e só enxerga a própria (RLS).
   O navegador guarda uma cópia local por conta, então o app abre na hora e funciona sem internet;
   as mudanças sobem sozinhas quando a conexão volta. */
"use strict";
window.Nuvem = (() => {
  const URL_SB = "https://crzypxbvfdxutextopbr.supabase.co";
  const CHAVE_PUBLICA = "sb_publishable_fy_bB8bwEnKJMro_7YX5Hw_PLV9iuP2"; // chave pública: o acesso é controlado pelas regras do banco
  const BASE = new URL("./", location.href).href;
  const LEGADO = "financas-v1"; // dados salvos antes de existir login

  const HASH_INICIAL = location.hash; // o Supabase limpa o endereço ao ler links de e-mail; guardamos antes
  const sb = window.supabase.createClient(URL_SB, CHAVE_PUBLICA, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit", storageKey: "financas-auth" }
  });

  /* mensagens do Supabase em português */
  function traduzir(err) {
    const m = String(err?.message || err || "");
    if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return "Sem conexão com a internet. Tente de novo.";
    if (/Invalid login credentials/i.test(m)) return "E-mail ou senha incorretos.";
    if (/Email not confirmed/i.test(m)) return "Confirme o seu e-mail antes de entrar. Abra o link que enviamos (veja também o spam).";
    if (/already registered|already been registered|already exists/i.test(m)) return "Já existe uma conta com este e-mail. Entre ou use “Esqueci minha senha”.";
    if (/rate limit|too many/i.test(m)) return "Muitos e-mails enviados em pouco tempo. Espere um pouco e tente de novo.";
    if (/only request this after|security purposes/i.test(m)) { const s = m.match(/(\d+)\s*seconds?/); return `Por segurança, espere ${s ? s[1] + " segundos" : "alguns segundos"} e tente de novo.`; }
    if (/Password should be at least|weak password|password is too weak/i.test(m)) return "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.";
    if (/should be different|same as the old/i.test(m)) return "A nova senha precisa ser diferente da atual.";
    if (/Unable to validate email|invalid email|Email address .* is invalid/i.test(m)) return "Este e-mail não parece válido.";
    if (/signups not allowed|Signups not allowed/i.test(m)) return "No momento não é possível criar contas novas.";
    if (/expired|invalid.*token|otp/i.test(m)) return "Este link expirou ou já foi usado. Peça um novo.";
    if (/session missing|Auth session/i.test(m)) return "Sua sessão expirou. Entre de novo.";
    return m || "Algo deu errado. Tente de novo.";
  }

  /* ---------- sincronização ---------- */
  let cfg = null, usuario = null, chave = "", versao = 0, sujo = false, mudancas = 0;
  let timer = null, enviando = false, conflitoAberto = false, tentativas = 0;

  const lerJSON = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  function gravarCache() {
    try { localStorage.setItem(chave, JSON.stringify({ dados: cfg.obter(), versao, sujo, em: Date.now() })); }
    catch (e) { cfg.status("erro", "Não consegui salvar neste aparelho"); }
  }
  function status() {
    if (sujo) cfg.status(navigator.onLine ? "salvando" : "offline", navigator.onLine ? "Salvando…" : "Sem internet · salvo neste aparelho");
    else cfg.status("ok", "Salvo na nuvem");
  }

  // junta duas versões sem perder itens (usado só na primeira vez, para trazer dados de antes do login)
  function unir(a, b) {
    const porId = (x, y) => { const m = new Map(); [...(y || []), ...(x || [])].forEach(i => i && i.id && m.set(i.id, i)); return [...m.values()]; };
    return {
      ...b, ...a,
      saldoInicial: a.saldoInicial || b.saldoInicial || 0,
      cats: { out: porId(a.cats?.out, b.cats?.out), in: porId(a.cats?.in, b.cats?.in) },
      tx: porId(a.tx, b.tx), metas: porId(a.metas, b.metas), fixos: porId(a.fixos, b.fixos),
      orc: { ...(b.orc || {}), ...(a.orc || {}) }
    };
  }
  const temDados = d => d && Array.isArray(d.tx) && (d.tx.length > 0 || (d.metas || []).length > 0);

  async function buscar() {
    const { data, error } = await sb.from("financas_dados").select("dados, versao").eq("user_id", usuario.id).maybeSingle();
    if (error) throw error;
    return data;
  }

  async function criar(dados) {
    const { data, error } = await sb.from("financas_dados").insert({ user_id: usuario.id, dados }).select("versao").single();
    if (error) {
      if (error.code === "23505") return puxar(); // outro aparelho criou ao mesmo tempo
      throw error;
    }
    versao = data.versao; sujo = false; gravarCache(); status();
  }

  async function puxar() {
    let linha;
    try { linha = await buscar(); }
    catch (e) { status(); return; }
    if (!linha) { await criar(cfg.obter()).catch(() => status()); return; }
    if (linha.versao === versao) { if (sujo) agendar(0); else status(); return; }
    if (!sujo) { cfg.aplicar(linha.dados); versao = linha.versao; gravarCache(); status(); return; }
    await conflito(linha);
  }

  async function conflito(linha) {
    if (conflitoAberto) return;
    conflitoAberto = true;
    const r = await cfg.perguntar({
      titulo: "Seus dados mudaram em outro aparelho",
      msg: "Você editou aqui enquanto outro aparelho também salvou mudanças. Qual versão quer manter?",
      botoes: [{ v: "nuvem", txt: "Usar a da nuvem", cls: "" }, { v: "local", txt: "Manter a deste aparelho" }],
      cancelar: false
    });
    conflitoAberto = false;
    if (r && r.v === "local") { versao = linha.versao; agendar(0); return; }
    cfg.aplicar(linha.dados); versao = linha.versao; sujo = false; gravarCache(); status();
    cfg.aviso("Dados atualizados com a versão da nuvem.");
  }

  async function enviar() {
    timer = null;
    if (!sujo || !usuario) return status();
    if (enviando) return agendar(800);
    if (!navigator.onLine) return status();
    enviando = true; status();
    const marca = mudancas;
    try {
      const { data, error } = await sb.from("financas_dados").update({ dados: cfg.obter() })
        .eq("user_id", usuario.id).eq("versao", versao).select("versao").maybeSingle();
      if (error) throw error;
      if (!data) { // ninguém com essa versão: outro aparelho salvou antes, ou a linha ainda não existe
        enviando = false;
        const linha = await buscar();
        if (!linha) return criar(cfg.obter());
        return conflito(linha);
      }
      versao = data.versao; tentativas = 0;
      if (mudancas === marca) sujo = false; else agendar(300);
      gravarCache(); status();
    } catch (e) {
      tentativas++;
      if (/JWT|session|401/i.test(String(e?.message || e?.code))) { const { data } = await sb.auth.getSession(); if (!data.session) return sair(true); }
      status(); agendar(Math.min(60000, 4000 * tentativas));
    } finally { enviando = false; }
  }
  function agendar(ms = 1200) { clearTimeout(timer); timer = setTimeout(enviar, ms); }

  /* chamado pelo app a cada mudança */
  function alterado() {
    if (!usuario) return;
    sujo = true; mudancas++;
    gravarCache(); status(); agendar();
  }

  /* abre a sessão; sem login, manda para a página de login */
  async function iniciar(opcoes) {
    cfg = opcoes;
    const { data } = await sb.auth.getSession();
    if (!data.session) { location.replace(BASE + "login.html"); return new Promise(() => {}); }
    usuario = data.session.user;
    chave = "financas-v1:" + usuario.id;

    const cache = lerJSON(chave);
    const legado = cache ? null : lerJSON(LEGADO);
    if (cache && cache.dados) { cfg.aplicar(cache.dados); versao = cache.versao || 0; sujo = !!cache.sujo; }
    status();

    // primeira vez nesta conta e neste aparelho: decide o que fazer com os dados de antes do login
    if (!cache) {
      let linha;
      try { linha = await buscar(); } catch (e) { linha = undefined; }
      if (linha === undefined) { // sem internet: começa com o que houver aqui
        if (legado) { cfg.aplicar(legado); localStorage.removeItem(LEGADO); }
        sujo = true; gravarCache(); status();
      } else if (!linha) {
        if (legado) { cfg.aplicar(legado); }
        await criar(cfg.obter()).catch(() => { sujo = true; gravarCache(); status(); });
        if (legado) { localStorage.setItem(LEGADO + "-importado", JSON.stringify(legado)); localStorage.removeItem(LEGADO); }
      } else {
        cfg.aplicar(linha.dados); versao = linha.versao; sujo = false; gravarCache(); status();
        if (temDados(legado)) {
          const r = await cfg.perguntar({
            titulo: "Juntar com os dados deste aparelho?",
            msg: `Este navegador tem ${legado.tx.length} lançamentos salvos antes de você entrar na conta. Quer juntar com os dados da sua conta?`,
            botoes: [{ v: "juntar", txt: "Juntar" }], cancelar: "Não juntar"
          });
          if (r) { cfg.aplicar(unir(cfg.obter(), legado)); alterado(); cfg.aviso("Dados juntados."); }
          localStorage.setItem(LEGADO + "-importado", JSON.stringify(legado)); localStorage.removeItem(LEGADO);
        }
      }
    } else {
      puxar();
    }

    window.addEventListener("online", () => { if (sujo) agendar(0); else puxar(); });
    window.addEventListener("offline", status);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (sujo) agendar(0); else puxar(); } });
    window.addEventListener("storage", e => { // outra aba com a mesma conta
      if (e.key !== chave || !e.newValue) return;
      try { const c = JSON.parse(e.newValue); if (c.versao >= versao && !sujo) { versao = c.versao; cfg.aplicar(c.dados); status(); } } catch (err) { /* ignora */ }
    });
    sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") location.replace(BASE + "login.html"); });
    return usuario;
  }

  async function sair(expirou) {
    clearTimeout(timer);
    if (!expirou) {
      try { localStorage.removeItem(chave); } catch (e) { /* ok */ }
    }
    try { await sb.auth.signOut({ scope: "local" }); } catch (e) { /* ok */ }
    location.replace(BASE + "login.html" + (expirou ? "#expirou" : ""));
  }

  return {
    sb, BASE, HASH_INICIAL, traduzir, iniciar, alterado, sair,
    get email() { return usuario?.email || ""; },
    get pendente() { return sujo; },
    sincronizar: () => (sujo ? enviar() : puxar())
  };
})();
