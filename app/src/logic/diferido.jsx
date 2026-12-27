import { lazy } from 'react';

export function diferido(importar) {
  let Cargado = null;
  const Diferido = lazy(importar);
  function Componente(props) {
    return Cargado ? <Cargado {...props} /> : <Diferido {...props} />;
  }
  Componente.cargar = () => importar().then((modulo) => {
    Cargado = modulo.default;
  });
  return Componente;
}
