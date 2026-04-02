export const managerAccountCreatedEmail = (name: string) => {
  const safeName = name?.trim() || "Manager";

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2 style="color: #1565C0;">Manager Account Created</h2>
      <p>Dear ${safeName},</p>
      <p>Your manager account has been created and is now active.</p>
      <p>You can log in using the credentials shared by the admin.</p>
      <br/>
      <p>Best regards,<br/>The Team</p>
    </div>
  `;
};
