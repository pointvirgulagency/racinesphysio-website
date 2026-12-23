import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact et rendez-vous à Sala Al Jadida",
  description:
    "Demandez un rendez-vous au Cabinet Racines à Sala Al Jadida. Retrouvez nos horaires, nos numéros de téléphone et le plan d’accès au cabinet.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
