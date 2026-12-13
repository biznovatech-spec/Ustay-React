import { MdOutlinePhone } from 'react-icons/md';
import { LuShieldCheck } from 'react-icons/lu';
import { SlEarphonesAlt } from 'react-icons/sl';
import { useTranslation } from 'react-i18next';

const APOYOS = [
    { clave: 'apoyo1', icon: <MdOutlinePhone size={32} className='text-white' /> },
    { clave: 'apoyo2', icon: <LuShieldCheck size={32} className='text-white' /> },
    { clave: 'apoyo3', icon: <SlEarphonesAlt size={32} className='text-white' /> },
];

export default function Support() {
    const { t } = useTranslation();

    return (
        <div className='flex justify-center my-4 flex-wrap gap-4'>
            {APOYOS.map((item) => (
                <div key={item.clave} className='w-96 flex items-center flex-col'>
                    <div className='rounded-full border-10 border-gray-400'>
                        <span className='block rounded-full border-1 p-3 bg-secondary-dark'>
                            {item.icon}
                        </span>
                    </div>
                    <div className='text-center space-y-2 mt-2'>
                        <h1 className='font-bold'>{t(`inicio.${item.clave}Titulo`)}</h1>
                        <span>{t(`inicio.${item.clave}Texto`)}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}
