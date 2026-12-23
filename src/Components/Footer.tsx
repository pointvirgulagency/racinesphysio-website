import Link from "next/link";
import { CiFacebook } from "react-icons/ci";
import { CiLinkedin } from "react-icons/ci";
import { FaWhatsapp } from "react-icons/fa";
import { CiInstagram } from "react-icons/ci";

import Image from "next/image";
const Footer = () => {
  return (
    <footer className=" text-white relative z-20 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <Image
              src="/images/whiteLogo.png"
              alt="Cabinet Racines"
              width={150}
              height={50}
            />
            <p className="text-white text-sm">
              Le Cabinet Racines vous accompagne avec expertise en
              physiokinésithérapie pour une prise en charge personnalisée et
              efficace
            </p>
          </div>

                    {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 xl1440:ml-28">
              Liens rapides
            </h3>
            <ul className="space-y-2 xl1440:ml-28">
              <li>
                <Link
                  href="/le-cabinet"
                  className="text-white hover:text-primary-400 transition-colors text-sm"
                >
                  Le cabinet
                </Link>
              </li>
              <li>
                <Link
                  href="/nos-traitements"
                  className="text-white hover:text-primary-400 transition-colors text-sm"
                >
                  Nos traitements
                </Link>
              </li>
              <li>
                <Link
                  href="/parcours-patients"
                  className="text-white hover:text-primary-400 transition-colors text-sm"
                >
                  Parcours patient
                </Link>
              </li>
              <li>
                <Link
                  href="/contact#faq"
                  className="text-white hover:text-primary-400 transition-colors text-sm"
                >
                  Nous contacter
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4 xl1440:ml-20">
              Informations utiles
            </h3>
            <ul className="space-y-2 xl1440:ml-20">
              <li>
                <Link
                  href="/contact"
                  className="text-white hover:text-primary-400 transition-colors text-sm"
                >
                  Prendre rendez-vous
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-white hover:text-primary-400 transition-colors text-sm"
                >
                  Questions fréquentes
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-white hover:text-primary-400 transition-colors text-sm"
                >
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4 ">Nous contacter</h3>
            <ul className="space-y-1 text-white text-sm flex flex-col">
              <Link href="https://maps.app.goo.gl/CjJzRhR3uetD8nhFA">
                <li>20C, Résidence Maamora Rue Oued Sebou</li>
              </Link>
              <Link href="https://maps.app.goo.gl/CjJzRhR3uetD8nhFA">
                <li>Immeuble 7 Sala Al Jadida 11100</li>
              </Link>
              <Link href="mailto:contact@racinesphysio.com">
                <li>Email: contact@racinesphysio.com</li>
              </Link>
              <Link href="tel:+212641380017">
  <li className="hover:underline">
    Mobile : +212 6 41 38 00 17
  </li>
</Link>
<Link href="tel:+212537834945">
  <li className="hover:underline">
    Fixe : +212 5 37 83 49 45
  </li>
</Link>
<li className="mt-2 italic">
  Sur rendez-vous uniquement
</li>
            </ul>
          </div>
          {/* Social media */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Suivez-nous
            </h3>

            <ul className="text-white text-sm flex items-center gap-4">
              <li>
                <Link
                  href="https://www.facebook.com/cabinetracines20"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Cabinet Racines sur Facebook"
                  className="transition-opacity duration-300 hover:opacity-70"
                >
                  <CiFacebook className="w-7 h-7" />
                </Link>
              </li>

              <li>
                <Link
                  href="https://www.instagram.com/cabinet.racines/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Cabinet Racines sur Instagram"
                  className="transition-opacity duration-300 hover:opacity-70"
                >
                  <CiInstagram className="w-7 h-7" />
                </Link>
              </li>

              <li>
                <Link
                  href="https://ma.linkedin.com/in/racines-physio-608bb52a4"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Cabinet Racines sur LinkedIn"
                  className="transition-opacity duration-300 hover:opacity-70"
                >
                  <CiLinkedin className="w-7 h-7" />
                </Link>
              </li>

              <li>
                <Link
                  href="https://wa.me/212641380017"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Contacter le Cabinet Racines sur WhatsApp"
                  className="transition-opacity duration-300 hover:opacity-70"
                >
                  <FaWhatsapp className="w-7 h-7" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 py-6 text-center">
          <p className="text-white text-sm">
            &copy; {new Date().getFullYear()} Cabinet Racines.
            Tous droits réservés.
          </p>

          <p className="text-white text-xs mt-2 opacity-80">
            Conception et développement par{" "}
            <Link
              href="https://pointvirgul.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold hover:underline"
            >
              Point Virgul
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
