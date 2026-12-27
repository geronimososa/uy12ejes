import { useState } from 'react';
import { sinMovimiento } from '../logic/movimiento.js';

function Hoja({ titulo, children }) {
  return (
    <>
      <p className="pila-titulo">{titulo}</p>
      <div className="pila-texto">{children}</div>
    </>
  );
}

export default function Pila({ id, orden, titulo, children }) {
  const [actual, setActual] = useState({ id, orden, titulo, contenido: children, entrada: '' });
  const [saliente, setSaliente] = useState(null);

  if (actual.id !== id) {
    const avanza = orden > actual.orden;
    const quieto = sinMovimiento();
    setSaliente(avanza && !quieto ? actual : null);
    setActual({ id, orden, titulo, contenido: children, entrada: avanza ? 'sube' : 'vuelve' });
  }

  return (
    <div className="pila" aria-live="polite">
      <span className="pila-hoja pila-fondo" aria-hidden="true" />
      <div className={`pila-hoja ${actual.entrada}`} key={id}>
        <Hoja titulo={titulo}>{children}</Hoja>
      </div>
      {saliente ? (
        <div className="pila-hoja sale" key={`sale-${saliente.id}`} aria-hidden="true" onAnimationEnd={() => setSaliente(null)}>
          <Hoja titulo={saliente.titulo}>{saliente.contenido}</Hoja>
        </div>
      ) : null}
    </div>
  );
}
