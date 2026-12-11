export const DESCRIPCION_BASE = 'Test político e ideológico gratuito y anónimo pensado para Uruguay. Descubrí dónde estás en 12 ejes, en el compás político uruguayo y a qué partido (Frente Amplio, Partido Nacional, Partido Colorado, Cabildo Abierto…) y referente te parecés más.';

const TIPO = { partido: 'partido', referente: 'personalidad', ideologia: 'ideología' };

export function tituloPerfil(perfil) {
  return `${perfil.nombre}: posición en 12 ejes · uy12ejes`;
}

export function descripcionPerfil(perfil, etiquetaTexto) {
  return `${perfil.nombre} (${TIPO[perfil.tipo]}) en el test político uruguayo de 12 ejes: ${etiquetaTexto}. ${perfil.descripcion} Su posición en cada eje y en el compás político.`;
}

export const TITULO_BASE = 'uy12ejes · Test político uruguayo de 12 ejes';

export const PAGINAS = {
  personalidades: {
    titulo: 'Personalidades de la política uruguaya en 12 ejes · uy12ejes',
    descripcion: 'Presidentes, líderes de partido, legisladores y figuras históricas de Uruguay ubicados en 12 ejes y en el compás político. Mirá dónde está cada uno y con quién coincidís.',
  },
  ideologias: {
    titulo: 'Ideologías políticas por espectro · uy12ejes',
    descripcion: 'Tradiciones uruguayas como el batllismo, el herrerismo o el seregnismo y corrientes universales, ubicadas en el compás político con las mismas afirmaciones del test.',
  },
  partidos: {
    titulo: 'Partidos políticos de Uruguay en 12 ejes · uy12ejes',
    descripcion: 'Frente Amplio, Partido Nacional, Partido Colorado, Cabildo Abierto, Identidad Soberana y Partido Independiente: dónde se ubica cada partido con bancas en Diputados.',
  },
};

export function aplicarMeta(titulo, descripcion) {
  const meta = document.querySelector('meta[name="description"]');
  document.title = titulo;
  if (meta) meta.content = descripcion;
  return () => {
    document.title = TITULO_BASE;
    if (meta) meta.content = DESCRIPCION_BASE;
  };
}
