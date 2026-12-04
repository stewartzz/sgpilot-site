// SGPilot — landing page: conta da calculadora de economia (funções puras).
// Tempos = TEMPOS_ACOES_S (SGpilotExtension/shared.js); tests/site_calculadora.test.cjs confere.
(function () {
  const a = (chave, rotulo, padrao, manual, sgpilot) => Object.freeze({ chave, rotulo, padrao, manual, sgpilot });
  const ACOES = Object.freeze([
    a("atendimentoIniciado", "Saudações do ▶ Puxar", 40, 20, 3),
    a("inativado", "Inativações", 20, 30, 3),
    a("ocorrenciaSgpilot", "Ocorrências preenchidas", 15, 60, 5),
    a("osAberta", "OS abertas", 8, 30, 4),
    a("calculoZenix", "Cálculos de plano e vencimento", 3, 180, 5),
    a("ponConsultada", "PONs consultadas", 3, 120, 5),
    a("msgsRapidas", "Mensagens rápidas", 80, 15, 3),
    a("linkPix", "Links Pix para o chat", 10, 18, 4),
    a("audioTranscrito", "Áudios transcritos", 10, 45, 5),
    a("transferido", "Transferências", 5, 20, 3),
    a("telefoneAtualizado", "Telefones cadastrados no SGP", 5, 60, 3),
    a("contratoCorrigido", "Contratos achados e corrigidos", 3, 120, 5),
  ]);
  const MAX = 500;

  // Campo vazio, negativo ou texto = 0; fração arredonda para baixo; teto de 500.
  function qtdValida(v) {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? Math.min(n, MAX) : 0;
  }
  function economiaDia(qtds, acoes = ACOES) {
    return acoes.reduce((s, x) => s + qtdValida(qtds && qtds[x.chave]) * (x.manual - x.sgpilot), 0);
  }
  // Minuto mais próximo: 5338 -> "1h29"; 2700 -> "45 min".
  function formatarDuracao(seg) {
    const min = Math.round((Number(seg) || 0) / 60);
    const h = Math.floor(min / 60), m = min % 60;
    return h ? h + "h" + String(m).padStart(2, "0") : m + " min";
  }
  const economiaMes = (segDia, dias = 22, atendentes = 1) => segDia * dias * atendentes;
  // 117436 -> "32,6 h".
  const formatarHoras = (seg) => (Math.round(seg / 360) / 10).toFixed(1).replace(".", ",") + " h";
  // Economia em R$ no período; null quando o valor da hora não foi informado.
  function economiaReais(segPeriodo, valorHora) {
    const v = Number(valorHora);
    return valorHora !== "" && valorHora != null && Number.isFinite(v) && v > 0
      ? Math.round((segPeriodo / 3600) * v * 100) / 100 : null;
  }
  const formatarReais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const api = { ACOES, MAX, qtdValida, economiaDia, formatarDuracao, economiaMes, formatarHoras, economiaReais, formatarReais };
  globalThis.SGPilotCalc = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})();
