import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import ejes from '../data/ejes.json';
import perfiles from '../data/perfiles.json';
import { etiqueta } from '../logic/compas.js';
import { PAGINAS, aplicarMeta } from '../logic/metaPerfil.js';
import Ideologias from './Ideologias.jsx';
import Retrato from './Retrato.jsx';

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

function Cabecera({ titulo, bajada }) {
  return (
    <header className="pagina-cabeza">
      <h1>{titulo}</h1>
      <p className="bajada">{bajada}</p>
    </header>
  );
}

function Invitacion() {
  return (
    <aside className="cierre-franja">
      <h2>¿Con quién de esta lista coincidís más?</h2>
      <Link className="boton boton-amarillo" to="/test">Hacer el test</Link>
    </aside>
  );
}

export function Personalidades() {
  usarPagina('personalidades');
  return (
    <main className="contenedor pagina">
      <Cabecera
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
          <h2>{g.nombre}</h2>
          <ul className="retratos">
            {g.miembros.map((r) => <Retrato key={r.id} perfil={r} detalle={etiqueta(r.vector, ejes)} />)}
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
        titulo="Ideologías por espectro"
        bajada={`${ideologias.length} tradiciones uruguayas y corrientes universales, ubicadas con las mismas 120 afirmaciones del test.`}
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
        titulo="Los partidos con bancas en Diputados"
        bajada="Legislatura 2025-2030. Cada partido se ubica respondiendo el mismo test a partir de sus votos, su programa y las declaraciones de sus dirigentes."
      />
      <ul className="retratos">
        {partidosPorBancas.map((p) => (
          <Retrato key={p.id} perfil={p} detalle={etiqueta(p.vector, ejes)} extra={`${p.bancas} ${p.bancas === 1 ? 'banca' : 'bancas'} de 99`} />
        ))}
      </ul>
      <p className="nota">¿Querés ver dos partidos frente a frente? <Link to="/comparar">Comparalos eje por eje</Link>.</p>
      <Invitacion />
    </main>
  );
}
