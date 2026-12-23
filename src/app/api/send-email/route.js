import { readFile } from "node:fs/promises";
import path from "node:path";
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
  "Merci pour votre message. Notre équipe a bien reçu votre demande.",
  "Si vous souhaitez prendre rendez-vous, nous vous contacterons pour convenir d’un créneau. Votre rendez-vous reste à confirmer.",
  "À bientôt,",
  "Cabinet Racines • Kinésithérapie\nSur rendez-vous uniquement\n+212 6 41 38 00 17  |  +212 5 37 83 49 45\nhttps://wa.me/212641380017\nhttps://www.racinesphysio.com",
].join("\n\n");

const web = "https://www.racinesphysio.com";
const green = "#1e3a3a";
const cid = "racines-logo@racinesphysio.com";

async function getLogo() {
  try {
    const content = await readFile(path.join(process.cwd(), "public/images/whiteLogo.png"));
    return [{ content, filename: "Racines.png", contentType: "image/png", cid, contentDisposition: "inline" }];
  } catch {
    // L'envoi reste possible si le fichier n'est pas inclus dans la fonction Vercel.
    return [];
  }
}

function safe(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function button(url, label, secondary = false) {
  return `<a href="${safe(url)}" style="display:inline-block;background:${secondary ? "#d9eee5" : green};color:${secondary ? green : "#ffffff"};font:bold 14px/22px Arial,sans-serif;border-radius:24px;padding:11px 17px;margin:0 5px 8px 0;text-decoration:none">${label}</a>`;
}

function layout(logo, label, title, content, bottom) {
  const src = logo.length ? "cid:" + cid : web + "/images/whiteLogo.png";
  return `<div lang="fr" style="background:#edf3f0;padding:14px 5px">
  <table role="presentation" width="100%" align="center" border="0" cellspacing="0" cellpadding="0"
    style="font-family:Arial,sans-serif;color:${green};max-width:560px;margin:auto;table-layout:fixed;background:#ffffff;border-radius:16px">
    <tr><td bgcolor="${green}" style="padding:23px 26px;border-radius:16px 16px 0 0;background:${green};border-bottom:4px solid #80c9b0">
      <img src="${src}" width="155" alt="Racines Kinésithérapie" style="display:block;width:155px;height:auto;color:white;font-size:15px">
    </td></tr>
    <tr><td style="padding:26px;font:16px/1.55 Arial,sans-serif;overflow-wrap:anywhere;word-break:break-word">
      <div style="font:bold 11px/16px Arial,sans-serif;letter-spacing:1.6px;color:#316d60">${label}</div>
      <h1 style="font:normal 29px/1.15 Georgia,serif;color:${green};margin:10px 0 20px">${title}</h1>
      ${content}
    </td></tr>
    <tr><td bgcolor="#f5f7f3" style="padding:18px 26px;color:#385954;border-radius:0 0 16px 16px;font:14px/1.65 Arial,sans-serif">${bottom}</td></tr>
  </table></div>`;
}

function receiptHtml(logo) {
  return layout(logo, "CABINET RACINES", "Merci pour votre message.",
    `<p>Bonjour,</p>
    <p>Notre équipe a bien reçu votre demande.</p>
    <p>Si vous souhaitez prendre rendez-vous, nous vous contacterons pour convenir d’un créneau. <strong>Votre rendez-vous reste à confirmer.</strong></p>
    <p style="margin-bottom:24px">À bientôt,<br><strong>L’équipe du Cabinet Racines</strong></p>
    ${button("https://wa.me/212641380017", "Écrire sur WhatsApp")}
    ${button("tel:+212537834945", "Appeler le cabinet", true)}`,
    `<strong>Sur rendez-vous uniquement</strong><br>
    Résidence Maâmora, immeuble 7, 20C<br>Rue Oued Sebbou, Sala Al Jadida<br>
    <a style="color:${green};white-space:nowrap" href="tel:+212641380017">+212 6 41 38 00 17</a> ·
    <a style="color:${green};white-space:nowrap" href="tel:+212537834945">+212 5 37 83 49 45</a><br>
    <a style="color:${green}" href="${web}">www.racinesphysio.com</a>`);
}

function notification(logo, job, name, phone, email, subject, message) {
  const digits = phone.replace(/\D/g, "");
  const international = phone.startsWith("+") ? digits :
    digits.startsWith("00") ? digits.slice(2) :
    /^0[567]\d{8}$/.test(digits) ? "212" + digits.slice(1) :
    /^212[567]\d{8}$/.test(digits) ? digits : "";
  const wa = /^[1-9]\d{7,14}$/.test(international) ? international : "";
  const tel = "tel:" + (wa ? "+" + wa : digits);
  const mail = "mailto:" + encodeURIComponent(email.split("@")[0]) + "@" + email.split("@")[1];
  return layout(logo, job ? "NOUVELLE CANDIDATURE" : "NOUVELLE DEMANDE", safe(name),
    `<p style="line-height:1.8"><a style="color:${green}" href="${tel}">${safe(phone)}</a><br>
    <a style="color:${green}" href="${safe(mail)}">${safe(email)}</a></p>
    ${button(tel, "Appeler")}${wa ? button("https://wa.me/" + wa, "WhatsApp", true) : ""}${button(mail, "Répondre par email", true)}
    <div style="margin-top:18px;border-top:1px solid #d3e2db;padding-top:18px">
    <strong>${safe(subject)}</strong>
    <p style="margin:10px 0 0">${safe(message || "Aucun message complémentaire.").replace(/\r?\n/g, "<br>")}</p></div>`,
    job ? "Le CV est joint à cet email." : "Formulaire de contact · Cabinet Racines");
}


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

  const logo = await getLogo();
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
      html: notification(logo, job, name, phone, email, subject, message),
      attachments: [...attachments, ...logo],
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
        subject: "Votre demande – Cabinet Racines", text: receipt, html: receiptHtml(logo), attachments: logo,
        headers: { "Auto-Submitted": "auto-replied" },
      });
    } catch {
      console.warn("Racines: accusé non envoyé, demande déjà transmise");
    }
  }
  return NextResponse.json({ message: "Demande transmise." });
}
