import { NextFunction, Request, Response } from "express";
import config from "../../config/index.js";

const GlobalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);

  const isProd = config.env === "production";

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Something went wrong!",
    error: isProd
      ? undefined
      : {
          name: err?.name,
          message: err?.message,
          stack: err?.stack,
        },
  });
};

export default GlobalErrorHandler;
