import prisma from '../db';

import { CHECK_INTERVAL_MS } from '../constants/cronConstants';

async function checkAgents() {
    const now = new Date();
    const threshold = new Date(now.getTime() - CHECK_INTERVAL_MS);
    
    const inactiveAgents = await prisma.agent.findMany({
        where: {
            status: 'ONLINE',
            lastHeartbeat: {
                lt: threshold
            }
        }
    });

    inactiveAgents.forEach(agent => {
        console.warn(`[LOG] Agent ${agent.id} (${agent.name}) is inactive. Last heartbeat at ${agent.lastHeartbeat}`);
    });

    await prisma.agent.updateMany({
        where: {
            id: { in: inactiveAgents.map(agent => agent.id) }
        },
        data: {
            status: 'OFFLINE'
        }
    });
}

export default checkAgents;