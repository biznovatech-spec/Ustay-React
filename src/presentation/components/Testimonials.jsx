import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

import { fetchTestimonials } from '@/infrastructure/services/testimonial.service';
import { TestimonialsSkeleton } from '@/presentation/components/common/skeleton';
import ROOM from '@/presentation/assets/img/room.png';

// inicial del partner cuando no hay foto
const Inicial = ({ nombre }) => (
    <div className='w-16 h-16 rounded-full border-4 border-white shadow-lg bg-secondary text-white flex items-center justify-center text-xl font-semibold'>
        {(nombre || 'U').charAt(0).toUpperCase()}
    </div>
);

export default function Testimonials() {
    const { t } = useTranslation();
    const [testimonios, setTestimonios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [sinAvatar, setSinAvatar] = useState({});

    useEffect(() => {
        let vigente = true;

        fetchTestimonials()
            .then((data) => {
                if (vigente) setTestimonios(data);
            })
            .catch((error) => {
                console.error('Error al cargar testimonios:', error);
                if (vigente) setTestimonios([]);
            })
            .finally(() => {
                if (vigente) setCargando(false);
            });

        return () => {
            vigente = false;
        };
    }, []);

    // si no hay testimonios la seccion no se dibuja
    if (!cargando && testimonios.length === 0) return null;

    return (
        <div className='my-12 max-w-6xl mx-auto'>
            <div className='text-center mb-10'>
                <span className='text-primary uppercase tracking-widest'>
                    {t('inicio.testimoniosEtiqueta')}
                </span>
                <h1 className='font-bold text-3xl md:text-4xl mt-2'>
                    {t('inicio.testimoniosTitulo')}
                </h1>
            </div>

            {cargando ? (
                <TestimonialsSkeleton />
            ) : (
                <Swiper
                    modules={[Navigation]}
                    spaceBetween={30}
                    slidesPerView={1}
                    navigation
                    breakpoints={{
                        640: { slidesPerView: 1 },
                        768: { slidesPerView: 2 },
                        1024: { slidesPerView: 3 }
                    }}
                >
                    {testimonios.map((item) => (
                        <SwiperSlide key={item.testimonio_id}>
                            <div className='bg-white rounded-2xl overflow-hidden shadow-md relative mx-auto w-80'>
                                <img
                                    src={item.foto_fondo || ROOM}
                                    alt={`Cuarto de ${item.nombre}`}
                                    className='w-full h-48 object-cover'
                                    onError={(e) => { e.currentTarget.src = ROOM; }}
                                />

                                <div className='absolute top-44 left-1/2 transform -translate-x-1/2'>
                                    {item.avatar && !sinAvatar[item.testimonio_id] ? (
                                        <img
                                            src={item.avatar}
                                            alt={item.nombre}
                                            className='w-16 h-16 rounded-full border-4 border-white shadow-lg object-cover'
                                            onError={() =>
                                                setSinAvatar((prev) => ({ ...prev, [item.testimonio_id]: true }))
                                            }
                                        />
                                    ) : (
                                        <Inicial nombre={item.nombre} />
                                    )}
                                </div>

                                <div className='bg-white rounded-2xl px-4 pt-12 pb-6 text-center mt-6 mx-2 shadow-sm'>
                                    <h3 className='text-lg font-semibold'>{item.nombre}</h3>
                                    <span className='text-sm text-gray-500'>{item.cargo}</span>
                                    <p className='mt-3 text-sm text-gray-700'>{item.testimonio}</p>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            )}
        </div>
    );
}
