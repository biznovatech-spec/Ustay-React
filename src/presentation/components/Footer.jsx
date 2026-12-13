import { IconInstragram } from '@/presentation/assets/icons/icon-instragram';
import { IconWhatsapp } from '@/presentation/assets/icons/icon-whatsapp';
import { IconApple } from '@/presentation/assets/icons/icon-apple';
import { IconFacebook } from '@/presentation/assets/icons/icon-facebook';
import { IconPlayStore } from '@/presentation/assets/icons/icon-play-store';

import QrAplication from '@/presentation/assets/img/qr-aplication.png';
import { useTranslation } from 'react-i18next';

const ENLACES = ['terminos', 'privacidad', 'faq', 'mapa', 'reclamaciones'];

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className='bg-secondary-dark'>
      <div className='container mx-auto px-2 sm:px-3 lg:px-6 py-6 md:py-8'>
        <div className='flex flex-wrap justify-between px-18 gap-8 text-white'>
          <div className='w-[45%] lg:w-auto space-y-6'>
            <div className='space-y-2'>
              <h1 className='text-xl font-bold'>U Stay</h1>
              <p className='text-sm text-white/80'>{t('pie.lema')}</p>
            </div>
            <div className='space-y-2'>
              <p className='font-semibold'>{t('pie.oficina')}</p>
              <p className='text-sm text-white/80'>{t('pie.direccion')}</p>
            </div>
            <div className='space-y-2'>
              <div className='flex gap-2'>
                <p className='font-semibold'>{t('pie.telefono')}</p>
                <p className='text-white/80'>+51 918 955 833</p>
              </div>
              <div className='flex gap-2'>
                <p className='font-semibold'>{t('pie.correo')}</p>
                <p className='text-white/80'>ustayalquileres@gmail.com</p>
              </div>
            </div>
            <div className='space-y-1'>
              <h1 className='font-semibold'>{t('pie.horario')}</h1>
              <p className='text-sm text-white/80'>{t('pie.semana')}</p>
              <p className='text-sm text-white/80'>{t('pie.sabado')}</p>
            </div>
          </div>

          <div className='w-[45%] lg:w-auto space-y-6'>
            <div className='space-y-3'>
              <h1 className='text-lg font-semibold'>{t('pie.enlaces')}</h1>
              <nav className='flex flex-col space-y-2'>
                {ENLACES.map((clave) => (
                  <a
                    key={clave}
                    href='#'
                    className='text-sm sm:text-base text-white/80 hover:text-white transition-colors'>
                    {t(`pie.${clave}`)}
                  </a>
                ))}
              </nav>
            </div>
            <div className='flex gap-4'>
              <nav className='flex flex-wrap gap-4'>
                <IconFacebook className='w-8 h-8' />
                <IconWhatsapp className='w-8 h-8' />
                <IconInstragram className='w-8 h-8' />
                <IconApple className='w-8 h-8' />
              </nav>
            </div>
          </div>

          <div className='w-full lg:w-auto lg:flex lg:justify-end'>
            <div className='space-y-4 flex flex-col items-center lg:items-end'>
              <h1 className='text-lg font-semibold'>{t('pie.descarga')}</h1>
              <div className='flex gap-4 '>
                <IconApple className='w-8 h-8 text-gray-400' />
                <IconPlayStore className='w-8 h-8 text-gray-400' />
              </div>
              <div>
                {/* Add your QR code or app preview image here */}
                <img src={QrAplication} alt="" className='w-28 h-28' />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='mx-20 border-t border-white/10'>
        <div className='container mx-auto px-2 sm:px-6 lg:px-4 py-6'>
          <div className='space-y-2 text-sm text-white/80'>
            <p className='font-semibold'>{t('pie.derechos')}</p>
            <p>{t('pie.razonSocial')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
