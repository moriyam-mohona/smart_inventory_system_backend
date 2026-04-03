import { renderInventoryEmail } from "./emailLayout.js";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const contactEmailTemplate = (
  name: string,
  email: string,
  phone: string,
  message: string,
) => {
  return renderInventoryEmail({
    preheader:
      "A new message was received through the Smart Inventory System contact form.",
    title: "Incoming Support Message",
    eyebrow: "Contact center",
    accentLabel: "Priority",
    accentValue: "NEW",
    intro:
      "A website visitor submitted a new message and shared the details below.",
    content: `
      <p style="margin:0 0 10px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin:0 0 10px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="margin:0 0 18px;"><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <div style="padding:16px;border-left:4px solid #0F766E;background:#F8FAFC;border-radius:12px;">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#6B7280;margin-bottom:10px;">Message</div>
        <div style="white-space:pre-wrap;line-height:1.75;color:#1F2937;">${escapeHtml(message)}</div>
      </div>
    `,
    footerNote:
      "This message came from the Smart Inventory System website and may need a quick follow-up from the operations team.",
  });
};
