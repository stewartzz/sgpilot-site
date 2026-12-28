// SGPilot — landing page: conta do quiz de economia (funções puras).
// Tempos = TEMPOS_ACOES_S (SGpilotExtension/shared.js); tests/site_calculadora.test.cjs confere.
(function () {
  // `padrao` = quantas vezes por dia típico de UM atendente. `grupo` = a pergunta do quiz que puxa a ação.
  const a = (chave, grupo, padrao, manual, sgpilot) => Object.freeze({ chave, grupo, padrao, manual, sgpilot });
  const ACOES = Object.freeze([
    a("atendimentoIniciado", "clientes", 40, 20, 3),
    a("inativado", "clientes", 20, 30, 3),
    a("msgsRapidas", "clientes", 80, 15, 3),
    a("linkPix", "clientes", 10, 18, 4),
    a("calculoZenix", "clientes", 3, 180, 5),
    a("transferido", "clientes", 5, 20, 3),
    a("telefoneAtualizado", "clientes", 5, 60, 3),
    a("contratoCorrigido", "clientes", 3, 120, 5),
    a("ocorrenciaSgpilot", "ocorrencias", 15, 60, 5),
    a("ponConsultada", "ocorrencias", 3, 120, 5),
    a("osAberta", "os", 8, 30, 4),
  ]);
  // Dia típico de um atendente em cada pergunta.
  const TIPICO = Object.freeze({ clientes: 40, ocorrencias: 15, os: 8 });

  // `valor`: meio da faixa; na última, aberta, o começo dela (não infla a conta).
  // null = "Não sei": usa o dia típico vezes os atendentes.
  const o = (rotulo, valor) => Object.freeze({ rotulo, valor });
  const PERGUNTAS = Object.freeze([
    { chave: "atendentes", titulo: "Quantos atendentes a empresa tem?", ajuda: "Conte só quem atende no chat.",
      opcoes: [o("1 a 3", 2), o("4 a 8", 6), o("9 a 15", 12), o("16 ou mais", 16)] },
    { chave: "clientes", titulo: "Quantos clientes vocês atendem no chat por dia?", ajuda: "Some a equipe toda. Pode ser aproximado.",
      opcoes: [o("Até 50", 30), o("51 a 150", 100), o("151 a 300", 225), o("Mais de 300", 300), o("Não sei, use a média", null)] },
    { chave: "ocorrencias", titulo: "Quantas ocorrências a equipe abre por dia?", ajuda: "As registradas no SGP.",
      opcoes: [o("Até 20", 10), o("21 a 60", 40), o("61 a 150", 105), o("Mais de 150", 150), o("Não sei, use a média", null)] },
    { chave: "os", titulo: "E quantas ordens de serviço?", ajuda: "Visitas e instalações abertas por dia.",
      opcoes: [o("Até 10", 5), o("11 a 30", 20), o("31 a 60", 45), o("Mais de 60", 60), o("Não sei, use a média", null)] },
  ]);

  const DIAS = 22;               // dias úteis no mês
  const JORNADA_S = 8 * 3600;    // um dia de trabalho
  const TETO_S = 2 * 3600;       // no máximo 2 h por atendente por dia, mesmo com muito volume

  // Segundos economizados por cliente, por ocorrência e por OS.
  function segPorUnidade(grupo) {
    return ACOES.filter((x) => x.grupo === grupo)
      .reduce((s, x) => s + x.padrao * (x.manual - x.sgpilot), 0) / TIPICO[grupo];
  }

  // respostas: { atendentes, clientes, ocorrencias, os }. Pergunta ainda sem resposta (undefined) não soma.
  function resultado(respostas) {
    const r = respostas || {};
    const atendentes = Math.max(1, Number(r.atendentes) || 1);
    const partes = {};
    let total = 0;
    for (const g of Object.keys(TIPICO)) {
      const qtd = r[g] === undefined ? 0 : r[g] === null ? TIPICO[g] * atendentes : Math.max(0, Number(r[g]) || 0);
      partes[g] = qtd * segPorUnidade(g);
      total += partes[g];
    }
    const teto = TETO_S * atendentes;
    if (total > teto) {
      for (const g of Object.keys(partes)) partes[g] *= teto / total;
      total = teto;
    }
    return { dia: total, mes: total * DIAS, porAtendente: total / atendentes,
      diasDeTrabalho: Math.round((total * DIAS) / JORNADA_S), partes };
  }

  // Minuto mais próximo: 4938 -> "1h22"; 2700 -> "45 min"; 7200 -> "2h".
  function formatarDuracao(seg) {
    const min = Math.round((Number(seg) || 0) / 60);
    const h = Math.floor(min / 60), m = min % 60;
    return !h ? m + " min" : m ? h + "h" + String(m).padStart(2, "0") : h + "h";
  }
  // Mês em horas inteiras: 108636 -> "30 horas".
  function formatarHoras(seg) {
    const h = Math.round((Number(seg) || 0) / 3600);
    return h.toLocaleString("pt-BR") + (h === 1 ? " hora" : " horas");
  }

  const api = { ACOES, TIPICO, PERGUNTAS, TETO_S, segPorUnidade, resultado, formatarDuracao, formatarHoras };
  globalThis.SGPilotCalc = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})();
