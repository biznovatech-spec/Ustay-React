import { it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { api } from '@/infrastructure/http';
import Avisos from '@/presentation/components/pagos/Avisos';

const chat = { setAbierto:vi.fn(), verConversacion:vi.fn() };
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat:()=>chat }));
const aviso = { id:17, tipo:'cita', detalle:'#12', creado_en:'2026-01-01T10:00:00Z', conversacion_id:7 };
function Ruta() {
  const { pathname,hash } = useLocation();
  return <output>{pathname+hash}</output>;
}
beforeEach(() => {
  HTMLDialogElement.prototype.showModal ??= function(){ this.open=true; };
  HTMLDialogElement.prototype.close ??= function(){ this.open=false; };
  vi.spyOn(api,'post').mockResolvedValue({ ok:true });
});
afterEach(()=>vi.restoreAllMocks());

async function abrir(item) {
  vi.spyOn(api,'get').mockResolvedValue({ avisos:[item], pendientes:1 });
  render(<MemoryRouter><Avisos /><Ruta /></MemoryRouter>);
  await userEvent.click(await screen.findByRole('button',{name:'Notificaciones (1)'}));
}

it('abre la conversación correcta y marca solo ese aviso',async()=>{
  await abrir(aviso);
  await userEvent.click(screen.getByText('El propietario confirmó la visita'));
  expect(api.post).toHaveBeenCalledWith('/pagos/directos/avisos/17/leido',{todos:false},{auth:true});
  expect(chat.verConversacion).toHaveBeenCalledWith(7);
});

it('marca todas hasta el último aviso visible',async()=>{
  await abrir(aviso);
  await userEvent.click(screen.getByText('Marcar todas como leídas'));
  expect(api.post).toHaveBeenCalledWith('/pagos/directos/avisos/17/leido',{todos:true},{auth:true});
});

it.each([['comision','/IMS/room#comisiones'],['revisionMensual','/IMS/admin/comisiones']])('abre el panel de %s',async(tipo,ruta)=>{
  await abrir({...aviso,tipo,conversacion_id:null});
  await userEvent.click(screen.getByText('#12'));
  await waitFor(()=>expect(screen.getByRole('status')).toHaveTextContent(ruta));
});

it.each(['es','en','pt'])('todos los avisos que manda el servidor tienen texto en %s', async (idioma) => {
  const { avisos } = (await import(`../src/i18n/locales/${idioma}.json`)).default;
  for (const tipo of ['condiciones','cambios','acuerdo','rechazada','aceptada','retirada','cancelada','canceladaDevolucion']) expect(avisos[tipo]).toBeTruthy();
});
