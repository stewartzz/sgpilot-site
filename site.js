// SGPilot — landing page: tema, links da loja/contato e o quiz de economia na tela.
// A conta fica em calculadora.js (globalThis.SGPilotCalc), testada à parte.
(function () {
  // Links num lugar só. O HTML já traz os mesmos endereços (funciona sem JS).
  const LINK_LOJA = "https://chromewebstore.google.com/detail/sgpilot/lldfhfpfhahhhapgghdpnkphoiaojajj?hl=pt-BR";
  // WhatsApp dos botões de contato (55 + DDD + número). Trocar também nos 3 links do index.html.
  const WHATSAPP = "5511982363966";
  const linkWhats = (texto) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto);
  const LINK_CONTATO = linkWhats("Olá! Quero saber mais sobre o SGPilot para a minha empresa.");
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

  // ── Quiz de economia: uma pergunta por vez, avança ao tocar na resposta ──
  const C = globalThis.SGPilotCalc;
  const quiz = $("#quiz");
  if (!C || !quiz) return;

  const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const ICONES = {
    atendentes: svg('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4.5" height="7" rx="2"/><rect x="17" y="13" width="4.5" height="7" rx="2"/>'),
    clientes: svg('<path d="M21 12a8 8 0 0 1-8 8H4l2.2-2.9A8 8 0 1 1 21 12z"/>'),
    ocorrencias: svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M9 11h6M9 15h4"/>'),
    os: svg('<path d="M14.5 6.5a4 4 0 0 0-5.3 5L3.5 17.2a2 2 0 0 0 2.9 2.9l5.7-5.7a4 4 0 0 0 5-5.3l-2.5 2.4-2.3-.5-.5-2.3z"/>'),
  };
  const NOMES = { clientes: "Conversas", ocorrencias: "Ocorrências", os: "Ordens de serviço" };
  const total = C.PERGUNTAS.length;
  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  let passo = 0;
  let escolhas = []; // índice da opção escolhida em cada pergunta

  function respostas() {
    const r = {};
    C.PERGUNTAS.forEach((p, i) => { if (escolhas[i] !== undefined) r[p.chave] = p.opcoes[escolhas[i]].valor; });
    return r;
  }

  // Textos fixos do calculadora.js; nada digitado pela pessoa entra no HTML.
  function desenhar(focar) {
    const fim = passo >= total;
    quiz.innerHTML =
      '<div class="quiz-topo"><p class="quiz-passo">' + (fim ? "Resultado" : "Pergunta " + (passo + 1) + " de " + total) + "</p>" +
      '<div class="quiz-pontos" aria-hidden="true">' +
        C.PERGUNTAS.map((_, i) => '<i class="' + (i < passo ? "feito" : i === passo ? "atual" : "") + '"></i>').join("") +
      "</div></div>" + (fim ? htmlFim() : htmlPergunta());
    if (fim) contar(quiz.querySelector(".quiz-total b"), C.resultado(respostas()).dia);
    if (focar) quiz.querySelector("h3").focus({ preventScroll: true });
  }

  function htmlPergunta() {
    const p = C.PERGUNTAS[passo];
    const parcial = C.resultado(respostas()).dia;
    return '<div class="quiz-cartao"><div class="quiz-entra">' +
      '<h3 tabindex="-1">' + ICONES[p.chave] + "<span>" + p.titulo + "</span></h3>" +
      '<p class="quiz-ajuda">' + p.ajuda + "</p>" +
      '<div class="quiz-opcoes" role="group" aria-label="' + p.titulo + '">' +
      p.opcoes.map((x, i) => '<button type="button" class="quiz-op' + (x.valor === null ? " nao-sei" : "") + '" data-op="' + i +
        '" aria-pressed="' + (escolhas[passo] === i) + '">' + x.rotulo + "</button>").join("") +
      "</div></div>" +
      '<div class="quiz-pe">' + (passo ? '<button type="button" class="quiz-voltar" data-voltar>← Voltar</button>' : "") +
      (parcial ? '<p class="quiz-parcial">Até aqui: <strong>' + C.formatarDuracao(parcial) + "</strong> por dia</p>" : "") +
      "</div></div>";
  }

  function htmlFim() {
    const r = C.resultado(respostas());
    const maior = Math.max(...Object.values(r.partes));
    const fato = (n, t) => "<li><strong>" + n + "</strong> " + t + "</li>";
    const texto = "Olá! Fiz a conta no site do SGPilot e quero saber mais.\n" +
      C.PERGUNTAS.map((p, i) => ({ atendentes: "Atendentes", clientes: "Clientes por dia", ocorrencias: "Ocorrências por dia", os: "OS por dia" })[p.chave] +
        ": " + (p.opcoes[escolhas[i]].valor === null ? "não sei" : p.opcoes[escolhas[i]].rotulo.toLowerCase())).join("\n") +
      "\nEconomia estimada: " + C.formatarDuracao(r.dia) + " por dia";
    return '<div class="quiz-cartao quiz-fim"><h3 tabindex="-1">Sua equipe economiza em média</h3>' +
      '<p class="quiz-total"><b aria-hidden="true"></b><span aria-hidden="true">por dia</span>' +
      '<span class="so-leitor">' + C.formatarDuracao(r.dia) + " por dia</span></p>" +
      '<ul class="quiz-fatos">' +
        fato(C.formatarHoras(r.mes), "por mês") +
        fato(r.diasDeTrabalho + (r.diasDeTrabalho === 1 ? " dia" : " dias"), "de trabalho de 8 h por mês") +
        fato(C.formatarDuracao(r.porAtendente), "por atendente, por dia") +
      "</ul>" +
      '<dl class="quiz-barras">' + Object.keys(NOMES).map((g) => "<div><dt>" + NOMES[g] + "</dt>" +
        '<dd class="trilho" aria-hidden="true"><i style="width:' + Math.max(3, Math.round(r.partes[g] / maior * 100)) + '%"></i></dd>' +
        '<dd class="tempo">' + C.formatarDuracao(r.partes[g]) + "</dd></div>").join("") + "</dl>" +
      '<div class="quiz-acoes"><a class="btn btn-azul" target="_blank" rel="noopener" href="' + linkWhats(texto) + '">Enviar no WhatsApp</a>' +
      '<button type="button" class="btn btn-sec" data-refazer>Refazer</button></div>' +
      "<details><summary>Como calculamos</summary><p>Estimativa com os tempos do placar do SGPilot: quanto cada tarefa leva à mão e com a extensão. " +
      "Usamos o meio de cada faixa, 22 dias por mês e no máximo 2 horas por atendente ao dia. " +
      "O número real da equipe aparece no painel da gestão com o uso.</p></details></div>";
  }

  // Número do resultado subindo até o valor (direto, para quem pediu menos movimento).
  function contar(el, fim) {
    el.textContent = C.formatarDuracao(fim);
    if (semMovimento.matches || document.hidden) return;
    const t0 = performance.now();
    (function passoAnim(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 800));
      el.textContent = C.formatarDuracao(fim * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && el.isConnected) requestAnimationFrame(passoAnim);
    })(t0);
  }

  quiz.addEventListener("click", (e) => {
    const op = e.target.closest("[data-op]");
    if (op) { escolhas[passo] = Number(op.dataset.op); passo++; }
    else if (e.target.closest("[data-voltar]")) passo--;
    else if (e.target.closest("[data-refazer]")) { passo = 0; escolhas = []; }
    else return;
    desenhar(true);
  });
  desenhar(false);
})();
