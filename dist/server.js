import app from "./app.js";
import config from "./config/index.js";
import prisma from "./lib/prisma.js";
import logger from "./utils/logger/logger.js";
import { UserService } from "./app/modules/user/user.service.js";
let server;
async function initializeDemoUser() {
    try {
        const demoUser = await UserService.createOrGetDemoUser();
        logger.info(`✅ Demo user initialized: ${demoUser.email}`);
        const demoAdmin = await UserService.createOrGetDemoAdmin();
        logger.info(`✅ Demo admin initialized: ${demoAdmin.email}`);
        return { demoUser, demoAdmin };
    }
    catch (error) {
        logger.error("❌ Failed to initialize demo user:", error.message);
        // Don't throw error, continue server startup
    }
}
async function main() {
    try {
        // 1. Connect to database
        await prisma.$connect();
        logger.info("🛢️  Database connected successfully");
        //  Create TTL Index for OTPs (Deletes document when expiresAt datetime is reached)
        await prisma.$runCommandRaw({
            createIndexes: "User", // Name of your MongoDB collection
            indexes: [
                {
                    key: { otpExpiresAt: 1 },
                    name: "otpExpiresAt_ttl_index",
                    expireAfterSeconds: 0, // 0 means it deletes exactly at the 'otpExpiresAt' timestamp
                },
                {
                    key: { passwordResetTokenExpiresAt: 1 },
                    name: "passwordResetTokenExpiresAt_ttl_index",
                    expireAfterSeconds: 0,
                },
            ],
        });
        logger.info("⏱️  TTL Indexes ensured");
        // 2. Initialize demo user
        await initializeDemoUser();
        // 3. Start HTTP server
        server = app.listen(config.port, () => {
            logger.info(`🚀 Server is running on port ${config.port}`);
        });
        // Handle server errors
        server.on("error", (error) => {
            if (error.code === "EADDRINUSE") {
                logger.error(`❌ Port ${config.port} is already in use`);
            }
            else {
                logger.error("❌ Server error:", error);
            }
            process.exit(1);
        });
    }
    catch (error) {
        logger.error("❌ Failed to start server:", error);
        process.exit(1);
    }
}
main();
// Graceful shutdown
const exitHandler = () => {
    if (server) {
        server.close(() => {
            logger.info("Server closed");
            process.exit(1);
        });
    }
    else {
        process.exit(1);
    }
};
const unexpectedErrorHandler = (error) => {
    logger.error(error);
    exitHandler();
};
process.on("uncaughtException", unexpectedErrorHandler);
process.on("unhandledRejection", unexpectedErrorHandler);
process.on("SIGTERM", () => {
    logger.info("SIGTERM received");
    if (server) {
        server.close();
    }
});
