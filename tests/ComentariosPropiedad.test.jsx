import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ComentariosPropiedad from '@/presentation/components/room/room-detail/ComentariosPropiedad';
import { api } from '@/infrastructure/http';

it('guarda un comentario en la propiedad correspondiente', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({items:[]});
  const guardar = vi.spyOn(api, 'put').mockResolvedValue({comentario_id:7});
  render(<ComentariosPropiedad id={3} puedeComentar />);
  await userEvent.type(screen.getByLabelText('Tu comentario'), 'Buena ubicación');
  await userEvent.click(screen.getByRole('button',{name:'Publicar comentario'}));
  expect(await screen.findByText('Comentario guardado.')).toBeInTheDocument();
  expect(guardar).toHaveBeenCalledWith('/participacion/propiedades/3/comentario',{comentario:'Buena ubicación'},{auth:true});
});
