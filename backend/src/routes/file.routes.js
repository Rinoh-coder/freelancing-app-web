import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { deleteFile, registerFile, uploadFile, uploadPortfolioEvidence } from '../controllers/file.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { fileSchemas } from '../validators/file.validators.js';

export const fileRouter = Router();

fileRouter.use(requireAuth);

const avatarDir = path.join(process.cwd(), 'uploads', 'avatars');
fs.mkdirSync(avatarDir, { recursive: true });

const portfolioDir = path.join(process.cwd(), 'uploads', 'portfolio');
fs.mkdirSync(portfolioDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, avatarDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '';
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
      cb(null, safeName);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype?.startsWith('image/')) {
      cb(null, true);
      return;
    }
    cb(new Error('Seules les images sont autorisees.'));
  },
});

const portfolioUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, portfolioDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || '';
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
      cb(null, safeName);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype?.startsWith('image/') || file.mimetype?.startsWith('video/')) {
      cb(null, true);
      return;
    }
    cb(new Error('Seules les images ou videos sont autorisees.'));
  },
});

fileRouter.post('/upload', upload.single('file'), asyncHandler(uploadFile));
fileRouter.post('/portfolio-upload', portfolioUpload.single('file'), asyncHandler(uploadPortfolioEvidence));
fileRouter.post('/', validateBody(fileSchemas.upload), asyncHandler(registerFile));
fileRouter.delete('/:id', asyncHandler(deleteFile));
