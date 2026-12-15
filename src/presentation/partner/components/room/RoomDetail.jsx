import { useParams, Link } from 'react-router-dom';
import { useCallback, useState } from 'react';
import { fetchRoomById, fetchRooms } from '@/infrastructure/services/room.service';
import { addFavorite, getFavoriteOfRoom } from '@/infrastructure/services/favorite.service';
import { IoLocationSharp, IoPersonCircleOutline } from 'react-icons/io5';
import { PiHouseLineLight, PiStarThin } from 'react-icons/pi';
import { MdOutlinePhone } from 'react-icons/md';
import { CiAt } from 'react-icons/ci';
import {
    FaBolt,
    FaBroom,
    FaCar,
    FaFire,
    FaLock,
    FaTint,
    FaTshirt,
    FaWhatsapp,
} from 'react-icons/fa';
import { IconWifi as FaWifi } from '@/presentation/assets/icons/icon-wifi';
import MAP from '@/presentation/assets/img/background-map.png';
import Alert from '@/presentation/components/common/Alert';

import 'swiper/css';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import { SimilarRooms } from '@/presentation/components/room/SimilarRooms';
import MapSelector from '../MapSelector.jsx';
import { Rating } from '@/presentation/components/common/Rating';
import { RoomDetailSkeleton } from '@/presentation/components/common/skeleton';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';
import { copiarEnlaceCuarto } from '@/shared/rutasCuarto';
import { enlaceWhatsApp } from '@/shared/contacto';
import { fotoPublica } from '@/shared/fotos';

/* ---------- Specs helpers ---------- */
const SPECS = [
    { name: 'Tipo', value: (room) => room.tipo_cuarto },
    { name: 'Dimensiones', value: (room) => room.dimensiones || '—' },
    { name: 'Piso', value: (room) => room.n_piso || '—' },
    { name: 'Número', value: (room) => room.n_cuarto || '—' },
];

