# GestorFit — Turmas e Modalidades da Academia

Site para a recepção e os alunos de uma academia: qualquer pessoa vê as modalidades, os dias, os horários e as vagas de cada turma; quem está logado cadastra e mantém as turmas.

Projeto final do curso Desenvolvendo Web Frontend (SENAI Londrina) — Tema 6: Gestão de Academia.

**Autor:** _(seu nome aqui)_

## Links publicados

| O quê | Endereço |
| --- | --- |
| Front-end (Vercel) | _(colocar o link)_ |
| API (Render) | _(colocar o link)_ |
| Banco (Aiven/TiDB) | MySQL, acessado só pela API |

## Tecnologias

- **Front-end:** Next.js (App Router), React, CSS Modules (um componente por pasta)
- **Back-end:** Node.js + Express, rotas REST em JSON, JWT e bcrypt
- **Banco:** MySQL com chaves estrangeiras (`banco.sql` na pasta `backend`)

## Funcionalidades

- Cadastro, login e logout (token guardado no `localStorage`)
- Lista de turmas com filtro por **modalidade** e por **dia da semana**
- Card com dias, horário e vagas, com o selo **"Últimas vagas"** quando restam 3 ou menos
- Detalhe da turma com professor e nível
- Usuário logado: cadastrar, editar e excluir turmas (exclusão com confirmação) e cadastrar modalidades
- Formulários validados no front e na API; erros da API aparecem na tela
- Carregando, erro e lista vazia sempre com mensagem; responsivo de 360 px a 1280 px

## Como rodar o front-end

```bash
cd frontend
npm install
npm run dev
```

Abra http://localhost:3000.

O front tem **dois modos**, escolhidos pela variável `NEXT_PUBLIC_API_URL`:

| Modo | Quando | Onde ficam os dados |
| --- | --- | --- |
| Banco local | sem `.env.local` (ou variável vazia) | `localStorage` do navegador (`lib/banco-local.js`) |
| API | com `NEXT_PUBLIC_API_URL` | API Express + MySQL (`lib/api.js`) |

Para usar a API, copie `frontend/.env.example` para `frontend/.env.local`, ajuste o endereço e reinicie o `npm run dev`:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

No modo banco local já existem usuários de teste (senha `123456`): `ana.silva@example.com` e `carlos.oliveira@example.com`. Para recomeçar do zero, rode `localStorage.clear()` no Console do navegador.

Outros comandos: `npm run lint` e `npm run build`.

## Como rodar o back-end

_(preencher quando a API estiver pronta: instalar com `npm install`, rodar o `banco.sql` no MySQL, criar o `.env` e iniciar com `npm start`)_

Variáveis de ambiente da API (sem os valores secretos): `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `PORT`.

## Estrutura do front-end

```
frontend/
  app/            só páginas (cada pasta é uma rota)
    page.js                  /  lista com filtros
    turmas/[id]/page.js      detalhe
    turmas/novo/page.js      cadastro
    turmas/[id]/editar/      edição
    modalidades/page.js      lista e cadastro de modalidades
    login/  cadastro/
  components/     um componente por pasta, com o seu .module.css
  dados/exemplo.js   dados da primeira carga do banco local
  lib/
    sessao.js        login guardado no navegador (useSessao)
    banco.js         escolhe entre banco local e API
    banco-local.js   "back-end de mentira" no localStorage
    api.js           chamadas à API (fetch + token)
    dias.js          dias da semana, níveis e regras de exibição
```

## Rotas da API

As rotas marcadas com "sim" exigem o cabeçalho `Authorization: Bearer <token>`; sem ele a resposta é 401.

| Método | Rota | Login? | Sucesso | Erros |
| --- | --- | --- | --- | --- |
| POST | `/usuarios` | não | 201 | 400, 409 |
| POST | `/login` | não | 200 | 400, 401 |
| GET | `/modalidades` | não | 200 | |
| POST | `/modalidades` | sim | 201 | 400, 401 |
| GET | `/turmas?modalidade=ID` | não | 200 | |
| GET | `/turmas/:id` | não | 200 | 404 |
| POST | `/turmas` | sim | 201 | 400, 401 |
| PUT | `/turmas/:id` | sim | 200 | 400, 401, 404 |
| DELETE | `/turmas/:id` | sim | 204 | 401, 404 |

Formato de erro: `{ "mensagem": "O campo nome é obrigatório." }`

Exemplo de turma (JSON):

```json
{
  "id": 2,
  "nome": "Pilates manhã",
  "professor": "Carla Mendes",
  "dias_semana": "seg,qua,sex",
  "horario": "08:30",
  "vagas": 3,
  "nivel": "iniciante",
  "modalidade_id": 2,
  "modalidade": "Pilates"
}
```

Validações da turma (400 se falhar): nome, professor, dias, horário e vagas obrigatórios; horário no formato `HH:MM`; pelo menos um dia da semana; vagas entre 1 e 50.
