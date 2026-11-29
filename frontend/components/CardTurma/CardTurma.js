import Link from "next/link";
import { LIMITE_ULTIMAS_VAGAS, diasPorExtenso } from "@/lib/dias";
import styles from "./CardTurma.module.css";

// O card não guarda nada: recebe a turma por props e mostra.
// O card inteiro é um Link para a página de detalhe.
export default function CardTurma({ turma }) {
  const semVaga = turma.vagas <= 0;
  const ultimasVagas = !semVaga && turma.vagas <= LIMITE_ULTIMAS_VAGAS; // RF09

  let classeVagas = styles.comVaga;
  if (semVaga) classeVagas = styles.semVaga;
  else if (ultimasVagas) classeVagas = styles.ultimas;

  return (
    <li>
      <Link href={`/turmas/${turma.id}`} className={`${styles.card} ${classeVagas}`}>
        <span className={styles.modalidade}>{turma.modalidade}</span>
        <h2 className={styles.titulo}>{turma.nome}</h2>
        <p className={styles.info}>
          {diasPorExtenso(turma.dias_semana)} · {turma.horario}
        </p>
        <div className={styles.rodape}>
          <span className={styles.vagas}>
            {turma.vagas} {turma.vagas === 1 ? "vaga" : "vagas"}
          </span>
          {ultimasVagas && <span className={styles.selo}>Últimas vagas</span>}
          {semVaga && <span className={styles.selo}>Sem vagas</span>}
        </div>
      </Link>
    </li>
  );
}
