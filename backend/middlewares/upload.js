const fs = require("fs");
const multer = require("multer");
const path = require("path");

const UPLOAD_DIR = "uploads";
const ALLOWED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg"];
const ALLOWED_MIME_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

// Ensure the upload directory exists before Multer ever tries to write to it —
// don't rely on a developer remembering to create it manually.
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

function fileFilter(req, file, cb) {
   console.log("Original name:", file.originalname);
  console.log("MIME type:", file.mimetype);
  const ext = path.extname(file.originalname).toLowerCase();
  const extensionAllowed = ALLOWED_EXTENSIONS.includes(ext);
  const mimeTypeAllowed = ALLOWED_MIME_TYPES.includes(file.mimetype);

  if (extensionAllowed && mimeTypeAllowed) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${ext} (${file.mimetype})`), false);
  }
}

// Note: Multer can throw errors (file too large, unexpected field, too many
// files) BEFORE our route handler ever runs — these currently fall through to
// Express's default error handler rather than our controller's try/catch.
// A centralized Express error-handling middleware to catch MulterError
// specifically (and return a clean 400 instead of Express's default HTML
// error page) is planned for a later milestone — acceptable for now since
// M4's scope is file upload itself, not general error-handling architecture.
const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter,
});

module.exports = upload;