import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PartnerPublico from '@/presentation/pages/PartnerPublico';
import { api } from '@/infrastructure/http';
it('publica las propiedades y redes del partner', async () => {
  vi.spyOn(api,'get').mockImplementation(async ruta => ruta.includes('/publicaciones')
    ? { items:[{ propiedad_id:1,nombre:'Casa',cuartos:[{cuarto_id:8,uuid:'cuarto-uuid-8',nombre:'Suite'}] }] }
    : { partner:{ nombre:'Rosa',instagram:'https://instagram.com/rosa' } });
  render(<MemoryRouter initialEntries={['/partner/rosa']}><Routes><Route path="/partner/:uuid" element={<PartnerPublico />} /></Routes></MemoryRouter>);
  expect(await screen.findByRole('heading',{name:'Rosa'})).toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Suite'})).toHaveAttribute('href','/room/cuarto-uuid-8');
  expect(screen.getByRole('link',{name:'Instagram'})).toHaveAttribute('href','https://instagram.com/rosa');
});
