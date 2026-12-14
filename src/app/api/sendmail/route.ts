import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';

// ─── Limits ──────────────────────────────────────────────────────────────────
const MAX_BODY_BYTES = 15 * 1024 * 1024; // 10 MB file as base64 (~13.4 MB) plus form fields
const MAX_FILE_BYTES = 10 * 1024 * 1024; // matches the 10 MB client-side limit
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt'];
const FIELD_LIMITS = {
  fullName: 200,
  subject: 300,
  company: 200,
  serviceType: 200,
  message: 10_000,
} as const;
const FIELD_LABELS: Record<keyof typeof FIELD_LIMITS, string> = {
  fullName: 'Name',
  subject: 'Subject',
  company: 'Company',
  serviceType: 'Enquiry type',
  message: 'Message',
};
const RATE_LIMIT_MAX = 5; // submissions per IP per window
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const fail = (status: number, message: string) =>
  NextResponse.json({ success: false, message }, { status });

/**
 * Best-effort, per-instance rate limiter. Counts are kept in memory, so they reset on
 * restart and are not shared between scaled-out instances.
 */
const rateLimitHits = new Map<string, number[]>();
const isRateLimited = (key: string) => {
  const now = Date.now();
  const recent = (rateLimitHits.get(key) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitHits.set(key, recent);
    return true;
  }
  recent.push(now);
  rateLimitHits.set(key, recent);
  if (rateLimitHits.size > 5000) {
    for (const [k, times] of rateLimitHits) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) rateLimitHits.delete(k);
    }
  }
  return false;
};

/** Azure App Service sets X-Client-IP; X-Forwarded-For's last hop is the one its front end added. */
const getClientIp = (req: Request) => {
  const raw =
    req.headers.get('x-client-ip') ||
    req.headers.get('x-forwarded-for')?.split(',').pop() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  return raw.trim().replace(/:\d+$/, '');
};

type FieldResult = { ok: true; value: string } | { ok: false; message: string };
const readText = (value: unknown, name: string, max: number): FieldResult => {
  if (value === undefined || value === null) return { ok: true, value: '' };
  if (typeof value !== 'string') return { ok: false, message: `${name} must be text.` };
  const trimmed = value.trim();
  if (trimmed.length > max) return { ok: false, message: `${name} must be ${max} characters or fewer.` };
  return { ok: true, value: trimmed };
};

/** Checks the file's first bytes match its extension, so renamed executables are rejected. */
const matchesFileSignature = (ext: string, bytes: Buffer) => {
  const startsWith = (sig: number[]) => sig.every((b, i) => bytes[i] === b);
  switch (ext) {
    case '.pdf':
      return startsWith([0x25, 0x50, 0x44, 0x46]); // %PDF
    case '.docx':
      return startsWith([0x50, 0x4b, 0x03, 0x04]); // ZIP container
    case '.doc':
      return startsWith([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]); // OLE2
    case '.txt':
      return !bytes.subarray(0, 8192).includes(0x00); // no NUL bytes in plain text
    default:
      return false;
  }
};

