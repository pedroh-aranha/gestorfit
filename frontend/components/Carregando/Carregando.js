import styles from "./Carregando.module.css";

// Mostra que algo está acontecendo enquanto o banco/API responde.
export default function Carregando({ texto = "Carregando..." }) {
  return (
    <div className={styles.carregando} role="status">
      <span className={styles.bolinha} />
      {texto}
    </div>
  );
}
