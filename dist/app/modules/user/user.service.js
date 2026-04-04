import prisma from "../../../lib/prisma.js";
import ApiError from "../../../errors/apiError.js";
import { compareItem, hashItem } from "../../../utils/hashAndCompareItem.js";
import { jwtHelpers } from "../../../utils/jwtHelpers.js";
import config from "../../../config/index.js";
import { generateOTP } from "../../../utils/generateOtp.js";
import emailSender from "../../../helpers/email_sender/emailSender.js";
import { otpEmail } from "../../../shared/emails/otpEmail.js";
import { accountApprovedEmail } from "../../../shared/emails/accountApprovedEmail.js";
import { managerAccountCreatedEmail } from "../../../shared/emails/managerAccountCreatedEmail.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";
const getAllUsers = async () => {
    return await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            isDeleted: true,
            isApproved: true,
            isOtpVerified: true,
            deletedAt: true,
            createdAt: true,
            updatedAt: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};
const generateUserAuthTokens = (user) => {
    const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
    };
    const accessToken = jwtHelpers.generateToken(tokenPayload, config.jwt.jwt_secret, config.jwt.expires_in);
    const refreshToken = jwtHelpers.generateToken(tokenPayload, config.jwt.refresh_token_secret, config.jwt.refresh_token_expires_in);
    return { accessToken, refreshToken };
};
const formatUserResponse = (user) => {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        isDeleted: user.isDeleted ?? false,
        isApproved: user.isApproved,
        isOtpVerified: user.isOtpVerified,
        deletedAt: user.deletedAt ?? null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
};
const logUserActivity = async (payload) => {
    await createActivityLog({
        action: payload.action,
        message: payload.message,
        entityType: "User",
        entityId: payload.entityId,
        userId: payload.userId,
        metadata: payload.metadata,
    });
};
const signup = async (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }
    const passwordHash = await hashItem(payload.password);
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    const user = await prisma.user.create({
        data: {
            name: payload.name,
            email: normalizedEmail,
            passwordHash,
            role: "MANAGER",
            isDeleted: false,
            otpCode: otp,
            otpExpiresAt,
            isOtpVerified: false,
            isApproved: false,
        },
    });
    await logUserActivity({
        action: "USER_CREATED",
        message: `New user joined: ${user.name} (${user.email})`,
        entityId: user.id,
        userId: user.id,
        metadata: {
            source: "self-signup",
            role: user.role,
        },
    });
    // Send OTP email
    try {
        await emailSender("Verify Your Account - Smart Inventory", normalizedEmail, otpEmail(otp));
    }
    catch (error) {
        console.error("Failed to send OTP email:", error);
        // Don't throw error here, user was created successfully
    }
    return {
        message: "Account created successfully. Please verify your email with the OTP sent to your email address.",
        email: normalizedEmail,
        expiresIn: "10 minutes",
    };
};
const verifySignupOtp = async (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    if (user.isOtpVerified) {
        throw new ApiError(400, "Account is already verified");
    }
    if (!user.otpCode || !user.otpExpiresAt) {
        throw new ApiError(400, "OTP not found for this user");
    }
    if (new Date() > user.otpExpiresAt) {
        throw new ApiError(400, "OTP has expired. Please request a new one.");
    }
    if (user.otpCode !== payload.otp) {
        throw new ApiError(400, "Invalid OTP");
    }
    const updatedUser = await prisma.user.update({
        where: { email: normalizedEmail },
        data: {
            isOtpVerified: true,
            otpCode: null,
            otpExpiresAt: null,
        },
    });
    await logUserActivity({
        action: "USER_VERIFIED",
        message: `User verified email: ${updatedUser.name} (${updatedUser.email})`,
        entityId: updatedUser.id,
        userId: updatedUser.id,
        metadata: {
            email: updatedUser.email,
        },
    });
    return {
        message: "Email verified successfully. Your account is pending admin approval.",
        email: updatedUser.email,
        status: "PENDING_APPROVAL",
    };
};
const approveUser = async (userId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    if (!user.isOtpVerified) {
        throw new ApiError(400, "User email is not verified");
    }
    if (user.isApproved) {
        throw new ApiError(400, "User is already approved");
    }
    const approvedUser = await prisma.user.update({
        where: { id: userId },
        data: {
            isApproved: true,
        },
    });
    try {
        await emailSender("Your Account Has Been Approved - Smart Inventory", approvedUser.email, accountApprovedEmail(approvedUser.name));
    }
    catch (error) {
        console.error("Failed to send account approval email:", error);
    }
    return {
        message: "User approved successfully",
        user: formatUserResponse(approvedUser),
    };
};
const createManagerByAdmin = async (payload, adminId) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }
    const passwordHash = await hashItem(payload.password);
    const manager = await prisma.user.create({
        data: {
            name: payload.name,
            email: normalizedEmail,
            passwordHash,
            role: "MANAGER",
            isActive: true,
            isDeleted: false,
            isOtpVerified: true,
            isApproved: true,
        },
    });
    await logUserActivity({
        action: "USER_CREATED",
        message: `New user account created by admin: ${manager.name} (${manager.email})`,
        entityId: manager.id,
        userId: adminId,
        metadata: {
            source: "admin-created",
            role: manager.role,
        },
    });
    try {
        await emailSender("Your Manager Account Is Ready - Smart Inventory", normalizedEmail, managerAccountCreatedEmail(manager.name));
    }
    catch (error) {
        console.error("Failed to send manager creation email:", error);
    }
    return {
        message: "Manager account created successfully",
        user: formatUserResponse(manager),
    };
};
const restrictUser = async (userId, adminId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    if (user.role === "ADMIN") {
        throw new ApiError(400, "Admin users cannot be restricted");
    }
    if (user.isDeleted) {
        throw new ApiError(400, "Deleted user cannot be restricted");
    }
    const nextIsActive = !user.isActive;
    const actionLabel = nextIsActive ? "unrestricted" : "restricted";
    const logAction = nextIsActive ? "USER_UNRESTRICTED" : "USER_RESTRICTED";
    const restrictedUser = await prisma.user.update({
        where: { id: userId },
        data: {
            isActive: nextIsActive,
        },
    });
    await logUserActivity({
        action: logAction,
        message: `User ${actionLabel}: ${restrictedUser.name} (${restrictedUser.email})`,
        entityId: restrictedUser.id,
        userId: adminId,
        metadata: {
            performedBy: adminId,
            userEmail: restrictedUser.email,
        },
    });
    return {
        message: `User ${actionLabel} successfully`,
        user: formatUserResponse(restrictedUser),
    };
};
const deleteUser = async (userId, deletedById) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    if (user.role === "ADMIN") {
        throw new ApiError(400, "Admin users cannot be deleted");
    }
    if (user.isDeleted) {
        throw new ApiError(400, "User is already deleted");
    }
    const deletedUser = await prisma.user.update({
        where: { id: userId },
        data: {
            isActive: false,
            isDeleted: true,
            deletedAt: new Date(),
        },
    });
    await logUserActivity({
        action: "USER_DELETED",
        message: `User deleted: ${deletedUser.name} (${deletedUser.email})`,
        entityId: deletedUser.id,
        userId: deletedById,
        metadata: {
            deletedById,
            role: deletedUser.role,
        },
    });
    return {
        message: "User deleted successfully",
        user: formatUserResponse(deletedUser),
    };
};
const getManagerDetails = async (managerId) => {
    const manager = await prisma.user.findUnique({
        where: { id: managerId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            isDeleted: true,
            isApproved: true,
            isOtpVerified: true,
            deletedAt: true,
            createdAt: true,
            updatedAt: true,
            categories: {
                include: {
                    _count: {
                        select: {
                            products: true,
                        },
                    },
                },
            },
            products: {
                include: {
                    category: true,
                },
            },
            orders: {
                include: {
                    items: {
                        include: {
                            product: {
                                select: {
                                    id: true,
                                    name: true,
                                    sku: true,
                                    price: true,
                                    stockQuantity: true,
                                    status: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
            },
            logs: {
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
    });
    if (!manager) {
        throw new ApiError(404, "Manager not found");
    }
    if (manager.role !== "MANAGER") {
        throw new ApiError(400, "Requested user is not a manager");
    }
    const managerOrders = manager.orders;
    const managerProducts = manager.products;
    const totalOrders = managerOrders.length;
    const totalSales = managerOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    const totalProducts = managerProducts.length;
    const activeProducts = managerProducts.filter((product) => product.isActive).length;
    const lowStockProducts = managerProducts.filter((product) => product.stockQuantity > 0 &&
        product.stockQuantity <= product.minStockThreshold).length;
    const outOfStockProducts = managerProducts.filter((product) => product.stockQuantity <= 0 || product.status === "OUT_OF_STOCK").length;
    const totalStockUnits = managerProducts.reduce((sum, product) => sum + product.stockQuantity, 0);
    return {
        manager: {
            id: manager.id,
            name: manager.name,
            email: manager.email,
            role: manager.role,
            isActive: manager.isActive,
            isDeleted: manager.isDeleted,
            isApproved: manager.isApproved,
            isOtpVerified: manager.isOtpVerified,
            deletedAt: manager.deletedAt,
            createdAt: manager.createdAt,
            updatedAt: manager.updatedAt,
        },
        summary: {
            totalCategories: manager.categories.length,
            totalProducts,
            activeProducts,
            lowStockProducts,
            outOfStockProducts,
            totalOrders,
            totalSales,
            totalStockUnits,
        },
        categories: manager.categories,
        products: manager.products,
        orders: manager.orders,
        activityLogs: manager.logs,
    };
};
const createAccountByManager = async (managerId, payload) => {
    // Verify that the requestor is a manager
    const manager = await prisma.user.findUnique({
        where: { id: managerId },
    });
    if (!manager || manager.role !== "MANAGER") {
        throw new ApiError(403, "Only managers can create accounts");
    }
    const normalizedEmail = payload.email.trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }
    const passwordHash = await hashItem(payload.password);
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    const user = await prisma.user.create({
        data: {
            name: payload.name,
            email: normalizedEmail,
            passwordHash,
            role: "MANAGER",
            otpCode: otp,
            otpExpiresAt,
            isOtpVerified: false,
            isApproved: false,
        },
    });
    await logUserActivity({
        action: "USER_CREATED",
        message: `New user account created by manager: ${user.name} (${user.email})`,
        entityId: user.id,
        userId: managerId,
        metadata: {
            source: "manager-created",
            role: user.role,
            createdById: managerId,
        },
    });
    // Send OTP email
    try {
        await emailSender("Verify Your Account - Smart Inventory", normalizedEmail, otpEmail(otp));
    }
    catch (error) {
        console.error("Failed to send OTP email:", error);
    }
    return {
        message: "Account created successfully. OTP has been sent to the user's email.",
        email: normalizedEmail,
        userId: user.id,
        expiresIn: "10 minutes",
    };
};
const login = async (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }
    if (user.isDeleted) {
        throw new ApiError(403, "This account has been deleted");
    }
    if (!user.isActive) {
        throw new ApiError(403, "This account is deactivated");
    }
    if (!user.isOtpVerified) {
        throw new ApiError(403, "Please verify your email with OTP before login");
    }
    if (!user.isApproved) {
        throw new ApiError(403, "Your account is pending admin approval");
    }
    const isPasswordMatched = await compareItem(payload.password, user.passwordHash);
    if (!isPasswordMatched) {
        throw new ApiError(401, "Invalid email or password");
    }
    const { accessToken, refreshToken } = generateUserAuthTokens(user);
    const safeUser = formatUserResponse(user);
    return {
        accessToken,
        refreshToken,
        user: safeUser,
    };
};
const refreshToken = async (payload) => {
    const decoded = jwtHelpers.verifyToken(payload.refreshToken, config.jwt.refresh_token_secret);
    const user = await prisma.user.findUnique({
        where: { id: String(decoded.userId) },
        select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
            isDeleted: true,
        },
    });
    if (!user || !user.isActive || user.isDeleted) {
        throw new ApiError(401, "Invalid refresh token");
    }
    const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
    };
    return {
        accessToken: jwtHelpers.generateToken(tokenPayload, config.jwt.jwt_secret, config.jwt.expires_in),
    };
};
const forgotPassword = async (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await prisma.user.update({
        where: { email: normalizedEmail },
        data: {
            otpCode: otp,
            otpExpiresAt,
        },
    });
    // Send OTP email
    try {
        await emailSender("Password Reset - Smart Inventory", normalizedEmail, otpEmail(otp));
    }
    catch (error) {
        console.error("Failed to send OTP email:", error);
    }
    return {
        message: "OTP has been sent to your email address",
        email: normalizedEmail,
        expiresIn: "10 minutes",
    };
};
const verifyForgotPasswordOtp = async (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    if (!user.otpCode || !user.otpExpiresAt) {
        throw new ApiError(400, "No OTP found for password reset");
    }
    if (new Date() > user.otpExpiresAt) {
        throw new ApiError(400, "OTP has expired. Please request a new one.");
    }
    if (user.otpCode !== payload.otp) {
        throw new ApiError(400, "Invalid OTP");
    }
    const resetToken = jwtHelpers.generateToken({ userId: user.id, email: user.email }, config.jwt.reset_password_secret, config.jwt.reset_password_expires_in);
    // Clear OTP after successful verification
    await prisma.user.update({
        where: { email: normalizedEmail },
        data: {
            otpCode: null,
            otpExpiresAt: null,
        },
    });
    return {
        resetToken,
        message: "OTP verified successfully. You can now reset your password.",
    };
};
const resetPassword = async (payload) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    try {
        const decoded = jwtHelpers.verifyToken(payload.resetToken, config.jwt.reset_password_secret);
        if (decoded.email !== normalizedEmail) {
            throw new ApiError(400, "Invalid reset token for this email");
        }
    }
    catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new ApiError(400, "Reset token has expired");
        }
        if (error.statusCode && error.statusCode === 400) {
            throw error;
        }
        throw new ApiError(400, "Invalid reset token");
    }
    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    const newPasswordHash = await hashItem(payload.newPassword);
    await prisma.user.update({
        where: { email: normalizedEmail },
        data: {
            passwordHash: newPasswordHash,
        },
    });
    return {
        message: "Password reset successfully. You can now login with your new password.",
    };
};
const demoLogin = async () => {
    const demoEmail = process.env.DEMO_USER_EMAIL;
    const demoPassword = process.env.DEMO_USER_PASSWORD;
    if (!demoEmail || !demoPassword) {
        throw new ApiError(500, "Demo credentials are not configured in environment variables");
    }
    return login({
        email: demoEmail,
        password: demoPassword,
    });
};
const getMyProfile = async (userId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            isDeleted: true,
            isApproved: true,
            isOtpVerified: true,
            deletedAt: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    if (!user) {
        throw new ApiError(404, "User not found");
    }
    return user;
};
const createOrGetDemoUser = async () => {
    const demoEmail = process.env.DEMO_USER_EMAIL || "demo@inventory.com";
    const demoPassword = process.env.DEMO_USER_PASSWORD || "Demo@12345";
    const demoName = "Demo Manager";
    return createOrGetDemoAccount({
        email: demoEmail,
        password: demoPassword,
        name: demoName,
        role: "MANAGER",
    });
};
const createOrGetDemoAdmin = async () => {
    const demoEmail = process.env.DEMO_ADMIN_EMAIL || "demo.admin@inventory.com";
    const demoPassword = process.env.DEMO_ADMIN_PASSWORD || "Admin@12345";
    const demoName = "Demo Admin";
    return createOrGetDemoAccount({
        email: demoEmail,
        password: demoPassword,
        name: demoName,
        role: "ADMIN",
    });
};
const createOrGetDemoAccount = async (params) => {
    const normalizedEmail = params.email.trim().toLowerCase();
    let demoUser = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!demoUser) {
        const passwordHash = await hashItem(params.password);
        demoUser = await prisma.user.create({
            data: {
                name: params.name,
                email: normalizedEmail,
                passwordHash,
                role: params.role,
                isDeleted: false,
                isOtpVerified: true,
                isApproved: true,
                isActive: true,
            },
        });
    }
    return demoUser;
};
export const UserService = {
    getAllUsers,
    signup,
    verifySignupOtp,
    approveUser,
    createManagerByAdmin,
    createAccountByManager,
    restrictUser,
    deleteUser,
    getManagerDetails,
    login,
    refreshToken,
    forgotPassword,
    verifyForgotPasswordOtp,
    resetPassword,
    demoLogin,
    getMyProfile,
    createOrGetDemoUser,
    createOrGetDemoAdmin,
};
