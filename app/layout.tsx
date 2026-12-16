import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guardianes de Catemaco | Biodiversidad y conservación",
  description: "Explora especies, comparte videos y aprende a proteger la biodiversidad de Catemaco.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
