import Docker from 'dockerode';
import { CONFIG } from '../config';
import { ContainerInfo } from '../types/ContainerInfo';

const docker = new Docker({ socketPath: CONFIG.DOCKER_SOCKET_PATH });

export const getRunningContainers = async (): Promise<ContainerInfo[]> => {
  try {
    const containers = await docker.listContainers({ all: false });

    return containers
      .map((c) => {
        const name = c.Names[0].replace(/^\//, '');

        return {
          id: c.Id,
          name: name,
          image: c.Image,
          state: c.State,
          dockerId: c.Id,
          labels: c.Labels
        };
      })

      .filter((c) => {
        if (CONFIG.SABOTEUR_LABELS.some(label => c.labels[label] === 'true')) return false;
        return true;
      });

  } catch (error) {
    console.error('fail to list containers:', error);
    return [];
  }
};