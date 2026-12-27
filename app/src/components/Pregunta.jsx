import { RESPUESTAS } from '../logic/calculo.js';
import Pila from './Pila.jsx';

const ESCALA = RESPUESTAS.filter((r) => r.valor !== null);
const NO_SE = RESPUESTAS.find((r) => r.valor === null);
const TONO = { 1: 'tono-1', 0.75: 'tono-2', 0.5: 'tono-3', 0.25: 'tono-4', 0: 'tono-5' };

export default function Pregunta({ afirmacion, numero, total, pasos, elegida, onResponder, onVolver }) {
  return (
    <section className="test">
      <Progreso hechos={numero - 1} pasos={pasos} />
      <Pila id={afirmacion.id} orden={numero} titulo={`Afirmación ${numero} de ${total}`}>
        <h2>{afirmacion.texto}</h2>
        {afirmacion.tipo === 'uruguaya' ? <span className="pila-tema">Tema uruguayo</span> : null}
        {afirmacion.ayuda ? (
          <details>
            <summary>¿De qué se trata?</summary>
            <p>{afirmacion.ayuda}</p>
          </details>
        ) : null}
      </Pila>
      <div className="test-respuestas">
        <div className="respuestas">
          {ESCALA.map((r) => (
            <button
              type="button"
              key={r.texto}
              className={`respuesta ${TONO[r.valor]}${elegida === r.valor ? ' elegida' : ''}`}
              onClick={() => onResponder(r.valor)}
            >
              <span className="respuesta-marca" aria-hidden="true" />
              {r.texto}
            </button>
          ))}
        </div>
        <div className="test-pie">
          <button type="button" className="volver" onClick={onVolver}>Volver</button>
          <button
            type="button"
            className={`nose${elegida === null ? ' elegida' : ''}`}
            onClick={() => onResponder(NO_SE.valor)}
          >
            {NO_SE.texto}
          </button>
        </div>
      </div>
    </section>
  );
}

export function Progreso({ hechos, pasos }) {
  return (
    <div className="progreso-barra" role="progressbar" aria-label="Avance del test" aria-valuemin={0} aria-valuemax={pasos} aria-valuenow={hechos}>
      <div style={{ width: `${(100 * hechos) / pasos}%` }} />
    </div>
  );
}
