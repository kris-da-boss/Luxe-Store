// Turns a failed request into a short message a customer can understand
export default function getErrorMessage(err) {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === "ECONNABORTED") return "The server is taking too long to respond.";
  return "We could not reach the server.";
}
