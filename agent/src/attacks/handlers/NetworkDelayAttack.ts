import { BaseNetworkAttack } from '../BaseNetworkAttack';
import { NetworkDelayConfig } from '../../types/attackJob';

export class NetworkDelayAttack extends BaseNetworkAttack<NetworkDelayConfig> {

  getTrafficControlCommand(device: string, duration: number): string {
    const delay = this.config.delay || 100;
    const jitter = this.config.jitter || 10;

    return `
        (tc qdisc del dev ${device} root || true) && \
        tc qdisc add dev ${device} root netem delay ${delay}ms ${jitter}ms distribution normal && \
        sleep ${duration} && \
        tc qdisc del dev ${device} root netem
      `;
  }

  protected async measureBaseline(targetIp: string): Promise<string> {
    const baseline = await this.pingFromSaboteur(targetIp, 10);
    await this.logInfo(`baseline latency: ${baseline}ms`);
    return baseline;
  }

  protected async monitorOneIteration(targetIp: string, baseline: string): Promise<void> {
    const latency = await this.pingFromSaboteur(targetIp, 10);
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];

    let status = ' - normal';
    if (latency !== 'TIMEOUT' && latency !== 'Packet Loss' && baseline !== 'N/A') {
      if (parseFloat(latency) > parseFloat(baseline) * 2 + 20) {
        status = ' - high';
      }
    }

    const logLine = `[${timestamp}] Ping: ${latency}ms ${status}`;
    this.statsBuffer.push(logLine);
  }

  private async pingFromSaboteur(ip: string, count: number): Promise<string> {
    try {
      const output = await this.runCommandInSaboteur(['ping', '-c', count.toString(), '-W', '2', ip]);
      const matches = output.match(/time=([\d.]+)/g);

      if (!matches || matches.length === 0) return 'TIMEOUT';

      let total = 0;
      matches.forEach(m => {
        const val = parseFloat(m.split('=')[1]);
        total += val;
      });

      return (total / matches.length).toFixed(1);
    } catch (e) {
      return 'Packet Loss';
    }
  }

  protected generateReport(targetIp: string, baseline: string): string {
    return [
      `--- NETWORK LATENCY REPORT (Target: ${targetIp}) ---`,
      `Baseline: ${baseline}ms`,
      `Config: ${this.config.delay}ms +- ${this.config.jitter}ms`,
      ...this.statsBuffer
    ].join('\n');
  }
}