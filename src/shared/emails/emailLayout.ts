type EmailLayoutOptions = {
  preheader: string;
  title: string;
  eyebrow?: string;
  accentLabel?: string;
  accentValue?: string;
  intro: string;
  content: string;
  footerNote: string;
};

const brandColors = {
  background: "#0F172A",
  surface: "#111827",
  card: "#F8FAFC",
  border: "#D1D5DB",
  text: "#1F2937",
  muted: "#6B7280",
  primary: "#0F766E",
  primarySoft: "#D9F0EE",
  secondary: "#2563EB",
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const toParagraphs = (text: string) =>
  text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p style="margin: 0 0 14px;">${escapeHtml(line)}</p>`)
    .join("");

export const renderInventoryEmail = (options: EmailLayoutOptions) => {
  const contentHtml = options.content.includes("<")
    ? options.content
    : toParagraphs(options.content);

  return `
    <div style="margin:0;padding:0;background:${brandColors.background};">
      <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(options.preheader)}</div>
      <div style="width:100%;padding:40px 16px;font-family:Inter,Segoe UI,Arial,sans-serif;box-sizing:border-box;">
        <div style="max-width:640px;margin:0 auto;background:${brandColors.card};border:1px solid ${brandColors.border};border-radius:24px;overflow:hidden;box-shadow:0 24px 70px rgba(15,23,42,0.24);">
          <div style="background:linear-gradient(135deg, ${brandColors.background} 0%, ${brandColors.primary} 52%, ${brandColors.secondary} 100%);padding:30px 32px;color:#fff;">
            <div style="font-size:12px;letter-spacing:0.22em;text-transform:uppercase;opacity:0.85;margin-bottom:12px;">Smart Inventory System</div>
            <h1 style="margin:0;font-size:28px;line-height:1.2;font-weight:800;">${escapeHtml(options.title)}</h1>
            <p style="margin:12px 0 0;max-width:520px;font-size:15px;line-height:1.7;color:rgba(255,255,255,0.88);">${escapeHtml(options.preheader)}</p>
          </div>

          <div style="padding:32px;color:${brandColors.text};">
            ${options.eyebrow ? `<div style="display:inline-block;margin-bottom:16px;padding:7px 12px;border-radius:999px;background:${brandColors.primarySoft};color:${brandColors.primary};font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">${escapeHtml(options.eyebrow)}</div>` : ""}

            <p style="margin:0 0 18px;font-size:16px;line-height:1.75;color:${brandColors.text};">${escapeHtml(options.intro)}</p>

            <div style="background:#fff;border:1px solid ${brandColors.border};border-radius:20px;padding:24px;margin:0 0 24px;">
              ${
                options.accentLabel && options.accentValue
                  ? `
                <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:18px;padding-bottom:18px;border-bottom:1px solid ${brandColors.border};">
                  <div>
                    <div style="font-size:12px;color:${brandColors.muted};text-transform:uppercase;letter-spacing:0.08em;margin-bottom:4px;">${escapeHtml(options.accentLabel)}</div>
                    <div style="font-size:32px;line-height:1.1;font-weight:800;color:${brandColors.surface};letter-spacing:0.08em;">${escapeHtml(options.accentValue)}</div>
                  </div>
                  <div style="padding:10px 14px;border-radius:14px;background:${brandColors.primarySoft};color:${brandColors.primary};font-size:13px;font-weight:700;">Inventory ready</div>
                </div>
              `
                  : ""
              }

              <div style="font-size:15px;line-height:1.8;color:${brandColors.text};">
                ${contentHtml}
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:26px;">
              <div style="background:#ECFEFF;border:1px solid #A5F3FC;border-radius:16px;padding:16px;">
                <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#155E75;margin-bottom:6px;font-weight:700;">Stock visibility</div>
                <div style="font-size:14px;line-height:1.6;color:#0F172A;">Track inventory states, stock levels, and alerts at a glance.</div>
              </div>
              <div style="background:#EEF2FF;border:1px solid #C7D2FE;border-radius:16px;padding:16px;">
                <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#3730A3;margin-bottom:6px;font-weight:700;">Workflow control</div>
                <div style="font-size:14px;line-height:1.6;color:#0F172A;">Keep approvals, restocks, and operations aligned.</div>
              </div>
            </div>

            <div style="border-top:1px solid ${brandColors.border};padding-top:18px;font-size:13px;line-height:1.7;color:${brandColors.muted};">
              ${escapeHtml(options.footerNote)}
            </div>
          </div>
        </div>

        <div style="max-width:640px;margin:18px auto 0;text-align:center;font-size:12px;line-height:1.6;color:rgba(255,255,255,0.65);padding:0 8px;">
          Smart Inventory System · Inventory, orders, restocks, and approvals in one place.
        </div>
      </div>
    </div>
  `;
};
