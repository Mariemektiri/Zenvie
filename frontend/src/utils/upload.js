import newRequest from "./newRequest";

// Sends one file to the backend (stored in backend/uploads) and returns
// its URL, e.g. "/uploads/1718-ab12.jpg". Throws if the upload fails.
const upload = async (file) => {
  const data = new FormData();
  data.append("file", file);
  const res = await newRequest.post("/upload", data);
  return res.data.url;
};

export default upload;
