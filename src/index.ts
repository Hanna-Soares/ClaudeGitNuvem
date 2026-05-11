import dotenv from 'dotenv';
import { EvolutionClient } from './evolution-client';

dotenv.config();

const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL ?? '';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY ?? '';
const INSTANCE_NAME = process.env.INSTANCE_NAME ?? 'Gloria';

if (!EVOLUTION_API_URL || !EVOLUTION_API_KEY) {
  console.error('Erro: configure EVOLUTION_API_URL e EVOLUTION_API_KEY no arquivo .env');
  process.exit(1);
}

async function connectToGloria(): Promise<void> {
  const client = new EvolutionClient(EVOLUTION_API_URL, EVOLUTION_API_KEY, INSTANCE_NAME);

  console.log(`\nConectando à instância WhatsApp Evolution: ${INSTANCE_NAME}`);
  console.log('='.repeat(50));

  // Verificar estado atual da conexão
  let state: string;
  try {
    const connectionState = await client.getConnectionState();
    state = connectionState.instance.state;
    console.log(`Estado atual: ${state}`);
  } catch {
    console.log('Instância não encontrada. Criando nova instância...');
    state = 'close';
  }

  if (state === 'open') {
    console.log(`\n✓ Instância "${INSTANCE_NAME}" já está conectada!`);
    return;
  }

  // Criar instância se não existir, ou conectar se estiver fechada
  try {
    let result;

    if (state === 'close') {
      console.log(`\nIniciando conexão da instância "${INSTANCE_NAME}"...`);
      result = await client.connectInstance();
    } else {
      console.log(`\nCriando instância "${INSTANCE_NAME}"...`);
      result = await client.createInstance();
    }

    if (result.qrcode) {
      console.log('\nQR Code gerado! Escaneie com o WhatsApp:');
      console.log('-'.repeat(50));
      console.log(`Código: ${result.qrcode.code}`);

      if (result.qrcode.base64) {
        console.log('\nBase64 (use para renderizar o QR Code):');
        console.log(result.qrcode.base64.substring(0, 80) + '...');
      }

      console.log('\nAguardando conexão... Escaneie o QR Code no WhatsApp');
      await waitForConnection(client);
    } else {
      console.log('\nResposta da API:', JSON.stringify(result, null, 2));
    }
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('\nErro ao conectar:', error.message);
    }

    if (
      typeof error === 'object' &&
      error !== null &&
      'response' in error &&
      typeof (error as { response?: { data?: unknown } }).response?.data !== 'undefined'
    ) {
      console.error('Detalhe:', (error as { response: { data: unknown } }).response.data);
    }

    process.exit(1);
  }
}

async function waitForConnection(client: EvolutionClient, maxAttempts = 20): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await sleep(3000);

    try {
      const { instance } = await client.getConnectionState();
      process.stdout.write(`\rVerificando conexão... Tentativa ${attempt}/${maxAttempts} - Estado: ${instance.state}`);

      if (instance.state === 'open') {
        console.log(`\n\n✓ Instância "${INSTANCE_NAME}" conectada com sucesso!`);
        return;
      }
    } catch {
      // Continua tentando
    }
  }

  console.log('\n\nTempo esgotado. A instância não conectou dentro do prazo.');
  console.log('Execute novamente para obter um novo QR Code.');
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

connectToGloria().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
