import Pila from './Pila.jsx';
import { Progreso } from './Pregunta.jsx';

export default function Dilema({ dilema, numero, total, pasos, elegida, onElegir, onVolver }) {
  return (
    <section className="test">
      <Progreso hechos={pasos - total + numero - 1} pasos={pasos} />
      <Pila id={dilema.id} orden={numero} titulo={`Dilema ${numero} de ${total}: ${dilema.titulo}`}>
        <h2>{dilema.texto}</h2>
      </Pila>
      <div className="test-respuestas">
        <div className="respuestas">
          {dilema.opciones.map((o) => (
            <button
              type="button"
              key={o.id}
              className={`respuesta opcion${elegida === o.id ? ' elegida' : ''}`}
              onClick={() => onElegir(o.id)}
            >
              <span className="respuesta-letra" aria-hidden="true">{o.id}</span>
              {o.texto}
            </button>
          ))}
        </div>
        <div className="test-pie">
          <button type="button" className="volver" onClick={onVolver}>Volver</button>
        </div>
      </div>
    </section>
  );
}
