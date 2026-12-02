// Tradução entre o formato do FRONT e o formato da API (Express + Prisma).
// Funções puras (sem fetch, sem React): fáceis de testar.
//
// FRONT                         API
// professor                  ↔  instrutor
// modalidade_id              ↔  modalidadeId
// modalidade ("Pilates")     ←  modalidade { id, nome }
// dias_semana ("seg,qua")    ↔  diaSemana ("segunda")  ← a API guarda UM dia por turma
// nome, nivel                    (a API não tem esses campos)

const CURTO_PARA_API = {
  seg: "segunda",
  ter: "terca",
  qua: "quarta",
  qui: "quinta",
  sex: "sexta",
  sab: "sabado",
  dom: "domingo",
};

const API_PARA_CURTO = Object.fromEntries(
  Object.entries(CURTO_PARA_API).map(([curto, api]) => [api, curto]),
);

const NOME_DO_DIA = {
  segunda: "Segunda",
  terca: "Terça",
  quarta: "Quarta",
  quinta: "Quinta",
  sexta: "Sexta",
  sabado: "Sábado",
  domingo: "Domingo",
};

// turma que veio da API → turma no formato que as telas usam
export function turmaDaApi(t) {
  const modalidade = t.modalidade?.nome ?? "";
  return {
    id: t.id,
    // a API não tem "nome" da turma: monta um, ex.: "Pilates · Quinta"
    nome: [modalidade, NOME_DO_DIA[t.diaSemana] ?? t.diaSemana]
      .filter(Boolean)
      .join(" · "),
    professor: t.instrutor ?? "",
    dias_semana: API_PARA_CURTO[t.diaSemana] ?? t.diaSemana,
    horario: t.horario,
    vagas: t.vagas,
    nivel: "", // a API não tem nível: a tela de detalhe mostra "Não informado"
    status: t.status,
    modalidade_id: t.modalidadeId,
    modalidade,
  };
}

// dados do formulário → corpo que a API aceita, para UM dia ("seg" → "segunda")
export function turmaParaApi(dados, diaCurto) {
  return {
    diaSemana: CURTO_PARA_API[diaCurto],
    horario: String(dados.horario).trim(),
    instrutor: String(dados.professor ?? "").trim() || undefined,
    vagas: Number(dados.vagas),
    modalidadeId: Number(dados.modalidade_id),
  };
}

// mensagem de erro de uma resposta da API: { erro, detalhes: [...] }
export function mensagemDeErro(corpo) {
  if (Array.isArray(corpo?.detalhes) && corpo.detalhes.length > 0) {
    return corpo.detalhes.join(" ");
  }
  return corpo?.erro || corpo?.mensagem || "Algo deu errado. Tente de novo.";
}
