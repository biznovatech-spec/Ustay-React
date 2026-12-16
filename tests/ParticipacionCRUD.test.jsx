import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ComentariosPropiedad from '@/presentation/components/room/room-detail/ComentariosPropiedad';
import ResenasCuarto from '@/presentation/components/room/room-detail/ResenasCuarto';
import { api } from '@/infrastructure/http';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('crea, edita y elimina una reseña desde el cuarto', async () => {
  vi.spyOn(api, 'get').mockImplementation(async url => url.includes('/mia/') ? {resena:null} : {items:[]});
  const guardar=vi.spyOn(api,'put').mockResolvedValue({valoracion:4});
  const borrar=vi.spyOn(api,'delete').mockResolvedValue({valoracion:0});
  const confirmar=vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  render(<ResenasCuarto id={7} puedeResenar />);
  // el formulario llega plegado y se pliega de nuevo tras cada guardado
  await userEvent.click(screen.getByRole('button', { name: '¿Deseas agregar una reseña?' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Puntuar con 4 estrellas' }));
  await userEvent.type(screen.getByLabelText('Comentario de tu reseña'),'Buen cuarto');
  await userEvent.click(screen.getByRole('button',{name:'Guardar reseña'}));
  await screen.findByText('Reseña guardada.');
  expect(guardar).toHaveBeenCalledWith('/resena/cuarto/7',{calificacion:4,comentario:'Buen cuarto'},{auth:true});
  await userEvent.click(await screen.findByRole('button', { name: 'Editar mi reseña' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Puntuar con 5 estrellas' }));
  await userEvent.click(screen.getByRole('button',{name:'Actualizar reseña'}));
  await screen.findByText('Reseña guardada.');
  expect(guardar).toHaveBeenLastCalledWith('/resena/cuarto/7',{calificacion:5,comentario:'Buen cuarto'},{auth:true});
  await userEvent.click(await screen.findByRole('button', { name: 'Editar mi reseña' }));
  await userEvent.click(screen.getByRole('button',{name:'Eliminar mi reseña'}));
  expect(borrar).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button',{name:'Eliminar mi reseña'}));
  expect(await screen.findByText('Reseña eliminada.')).toBeInTheDocument();
  expect(borrar).toHaveBeenCalledWith('/resena/cuarto/7',{auth:true});
  expect(confirmar).toHaveBeenCalledTimes(2);
});

it('crea, actualiza y elimina el comentario de una propiedad', async () => {
  vi.spyOn(api,'get').mockResolvedValue({items:[]});
  const guardar=vi.spyOn(api,'put').mockResolvedValue({comentario_id:9});
  const borrar=vi.spyOn(api,'delete').mockResolvedValue(null);
  vi.spyOn(window,'confirm').mockReturnValue(true);
  render(<ComentariosPropiedad id={3} puedeComentar />);
  const input=screen.getByLabelText('Tu comentario');
  await userEvent.type(input,'Ubicación');
  await userEvent.click(screen.getByRole('button',{name:'Publicar comentario'}));
  await screen.findByText('Comentario guardado.');
  await userEvent.type(input,' céntrica');
  await userEvent.click(screen.getByRole('button',{name:'Actualizar comentario'}));
  await screen.findByText('Comentario guardado.');
  expect(guardar).toHaveBeenLastCalledWith('/participacion/propiedades/3/comentario',{comentario:'Ubicación céntrica'},{auth:true});
  await userEvent.click(screen.getByRole('button',{name:'Eliminar mi comentario'}));
  expect(await screen.findByText('Comentario eliminado.')).toBeInTheDocument();
  expect(input).toHaveValue('');
  expect(borrar).toHaveBeenCalledWith('/participacion/propiedades/3/comentario',{auth:true});
});

it('el formulario de reseña no se ve hasta que se pide', async () => {
  vi.spyOn(api, 'get').mockImplementation(async url => url.includes('/mia/') ? {resena:null} : {items:[]});
  render(<ResenasCuarto id={7} puedeResenar />);

  // antes de tocar nada no hay estrellas ni caja de texto ocupando la pantalla
  expect(screen.queryByRole('radio', { name: 'Puntuar con 4 estrellas' })).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Comentario de tu reseña')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: '¿Deseas agregar una reseña?' }));
  expect(screen.getByRole('radio', { name: 'Puntuar con 4 estrellas' })).toBeInTheDocument();
  expect(screen.getByLabelText('Comentario de tu reseña')).toBeInTheDocument();

  // y se puede volver a cerrar sin guardar nada
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  expect(screen.queryByLabelText('Comentario de tu reseña')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '¿Deseas agregar una reseña?' })).toBeInTheDocument();
});
