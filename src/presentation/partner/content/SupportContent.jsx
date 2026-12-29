import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiChevronDown, FiGrid, FiHeadphones, FiHome, FiKey, FiMail, FiSearch, FiShield, FiTag, FiX } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { CONTACTO, enlaceCorreo, enlaceWhatsApp } from '@/shared/contacto';
import { normalizar } from '@/shared/texto';
import { preguntas, temas } from './soporte';
import { cuantos, tp } from '@/i18n/panel';

const iconos = [FiGrid, FiHome, FiKey, FiTag, FiShield];

function Ilustracion() {
  return (
    <svg aria-hidden="true" viewBox="0 0 310 190" fill="none" className="hidden w-72 shrink-0 md:block">
      <circle cx="160" cy="95" r="85" fill="#1d1a17" />
      <circle cx="160" cy="95" r="75" stroke="#1d1a17" strokeDasharray="3 7" />
      <g stroke="#ff9456" strokeWidth="3" strokeLinecap="round">
        <path d="M32 80h12m-6-6v12m217 50h14m-7-7v14M240 24l6-8m-1 17 11-4M57 143l-8 7" />
      </g>
      <g stroke="#1d1a17" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#fff6eb" d="M79 50h83q17 0 17 17v42q0 17-17 17h-51l-27 20 3-20h-8q-17 0-17-17V67q0-17 17-17Z" />
        <path stroke="#1d1a17" strokeWidth="6" d="M88 78h58m-58 18h35" />
        <path fill="#ff914b" d="M158 72h70q17 0 17 17v44q0 17-17 17h-4l4 20-28-20h-42q-17 0-17-17V89q0-17 17-17Z" />
        <path stroke="white" strokeWidth="6" d="M182 100c0-16 27-15 24 1-1 8-13 8-13 17" />
        <circle cx="193" cy="130" r="3.5" fill="white" stroke="none" />
        <circle cx="174" cy="49" r="24" fill="#fff" />
        <path d="m163 49 8 8 15-17" stroke="#ef601d" strokeWidth="5" />
      </g>
    </svg>
  );
}

function Contacto() {
  return (
    <aside className="self-start ims-superficie p-6 shadow-[0_12px_42px_#36281a0d]">
      <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-melocoton text-teja"><FiHeadphones size={24} /></span>
      <h2 className="text-xl font-semibold tracking-tight">{tp('¿Necesitas más ayuda?')}</h2>
      <p className="mb-5 mt-2 text-sm leading-6 text-suave">{tp('Cuéntanos en qué paso te quedaste y qué mensaje apareció.')}</p>
      <a href={enlaceCorreo('Soporte Viveaca · Panel del partner')}
        className="ui-button w-full">
        <FiMail size={19} /> {tp('Escribir por correo')} <FiArrowUpRight className="ml-auto" />
      </a>
      <a href={enlaceWhatsApp(CONTACTO.telefono)} target="_blank" rel="noopener noreferrer"
        data-variant="outline" className="ui-button mt-3 w-full">
        <FaWhatsapp size={20} className="text-emerald-700" /> {tp('Abrir WhatsApp')} <FiArrowUpRight className="ml-auto" />
      </a>
      <p className="mt-4 break-words text-center text-sm text-suave">{CONTACTO.correo}</p>
      <p className="mt-5 flex gap-2 border-t border-linea pt-4 text-xs leading-5 text-suave">
        <FiShield className="mt-1 shrink-0" /> {tp('Nunca compartas tu contraseña ni códigos de verificación.')}
      </p>
    </aside>
  );
}

