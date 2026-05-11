import dotenv from 'dotenv';
import { EvolutionClient } from './evolution-client';

dotenv.config();

const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL ?? '';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY ?? '';
const INSTANCE_NAME = process.env.INSTANCE_NAME ?? 'Gloria';

// Número de telefone para receber o código de validação (formato: 5511999999999)
const PHONE_NUMBER = process.argv[2];

if (!EVOLUTION_API_URL || !EVOLUTION_API_KEY) {
  console.error('Erro: configure EVOLUTION_API_URL e EVOLUTION_API_KEY no arquivo .env');
  process.exit(1);
}

if (!PHONE_NUMBER) {
  console.error('Uso: npx ts-node src/pairing-code.ts <numero_com_ddi>');
  console.error('Exemplo: npx ts-node src/pairing-code.ts 5511999999999');
  process.exit(1);
}

async function generatePairingCode(): Promise<void> {
  const client = new EvolutionClient(EVOLUTION_API_URL, EVOLUTION_API_KEY, INSTANCE_NAME);

  console.log(`\nGerando código de validação para instância: ${INSTANCE_NAME}`);
  console.log(`Número: ${PHONE_NUMBER}`);
  console.log('='.repeat(50));

  // Garantir que a instância está iniciada antes de pedir o pairing code
  try {
    const state = await client.getConnectionState();
    if (state.instance.state === 'open') {
      console.log('\n✓ Instância já está conectada! Nenhum código necessário.');
      return;
    }
  } catch {
    console.log('Instância não encontrada. Criando...');
    await client.createInstance();
    // Aguarda a instância inicializar
    await new Promise(r => setTimeout(r, 3000));
  }

  const result = await client.getPairingCode(PHONE_NUMBER);

  console.log('\n┌─────────────────────────────────┐');
  console.log(`│  CÓDIGO DE VALIDAÇÃO: ${result.code.padEnd(9)}│`);
  console.log('└─────────────────────────────────┘');
  console.log('\nComo usar:');
  console.log('  1. Abra o WhatsApp no celular');
  console.log('  2. Vá em Configurações → Aparelhos conectados');
  console.log('  3. Toque em "Conectar um aparelho"');
  console.log('  4. Escolha "Conectar com número de telefone"');
  console.log(`  5. Digite o código: ${result.code}`);
}

generatePairingCode().catch(err => {
  console.error('Erro:', err?.response?.data ?? err.message);
  process.exit(1);
});
