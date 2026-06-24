const token = localStorage.getItem("authorization");
console.log("🔑 Current token in localStorage:", token);

if (!token || token === "null" || token === "undefined") {
  console.warn("⚠️ No valid token found in localStorage! Connection will fail with 'jwt malformed'.");
}

const clientIo = io("http://localhost:5000", {
  auth: {
    authorization: `Bearer ${token}`
  }
});

clientIo.emit("hi", {
  id: localStorage.getItem("socketId")
});

clientIo.on("connect", () => {
  console.log("✅ Socket connected successfully!");
});

clientIo.on("connect_error", (error) => {
  console.error("❌ Socket connection error:", error.message);
});