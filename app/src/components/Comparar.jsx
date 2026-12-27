import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ejes from '../data/ejes.json';
import perfiles from '../data/perfiles.json';
import { afinidad, tieneDato } from '../logic/calculo.js';
import { centroUruguayo, etiqueta, posicionCompas } from '../logic/compas.js';
import Compas from './Compas.jsx';
import Ejes12 from './Ejes12.jsx';
import Foto from './Foto.jsx';

const partidos = perfiles.filter((p) => p.tipo === 'partido');
const centro = centroUruguayo(partidos);
const porId = Object.fromEntries(perfiles.map((p) => [p.id, p]));
const nombreEje = Object.fromEntries(ejes.map((e) => [e.id, e.nombre]));
const GRUPOS = [
  { tipo: 'partido', nombre: 'Partidos' },
  { tipo: 'referente', nombre: 'Personalidades' },
  { tipo: 'ideologia', nombre: 'Ideologías' },
];
const VACIO = '-';
const TITULO_BASE = 'uy12ejes · Test político uruguayo de 12 ejes';
const ordenados = [...perfiles].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

function Selector({ etiquetaTexto, valor, onCambiar }) {
  return (
    <label>
      {etiquetaTexto}
      <select value={valor ?? ''} onChange={(e) => onCambiar(e.target.value)}>
        <option value="">Elegí un perfil</option>
        {GRUPOS.map((g) => (
          <optgroup key={g.tipo} label={g.nombre}>
            {ordenados.filter((p) => p.tipo === g.tipo).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

function Cara({ perfil, clase }) {
  return (
    <Link className="comparar-cara" to={`/perfil/${perfil.id}`}>
      {perfil.tipo !== 'ideologia' ? <Foto perfil={perfil} tamano={192} diferida={false} /> : null}
      <strong><i className={clase} />{perfil.nombre}</strong>
      <span>{etiqueta(perfil.vector, ejes)}</span>
    </Link>
  );
}

export default function Comparar() {
  const { a, b } = useParams();
  const navigate = useNavigate();
  const perfilA = a ? porId[a] : null;
  const perfilB = b ? porId[b] : null;

  useEffect(() => {
    document.title = perfilA && perfilB ? `${perfilA.nombre} vs. ${perfilB.nombre} · uy12ejes` : 'Comparar perfiles · uy12ejes';
    return () => {
      document.title = TITULO_BASE;
    };
  }, [perfilA, perfilB]);

  function elegir(nuevoA, nuevoB) {
    const partes = nuevoB ? [nuevoA || VACIO, nuevoB] : [nuevoA].filter(Boolean);
    navigate(['/comparar', ...partes].join('/'), { replace: true });
  }

  const comparacion = perfilA && perfilB ? afinidad(perfilA.vector, perfilB.vector) : null;
  const valor = (perfil, eje) => (tieneDato(perfil.vector[eje.id]) ? Math.round(perfil.vector[eje.id]) : '–');

  return (
    <section className="perfil">
      <header className="pagina-cabeza">
        <h1>Dos perfiles, eje por eje</h1>
        <p className="bajada">Elegí dos partidos, personalidades o ideologías para ver en qué se parecen y en qué no.</p>
      </header>
      <div className="selectores">
        <Selector etiquetaTexto="Primer perfil" valor={perfilA?.id} onCambiar={(id) => elegir(id, perfilB?.id)} />
        <Selector etiquetaTexto="Segundo perfil" valor={perfilB?.id} onCambiar={(id) => elegir(perfilA?.id, id)} />
      </div>
      {(a && a !== VACIO && !perfilA) || (b && !perfilB) ? <p className="nota">Alguno de los perfiles de la dirección no existe. Elegilo de la lista.</p> : null}

      {comparacion ? (
        <>
          <div className="comparar-frente">
            <Cara perfil={perfilA} clase="perfil" />
            <div className="comparar-afinidad">
              <p className="porcentaje">{comparacion.porcentaje} %</p>
              <p><strong>de afinidad</strong></p>
              <p>
                Coinciden en {comparacion.coinciden.map((e) => nombreEje[e]).join(' y ')}; difieren en {comparacion.difieren.map((e) => nombreEje[e]).join(' y ')}.
                {comparacion.ejesComparados < 12 ? ` Comparados en ${comparacion.ejesComparados} de 12 ejes.` : ''}
              </p>
            </div>
            <Cara perfil={perfilB} clase="otro" />
          </div>

          <div className="dos-columnas">
            <div>
              <h2>Los 12 ejes</h2>
              <Ejes12 vector={perfilA.vector} otro={perfilB.vector} claseOtro="otro" texto={(eje) => `${valor(perfilA, eje)} y ${valor(perfilB, eje)}`} />
              <p className="leyenda-puntos"><span><i className="perfil" />{perfilA.nombre}</span><span><i className="otro" />{perfilB.nombre}</span></p>
            </div>
            <div>
              <h2>Compás</h2>
              <Compas
                marcas={[
                  { clase: 'perfil', rotulo: perfilA.nombre, punto: posicionCompas(perfilA.vector) },
                  { clase: 'otro', rotulo: perfilB.nombre, punto: posicionCompas(perfilB.vector) },
                ]}
                partidos={partidos}
                centro={centro}
              />
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
