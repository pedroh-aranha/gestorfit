"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSessao, sair } from "@/lib/sessao";
import styles from "./Cabecalho.module.css";

// Links que todo mundo vê e links só de quem está logado.
const LINKS = [
  { href: "/", texto: "Turmas" },
  { href: "/modalidades", texto: "Modalidades" },
];
const LINKS_LOGADO = [{ href: "/turmas/novo", texto: "Nova turma" }];

export default function Cabecalho() {
  const caminho = usePathname(); // a rota atual, ex.: "/turmas/novo"
  const router = useRouter();
  const { usuario } = useSessao();

  const fazerLogout = () => {
    sair();
    router.push("/");
  };

  const links = usuario ? [...LINKS, ...LINKS_LOGADO] : LINKS;

  return (
    <header className={styles.cabecalho}>
      <Link href="/" className={styles.marca}>
        Gestor<span>Fit</span>
      </Link>
      <nav className={styles.menu}>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={caminho === link.href ? styles.ativo : styles.link}
          >
            {link.texto}
          </Link>
        ))}
        {usuario ? (
          <span className={styles.usuario}>
            <span className={styles.ola}>Olá, {usuario.nome}</span>
            <span aria-hidden="true">·</span>
            <button type="button" className={styles.sair} onClick={fazerLogout}>
              Sair
            </button>
          </span>
        ) : (
          <Link
            href="/login"
            className={caminho === "/login" ? styles.ativo : styles.link}
          >
            Entrar
          </Link>
        )}
      </nav>
    </header>
  );
}
