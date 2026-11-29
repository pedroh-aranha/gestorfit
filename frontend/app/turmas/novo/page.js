"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Carregando from "@/components/Carregando/Carregando";
import FormTurma from "@/components/FormTurma/FormTurma";
import Mensagem from "@/components/Mensagem/Mensagem";
import RotaProtegida from "@/components/RotaProtegida/RotaProtegida";
import { criarTurma, listarModalidades } from "@/lib/banco";

// Rota "/turmas/novo". A pasta "novo" tem nome fixo, então ganha da pasta [id].
export default function NovaTurma() {
  const router = useRouter();
  const [modalidades, setModalidades] = useState(null); // null = ainda carregando
  const [erro, setErro] = useState("");

  useEffect(() => {
    listarModalidades()
      .then((lista) => setModalidades(lista))
      .catch((e) => setErro(e.message));
  }, []);

  const salvar = async (dados) => {
    await criarTurma(dados); // se der 400 ou 401, o FormTurma mostra a mensagem
    router.push("/");
  };

  return (
    <RotaProtegida>
      <h1>Nova turma</h1>
      <Mensagem tipo="erro">{erro}</Mensagem>
      {modalidades ? (
        <FormTurma modalidades={modalidades} aoSalvar={salvar} />
      ) : (
        !erro && <Carregando />
      )}
    </RotaProtegida>
  );
}
