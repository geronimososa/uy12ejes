import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

const CLAVE_TEMA = 'uy12ejes-tema';

function temaActual() {
  if (typeof document === 'undefined') return 'dark';
  const elegido = document.documentElement.dataset.theme;
  if (elegido === 'light' || elegido === 'dark') return elegido;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const ANCLAS = [
  { id: 'como-funciona', texto: 'Cómo funciona' },
  { id: 'ejes', texto: 'Los 12 ejes' },
];

const PAGINAS = [
  { ruta: '/personalidades', texto: 'Personalidades' },
  { ruta: '/ideologias', texto: 'Ideologías' },
  { ruta: '/partidos', texto: 'Partidos' },
];

export default function Encabezado({ onNavegar, rutaTest }) {
  const [tema, setTema] = useState(temaActual);
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!abierto) return undefined;
    function alTeclear(evento) {
      if (evento.key === 'Escape') setAbierto(false);
    }
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierto]);

  useEffect(() => {
    setAbierto(false);
  }, [pathname]);

  function cambiarTema() {
    const nuevo = tema === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nuevo;
    setTema(nuevo);
    try {
      window.localStorage.setItem(CLAVE_TEMA, nuevo);
    } catch {
      return;
    }
  }

  function irAncla(evento, id) {
    evento.preventDefault();
    setAbierto(false);
    onNavegar(id);
  }

  return (
    <header className={`encabezado${abierto ? ' menu-abierto' : ''}`}>
      <div className="encabezado-interior">
        <button type="button" className="marca" onClick={() => onNavegar('arriba')} aria-label="uy12ejes, ir al inicio">
          <span className="marca-uy">uy</span><span className="marca-12">12</span>ejes
        </button>
        <nav className="menu" id="menu-principal" aria-label="Secciones">
          {ANCLAS.map((a) => (
            <a key={a.id} href={`/#${a.id}`} onClick={(e) => irAncla(e, a.id)}>{a.texto}</a>
          ))}
          {PAGINAS.map((p) => (
            <NavLink key={p.ruta} to={p.ruta} onClick={() => setAbierto(false)}>{p.texto}</NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="cambiar-tema"
          onClick={cambiarTema}
          aria-label={tema === 'dark' ? 'Pasar a modo claro' : 'Pasar a modo oscuro'}
          title={tema === 'dark' ? 'Modo claro' : 'Modo oscuro'}
        >
          {tema === 'dark' ? (
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor" /><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></g></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" fill="currentColor" /></svg>
          )}
        </button>
        {pathname.startsWith('/test') ? null : (
          <Link className="boton boton-amarillo boton-comenzar" to={rutaTest} onClick={() => setAbierto(false)}>
            Comenzar <span aria-hidden="true">→</span>
          </Link>
        )}
        <button
          type="button"
          className="abrir-menu"
          aria-expanded={abierto}
          aria-controls="menu-principal"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setAbierto((prev) => !prev)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            {abierto ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>
    </header>
  );
}
