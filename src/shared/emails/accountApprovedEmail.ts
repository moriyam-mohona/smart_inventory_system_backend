export const accountApprovedEmail = (name: string) => {
  const safeName = name?.trim() || "User";

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2 style="color: #2E7D32;">Account Approved</h2>
      <p>Dear ${safeName},</p>
      <p>Your account has been approved by the admin.</p>
      <p>You can now log in and use the Smart Inventory System.</p>
      <br/>
      <p>Best regards,<br/>The Team</p>
    </div>
  `;
};
