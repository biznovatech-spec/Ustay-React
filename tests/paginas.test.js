import { describe, it, expect } from 'vitest';
import { ventanaDePaginas, rangoVisible } from '@/shared/paginas';

describe('ventanaDePaginas', () => {
  it('con pocas paginas las muestra todas', () => {
    expect(ventanaDePaginas(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(ventanaDePaginas(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('en la primera de veinte corta con puntos antes de la ultima', () => {
    expect(ventanaDePaginas(1, 20)).toEqual([1, 2, 3, 4, 5, 'fin', 20]);
  });

  it('en el medio deja puntos a los dos lados', () => {
    expect(ventanaDePaginas(10, 20)).toEqual([1, 'inicio', 9, 10, 11, 'fin', 20]);
  });

  it('cerca del final corta solo por la izquierda', () => {
    expect(ventanaDePaginas(19, 20)).toEqual([1, 'inicio', 16, 17, 18, 19, 20]);
  });

  it('nunca pasa de siete huecos', () => {
    for (let pagina = 1; pagina <= 20; pagina += 1) {
      expect(ventanaDePaginas(pagina, 20).length).toBeLessThanOrEqual(7);
    }
  });

  it('siempre incluye la pagina actual, la primera y la ultima', () => {
    for (let pagina = 1; pagina <= 50; pagina += 1) {
      const ventana = ventanaDePaginas(pagina, 50);
      expect(ventana).toContain(pagina);
      expect(ventana).toContain(1);
      expect(ventana).toContain(50);
    }
  });

  it('sin paginas no devuelve nada', () => {
    expect(ventanaDePaginas(1, 0)).toEqual([]);
  });
});

describe('rangoVisible', () => {
  it('dice que filas se estan viendo', () => {
    expect(rangoVisible({ pagina: 1, porPagina: 9, total: 175 })).toEqual({ desde: 1, hasta: 9 });
    expect(rangoVisible({ pagina: 3, porPagina: 9, total: 175 })).toEqual({ desde: 19, hasta: 27 });
  });

  it('la ultima pagina no pasa del total', () => {
    expect(rangoVisible({ pagina: 20, porPagina: 9, total: 175 })).toEqual({ desde: 172, hasta: 175 });
  });

  it('sin resultados el rango es cero', () => {
    expect(rangoVisible({ pagina: 1, porPagina: 9, total: 0 })).toEqual({ desde: 0, hasta: 0 });
  });
});
