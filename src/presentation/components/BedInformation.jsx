import BEDINFORMATION from '@/presentation/assets/img/bed-information.webp'
import { useTranslation } from 'react-i18next'

export default function BedInformation() {
    const { t } = useTranslation();

    return (
        <div className='flex justify-center my-4 flex-col items-center '>
            <div className='text-center w-216 '>
                <h1 className='text-primary text-2xl'>{t('inicio.manifiesto')}</h1>
            </div>
            <div>
                <img src={BEDINFORMATION} alt="" className='drop-shadow-2xl' />
            </div>
        </div>
    )
}