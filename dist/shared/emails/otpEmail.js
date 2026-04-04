import { renderInventoryEmail } from "./emailLayout.js";
export const otpEmail = (randomOtp) => {
    return renderInventoryEmail({
        preheader: "Use this code to verify your Smart Inventory System account securely.",
        title: "Verify Your Inventory Account",
        eyebrow: "Secure access",
        accentLabel: "One-time code",
        accentValue: randomOtp,
        intro: "Your verification code is ready. Enter it to complete your Smart Inventory System signup or account setup.",
        content: `
      <p style="margin:0 0 14px;">Use this code to complete your verification process. It expires in 10 minutes.</p>
      <p style="margin:0;">If you did not request this code, you can safely ignore this email.</p>
    `,
        footerNote: "For your security, never share this code with anyone. Smart Inventory System uses verification to protect account access and inventory operations.",
    });
};
