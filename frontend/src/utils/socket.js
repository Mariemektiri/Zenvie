import { io } from "socket.io-client";
import { API_ORIGIN } from "./media";

// Connects to the backend's socket.io server (through the Vite proxy in
// development). The session cookie authenticates the connection.
export const createSocket = () =>
  io(API_ORIGIN || undefined, { withCredentials: true });
