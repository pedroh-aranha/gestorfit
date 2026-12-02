import { pegarToken } from "@/lib/sessao";
import { mensagemDeErro } from "@/lib/adaptador";

// O endereço da API fica no .env (ou .env.local): NEXT_PUBLIC_API_URL=https://gestorfit.onrender.com
// Todas as rotas da API começam com /api, então o prefixo é colocado aqui, uma vez só.
// (tira a "/" do final, para não virar "//api")
const BASE_API =
  (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "") + "/api";

// chamarApi("/turmas") → GET
// chamarApi("/turmas", { method: "POST", body: dados }) → POST com o token
export async function chamarApi(caminho, opcoes = {}) {
  const token = pegarToken();
  let resposta;
  try {
    resposta = await fetch(BASE_API + caminho, {
      method: opcoes.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
    });
  } catch (e) {
    // API desligada/dormindo (Render grátis), sem internet ou bloqueada pelo CORS.
    // O motivo real aparece no Console do navegador (F12).
    console.error("Falha ao chamar", BASE_API + caminho, e);
    throw new Error(
      "Não foi possível conectar ao servidor. Se ele estava parado, espere um minuto e tente de novo.",
    );
  }

  if (resposta.status === 204) return null; // excluiu: não tem corpo
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    // 400, 401, 404, 409, 500...: vira um erro com a mensagem da API ({ erro, detalhes })
    const e = new Error(mensagemDeErro(dados));
    e.status = resposta.status;
    throw e;
  }
  return dados;
}
