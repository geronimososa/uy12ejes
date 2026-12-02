export const DESCRIPCION_BASE = 'Test político e ideológico gratuito y anónimo pensado para Uruguay. Descubrí dónde estás en 12 ejes, en el compás político uruguayo y a qué partido (Frente Amplio, Partido Nacional, Partido Colorado, Cabildo Abierto…) y referente te parecés más.';

const TIPO = { partido: 'partido', referente: 'personalidad', ideologia: 'ideología' };

export function tituloPerfil(perfil) {
  return `${perfil.nombre}: posición en 12 ejes · uy12ejes`;
}

export function descripcionPerfil(perfil, etiquetaTexto) {
  return `${perfil.nombre} (${TIPO[perfil.tipo]}) en el test político uruguayo de 12 ejes: ${etiquetaTexto}. ${perfil.descripcion} Su posición en cada eje y en el compás político.`;
}
