import "./globals.css";
import "./pages.css";
import "./home.css";
export const metadata = {
  title: "Sfinge | Mobilidade Elétrica",
  description:
    "Conheça as bicicletas, scooters e triciclos elétricos da Sfinge. Confira a autonomia e fichas técnicas e fale com a nossa equipe.",
  icons: { icon: "/icon.png" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
