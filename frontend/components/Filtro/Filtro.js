import { DIAS } from "@/lib/dias";
import styles from "./Filtro.module.css";

// Não guarda o filtro: quem guarda é a página. O Filtro só mostra e avisa.
// modalidadeId / dia: "" quer dizer "todos".
export default function Filtro({
  modalidades,
  modalidadeId,
  dia,
  aoMudarModalidade,
  aoMudarDia,
}) {
  const temFiltro = modalidadeId !== "" || dia !== "";

  return (
    <div className={styles.container}>
      <div className={styles.grupo}>
        <label htmlFor="filtro-modalidade" className={styles.label}>
          Modalidade
        </label>
        <select
          id="filtro-modalidade"
          className={styles.select}
          value={modalidadeId}
          onChange={(e) => aoMudarModalidade(e.target.value)}
        >
          <option value="">Todas as modalidades</option>
          {modalidades.map((modalidade) => (
            <option key={modalidade.id} value={modalidade.id}>
              {modalidade.nome}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.grupo}>
        <label htmlFor="filtro-dia" className={styles.label}>
          Dia da semana
        </label>
        <select
          id="filtro-dia"
          className={styles.select}
          value={dia}
          onChange={(e) => aoMudarDia(e.target.value)}
        >
          <option value="">Todos os dias</option>
          {DIAS.map((d) => (
            <option key={d.valor} value={d.valor}>
              {d.nome}
            </option>
          ))}
        </select>
      </div>

      {temFiltro && (
        <button
          type="button"
          className={styles.limpar}
          onClick={() => {
            aoMudarModalidade("");
            aoMudarDia("");
          }}
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
