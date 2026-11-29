"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Botao from "@/components/Botao/Botao";
import Campo from "@/components/Campo/Campo";
import Mensagem from "@/components/Mensagem/Mensagem";
import { cadastrarUsuario } from "@/lib/banco";
import styles from "../login/login.module.css";

export default function Cadastro() {
  const router = useRouter();
  const [dados, setDados] = useState({ nome: "", email: "", senha: "" });
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const mudar = (event) => {
    const { name, value } = event.target;
    setDados({ ...dados, [name]: value });
  };

  // as mesmas regras do banco/API: o front avisa rápido, a API garante
  const validar = () => {
    const novos = {};
    if (dados.nome.trim() === "") novos.nome = "Informe seu nome.";
    if (!/^\S+@\S+\.\S+$/.test(dados.email.trim()))
      novos.email = "Informe um e-mail válido.";
    if (dados.senha.length < 6)
      novos.senha = "A senha precisa ter pelo menos 6 caracteres.";
    return novos;
  };

  const enviar = async (event) => {
    event.preventDefault();
    setErro("");
    const novos = validar();
    setErros(novos);
    if (Object.keys(novos).length > 0) return;

    setEnviando(true);
    try {
      await cadastrarUsuario(dados);
      router.push("/login"); // conta criada: agora é só entrar
    } catch (e) {
      setErro(e.message); // 400 (dado inválido) ou 409 (e-mail repetido)
      setEnviando(false);
    }
  };

  return (
    <form className={styles.login} onSubmit={enviar} noValidate>
      <h1>Criar conta</h1>
      <Mensagem tipo="erro">{erro}</Mensagem>

      <Campo
        rotulo="Nome"
        id="nome"
        name="nome"
        autoComplete="name"
        value={dados.nome}
        onChange={mudar}
        erro={erros.nome}
      />
      <Campo
        rotulo="E-mail"
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        value={dados.email}
        onChange={mudar}
        erro={erros.email}
      />
      <div className={styles.campoSenha}>
        <Campo
          rotulo="Senha"
          id="senha"
          name="senha"
          type={mostrarSenha ? "text" : "password"}
          autoComplete="new-password"
          value={dados.senha}
          onChange={mudar}
          erro={erros.senha}
        />
        <button
          type="button"
          className={styles.botaoOlho}
          onClick={() => setMostrarSenha((anterior) => !anterior)}
          aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
        >
          {mostrarSenha ? "Ocultar" : "Mostrar"}
        </button>
      </div>

      <Botao type="submit" disabled={enviando}>
        {enviando ? "Criando..." : "Criar conta"}
      </Botao>
      <p>
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </form>
  );
}