const RoomDetail = () => {
    const { id } = useParams();
    const usuarioId = useUsuarioId();

    const [showNotification, setShowNotification] = useState(false);
    const [notificationMsg, setNotificationMsg] = useState('');
    const [notificationType, setNotificationType] = useState('success');
    const [esFavorito, setEsFavorito] = useState(false);

    // el cuarto, los parecidos y si ya es favorito se piden a la vez, no uno detras de otro
    const consultar = useCallback(async () => {
        const detalle = await fetchRoomById(id);
        const [parecidos, favorito] = await Promise.all([
            fetchRooms({ tipo: detalle.cuarto?.tipo_cuarto, porPagina: 7 }),
            usuarioId ? getFavoriteOfRoom(usuarioId, id).catch(() => null) : null,
        ]);

        return {
            room: { ...detalle.cuarto, servicios: detalle.servicios, fotos: detalle.fotos || [] },
            similares: (parecidos.cuartos || []).filter((r) => r.cuarto_id !== Number(id)).slice(0, 6),
            favorito: Boolean(favorito?.favorito_id),
        };
    }, [id, usuarioId]);

    const { datos, cargando, error } = useConsulta(consultar);
    const room = datos?.room ?? null;
    const similarRooms = datos?.similares ?? [];

    // la respuesta manda mientras no se toque el corazon
    const guardado = esFavorito || Boolean(datos?.favorito);

    /* ---------- Favoritos ---------- */
    const handleAddFavorite = async () => {
        if (!usuarioId) return;

        if (guardado) {
            setNotificationMsg('Este cuarto ya está en tus favoritos.');
            setNotificationType('warning');
            setShowNotification(true);
            return;
        }

        try {
            await addFavorite(usuarioId, id);
            setEsFavorito(true);
            setNotificationMsg('Añadido a favoritos');
            setNotificationType('success');
        } catch (err) {
            setNotificationMsg(err.message || 'No se pudo guardar en favoritos');
            setNotificationType('error');
        }
        setShowNotification(true);
    };

    const compartir = async () => {
        const { enlace, copiado } = await copiarEnlaceCuarto(room);
        setNotificationMsg(copiado ? 'Enlace copiado' : enlace);
        setNotificationType(copiado ? 'success' : 'warning');
        setShowNotification(true);
    };

    // mientras llega la respuesta se dibuja el hueco, no el mensaje de que no existe
    if (cargando) return <RoomDetailSkeleton />;
    if (error || !room) return <p role="alert" className="py-10 text-center">No se pudo cargar el cuarto.</p>;

    return (
        <div className="pb-20">
            {showNotification && (
                <Alert
                    message={notificationMsg}
                    onClose={() => setShowNotification(false)}
                    type={notificationType}
                />
            )}

            <div className="flex gap-2 mb-8 h-108">
                <Swiper
                    grabCursor
                    autoplay={{ delay: 3000, disableOnInteraction: false }}
                    slidesPerView={3}
                    modules={[Autoplay]}
                    className="flex w-full"
                >
                    {room.fotos.length ? (
                        room.fotos.map((f, i) => (
                            <SwiperSlide key={i}>
                                <img
                                    src={fotoPublica(f.url_imagen, room.cuarto_id, i)}
                                    alt={room.tipo_cuarto}
                                    className="h-full w-full object-cover"
                                />
                            </SwiperSlide>
                        ))
                    ) : (
                        <SwiperSlide>
                            <div className="h-full flex items-center justify-center bg-gray-300">
                                <p>No imagen</p>
                            </div>
                        </SwiperSlide>
                    )}
                </Swiper>
            </div>

            <div className="flex justify-between mx-12 gap-4">
                <div className="max-w-4xl w-full">
                    <div className="bg-white rounded-lg p-4 mb-2">
                        <div className="flex items-center gap-2 text-sm mb-4">
                            <Link to="/home" className="text-orange-500">
                                Inicio
                            </Link>
                            <span>/</span>
                            <Link to="/room" className="text-orange-500">
                                Cuarto
                            </Link>
                            <span>/</span>
                            <span className="text-gray-600">
                                {room.tipo_cuarto} en {room.direccion_propiedad}
                            </span>
                        </div>

                        <h1 className="text-2xl font-semibold mb-1">
                            {room.tipo_cuarto} en {room.direccion_propiedad}
                        </h1>

                        <div className="flex items-center text-gray-400 mb-2">
                            <IoLocationSharp className="w-4 h-4 mr-1" />
                            {room.direccion_propiedad}
                            <Rating valor={room.valoracion || 0} className="ml-auto" />
                        </div>

                        <hr className="my-2" />

                        <p className="text-gray-600">{room.descripcion}</p>
                    </div>

                    <div className="grid grid-cols-4 gap-4 mb-2">
                        {SPECS.map(({ name, value }) => (
                            <div key={name} className="text-center bg-white p-4 rounded-lg">
                                <p className="text-gray-600">{name}</p>
                                <p className="font-semibold">{value(room)}</p>
                            </div>
                        ))}
                    </div>

                    {room.informacion_adicional && (
                        <div className="flex bg-white rounded-lg p-6 mb-2 gap-4">
                            <h2 className="text-xl font-semibold w-32">Información adicional</h2>
                            <span className="block w-px bg-gray-300"></span>
                            <div className="text-gray-600 text-sm">
                                {room.informacion_adicional.split('\n').map((l, i) => (
                                    <p key={i}>{l}</p>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex bg-white rounded-lg p-6 mb-2 gap-4">
                        <h2 className="text-xl font-semibold w-32">Servicios</h2>
                        <span className="block w-px bg-gray-300"></span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm w-full">
                            {room.servicios.length ? (
                                room.servicios.map((s) => (
                                    <div key={s.servicio_id} className="flex items-center gap-2">
                                        {s.servicio === 'WiFi' && <FaWifi />}
                                        {s.servicio === 'Agua' && <FaTint />}
                                        {s.servicio === 'Luz' && <FaBolt />}
                                        {s.servicio === 'Seguridad' && <FaLock />}
                                        {s.servicio === 'Calefacción' && <FaFire />}
                                        {s.servicio === 'Limpieza' && <FaBroom />}
                                        {s.servicio === 'Garage' && <FaCar />}
                                        {s.servicio === 'Lavandería' && <FaTshirt />}

                                        <span className="font-semibold">{s.servicio}:</span>
                                        <span>{s.descripcion || 'Sin descripción'}</span>
                                    </div>
                                ))
                            ) : (
                                <p>Aún no agregado</p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-lg p-6 mb-2">
                        <h2 className="text-xl font-semibold mb-4">Ubicación</h2>
                        {room.latitud && room.longitud ? (
                            <MapSelector
                                selectedCoords={{
                                    lat: parseFloat(room.latitud),
                                    lng: parseFloat(room.longitud),
                                }}
                                readOnly={true}
                            />
                        ) : (
                            // sin coordenadas el mapa se dibujaria en el vacio
                            <div className="flex h-64 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                                Este cuarto todavía no tiene ubicación en el mapa.
                            </div>
                        )}
                    </div>

                    {room.reglas && (
                        <div className="bg-white rounded-lg p-6 mb-8">
                            <h2 className="text-xl font-semibold mb-4">Reglas de la casa</h2>
                            <ul className="space-y-2">
                                {room.reglas.split(',').map((rule, i) => (
                                    <li key={i} className="flex items-center gap-2 text-gray-600">
                                        <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                                        {rule.trim()}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <aside className="bg-white h-fit w-80 shrink-0">
                    <div className="bg-secondary p-4 text-center text-white">
                        <div className="text-3xl font-normal">
                            <span className="text-lg">S/</span>
                            {room.precio}
                            <span className="text-lg">/{room.periodo}</span>
                        </div>
                        <button
                            onClick={handleAddFavorite}
                            disabled={guardado}
                            className="w-full border px-8 py-2 mt-2 disabled:opacity-60"
                        >
                            {guardado ? 'En tus favoritos' : 'Añadir a Favoritos'}
                        </button>
                        <button onClick={compartir} className="w-full border px-8 py-2 mt-2">Compartir</button>
                    </div>

                    <div className="p-4 space-y-2">
                        <div className="flex items-center gap-2 text-gray-600">
                            <IoPersonCircleOutline className="w-5 h-5 text-gray-500" />
                            {room.partner.nombre} {room.partner.apellido}
                        </div>
                        {room.propiedad_id && (
                            <Link
                                to={'/IMS/property/' + room.propiedad_id}
                                className="w-full border border-gray-500 rounded-sm py-1 text-gray-500 flex items-center justify-center gap-2"
                            >
                                <PiHouseLineLight className="w-4 h-4" />
                                Información de la casa
                            </Link>
                        )}
                    </div>

                    <div className="flex justify-center items-center gap-5 p-5 bg-gray-100 text-gray-500">
                        {room.partner?.telefono && (
                            <a href={'tel:' + room.partner.telefono} aria-label="Llamar al partner">
                                <MdOutlinePhone className="w-5 h-5" />
                            </a>
                        )}
                        {enlaceWhatsApp(room.partner?.telefono) && (
                            <a href={enlaceWhatsApp(room.partner.telefono)} target="_blank" rel="noreferrer" aria-label="Escribir por WhatsApp">
                                <FaWhatsapp className="w-5 h-5" />
                            </a>
                        )}
                        {room.partner?.correo && (
                            <a href={'mailto:' + room.partner.correo} aria-label="Escribir al correo del partner">
                                <CiAt className="w-5 h-5" />
                            </a>
                        )}
                    </div>

                    <div className="py-2 bg-background" />
                    <div className="flex py-4 justify-around items-center">
                        <span>Tu reseña</span>
                        <div className="flex gap-1 text-amber-500">
                            {[...Array(5)].map((_, i) => (
                                <PiStarThin key={i} size={14} />
                            ))}
                        </div>
                    </div>
                </aside>
            </div>

            <SimilarRooms cuartos={similarRooms} />
        </div>
    );
};

export default RoomDetail;
