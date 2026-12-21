export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "equipo-pequeno",
    question: "¿Sirve si somos un equipo pequeño de una sola oficina?",
    answer:
      "Sí. ENTREKIA está diseñado para que equipos reducidos automaticen manifiestos, entregas y avisos de WhatsApp desde el primer día, liberando horas diarias de trabajo manual. Cuando abras nuevas sucursales, el sistema escala contigo sin cambiar de plataforma.",
  },
  {
    id: "migracion-excel",
    question: "¿Qué pasa con los datos que hoy tengo en Excel o Google Sheets?",
    answer:
      "Nuestro equipo realiza la migración guiada de tu directorio de clientes, casilleros y tarifas actuales sin frenar tus despachos de la semana.",
  },
  {
    id: "curva-aprendizaje",
    question:
      "¿Es difícil de aprender para el personal de bodega y atención al cliente?",
    answer:
      "No. La interfaz está pensada para flujos diarios reales en PC o celular, con escaneo rápido y botones claros en español para que el equipo la domine en pocos días.",
  },
  {
    id: "empresas-fundadoras",
    question: "¿Cómo funciona el Programa de Empresas Fundadoras (Piloto)?",
    answer:
      "Acompañamos de cerca a las agencias piloto en la configuración de su portal, reglas de notificación y manifiestos para adaptar la operación a su corredor específico.",
  },
  {
    id: "cotizacion",
    question: "¿Cómo se cotiza la plataforma para mi agencia?",
    answer:
      "La cotización se ajusta según tu volumen mensual de paquetes y cantidad de sucursales. En la demostración de 15 minutos revisamos tu operación y te entregamos una propuesta clara.",
  },
] as const;
