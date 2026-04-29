//collaboration.controller
import { sendCreated, sendSuccess } from '../utils/responses.js';
import { missionService, conversationService } from '../services/collaboration.service.js';
import { authService } from '../services/auth.service.js';
import { realtimeService } from '../services/realtime.service.js';
import { getAttachmentDownloadInfo } from '../services/message-files.service.js';
import fs from 'fs';

export const listMissions = async (req, res) => sendSuccess(res, { message: 'Missions retrieved successfully', data: await missionService.list(req.auth.userId, req.query) });
export const getMissionById = async (req, res) => sendSuccess(res, { message: 'Mission retrieved successfully', data: await missionService.getById(req.params.id) });
export const createMission = async (req, res) => sendCreated(res, { message: 'Mission created successfully', data: await missionService.create(req.auth.userId, req.body) });
export const updateMission = async (req, res) => sendSuccess(res, { message: 'Mission updated successfully', data: await missionService.update(req.auth.userId, req.params.id, req.body) });
export const deleteMission = async (req, res) => sendSuccess(res, { message: 'Mission deleted successfully', data: await missionService.remove(req.auth.userId, req.params.id) });
export const addMissionFiles = async (req, res) => sendCreated(res, { message: 'Mission files attached successfully', data: await missionService.addFiles(req.auth.userId, req.params.id, req.body.fileNames || []) });
export const listMissionApplications = async (req, res) => sendSuccess(res, { message: 'Mission applications retrieved successfully', data: await missionService.listApplications(req.auth.userId, req.params.id) });
export const listMissionParticipants = async (req, res) => sendSuccess(res, { message: 'Mission participants retrieved successfully', data: await missionService.listParticipants(req.params.id) });
export const addMissionParticipants = async (req, res) => sendCreated(res, { message: 'Mission participants added successfully', data: await missionService.addParticipants(req.auth.userId, req.params.id, req.body.participants) });
export const updateMissionStatus = async (req, res) => sendSuccess(res, { message: 'Mission status updated successfully', data: await missionService.updateStatus(req.auth.userId, req.params.id, req.body.statut) });
export const listConversations = async (req, res) => sendSuccess(res, { message: 'Conversations retrieved successfully', data: await conversationService.list(req.auth.userId) });
export const createConversation = async (req, res) => sendCreated(res, { message: 'Conversation created successfully', data: await conversationService.create(req.auth.userId, req.body) });
export const getConversationById = async (req, res) => sendSuccess(res, { message: 'Conversation retrieved successfully', data: await conversationService.getById(req.auth.userId, req.params.id) });
export const deleteConversation = async (req, res) => sendSuccess(res, { message: 'Conversation deleted successfully', data: await conversationService.deleteConversation(req.auth.userId, req.params.id) });
export const addConversationParticipant = async (req, res) => sendCreated(res, { message: 'Conversation participant added successfully', data: await conversationService.addParticipant(req.auth.userId, req.params.id, req.body.utilisateur_id) });
export const removeConversationParticipant = async (req, res) => sendSuccess(res, { message: 'Conversation participant removed successfully', data: await conversationService.removeParticipant(req.auth.userId, req.params.id, req.params.userId) });
export const listConversationMessages = async (req, res) => sendSuccess(res, { message: 'Conversation messages retrieved successfully', data: await conversationService.listMessages(req.auth.userId, req.params.id) });
export const createMessage = async (req, res) => sendCreated(res, { message: 'Message created successfully', data: await conversationService.createMessage(req.auth.userId, req.body) });
export const attachMessageFiles = async (req, res) => sendCreated(res, { message: 'Message files attached successfully', data: await conversationService.attachFiles(req.auth.userId, req.params.id, req.files || []) });
export const markConversationRead = async (req, res) => sendSuccess(res, { message: 'Conversation marked as read', data: await conversationService.markAsRead(req.auth.userId, req.params.id) });
export const updateMessage = async (req, res) => sendSuccess(res, { message: 'Message updated successfully', data: await conversationService.updateMessage(req.auth.userId, req.params.id, req.body.contenu) });
export const deleteMessage = async (req, res) => sendSuccess(res, { message: 'Message deleted successfully', data: await conversationService.deleteMessage(req.auth.userId, req.params.id) });
export const toggleMessageReaction = async (req, res) => sendSuccess(res, { message: 'Message reaction updated successfully', data: await conversationService.toggleReaction(req.auth.userId, req.params.id, req.body.emoji) });
export const reportConversation = async (req, res) => sendCreated(res, { message: 'Conversation reported successfully', data: await conversationService.reportConversation(req.auth.userId, req.params.id, req.body.description) });
export const listMissionProposals = async (req, res) => sendSuccess(res, { message: 'Mission proposals retrieved successfully', data: await conversationService.listMissionProposals(req.auth.userId, req.params.id) });
export const createMissionProposal = async (req, res) => sendCreated(res, { message: 'Mission proposal created successfully', data: await conversationService.createMissionProposal(req.auth.userId, req.params.id, req.body) });
export const acceptMissionProposal = async (req, res) => sendSuccess(res, { message: 'Mission proposal accepted successfully', data: await conversationService.acceptMissionProposal(req.auth.userId, req.params.proposalId) });

export const downloadMessageAttachment = async (req, res) => {
  const attachment = await getAttachmentDownloadInfo(req.auth.userId, req.params.fileId);
  res.setHeader('Content-Type', attachment.mime_type || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${String(attachment.nom_original || 'attachment').replace(/"/g, '')}"`);
  res.setHeader('Content-Length', String(attachment.taille_octets || 0));
  fs.createReadStream(attachment.filePath).pipe(res);
};

export async function streamConversationEvents(req, res) {
  const token = req.query.token || '';
  const user = await authService.getUserFromToken(String(token));

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(': connected\n\n');

  const unregister = realtimeService.register(user.id, res);
  req.on('close', unregister);
}