export async function POST(req: Request) {
  try {
    // 1. Reject oversized bodies before reading them
    const declaredLength = Number(req.headers.get('content-length') || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return fail(413, 'The submission is too large. Attachments must be 10 MB or smaller.');
    }

    // 2. Rate limit per client IP
    if (isRateLimited(getClientIp(req))) {
      return fail(429, 'Too many submissions. Please wait a few minutes and try again.');
    }

    const rawBody = await req.text();
    if (Buffer.byteLength(rawBody) > MAX_BODY_BYTES) {
      return fail(413, 'The submission is too large. Attachments must be 10 MB or smaller.');
    }

    let data: Record<string, unknown>;
    try {
      const parsed = JSON.parse(rawBody);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
      data = parsed as Record<string, unknown>;
    } catch {
      return fail(400, 'Invalid request.');
    }

    // 3. Validate every field on the server; the browser checks can be bypassed
    const email = typeof data.email === 'string' ? data.email.trim() : '';
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return fail(400, 'Please enter a valid email address.');
    }

    const fields = {} as Record<keyof typeof FIELD_LIMITS, string>;
    for (const [name, max] of Object.entries(FIELD_LIMITS) as [keyof typeof FIELD_LIMITS, number][]) {
      const result = readText(data[name], FIELD_LABELS[name], max);
      if (!result.ok) return fail(400, result.message);
      fields[name] = result.value;
    }
    // Subjects are single-line headers
    fields.subject = fields.subject.replace(/[\r\n]+/g, ' ');

    let attachment: { filename: string; content: Buffer } | undefined;
    if (data.attachment !== undefined && data.attachment !== null) {
      const att = data.attachment as { filename?: unknown; content?: unknown };
      if (typeof att.filename !== 'string' || typeof att.content !== 'string') {
        return fail(400, 'Invalid attachment.');
      }
      const filename = att.filename.replace(/[\\/\r\n\0]/g, '_').trim().slice(0, 255);
      const ext = filename.includes('.') ? '.' + filename.split('.').pop()!.toLowerCase() : '';
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return fail(400, `Attachments must be one of: ${ALLOWED_EXTENSIONS.join(', ')}.`);
      }
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(att.content)) {
        return fail(400, 'Invalid attachment.');
      }
      const content = Buffer.from(att.content, 'base64');
      if (content.length === 0 || content.length > MAX_FILE_BYTES) {
        return fail(400, 'Attachments must be between 1 byte and 10 MB.');
      }
      if (!matchesFileSignature(ext, content)) {
        return fail(400, 'The attachment does not match its file type.');
      }
      attachment = { filename, content };
    }

    // HTML-safe copies of everything the visitor typed, for the email templates
    const safe = {
      fullName: escapeHtml(fields.fullName),
      email: escapeHtml(email),
      subject: escapeHtml(fields.subject),
      company: escapeHtml(fields.company),
      serviceType: escapeHtml(fields.serviceType),
      message: escapeHtml(fields.message),
      filename: attachment ? escapeHtml(attachment.filename) : '',
    };

    // 4. Refuse rather than pretend to succeed when mail is not configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error('[SendMail] SMTP_USER or SMTP_PASS is not set; submission was not sent.');
      return fail(503, 'Our form is temporarily unavailable. Please email info@chalkyinfo.com.');
    }

    const port = Number(process.env.SMTP_PORT) || 587;
    const secure = port === 465;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_SERVER || 'smtp.gmail.com',
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // The recipient comes from server configuration only, never from the request
    const recipient = process.env.NEXT_PUBLIC_FORM_SUBMIT_EMAIL || process.env.SMTP_USER;

    // Check header and partner banner images on server disk
    const publicDir = path.join(process.cwd(), 'public');
    const headerImgPath = path.join(publicDir, 'email-tamp', 'Header.png');
    const partnerImgPath = path.join(publicDir, 'email-tamp', 'chalky-partners.png');
    const fallbackPartnerImgPath = path.join(publicDir, 'email-tamp', 'Chalky_Client.png');

    const attachments: nodemailer.SendMailOptions['attachments'] = [];

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://chalkyinfo.com';

    let headerSrc = `${siteUrl}/email-tamp/Header.png`;
    if (fs.existsSync(headerImgPath)) {
      attachments.push({
        filename: 'Header.png',
        path: headerImgPath,
        cid: 'headerBanner',
      });
      headerSrc = 'cid:headerBanner';
    }

    let partnerSrc = `${siteUrl}/email-tamp/chalky-partners.png`;
    if (fs.existsSync(partnerImgPath)) {
      attachments.push({
        filename: 'chalky-partners.png',
        path: partnerImgPath,
        cid: 'partnerBanner',
      });
      partnerSrc = 'cid:partnerBanner';
    } else if (fs.existsSync(fallbackPartnerImgPath)) {
      attachments.push({
        filename: 'Chalky_Client.png',
        path: fallbackPartnerImgPath,
        cid: 'partnerBanner',
      });
      partnerSrc = 'cid:partnerBanner';
    }

    // Check social icons in public/social-icons
    const socialDir = path.join(publicDir, 'social-icons');
    const fbSvgPath = path.join(socialDir, 'facebook.svg');
    const instaSvgPath = path.join(socialDir, 'instagram.svg');
    const linkedinSvgPath = path.join(socialDir, 'linkedin.svg');
    const youtubeSvgPath = path.join(socialDir, 'youtube.svg');

    const fbBase64 = fs.existsSync(fbSvgPath)
      ? `data:image/svg+xml;base64,${fs.readFileSync(fbSvgPath).toString('base64')}`
      : `${siteUrl}/social-icons/facebook.svg`;

    const instaBase64 = fs.existsSync(instaSvgPath)
      ? `data:image/svg+xml;base64,${fs.readFileSync(instaSvgPath).toString('base64')}`
      : `${siteUrl}/social-icons/instagram.svg`;

    const linkedinBase64 = fs.existsSync(linkedinSvgPath)
      ? `data:image/svg+xml;base64,${fs.readFileSync(linkedinSvgPath).toString('base64')}`
      : `${siteUrl}/social-icons/linkedin.svg`;

    const youtubeBase64 = fs.existsSync(youtubeSvgPath)
      ? `data:image/svg+xml;base64,${fs.readFileSync(youtubeSvgPath).toString('base64')}`
      : `${siteUrl}/social-icons/youtube.svg`;

    if (attachment) {
      attachments.push({
        filename: attachment.filename,
        content: attachment.content,
      });
    }

    const mailOptions: nodemailer.SendMailOptions = {
      from: `"Chalky InfoTech" <${process.env.SMTP_USER}>`,
      replyTo: email,
      to: recipient,
      subject: `[Chalky InfoTech] ${fields.subject || 'New Website Inquiry'}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Chalky InfoTech Website Inquiry</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f6f8; padding: 24px 0;">
            <tr>
              <td align="center">
                <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="width: 100%; max-width: 640px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                  
                  <!-- 1. HEADER BANNER -->
                  <tr>
                    <td align="center" style="background-color: #7A1F5C; padding: 0;">
                      <img src="${headerSrc}" alt="Chalky InfoTech Header" width="640" style="width: 100%; max-width: 640px; height: auto; display: block; border: 0;" />
                    </td>
                  </tr>

                  <!-- 2. FORM CONTENT BODY -->
                  <tr>
                    <td style="padding: 32px 32px 24px 32px; background-color: #ffffff;">
                      <div style="margin-bottom: 24px;">
                        <span style="display: inline-block; background-color: #FAF5FF; color: #7A1F5C; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; padding: 5px 14px; border-radius: 20px; border: 1px solid rgba(122,31,92,0.2);">
                          Website Contact Form Submission
                        </span>
                        <h2 style="color: #1A1A1A; font-size: 22px; font-weight: 600; margin: 14px 0 6px 0; line-height: 1.3;">
                          New Inquiry Received
                        </h2>
                        <p style="color: #666666; font-size: 14px; margin: 0; line-height: 1.5;">
                          A user has submitted an inquiry on the Chalky InfoTech platform. Below are the details:
                        </p>
                      </div>

                      <!-- Form Details Table with Centered Colons -->
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: separate; border-spacing: 0; background-color: #FAFAFA; border: 1px solid #EAEAEA; border-radius: 12px; overflow: hidden;">
                        <tr>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; width: 32%; font-weight: 600; color: #555555; font-size: 13px;">Full Name</td>
                          <td style="padding: 12px 4px; border-bottom: 1px solid #EAEAEA; width: 5%; text-align: center; font-weight: 700; color: #7A1F5C; font-size: 14px;">:</td>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; width: 63%; color: #1A1A1A; font-size: 14px; font-weight: 600;">${safe.fullName || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; font-weight: 600; color: #555555; font-size: 13px;">Email Address</td>
                          <td style="padding: 12px 4px; border-bottom: 1px solid #EAEAEA; text-align: center; font-weight: 700; color: #7A1F5C; font-size: 14px;">:</td>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; color: #7A1F5C; font-size: 14px; font-weight: 600;">
                            <a href="mailto:${safe.email}" style="color: #7A1F5C; text-decoration: none; font-weight: 600;">${safe.email}</a>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; font-weight: 600; color: #555555; font-size: 13px;">Company / Org</td>
                          <td style="padding: 12px 4px; border-bottom: 1px solid #EAEAEA; text-align: center; font-weight: 700; color: #7A1F5C; font-size: 14px;">:</td>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; color: #1A1A1A; font-size: 14px;">${safe.company || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; font-weight: 600; color: #555555; font-size: 13px;">Inquiry Category</td>
                          <td style="padding: 12px 4px; border-bottom: 1px solid #EAEAEA; text-align: center; font-weight: 700; color: #7A1F5C; font-size: 14px;">:</td>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; color: #1A1A1A; font-size: 14px;">${safe.serviceType || 'General Inquiry'}</td>
                        </tr>
                        
                        ${attachment ? `
                        <tr>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; font-weight: 600; color: #555555; font-size: 13px;">Attachment</td>
                          <td style="padding: 12px 4px; border-bottom: 1px solid #EAEAEA; text-align: center; font-weight: 700; color: #7A1F5C; font-size: 14px;">:</td>
                          <td style="padding: 12px 14px; border-bottom: 1px solid #EAEAEA; color: #2e7d32; font-size: 13px; font-weight: 600;">
                            📎 ${safe.filename}
                          </td>
                        </tr>
                        ` : ''}
                        <tr>
                          <td colspan="3" style="padding: 18px; background-color: #ffffff;">
                            <div style="font-size: 12px; font-weight: 600; color: #7A1F5C; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px;">Message Content:</div>
                            <div style="font-size: 14px; color: #333333; line-height: 1.6; white-space: pre-wrap; background-color: #FAF5FF; padding: 16px; border-left: 4px solid #7A1F5C; border-radius: 6px;">${safe.message || 'N/A'}</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- 3. PARTNER BANNER & WEBSITE CTA BUTTON -->
                  <tr>
                    <td align="center" style="padding: 20px 28px 24px 28px; background-color: #ffffff;">
                      <img src="${partnerSrc}" alt="Chalky InfoTech Clients & Partners" width="540" style="width: 100%; max-width: 540px; height: auto; display: block; margin: 0 auto 20px auto; border: 0; border-radius: 8px;" />
                      
                      <!-- Website Navigation CTA Button -->
                      <div style="text-align: center; margin-top: 8px;">
                        <a href="${siteUrl}" target="_blank" style="display: inline-block; background-color: #7A1F5C; color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 30px; border-radius: 30px; border: 0; box-shadow: 0 4px 14px rgba(122,31,92,0.3); text-transform: uppercase; letter-spacing: 0.6px;">Explore Chalky InfoTech</a>
                      </div>
                    </td>
                  </tr>

                  <!-- 4. FOOTER SECTION -->
                  <tr>
                    <td align="center" style="padding: 24px 28px 0 28px; background-color: #ffffff; text-align: center;">
                      
                      <!-- Divider Line -->
                      <div style="border-top: 1px solid #E2E8F0; margin-bottom: 20px; width: 100%;"></div>

                      <!-- Footer Navigation Links (Theme Color & Semi-Bold Premium Font) -->
                      <div style="margin-bottom: 12px; font-size: 13px; font-weight: 600;">
                        <a href="${siteUrl}/privacy-policy" style="color: #7A1F5C; text-decoration: none; margin: 0 10px; font-weight: 600;">Privacy Policy</a>
                        <a href="${siteUrl}/right-to-work" style="color: #7A1F5C; text-decoration: none; margin: 0 10px; font-weight: 600;">Right to Work</a>
                        <a href="${siteUrl}/services" style="color: #7A1F5C; text-decoration: none; margin: 0 10px; font-weight: 600;">Fair Recruitment</a>
                      </div>
                      <div style="margin-bottom: 20px; font-size: 13px; font-weight: 600;">
                        <a href="${siteUrl}/gdpr" style="color: #7A1F5C; text-decoration: none; font-weight: 600;">GDPR Compliance</a>
                      </div>

                      <!-- Social Media Links (LinkedIn, Instagram, Facebook) -->
                      <div style="margin-bottom: 22px;">
                        <a href="https://www.linkedin.com/company/chalky-infotech-recruitment/" target="_blank" style="display: inline-block; margin: 0 10px; text-decoration: none; color: #7A1F5C; font-size: 13px; font-weight: 600;">
                          <img src="${linkedinBase64}" width="22" height="22" alt="LinkedIn" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 4px;" /> LinkedIn
                        </a>
                        <a href="https://www.instagram.com/chalkyinfotech_ltd/" target="_blank" style="display: inline-block; margin: 0 10px; text-decoration: none; color: #7A1F5C; font-size: 13px; font-weight: 600;">
                          <img src="${instaBase64}" width="22" height="22" alt="Instagram" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 4px;" /> Instagram
                        </a>
                        <a href="https://www.facebook.com/people/Chalkyinfotech/61584513646137/" target="_blank" style="display: inline-block; margin: 0 10px; text-decoration: none; color: #7A1F5C; font-size: 13px; font-weight: 600;">
                          <img src="${fbBase64}" width="22" height="22" alt="Facebook" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 4px;" /> Facebook
                        </a>
                      </div>

                      <!-- Address and Copyright Notice -->
                      <div style="font-size: 12px; color: #555555; line-height: 1.6; margin-bottom: 24px;">
                        <p style="margin: 0 0 4px 0; font-weight: 600; color: #1A1A1A;">Copyright 2026 Chalky Infotech. All rights reserved.</p>
                        <p style="margin: 0;">We are located at 128, City Road, London, EC1V 2NX, United Kingdom</p>
                      </div>

                    </td>
                  </tr>

                  <!-- Solid Color Bottom Bar -->
                  <tr>
                    <td style="background-color: #7A1F5C; height: 16px; font-size: 0; line-height: 0;">&nbsp;</td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
      attachments,
    };

    // 1. Send Admin Notification Email
    await transporter.sendMail(mailOptions);

    // 2. Trigger Auto-Reply "Thank You" Email to Sender
    if (email) {
      try {
        const autoReplyMailOptions: nodemailer.SendMailOptions = {
          from: `"Chalky InfoTech" <${process.env.SMTP_USER}>`,
          to: email,
          subject: `Thank you for contacting Chalky InfoTech!`,
          html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Thank You for Contacting Chalky InfoTech</title>
            </head>
            <body style="margin: 0; padding: 0; background-color: #f4f6f8; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f6f8; padding: 24px 0;">
                <tr>
                  <td align="center">
                    <table role="presentation" width="640" cellspacing="0" cellpadding="0" border="0" style="width: 100%; max-width: 640px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
                      
                      <!-- 1. HEADER BANNER -->
                      <tr>
                        <td align="center" style="background-color: #7A1F5C; padding: 0;">
                          <img src="${headerSrc}" alt="Chalky InfoTech Header" width="640" style="width: 100%; max-width: 640px; height: auto; display: block; border: 0;" />
                        </td>
                      </tr>

                      <!-- 2. THANK YOU MESSAGE CONTENT -->
                      <tr>
                        <td style="padding: 32px 32px 24px 32px; background-color: #ffffff;">
                          <div style="margin-bottom: 20px;">
                            <span style="display: inline-block; background-color: #FAF5FF; color: #7A1F5C; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; padding: 5px 14px; border-radius: 20px; border: 1px solid rgba(122,31,92,0.2);">
                              Inquiry Received
                            </span>
                            <h2 style="color: #1A1A1A; font-size: 24px; font-weight: 600; margin: 14px 0 8px 0; line-height: 1.3;">
                              Thank You for Reaching Out${safe.fullName ? `, ${safe.fullName}` : ''}!
                            </h2>
                            <p style="color: #4A5568; font-size: 15px; margin: 0 0 16px 0; line-height: 1.6;">
                              We have successfully received your request regarding <strong>${safe.serviceType || safe.subject || 'your inquiry'}</strong>.
                            </p>
                            <p style="color: #4A5568; font-size: 15px; margin: 0 0 20px 0; line-height: 1.6;">
                              Our team of talent specialists and enterprise consultants is currently reviewing your details. A Chalky InfoTech representative will reach out to you within <strong>24 business hours</strong>.
                            </p>
                          </div>

                          <!-- Summary Box of Submitted Details with Centered Colons -->
                          <div style="background-color: #FAFAFA; border: 1px solid #EAEAEA; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
                            <h4 style="margin: 0 0 14px 0; color: #7A1F5C; font-size: 13px; text-transform: uppercase; letter-spacing: 0.6px; font-weight: 600;">
                              Summary of Your Submitted Request:
                            </h4>
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size: 14px; color: #333333;">
                              <tr>
                                <td style="padding: 6px 0; width: 32%; color: #666666; font-weight: 600;">Full Name</td>
                                <td style="padding: 6px 0; width: 5%; text-align: center; font-weight: 700; color: #7A1F5C;">:</td>
                                <td style="padding: 6px 0; width: 63%; font-weight: 600;">${safe.fullName || 'N/A'}</td>
                              </tr>
                              <tr>
                                <td style="padding: 6px 0; color: #666666; font-weight: 600;">Email Address</td>
                                <td style="padding: 6px 0; text-align: center; font-weight: 700; color: #7A1F5C;">:</td>
                                <td style="padding: 6px 0; color: #7A1F5C; font-weight: 600;">${safe.email}</td>
                              </tr>
                              ${safe.serviceType ? `
                              <tr>
                                <td style="padding: 6px 0; color: #666666; font-weight: 600;">Category</td>
                                <td style="padding: 6px 0; text-align: center; font-weight: 700; color: #7A1F5C;">:</td>
                                <td style="padding: 6px 0;">${safe.serviceType}</td>
                              </tr>
                              ` : ''}
                              <!-- The visitor's company and message are deliberately not echoed back:
                                   this email goes to whatever address was typed into the form. -->
                              <tr>
                                <td colspan="3" style="padding-top: 14px; font-size: 13px; color: #666666;">
                                  ${attachment ? 'Your attachment and message have been passed to our team.' : 'Your message has been passed to our team.'}
                                </td>
                              </tr>
                            </table>
                          </div>

                          <div style="border-top: 1px solid #EAEAEA; padding-top: 18px; font-size: 13px; color: #718096; line-height: 1.6;">
                            If you have urgent questions, feel free to reply directly to this email or contact us at <a href="mailto:info@chalkyinfo.com" style="color: #7A1F5C; text-decoration: none; font-weight: 600;">info@chalkyinfo.com</a>.
                          </div>

                        </td>
                      </tr>

                      <!-- 3. PARTNER BANNER & WEBSITE CTA BUTTON -->
                      <tr>
                        <td align="center" style="padding: 20px 28px 24px 28px; background-color: #ffffff;">
                          <img src="${partnerSrc}" alt="Chalky InfoTech Clients & Partners" width="540" style="width: 100%; max-width: 540px; height: auto; display: block; margin: 0 auto 20px auto; border: 0; border-radius: 8px;" />
                          
                          <!-- Website Navigation CTA Button -->
                          <div style="text-align: center; margin-top: 8px;">
                            <a href="${siteUrl}" target="_blank" style="display: inline-block; background-color: #7A1F5C; color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 30px; border-radius: 30px; border: 0; box-shadow: 0 4px 14px rgba(122,31,92,0.3); text-transform: uppercase; letter-spacing: 0.6px;">Explore Chalky InfoTech</a>
                          </div>
                        </td>
                      </tr>

                      <!-- 4. FOOTER SECTION -->
                      <tr>
                        <td align="center" style="padding: 24px 28px 0 28px; background-color: #ffffff; text-align: center;">
                          
                          <!-- Divider Line -->
                          <div style="border-top: 1px solid #E2E8F0; margin-bottom: 20px; width: 100%;"></div>

                          <!-- Footer Navigation Links (Theme Color & Semi-Bold Premium Font) -->
                          <div style="margin-bottom: 12px; font-size: 13px; font-weight: 600;">
                            <a href="${siteUrl}/privacy-policy" style="color: #7A1F5C; text-decoration: none; margin: 0 10px; font-weight: 600;">Privacy Policy</a>
                            <a href="${siteUrl}/right-to-work" style="color: #7A1F5C; text-decoration: none; margin: 0 10px; font-weight: 600;">Right to Work</a>
                            <a href="${siteUrl}/services" style="color: #7A1F5C; text-decoration: none; margin: 0 10px; font-weight: 600;">Fair Recruitment</a>
                          </div>
                          <div style="margin-bottom: 20px; font-size: 13px; font-weight: 600;">
                            <a href="${siteUrl}/gdpr" style="color: #7A1F5C; text-decoration: none; font-weight: 600;">GDPR Compliance</a>
                          </div>

                          <!-- Social Media Links (LinkedIn, Instagram, Facebook) -->
                          <div style="margin-bottom: 22px;">
                            <a href="https://www.linkedin.com/company/chalky-infotech-recruitment/" target="_blank" style="display: inline-block; margin: 0 10px; text-decoration: none; color: #7A1F5C; font-size: 13px; font-weight: 600;">
                              <img src="${linkedinBase64}" width="22" height="22" alt="LinkedIn" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 4px;" /> LinkedIn
                            </a>
                            <a href="https://www.instagram.com/chalkyinfotech_ltd/" target="_blank" style="display: inline-block; margin: 0 10px; text-decoration: none; color: #7A1F5C; font-size: 13px; font-weight: 600;">
                              <img src="${instaBase64}" width="22" height="22" alt="Instagram" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 4px;" /> Instagram
                            </a>
                            <a href="https://www.facebook.com/people/Chalkyinfotech/61584513646137/" target="_blank" style="display: inline-block; margin: 0 10px; text-decoration: none; color: #7A1F5C; font-size: 13px; font-weight: 600;">
                              <img src="${fbBase64}" width="22" height="22" alt="Facebook" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 4px;" /> Facebook
                            </a>
                          </div>

                          <!-- Address and Copyright Notice -->
                          <div style="font-size: 12px; color: #555555; line-height: 1.6; margin-bottom: 24px;">
                            <p style="margin: 0 0 4px 0; font-weight: 600; color: #1A1A1A;">Copyright 2026 Chalky Infotech. All rights reserved.</p>
                            <p style="margin: 0;">We are located at 128, City Road, London, EC1V 2NX, United Kingdom</p>
                          </div>

                        </td>
                      </tr>

                      <!-- Solid Color Bottom Bar -->
                      <tr>
                        <td style="background-color: #7A1F5C; height: 16px; font-size: 0; line-height: 0;">&nbsp;</td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
          `,
          attachments: attachments.filter((a) => a.cid === 'headerBanner' || a.cid === 'partnerBanner'),
        };

        await transporter.sendMail(autoReplyMailOptions);
      } catch (autoReplyErr) {
        console.error('Auto-Reply Email Warning:', autoReplyErr);
      }
    }

    return NextResponse.json({ success: true, message: 'Email and auto-reply sent successfully via SMTP' });
  } catch (error: unknown) {
    console.error('SMTP Email Error:', error instanceof Error ? error.message : error);
    return fail(500, 'We could not send your submission. Please try again or email info@chalkyinfo.com.');
  }
}
