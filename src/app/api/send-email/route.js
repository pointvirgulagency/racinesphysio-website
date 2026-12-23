import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
const cabinet = "cabinet.racines20@gmail.com";
const contact = "contact@racinesphysio.com";
const hosts = new Set(["racinesphysio.com", "www.racinesphysio.com"]);
const fail = (status, message) => NextResponse.json({ message }, { status });
const unavailable = () => fail(503, "Service indisponible. Appelez le 05 37 83 49 45.");
const invalid = () => fail(400, "Vérifiez les champs, votre e-mail et les pièces jointes.");
const receipt = [
  "Bonjour,",
  "Merci pour votre message. Votre demande a bien été transmise au Cabinet Racines.",
  "Si vous avez demandé un rendez-vous, notre équipe vous contactera pour le confirmer.",
  "À bientôt,",
  "Cabinet Racines • Kinésithérapie\nSur rendez-vous uniquement\n+212 6 41 38 00 17  |  +212 5 37 83 49 45\nhttps://www.racinesphysio.com",
].join("\n\n");

const receiptHtml = `
<div lang="fr" style="max-width:540px;margin:auto;font:16px/1.6 Arial,sans-serif;color:#1e3a3a">
  <div style="padding:22px;background:#1e3a3a;color:white">
    <strong style="font-size:24px">Cabinet Racines</strong><br>Kinésithérapie
  </div>
  <div style="padding:22px;background:#f6f8f6">
    Bonjour,
    <p>Merci pour votre message. Votre demande a bien été transmise au Cabinet Racines.</p>
    <p>Si vous avez demandé un rendez-vous, notre équipe vous contactera pour le confirmer.</p>
    <p>À bientôt,<br><strong>L’équipe du Cabinet Racines</strong></p>
    <hr style="border:0;border-top:1px solid #b8ccc5">
    <small>Sur rendez-vous uniquement</small><br>
    <a style="color:#1e3a3a" href="tel:+212641380017">+212 6 41 38 00 17</a> ·
    <a style="color:#1e3a3a" href="tel:+212537834945">+212 5 37 83 49 45</a><br>
    <a style="color:#1e3a3a" href="https://www.racinesphysio.com">www.racinesphysio.com</a>
  </div>
</div>`;

export async function POST(request) {
  const user = process.env.EMAIL_SERVER_USER;
  const pass = process.env.EMAIL_SERVER_PASSWORD;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!user || !pass || !secret) return unavailable();
  if (Number(request.headers.get("content-length")) > 4300000) return fail(413, "Pièces jointes trop volumineuses.");
  let data;
  try {
    data = await request.formData();
  } catch {
    return invalid();
  }
  const field = key => typeof data.get(key) === "string" ? data.get(key).trim() : "";
  const token = field("cf-turnstile-response");
  const action = field("formType");
  const job = action === "recruitment";
  const denied = () => fail(403, "Vérification anti-spam refusée ou expirée. Réessayez.");
  if (!token || token.length > 2048 || (!job && action !== "general")) return denied();

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) return unavailable();
    const check = await res.json();
    if (check.success !== true || !hosts.has(check.hostname) || check.action !== action) return denied();
  } catch {
    return unavailable();
  }

  const email = field("email");
  const name = job ? field("firstName") + " " + field("lastName") : field("name");
  const phone = field("phone");
  if (!phone) return fail(400, "Veuillez renseigner votre numéro de téléphone.");
  const subject = job ? "Candidature" : field("subject");
  const message = field("message");
  if (!name || name.length > 160 || !subject || subject.length > 200 ||
      /[\r\n]/.test(name + subject) || email.length > 254 ||
      !/^[a-z0-9._%+'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
      (phone && (!/^[+0-9(). -]{6,24}$/.test(phone) || phone.replace(/\D/g,"").length < 6)) ||
      message.length > 8000 || (!job && !message) ||
      (job && (!field("firstName") || !field("lastName") || !phone))) return invalid();

  const attachments = [];
  if (job) {
    const cv = data.get("cv");
    const letter = data.get("coverLetter");
    if (!cv?.size || cv.size + (letter?.size || 0) > 4000000) return invalid();
    for (const [label, file] of [["CV", cv], ["Lettre", letter]]) {
      if (!file?.size) continue;
      const ext = file.name.split(".").pop().toLowerCase();
      const content = Buffer.from(await file.arrayBuffer());
      const magic = { pdf: "255044462d", doc: "d0cf11e0a1b11ae1", docx: "504b0304" };
      if (!["pdf","doc","docx"].includes(ext) || !content.subarray(0,8).toString("hex").startsWith(magic[ext]))
        return fail(400, "Format non reconnu. Joignez un fichier PDF, DOC ou DOCX.");
      attachments.push({ filename: label + "." + ext, content });
    }
  }

  const smtp = nodemailer.createTransport({
    service: "gmail", auth: { user, pass },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  });
  const from = { name: "Cabinet Racines", address: user };
  try {
    const result = await smtp.sendMail({
      from, to: [contact, cabinet], replyTo: { address: email, name: "" },
      subject: job ? "Nouvelle candidature – Cabinet Racines" : "Nouvelle demande – Cabinet Racines",
      text: [
        "Nom : " + name, "E-mail : " + email, "Téléphone : " + (phone || "Non renseigné"),
        "Objet : " + subject, "", message,
      ].join("\n"),
      attachments,
    });
    if (!result.accepted?.length) return unavailable();
    if (result.rejected?.length) console.warn("Racines: livraison partielle au cabinet");
  } catch {
    console.error("Racines: échec de transmission au cabinet");
    return unavailable();
  }

  // Aucun contenu saisi par le visiteur ne figure dans l'accusé.
  if (!job && ![user, contact, cabinet].some(a => a.toLowerCase() === email.toLowerCase())) {
    try {
      await smtp.sendMail({
        from, to: { name: "", address: email }, replyTo: cabinet,
        subject: "Votre demande – Cabinet Racines", text: receipt, html: receiptHtml,
        headers: { "Auto-Submitted": "auto-replied" },
      });
    } catch {
      console.warn("Racines: accusé non envoyé, demande déjà transmise");
    }
  }
  return NextResponse.json({ message: "Demande transmise." });
}
