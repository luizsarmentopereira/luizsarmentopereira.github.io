/* Finanças · página de login: entrar, criar conta, esqueci a senha e senha nova pelo link do e-mail. */
"use strict";
(() => {
  const { sb, BASE, traduzir, HASH_INICIAL } = window.Nuvem;
  const $ = id => document.getElementById(id);
  const telas = ["entrar", "criar", "esqueci", "nova"];
  const msg = $("msg");
  let recuperando = false;

  function ir(t, manterMsg) {
    for (const x of telas) $("v-" + x).hidden = x !== t;
    if (!manterMsg) aviso("");
    const primeiro = $("v-" + t).querySelector("input");
    if (primeiro) setTimeout(() => primeiro.focus(), 30);
  }
  function aviso(texto, tipo = "erro") {
    msg.hidden = !texto; msg.textContent = texto; msg.className = "msg " + tipo;
  }
  function ocupado(form, sim) {
    const b = form.querySelector("[type=submit]");
    b.disabled = sim;
    if (sim) { b.dataset.txt = b.textContent; b.textContent = "Aguarde…"; } else if (b.dataset.txt) b.textContent = b.dataset.txt;
  }
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const irParaApp = () => location.replace(BASE);

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ir]");
    if (b) {
      const de = document.querySelector("form:not([hidden]) input[type=email]");
      ir(b.dataset.ir);
      const para = $("v-" + b.dataset.ir).querySelector("input[type=email]");
      if (de && para && !para.value) para.value = de.value;
      return;
    }
    const v = e.target.closest("[data-ver]");
    if (v) { const i = $(v.dataset.ver); const mostrar = i.type === "password"; i.type = mostrar ? "text" : "password"; v.textContent = mostrar ? "Ocultar" : "Mostrar"; }
  });

  $("v-entrar").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("e-email").value.trim(), senha = $("e-senha").value;
    if (!emailOk(email)) return aviso("Digite um e-mail válido.");
    if (!senha) return aviso("Digite a sua senha.");
    ocupado(e.target, true);
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    ocupado(e.target, false);
    if (error) return aviso(traduzir(error));
    irParaApp();
  });

  $("v-criar").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("c-email").value.trim(), senha = $("c-senha").value;
    if (!emailOk(email)) return aviso("Digite um e-mail válido.");
    if (senha.length < 8) return aviso("A senha precisa ter pelo menos 8 caracteres.");
    if (senha !== $("c-senha2").value) return aviso("As duas senhas não são iguais.");
    ocupado(e.target, true);
    const { data, error } = await sb.auth.signUp({ email, password: senha, options: { emailRedirectTo: BASE + "login.html" } });
    ocupado(e.target, false);
    if (error) return aviso(traduzir(error));
    if (data.session) return irParaApp(); // confirmação de e-mail desligada
    // o Supabase não diz se o e-mail já existia (para não revelar contas); a mensagem serve para os dois casos
    $("e-email").value = email; e.target.reset();
    ir("entrar", true);
    aviso(`Enviamos um link de confirmação para ${email}. Abra o e-mail (veja também o spam), toque no link e depois entre aqui.`, "ok");
  });

  $("v-esqueci").addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("r-email").value.trim();
    if (!emailOk(email)) return aviso("Digite um e-mail válido.");
    ocupado(e.target, true);
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: BASE + "login.html" });
    ocupado(e.target, false);
    if (error) return aviso(traduzir(error));
    aviso("Se existir uma conta com este e-mail, enviamos um link para criar uma senha nova. Confira a caixa de entrada e o spam. O link vale por 1 hora.", "ok");
  });

  $("v-nova").addEventListener("submit", async e => {
    e.preventDefault();
    const senha = $("n-senha").value;
    if (senha.length < 8) return aviso("A senha precisa ter pelo menos 8 caracteres.");
    if (senha !== $("n-senha2").value) return aviso("As duas senhas não são iguais.");
    ocupado(e.target, true);
    const { error } = await sb.auth.updateUser({ password: senha });
    ocupado(e.target, false);
    if (error) return aviso(traduzir(error));
    recuperando = false;
    aviso("Senha alterada. Abrindo o app…", "ok");
    setTimeout(irParaApp, 700);
  });

  /* o que veio na URL: link de recuperação, confirmação de conta, link vencido ou sessão expirada */
  const hash = new URLSearchParams(HASH_INICIAL.slice(1));
  const erroLink = hash.get("error_description") || hash.get("error");
  if (hash.get("type") === "recovery") { recuperando = true; ir("nova"); }
  if (HASH_INICIAL === "#expirou") { history.replaceState(null, "", location.pathname); aviso("Sua sessão expirou. Entre de novo.", "erro"); }
  if (erroLink) {
    history.replaceState(null, "", location.pathname);
    const vencido = hash.get("error_code") === "otp_expired" || /expired|invalid/i.test(erroLink);
    ir("entrar", true);
    aviso(vencido ? "Este link expirou ou já foi usado. Para senha, use “Esqueci minha senha”. Para confirmar a conta, crie a conta de novo com o mesmo e-mail e um link novo será enviado." : traduzir(erroLink));
  }

  sb.auth.onAuthStateChange((evento, sessao) => {
    if (evento === "PASSWORD_RECOVERY") { recuperando = true; ir("nova"); return; }
    if (evento === "SIGNED_IN" && sessao && !recuperando && $("v-nova").hidden) {
      if (hash.get("type") === "signup" || hash.get("type") === "email") { aviso("E-mail confirmado! Abrindo o app…", "ok"); setTimeout(irParaApp, 700); }
    }
  });

  // link do e-mail aberto com esta página já aberta na mesma aba: recarrega para o Supabase ler o link
  window.addEventListener("hashchange", () => { if (/access_token=|error=/.test(location.hash)) location.reload(); });

  // já está logado? vai direto para o app
  sb.auth.getSession().then(({ data }) => {
    if (data.session && !recuperando && hash.get("type") !== "recovery") {
      if (hash.get("type") === "signup" || hash.get("type") === "email") { history.replaceState(null, "", location.pathname); aviso("E-mail confirmado! Abrindo o app…", "ok"); setTimeout(irParaApp, 700); }
      else irParaApp();
    }
  });
})();
