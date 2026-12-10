import mongoose from "mongoose";
import Workspace from "../models/Workspace.js";
import wsUserMap, { addUser, removeUser } from "../models/wsUserMap.js";

const canAccessWorkspace = async (workspaceId, userId) => {
    if (
        typeof workspaceId !== "string" ||
        !mongoose.Types.ObjectId.isValid(workspaceId) ||
        !mongoose.Types.ObjectId.isValid(userId)
    ) {
        return false;
    }
    const exists = await Workspace.exists({
        _id: workspaceId,
        $or: [{ createdBy: userId }, { "members.user": userId }],
    });
    return Boolean(exists);
};

const getUsersByWorkspace = (workspaceId) => {
    const targetId = String(workspaceId);
    const users = new Map();
    for (const data of wsUserMap.values()) {
        if (data.workspaceId === targetId) {
            users.set(data.userId, { userId: data.userId });
        }
    }
    return [...users.values()];
};

const workspaceHandler = (io) => {
    const publishActiveUsers = (workspaceId) => {
        io.to(`workspace:${workspaceId}`).emit("workspace:active-users", {
            workspaceId: String(workspaceId),
            activeUsers: getUsersByWorkspace(workspaceId),
        });
    };

    const joinRoom = async (socket, userId, workspaceId) => {
        const normalizedId = typeof workspaceId === "string" ? workspaceId.trim() : "";
        if (!(await canAccessWorkspace(normalizedId, userId))) {
            throw new Error("You do not have access to this workspace.");
        }

        const previousWorkspace = wsUserMap.get(socket.id)?.workspaceId;
        if (previousWorkspace && previousWorkspace !== normalizedId) {
            await leaveRoom(socket, previousWorkspace);
        }

        const room = `workspace:${normalizedId}`;
        const alreadyJoined = socket.rooms.has(room);
        await socket.join(room);
        addUser(userId, socket.id, normalizedId);

        if (!alreadyJoined) {
            socket.to(room).emit("workspace:user_joined", {
                userId: String(userId),
                timestamp: new Date().toISOString(),
            });
        }
        publishActiveUsers(normalizedId);
        return { workspaceId: normalizedId, activeUsers: getUsersByWorkspace(normalizedId) };
    };

    const leaveRoom = async (socket, workspaceId) => {
        const normalizedId = typeof workspaceId === "string" ? workspaceId.trim() : "";
        if (!mongoose.Types.ObjectId.isValid(normalizedId)) {
            throw new Error("Invalid workspace ID.");
        }

        const room = `workspace:${normalizedId}`;
        if (!socket.rooms.has(room)) {
            return { workspaceId: normalizedId, activeUsers: getUsersByWorkspace(normalizedId) };
        }

        await socket.leave(room);
        const currentUser = wsUserMap.get(socket.id);
        if (currentUser?.workspaceId === normalizedId) {
            removeUser(socket.id);
        }
        socket.to(room).emit("workspace:user_left", {
            userId: socket.userId,
            timestamp: new Date().toISOString(),
        });
        publishActiveUsers(normalizedId);
        return { workspaceId: normalizedId, activeUsers: getUsersByWorkspace(normalizedId) };
    };

    const broadcast = async (socket, userId, workspaceId, message) => {
        const normalizedId = typeof workspaceId === "string" ? workspaceId.trim() : "";
        const room = `workspace:${normalizedId}`;
        if (!socket.rooms.has(room)) {
            throw new Error("Join this workspace before sending a message.");
        }
        if (!(await canAccessWorkspace(normalizedId, userId))) {
            await leaveRoom(socket, normalizedId);
            throw new Error("You do not have access to this workspace.");
        }
        if (typeof message !== "string" || !message.trim()) {
            throw new Error("Message cannot be empty.");
        }

        socket.to(room).emit("workspace:message", {
            userId: String(userId),
            message: message.trim(),
            timestamp: new Date().toISOString(),
        });
    };

    const cleanupSocket = (socket) => {
        const currentUser = removeUser(socket.id);
        if (!currentUser) return;

        const room = `workspace:${currentUser.workspaceId}`;
        socket.to(room).emit("workspace:user_left", {
            userId: currentUser.userId,
            timestamp: new Date().toISOString(),
        });
        publishActiveUsers(currentUser.workspaceId);
    };

    return { joinRoom, leaveRoom, broadcast, cleanupSocket };
};

export default workspaceHandler;