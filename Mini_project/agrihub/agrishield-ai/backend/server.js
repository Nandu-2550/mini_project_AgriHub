const path = require("path");
const dotenv = require("dotenv");
const envPath = path.resolve(__dirname, "../.env");
const envResult = dotenv.config({ path: envPath, override: true });
if (envResult.error) {
  console.warn("[DEBUG] Failed to load root .env:", envResult.error);
} else {
  console.log("[DEBUG] Loaded env from", envPath);
}
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

const FRONTEND_URL = process.env.FRONTEND_URL || "https://agrihub-blue.vercel.app";
const corsOrigins = [
  FRONTEND_URL,
  "https://agrihub-blue.vercel.app",
  "http://localhost:5173",
  "http://localhost:5176",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5176",
  "http://localhost:3000",
  "http://127.0.0.1:3000"
];

const checkOrigin = (origin) => {
  if (!origin) return true;
  if (corsOrigins.includes(origin)) return true;
  // Allow any local network IP / dev host (10.x.x.x, 192.168.x.x, 172.16-31.x.x, localhost)
  if (/^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)(:\d+)?$/.test(origin)) {
    return true;
  }
  return false;
};

const corsOptions = {
  origin: function (origin, callback) {
    if (checkOrigin(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  maxAge: 86400 // Cache CORS preflight OPTIONS for 24h to eliminate duplicate round-trips
};

// CORS for Express
app.use(cors(corsOptions));

app.options("*", cors(corsOptions));

app.use(express.json({ limit: "2mb" }));

// Init Socket.io
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      callback(null, checkOrigin(origin));
    },
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Pass io to request object for use in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

io.on("connection", (socket) => {
  console.log("New client connected", socket.id);
  socket.on("disconnect", () => {
    console.log("Client disconnected", socket.id);
  });
});

// Basic root route handler
app.get('/', (req, res) => res.send('AgriHub Backend API is running...'));

// Health & Database status endpoint
app.get('/api/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const stateIndex = mongoose.connection.readyState;
  res.json({
    status: 'ok',
    database: states[stateIndex] || 'unknown',
    connected: stateIndex === 1,
    time: new Date().toISOString()
  });
});

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/jobs", require("./routes/jobs"));
app.use("/api/equipment", require("./routes/equipment"));
app.use("/api/weather", require("./routes/weather"));
app.use('/api/diagnose', require('./routes/diagnose'));
app.use('/api/diagnose/gemini', require('./routes/diagnoseGemini'));
app.use('/api/crops', require('./routes/crops'));
app.use('/api/schemes', require('./routes/schemes'));
app.use('/api/loans', require('./routes/loans'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/translate', require('./routes/translate'));
app.use('/api/tts', require('./routes/tts'));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
