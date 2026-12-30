"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const ID = "G-V46MQQBGQ6";
const KEY = "racines-statistiques-v1";
const ORIGIN = "https://www.racinesphysio.com";
let started = false;
let previous = null;

function tag() {
  window.dataLayer.push(arguments);
}

function start() {
  if (started) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  tag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  tag("js", new Date());
  tag("config", ID, {
    send_page_view: false, allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: ORIGIN + "/", page_title: "Cabinet Racines",
    page_referrer: "",
  });
  const script = document.createElement("script");
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.appendChild(script);
}

function view(path) {
  if (previous === path) return;
  previous = path;
  // Aucune requête, ancre, adresse externe ou spécialité dans les vues.
  const section = ["/", "/contact", "/le-cabinet", "/nos-traitements",
    "/parcours-patients", "/blog"].includes(path) ? path :
    path.startsWith("/blog/") ? "/blog/article" : "/autre";
  const fields = { page_location: ORIGIN + section, page_referrer: "",
    page_title: "Cabinet Racines " + section };
  tag("config", ID, { ...fields, send_page_view: false });
  tag("event", "page_view", fields);
}

function click(event) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a[href]");
  const host = link?.hostname;
  if (link?.protocol === "tel:") tag("event", "click_phone");
  else if (host === "wa.me" || host === "api.whatsapp.com" ||
    event.target.closest('[aria-label="Contact us on WhatsApp"]'))
    tag("event", "click_whatsapp");
  else if (host === "maps.app.goo.gl" || host === "maps.google.com" ||
    (host === "www.google.com" && link.pathname.startsWith("/maps")))
    tag("event", "click_maps");
}

function clearAnalytics() {
  window["ga-disable-" + ID] = true;
  for (const item of document.cookie.split(";")) {
    const key = item.trim().split("=")[0];
    if (key !== "_ga" && !key.startsWith("_ga_")) continue;
    for (const scope of ["", "; Domain=racinesphysio.com", "; Domain=www.racinesphysio.com"])
      document.cookie = key + "=; Max-Age=0; Path=/" + scope;
  }
}

export default function RacinesAnalytics() {
  const path = usePathname();
  const [choice, setChoice] = useState("loading");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (location.origin !== ORIGIN) return;
    function read() {
      let value;
      try { value = localStorage.getItem(KEY); } catch {}
      if (started && value !== "yes") {
        clearAnalytics();
        location.reload();
        return;
      }
      setChoice(value === "yes" || value === "no" ? value : "ask");
    }
    read();
    const sync = e => { if (e.key === KEY || e.key === null) read(); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (choice !== "yes" || !path) return;
    start();
    view(path);
    const success = () => tag("event", "contact_success");
    document.addEventListener("click", click, true);
    window.addEventListener("racines:contact-success", success);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("racines:contact-success", success);
    };
  }, [choice, path]);

  function decide(value) {
    try { localStorage.setItem(KEY, value); } catch {}
    if (value === "no" && started) {
      clearAnalytics();
      location.reload();
      return;
    }
    setChoice(value);
    setOpen(false);
  }

  if (choice === "loading") return null;
  const button = { background: "#1e3a3a", color: "white", padding: "9px 16px",
    borderRadius: 24, fontSize: 14, cursor: "pointer" };
  const position = { position: "fixed", left: 12, bottom: 12, zIndex: 10000 };
  if (!open && choice !== "ask")
    return <button type="button" style={{...button,...position,fontSize:12}}
      onClick={() => setOpen(true)}>Cookies</button>;
  return (
    <aside aria-label="Choix des cookies" style={{...position, width: "min(390px, 100vw - 24px)",
      background: "white", color: "#1e3a3a", padding: 20, borderRadius: 18,
      boxShadow: "0 4px 30px #0003", fontSize: 15, lineHeight: 1.45}}>
      <strong>Mesure d’audience</strong>
      <p style={{margin:"10px 0",color:"inherit"}}>Avec votre accord, Google Analytics
        utilise des cookies pour mesurer les visites, les clics de contact et les envois
        réussis. Vous pouvez modifier votre choix via « Cookies ». Le retrait de
        l’accord recharge la page.</p>
      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        <button type="button" style={button} onClick={() => decide("no")}>Refuser</button>
        <button type="button" style={button} onClick={() => decide("yes")}>Accepter</button>
        {choice !== "ask" && <button type="button" style={button}
          onClick={() => setOpen(false)}>Fermer</button>}
      </div>
    </aside>
  );
}
