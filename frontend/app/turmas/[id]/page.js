"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Botao from "@/components/Botao/Botao";
import Carregando from "@/components/Carregando/Carregando";
import Mensagem from "@/components/Mensagem/Mensagem";
import ModalConfirmacao from "@/components/ModalConfirmacao/ModalConfirmacao";
import { buscarTurma, excluirTurma } from "@/lib/banco";
import { LIMITE_ULTIMAS_VAGAS, diasPorExtenso, nomeDoNivel } from "@/lib/dias";
import { useSessao } from "@/lib/sessao";
import styles from "./detalhe.module.css";

// Rota "/turmas/[id]": a pasta [id] aceita qualquer valor. /turmas/3 → id = "3"
export default function DetalheTurma() {
  const { id } = useParams(); // sempre texto!
  const router = useRouter();
  const { usuario } = useSessao();
  const [turma, setTurma] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(false);

  useEffect(() => {
    buscarTurma(id)
      .then((encontrada) => setTurma(encontrada))
      .catch((e) => setErro(e.message)) // 404: "Turma não encontrada."
      .finally(() => setCarregando(false));
  }, [id]);

  const excluir = async () => {
    setConfirmando(false);
    try {
      await excluirTurma(id);
      router.push("/");
    } catch (e) {
      setErro(e.message); // ex.: 401 se a sessão acabou
    }
  };

  if (carregando) return <Carregando texto="Carregando turma..." />;

  if (!turma) {
    return (
      <>
        <Mensagem tipo="erro">{erro || "Turma não encontrada."}</Mensagem>
        <Link href="/" className="link-botao">
          Voltar para a lista
        </Link>
      </>
    );
  }

  const ultimasVagas = turma.vagas > 0 && turma.vagas <= LIMITE_ULTIMAS_VAGAS;

  return (
    <article className={styles.detalhe}>
      <Mensagem tipo="erro">{erro}</Mensagem>

      <span className={styles.modalidade}>{turma.modalidade}</span>
      <h1>{turma.nome}</h1>

      <dl className={styles.dados}>
        <div>
          <dt>Professor</dt>
          <dd>{turma.professor}</dd>
        </div>
        <div>
          <dt>Nível</dt>
          <dd>{nomeDoNivel(turma.nivel)}</dd>
        </div>
        <div>
          <dt>Dias</dt>
          <dd>{diasPorExtenso(turma.dias_semana)}</dd>
        </div>
        <div>
          <dt>Horário</dt>
          <dd>{turma.horario}</dd>
        </div>
        <div>
          <dt>Vagas</dt>
          <dd>
            {turma.vagas}
            {ultimasVagas && <span className={styles.selo}>Últimas vagas</span>}
            {turma.vagas <= 0 && <span className={styles.selo}>Sem vagas</span>}
          </dd>
        </div>
      </dl>

      <div className={styles.acoes}>
        <Botao variante="secundario" type="button" onClick={() => router.back()}>
          ← Voltar
        </Botao>
        {usuario && (
          <>
            <Link href={`/turmas/${turma.id}/editar`} className="link-botao">
              Editar
            </Link>
            <Botao variante="perigo" type="button" onClick={() => setConfirmando(true)}>
              Excluir
            </Botao>
          </>
        )}
      </div>

      <ModalConfirmacao
        aberto={confirmando}
        titulo="Excluir turma?"
        aoConfirmar={excluir}
        aoCancelar={() => setConfirmando(false)}
      >
        <p>&quot;{turma.nome}&quot; vai ser apagada. Não dá para desfazer.</p>
      </ModalConfirmacao>
    </article>
  );
}
