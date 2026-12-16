import  db from "../config/db";
import { User } from "../types/user";


export function createUser(email: string, username: string, password: string): number | bigint {
    const stmt = db.prepare(`INSERT INTO users (email, username, password) VALUES (?, ?, ?)`);
    const info = stmt.run(email, username, password);
    return info.lastInsertRowid;
}

export function findUserByEmail(email: string): User | undefined {
    const stmt = db.prepare(`SELECT * FROM users WHERE email = ?`);
    const info = stmt.get(email);
    return info as User;
}

export function findUserByUsername(username: string): User | undefined {
    const stmt = db.prepare(`SELECT * FROM users WHERE username = ?`);
    const info = stmt.get(username);
    return info as User;
}

export function editUser( display_name: string, userId: number,): boolean {
    const stmt = db.prepare(`UPDATE users SET display_name = ? WHERE id = ?`);
    const info = stmt.run(display_name, userId);
     return info.changes > 0;
}