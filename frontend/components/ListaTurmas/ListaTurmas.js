import CardTurma from "@/components/CardTurma/CardTurma";
import styles from "./ListaTurmas.module.css";

// Só mostra a grade de cards. A lista (já filtrada) vem da página.
export default function ListaTurmas({ turmas }) {
  return (
    <ul className={styles.lista}>
      {turmas.map((turma) => (
        <CardTurma key={turma.id} turma={turma} />
      ))}
    </ul>
  );
}