export default function SupportContent() {
  const [texto, setTexto] = useState('');
  const [tema, setTema] = useState(0);
  const [abierta, setAbierta] = useState(null);
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  const resultados = preguntas.filter(({ grupo, titulo, respuesta, claves }) => {
    if (tema && tema !== grupo) return false;
    const contenido = normalizar([temas[grupo].nombre, titulo, respuesta, claves].map(x => tp(x)).join(' '));
    return palabras.every(palabra => contenido.includes(palabra));
  });

  function buscar(valor) {
    setTexto(valor);
    setAbierta(null);
  }

  return (
    <main className="ims-soporte pb-14 text-secondary">
      <header className="ims-ayuda">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-7 sm:px-8">
          <div className="w-full max-w-2xl">
            <h1 className="text-3xl font-semibold tracking-[-.035em] sm:text-4xl">{tp('¿Cómo podemos ayudarte?')}</h1>
{import.meta.env.DEV && <div className="my-3 flex flex-wrap gap-3 text-xs font-semibold underline"><a href="/faq" target="_blank" rel="noreferrer">{tp('FAQ')}</a><a href="/contact" target="_blank" rel="noreferrer">{tp('Contacto')}</a><a href="/complaints" target="_blank" rel="noreferrer">{tp('Libro de Reclamaciones')}</a></div>}
            <div role="search" className="mt-5 flex items-center gap-3 rounded-2xl bg-gray-50 px-5 text-tinta focus-within:ring-2 focus-within:ring-teja">
              <FiSearch size={20} className="shrink-0 text-gray-500" />
              <input value={texto} onChange={e => buscar(e.target.value)} aria-label={tp('Buscar en soporte')}
                placeholder={tp('Busca por tema o palabra clave')} className="min-w-0 flex-1 py-4 text-sm outline-none sm:text-base" />
              {texto && <button type="button" aria-label={tp('Limpiar búsqueda')} onClick={() => buscar('')} className="p-2"><FiX /></button>}
            </div>
          </div>
          <Ilustracion />
        </div>
      </header>
      <div className="mx-auto">
        <div role="group" aria-label={tp('Filtrar por tema')} className="flex flex-wrap gap-2 py-6 sm:gap-3">
          {temas.map(({ nombre }, i) => {
            const Icono = iconos[i];
            return <button type="button" key={nombre} aria-pressed={tema === i}
              onClick={() => { setTema(i); setAbierta(null); }}
              className="flex items-center gap-2 rounded-xl border border-linea bg-white px-4 py-2.5 text-sm font-medium hover:border-ambar aria-pressed:border-naranja aria-pressed:bg-papel aria-pressed:text-teja sm:px-5">
              <Icono aria-hidden />{tp(nombre)}
            </button>;
          })}
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <section className="min-w-0 ims-superficie px-5 shadow-[0_12px_42px_#36281a0d] sm:px-7">
            <div className="flex items-center justify-between gap-3 border-b border-linea py-5">
              <h2 className="text-xl font-semibold tracking-tight">{palabras.length ? tp('Resultados') : tp('Preguntas frecuentes')}</h2>
              <span role="status" className="text-sm text-suave">{cuantos(resultados.length, '{{n}} pregunta', '{{n}} preguntas')}</span>
            </div>
            {resultados.length === 0 && <div className="py-10 text-center">
              <p className="font-medium">{tp('No encontramos coincidencias.')}</p>
              <button type="button" className="mt-3 font-medium text-teja underline underline-offset-4" onClick={() => { buscar(''); setTema(0); }}>{tp('Ver todas las preguntas')}</button>
            </div>}
            {resultados.map(({ grupo, titulo, respuesta, id }) => {
              const abierto = abierta === id;
              const Icono = iconos[grupo];
              return <div key={id} className="border-b border-linea last:border-0">
                <h3><button type="button" aria-expanded={abierto} aria-controls={id} onClick={() => setAbierta(abierto ? null : id)}
                  className="flex w-full items-center gap-3 py-4 text-left text-sm font-semibold hover:text-orange-800 sm:gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-orange-50 text-orange-700"><Icono size={17} /></span>
                  {tp(titulo)}
                  <FiChevronDown className={'ml-auto shrink-0 transition-transform ' + (abierto ? 'rotate-180' : '')} />
                </button></h3>
                <div id={id} hidden={!abierto} className="pb-5 text-sm leading-6 text-slate-600 sm:pl-[52px] sm:pr-8">
                  <p>{tp(respuesta)}</p>
                  <Link to={temas[grupo].ruta} className="mt-3 inline-flex items-center gap-2 font-bold text-orange-800 hover:underline">{tp(temas[grupo].accion)} <FiArrowRight /></Link>
                </div>
              </div>;
            })}
          </section>
          <Contacto />
        </div>
      </div>
    </main>
  );
}
