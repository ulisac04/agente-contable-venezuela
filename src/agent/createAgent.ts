import { createToolCallingAgent, AgentExecutor } from 'langchain/agents';
import { createModel } from './model.js';
import { agentPrompt } from './prompt.js';

import { calculadoraTool }            from './tools/calculadora.js';
import { convertirDivisaTool }        from './tools/convertirDivisa.js';
import { calcularIvaTool }            from './tools/calcularIva.js';
import { calcularIgtfTool }           from './tools/calcularIgtf.js';
import { calcularIslrTool }           from './tools/calcularIslr.js';
import { calcularRetencionesTool }    from './tools/calcularRetenciones.js';
import { calcularNominaTool }         from './tools/calcularNomina.js';
import { calcularUnidadTributariaTool } from './tools/calcularUnidadTributaria.js';
import { calcularDepreciacionTool }   from './tools/calcularDepreciacion.js';
import { calcularInteresTool }        from './tools/calcularInteres.js';

export const agentTools = [
  convertirDivisaTool,
  calcularIvaTool,
  calcularIgtfTool,
  calcularIslrTool,
  calcularRetencionesTool,
  calcularNominaTool,
  calcularUnidadTributariaTool,
  calcularDepreciacionTool,
  calcularInteresTool,
  calculadoraTool,
];

export async function buildAgentExecutor(verbose = true): Promise<AgentExecutor> {
  const model = createModel();

  const agent = await createToolCallingAgent({
    llm: model,
    tools: agentTools,
    prompt: agentPrompt,
  });

  return new AgentExecutor({
    agent,
    tools: agentTools,
    verbose,
  });
}
