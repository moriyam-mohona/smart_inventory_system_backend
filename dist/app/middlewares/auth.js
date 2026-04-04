import config from "../../config/index.js";
import ApiError from "../../errors/apiError.js";
import prisma from "../../lib/prisma.js";
import { jwtHelpers } from "../../utils/jwtHelpers.js";
const auth = (...roles) => {
    return async (req, res, next) => {
        try {
            const authorization = req.headers.authorization;
            if (!authorization) {
                throw new ApiError(401, "You are not authorized!!");
            }
            const [scheme, token] = authorization.split(" ");
            const resolvedToken = scheme === "Bearer" ? token : authorization;
            if (!resolvedToken) {
                throw new ApiError(401, "Invalid authorization format");
            }
            const verifiedUser = jwtHelpers.verifyToken(resolvedToken, config.jwt.jwt_secret);
            const currentUser = await prisma.user.findUnique({
                where: { id: String(verifiedUser.userId) },
                select: {
                    id: true,
                    role: true,
                    isActive: true,
                    isDeleted: true,
                },
            });
            if (!currentUser || !currentUser.isActive || currentUser.isDeleted) {
                throw new ApiError(401, "Your account is no longer active");
            }
            if (roles.length && !roles.includes(currentUser.role)) {
                throw new ApiError(401, "Forbidden!");
            }
            req.user = {
                ...verifiedUser,
                role: currentUser.role,
            };
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
export default auth;
