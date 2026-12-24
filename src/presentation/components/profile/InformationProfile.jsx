import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiCheckCircle, FiEdit2 } from 'react-icons/fi';
import { updateEmail, updatePartnerData, updateProfile } from '@/infrastructure/services/user.service';
import { subirImagen } from '@/infrastructure/cloudinary/upload';
import { MAX_FOTO, TIPOS_FOTO, subirDocumento } from '@/infrastructure/services/documento.service';
import { traducirError } from '@/shared/errores';
import { Avatar } from '@/presentation/components/common/Avatar';
import Alert from '@/presentation/components/common/Alert';
import { ProfileSkeleton } from '@/presentation/components/common/skeleton';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { ROLES, NOMBRE_ROL } from '@/shared/roles';
import { regionActiva } from '@/i18n';
import { DocumentoPrivado } from './DocumentoPrivado';
import { usePerfil } from './usePerfil';
import PreferenciaUniversidad from '@/presentation/components/geo/PreferenciaUniversidad';
import { SettingCard, SettingRow, EditForm } from './piezas';

const campo = 'profile-field';

const fechaLarga = (valor) => {
  if (!valor) return '';
  return new Date(valor).toLocaleString(regionActiva(), {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// una foto de documento: se ve en pequeño y se cambia subiendo otra
const FotoDni = ({ url, onSubir, subiendo, textos }) => (
  <div className="flex items-center gap-4">
    <DocumentoPrivado valor={url}
      vacio="flex h-16 w-24 items-center justify-center rounded-lg border border-dashed border-gray-300 text-center text-xs text-gray-500">
      {(visible) => <img src={visible} alt={textos.documento} className="h-16 w-24 rounded-lg border object-cover" />}
    </DocumentoPrivado>
    <label className="cursor-pointer text-sm text-primary hover:underline">
      {subiendo ? textos.subiendo : url ? textos.cambiar : textos.subir}
      <input
        type="file"
        accept={TIPOS_FOTO.join(',')}
        className="hidden"
        disabled={subiendo}
        onChange={(evento) => evento.target.files?.[0] && onSubir(evento.target.files[0])}
      />
    </label>
  </div>
);

export default function InformationProfile() {
  const { t } = useTranslation();
  const { perfil, setPerfil, cargando, error } = usePerfil();
  const { refrescarUsuario } = useAuth();
  const [editando, setEditando] = useState(null);
  const [borrador, setBorrador] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState('');
  const [aviso, setAviso] = useState(null);
  const avatarInput = useRef(null);

  if (cargando) return <ProfileSkeleton />;
  if (error || !perfil) {
    return <p className="text-center text-red-500">{t('perfil.errorCargar')}</p>;
  }

  const esPartner = perfil.rol_id === ROLES.PARTNER;
  const textosFoto = {
    documento: t('perfil.documento'),
    sinFoto: t('comun.sinFoto'),
    subiendo: t('comun.subiendo'),
    subir: t('comun.subirFoto'),
    cambiar: t('comun.cambiarFoto'),
  };
  const nombreCompleto = [perfil.nombre, perfil.apellido_pa, perfil.apellido_ma]
    .filter(Boolean)
    .join(' ');

  const abrir = (seccion, valores) => {
    setEditando(seccion);
    setBorrador(valores);
    setAviso(null);
  };

  const cerrar = () => {
    setEditando(null);
    setBorrador({});
  };

  const cambiar = (clave) => (evento) =>
    setBorrador((previo) => ({ ...previo, [clave]: evento.target.value }));

  // toda edicion pasa por aqui: guarda, refresca el perfil y avisa
  const guardar = async (accion, exito) => {
    setGuardando(true);
    try {
      const datos = await accion();
      setPerfil(datos.user);
      refrescarUsuario();
      setAviso({ mensaje: exito, tipo: 'success' });
      cerrar();
    } catch (fallo) {
      setAviso({ mensaje: traducirError(fallo.message) || t('comun.errorGuardar'), tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const subirFoto = async (archivo, campoDestino) => {
    setSubiendo(campoDestino);
    try {
      const esFoto = campoDestino === 'foto';
      if (!esFoto && (!TIPOS_FOTO.includes(archivo.type) || archivo.size > MAX_FOTO)) throw new Error(t('partners.invalid'));
      const datos = esFoto
        ? await updateProfile({ foto: await subirImagen(archivo) })
        : await updatePartnerData({ [campoDestino]: await subirDocumento(archivo, campoDestino) });
      setPerfil(datos.user);
      refrescarUsuario();
      setAviso({ mensaje: t('perfil.imagenActualizada'), tipo: 'success' });
    } catch (fallo) {
      setAviso({ mensaje: traducirError(fallo.message) || t('comun.errorImagen'), tipo: 'error' });
    } finally {
      setSubiendo('');
    }
  };

  return (
    <div className="space-y-6">
      {aviso && (
        <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />
      )}

      <section className="profile-id">
        <div className="profile-id-main">
          <Avatar
            nombre={perfil.nombre}
            apellido={perfil.apellido_pa}
            correo={perfil.correo_electronico}
            foto={perfil.foto || perfil.google_foto}
            tamano="lg"
          />

          <div className="min-w-0 flex-1">
            <h1>{nombreCompleto}</h1>
            <p>{perfil.correo_electronico}</p>
            <span className="profile-tag">
              {t(`roles.${perfil.rol_id}`, { defaultValue: NOMBRE_ROL[perfil.rol_id] })}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              onClick={() => avatarInput.current?.click()}
              disabled={subiendo === 'foto'}
              className="profile-action disabled:opacity-60"
            >
              <FiEdit2 />
              {subiendo === 'foto' ? t('comun.subiendo') : t('comun.cambiarFoto')}
            </button>
            {(perfil.foto || perfil.google_foto) && (
              <button
                type="button"
                onClick={() => guardar(() => updateProfile({ foto: '' }), t('perfil.fotoQuitada'))}
                className="profile-quitar"
              >
                {t('comun.quitar')}
              </button>
            )}
            <input
              ref={avatarInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(evento) =>
                evento.target.files?.[0] && subirFoto(evento.target.files[0], 'foto')
              }
            />
          </div>
        </div>
      </section>

      <SettingCard
        titulo={t('perfil.datosPersonales')}
        descripcion={t('perfil.datosPersonalesNota')}
      >
        <SettingRow
          etiqueta={t('perfil.nombres')}
          valor={perfil.nombre}
          onEditar={() => abrir('nombre', { nombre: perfil.nombre || '' })}
        >
          {editando === 'nombre' && (
            <EditForm
              guardando={guardando}
              onCancelar={cerrar}
              onGuardar={() =>
                guardar(
                  () => updateProfile({ nombre: borrador.nombre }),
                  t('perfil.nombreActualizado')
                )
              }
            >
              <input
                className={campo}
                value={borrador.nombre}
                onChange={cambiar('nombre')}
                placeholder={t('perfil.nombres')}
                autoFocus
              />
            </EditForm>
          )}
        </SettingRow>

        <SettingRow
          etiqueta={t('perfil.apellidos')}
          valor={[perfil.apellido_pa, perfil.apellido_ma].filter(Boolean).join(' ')}
          onEditar={() =>
            abrir('apellidos', {
              apellido_pa: perfil.apellido_pa || '',
              apellido_ma: perfil.apellido_ma || '',
            })
          }
        >
          {editando === 'apellidos' && (
            <EditForm
              guardando={guardando}
              onCancelar={cerrar}
              onGuardar={() =>
                guardar(
                  () =>
                    updateProfile({
                      apellido_pa: borrador.apellido_pa,
                      apellido_ma: borrador.apellido_ma,
                    }),
                  t('perfil.apellidosActualizados')
                )
              }
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  className={campo}
                  value={borrador.apellido_pa}
                  onChange={cambiar('apellido_pa')}
                  placeholder={t('perfil.apellidoPaterno')}
                  autoFocus
                />
                <input
                  className={campo}
                  value={borrador.apellido_ma}
                  onChange={cambiar('apellido_ma')}
                  placeholder={t('perfil.apellidoMaterno')}
                />
              </div>
            </EditForm>
          )}
        </SettingRow>

        <SettingRow
          etiqueta={t('perfil.correo')}
          valor={
            <span className="flex items-center gap-2">
              {perfil.correo_electronico}
              {perfil.correo_verificado && (
                <span className="flex items-center gap-1 text-xs text-secondary/70">
                  <FiCheckCircle /> {t('comun.verificado')}
                </span>
              )}
            </span>
          }
          onEditar={() => abrir('correo', { correo_electronico: '', contrasena: '' })}
        >
          {editando === 'correo' && (
            <EditForm
              guardando={guardando}
              onCancelar={cerrar}
              onGuardar={() =>
                guardar(
                  () => updateEmail(borrador.correo_electronico, borrador.contrasena),
                  t('perfil.correoActualizado')
                )
              }
            >
              <p className="text-sm text-gray-500">{t('perfil.avisoCorreo')}</p>
              <input
                className={campo}
                type="email"
                value={borrador.correo_electronico}
                onChange={cambiar('correo_electronico')}
                placeholder={t('perfil.nuevoCorreo')}
                autoFocus
              />
              <input
                className={campo}
                type="password"
                value={borrador.contrasena}
                onChange={cambiar('contrasena')}
                placeholder={t('perfil.contrasenaActual')}
              />
            </EditForm>
          )}
        </SettingRow>

        <div className="pt-4">
          <p className="font-medium text-secondary">{t('perfil.fechaRegistro')}</p>
          <p className="mt-0.5 text-gray-600">
            {fechaLarga(perfil.fecha_registro)}
          </p>
        </div>
      </SettingCard>
      {perfil.rol_id === ROLES.USUARIO && <PreferenciaUniversidad />}

      {esPartner && (
        <SettingCard
          titulo={t('perfil.datosPartner')}
          descripcion={t('perfil.datosPartnerNota')}
        >
          <SettingRow
            etiqueta={t('perfil.telefono')}
            valor={perfil.telefono}
            onEditar={() => abrir('telefono', { telefono: perfil.telefono || '' })}
          >
            {editando === 'telefono' && (
              <EditForm
                guardando={guardando}
                onCancelar={cerrar}
                onGuardar={() =>
                  guardar(
                    () => updatePartnerData({ telefono: borrador.telefono }),
                    t('perfil.telefonoActualizado')
                  )
                }
              >
                <input
                  className={campo}
                  value={borrador.telefono}
                  onChange={cambiar('telefono')}
                  placeholder="999 888 777"
                  autoFocus
                />
              </EditForm>
            )}
          </SettingRow>

          <SettingRow etiqueta={t('perfil.contactoPublico')} valor={perfil.correo_contacto}
            onEditar={() => abrir('correo_contacto', { correo_contacto: perfil.correo_contacto || '' })}>
            {editando === 'correo_contacto' && <EditForm guardando={guardando} onCancelar={cerrar}
              onGuardar={() => guardar(() => updatePartnerData({ correo_contacto: borrador.correo_contacto }), t('perfil.contactoActualizado'))}>
              <input className={campo} type="email" maxLength={150} value={borrador.correo_contacto}
                onChange={cambiar('correo_contacto')} placeholder="contacto@ejemplo.com" autoFocus />
            </EditForm>}
          </SettingRow>

          {['instagram', 'facebook'].map(red => (
            <SettingRow key={red} etiqueta={red === 'instagram' ? t('perfil.instagramPublico') : t('perfil.facebookPublico')}
              valor={perfil[red]} onEditar={() => abrir(red, { [red]: perfil[red] || '' })}>
              {editando === red && <EditForm guardando={guardando} onCancelar={cerrar}
                onGuardar={() => guardar(() => updatePartnerData({ [red]: borrador[red] }), t('perfil.enlaceActualizado'))}>
                <input className={campo} type="url" maxLength={250} value={borrador[red]}
                  onChange={cambiar(red)} placeholder={'https://www.' + red + '.com/tu-perfil'} autoFocus />
              </EditForm>}
            </SettingRow>
          ))}

          <SettingRow
            etiqueta={t('perfil.dni')}
            valor={perfil.n_dni}
            onEditar={() => abrir('dni', { n_dni: perfil.n_dni || '' })}
          >
            {editando === 'dni' && (
              <EditForm
                guardando={guardando}
                onCancelar={cerrar}
                onGuardar={() =>
                  guardar(
                    () => updatePartnerData({ n_dni: borrador.n_dni }),
                    t('perfil.dniActualizado')
                  )
                }
              >
                <input
                  className={campo}
                  value={borrador.n_dni}
                  onChange={cambiar('n_dni')}
                  placeholder="12345678"
                  maxLength={8}
                  autoFocus
                />
              </EditForm>
            )}
          </SettingRow>

          <SettingRow
            etiqueta={t('perfil.direccion')}
            valor={perfil.direccion}
            onEditar={() => abrir('direccion', { direccion: perfil.direccion || '' })}
          >
            {editando === 'direccion' && (
              <EditForm
                guardando={guardando}
                onCancelar={cerrar}
                onGuardar={() =>
                  guardar(
                    () => updatePartnerData({ direccion: borrador.direccion }),
                    t('perfil.direccionActualizada')
                  )
                }
              >
                <input
                  className={campo}
                  value={borrador.direccion}
                  onChange={cambiar('direccion')}
                  placeholder="Av. Siempre Viva 123, Lince"
                  autoFocus
                />
              </EditForm>
            )}
          </SettingRow>

          <SettingRow etiqueta={t('perfil.dniFrontal')}>
            <FotoDni
              url={perfil.dni_frontal}
              textos={textosFoto}
              subiendo={subiendo === 'dni_frontal'}
              onSubir={(archivo) => subirFoto(archivo, 'dni_frontal')}
            />
          </SettingRow>

          <SettingRow etiqueta={t('perfil.dniTrasero')}>
            <FotoDni
              url={perfil.dni_trasero}
              textos={textosFoto}
              subiendo={subiendo === 'dni_trasero'}
              onSubir={(archivo) => subirFoto(archivo, 'dni_trasero')}
            />
          </SettingRow>
        </SettingCard>
      )}
    </div>
  );
}
