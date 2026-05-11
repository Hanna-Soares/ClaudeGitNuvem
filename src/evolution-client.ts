import axios, { AxiosInstance } from 'axios';

export interface InstanceInfo {
  instance: {
    instanceName: string;
    state: string;
  };
  qrcode?: {
    code: string;
    base64: string;
  };
}

export interface PairingCodeResponse {
  code: string;
}

export interface ConnectionState {
  instance: {
    instanceName: string;
    state: 'open' | 'close' | 'connecting';
  };
}

export class EvolutionClient {
  private http: AxiosInstance;
  private instanceName: string;

  constructor(baseUrl: string, apiKey: string, instanceName: string) {
    this.instanceName = instanceName;
    this.http = axios.create({
      baseURL: baseUrl,
      headers: {
        'apikey': apiKey,
        'Content-Type': 'application/json',
      },
    });
  }

  async createInstance(): Promise<InstanceInfo> {
    const response = await this.http.post('/instance/create', {
      instanceName: this.instanceName,
      qrcode: true,
      integration: 'WHATSAPP-BAILEYS',
    });
    return response.data;
  }

  async getConnectionState(): Promise<ConnectionState> {
    const response = await this.http.get(`/instance/connectionState/${this.instanceName}`);
    return response.data;
  }

  async connectInstance(): Promise<InstanceInfo> {
    const response = await this.http.get(`/instance/connect/${this.instanceName}`);
    return response.data;
  }

  async getQRCode(): Promise<InstanceInfo> {
    const response = await this.http.get(`/instance/connect/${this.instanceName}`);
    return response.data;
  }

  async listInstances(): Promise<InstanceInfo[]> {
    const response = await this.http.get('/instance/fetchInstances');
    return response.data;
  }

  async deleteInstance(): Promise<void> {
    await this.http.delete(`/instance/delete/${this.instanceName}`);
  }

  async logoutInstance(): Promise<void> {
    await this.http.delete(`/instance/logout/${this.instanceName}`);
  }

  async getPairingCode(phoneNumber: string): Promise<PairingCodeResponse> {
    const response = await this.http.post(`/instance/pairingCode/${this.instanceName}`, {
      phoneNumber,
    });
    return response.data;
  }
}
