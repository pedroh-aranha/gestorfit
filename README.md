# GestorFit

Sistema para academia ou estúdio: veja as turmas com dias, horários e vagas, filtre por modalidade e dia da semana, e, com login, cadastre, edite e exclua turmas.

Projeto final do Curso Desenvolvimento Web · SENAI.

## Acesse online

| | Endereço |
|---|---|
| **Aplicação (front-end)** | https://gestorfit-beta.vercel.app/ |
| **API (back-end)** | https://gestorfit.onrender.com |

> A API roda no plano gratuito do Render e "dorme" quando fica parada. No primeiro acesso, ela pode levar de 30 a 60 segundos para responder. Se a lista de turmas não aparecer, abra https://gestorfit.onrender.com/health, espere responder e recarregue a página.

## O que dá para fazer

- Ver a lista de turmas, com dias, horário e vagas (aviso de **Últimas vagas** quando restam 3 ou menos).
- Filtrar as turmas por modalidade e por dia da semana.
- Ver o detalhe de uma turma.
- Criar uma conta e entrar (login com token JWT).
- Logado: cadastrar, editar e excluir turmas, e cadastrar modalidades.

## Tecnologias

**Front-end:** Next.js 16 · React 19 · CSS Modules · deploy na Vercel <br>
**Back-end:** Node.js · Express 5 · PostgreSQL (Neon) · Prisma 7 · bcryptjs · JSON Web Token · deploy no Render

## Como rodar no computador

Requisitos: Node.js 20 ou mais novo e npm.

### Back-end

O código da API fica em outro repositório (`[api-projeto-final](https://github.com/pedroh-aranha/api-projeto-final)`).

## Publicação

- **Vercel (Front):** 
- **Render (Back):**
- **Neon (DATABASE):**
