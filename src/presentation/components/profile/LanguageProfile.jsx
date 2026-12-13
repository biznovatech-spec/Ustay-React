import { useTranslation } from 'react-i18next';
import { MdCheck } from 'react-icons/md';
import { IDIOMAS, cambiarIdioma } from '@/i18n';
import { SettingCard } from './piezas';

// el idioma se guarda en este navegador y se aplica sin recargar
export default function LanguageProfile() {
  const { t, i18n } = useTranslation();

  return (
    <div className="space-y-6">
      <SettingCard titulo={t('idioma.titulo')} descripcion={t('idioma.nota')}>
        <div className="space-y-2">
          {IDIOMAS.map(({ codigo }) => {
            const elegido = i18n.language === codigo;

            return (
              <button
                key={codigo}
                type="button"
                aria-pressed={elegido}
                onClick={() => cambiarIdioma(codigo)}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                  elegido
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-secondary/30 hover:bg-gray-50'
                }`}
              >
                <span>
                  <span className="block font-medium text-secondary">{t(`idioma.${codigo}`)}</span>
                  <span className="block text-sm text-gray-500">
                    {t(`idioma.${codigo}Detalle`)}
                  </span>
                </span>
                {elegido && <MdCheck className="text-xl text-primary" />}
              </button>
            );
          })}
        </div>
      </SettingCard>

      <p className="text-sm text-gray-500">{t('idioma.guardadoAqui')}</p>
    </div>
  );
}
