export function sinCodigo(direccion) {
  return direccion.replace(/\/r\/[^/?#]+/, '/r');
}

export function antesDeMedir(evento) {
  return { ...evento, url: sinCodigo(evento.url) };
}
