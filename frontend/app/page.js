"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Carregando from "@/components/Carregando/Carregando";
import Filtro from "@/components/Filtro/Filtro";
import ListaTurmas from "@/components/ListaTurmas/ListaTurmas";
import Mensagem from "@/components/Mensagem/Mensagem";
import { listarModalidades, listarTurmas } from "@/lib/banco";
import { listaDeDias } from "@/lib/dias";
import { useSessao } from "@/lib/sessao";
import styles from "./page.module.css";

// Rota "/": a listagem. A página guarda o estado; os componentes só mostram.
export default function PaginaInicial() {
  const { usuario } = useSessao();
  const [turmas, setTurmas] = useState([]);
  const [modalidades, setModalidades] = useState([]);
  const [modalidadeId, setModalidadeId] = useState(""); // "" = todas
  const [dia, setDia] = useState(""); // "" = todos
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // quando a tela abre: busca as duas listas ao mesmo tempo
  useEffect(() => {
    Promise.all([listarTurmas(), listarModalidades()])
      .then(([listaTurmas, listaModalidades]) => {
        setTurmas(listaTurmas);
        setModalidades(listaModalidades);
      })
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  // derivar em vez de guardar: a lista filtrada é calculada a cada render (RF08)
  const visiveis = turmas.filter(
    (t) =>
      (modalidadeId === "" || t.modalidade_id === Number(modalidadeId)) &&
      (dia === "" || listaDeDias(t.dias_semana).includes(dia)),
  );

  return (
    <>
      <div className={styles.topo}>
        <div>
          <h1>Turmas</h1>
          <p className={styles.subtitulo}>
            Veja os dias, os horários e as vagas de cada turma.
          </p>
        </div>
        {usuario && (
          <Link href="/turmas/novo" className={styles.novo}>
            + Nova turma
          </Link>
        )}
      </div>

      {carregando && <Carregando texto="Carregando turmas..." />}
      <Mensagem tipo="erro">{erro}</Mensagem>

      {!carregando && !erro && (
        <>
          <Filtro
            modalidades={modalidades}
            modalidadeId={modalidadeId}
            dia={dia}
            aoMudarModalidade={setModalidadeId}
            aoMudarDia={setDia}
          />
          {visiveis.length === 0 && (
            <Mensagem>Nenhuma turma encontrada com esses filtros.</Mensagem>
          )}
          <ListaTurmas turmas={visiveis} />
        </>
      )}
    </>
  );
}
