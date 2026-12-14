import axios from "axios";
import { getCurrentUser, setCurrentUser } from "./auth";
import { API_URL } from "./media";

const newRequest = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// When the session cookie is missing or expired, forget the stored user so
// the interface shows the logged-out state instead of failing silently.
newRequest.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getCurrentUser()) setCurrentUser(null);
    return Promise.reject(error);
  }
);

export default newRequest;
