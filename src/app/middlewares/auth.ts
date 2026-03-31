import { NextFunction, Request, Response } from "express";
import config from "../../config/index.js";
import ApiError from "../../errors/apiError.js";
import { jwtHelpers } from "../../utils/jwtHelpers.js";

const auth = (...roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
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

      const verifiedUser = jwtHelpers.verifyToken(
        resolvedToken,
        config.jwt.jwt_secret,
      );

      if (roles.length && !roles.includes(verifiedUser.role)) {
        throw new ApiError(401, "Forbidden!");
      }

      req.user = verifiedUser;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
