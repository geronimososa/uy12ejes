import { useEffect, useRef, useState } from 'react';

const DURACION_CONTEO = 700;

const enServidor = typeof window === 'undefined';

export function sinMovimiento() {
  if (enServidor) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useVisible({ umbral = 0, margen = '0px' } = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => !enServidor && (sinMovimiento() || !('IntersectionObserver' in window)));

  useEffect(() => {
    if (visible || !ref.current) return undefined;
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) setVisible(true);
    }, { threshold: umbral, rootMargin: margen });
    observador.observe(ref.current);
    return () => observador.disconnect();
  }, [visible, umbral, margen]);

  return [ref, visible];
}

export function useConteo(valor, activo) {
  const [numero, setNumero] = useState(() => (sinMovimiento() ? valor : 0));

  useEffect(() => {
    if (!activo) return undefined;
    if (sinMovimiento()) {
      setNumero(valor);
      return undefined;
    }
    let cuadro;
    let inicio = null;
    function avanzar(ahora) {
      if (inicio === null) inicio = ahora;
      const t = Math.min(1, (ahora - inicio) / DURACION_CONTEO);
      setNumero(Math.round(valor * (1 - (1 - t) ** 3)));
      if (t < 1) cuadro = requestAnimationFrame(avanzar);
    }
    cuadro = requestAnimationFrame(avanzar);
    return () => cancelAnimationFrame(cuadro);
  }, [valor, activo]);

  return numero;
}
