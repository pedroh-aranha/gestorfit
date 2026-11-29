"use client";

import { useEffect, useState } from "react";
import Botao from "@/components/Botao/Botao";
import Campo from "@/components/Campo/Campo";
import Carregando from "@/components/Carregando/Carregando";
import Mensagem from "@/components/Mensagem/Mensagem";
import { criarModalidade, listarModalidades } from "@/lib/banco";
import { useSessao } from "@/lib/sessao";
import styles from "./modalidades.module.css";

// Rota "/modalidades": qualquer pessoa lista; quem está logado cadastra.
export default function Modalidades() {
  const { usuario } = useSessao();
  const [modalidades, setModalidades] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState("");

  const [nome, setNome] = useState("");
  const [erroNome, setErroNome] = useState("");
  const [mensagem, setMensagem] = useState({ tipo: "erro", texto: "" });
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    listarModalidades()
      .then((lista) => setModalidades(lista))
      .catch((e) => setErroLista(e.message))
      .finally(() => setCarregando(false));
  }, []);

  const cadastrar = async (event) => {
    event.preventDefault();
    setMensagem({ tipo: "erro", texto: "" });
    if (nome.trim() === "") {
      setErroNome("Informe o nome da modalidade.");
      return;
    }
    setErroNome("");
    setSalvando(true);
    try {
      const nova = await criarModalidade({ nome });
      setModalidades((atuais) => [...atuais, nova]);
      setNome("");
      setMensagem({ tipo: "sucesso", texto: "Modalidade cadastrada!" });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: e.message }); // 400, 401 ou 409
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <h1>Modalidades</h1>

      {carregando && <Carregando texto="Carregando modalidades..." />}
      <Mensagem tipo="erro">{erroLista}</Mensagem>
      {!carregando && !erroLista && modalidades.length === 0 && (
        <Mensagem>Nenhuma modalidade cadastrada ainda.</Mensagem>
      )}

      <ul className={styles.lista}>
        {modalidades.map((modalidade) => (
          <li key={modalidade.id} className={styles.item}>
            {modalidade.nome}
          </li>
        ))}
      </ul>

      {usuario && (
        <form className={styles.form} onSubmit={cadastrar} noValidate>
          <h2>Nova modalidade</h2>
          <Mensagem tipo={mensagem.tipo}>{mensagem.texto}</Mensagem>
          <Campo
            rotulo="Nome"
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            erro={erroNome}
          />
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Cadastrar modalidade"}
          </Botao>
        </form>
      )}
    </>
  );
}
