import prisma from '../db';
import { Request, Response, NextFunction } from 'express';

const API_KEY_HEADER = 'x-agent-secret';

async function authenticateAgent(req: Request, res: Response, next: NextFunction) {
    try {
        const agentKey = req.headers[API_KEY_HEADER] as string;
        if (!agentKey) {
            return res.status(401).json({ error: 'Missing X-Agent-Key header' });
        }

        const agent = await prisma.agent.findUnique({
            where: { secretKey: agentKey }
        })

        if(!agent) {
            return res.status(403).json({ error: 'Invalid agent key' });
        }

        res.locals.agent = agent;

        // success
        return next();

    } catch (error) {
        console.error('Auth Middleware Error:', error);
        res.status(500).json({ error: 'Internal Auth Error' });
  }

}

export default authenticateAgent;