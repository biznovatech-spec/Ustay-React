import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Condiciones, Casa, Campus, Espacio } from '@/presentation/components/room/room-detail/FichaEstudiante';
import { extrasCuarto } from '@/presentation/partner/components/DatosFicha';
import '@/i18n';

test('oculta información desconocida sin esconder importes cero', () => {
  const { container, rerender } = render(<Condiciones cuarto={{}} />);
  expect(container).toBeEmptyDOMElement();
  rerender(<Condiciones cuarto={{ garantia_monto: 0 }} />);
  expect(screen.getByText('S/ 0')).toBeInTheDocument();
  rerender(<Casa casa={{ permite_visitas: false }} />);
  expect(screen.getByText('No')).toBeInTheDocument();
  rerender(<Espacio cuarto={{ capacidad_personas: 2 }} />);
  expect(screen.getByText('2 personas')).toBeInTheDocument();
});

test('la ruta usa coordenadas de ambos puntos y muestra distancia, no tiempo inventado', () => {
  render(<Campus casa={{ latitud: -12, longitud: -77, sedes: [
    { sigla: 'U', sede: 'Centro', metros: 850, latitud: -12.01, longitud: -77 },
  ] }} />);
  expect(screen.getByText('850 m')).toBeInTheDocument();
  expect(screen.getByRole('link').href).toContain('origin=-12,-77&destination=-12.01,-77');
});

test('al quitar una foto su etiqueta no pasa a la siguiente', () => {
  const datos = { etiquetas: new Map([['a',{ambiente:'Baño'}],['b',{ambiente:'Sala'}]]) };
  expect(extrasCuarto(datos, ['b'], []).etiquetas).toEqual([{ ambiente: 'Sala' }]);
});

test('al elegir portada se reordenan las URLs con sus etiquetas', () => {
  const datos = { ordenFotos: ['b','a'], etiquetas: new Map([['b',{ ambiente: 'Sala' }]]) };
  const payload = extrasCuarto(datos, ['a','b'], [], ['urlA','urlB']);
  expect(payload.fotos).toEqual(['urlB','urlA']);
  expect(payload.etiquetas).toEqual([{ ambiente: 'Sala' }, {}]);
});
