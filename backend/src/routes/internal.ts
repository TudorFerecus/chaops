import { Router } from 'express';
import internalController from '../controllers/internal';


const internalRouter = Router();

internalRouter.post("/heartbeat/", internalController.postHeartbeat);
internalRouter.post("/log-update/", internalController.postLogs);


export default internalRouter;