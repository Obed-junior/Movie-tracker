declare global {
    namespace Express {
        interface Request {
            user?: { userId: number; userEmail: string; userName: string };
        }
    }
}
export {};