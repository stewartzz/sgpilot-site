// SGPilot — landing page: tema, links da loja/contato e a calculadora na tela.
// A conta fica em calculadora.js (globalThis.SGPilotCalc), testada à parte.
(function () {
  // Links num lugar só. O HTML já traz os mesmos endereços (funciona sem JS).
  const LINK_LOJA = "https://chromewebstore.google.com/detail/sgpilot/lldfhfpfhahhhapgghdpnkphoiaojajj?hl=pt-BR";
  // E-mail do botão "Falar sobre a equipe". Trocar também nos 2 mailto: do index.html.
  const EMAIL_CONTATO = "vitorstewartglennon12@outlook.com";
  const LINK_CONTATO = "mailto:" + EMAIL_CONTATO + "?subject=" + encodeURIComponent("SGPilot para a equipe");
  const CHAVE_TEMA = "sgpilot-site-tema";

  const $ = (s) => document.querySelector(s);

  document.querySelectorAll('[data-link="loja"]').forEach((a) => { a.href = LINK_LOJA; });
  document.querySelectorAll('[data-link="contato"]').forEach((a) => { a.href = LINK_CONTATO; });

  // ── Tema: segue o aparelho até a pessoa escolher no botão lua/sol ──
  const raiz = document.documentElement;
  const escuroAgora = () => raiz.dataset.tema
    ? raiz.dataset.tema === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  $("#btnTema").addEventListener("click", () => {
    const novo = escuroAgora() ? "light" : "dark";
    raiz.dataset.tema = novo;
    try { localStorage.setItem(CHAVE_TEMA, novo); } catch (_) {}
  });

  // ── Calculadora ──
  const C = globalThis.SGPilotCalc;
  const lista = $("#calcAcoes");
  if (!C || !lista) return;

  const qtds = {};
  const padrao = () => { for (const a of C.ACOES) qtds[a.chave] = a.padrao; };
  padrao();

  lista.textContent = "";
  for (const a of C.ACOES) {
    const id = "q-" + a.chave;
    const linha = document.createElement("div");
    linha.className = "linha-acao";
    linha.innerHTML =
      '<label></label>' +
      '<div class="contador">' +
        '<button type="button" data-passo="-1"></button>' +
        '<input type="number" min="0" inputmode="numeric">' +
        '<button type="button" data-passo="1"></button>' +
      '</div>' +
      '<span class="ganho"></span>';
    const [menos, mais] = linha.querySelectorAll("button");
    const label = linha.querySelector("label");
    const input = linha.querySelector("input");
    label.htmlFor = id;
    label.textContent = a.rotulo;
    input.id = id;
    input.max = String(C.MAX);
    input.value = String(a.padrao);
    menos.textContent = "−";
    mais.textContent = "+";
    menos.setAttribute("aria-label", "Menos " + a.rotulo.toLowerCase());
    mais.setAttribute("aria-label", "Mais " + a.rotulo.toLowerCase());
    linha.querySelector(".ganho").textContent =
      "à mão " + seg(a.manual) + " · com o SGPilot " + seg(a.sgpilot);
    input.addEventListener("input", () => { qtds[a.chave] = input.value; atualizar(); });
    input.addEventListener("change", () => { input.value = String(C.qtdValida(input.value)); });
    linha.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-passo]");
      if (!b) return;
      const n = C.qtdValida(C.qtdValida(input.value) + Number(b.dataset.passo));
      input.value = String(n);
      qtds[a.chave] = n;
      atualizar();
    });
    lista.appendChild(linha);
  }

  function seg(s) { return s >= 60 && s % 60 === 0 ? s / 60 + " min" : s + " s"; }

  const campoAt = $("#atendentes"), campoHora = $("#valorHora");
  function atendentes() { return Math.max(1, C.qtdValida(campoAt.value)); }

  function atualizar() {
    const at = atendentes();
    const dia = C.economiaDia(qtds) * at;
    const mes = C.economiaMes(C.economiaDia(qtds), 22, at);
    $("#resDia").textContent = C.formatarDuracao(dia);
    $("#resMes").textContent = C.formatarHoras(mes);
    const reais = C.economiaReais(mes, campoHora.value.trim());
    $("#linhaReais").hidden = reais == null;
    $("#resReais").textContent = reais == null ? "" : C.formatarReais(reais);
  }

  campoAt.addEventListener("input", atualizar);
  campoAt.addEventListener("change", () => { campoAt.value = String(atendentes()); });
  campoHora.addEventListener("input", atualizar);
  $("#calcPadrao").addEventListener("click", () => {
    padrao();
    lista.querySelectorAll("input").forEach((inp, i) => { inp.value = String(C.ACOES[i].padrao); });
    campoAt.value = "1";
    campoHora.value = "";
    atualizar();
  });
  atualizar();
})();
