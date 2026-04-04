import nodemailer from "nodemailer";
import config from "../../config/index.js";
import ApiError from "../../errors/apiError.js";
const emailSender = async (subject, email, html) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: config.emailSender.email,
            pass: config.emailSender.app_pass,
        },
    });
    const emailTransport = transporter;
    const mailOptions = {
        from: `"Stock Control System" <${config.emailSender.email}>`,
        to: email,
        subject,
        html,
    };
    // Send the email
    try {
        const info = await emailTransport.sendMail(mailOptions);
        // console.log("Email sent: " + info.response);
    }
    catch (error) {
        // console.error("Error sending email:", error);
        throw new ApiError(500, "Error sending email");
    }
};
export default emailSender;
