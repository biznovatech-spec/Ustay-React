import { vi, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Contenido from '@/presentation/modelo/Contenido';
import paginas from '@/presentation/modelo/paginas.json';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it.each(Object.keys(paginas))('presenta el borrador %s sin notas internas ni variables', ruta => {
  vi.stubGlobal('scrollTo', vi.fn());
  const { container } = render(<MemoryRouter initialEntries={[ruta]}><Contenido ruta={ruta} /></MemoryRouter>);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(paginas[ruta].titulo);
  expect(container.textContent).not.toMatch(/Ficha interna|BEGIN_PUBLIC|END_PUBLIC|\{\{|Instrucciones de implementación|Tu reclamación ha sido registrada/);
  if (ruta === '/faq') expect(container.querySelectorAll('summary').length).toBeGreaterThan(10);
  if (['/contact','/complaints'].includes(ruta)) expect(screen.getByText('Guardar prueba local')).toBeInTheDocument();
});
