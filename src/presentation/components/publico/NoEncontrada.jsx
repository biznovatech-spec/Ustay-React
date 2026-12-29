import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTitulo } from '@/presentation/hooks/useTitulo';
import { FiSearch } from 'react-icons/fi';
import { Button } from '@/presentation/components/common/Button';
import { useArriba } from '@/presentation/hooks/useArriba';
import './pagina.css';
import './no-encontrada.css';

// una direccion que no existe tiene que dejar seguir: buscar un cuarto o volver
export default function NoEncontrada({ panel = false }) {
  const { t } = useTranslation();
  useTitulo(t('pagina404.titulo'));
  const navegar = useNavigate();
  const [texto, setTexto] = useState('');
  useArriba();

  if (panel) {
    return (
      <main className="pagina perdida" data-panel>
        <div>
          <h1>{t('pagina404.titulo')}</h1>
          <p className="pagina-intro">{t('pagina404.textoPanel')}</p>
          <div className="pagina-acciones"><Button to="/IMS">{t('pagina404.panel')}</Button></div>
        </div>
      </main>
    );
  }

  const buscar = (evento) => {
    evento.preventDefault();
    const busqueda = texto.trim();
    navegar(busqueda ? '/room?buscar=' + encodeURIComponent(busqueda) : '/room');
  };

  return (
    <main className="pagina perdida">
      <div>
        <h1>{t('pagina404.titulo')}</h1>
        <p className="pagina-intro">{t('pagina404.texto')}</p>
        <form role="search" className="pagina-buscar" onSubmit={buscar}>
          <FiSearch aria-hidden />
          <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)}
            aria-label={t('pagina404.buscar')} placeholder={t('pagina404.buscar')} />
          <Button type="submit">{t('pagina404.accion')}</Button>
        </form>
        <div className="pagina-acciones">
          <Button variant="outline" to="/home">{t('pagina404.inicio')}</Button>
          <Button variant="outline" to="/help">{t('ayuda.pagina')}</Button>
        </div>
      </div>
      <img src="/home/bedroom.webp" alt="" width="760" height="504" />
    </main>
  );
}
