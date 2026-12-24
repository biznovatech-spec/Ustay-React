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
            const elegido = i18n.resolvedLanguage === codigo;

            return (
              <button
                key={codigo}
                type="button"
                aria-pressed={elegido}
                onClick={() => cambiarIdioma(codigo)}
                className="profile-option"
              >
                <span>
                  <strong>{t(`idioma.${codigo}`)}</strong>
                  <small>
                    {t(`idioma.${codigo}Detalle`)}
                  </small>
                </span>
                {elegido && <MdCheck />}
              </button>
            );
          })}
        </div>
      </SettingCard>

      <p className="profile-nota">{t('idioma.guardadoAqui')}</p>
    </div>
  );
}
