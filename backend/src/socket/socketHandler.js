import workspaceHandler from "./workspaceHandler.js";

const socketHandler = (io) => {
    const workspaces = workspaceHandler(io);
    const reportWorkspaceError = (socket, acknowledgement, error) => {
        const message = error.message || "Workspace socket request failed.";
        socket.emit("workspace:error", { message });
        if (typeof acknowledgement === "function") {
            acknowledgement({ error: message });
        }
    };

    io.on("connection", (socket) => {
        socket.on("workspace:join", async (workspaceId, acknowledgement) => {
            try {
                const result = await workspaces.joinRoom(socket, socket.userId, workspaceId);
                if (typeof acknowledgement === "function") {
                    acknowledgement({ ok: true, ...result });
                }
            } catch (error) {
                reportWorkspaceError(socket, acknowledgement, error);
            }
        });

        socket.on("workspace:leave", async (workspaceId, acknowledgement) => {
            try {
                const result = await workspaces.leaveRoom(socket, workspaceId);
                if (typeof acknowledgement === "function") {
                    acknowledgement({ ok: true, ...result });
                }
            } catch (error) {
                reportWorkspaceError(socket, acknowledgement, error);
            }
        });

        socket.on("workspace:message", async (payload, acknowledgement) => {
            try {
                if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
                    throw new Error("Invalid workspace message.");
                }
                await workspaces.broadcast(
                    socket,
                    socket.userId,
                    payload.workspaceId,
                    payload.message,
                );
                if (typeof acknowledgement === "function") {
                    acknowledgement({ ok: true });
                }
            } catch (error) {
                reportWorkspaceError(socket, acknowledgement, error);
            }
        });

        socket.on("disconnecting", () => {
            workspaces.cleanupSocket(socket);
        });

        socket.on("send_message", (data, acknowledgement) => {
            const result = { response: "Message received successfully", data };
            socket.emit("receive_message", result);
            if (typeof acknowledgement === "function") {
                acknowledgement({ ok: true, ...result });
            }
        });

        socket.on("disconnect", (reason) => {
            console.log("Socket disconnected:", socket.id, reason);
        });
    });
};

export default socketHandler;