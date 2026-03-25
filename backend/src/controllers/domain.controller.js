import { sendCreated, sendSuccess } from '../utils/responses.js';
import { userService, locationService, freelancerService } from '../services/domain.service.js';

export const getCurrentUser = async (req, res) => sendSuccess(res, { message: 'Current user retrieved successfully', data: await userService.getCurrentUser(req.auth.userId) });
export const updateCurrentUser = async (req, res) => sendSuccess(res, { message: 'Current user updated successfully', data: await userService.updateCurrentUser(req.auth.userId, req.body) });
export const getUserById = async (req, res) => sendSuccess(res, { message: 'User profile retrieved successfully', data: await userService.getUserById(req.auth.userId, Number(req.params.id)) });
export const addCurrentUserRole = async (req, res) => sendCreated(res, { message: 'Role added successfully', data: await userService.addRole(req.auth.userId, req.body.role) });
export const getMyLocation = async (req, res) => sendSuccess(res, { message: 'Location retrieved successfully', data: await locationService.getMyLocation(req.auth.userId) });
export const updateMyLocation = async (req, res) => sendSuccess(res, { message: 'Location updated successfully', data: await locationService.updateMyLocation(req.auth.userId, req.body) });
export const listFreelancers = async (req, res) => sendSuccess(res, { message: 'Freelancers retrieved successfully', data: await freelancerService.list(req.query) });
export const listFreelancersOnMap = async (req, res) => sendSuccess(res, { message: 'Freelancers map data retrieved successfully', data: await freelancerService.map(req.query) });
export const getFreelancerById = async (req, res) => sendSuccess(res, { message: 'Freelancer profile retrieved successfully', data: await freelancerService.getById(req.params.id) });
export const updateMyFreelancerProfile = async (req, res) => sendSuccess(res, { message: 'Freelancer profile updated successfully', data: await freelancerService.updateMyProfile(req.auth.userId, req.body) });
export const addFreelancerDomains = async (req, res) => sendCreated(res, { message: 'Freelancer domains added successfully', data: await freelancerService.addDomains(req.auth.userId, req.body.domaines) });
export const addFreelancerSkills = async (req, res) => sendCreated(res, { message: 'Freelancer skills added successfully', data: await freelancerService.addSkills(req.auth.userId, req.body.competences) });
export const createPortfolioItem = async (req, res) => sendCreated(res, { message: 'Portfolio item created successfully', data: await freelancerService.createPortfolioItem(req.auth.userId, req.body) });
export const updatePortfolioItem = async (req, res) => sendSuccess(res, { message: 'Portfolio item updated successfully', data: await freelancerService.updatePortfolioItem(req.auth.userId, req.params.itemId, req.body) });
export const deletePortfolioItem = async (req, res) => sendSuccess(res, { message: 'Portfolio item deleted successfully', data: await freelancerService.deletePortfolioItem(req.auth.userId, req.params.itemId) });
