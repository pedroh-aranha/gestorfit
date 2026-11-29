// Dias da semana e níveis: usados no formulário, no filtro, no card e no banco local.
export const DIAS = [
  { valor: "seg", curto: "Seg", nome: "Segunda" },
  { valor: "ter", curto: "Ter", nome: "Terça" },
  { valor: "qua", curto: "Qua", nome: "Quarta" },
  { valor: "qui", curto: "Qui", nome: "Quinta" },
  { valor: "sex", curto: "Sex", nome: "Sexta" },
  { valor: "sab", curto: "Sáb", nome: "Sábado" },
  { valor: "dom", curto: "Dom", nome: "Domingo" },
];

export const NIVEIS = [
  { valor: "iniciante", nome: "Iniciante" },
  { valor: "intermediario", nome: "Intermediário" },
  { valor: "avancado", nome: "Avançado" },
];

// "seg,qua,sex" → ["seg", "qua", "sex"]
export function listaDeDias(texto) {
  return String(texto || "")
    .split(",")
    .map((d) => d.trim())
    .filter(Boolean);
}

// "seg,qua,sex" → "Seg, Qua, Sex"
export function diasPorExtenso(texto) {
  return listaDeDias(texto)
    .map((d) => DIAS.find((x) => x.valor === d)?.curto ?? d)
    .join(", ");
}

export function nomeDoNivel(valor) {
  return NIVEIS.find((n) => n.valor === valor)?.nome ?? "Não informado";
}

// RF09: "Últimas vagas" quando restarem 3 ou menos
export const LIMITE_ULTIMAS_VAGAS = 3;
