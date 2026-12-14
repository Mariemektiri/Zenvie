// Turns an axios error into a sentence that can be shown to the user.
export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (!error) return "";
  const response = error.response;

  if (!response) {
    return error.code === "ERR_NETWORK"
      ? "Can't reach the server. Is the backend running?"
      : error.message || fallback;
  }

  const data = response.data;
  if (data?.message) return data.message;
  if (typeof data === "string" && data && !data.trim().startsWith("<")) return data;
  if (response.status >= 500) return "The server is not responding. Is the backend running?";
  return fallback;
};
