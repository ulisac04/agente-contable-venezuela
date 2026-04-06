import { describe, it, expect } from 'vitest';
import { calcularIvaTool } from '../src/agent/tools/calcularIva.js';

describe('calcularIva', () => {
  it('calcula IVA general 16% sobre base', async () => {
    const resultado = await calcularIvaTool.invoke({ monto: 1000, tipo: 'general', montoIncluyeIva: false });
    expect(resultado).toContain('160');
    expect(resultado).toContain('1.160');
  });

  it('calcula IVA reducido 8%', async () => {
    const resultado = await calcularIvaTool.invoke({ monto: 1000, tipo: 'reducido', montoIncluyeIva: false });
    expect(resultado).toContain('80');
    expect(resultado).toContain('1.080');
  });

  it('descuenta IVA de precio que ya lo incluye', async () => {
    const resultado = await calcularIvaTool.invoke({ monto: 1160, tipo: 'general', montoIncluyeIva: true });
    expect(resultado).toContain('1.000');
    expect(resultado).toContain('160');
  });

  it('IVA exento retorna 0 de impuesto', async () => {
    const resultado = await calcularIvaTool.invoke({ monto: 500, tipo: 'exento', montoIncluyeIva: false });
    expect(resultado).toContain('0,00');
    expect(resultado).toContain('exenta');
  });
});
