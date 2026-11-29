// "Back-end de mentira": guarda os dados no localStorage do navegador.
// As funções têm os mesmos nomes das rotas da API e devolvem Promises,
// para a troca pela API de verdade mudar só o lib/banco.js.
// Mantenha este arquivo: se a API cair no dia da apresentação, é o plano B.
import {
  modalidades as modalidadesIniciais,
  turmas as turmasIniciais,
  usuarios as usuariosIniciais,
} from "@/dados/exemplo";
import { DIAS, NIVEIS, listaDeDias } from "@/lib/dias";
import { pegarToken } from "@/lib/sessao";

// cada "tabela" vira uma chave do localStorage
const CHAVES = {
  modalidades: "banco-modalidades",
  turmas: "banco-turmas",
  usuarios: "banco-usuarios",
};

function ler(chave, inicial) {
  try {
    const texto = localStorage.getItem(chave);
    return texto ? JSON.parse(texto) : inicial;
  } catch {
    return inicial; // JSON estragado: começa de novo
  }
}

function gravar(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}

// erros com status e mensagem, como a resposta da API
function erro(status, mensagem) {
  const e = new Error(mensagem);
  e.status = status;
  return e;
}

// espera um pouco, como se fosse a rede (assim o "Carregando" aparece)
const esperar = (ms = 300) => new Promise((resolver) => setTimeout(resolver, ms));

// quem é o dono do token da sessão? (a API faz isso com o JWT)
function usuarioLogado() {
  const token = pegarToken();
  const usuario = ler(CHAVES.usuarios, usuariosIniciais).find(
    (u) => u.token && u.token === token,
  );
  if (!usuario) throw erro(401, "Faça login para continuar.");
  return usuario;
}

// ---------- modalidades
export async function listarModalidades() {
  await esperar();
  return ler(CHAVES.modalidades, modalidadesIniciais);
}

export async function criarModalidade({ nome }) {
  await esperar();
  usuarioLogado();
  if (!nome || nome.trim() === "")
    throw erro(400, "O nome da modalidade é obrigatório.");
  const modalidades = ler(CHAVES.modalidades, modalidadesIniciais);
  const nomeLimpo = nome.trim();
  if (modalidades.some((m) => m.nome.toLowerCase() === nomeLimpo.toLowerCase()))
    throw erro(409, "Esta modalidade já existe.");
  const nova = { id: Date.now(), nome: nomeLimpo };
  gravar(CHAVES.modalidades, [...modalidades, nova]);
  return nova;
}

// ---------- turmas
// modalidade (id) e dia ("seg"...) são filtros opcionais, como o ?modalidade=ID da API
export async function listarTurmas({ modalidade } = {}) {
  await esperar();
  const turmas = ler(CHAVES.turmas, turmasIniciais);
  return modalidade
    ? turmas.filter((t) => t.modalidade_id === Number(modalidade))
    : turmas;
}

export async function buscarTurma(id) {
  await esperar();
  const turma = ler(CHAVES.turmas, turmasIniciais).find(
    (t) => t.id === Number(id),
  );
  if (!turma) throw erro(404, "Turma não encontrada.");
  return turma;
}

// valida e monta a turma do jeito que o banco guarda (números como número).
// São as validações da ficha do tema: se algo falha, 400.
function montarTurma(dados) {
  if (!dados.nome || dados.nome.trim() === "")
    throw erro(400, "O nome da turma é obrigatório.");
  if (!dados.professor || dados.professor.trim() === "")
    throw erro(400, "O professor é obrigatório.");

  if (!dados.modalidade_id) throw erro(400, "A modalidade é obrigatória.");
  const modalidade = ler(CHAVES.modalidades, modalidadesIniciais).find(
    (m) => m.id === Number(dados.modalidade_id),
  );
  if (!modalidade) throw erro(400, "Modalidade inválida.");

  // dias_semana chega como texto ("seg,qua") ou como lista
  const dias = Array.isArray(dados.dias_semana)
    ? dados.dias_semana
    : listaDeDias(dados.dias_semana);
  if (dias.length === 0)
    throw erro(400, "Escolha pelo menos um dia da semana.");
  if (dias.some((d) => !DIAS.some((x) => x.valor === d)))
    throw erro(400, "Dia da semana inválido.");

  if (!dados.horario || !/^([01]\d|2[0-3]):[0-5]\d$/.test(dados.horario.trim()))
    throw erro(400, "O horário deve estar no formato HH:MM.");

  const vagas = Number(dados.vagas);
  if (!Number.isInteger(vagas) || vagas < 1 || vagas > 50)
    throw erro(400, "As vagas devem ser um número entre 1 e 50.");

  if (dados.nivel && !NIVEIS.some((n) => n.valor === dados.nivel))
    throw erro(400, "Nível inválido.");

  return {
    nome: dados.nome.trim(),
    professor: dados.professor.trim(),
    // guarda sempre na ordem da semana: "seg,qua,sex"
    dias_semana: DIAS.filter((d) => dias.includes(d.valor))
      .map((d) => d.valor)
      .join(","),
    horario: dados.horario.trim(),
    vagas,
    nivel: dados.nivel || "iniciante",
    modalidade_id: modalidade.id,
    modalidade: modalidade.nome,
  };
}

