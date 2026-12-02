// O ÚNICO arquivo que as telas usam para buscar e gravar dados.
// - Sem NEXT_PUBLIC_API_URL no .env.local: usa o banco local (localStorage).
// - Com NEXT_PUBLIC_API_URL: fala com a API (Express + MySQL).
// Os nomes das funções são os mesmos nas duas versões, então as páginas não mudam.
import { chamarApi } from "@/lib/api";
import { turmaDaApi, turmaParaApi } from "@/lib/adaptador";
import { listaDeDias } from "@/lib/dias";
import * as local from "@/lib/banco-local";

const usaApi = Boolean(process.env.NEXT_PUBLIC_API_URL);

// A API guarda UM dia por turma (diaSemana). O formulário deixa marcar vários dias,
// então cada dia marcado vira uma turma na API.
function diasDoFormulario(dados) {
  const dias = listaDeDias(dados.dias_semana);
  if (dias.length === 0) throw new Error("Escolha pelo menos um dia da semana.");
  return dias;
}

const api = {
  listarModalidades: () => chamarApi("/modalidades"),
  criarModalidade: (dados) =>
    chamarApi("/modalidades", { method: "POST", body: dados }),

  listarTurmas: async () => (await chamarApi("/turmas")).map(turmaDaApi),
  buscarTurma: async (id) => turmaDaApi(await chamarApi(`/turmas/${id}`)),

  criarTurma: async (dados) => {
    const criadas = [];
    for (const dia of diasDoFormulario(dados)) {
      criadas.push(
        await chamarApi("/turmas", { method: "POST", body: turmaParaApi(dados, dia) }),
      );
    }
    return turmaDaApi(criadas[0]);
  },

  atualizarTurma: async (id, dados) => {
    const [primeiro, ...outros] = diasDoFormulario(dados);
    // o primeiro dia atualiza a turma que já existe...
    const atualizada = await chamarApi(`/turmas/${id}`, {
      method: "PUT",
      body: turmaParaApi(dados, primeiro),
    });
    // ...e cada dia a mais vira uma turma nova
    for (const dia of outros) {
      await chamarApi("/turmas", { method: "POST", body: turmaParaApi(dados, dia) });
    }
    return turmaDaApi(atualizada);
  },

  excluirTurma: (id) => chamarApi(`/turmas/${id}`, { method: "DELETE" }),

  cadastrarUsuario: (dados) =>
    chamarApi("/auth/cadastro", { method: "POST", body: dados }),
  fazerLogin: async (dados) => {
    const { token, usuario } = await chamarApi("/auth/login", {
      method: "POST",
      body: dados,
    });
    return { token, nome: usuario.nome }; // o front guarda { token, nome }
  },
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
