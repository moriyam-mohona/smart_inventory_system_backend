import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(process.cwd(), '.env') });
export default {
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 8000,
    password_salt: process.env.PASSWORD_SALT || "12",
    emailSender: {
        email: process.env.EMAIL_SENDER_EMAIL || "",
        app_pass: process.env.EMAIL_SENDER_APP_PASS || "",
    },
    jwt: {
        jwt_secret: process.env.JWT_SECRET,
        expires_in: process.env.EXPIRES_IN,
        refresh_token_secret: process.env.REFRESH_TOKEN_SECRET,
        refresh_token_expires_in: process.env
            .REFRESH_TOKEN_EXPIRES_IN,
        reset_password_secret: process.env.RESET_PASS_TOKEN,
        reset_password_expires_in: process.env
            .RESET_PASS_TOKEN_EXPIRES_IN,
    },
    backend_url: process.env.BACKEND_URL,
};
