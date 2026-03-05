import { Router } from 'express';
import { getAgent, getAgents, createAgent, deleteAgent, getExperiment, getExperiments, startAttack, stopAttack, getDashboardStats } from '../controllers/frontend';
import { canEdit, canView } from '../middleware/authenticateUser';

const frontendRouter = Router();

frontendRouter.get('/agents/:id', canView, getAgent);
frontendRouter.get('/agents/', canView, getAgents);
frontendRouter.post('/agents/', canEdit, createAgent);
frontendRouter.delete('/agents/:id', canEdit, deleteAgent);

frontendRouter.get('/experiments/:id', canView, getExperiment);
frontendRouter.get('/experiments/', canView, getExperiments);
frontendRouter.post('/experiments/', canEdit, startAttack)
frontendRouter.post('/experiments/:id/stop', canEdit, stopAttack)

frontendRouter.get('/dashboard/stats', canView, getDashboardStats);
export default frontendRouter;