import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import socketHandler from './socketHandler.js';

export const initSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: 'http://localhost:5173',
            credentials: true
        },
        transports: ['websocket', 'polling']
    });

    io.use((socket, next) => {
        const token = socket.handshake.auth?.token;
        if (typeof token !== 'string' || !token) {
            return next(new Error('Authentication required'));
        }
        if (!process.env.JWT_SECRET) {
            return next(new Error('Socket authentication is not configured'));
        }
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            if (!decoded || typeof decoded !== 'object' || !decoded.userId) {
                return next(new Error('Invalid or expired token'));
            }
            socket.userId = decoded.userId.toString();
            next();
        } catch (err) {
            next(new Error('Invalid or expired token'));
        }
    });

    socketHandler(io);

    return io;
};