export async function criarTurma(dados) {
  await esperar();
  const usuario = usuarioLogado(); // sem login: 401
  const nova = { id: Date.now(), ...montarTurma(dados), usuario_id: usuario.id };
  const turmas = ler(CHAVES.turmas, turmasIniciais);
  gravar(CHAVES.turmas, [...turmas, nova]);
  return nova;
}

export async function atualizarTurma(id, dados) {
  await esperar();
  usuarioLogado();
  const turmas = ler(CHAVES.turmas, turmasIniciais);
  const posicao = turmas.findIndex((t) => t.id === Number(id));
  if (posicao === -1) throw erro(404, "Turma não encontrada.");
  const atualizada = { ...turmas[posicao], ...montarTurma(dados) };
  // não muda o array antigo: cria um novo trocando só a turma da posição
  gravar(
    CHAVES.turmas,
    turmas.map((t, i) => (i === posicao ? atualizada : t)),
  );
  return atualizada;
}

export async function excluirTurma(id) {
  await esperar();
  usuarioLogado();
  const turmas = ler(CHAVES.turmas, turmasIniciais);
  if (!turmas.some((t) => t.id === Number(id)))
    throw erro(404, "Turma não encontrada.");
  gravar(
    CHAVES.turmas,
    turmas.filter((t) => t.id !== Number(id)),
  );
}

// ---------- usuários: cadastro e login
export async function cadastrarUsuario({ nome, email, senha }) {
  await esperar();
  if (!nome || !nome.trim() || !email || !email.trim() || !senha)
    throw erro(400, "Preencha nome, e-mail e senha.");
  const emailLimpo = email.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(emailLimpo))
    throw erro(400, "Informe um e-mail válido.");
  if (senha.length < 6)
    throw erro(400, "A senha precisa ter pelo menos 6 caracteres.");
  const usuarios = ler(CHAVES.usuarios, usuariosIniciais);
  if (usuarios.some((u) => u.email.toLowerCase() === emailLimpo))
    throw erro(409, "Este e-mail já está cadastrado.");

  // ATENÇÃO: senha em texto puro só porque é uma simulação no navegador.
  // Na API de verdade, a senha vira hash com bcrypt (RNF04).
  const novo = {
    id: Date.now(),
    nome: nome.trim(),
    email: emailLimpo,
    senha,
    token: null,
  };
  gravar(CHAVES.usuarios, [...usuarios, novo]);
  return { id: novo.id, nome: novo.nome, email: novo.email }; // nunca devolve a senha
}

export async function fazerLogin({ email, senha }) {
  await esperar();
  if (!email || !senha) throw erro(400, "Preencha e-mail e senha.");
  const usuarios = ler(CHAVES.usuarios, usuariosIniciais);
  const emailLimpo = email.trim().toLowerCase();
  const usuario = usuarios.find((u) => u.email.toLowerCase() === emailLimpo);
  // mesma mensagem para e-mail errado e senha errada: não ajuda quem tenta invadir
  if (!usuario || usuario.senha !== senha)
    throw erro(401, "E-mail ou senha incorretos.");

  const token = `token-${usuario.id}-${Date.now()}`; // o "JWT" de mentira
  gravar(
    CHAVES.usuarios,
    usuarios.map((u) => (u.id === usuario.id ? { ...u, token } : u)),
  );
  return { token, nome: usuario.nome };
}
