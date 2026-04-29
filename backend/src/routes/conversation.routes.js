import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import {
  addConversationParticipant,
  attachMessageFiles,
  createConversation,
  deleteConversation,
  createMessage,
  deleteMessage,
  downloadMessageAttachment,
  getConversationById,
  listConversationMessages,
  listConversations,
  markConversationRead,
  removeConversationParticipant,
  streamConversationEvents,
  toggleMessageReaction,
  reportConversation,
  listMissionProposals,
  createMissionProposal,
  acceptMissionProposal,
  updateMessage,
} from '../controllers/conversation.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { conversationSchemas } from '../validators/conversation.validators.js';

export const conversationRouter = Router();
export const messageRouter = Router();

const messageFilesDir = path.join(process.cwd(), 'private_uploads', 'message-files');
fs.mkdirSync(messageFilesDir, { recursive: true });

const messageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, messageFilesDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '') || '';
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
      cb(null, safeName);
    },
  }),
  // Large temporary ceiling while we transition to true P2P signaling.
  limits: { fileSize: 1024 * 1024 * 1024 },
});

conversationRouter.get('/stream', asyncHandler(streamConversationEvents));
conversationRouter.use(requireAuth);
messageRouter.use(requireAuth);

conversationRouter.get('/', asyncHandler(listConversations));
conversationRouter.post('/', validateBody(conversationSchemas.createConversation), asyncHandler(createConversation));
conversationRouter.get('/:id', asyncHandler(getConversationById));
conversationRouter.delete('/:id', asyncHandler(deleteConversation));
conversationRouter.post('/:id/participants', validateBody(conversationSchemas.addParticipant), asyncHandler(addConversationParticipant));
conversationRouter.delete('/:id/participants/:userId', asyncHandler(removeConversationParticipant));
conversationRouter.get('/:id/messages', asyncHandler(listConversationMessages));
conversationRouter.post('/:id/read', asyncHandler(markConversationRead));
conversationRouter.post('/:id/report', validateBody(conversationSchemas.reportConversation), asyncHandler(reportConversation));
conversationRouter.get('/:id/mission-proposals', asyncHandler(listMissionProposals));
conversationRouter.post('/:id/mission-proposals', validateBody(conversationSchemas.createMissionProposal), asyncHandler(createMissionProposal));
conversationRouter.post('/mission-proposals/:proposalId/accept', asyncHandler(acceptMissionProposal));

messageRouter.post('/', validateBody(conversationSchemas.createMessage), asyncHandler(createMessage));
messageRouter.put('/:id', validateBody(conversationSchemas.updateMessage), asyncHandler(updateMessage));
messageRouter.delete('/:id', asyncHandler(deleteMessage));
messageRouter.post('/:id/reactions', validateBody(conversationSchemas.reactToMessage), asyncHandler(toggleMessageReaction));
messageRouter.post('/:id/files', messageUpload.array('files', 5), asyncHandler(attachMessageFiles));
messageRouter.get('/attachments/:fileId', asyncHandler(downloadMessageAttachment));
