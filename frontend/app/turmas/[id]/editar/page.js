"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Carregando from "@/components/Carregando/Carregando";
import FormTurma from "@/components/FormTurma/FormTurma";
import Mensagem from "@/components/Mensagem/Mensagem";
import RotaProtegida from "@/components/RotaProtegida/RotaProtegida";
import { atualizarTurma, buscarTurma, listarModalidades } from "@/lib/banco";

export default function EditarTurma() {
  const { id } = useParams();
  const router = useRouter();
  const [turma, setTurma] = useState(null);
  const [modalidades, setModalidades] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([buscarTurma(id), listarModalidades()])
      .then(([encontrada, lista]) => {
        setTurma(encontrada);
        setModalidades(lista);
      })
      .catch((e) => setErro(e.message)) 
      .finally(() => setCarregando(false));
  }, [id]);

  const salvar = async (dados) => {
    await atualizarTurma(id, dados);
    router.push(`/turmas/${id}`);
  };

  return (
    <RotaProtegida>
      <h1>Editar turma</h1>
      {carregando && <Carregando />}
      <Mensagem tipo="erro">{erro}</Mensagem>
      {turma && (
        <FormTurma modalidades={modalidades} turmaInicial={turma} aoSalvar={salvar} />
      )}
    </RotaProtegida>
  );
}
