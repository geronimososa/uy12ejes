import { useEffect, useRef, useState } from 'react';
import { sinMovimiento } from '../logic/movimiento.js';

const ARRASTRE_MINIMO = 50;
const PAUSA_AJUSTE = 450;

export default function CarruselTarjetas({ tarjetas, objetivo }) {
  const pistaRef = useRef(null);
  const arrastreRef = useRef(null);
  const [activa, setActiva] = useState(0);
  const [alto, setAlto] = useState(undefined);

  useEffect(() => {
    const nodo = pistaRef.current.children[activa].firstElementChild;
    objetivo.current = nodo;
    const observador = new ResizeObserver(() => setAlto(nodo.offsetHeight));
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [activa, objetivo]);

  function ir(indice) {
    const destino = Math.max(0, Math.min(tarjetas.length - 1, indice));
    const pista = pistaRef.current;
    pista.scrollTo({ left: pista.children[destino].offsetLeft, behavior: sinMovimiento() ? 'auto' : 'smooth' });
  }

  function alDesplazar() {
    const pista = pistaRef.current;
    const paso = pista.children[1].offsetLeft;
    setActiva(Math.max(0, Math.min(tarjetas.length - 1, Math.round(pista.scrollLeft / paso))));
  }

  function empezar(evento) {
    if (evento.pointerType !== 'mouse' || evento.button !== 0) return;
    const pista = pistaRef.current;
    pista.setPointerCapture(evento.pointerId);
    pista.classList.add('arrastrando');
    arrastreRef.current = { x: evento.clientX, desde: pista.scrollLeft, indice: activa };
  }

  function arrastrar(evento) {
    if (!arrastreRef.current) return;
    pistaRef.current.scrollLeft = arrastreRef.current.desde - (evento.clientX - arrastreRef.current.x);
  }

  function soltar(evento) {
    if (!arrastreRef.current) return;
    const { x, indice } = arrastreRef.current;
    const movido = evento.clientX - x;
    arrastreRef.current = null;
    if (movido < -ARRASTRE_MINIMO) ir(indice + 1);
    else if (movido > ARRASTRE_MINIMO) ir(indice - 1);
    else ir(indice);
    setTimeout(() => {
      if (!arrastreRef.current) pistaRef.current?.classList.remove('arrastrando');
    }, PAUSA_AJUSTE);
  }

  return (
    <div className="carrusel">
      <div
        className="carrusel-pista"
        ref={pistaRef}
        style={{ height: alto }}
        onScroll={alDesplazar}
        onPointerDown={empezar}
        onPointerMove={arrastrar}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onDragStart={(evento) => evento.preventDefault()}
      >
        {tarjetas.map((t, i) => (
          <div className="carrusel-tarjeta" key={t.id} aria-hidden={i !== activa}>{t.contenido}</div>
        ))}
      </div>
      <div className="carrusel-elegir">
        <div className="carrusel-botones" role="group" aria-label="Elegir la tarjeta para compartir">
          {tarjetas.map((t, i) => (
            <button key={t.id} type="button" aria-pressed={i === activa} onClick={() => ir(i)}>{t.nombre}</button>
          ))}
        </div>
        <span>Deslizá para cambiarla. Se comparte la que estás viendo.</span>
      </div>
    </div>
  );
}
