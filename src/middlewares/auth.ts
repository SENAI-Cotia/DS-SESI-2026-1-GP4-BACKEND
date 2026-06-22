import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "sesisenai";


interface JWTPayload {
    userId: number,
    role: string,
    name: string

}

declare global {
    namespace Express {
        interface Request {
            user?: JWTPayload
        }
    }
}

export function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({
            error: "Token não fornecido"
        });
    }
    const token = authHeader.split(" ")[1];
    try {
        const tokenDecodificado = jwt.verify(token, JWT_SECRET) as JWTPayload;
        req.user = tokenDecodificado
        next();
    } catch {
        return res.status(401).json({
            error: "Token inválido"
        });
    }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
    if (req.user?.role.toLocaleLowerCase() !== "admin") {
        return res.status(403).json({ error: "Apenas admins podem acessar esse recurso" })
    }

    next()
}