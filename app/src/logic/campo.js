import { sinMovimiento } from './movimiento.js';

const BASE = 32;
const PASOS_MAXIMOS = 220;
const MS_POR_PASO = 1000 / 60;
const PAUSA_MAXIMA = 500;

export function crearCampo(caja, elementos, { vertical = false, alPintar = null } = {}) {
  const frenoX = vertical ? 0.12 : 1;
  const resorteY = vertical ? 0.05 : 0.1;
  const nodos = elementos.map((el) => ({ el, x: 0, y: 0, metaX: 0, metaY: 0, radio: 2, metaRadio: 2, visto: true }));
  let estorbo = null;
  let cuadro = null;
  let restantes = 0;
  let anterior = null;
  let pendiente = 0;

  function separar() {
    for (let i = 0; i < nodos.length; i += 1) {
      const a = nodos[i];
      if (!a.visto) continue;
      for (let j = i + 1; j < nodos.length; j += 1) {
        const b = nodos[j];
        if (!b.visto) continue;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        const minimo = a.radio + b.radio + 2;
        if (dx * dx + dy * dy >= minimo * minimo) continue;
        if (Math.abs(dx) + Math.abs(dy) < 0.2) dx = i % 2 ? 0.2 : -0.2;
        if (vertical && Math.abs(dy) < 0.5) dy = i % 2 ? 1 : -1;
        const distancia = Math.hypot(dx, dy);
        const empuje = (minimo - distancia) / distancia / 2;
        if (empuje <= 0) continue;
        a.x -= dx * empuje * frenoX;
        a.y -= dy * empuje;
        b.x += dx * empuje * frenoX;
        b.y += dy * empuje;
      }
    }
  }

  function esquivar() {
    if (!estorbo) return;
    nodos.forEach((n) => {
      const dx = n.x - estorbo.x;
      const dy = n.y - estorbo.y;
      const distancia = Math.hypot(dx, dy) || 0.1;
      const minimo = n.radio + estorbo.radio;
      if (distancia >= minimo) return;
      n.x = estorbo.x + (dx / distancia) * minimo;
      n.y = estorbo.y + (dy / distancia) * minimo;
    });
  }

  function paso() {
    const antes = nodos.map((n) => [n.x, n.y]);
    nodos.forEach((n) => {
      n.x += (n.metaX - n.x) * 0.1;
      n.y += (n.metaY - n.y) * resorteY;
      n.radio += (n.metaRadio - n.radio) * 0.16;
    });
    separar();
    separar();
    separar();
    esquivar();
    const ancho = caja.clientWidth;
    const alto = caja.clientHeight;
    let movimiento = 0;
    nodos.forEach((n, i) => {
      n.x = Math.max(n.radio + 4, Math.min(ancho - n.radio - 4, n.x));
      n.y = Math.max(n.radio + 4, Math.min(alto - n.radio - 4, n.y));
      movimiento = Math.max(movimiento, Math.abs(n.x - antes[i][0]) + Math.abs(n.y - antes[i][1]), Math.abs(n.metaRadio - n.radio));
    });
    return movimiento;
  }

  function pintar() {
    nodos.forEach((n) => {
      n.el.style.transform = `translate(${n.x}px, ${n.y}px) scale(${n.visto ? n.radio / BASE : 0})`;
    });
    if (alPintar) alPintar(nodos);
  }

  function animar(ahora) {
    pendiente += Math.min(PAUSA_MAXIMA, anterior === null ? MS_POR_PASO : ahora - anterior);
    anterior = ahora;
    let movimiento = 1;
    while (pendiente >= MS_POR_PASO && restantes > 0) {
      movimiento = paso();
      pendiente -= MS_POR_PASO;
      restantes -= 1;
    }
    pintar();
    if (movimiento > 0.08 && restantes > 0) {
      cuadro = requestAnimationFrame(animar);
      return;
    }
    cuadro = null;
    anterior = null;
    pendiente = 0;
  }

  return {
    nodos,
    ponerEstorbo(nuevo) {
      estorbo = nuevo;
    },
    mover() {
      if (sinMovimiento()) {
        for (let i = 0; i < PASOS_MAXIMOS; i += 1) paso();
        pintar();
        return;
      }
      restantes = PASOS_MAXIMOS;
      if (cuadro === null) cuadro = requestAnimationFrame(animar);
    },
    parar() {
      if (cuadro !== null) cancelAnimationFrame(cuadro);
      cuadro = null;
    },
  };
}
