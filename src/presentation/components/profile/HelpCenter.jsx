import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowRight, FiPlus, FiSearch, FiX } from 'react-icons/fi';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useArriba } from '@/presentation/hooks/useArriba';
import CanalesContacto from '@/presentation/components/publico/CanalesContacto';
import { normalizar } from '@/shared/texto';
import '@/presentation/components/publico/pagina.css';
import './ayuda.css';

// cada pregunta con la pagina donde se resuelve, si la hay; la ultima marca pide sesion
const TEMAS = [
  ['buscar', [
    ['p1', '/room', 'cabecera.cuartos'], ['p10'],
    ['p2', '/favorite', 'cabecera.favoritos'], ['p7', '/encuentra-por-mi', 'encuentra.titulo'],
  ]],
  ['reservar', [['p3'], ['p8'], ['p9']]],
  ['cuenta', [['p6'], ['p11', '/profile/security', 'perfil.nav.seguridad', true], ['p12', '/complaints', 'pie.reclamaciones']]],
  ['publicar', [['p4', '/ascendPartner', 'pie.partner'], ['p13'], ['p5']]],
];

// como pagina propia (/help) o como un apartado del perfil: cambia el nivel de los titulos
export default function HelpCenter({ pagina = false }) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [texto, setTexto] = useState('');
  const campo = useRef(null);
  useArriba(pagina);

  const Marco = pagina ? 'main' : 'section';
  const Titulo = pagina ? 'h1' : 'h2';
  const Tema = pagina ? 'h2' : 'h3';

  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  const buscando = palabras.length > 0;
  const temas = TEMAS.map(([tema, preguntas]) => {
    const nombre = t(`ayuda.temas.${tema}`);
    const visibles = preguntas
      .map(([clave, ruta, enlace, conSesion]) => ({
        clave, ruta: conSesion && !isAuthenticated ? null : ruta, enlace,
        pregunta: t(`ayuda.${clave}`), respuesta: t(`ayuda.${clave.replace('p', 'r')}`),
      }))
      .filter(({ pregunta, respuesta }) => {
        const contenido = normalizar([nombre, pregunta, respuesta].join(' '));
        return palabras.every((palabra) => contenido.includes(palabra));
      });
    return { tema, nombre, visibles };
  }).filter(({ visibles }) => visibles.length);
  const total = temas.reduce((suma, { visibles }) => suma + visibles.length, 0);

  const limpiar = () => {
    setTexto('');
    campo.current?.focus();
  };

  return (
    <Marco className="pagina ayuda" data-apartado={!pagina || undefined}>
      <header>
        <Titulo>{t('ayuda.pagina')}</Titulo>
        <p className="pagina-intro">{t('ayuda.intro')}</p>
        <div role="search" className="pagina-buscar">
          <FiSearch aria-hidden />
          <input ref={campo} type="search" value={texto} onChange={(e) => setTexto(e.target.value)}
            aria-label={t('ayuda.buscar')} placeholder={t('ayuda.buscar')} />
          {texto && <button type="button" onClick={limpiar} aria-label={t('ayuda.limpiar')}><FiX aria-hidden /></button>}
        </div>
        <p role="status" className="ayuda-estado">
          {buscando && (total ? t('ayuda.resultados', { count: total }) : t('ayuda.sinResultados', { texto: texto.trim() }))}
        </p>
        {buscando && !total && <button type="button" className="pagina-enlace" onClick={limpiar}>{t('ayuda.verTodas')}</button>}
      </header>

      {temas.map(({ tema, nombre, visibles }) => (
        <section key={tema} className="pagina-tramo" aria-labelledby={`ayuda-${tema}`}>
          <Tema id={`ayuda-${tema}`}>{nombre}</Tema>
          <div>
            {visibles.map(({ clave, ruta, enlace, pregunta, respuesta }) => (
              // al buscar, la respuesta sale abierta: es lo que se vino a leer
              <details key={clave + buscando} open={buscando}>
                <summary>{pregunta}<FiPlus aria-hidden /></summary>
                <div>
                  <p>{respuesta}</p>
                  {ruta && <Link className="pagina-enlace" to={ruta}>{t(enlace)}<FiArrowRight aria-hidden /></Link>}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}

      <section className="pagina-tramo" aria-labelledby="ayuda-contacto">
        <div>
          <Tema id="ayuda-contacto">{t('ayuda.contactoTitulo')}</Tema>
          <p className="pagina-nota">{t('ayuda.contactoNota')}</p>
        </div>
        <CanalesContacto />
      </section>
    </Marco>
  );
}
