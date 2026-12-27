import { useState } from 'react';
import ejes from '../data/ejes.json';
import fotos from '../data/fotos.json';
import { rankear } from '../logic/calculo.js';
import { etiqueta } from '../logic/compas.js';
import { ideologias, partidos, referentes } from './Secciones.jsx';

const HOJAS = ['orsi', 'lacalle-pou', 'mujica', 'jorge-batlle', 'manini']
  .map((id) => referentes.find((r) => r.id === id))
  .filter(Boolean)
  .map((persona) => ({
    persona,
    etiqueta: etiqueta(persona.vector, ejes),
    ideologia: rankear(persona.vector, ideologias)[0],
    partidos: rankear(persona.vector, partidos).slice(0, 3),
  }));

export default function Papeletas() {
  const [primera, setPrimera] = useState(0);
  const siguiente = HOJAS[(primera + 1) % HOJAS.length].persona.nombre;

  return (
    <div className="papeletas">
      <button
        type="button"
        className="papeletas-pila"
        onClick={() => setPrimera((prev) => (prev + 1) % HOJAS.length)}
        aria-label={`Ver el ejemplo de ${siguiente}`}
      >
        {HOJAS.map((hoja, i) => {
          const lugar = (i - primera + HOJAS.length) % HOJAS.length;
          return (
            <span key={hoja.persona.id} className="papeleta" data-lugar={lugar} aria-hidden={lugar !== 0}>
              <span className="papeleta-quien">Si respondieras como {hoja.persona.nombre}</span>
              <span className={`papeleta-retrato${i % 2 ? ' celeste' : ''}`}>
                <img src={fotos[hoja.persona.id].archivo} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="papeleta-cuerpo">
                <strong>{hoja.etiqueta}</strong>
                <span className="papeleta-fila"><span>{hoja.ideologia.perfil.nombre}</span><span>{hoja.ideologia.porcentaje} %</span></span>
                {hoja.partidos.map((fila) => (
                  <span className="papeleta-fila" key={fila.perfil.id}><span>{fila.perfil.nombre}</span><span>{fila.porcentaje} %</span></span>
                ))}
              </span>
            </span>
          );
        })}
      </button>
      <p className="nota">Ejemplo de resultado. Tocá la hoja para ver otro.</p>
    </div>
  );
}
