import { NextFunction, Request, Response } from "express";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { ZodError } from "zod";
import config from "../../config/index.js";
import handleClientError from "../../errors/handleClientError.js";
import handleZodError from "../../errors/handleZodError.js";

const GlobalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);

  const isProd = config.env === "production";
  let statusCode = err?.statusCode || 500;
  let message = err?.message || "Something went wrong!";
  let errorMessages: Array<{ path: string | number; message: string }> = [];

  if (err instanceof ZodError) {
    const simplifiedError = handleZodError(err);
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorMessages = simplifiedError.errorMessages;
  } else if (err instanceof PrismaClientKnownRequestError) {
    const simplifiedError = handleClientError(err);
    statusCode = simplifiedError.statusCode;
    message = simplifiedError.message;
    errorMessages = simplifiedError.errorMessages;
  }

  res.status(statusCode).json({
    success: false,
    message,
    errorMessages,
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
