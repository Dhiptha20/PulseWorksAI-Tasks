const wsUserMap = new Map();

export const addUser = (userId, socketId, workspaceId) => {
    wsUserMap.set(socketId, {
        userId: String(userId),
        socketId,
        workspaceId: String(workspaceId)
    });
};

export const removeUser = (socketId) => {
    const user = wsUserMap.get(socketId);
    wsUserMap.delete(socketId);
    return user;
};

export default wsUserMap;
