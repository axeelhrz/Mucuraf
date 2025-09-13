// Función para obtener la clase de color del badge según el color_estado
export const getEstadoBadgeColorClass = (colorEstado: string) => {
  switch (colorEstado.toLowerCase()) {
    case 'green':
    case 'verde':
      return 'bg-green-500';
    case 'blue':
    case 'azul':
      return 'bg-blue-500';
    case 'red':
    case 'rojo':
      return 'bg-red-500';
    case 'yellow':
    case 'amarillo':
      return 'bg-yellow-500';
    case 'purple':
    case 'morado':
      return 'bg-purple-500';
    case 'orange':
    case 'naranja':
      return 'bg-orange-500';
    case 'gray':
    case 'gris':
      return 'bg-gray-500';
    case 'pink':
    case 'rosa':
      return 'bg-pink-500';
    case 'indigo':
      return 'bg-indigo-500';
    case 'teal':
      return 'bg-teal-500';
    default:
      return 'bg-gray-500';
  }
};

// Función para obtener el variant del badge según el estado
export const getEstadoBadgeVariant = (estado: string) => {
  switch (estado.toLowerCase()) {
    case 'completado':
      return 'default';
    case 'en proceso':
      return 'secondary';
    case 'pendiente':
      return 'outline';
    default:
      return 'secondary';
  }
};
