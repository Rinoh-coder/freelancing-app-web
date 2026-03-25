import { Router } from 'express';
import {
  addConversationParticipant,
  attachMessageFiles,
  createConversation,
  deleteConversation,
  createMessage,
  deleteMessage,
  getConversationById,
  listConversationMessages,
  listConversations,
  markConversationRead,
  removeConversationParticipant,
  streamConversationEvents,
  toggleMessageReaction,
  updateMessage,
} from '../controllers/conversation.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { conversationSchemas } from '../validators/conversation.validators.js';

export const conversationRouter = Router();
export const messageRouter = Router();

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

messageRouter.post('/', validateBody(conversationSchemas.createMessage), asyncHandler(createMessage));
messageRouter.put('/:id', validateBody(conversationSchemas.updateMessage), asyncHandler(updateMessage));
messageRouter.delete('/:id', asyncHandler(deleteMessage));
messageRouter.post('/:id/reactions', validateBody(conversationSchemas.reactToMessage), asyncHandler(toggleMessageReaction));
messageRouter.post('/:id/files', asyncHandler(attachMessageFiles));
