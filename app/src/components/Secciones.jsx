import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import ejes from '../data/ejes.json';
import perfiles from '../data/perfiles.json';
import { etiqueta } from '../logic/compas.js';
import { PAGINAS, aplicarMeta } from '../logic/metaPerfil.js';
import Foto from './Foto.jsx';
import Ideologias from './Ideologias.jsx';

export const partidos = perfiles.filter((p) => p.tipo === 'partido');
export const referentes = perfiles.filter((p) => p.tipo === 'referente');
export const ideologias = perfiles.filter((p) => p.tipo === 'ideologia');
export const partidosPorBancas = [...partidos].sort((a, b) => b.bancas - a.bancas);

const GRUPOS = [
  ...partidos.map((p) => ({ id: p.id, nombre: p.nombre })),
  { id: 'otros-partidos', nombre: 'Otros partidos' },
  { id: 'independientes', nombre: 'Independientes, organizaciones y figuras sin partido' },
]
  .map((g) => ({ ...g, miembros: referentes.filter((r) => r.grupo === g.id) }))
  .filter((g) => g.miembros.length > 0);

function usarPagina(clave) {
  useEffect(() => {
    window.scrollTo(0, 0);
    return aplicarMeta(PAGINAS[clave].titulo, PAGINAS[clave].descripcion);
  }, [clave]);
}

export function TarjetaPerfil({ perfil, extra }) {
  const ubicados = Object.values(perfil.vector).filter((v) => v !== null).length;
  return (
    <li>
      <Link className="tarjeta-perfil" to={`/perfil/${perfil.id}`}>
        <div className="tarjeta-perfil-cabeza">
          <Foto perfil={perfil} tamano={52} />
          <strong>{perfil.nombre}</strong>
        </div>
        <span className="tarjeta-region">{etiqueta(perfil.vector, ejes)}</span>
        <p>{perfil.descripcion}</p>
        {ubicados < 12 ? (
          <p className="tarjeta-nota">Ubicado en {ubicados} de 12 ejes: en el resto no tenía posición en su época.</p>
        ) : null}
        {extra ? <p className="tarjeta-extra">{extra}</p> : null}
      </Link>
    </li>
  );
}

function Cabecera({ sobretitulo, titulo, bajada }) {
  return (
    <header className="pagina-cabeza">
      <p className="sobretitulo">{sobretitulo}</p>
      <h1>{titulo}</h1>
      <p className="bajada">{bajada}</p>
    </header>
  );
}

function Invitacion() {
  return (
    <aside className="invitacion">
      <p>¿Con quién de esta lista coincidís más?</p>
      <Link className="boton boton-amarillo" to="/test">Hacer el test <span aria-hidden="true">→</span></Link>
    </aside>
  );
}

export function Personalidades() {
  usarPagina('personalidades');
  return (
    <main className="contenedor pagina">
      <Cabecera
        sobretitulo="Personalidades"
        titulo={`${referentes.length} referentes de la política uruguaya`}
        bajada="Agrupados por partido. Las figuras históricas se ubican por las posiciones de su época."
      />
      <nav className="saltos" aria-label="Ir a un grupo">
        {GRUPOS.map((g) => (
          <a key={g.id} href={`#grupo-${g.id}`}>{g.nombre.split(',')[0]} <span>{g.miembros.length}</span></a>
        ))}
      </nav>
      {GRUPOS.map((g) => (
        <section key={g.id} className="grupo" id={`grupo-${g.id}`}>
          <h2 className="subtitulo-grupo">{g.nombre} <span className="cantidad">{g.miembros.length}</span></h2>
          <ul className="grilla">
            {g.miembros.map((r) => <TarjetaPerfil key={r.id} perfil={r} />)}
          </ul>
        </section>
      ))}
      <Invitacion />
    </main>
  );
}

export function PaginaIdeologias() {
  usarPagina('ideologias');
  return (
    <main className="contenedor pagina">
      <Cabecera
        sobretitulo="Ideologías"
        titulo="Ideologías por espectro"
        bajada="Tradiciones uruguayas y corrientes universales, ubicadas en el compás con las mismas 120 afirmaciones del test."
      />
      <Ideologias ideologias={ideologias} />
      <Invitacion />
    </main>
  );
}

export function Partidos() {
  usarPagina('partidos');
  return (
    <main className="contenedor pagina">
      <Cabecera
        sobretitulo="Partidos políticos"
        titulo="Los partidos con bancas en Diputados"
        bajada="Legislatura 2025-2030. Cada partido se ubica respondiendo el mismo test a partir de sus votos, su programa y las declaraciones de sus dirigentes."
      />
      <ul className="grilla">
        {partidosPorBancas.map((p) => (
          <TarjetaPerfil key={p.id} perfil={p} extra={`${p.bancas} ${p.bancas === 1 ? 'banca' : 'bancas'} de 99`} />
        ))}
      </ul>
      <p className="nota">¿Querés ver dos partidos frente a frente? <Link to="/comparar">Comparalos eje por eje</Link>.</p>
      <Invitacion />
    </main>
  );
}
