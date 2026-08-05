import "./globals.css";

export const metadata = {
  title: "Pratear — Sua luz, sua essência",
  description: "Joias em Prata 925 para transformar o dia a dia."
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
