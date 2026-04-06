import { runAgent } from './agent/runAgent.js';

async function main(): Promise<void> {
  const input =
    process.argv.slice(2).join(' ').trim() ||
    'Tengo una factura de Bs. 50.000, ¿cuánto es el IVA general y cuánto me retienen si soy contribuyente especial?';

  const output = await runAgent(input, { verbose: true });
  console.log('\nRespuesta del agente contable:\n');
  console.log(output);
}

main().catch((error) => {
  console.error('Error ejecutando el agente:', error);
  process.exit(1);
});
