import { Link } from 'react-router-dom';
import { agruparPorEspectro } from '../logic/espectros.js';
import EjesVivos from './EjesVivos.jsx';
import Foto from './Foto.jsx';
import MapaVivo from './MapaVivo.jsx';
import Papeletas from './Papeletas.jsx';
import { ideologias, partidos, partidosPorBancas, referentes } from './Secciones.jsx';
import { AVISO_ACTUALIZACION } from '../data/actualizacion.js';
import '../inicio.css';

const CARAS = ['orsi', 'lacalle-pou', 'mujica', 'sanguinetti', 'batlle-ordonez', 'wilson', 'cosse', 'manini', 'seregni', 'ojeda', 'argimon', 'herrera']
  .map((id) => referentes.find((r) => r.id === id))
  .filter(Boolean);
const ESPECTROS = agruparPorEspectro(ideologias);

function Explorar() {
  return (
    <ul className="explora">
      <li>
        <Link className="explora-tarjeta" to="/personalidades">
          <div className="explora-mosaico" aria-hidden="true">
            {CARAS.map((r) => <span key={r.id}><Foto perfil={r} tamano={160} /></span>)}
          </div>
          <div className="explora-texto">
            <h3>Personalidades</h3>
            <p>{referentes.length} referentes, de Artigas a Orsi, ubicados en los 12 ejes.</p>
            <span className="explora-ver">Ver todas</span>
          </div>
        </Link>
      </li>
      <li>
        <Link className="explora-tarjeta" to="/ideologias">
          <div className="explora-espectro" aria-hidden="true">
            {ESPECTROS.map((g) => <span key={g.id} style={{ flexGrow: g.miembros.length, background: g.color }} />)}
          </div>
          <div className="explora-texto">
            <h3>Ideologías</h3>
            <p>{ideologias.length} tradiciones en {ESPECTROS.length} espectros: del batllismo al libertarismo.</p>
            <span className="explora-ver">Ver todas</span>
          </div>
        </Link>
      </li>
      <li>
        <Link className="explora-tarjeta" to="/partidos">
          <div className="explora-logos" aria-hidden="true">
            {partidosPorBancas.map((p) => <Foto key={p.id} perfil={p} tamano={48} />)}
          </div>
          <div className="explora-texto">
            <h3>Partidos</h3>
            <p>Los {partidos.length} partidos con bancas en Diputados y dónde se ubica cada uno.</p>
            <span className="explora-ver">Ver todos</span>
          </div>
        </Link>
      </li>
    </ul>
  );
}

export default function Inicio({ onComenzar, onNavegar, enCurso, onContinuar, onVerResultado, posiciones }) {
  let principal = { texto: 'Descubrir mi perfil', accion: onComenzar };
  if (posiciones) principal = { texto: 'Ver mi resultado', accion: onVerResultado };
  if (enCurso) principal = { texto: `Continuar el test: ${enCurso.actual} de ${enCurso.total}`, accion: onContinuar };

  return (
    <main className="portada">
      <MapaVivo titulo="¿Realmente conocés tu ideología política?" posiciones={posiciones}>
        <p>
          {posiciones
            ? 'Este es tu lugar según tu último resultado. Movete por el mapa y mirá a quién tendrías al lado en otro punto.'
            : 'Movete por el mapa y mirá a quién tendrías al lado. Después hacé el test y descubrí dónde estás de verdad.'}
        </p>
        <div className="mapa-acciones">
          <button type="button" className="boton boton-amarillo" onClick={principal.accion}>{principal.texto}</button>
          <button type="button" className="boton boton-secundario" onClick={() => onNavegar('como-funciona')}>Cómo funciona</button>
        </div>
      </MapaVivo>

      <section className="seccion" id="como-funciona">
        <div className="funciona">
          <div>
            <h2>Cuatro pasos, sin registro</h2>
            <p className="bajada">Es gratis, es anónimo y el resultado sale al instante.</p>
            <ol className="funciona-pasos">
              <li><strong>Elegís el formato</strong>Rápido (48 afirmaciones, unos 6 minutos) o completo (120, unos 15 minutos).</li>
              <li><strong>Respondés afirmaciones</strong>Sobre principios y sobre debates uruguayos concretos: la dictadura, la LUC, las AFAP, la laicidad, el Mercosur. Podés decir "No sé" y no cuenta.</li>
              <li><strong>Resolvés 8 dilemas</strong>Escenarios uruguayos de opción múltiple que tocan varios ejes a la vez.</li>
              <li><strong>Ves tu resultado</strong>Tu posición en los 12 ejes, en el compás uruguayo y frente a la ventana de Overton, y los partidos, referentes e ideologías más afines. Podés compartirlo con un link.</li>
            </ol>
          </div>
          <Papeletas />
        </div>
        <p className="nota">Tus respuestas no salen de tu navegador. Las ubicaciones de partidos, referentes e ideologías salen de responder el mismo test, a partir de sus votos, programas y declaraciones públicas. {AVISO_ACTUALIZACION}</p>
      </section>

      <section className="seccion" id="explorar">
        <h2>Explorá dónde está cada uno</h2>
        <p className="bajada">Partidos, referentes e ideologías respondieron el mismo test. Mirá dónde quedó cada uno antes o después de hacerlo vos.</p>
        <Explorar />
      </section>

      <section className="seccion" id="ejes">
        <h2>Los 12 ejes, uno por uno</h2>
        <p className="bajada">Podés estar en un extremo en un eje y en el centro en otro: el test muestra esa combinación en vez de promediarla. Elegí un eje y mirá cómo se reacomodan todos.</p>
        <EjesVivos posiciones={posiciones} />
      </section>

      <section className="cierre-franja">
        <h2>¿Dónde estás parado vos?</h2>
        <button type="button" className="boton boton-amarillo" onClick={onComenzar}>Descubrir mi perfil</button>
      </section>
    </main>
  );
}
