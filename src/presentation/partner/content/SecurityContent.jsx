import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiEye, FiEyeOff, FiKey, FiLock, FiLogOut, FiMail, FiShield, FiUser } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { usePerfil } from '@/presentation/components/profile/usePerfil';
import { Avatar } from '@/presentation/components/common/Avatar';
import { changePassword, updateEmail } from '@/infrastructure/services/user.service';
import ConfirmModal from '../components/ConfirmModal';

const campo = 'mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-3 pr-12 font-medium focus:border-primary focus:outline-none focus:ring-2 focus:ring-orange-100';

function Clave({ etiqueta, nombre, nueva = false }) {
  const [visible, setVisible] = useState(false);
  return <div>
    <label htmlFor={nombre} className="text-sm font-semibold">{etiqueta}</label>
    <div className="relative">
      <input className={campo} id={nombre} name={nombre} required type={visible ? 'text' : 'password'}
        autoComplete={nueva ? 'new-password' : 'current-password'} />
      <button type="button" className="absolute bottom-0 right-0 p-4 text-slate-600"
        aria-label={(visible ? 'Ocultar ' : 'Mostrar ') + etiqueta.toLowerCase()} onClick={() => setVisible(!visible)}>
        {visible ? <FiEyeOff /> : <FiEye />}
      </button>
    </div>
  </div>;
}

function SeguridadFormulario({ correo, perfil, alGuardar, cancelar }) {
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (ocupado) return;
    const valores = new FormData(evento.currentTarget);
    const actual = valores.get('actual');
    const nueva = valores.get('nueva');
    const email = valores.get('correo')?.trim();
    if (correo) {
      if (email.toLowerCase() === perfil.correo_electronico.toLowerCase()) return setError('Escribe una dirección distinta a la actual.');
    } else {
      if (nueva.trim().length < 8) return setError('La nueva contraseña debe tener al menos 8 caracteres.');
      if (actual === nueva) return setError('Elige una contraseña distinta de la actual.');
      if (nueva !== valores.get('repetir')) return setError('Las contraseñas no coinciden.');
    }
    setError('');
    setOcupado(true);
    try {
      if (correo) {
        const { user } = await updateEmail(email, actual);
        await alGuardar('Correo actualizado. Usa esta dirección para iniciar sesión.', user);
      } else {
        await changePassword(actual, nueva);
        await alGuardar('Contraseña actualizada.');
      }
    } catch (e) {
      setError(e.message || 'No se pudieron guardar los cambios.');
      setOcupado(false);
    }
  }

  return <form className="mb-5 rounded-xl bg-slate-50 p-4 sm:p-6" onSubmit={enviar}>
    <fieldset disabled={ocupado} className="min-w-0 space-y-4">
      {correo && <label className="block text-sm font-semibold">Nuevo correo electrónico
        <input className={campo} name="correo" type="email" autoComplete="email" required maxLength={150} placeholder="nombre@ejemplo.com" />
      </label>}
      <Clave nombre="actual" etiqueta="Contraseña actual" />
      {!correo && <>
        <div className="grid gap-4 sm:grid-cols-2">
          <Clave nombre="nueva" etiqueta="Nueva contraseña" nueva />
          <Clave nombre="repetir" etiqueta="Confirmar contraseña" nueva />
        </div>
        <p className="text-xs text-slate-600">Usa al menos 8 caracteres y una contraseña distinta de la actual.</p>
      </>}
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
      <div className="flex flex-wrap justify-end gap-3 text-sm font-bold">
        <button type="button" className="rounded-lg border border-gray-300 bg-white px-4 py-3" onClick={cancelar}>Cancelar</button>
        <button className="rounded-lg bg-secondary px-4 py-3 text-white disabled:opacity-60">{ocupado ? 'Guardando…' : 'Guardar cambios'}</button>
      </div>
    </fieldset>
  </form>;
}

