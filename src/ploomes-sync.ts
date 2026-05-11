import dotenv from 'dotenv';
import { PloomesClient, PloomesContact, PloomesDeal, PloomesTask } from './ploomes-client';

dotenv.config();

const PLOOMES_USER_KEY = process.env.PLOOMES_USER_KEY ?? '';

if (!PLOOMES_USER_KEY) {
  console.error('Erro: configure PLOOMES_USER_KEY no arquivo .env');
  process.exit(1);
}

const client = new PloomesClient(PLOOMES_USER_KEY);

// ── Consultas ────────────────────────────────────────────────────────────────

export async function fetchContacts(top = 50): Promise<PloomesContact[]> {
  const result = await client.listContacts({ top, orderby: 'Id desc' });
  return result.value;
}

export async function fetchDeals(top = 50): Promise<PloomesDeal[]> {
  const result = await client.listDeals({ top, orderby: 'Id desc' });
  return result.value;
}

export async function fetchTasks(top = 50): Promise<PloomesTask[]> {
  const result = await client.listTasks({ top, orderby: 'Id desc' });
  return result.value;
}

export async function searchContact(query: string): Promise<PloomesContact[]> {
  const result = await client.searchContacts(query);
  return result.value;
}

export async function searchDeal(query: string): Promise<PloomesDeal[]> {
  const result = await client.searchDeals(query);
  return result.value;
}

// ── Criação de registros ─────────────────────────────────────────────────────

export async function createContact(data: PloomesContact): Promise<PloomesContact> {
  console.log(`Criando contato: ${data.Name}`);
  const created = await client.createContact(data);
  console.log(`Contato criado com Id: ${created.Id}`);
  return created;
}

export async function createDeal(data: PloomesDeal): Promise<PloomesDeal> {
  console.log(`Criando negócio: ${data.Name}`);
  const created = await client.createDeal(data);
  console.log(`Negócio criado com Id: ${created.Id}`);
  return created;
}

export async function createTask(data: PloomesTask): Promise<PloomesTask> {
  console.log(`Criando tarefa: ${data.Title}`);
  const created = await client.createTask(data);
  console.log(`Tarefa criada com Id: ${created.Id}`);
  return created;
}

// ── Sincronização ────────────────────────────────────────────────────────────

export async function syncAll(): Promise<void> {
  console.log('\n=== Sincronização Ploomes ===\n');

  const [contacts, deals, tasks] = await Promise.all([
    fetchContacts(),
    fetchDeals(),
    fetchTasks(),
  ]);

  console.log(`Contatos: ${contacts.length}`);
  console.log(`Negócios: ${deals.length}`);
  console.log(`Tarefas:  ${tasks.length}`);

  console.log('\nSincronização concluída.');
}

// ── Execução direta ──────────────────────────────────────────────────────────

if (require.main === module) {
  const command = process.argv[2];

  const commands: Record<string, () => Promise<void>> = {
    sync: async () => {
      await syncAll();
    },
    contacts: async () => {
      const contacts = await fetchContacts();
      console.log(JSON.stringify(contacts, null, 2));
    },
    deals: async () => {
      const deals = await fetchDeals();
      console.log(JSON.stringify(deals, null, 2));
    },
    tasks: async () => {
      const tasks = await fetchTasks();
      console.log(JSON.stringify(tasks, null, 2));
    },
    search: async () => {
      const query = process.argv[3];
      if (!query) { console.error('Uso: ts-node src/ploomes-sync.ts search <termo>'); process.exit(1); }
      const contacts = await searchContact(query);
      console.log(JSON.stringify(contacts, null, 2));
    },
  };

  const fn = commands[command];
  if (!fn) {
    console.log('Comandos disponíveis: sync | contacts | deals | tasks | search <termo>');
    process.exit(0);
  }

  fn().catch(err => {
    console.error('Erro:', err.message);
    process.exit(1);
  });
}
