"use client";

import { useState } from "react";
import Botao from "@/components/Botao/Botao";
import Campo from "@/components/Campo/Campo";
import Mensagem from "@/components/Mensagem/Mensagem";
import { DIAS, NIVEIS, listaDeDias } from "@/lib/dias";
import styles from "./FormTurma.module.css";

const VAZIO = {
  nome: "",
  professor: "",
  modalidade_id: "",
  dias: [], // no formulário os dias são uma lista; para a API vira "seg,qua,sex"
  horario: "",
  vagas: "",
  nivel: "iniciante",
};

// transforma a turma que veio do banco no formato do formulário
function doBanco(turma) {
  return {
    nome: turma.nome,
    professor: turma.professor,
    modalidade_id: String(turma.modalidade_id),
    dias: listaDeDias(turma.dias_semana),
    horario: turma.horario,
    vagas: String(turma.vagas),
    nivel: turma.nivel || "iniciante",
  };
}

// Um formulário só para CADASTRAR e EDITAR:
// - cadastrar: não recebe turmaInicial e começa vazio;
// - editar: recebe a turma e começa preenchido (por isso a página só o desenha
//   depois que a turma chegou).
// aoSalvar é da página: é ela que sabe para onde ir depois.
export default function FormTurma({ modalidades, turmaInicial, aoSalvar }) {
  const [dados, setDados] = useState(turmaInicial ? doBanco(turmaInicial) : VAZIO);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);

  // um onChange para todos os campos: o name do campo diz qual chave mudar
  const mudar = (event) => {
    const { name, value } = event.target;
    setDados({ ...dados, [name]: value });
  };

  // marca ou desmarca um dia (sem mudar o array antigo)
  const alternarDia = (dia) => {
    const dias = dados.dias.includes(dia)
      ? dados.dias.filter((d) => d !== dia)
      : [...dados.dias, dia];
    setDados({ ...dados, dias });
  };

  // as mesmas regras da API: o front avisa rápido, a API garante
  const validar = () => {
    const novos = {};
    if (dados.nome.trim() === "") novos.nome = "Informe o nome da turma.";
    if (dados.professor.trim() === "") novos.professor = "Informe o professor.";
    if (dados.modalidade_id === "") novos.modalidade_id = "Escolha uma modalidade.";
    if (dados.dias.length === 0) novos.dias = "Escolha pelo menos um dia da semana.";
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(dados.horario))
      novos.horario = "Informe o horário no formato HH:MM.";
    const vagas = Number(dados.vagas);
    if (dados.vagas === "" || !Number.isInteger(vagas) || vagas < 1 || vagas > 50)
      novos.vagas = "As vagas devem ser um número entre 1 e 50.";
    return novos;
  };

  const enviar = async (event) => {
    event.preventDefault();
    const novos = validar();
    setErros(novos);
    if (Object.keys(novos).length > 0) return; // tem erro: para aqui

    setSalvando(true);
    setMensagem("");
    try {
      const { dias, ...resto } = dados;
      await aoSalvar({ ...resto, dias_semana: dias.join(",") });
    } catch (erro) {
      setMensagem(erro.message); // ex.: a mensagem do 400 ou do 401
      setSalvando(false);
    }
  };

  return (
    <form className={styles.formulario} onSubmit={enviar} noValidate>
      <Mensagem tipo="erro">{mensagem}</Mensagem>

      <Campo
        rotulo="Nome da turma"
        id="nome"
        name="nome"
        placeholder="Ex.: Pilates manhã"
        value={dados.nome}
        onChange={mudar}
        erro={erros.nome}
      />

      <div className={styles.linha}>
        <Campo
          rotulo="Professor"
          id="professor"
          name="professor"
          value={dados.professor}
          onChange={mudar}
          erro={erros.professor}
        />
        <Campo
          rotulo="Modalidade"
          id="modalidade_id"
          name="modalidade_id"
          value={dados.modalidade_id}
          onChange={mudar}
          erro={erros.modalidade_id}
        >
          <option value="">Escolha...</option>
          {modalidades.map((modalidade) => (
            <option key={modalidade.id} value={modalidade.id}>
              {modalidade.nome}
            </option>
          ))}
        </Campo>
      </div>

      <fieldset className={styles.dias}>
        <legend>Dias da semana</legend>
        <div className={styles.opcoesDias}>
          {DIAS.map((dia) => (
            <label
              key={dia.valor}
              className={dados.dias.includes(dia.valor) ? styles.diaMarcado : styles.dia}
            >
              <input
                type="checkbox"
                checked={dados.dias.includes(dia.valor)}
                onChange={() => alternarDia(dia.valor)}
              />
              {dia.curto}
            </label>
          ))}
        </div>
        {erros.dias && <span className={styles.erro}>{erros.dias}</span>}
      </fieldset>

      <div className={styles.linha}>
        <Campo
          rotulo="Horário de início"
          id="horario"
          name="horario"
          type="time"
          value={dados.horario}
          onChange={mudar}
          erro={erros.horario}
        />
        <Campo
          rotulo="Vagas (1 a 50)"
          id="vagas"
          name="vagas"
          type="number"
          min="1"
          max="50"
          value={dados.vagas}
          onChange={mudar}
          erro={erros.vagas}
        />
        <Campo
          rotulo="Nível"
          id="nivel"
          name="nivel"
          value={dados.nivel}
          onChange={mudar}
        >
          {NIVEIS.map((nivel) => (
            <option key={nivel.valor} value={nivel.valor}>
              {nivel.nome}
            </option>
          ))}
        </Campo>
      </div>

      <Botao type="submit" disabled={salvando}>
        {salvando ? "Salvando..." : "Salvar turma"}
      </Botao>
    </form>
  );
}
