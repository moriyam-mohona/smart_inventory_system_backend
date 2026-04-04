import { renderInventoryEmail } from "./emailLayout.js";
export const managerAccountCreatedEmail = (name) => {
    const safeName = name?.trim() || "Manager";
    return renderInventoryEmail({
        preheader: "Your inventory management workspace is ready and awaiting your first login.",
        title: "Manager Workspace Ready",
        eyebrow: "Access granted",
        accentLabel: "Account status",
        accentValue: "ACTIVE",
        intro: `Hello ${safeName}, your Smart Inventory System manager account has been created successfully.`,
        content: `
      <p style="margin:0 0 14px;">You can now sign in and start managing products, stock alerts, categories, and order workflows.</p>
      <p style="margin:0;">Your admin has already prepared your access so you can begin working without additional setup.</p>
    `,
        footerNote: "Managers use this workspace to keep stock levels, product catalog changes, and operational tasks under control.",
    });
};