function Metodo({ icono: Icono, titulo, detalle, activo, estado, accion, editar }) {
  return <div className="flex flex-wrap items-center justify-between gap-4 py-6">
    <div className="flex min-w-0 items-start gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700"><Icono size={21} /></span>
      <div className="min-w-0">
        <h3 className="font-bold">{titulo}</h3>
        <p className="mt-1 break-words text-sm text-slate-600">{detalle}</p>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <span className={'rounded-full px-3 py-1 text-xs font-bold ' + (activo ? 'bg-green-50 text-green-800' : 'bg-gray-100 text-slate-600')}>{estado}</span>
      {accion && <button type="button" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold hover:border-primary" onClick={editar}>{accion}</button>}
    </div>
  </div>;
}

function Cuenta({ perfil, cerrar }) {
  return <aside className="space-y-5">
    <div className="rounded-xl bg-secondary p-6 text-white shadow-sm">
      <div className="flex items-center gap-4">
        <Avatar nombre={perfil.nombre || ''} apellido={perfil.apellido_pa || ''} foto={perfil.foto || perfil.google_foto} className="shrink-0 ring-2 ring-white" />
        <div className="min-w-0"><p className="break-words text-lg font-bold">{perfil.nombre} {perfil.apellido_pa}</p><p className="text-sm text-orange-300">Partner</p></div>
      </div>
      <Link className="mt-5 flex items-center gap-2 border-t border-white/20 pt-4 text-sm font-semibold hover:underline" to="/profile/information"><FiUser /> Mi perfil <FiArrowRight className="ml-auto" /></Link>
      <button type="button" onClick={cerrar} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-white/60 py-3 text-sm font-bold hover:bg-white/10"><FiLogOut /> Cerrar sesión</button>
    </div>
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <FiShield size={26} className="text-primary" />
      <h2 className="mb-2 mt-3 font-bold">¿No reconoces un cambio?</h2>
      <p className="text-sm leading-6 text-slate-600">Cambia tu contraseña y comunícate con soporte. Evita compartir claves o códigos de verificación.</p>
      <Link to="/IMS/support" className="mt-4 flex items-center gap-2 text-sm font-bold text-orange-800 hover:underline">Ir a Soporte <FiArrowRight /></Link>
    </div>
  </aside>;
}

export default function SecurityContent() {
  const { logout, refrescarUsuario } = useAuth();
  const { perfil, setPerfil, cargando, error, recargar } = usePerfil();
  const [editar, setEditar] = useState('');
  const [aviso, setAviso] = useState('');
  const [salir, setSalir] = useState(false);

  function abrir(seccion) {
    setAviso('');
    setEditar(seccion);
  }
  async function guardar(mensaje, actualizado) {
    if (actualizado) {
      setPerfil(actualizado);
      await refrescarUsuario();
    }
    setEditar('');
    setAviso(mensaje);
  }
  const formulario = editar && <SeguridadFormulario key={editar} correo={editar === 'correo'} perfil={perfil}
    alGuardar={guardar} cancelar={() => setEditar('')} />;

  return <main className="min-h-screen bg-[#f8f8f8] pb-12 text-secondary">
    <header className="bg-secondary text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-8 sm:px-8">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold"><FiShield /> Seguridad</h1>
          <p className="mt-3 text-sm leading-6 text-slate-200">Administra el acceso a tu cuenta de Viveaca desde el panel de partner.</p>
        </div>
        <div aria-hidden className="relative mr-12 hidden size-28 place-items-center rounded-full bg-white/5 ring-1 ring-white/15 sm:grid">
          <FiShield size={90} strokeWidth={1.2} className="fill-orange-100 text-orange-400" />
          <FiLock className="absolute text-secondary" size={31} />
          <FiCheck className="absolute right-0 bottom-2 rounded-full bg-primary p-1.5 ring-4 ring-secondary" size={32} />
        </div>
      </div>
    </header>
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8">
      {cargando ? <p role="status">Cargando seguridad…</p> : error || !perfil ?
        <p role="alert">No se pudo cargar el perfil. <button onClick={recargar} className="font-bold underline">Reintentar</button></p> :
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
          <section className="min-w-0 rounded-xl border border-gray-200 bg-white px-5 shadow-sm sm:px-7">
            <h2 className="border-b border-gray-200 py-5 text-xl font-bold">Métodos de acceso</h2>
            {aviso && <p role="status" className="mt-4 rounded-lg bg-green-50 p-4 text-sm font-semibold text-green-800">{aviso}</p>}
            <Metodo icono={FiMail} titulo="Correo electrónico" detalle={perfil.correo_electronico}
              activo={perfil.correo_verificado} estado={perfil.correo_verificado ? 'Verificado' : 'Sin verificar'}
              accion={!editar && perfil.tiene_contrasena && 'Cambiar correo'} editar={() => abrir('correo')} />
            {editar === 'correo' && formulario}
            <div className="border-y border-gray-200">
              <Metodo icono={FiKey} titulo="Contraseña" detalle={perfil.tiene_contrasena ? 'Para cambiarla, confirma tu contraseña actual.' : 'Esta cuenta no tiene una contraseña de Viveaca.'}
                activo={perfil.tiene_contrasena} estado={perfil.tiene_contrasena ? 'Configurada' : 'Sin configurar'}
                accion={!editar && perfil.tiene_contrasena && 'Cambiar contraseña'} editar={() => abrir('clave')} />
              {editar === 'clave' && formulario}
            </div>
            <Metodo icono={FcGoogle} titulo="Google" detalle={perfil.tiene_google ? 'Puedes iniciar sesión con tu cuenta de Google.' : 'No tienes una cuenta de Google asociada.'}
              activo={perfil.tiene_google} estado={perfil.tiene_google ? 'Vinculada' : 'Sin vincular'} />
          </section>
          <Cuenta perfil={perfil} cerrar={() => setSalir(true)} />
          <ConfirmModal visible={salir} title="¿Cerrar sesión?" message="Saldrás de Viveaca en este dispositivo." confirmLabel="Salir" onConfirm={logout} onClose={() => setSalir(false)} />
        </div>}
    </div>
  </main>;
}
