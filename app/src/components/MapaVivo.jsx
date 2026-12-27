import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { crearCampo } from '../logic/campo.js';
import { centroUruguayo, posicionCompas } from '../logic/compas.js';
import Foto from './Foto.jsx';
import { partidos, referentes } from './Secciones.jsx';

const GENTE = referentes.map((perfil) => ({ perfil, ...posicionCompas(perfil.vector) }));
const CERCANOS = 3;
const PASO_TECLADO = 4;
const AIRE = 24;
const BAJO_ROTULO = 9;
const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

function medidas() {
  return window.innerWidth <= 1000
    ? { chico: 8, grande: 21, vos: 26 }
    : { chico: 13, grande: 28, vos: 32 };
}

const acotar = (valor) => Math.max(2, Math.min(98, valor));

export default function MapaVivo({ titulo, posiciones, children }) {
  const cajaRef = useRef(null);
  const textoRef = useRef(null);
  const vosRef = useRef(null);
  const hilosRef = useRef(null);
  const moverRef = useRef(null);
  const [cercanos, setCercanos] = useState([]);

  useEffect(() => {
    const caja = cajaRef.current;
    const hilos = [...hilosRef.current.children];
    const yo = { ...(posiciones ? posicionCompas(posiciones) : centroUruguayo(partidos)) };
    let elegidos = [];

    const aPixeles = ({ x, y }) => ({ x: (x / 100) * caja.clientWidth, y: (1 - y / 100) * caja.clientHeight });

    const campo = crearCampo(caja, [...caja.querySelectorAll('.cara')], {
      alPintar: (nodos) => {
        const punto = aPixeles(yo);
        elegidos.forEach((indice, i) => {
          hilos[i].setAttribute('x1', punto.x);
          hilos[i].setAttribute('y1', punto.y);
          hilos[i].setAttribute('x2', nodos[indice].x);
          hilos[i].setAttribute('y2', nodos[indice].y);
        });
      },
    });

    function actualizar() {
      const { chico, grande, vos } = medidas();
      const punto = aPixeles(yo);
      vosRef.current.style.transform = `translate(${punto.x}px, ${punto.y}px)`;
      campo.ponerEstorbo({ x: punto.x, y: punto.y + BAJO_ROTULO, radio: vos });
      const distancias = campo.nodos.map((n, i) => ({ i, d: Math.hypot(n.metaX - punto.x, n.metaY - punto.y) }));
      elegidos = distancias.sort((a, b) => a.d - b.d).slice(0, CERCANOS).map(({ i }) => i);
      campo.nodos.forEach((n, i) => {
        const cerca = elegidos.includes(i);
        n.metaRadio = cerca ? grande : chico;
        n.el.classList.toggle('cerca', cerca);
      });
      setCercanos((prev) => (prev.join() === elegidos.join() ? prev : elegidos));
      campo.mover();
    }

    function ubicar() {
      campo.nodos.forEach((n, i) => {
        const meta = aPixeles(GENTE[i]);
        n.metaX = meta.x;
        n.metaY = meta.y;
      });
      actualizar();
    }

    const inicio = aPixeles(yo);
    campo.nodos.forEach((n, i) => {
      n.x = inicio.x + (i % 7) - 3;
      n.y = inicio.y + (i % 5) - 2;
    });
    ubicar();

    function sobreTexto({ clientX, clientY }) {
      const texto = textoRef.current.getBoundingClientRect();
      return clientX > texto.left - AIRE && clientX < texto.right + AIRE && clientY < texto.bottom + AIRE;
    }

    function seguir(evento) {
      if (sobreTexto(evento)) return;
      const marco = caja.getBoundingClientRect();
      yo.x = acotar(((evento.clientX - marco.left) / marco.width) * 100);
      yo.y = acotar((1 - (evento.clientY - marco.top) / marco.height) * 100);
      actualizar();
    }

    moverRef.current = (dx, dy) => {
      yo.x = acotar(yo.x + dx * PASO_TECLADO);
      yo.y = acotar(yo.y + dy * PASO_TECLADO);
      actualizar();
    };

    const observador = new ResizeObserver(ubicar);
    observador.observe(caja);
    caja.addEventListener('pointermove', seguir);
    caja.addEventListener('pointerdown', seguir);
    return () => {
      observador.disconnect();
      caja.removeEventListener('pointermove', seguir);
      caja.removeEventListener('pointerdown', seguir);
      campo.parar();
    };
  }, [posiciones]);

  function alTeclear(evento) {
    const flecha = FLECHAS[evento.key];
    if (!flecha) return;
    evento.preventDefault();
    moverRef.current(...flecha);
  }

  return (
    <section className="mapa-vivo" id="arriba">
      <div className="mapa-brillo" aria-hidden="true" />
      <h1>{titulo}</h1>
      <div className="mapa-panel">
        <div className="mapa-texto" ref={textoRef}>{children}</div>
        <div className="mapa-territorio" ref={cajaRef}>
          <span className="mapa-polo norte">Más autoridad y orden</span>
          <span className="mapa-polo sur">Más libertades y garantías</span>
          <span className="mapa-polo oeste">Más Estado</span>
          <span className="mapa-polo este">Más mercado</span>
          <svg className="mapa-hilos" aria-hidden="true" ref={hilosRef}>
            {Array.from({ length: CERCANOS }, (_, i) => <line key={i} />)}
          </svg>
          {GENTE.map(({ perfil }) => (
            <span className="cara" key={perfil.id} aria-hidden="true"><Foto perfil={perfil} tamano={64} diferida={false} prioridad="low" /></span>
          ))}
          <button type="button" className="mapa-vos" ref={vosRef} onKeyDown={alTeclear} aria-label="Tu punto en el mapa. Movelo con las flechas del teclado.">
            <span>Vos</span>
          </button>
        </div>
        <div className="mapa-lectura">
          <p>En este punto, los más cercanos son</p>
          <ul aria-live="polite">
            {cercanos.map((i) => (
              <li key={GENTE[i].perfil.id}><Link to={`/perfil/${GENTE[i].perfil.id}`}>{GENTE[i].perfil.nombre}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
