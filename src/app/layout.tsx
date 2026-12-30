import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import RacinesAnalytics from "@/Components/RacinesAnalytics";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.racinesphysio.com"),
  title: {
    default: "Kinésithérapie à Sala Al Jadida, Salé | Cabinet Racines",
    template: "%s | Cabinet Racines",
  },
  description:
    "À Sala Al Jadida, le Cabinet Racines accueille sur rendez-vous les patients de la région Rabat-Salé-Kénitra en kinésithérapie et rééducation fonctionnelle.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_MA",
    siteName: "Cabinet Racines",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr-MA" className={instrumentSans.className}>
      <body className="antialiased">
  {children}
  <RacinesAnalytics />
</body>
    </html>
  );
}
