import { useState } from 'react';
import Carrousel from '@/presentation/user/components/NewCarrousel';
import { useTranslation } from 'react-i18next';

// cada boton es una consulta al servidor, no un filtro sobre lo ya descargado
const BOTONES = [
  { key: 'destacados', params: { orden: 'valoracion', direccion: 'desc' } },
  { key: 'accesible', params: { precioMax: 400 } },
  { key: 'minidepartamento', params: { tipo: 'Minidepartamento' } },
  { key: 'valoradas', params: { valoraciones: [5] } },
];

const CHIPS = {
  destacados: 'chipDestacados',
  accesible: 'chipAccesible',
  minidepartamento: 'chipMinidepartamento',
  valoradas: 'chipValoradas',
};

export default function Quarters() {
  const { t } = useTranslation();
  const [activo, setActivo] = useState('');

  const alternar = (key) => setActivo(activo === key ? '' : key);
  const params = BOTONES.find((boton) => boton.key === activo)?.params || {};

  return (
    <div className='flex justify-center text-center'>
      <div className='flex flex-col gap-4'>
        <div>
          <span className='text-gray-600 text-xl'>{t('inicio.inmueblesEtiqueta')}</span>
          <h1 className='text-4xl font-bold bg-gradient-to-l from-orange-400 via-orange-600 to-orange-800 bg-clip-text text-transparent'>
            {t('inicio.inmueblesTitulo')}
          </h1>
        </div>

        <div className='flex justify-center gap-4 flex-wrap'>
          {BOTONES.map(({ key }) => (
            <button
              key={key}
              onClick={() => alternar(key)}
              className={`${activo === key ? 'bg-primary text-white' : 'bg-gray-200'} px-3 py-1 rounded-full hover:bg-gray-300`}
            >
              {t(`inicio.${CHIPS[key]}`)}
            </button>
          ))}
        </div>

        <div className='overflow-hidden'>
          <Carrousel filtros={params} />
        </div>
      </div>
    </div>
  );
}
