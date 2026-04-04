import fs from "fs";
import path from "path";
import { createLogger, format, transports } from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
const isVercel = process.env.VERCEL === "1";
const enableFileLogging = process.env.ENABLE_FILE_LOGGING === "true" && !isVercel;
const logDir = path.join(process.cwd(), "logs");
// Function to format the log output
const logFormat = format.combine(format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), format.errors({ stack: true }), format.splat(), format.colorize(), format.printf(({ timestamp, level, message, stack }) => {
    return `${timestamp} [${level}] ${message} ${stack || ""}`;
}));
const fileFormat = format.combine(format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), format.errors({ stack: true }), format.splat(), format.json());
const loggerTransports = [
    new transports.Console({
        format: logFormat,
    }),
];
if (enableFileLogging) {
    try {
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }
        loggerTransports.push(new DailyRotateFile({
            filename: path.join(logDir, "info-%DATE%.log"),
            datePattern: "YYYY-MM-DD", // rotate daily
            level: "info",
            zippedArchive: false,
            maxFiles: "14d", // keep last 14 days
            utc: true,
        }));
        loggerTransports.push(new DailyRotateFile({
            filename: path.join(logDir, "error-%DATE%.log"),
            datePattern: "YYYY-MM-DD",
            level: "error",
            maxFiles: "30d",
            zippedArchive: true,
            utc: true,
        }));
    }
    catch (error) {
        console.warn("File logging disabled due to transport initialization error", error);
    }
}
const logger = createLogger({
    level: "info",
    format: fileFormat,
    defaultMeta: { service: process.env.SERVICE_NAME || "default-service-name" },
    transports: loggerTransports,
    exitOnError: false,
});
export default logger;
