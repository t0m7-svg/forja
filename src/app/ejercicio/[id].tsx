import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { FichaEjercicio } from '@/components/FichaEjercicio';
import { leerEjercicios } from '@/lib/almacen';

export default function DetalleEjercicio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [nombre, setNombre] = useState('Ejercicio');
  useEffect(() => { leerEjercicios().then((l) => setNombre(l.find((e) => e.id === id)?.nombre ?? 'Ejercicio')); }, [id]);
  return (
    <>
      <Stack.Screen options={{ title: nombre }} />
      <FichaEjercicio id={id} />
    </>
  );
}
