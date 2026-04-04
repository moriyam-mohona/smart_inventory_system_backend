import { renderInventoryEmail } from "./emailLayout.js";
export const accountApprovedEmail = (name) => {
    const safeName = name?.trim() || "User";
    return renderInventoryEmail({
        preheader: "Your Smart Inventory System account is approved and ready for full access.",
        title: "Account Approved",
        eyebrow: "Ready to log in",
        accentLabel: "Approval status",
        accentValue: "APPROVED",
        intro: `Good news, ${safeName}. Your account is now approved by the admin team.`,
        content: `
      <p style="margin:0 0 14px;">You can log in to access the Smart Inventory System dashboard and start managing inventory, products, and orders.</p>
      <p style="margin:0;">If you were waiting for approval, no further action is needed.</p>
    `,
        footerNote: "Approval keeps your inventory workspace secure while giving the right people access to operational tools.",
    });
};
