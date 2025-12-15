import { Server } from "socket.io";

let io;
let users = new Map(); // store connected users

export function GET() {
  if (!io) {
    io = new Server(3001, {
      cors: {
        origin: "*",
      }
    });

    io.on("connection", socket => {
      console.log("User connected:", socket.id);

      // user joins with their info
      socket.on("user-join", (userData) => {
        console.log("User joined:", userData.name);
        
        // store user with socket id
        users.set(socket.id, {
          ...userData,
          socketId: socket.id
        });

        // send updated user list to everyone
        const userList = Array.from(users.values());
        io.emit("users-update", userList);
        
        socket.emit("join-confirmed", userData);
      });

      // drawing events
      socket.on("draw", (data) => {
        const user = users.get(socket.id);
        if (user) {
          socket.broadcast.emit("draw", {
            ...data,
            userId: user.id,
            userName: user.name
          });
        }
      });

      // cursor movement
      socket.on("cursor-move", (data) => {
        const user = users.get(socket.id);
        if (user) {
          socket.broadcast.emit("cursor-move", {
            ...data,
            userId: user.id,
            userName: user.name,
            socketId: socket.id
          });
        }
      });

      // clear canvas
      socket.on("clear-canvas", () => {
        const user = users.get(socket.id);
        if (user) {
          console.log("Canvas cleared by:", user.name);
          io.emit("clear-canvas", {
            userId: user.id,
            userName: user.name
          });
        }
      });

      // Handle user disconnect
      socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        
        const disconnectedUser = connectedUsers.get(socket.id);
        if (disconnectedUser) {
          console.log("User left:", disconnectedUser.name);
          
          // Remove user from connected users
          connectedUsers.delete(socket.id);
          
          // Broadcast updated user list
          const userList = Array.from(connectedUsers.values());
          io.emit("users-update", userList);
          
          // Notify others that this user's cursor should be removed
          socket.broadcast.emit("user-left", {
            userId: disconnectedUser.id,
            socketId: socket.id
          });
        }
      });

      // Handle manual user leave
      socket.on("user-leave", () => {
        const user = connectedUsers.get(socket.id);
        if (user) {
          console.log("User manually left:", user.name);
          
          connectedUsers.delete(socket.id);
          
          const userList = Array.from(connectedUsers.values());
          io.emit("users-update", userList);
          
          socket.broadcast.emit("user-left", {
            userId: user.id,
            socketId: socket.id
          });
        }
      });
    });
  }

  return new Response("Socket server running");
}
