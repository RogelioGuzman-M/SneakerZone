function desplazarTablaConTeclado(event) {
  if (
    event.target !== event.currentTarget ||
    !['ArrowRight', 'ArrowLeft'].includes(event.key)
  ) {
    return;
  }

  event.preventDefault();
  event.currentTarget.scrollLeft += event.key === 'ArrowRight' ? 80 : -80;
}

export default desplazarTablaConTeclado;
