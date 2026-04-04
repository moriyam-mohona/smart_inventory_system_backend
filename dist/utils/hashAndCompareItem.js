import * as bcrypt from "bcryptjs";
import config from "../config/index.js";
export const hashItem = async (item) => {
    const saltRounds = Number(config.password_salt || 12);
    return await bcrypt.hash(item, saltRounds);
};
export const compareItem = async (item, hashedItem) => {
    return await bcrypt.compare(item, hashedItem);
};
