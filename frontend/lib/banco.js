// O ÚNICO arquivo que as telas usam para buscar e gravar dados.
// - Sem NEXT_PUBLIC_API_URL no .env.local: usa o banco local (localStorage).
// - Com NEXT_PUBLIC_API_URL: fala com a API (Express + MySQL).
// Os nomes das funções são os mesmos nas duas versões, então as páginas não mudam.
import { chamarApi } from "@/lib/api";
import * as local from "@/lib/banco-local";

const usaApi = Boolean(process.env.NEXT_PUBLIC_API_URL);

const api = {
  listarModalidades: () => chamarApi("/modalidades"),
  criarModalidade: (dados) =>
    chamarApi("/modalidades", { method: "POST", body: dados }),

  listarTurmas: () => chamarApi("/turmas"),
  buscarTurma: (id) => chamarApi(`/turmas/${id}`),
  criarTurma: (dados) => chamarApi("/turmas", { method: "POST", body: dados }),
  atualizarTurma: (id, dados) =>
    chamarApi(`/turmas/${id}`, { method: "PUT", body: dados }),
  excluirTurma: (id) => chamarApi(`/turmas/${id}`, { method: "DELETE" }),

  cadastrarUsuario: (dados) =>
    chamarApi("/usuarios", { method: "POST", body: dados }),
  fazerLogin: (dados) => chamarApi("/login", { method: "POST", body: dados }),
};

const banco = usaApi ? api : local;

export const listarModalidades = banco.listarModalidades;
export const criarModalidade = banco.criarModalidade;
export const listarTurmas = banco.listarTurmas;
export const buscarTurma = banco.buscarTurma;
export const criarTurma = banco.criarTurma;
export const atualizarTurma = banco.atualizarTurma;
export const excluirTurma = banco.excluirTurma;
export const cadastrarUsuario = banco.cadastrarUsuario;
export const fazerLogin = banco.fazerLogin;
