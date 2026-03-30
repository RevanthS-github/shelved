// In development, React proxy handles this (localhost:4000)
// In production (Vercel), this points to your Render backend URL
const API_BASE = process.env.REACT_APP_API_URL || "";

export default API_BASE;
