import { useEffect, useState } from 'react';

const CONTRASTE = 1.2;
const LADO = 480;
const pendientes = new Set();

export function tintesListos() {
  return Promise.all(pendientes);
}

function tenir(imagen, [r, g, b]) {
  const lienzo = document.createElement('canvas');
  lienzo.width = LADO;
  lienzo.height = LADO;
  const contexto = lienzo.getContext('2d');
  contexto.imageSmoothingQuality = 'high';
  contexto.fillStyle = '#ffffff';
  contexto.fillRect(0, 0, LADO, LADO);
  contexto.drawImage(imagen, 0, 0, LADO, LADO);
  const pixeles = contexto.getImageData(0, 0, LADO, LADO);
  const { data } = pixeles;
  for (let i = 0; i < data.length; i += 4) {
    const gris = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
    const luz = Math.max(0, Math.min(1, ((gris - 128) * CONTRASTE + 128) / 255));
    data[i] = r * luz;
    data[i + 1] = g * luz;
    data[i + 2] = b * luz;
  }
  contexto.putImageData(pixeles, 0, 0);
  return lienzo.toDataURL('image/jpeg', 0.92);
}

export function useDuotono(origen, color) {
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    if (!origen) return undefined;
    let vigente = true;
    const imagen = new Image();
    const tinte = new Promise((listo) => {
      imagen.onload = () => {
        if (vigente) setResultado({ origen, url: tenir(imagen, color) });
        listo();
      };
      imagen.onerror = listo;
    }).then(() => pendientes.delete(tinte));
    pendientes.add(tinte);
    imagen.src = origen;
    return () => {
      vigente = false;
    };
  }, [origen, color]);

  return resultado?.origen === origen ? resultado.url : origen;
}
