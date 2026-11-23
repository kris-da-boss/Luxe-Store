import axios from "axios";

// One shared Axios instance: every API call in the app will use this.
// The long timeout allows for Render's free tier waking up from sleep.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 60000,
});

export default api;
