import { Suspense } from "react";
import Cabecalho from "@/components/Cabecalho/Cabecalho";
import Carregando from "@/components/Carregando/Carregando";
import "./globals.css";

export const metadata = {
  title: "GestorFit",
  description: "Turmas, horários e vagas da academia.",
};

// O layout envolve TODAS as páginas: o Cabecalho aparece uma vez só
// e children é a página da rota atual.
// Suspense: com cacheComponents ligado, quem lê a URL (usePathname, useParams)
// precisa estar dentro de um Suspense, senão o npm run build quebra.
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <Suspense fallback={<Carregando />}>
          <Cabecalho />
          <main className="conteudo">{children}</main>
        </Suspense>
      </body>
    </html>
  );
}
