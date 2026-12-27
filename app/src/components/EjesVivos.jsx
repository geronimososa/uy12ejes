import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ejes from '../data/ejes.json';
import { crearCampo } from '../logic/campo.js';
import { useVisible } from '../logic/movimiento.js';
import Foto from './Foto.jsx';
import { referentes } from './Secciones.jsx';

const MARGEN = 40;

function medidas() {
  return window.innerWidth <= 1000 ? { chico: 10, grande: 20 } : { chico: 17, grande: 28 };
}

function lectura(eje, valor) {
  const redondo = Math.round(valor);
  if (redondo === 50) return 'en el centro';
  return redondo < 50 ? `${100 - redondo} % hacia ${eje.poloA}` : `${redondo} % hacia ${eje.poloB}`;
}

export default function EjesVivos({ posiciones }) {
  const [eje, setEje] = useState(ejes.find((e) => e.id === 'economia') ?? ejes[0]);
  const [elegido, setElegido] = useState(null);
  const [visibleRef, visible] = useVisible({ umbral: 0.15 });
  const campoRef = useRef(null);
  const listaRef = useRef(null);
  const persona = elegido === null ? null : referentes[elegido];

  useEffect(() => {
    const caja = visibleRef.current;
    const campo = crearCampo(caja, [...caja.querySelectorAll('.cara')], { vertical: true });
    campo.nodos.forEach((n, i) => {
      n.x = caja.clientWidth / 2 + (i % 7) - 3;
      n.y = caja.clientHeight / 2 + (i % 5) - 2;
    });
    campoRef.current = campo;
    return () => campo.parar();
  }, [visibleRef]);

  useEffect(() => {
    if (!visible) return undefined;
    const caja = visibleRef.current;
    const campo = campoRef.current;
    function acomodar() {
      const { chico, grande } = medidas();
      campo.nodos.forEach((n, i) => {
        const valor = referentes[i].vector[eje.id];
        n.visto = valor !== null && valor !== undefined;
        n.metaX = MARGEN + ((valor ?? 50) / 100) * (caja.clientWidth - MARGEN * 2);
        n.metaY = caja.clientHeight / 2 + (i % 2 ? 1 : -1) * (i % 5);
        n.metaRadio = i === elegido ? grande : chico;
        n.el.classList.toggle('cerca', i === elegido);
      });
      campo.mover();
    }
    const observador = new ResizeObserver(acomodar);
    observador.observe(caja);
    acomodar();
    return () => observador.disconnect();
  }, [visible, eje, elegido, visibleRef]);

  function apuntar(evento) {
    const marco = visibleRef.current.getBoundingClientRect();
    const x = evento.clientX - marco.left;
    const y = evento.clientY - marco.top;
    const bajo = campoRef.current.nodos.findIndex((n) => n.visto && Math.hypot(n.x - x, n.y - y) <= n.radio + 3);
    if (bajo !== -1) setElegido(bajo);
  }

  useEffect(() => {
    const boton = listaRef.current.querySelector('[aria-pressed="true"]');
    listaRef.current.scrollLeft = boton.offsetLeft - (listaRef.current.clientWidth - boton.offsetWidth) / 2;
  }, [eje]);

  function elegirEje(nuevo) {
    setEje(nuevo);
    if (elegido !== null && referentes[elegido].vector[nuevo.id] === null) setElegido(null);
  }

  return (
    <div className="ejes-vivos">
      <div className="ejes-lista" ref={listaRef} role="group" aria-label="Elegir eje">
        {ejes.map((e) => (
          <button key={e.id} type="button" aria-pressed={e.id === eje.id} onClick={() => elegirEje(e)}>{e.nombre}</button>
        ))}
      </div>
      <div className="ejes-detalle">
        <p className="ejes-descripcion">{eje.descripcion}</p>
        <div
          className="ejes-enjambre"
          ref={visibleRef}
          role="img"
          aria-label={`Las personalidades ubicadas entre ${eje.poloA} y ${eje.poloB}`}
          onPointerMove={apuntar}
          onPointerDown={apuntar}
        >
          {referentes.map((perfil) => (
            <span className="cara" key={perfil.id}><Foto perfil={perfil} tamano={64} /></span>
          ))}
          {posiciones ? (
            <span className="ejes-vos" style={{ left: `calc(${MARGEN}px + (100% - ${MARGEN * 2}px) * ${posiciones[eje.id] / 100})` }}><span>Vos</span></span>
          ) : null}
        </div>
        <p className="ejes-polos"><span>{eje.poloA}</span><span>{eje.poloB}</span></p>
        <p className="ejes-persona" aria-live="polite">
          {persona ? (
            <><Link to={`/perfil/${persona.id}`}>{persona.nombre}</Link>, {lectura(eje, persona.vector[eje.id])}</>
          ) : 'Tocá una cara para ver quién es y dónde está.'}
        </p>
      </div>
    </div>
  );
}
