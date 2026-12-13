import { InView } from 'react-intersection-observer';
import useCountAnimate from '@/presentation/hooks/useCountAnimate';
import { useTranslation } from 'react-i18next';

export default function Associated() {
  const { t } = useTranslation();
  const partner = useCountAnimate(InView, 40, 2000);
  const avaible = useCountAnimate(InView, 30, 2000);
  const satisfied = useCountAnimate(InView, 100, 2000);
  const user = useCountAnimate(InView, 120, 2000);

  const metrics = [
    { label: t('inicio.metricaPartners'), value: partner, suffix: '+' },
    { label: t('inicio.metricaInmuebles'), value: avaible, suffix: '+' },
    { label: t('inicio.metricaSatisfechos'), value: satisfied, suffix: '%' },
    { label: t('inicio.metricaUsuarios'), value: user, suffix: '+' },
  ];

  return (
    <div className='flex flex-wrap my-8 justify-around md:my-8 sm:my-8 gap-8'>
      {metrics.map((metric, index) => (
        <div key={index} className='flex flex-col border-t-4 border-t-secondary p-4 rounded-br-2xl rounded-tl-2xl shadow-sm w-58 text-center'>
          <h1 className='font-semibold text-3xl text-center'>
            {metric.value} {metric.suffix}
          </h1>
          <p className='font-light whitespace-pre-line'>{metric.label}</p>
        </div>
      ))}
    </div>
  );
}
