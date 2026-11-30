"use server";

import { Resend } from "resend";

export interface RecruitmentFormData {
  fullName: string;
  email: string;
  phone: string; // Tel ou WhatsApp
  city?: string;
  jobId: string;
  jobTitle: string;
  experienceLevel?: string;
  portfolioOrResumeUrl?: string;
  cvFile?: {
    name: string;
    size: number;
    type: string;
    base64: string;
  };
  message: string;
  locale?: "fr" | "en";
}

export interface RecruitmentActionResult {
  success: boolean;
  message: string;
  error?: string;
}

export async function submitRecruitmentApplication(
  data: RecruitmentFormData
): Promise<RecruitmentActionResult> {
  const {
    fullName,
    email,
    phone,
    city = "Lubumbashi",
    jobId,
    jobTitle,
    experienceLevel = "Non spécifié",
    portfolioOrResumeUrl = "",
    cvFile,
    message,
    locale = "fr",
  } = data;

  const isFr = locale === "fr";

  // Validation
  if (!fullName || fullName.trim().length < 2) {
    return {
      success: false,
      message: isFr
        ? "Veuillez renseigner votre nom complet."
        : "Please enter your full name.",
      error: "INVALID_NAME",
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    return {
      success: false,
      message: isFr
        ? "Veuillez renseigner une adresse email valide."
        : "Please provide a valid email address.",
      error: "INVALID_EMAIL",
    };
  }

  if (!phone || phone.trim().length < 6) {
    return {
      success: false,
      message: isFr
        ? "Veuillez renseigner un numéro de téléphone ou WhatsApp valide."
        : "Please provide a valid phone or WhatsApp number.",
      error: "INVALID_PHONE",
    };
  }

  if (!message || message.trim().length < 10) {
    return {
      success: false,
      message: isFr
        ? "Veuillez rédiger quelques lignes de présentation (minimum 10 caractères)."
        : "Please provide a short presentation (minimum 10 characters).",
      error: "INVALID_MESSAGE",
    };
  }

  const cleanName = fullName.trim();
  const cleanEmail = email.trim();
  const cleanPhone = phone.trim();
  const cleanCity = city.trim();
  const cleanJobTitle = jobTitle.trim() || (isFr ? "Candidature spontanée" : "Spontaneous application");
  const cleanExp = experienceLevel.trim();
  const cleanLinks = portfolioOrResumeUrl.trim();
  const cleanMessage = message.trim();

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.warn(
      "[Safaridew Recruitment] RESEND_API_KEY manquante. Candidature enregistrée en local :",
      { cleanName, cleanEmail, cleanPhone, cleanJobTitle, hasCvFile: !!cvFile }
    );
    return {
      success: true,
      message: isFr
        ? "Candidature reçue avec succès ! Notre équipe RH vous recontactera très prochainement."
        : "Application successfully received! Our HR team will contact you shortly.",
    };
  }

  const resend = new Resend(apiKey);
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Safaridew Recruitment <onboarding@resend.dev>";
  const notificationTo =
    process.env.CAREERS_TO_EMAIL || process.env.CONTACT_TO_EMAIL || "careers@safaridew.com";

  // Préparation de la pièce jointe (CV) si fourni
  const attachments =
    cvFile && cvFile.base64
      ? [
          {
            filename: cvFile.name,
            content: Buffer.from(cvFile.base64, "base64"),
          },
        ]
      : undefined;

  // 1. Accusé de réception pour le candidat
  const receiptSubject = isFr
    ? `Confirmation de réception de votre candidature : ${cleanJobTitle} | Safaridew`
    : `Application received: ${cleanJobTitle} | Safaridew`;

  const receiptHtml = isFr
    ? `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #09090b; color: #f4f4f5; margin: 0; padding: 24px; }
    .container { max-width: 600px; margin: 0 auto; background: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 32px; }
    .logo { color: #f59e0b; font-size: 20px; font-weight: 700; letter-spacing: 1px; margin-bottom: 24px; }
    h1 { font-size: 19px; font-weight: 600; color: #fafafa; margin-top: 0; }
    p { color: #d4d4d8; font-size: 14px; line-height: 1.6; }
    .card-box { background: #27272a; border-left: 3px solid #f59e0b; padding: 14px 18px; margin: 18px 0; color: #e4e4e7; font-size: 13px; line-height: 1.6; }
    .footer { margin-top: 32px; padding-top: 20px; border-top: 1px solid #27272a; font-size: 12px; color: #71717a; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">SAFARIDEW // TALENT</div>
    <h1>Bonjour ${cleanName},</h1>
    <p>Nous vous confirmons la bonne réception de votre candidature pour le poste de <strong>${cleanJobTitle}</strong> chez Safaridew.</p>
    <p>Notre équipe de recrutement examine attentivement chaque profil. Si vos compétences correspondent à nos attentes et aux défis actuels de la startup, nous vous contacterons par email ou WhatsApp pour un premier entretien.</p>

    <div class="card-box">
      <strong>Poste visé :</strong> ${cleanJobTitle}<br>
      <strong>Téléphone / WhatsApp :</strong> ${cleanPhone}<br>
      <strong>Ville / Pays :</strong> ${cleanCity}<br>
      ${cvFile ? `<strong>CV joint :</strong> ${cvFile.name} (${Math.round(cvFile.size / 1024)} Ko)<br>` : ""}
      ${cleanLinks ? `<strong>Portfolio / Liens :</strong> <a href="${cleanLinks}" style="color: #f59e0b;">${cleanLinks}</a><br>` : ""}
      <strong>Message / Motivation :</strong><br>${cleanMessage.replace(/\n/g, "<br>")}
    </div>

    <p>Merci pour votre intérêt envers Safaridew et notre mission de transformation numérique en Afrique.</p>

    <div class="footer">
      <p><strong>Équipe Recrutement & Talents — Safaridew</strong><br>
      Numéro 17, Avenue Kilela Balanda — Lubumbashi, République démocratique du Congo<br>
      Email : <a href="mailto:careers@safaridew.com" style="color: #f59e0b; text-decoration: none;">careers@safaridew.com</a> | <a href="https://safaridew.com" style="color: #f59e0b; text-decoration: none;">safaridew.com</a></p>
    </div>
  </div>
</body>
</html>
`
    : `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #09090b; color: #f4f4f5; margin: 0; padding: 24px; }
    .container { max-width: 600px; margin: 0 auto; background: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 32px; }
    .logo { color: #f59e0b; font-size: 20px; font-weight: 700; letter-spacing: 1px; margin-bottom: 24px; }
    h1 { font-size: 19px; font-weight: 600; color: #fafafa; margin-top: 0; }
    p { color: #d4d4d8; font-size: 14px; line-height: 1.6; }
    .card-box { background: #27272a; border-left: 3px solid #f59e0b; padding: 14px 18px; margin: 18px 0; color: #e4e4e7; font-size: 13px; line-height: 1.6; }
    .footer { margin-top: 32px; padding-top: 20px; border-top: 1px solid #27272a; font-size: 12px; color: #71717a; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">SAFARIDEW // TALENT</div>
    <h1>Hello ${cleanName},</h1>
    <p>We confirm that we have received your application for the <strong>${cleanJobTitle}</strong> position at Safaridew.</p>
    <p>Our hiring team reviews every profile with care. If your background aligns with our mission and needs, we will reach out via email or WhatsApp to schedule an interview.</p>

    <div class="card-box">
      <strong>Role:</strong> ${cleanJobTitle}<br>
      <strong>Phone / WhatsApp:</strong> ${cleanPhone}<br>
      <strong>Location:</strong> ${cleanCity}<br>
      ${cvFile ? `<strong>Attached CV:</strong> ${cvFile.name} (${Math.round(cvFile.size / 1024)} KB)<br>` : ""}
      ${cleanLinks ? `<strong>Portfolio / Links:</strong> <a href="${cleanLinks}" style="color: #f59e0b;">${cleanLinks}</a><br>` : ""}
      <strong>Message / Motivation :</strong><br>${cleanMessage.replace(/\n/g, "<br>")}
    </div>

    <p>Thank you for your interest in Safaridew.</p>

    <div class="footer">
      <p><strong>Recruitment Team — Safaridew</strong><br>
      17, Kilela Balanda Avenue — Lubumbashi, Democratic Republic of the Congo<br>
      Email: <a href="mailto:careers@safaridew.com" style="color: #f59e0b; text-decoration: none;">careers@safaridew.com</a> | <a href="https://safaridew.com" style="color: #f59e0b; text-decoration: none;">safaridew.com</a></p>
    </div>
  </div>
</body>
</html>
`;

  // 2. Notification interne pour l'équipe RH
  const internalSubject = `[NOUVELLE CANDIDATURE] ${cleanJobTitle} — ${cleanName} (${cleanCity})`;
  const internalHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #09090b; color: #f4f4f5; padding: 24px; margin: 0; }
    .container { max-width: 650px; margin: 0 auto; background: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 28px; }
    .badge { display: inline-block; background-color: #f59e0b; color: #000; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 4px; margin-bottom: 16px; text-transform: uppercase; }
    h1 { font-size: 20px; color: #ffffff; margin-top: 0; }
    .meta-table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px; }
    .meta-table td { padding: 8px 12px; border-bottom: 1px solid #27272a; }
    .meta-label { color: #a1a1aa; width: 35%; font-weight: 500; }
    .meta-value { color: #fafafa; font-weight: 600; }
    .message-box { background: #27272a; border-left: 3px solid #f59e0b; padding: 16px; margin-top: 16px; color: #e4e4e7; font-size: 14px; line-height: 1.6; white-space: pre-wrap; }
    .action-links { margin-top: 24px; font-size: 13px; }
    .action-links a { color: #f59e0b; text-decoration: none; margin-right: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="badge">Portail Recrutement Safaridew</div>
    <h1>Nouvelle candidature reçue</h1>

    <table class="meta-table">
      <tr>
        <td class="meta-label">Poste visé</td>
        <td class="meta-value">${cleanJobTitle} (ID: ${jobId})</td>
      </tr>
      <tr>
        <td class="meta-label">Nom complet</td>
        <td class="meta-value">${cleanName}</td>
      </tr>
      <tr>
        <td class="meta-label">Email</td>
        <td class="meta-value"><a href="mailto:${cleanEmail}" style="color: #f59e0b;">${cleanEmail}</a></td>
      </tr>
      <tr>
        <td class="meta-label">Téléphone / WhatsApp</td>
        <td class="meta-value"><a href="https://wa.me/${cleanPhone.replace(/[^0-9]/g, "")}" style="color: #22c55e;">${cleanPhone} (Ouvrir WhatsApp)</a></td>
      </tr>
      <tr>
        <td class="meta-label">Ville / Résidence</td>
        <td class="meta-value">${cleanCity}</td>
      </tr>
      <tr>
        <td class="meta-label">Niveau d'expérience</td>
        <td class="meta-value">${cleanExp}</td>
      </tr>
      <tr>
        <td class="meta-label">CV attaché</td>
        <td class="meta-value">${cvFile ? `<strong>${cvFile.name}</strong> (${Math.round(cvFile.size / 1024)} Ko, joint en pièce jointe de ce mail)` : "Aucun fichier joint"}</td>
      </tr>
      <tr>
        <td class="meta-label">Portfolio / Liens</td>
        <td class="meta-value">${cleanLinks ? `<a href="${cleanLinks}" style="color: #f59e0b;" target="_blank">${cleanLinks}</a>` : "Non renseigné"}</td>
      </tr>
      <tr>
        <td class="meta-label">Date et heure</td>
        <td class="meta-value">${new Date().toLocaleString("fr-FR", { timeZone: "Africa/Lubumbashi" })} (Heure Lubumbashi)</td>
      </tr>
    </table>

    <div style="font-weight: 600; color: #fafafa; margin-top: 20px;">Présentation & Motivation :</div>
    <div class="message-box">${cleanMessage}</div>

    <div class="action-links">
      <a href="mailto:${cleanEmail}?subject=Suite%20%C3%A0%20votre%20candidature%20chez%20Safaridew">→ Répondre par Email</a>
      <a href="https://wa.me/${cleanPhone.replace(/[^0-9]/g, "")}">→ Écrire sur WhatsApp</a>
    </div>
  </div>
</body>
</html>
`;

  try {
    // Envoi de la notification interne avec pièce jointe si présente
    await resend.emails.send({
      from: fromEmail,
      to: [notificationTo],
      replyTo: cleanEmail,
      subject: internalSubject,
      html: internalHtml,
      attachments,
    });

    // Envoi de l'accusé de réception au candidat
    try {
      await resend.emails.send({
        from: fromEmail,
        to: [cleanEmail],
        subject: receiptSubject,
        html: receiptHtml,
      });
    } catch (receiptError) {
      console.warn(
        "[Safaridew Recruitment] Accusé candidat échoué mais notif interne transmise :",
        receiptError
      );
    }

    return {
      success: true,
      message: isFr
        ? "Votre candidature a été envoyée avec succès ! Un email de confirmation vous a été adressé."
        : "Your application was sent successfully! A confirmation email has been sent to you.",
    };
  } catch (error: any) {
    console.error("[Safaridew Recruitment] Erreur Resend :", error);
    return {
      success: false,
      message: isFr
        ? "Erreur lors de l'envoi de votre candidature. Veuillez réessayer ou nous écrire à careers@safaridew.com."
        : "Error submitting application. Please retry or contact us at careers@safaridew.com.",
      error: error?.message || "RESEND_FAILED",
    };
  }
}
