# Chaos Agent

## 1. General Info

This repository contains the logic for the **Chaos Agent**. It acts as the execution unit deployed on target infrastructure. Its primary role is to listen for commands from the backend orchestrator and execute chaos experiments on the local Docker environment.

**Primary Responsibilities:**
* **Fault Injection:** Injects infrastructure faults such as container terminations, CPU stress, and network latency/packet loss.
* **Environment Control:** Interfaces directly with the host's Docker daemon to identify and control target containers.
* **Connectivity:** Maintains a heartbeat and fetches attack jobs from the master server.

## 2. Environment Variables

To configure the agent, ensure a `.env` file is present in the root directory.

| Variable | Description | Default |
| :--- | :--- | :--- |
| `BACKEND_URL` | The URL of the master backend orchestrator. | - |
| `AGENT_SECRET` | Authentication token for the orchestrator. | - |
| `DOCKER_SOCKET_PATH` | Path to the host's Docker UNIX socket. | `/var/run/docker.sock` |

## 3. Running the Agent

To perform chaos attacks, the agent must have access to the host's Docker socket. The recommended approach is to run the agent as a Docker container itself, sharing the host network:

```bash
docker run -d \
  --network host \
  -e BACKEND_URL="http://localhost:8080" \
  -e AGENT_SECRET="your_secret_token_here" \
  -v /var/run/docker.sock:/var/run/docker.sock \
  tudorferecus/agent-chaos-commander:latest
```

## 4. Project Structure

The core logic is located within the `src` directory.

* **`src/index.ts`**: The agent's entry point; initializes polling, heartbeat, and connections.
* **`src/attacks/`**: Contains modular attack handlers (`CpuStressAttack`, `NetworkDelayAttack`, etc.) and base classes.
* **`src/services/`**: Services for external integrations (such as the Docker API client).
* **`src/config.ts`**: Centralized configuration and environment variable management.