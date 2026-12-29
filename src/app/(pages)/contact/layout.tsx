import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact et rendez-vous à Sala Al Jadida",
  description:
    "Demandez un rendez-vous au Cabinet Racines à Sala Al Jadida. Retrouvez nos horaires, nos numéros de téléphone et le plan d’accès au cabinet.",
  alternates: { canonical: "/contact" },
};

const clinic = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  "@id": "https://www.racinesphysio.com/#cabinet",
  name: "Cabinet Racines",
  url: "https://www.racinesphysio.com/",
  medicalSpecialty: { "@id": "https://schema.org/Physiotherapy" },
  telephone: "+212641380017",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+212537834945",
  },
  email: "contact@racinesphysio.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "20C, Résidence Maamora, Immeuble 7, Rue Oued Sebou",
    addressLocality: "Sala Al Jadida",
    addressRegion: "Rabat-Salé-Kénitra",
    postalCode: "11100",
    addressCountry: "MA",
  },
  hasMap: "https://maps.app.goo.gl/CjJzRhR3uetD8nhFA",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "https://schema.org/Wednesday",
        "https://schema.org/Thursday",
        "https://schema.org/Friday",
      ],
      opens: "09:00",
      closes: "20:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "https://schema.org/Saturday",
        "https://schema.org/Sunday",
      ],
      opens: "09:00",
      closes: "19:00",
    },
  ],
  sameAs: [
    "https://www.facebook.com/cabinetracines20",
    "https://www.instagram.com/cabinet.racines/",
  ],
};

export default function ContactLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(clinic).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}

