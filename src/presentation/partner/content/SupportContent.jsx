import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiChevronDown, FiGrid, FiHeadphones, FiHome, FiKey, FiMail, FiSearch, FiShield, FiTag, FiX } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { canales, normalizar, preguntas, temas } from './soporte';

const iconos = [FiGrid, FiHome, FiKey, FiTag, FiShield];

function Ilustracion() {
  return (
    <svg aria-hidden="true" viewBox="0 0 310 190" fill="none" className="hidden w-72 shrink-0 md:block">
      <circle cx="160" cy="95" r="85" fill="#202e43" />
      <circle cx="160" cy="95" r="75" stroke="#46556a" strokeDasharray="3 7" />
      <g stroke="#ff9456" strokeWidth="3" strokeLinecap="round">
        <path d="M32 80h12m-6-6v12m217 50h14m-7-7v14M240 24l6-8m-1 17 11-4M57 143l-8 7" />
      </g>
      <g stroke="#111827" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#fff6eb" d="M79 50h83q17 0 17 17v42q0 17-17 17h-51l-27 20 3-20h-8q-17 0-17-17V67q0-17 17-17Z" />
        <path stroke="#25364e" strokeWidth="6" d="M88 78h58m-58 18h35" />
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
    <aside className="self-start rounded-[22px] border border-[#eae8e5] bg-white p-6 shadow-[0_12px_42px_#36281a0d]">
      <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-[#fff0e6] text-[#b84609]"><FiHeadphones size={24} /></span>
      <h2 className="text-xl font-semibold tracking-tight">¿Necesitas más ayuda?</h2>
      <p className="mb-5 mt-2 text-[15px] leading-6 text-[#676460]">Cuéntanos en qué paso te quedaste y qué mensaje apareció.</p>
      <a href={'mailto:' + canales.correo + '?subject=' + encodeURIComponent('Soporte Viveaca · Panel IMS')}
        className="flex items-center gap-3 rounded-full bg-gradient-to-br from-[#f86b24] via-[#ff9522] to-[#ffbd35] px-5 py-3.5 text-[15px] font-semibold text-white">
        <FiMail size={19} /> Escribir por correo <FiArrowUpRight className="ml-auto" />
      </a>
      <a href={canales.whatsapp} target="_blank" rel="noopener noreferrer"
        className="mt-3 flex items-center gap-3 rounded-full border border-[#dfdcd9] px-5 py-3.5 text-[15px] font-semibold hover:bg-[#f3f1ee]">
        <FaWhatsapp size={20} className="text-emerald-700" /> Abrir WhatsApp <FiArrowUpRight className="ml-auto" />
      </a>
      <p className="mt-4 break-words text-center text-sm text-[#676460]">{canales.correo}</p>
      <p className="mt-5 flex gap-2 border-t border-[#eae8e5] pt-4 text-[13px] leading-5 text-[#676460]">
        <FiShield className="mt-1 shrink-0" /> Nunca compartas tu contraseña ni códigos de verificación.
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
    const contenido = normalizar([temas[grupo].nombre, titulo, respuesta, claves].join(' '));
    return palabras.every(palabra => contenido.includes(palabra));
  });

  function buscar(valor) {
    setTexto(valor);
    setAbierta(null);
  }

  return (
    <main className="pb-14 text-secondary">
      <header className="bg-[#211f1c] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-7 sm:px-8">
          <div className="w-full max-w-2xl">
            <p className="mb-2 flex items-center gap-2 text-sm font-medium text-[#ffbd35]"><FiHeadphones /> Soporte IMS</p>
            <h1 className="text-3xl font-semibold tracking-[-.035em] sm:text-4xl">¿Cómo podemos ayudarte?</h1>
{import.meta.env.DEV && <div className="my-3 flex flex-wrap gap-3 text-xs font-semibold underline"><a href="/faq" target="_blank" rel="noreferrer">FAQ</a><a href="/contact" target="_blank" rel="noreferrer">Contacto</a><a href="/complaints" target="_blank" rel="noreferrer">Libro de Reclamaciones</a></div>}
            <div role="search" className="mt-5 flex items-center gap-3 rounded-2xl bg-white px-5 text-[#211f1c] focus-within:ring-2 focus-within:ring-[#d9551a]">
              <FiSearch size={20} className="shrink-0 text-gray-500" />
              <input value={texto} onChange={e => buscar(e.target.value)} aria-label="Buscar en soporte"
                placeholder="Busca por tema o palabra clave" className="min-w-0 flex-1 py-4 text-sm outline-none sm:text-base" />
              {texto && <button type="button" aria-label="Limpiar búsqueda" onClick={() => buscar('')} className="p-2"><FiX /></button>}
            </div>
          </div>
          <Ilustracion />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div role="group" aria-label="Filtrar por tema" className="flex flex-wrap gap-2 py-6 sm:gap-3">
          {temas.map(({ nombre }, i) => {
            const Icono = iconos[i];
            return <button type="button" key={nombre} aria-pressed={tema === i}
              onClick={() => { setTema(i); setAbierta(null); }}
              className="flex items-center gap-2 rounded-full border border-[#eae8e5] bg-white px-4 py-2.5 text-[15px] font-medium hover:border-[#f3c7a6] aria-pressed:border-[#e8661f] aria-pressed:bg-[#fff7f1] aria-pressed:text-[#b84609] sm:px-5">
              <Icono aria-hidden />{nombre}
            </button>;
          })}
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <section className="min-w-0 rounded-[22px] border border-[#eae8e5] bg-white px-5 shadow-[0_12px_42px_#36281a0d] sm:px-7">
            <div className="flex items-center justify-between gap-3 border-b border-[#eae8e5] py-5">
              <h2 className="text-xl font-semibold tracking-tight">{palabras.length ? 'Resultados' : 'Preguntas frecuentes'}</h2>
              <span role="status" className="text-sm text-[#676460]">{resultados.length} {resultados.length === 1 ? 'pregunta' : 'preguntas'}</span>
            </div>
            {resultados.length === 0 && <div className="py-10 text-center">
              <p className="font-medium">No encontramos coincidencias.</p>
              <button type="button" className="mt-3 font-medium text-[#b84609] underline underline-offset-4" onClick={() => { buscar(''); setTema(0); }}>Ver todas las preguntas</button>
            </div>}
            {resultados.map(({ grupo, titulo, respuesta, id }) => {
              const abierto = abierta === id;
              const Icono = iconos[grupo];
              return <div key={id} className="border-b border-[#eae8e5] last:border-0">
                <h3><button type="button" aria-expanded={abierto} aria-controls={id} onClick={() => setAbierta(abierto ? null : id)}
                  className="flex w-full items-center gap-3 py-4 text-left text-[15px] font-semibold hover:text-orange-800 sm:gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-orange-50 text-orange-700"><Icono size={17} /></span>
                  {titulo}
                  <FiChevronDown className={'ml-auto shrink-0 transition-transform ' + (abierto ? 'rotate-180' : '')} />
                </button></h3>
                <div id={id} hidden={!abierto} className="pb-5 text-sm leading-6 text-slate-600 sm:pl-[52px] sm:pr-8">
                  <p>{respuesta}</p>
                  <Link to={temas[grupo].ruta} className="mt-3 inline-flex items-center gap-2 font-bold text-orange-800 hover:underline">{temas[grupo].accion} <FiArrowRight /></Link>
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
