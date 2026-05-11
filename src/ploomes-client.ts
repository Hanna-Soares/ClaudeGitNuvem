import axios, { AxiosInstance } from 'axios';

const PLOOMES_BASE_URL = 'https://api2.ploomes.com';

// ── Tipos ────────────────────────────────────────────────────────────────────

export interface PloomesListResponse<T> {
  value: T[];
  '@odata.count'?: number;
}

export interface PloomesContact {
  Id?: number;
  Name: string;
  Email?: string;
  Phone?: string;
  OtherProperties?: Record<string, unknown>;
}

export interface PloomesDeal {
  Id?: number;
  Name: string;
  StatusId?: number;
  ContactId?: number;
  OwnerId?: number;
  Price?: number;
  OtherProperties?: Record<string, unknown>;
}

export interface PloomesTask {
  Id?: number;
  Title: string;
  Description?: string;
  DueDate?: string;
  ContactId?: number;
  DealId?: number;
  OtherProperties?: Record<string, unknown>;
}

export interface PloomesQueryOptions {
  top?: number;
  skip?: number;
  filter?: string;
  select?: string;
  expand?: string;
  orderby?: string;
}

// ── Cliente ──────────────────────────────────────────────────────────────────

export class PloomesClient {
  private http: AxiosInstance;

  constructor(userKey: string) {
    this.http = axios.create({
      baseURL: PLOOMES_BASE_URL,
      headers: {
        'User-Key': userKey,
        'Content-Type': 'application/json',
      },
    });
  }

  private buildQuery(options: PloomesQueryOptions): string {
    const params: string[] = [];
    if (options.top !== undefined) params.push(`$top=${options.top}`);
    if (options.skip !== undefined) params.push(`$skip=${options.skip}`);
    if (options.filter) params.push(`$filter=${encodeURIComponent(options.filter)}`);
    if (options.select) params.push(`$select=${options.select}`);
    if (options.expand) params.push(`$expand=${options.expand}`);
    if (options.orderby) params.push(`$orderby=${options.orderby}`);
    return params.length ? `?${params.join('&')}` : '';
  }

  // ── Contatos ────────────────────────────────────────────────────────────

  async listContacts(options: PloomesQueryOptions = {}): Promise<PloomesListResponse<PloomesContact>> {
    const response = await this.http.get(`/Contacts${this.buildQuery(options)}`);
    return response.data;
  }

  async getContact(id: number): Promise<PloomesContact> {
    const response = await this.http.get(`/Contacts(${id})`);
    return response.data.value?.[0] ?? response.data;
  }

  async createContact(data: PloomesContact): Promise<PloomesContact> {
    const response = await this.http.post('/Contacts', data);
    return response.data;
  }

  async updateContact(id: number, data: Partial<PloomesContact>): Promise<void> {
    await this.http.patch(`/Contacts(${id})`, data);
  }

  async searchContacts(query: string): Promise<PloomesListResponse<PloomesContact>> {
    return this.listContacts({ filter: `contains(Name, '${query}') or contains(Email, '${query}')` });
  }

  // ── Negócios (Deals) ────────────────────────────────────────────────────

  async listDeals(options: PloomesQueryOptions = {}): Promise<PloomesListResponse<PloomesDeal>> {
    const response = await this.http.get(`/Deals${this.buildQuery(options)}`);
    return response.data;
  }

  async getDeal(id: number): Promise<PloomesDeal> {
    const response = await this.http.get(`/Deals(${id})`);
    return response.data.value?.[0] ?? response.data;
  }

  async createDeal(data: PloomesDeal): Promise<PloomesDeal> {
    const response = await this.http.post('/Deals', data);
    return response.data;
  }

  async updateDeal(id: number, data: Partial<PloomesDeal>): Promise<void> {
    await this.http.patch(`/Deals(${id})`, data);
  }

  async searchDeals(query: string): Promise<PloomesListResponse<PloomesDeal>> {
    return this.listDeals({ filter: `contains(Name, '${query}')` });
  }

  // ── Tarefas ─────────────────────────────────────────────────────────────

  async listTasks(options: PloomesQueryOptions = {}): Promise<PloomesListResponse<PloomesTask>> {
    const response = await this.http.get(`/Tasks${this.buildQuery(options)}`);
    return response.data;
  }

  async getTask(id: number): Promise<PloomesTask> {
    const response = await this.http.get(`/Tasks(${id})`);
    return response.data.value?.[0] ?? response.data;
  }

  async createTask(data: PloomesTask): Promise<PloomesTask> {
    const response = await this.http.post('/Tasks', data);
    return response.data;
  }

  async updateTask(id: number, data: Partial<PloomesTask>): Promise<void> {
    await this.http.patch(`/Tasks(${id})`, data);
  }
}
