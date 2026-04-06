import { describe, it, expect } from 'vitest';
import { calcularDepreciacionTool } from '../src/agent/tools/calcularDepreciacion.js';

describe('calcularDepreciacion', () => {
  it('calcula línea recta correctamente', async () => {
    // (10000 - 1000) / 5 = 1800 por año, 150 mensual
    const resultado = await calcularDepreciacionTool.invoke({
      costo: 10000,
      valorResidual: 1000,
      vidaUtil: 5,
      metodo: 'linea_recta',
    });
    expect(resultado).toContain('1.800');
    expect(resultado).toContain('150');
  });

  it('muestra detalle de año específico en línea recta', async () => {
    const resultado = await calcularDepreciacionTool.invoke({
      costo: 10000,
      valorResidual: 0,
      vidaUtil: 4,
      metodo: 'linea_recta',
      año: 2,
    });
    expect(resultado).toContain('Año 2');
    expect(resultado).toContain('5.000'); // dep acumulada años 1+2
  });

  it('genera tabla para suma de dígitos', async () => {
    const resultado = await calcularDepreciacionTool.invoke({
      costo: 10000,
      valorResidual: 0,
      vidaUtil: 3,
      metodo: 'suma_digitos',
    });
    expect(resultado).toContain('Suma de Dígitos');
    expect(resultado).toContain('Tabla');
  });
});
