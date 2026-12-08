/* Contenidos de la aula. Edita este archivo para actualizar la app: no hay que tocar el código. */
window.APP = {
  meta: {
    titulo: 'Aula de investigación clínica',
    subtitulo: 'Lectura crítica, revisiones sistemáticas con apoyo de IA, gestores de referencias y normas ofimáticas',
    version: '0.11.0',
    actualizado: '2026-12-08',
    autor: 'Fabian Antonio Dávila Ramírez'
  },

  /* Evaluación del proceso (rúbrica aprobada). notaMinima queda en null hasta confirmarla con el reglamento de posgrado:
     mientras sea null, la calculadora no dice aprobado ni reprobado. Para fijarla, escribe el número, por ejemplo 3.5. */
  evaluacion: {
    escala: { min: 0.0, max: 5.0, decimales: 1 },
    notaMinima: null,
    /* Correo que recibe las entregas. Mientras sea null, el botón de correo pide descargar el archivo y enviarlo por el canal del curso. */
    correoDocente: 'fa.davila@uninavarra.edu.co',
    criterios: [
      { id: 'taller', nombre: 'Taller de preguntas de selección múltiple (intentos ilimitados)', peso: 0.40,
        evalua: 'Precisión conceptual, justificación de las respuestas y capacidad de identificar el diseño del estudio y la guía de reporte correspondiente. Los intentos son ilimitados y cuenta la mejor nota: la idea es revisar por qué falló una respuesta y corregirla.' },
      { id: 'fichas', nombre: 'Fichas de lectura crítica 1 y 2', peso: 0.30,
        evalua: 'Identificación de la pregunta de investigación, el diseño, la calidad metodológica y la aplicabilidad clínica (15 % cada ficha).', },
      { id: 'practica', nombre: 'Práctica con árbol de decisión y biblioteca en Mendeley', peso: 0.15,
        evalua: 'Uso correcto del árbol para clasificar diseños y organización de referencias en Mendeley.' },
      { id: 'particip', nombre: 'Participación y coevaluación en plenarias', peso: 0.15,
        evalua: 'Intervención argumentada y retroalimentación constructiva a los compañeros. Se toma de las intervenciones en cada sesión (preséntate con tu nombre y tu año) y de la coevaluación de la plenaria.' }
    ],
    calendario: [
      { fecha: '2026-11-27', texto: 'Viernes 27 de noviembre de 2026', que: 'Sesión conjunta de primer y segundo año: árbol de decisión, ficha 1 en grupos y Mendeley. Quien no asistió diligencia la ficha 1 durante la misma semana', evidencia: 'Práctica, ficha 1 y participación' },
      { fecha: '2026-12-04', texto: 'Viernes 4 de diciembre de 2026', que: 'Sesión por grupo (primer y segundo año por separado)', evidencia: 'Ficha 2 y práctica' },
      { fecha: '2026-12-11', texto: 'Viernes 11 de diciembre de 2026', que: 'Sesión por grupo y cierre de la práctica', evidencia: 'Ficha 2, Mendeley y participación' },
      { fecha: null, texto: 'Por acordar con el grupo', que: 'Cierre del taller de preguntas de selección múltiple (intentos ilimitados; cuenta la mejor nota)', evidencia: 'Taller (40 %)' },
      { fecha: '2027-01-31', texto: '31 de enero de 2027', que: 'Plazo para reportar las notas', evidencia: 'Nota definitiva' }
    ],
    ejemplo: { taller: 4.0, ficha1: 3.5, ficha2: 3.5, practica: 4.5, particip: 4.0 }
  },

  /* Rutas de trabajo por año. seccion: id de la sección del aula que apoya cada bloque. */
  rutas: {
    tarea: 'Para el 4 de diciembre: una pregunta clínica propia en formato PICO y diez referencias importadas a la carpeta Lectura_Apellido en Mendeley.',
    conjunta: { titulo: 'Sesión conjunta de primer y segundo año', fecha: 'Viernes 27 de noviembre de 2026, 3:00 p. m.', duracion: 180,
      objetivos: ['Entender cómo se evalúa el proceso: cuatro evidencias, pesos y calendario.', 'Dado un diseño de estudio, nombrar su guía de reporte y su herramienta de evaluación crítica.', 'Aplicar la herramienta a un artículo real con una ficha de lectura crítica.', 'Dejar Mendeley funcionando y conectado a Word.'],
      /* Contenidos de la presentación de la sesión conjunta; seccion: herramienta del aula que los desarrolla */
      contenidos: [
        { t: 'Todo artículo responde una pregunta', d: 'PICO (población, intervención, comparador y desenlace) para preguntas de efecto o de pronóstico; PCC (población, concepto y contexto) para revisiones de alcance (JBI).', seccion: 'pregunta' },
        { t: 'Método y tipo de publicación no son lo mismo', d: 'El método se clasifica por la intervención (experimental, observacional o cuasiexperimental), el tiempo y el análisis; el tipo de publicación, por su formato. El diseño se identifica por lo que hicieron los investigadores.', seccion: 'diseno' },
        { t: 'Cada diseño tiene su guía y su herramienta', d: 'Reporte de caso: CARE. Serie de casos: PROCESS. Casos y controles y cohortes: STROBE. Cuasiexperimentales: TREND. Ensayos: CONSORT 2025 y RoB 2. Pruebas diagnósticas: STARD 2015 y QUADAS-2. Revisiones sistemáticas: PRISMA 2020 y AMSTAR 2. Revisiones de alcance: PRISMA-ScR. Revisiones narrativas: SANRA. Guías: AGREE II. Evaluaciones económicas: CHEERS 2022.', seccion: 'diseno' },
        { t: 'Efecto, precisión y relevancia clínica', d: 'RR, OR y HR iguales a 1: sin efecto. Si el IC 95 % cruza 1 (o 0 en las diferencias), no es significativo. Reducción absoluta = riesgo del control menos riesgo del tratado; NNT = 1 ÷ reducción absoluta.', seccion: 'efecto' },
        { t: 'Árbol de decisión', d: 'Primero, el tipo de documento: estudio primario, revisión, guía o evaluación económica. Luego, unas pocas preguntas para clasificarlo y encontrar su guía y su herramienta.', seccion: 'diseno' },
        { t: 'Más allá de la herramienta', d: 'Usa la versión vigente de cada herramienta, verifica si el artículo fue retractado y apóyate en la IA para leer más rápido, con el juicio final en tus manos.', seccion: 'diseno' },
        { t: 'Cinco dominios para juzgar un ensayo (RoB 2)', d: 'Aleatorización, desviaciones de la intervención, datos faltantes, medición del desenlace y selección del resultado reportado; juicio de bajo riesgo, algunas dudas o alto riesgo.', seccion: 'diseno' },
        { t: 'En las cohortes, el enemigo es la confusión', d: 'Newcastle-Ottawa: selección, comparabilidad y desenlace, hasta nueve estrellas. ROBINS-E: siete dominios, empezando por la confusión.', seccion: 'articulos' },
        { t: 'Tres familias de sesgo', d: 'Selección, información y confusión. Regla de oro: si el artículo no lo dice, no lo des por hecho.', seccion: 'articulos' },
        { t: 'La ficha de lectura crítica en cinco pasos', d: 'Pregunta, diseño, validez interna, resultados y aplicabilidad.', seccion: 'conjunta-entregas' },
        { t: 'Busca, descarga y lee', d: 'Pregunta de trabajo, búsqueda en PubMed con filtros por tipo de artículo y texto completo, PDF con su DOI, guía y herramienta en EQUATOR o JBI, y ficha con el grupo.', seccion: 'articulos' },
        { t: 'Mendeley y estilo Vancouver', d: 'Cuenta y Reference Manager, Mendeley Cite en Word, carpeta Lectura_Apellido, cita de prueba en Vancouver; MyBib para páginas sin DOI.', seccion: 'citas' }
      ],
      sesiones: [ { fecha: 'Viernes 27 de noviembre de 2026', bloques: [
        { min: '0–10', bloque: 'Apertura', actividad: 'Presentación, ruta del día y cómo se organiza el proceso', entregable: 'Ninguno' },
        { min: '10–30', bloque: 'Rúbrica', actividad: 'Las cuatro evidencias, el cálculo de la nota con un ejemplo y el calendario', entregable: 'Preguntas aclaradas', seccion: 'evaluacion' },
        { min: '30–40', bloque: 'Diagnóstico', actividad: 'Cinco preguntas de selección múltiple, sin nota', entregable: 'Autoevaluación', seccion: 'practica' },
        { min: '40–60', bloque: 'Pregunta y mapa de diseños', actividad: 'PICO y PCC; método frente a tipo de publicación; diseño, guía y herramienta', entregable: 'Ninguno', seccion: 'pregunta' },
        { min: '60–75', bloque: 'Cómo leer los números', actividad: 'RR, OR, HR, IC 95 %, reducción absoluta y NNT con un ejemplo', entregable: 'Cálculo del ejemplo', seccion: 'efecto' },
        { min: '75–95', bloque: 'Árbol de decisión', actividad: 'Clasificar un estudio; RoB 2, cohortes y sesgos como lectura de apoyo', entregable: 'Clasificación de un artículo', seccion: 'diseno' },
        { min: '95–100', bloque: 'Descanso', descanso: true },
        { min: '100–135', bloque: 'Práctica en grupos mixtos', actividad: 'Buscar en PubMed, descargar el PDF y llenar la ficha 1', entregable: 'Ficha 1', seccion: 'diseno' },
        { min: '135–155', bloque: 'Plenaria', actividad: 'Dos grupos presentan y los demás califican de 1,0 a 5,0 en claridad, justificación y aplicabilidad', entregable: 'Coevaluación' },
        { min: '155–175', bloque: 'Mendeley', actividad: 'Cuenta, Mendeley Reference Manager, Mendeley Cite en Word, carpeta Lectura_Apellido y estilo Vancouver', entregable: 'Cita de prueba', seccion: 'citas' },
        { min: '175–180', bloque: 'Cierre', actividad: 'Ruta de cada grupo, tarea para el 4 de diciembre y fecha del taller de preguntas', entregable: 'Fecha acordada' } ] } ] },
    r1: { titulo: 'Primer año (R1): Metodología de la Investigación I y Lectura crítica',
      componentes: ['Metodología de la Investigación I', 'Lectura crítica de artículos científicos'],
      resumen: 'La síntesis conserva los ejes temáticos de los dos cursos y baja la profundidad de cada uno: pregunta, objetivos y marco teórico; variables, muestra y estadística en Excel; pronóstico, pruebas diagnósticas, revisiones sistemáticas, metanálisis y guías de práctica clínica.',
      sesiones: [
        { fecha: 'Viernes 4 de diciembre de 2026', bloques: [
          { min: '0–60', bloque: 'Pregunta, título y objetivos', eje: 'Metodología, eje 1', actividad: 'Taller: de la pregunta PICO al título, objetivos con verbo en infinitivo y esquema del marco teórico', entregable: 'Pregunta, título y objetivos', seccion: 'pregunta' },
          { min: '60–90', bloque: 'Estudio de pronóstico', eje: 'Lectura crítica, eje 1', actividad: 'Lectura guiada de un artículo de pronóstico: cohorte, HR y curva de supervivencia', entregable: 'Notas de lectura', seccion: 'pronostico' },
          { min: '90–100', bloque: 'Descanso', descanso: true },
          { min: '100–140', bloque: 'Pruebas diagnósticas', eje: 'Lectura crítica, eje 2', actividad: 'STARD 2015 y QUADAS-2; sensibilidad, especificidad y razones de verosimilitud', entregable: 'Ficha 2 (borrador)', seccion: 'diagnostica' },
          { min: '140–180', bloque: 'Revisión sistemática', eje: 'Lectura crítica, ejes 2 y 3', actividad: 'PRISMA 2020 y AMSTAR 2; leer el flujo y la tabla de riesgo de sesgo', entregable: 'Notas de lectura', seccion: 'revision' } ] },
        { fecha: 'Viernes 11 de diciembre de 2026', bloques: [
          { min: '0–45', bloque: 'Metanálisis', eje: 'Lectura crítica, eje 3', actividad: 'Leer un forest plot: efecto combinado, I² y sesgo de publicación', entregable: 'Interpretación de un forest plot', seccion: 'metanalisis' },
          { min: '45–75', bloque: 'Guías de práctica clínica y costo-efectividad', eje: 'Lectura crítica, eje 4', actividad: 'Lectura guiada de una guía; modelo de guías del Sistema General de Seguridad Social en Salud', entregable: 'Notas de lectura', seccion: 'guias' },
          { min: '75–85', bloque: 'Descanso', descanso: true },
          { min: '85–160', bloque: 'Variables, muestra y datos', eje: 'Metodología, ejes 3 y 4', actividad: 'Variables y escalas, población y muestra, formato de recolección y cronograma; base de datos y estadística descriptiva con histograma en Excel', entregable: 'Base de datos con un histograma', seccion: 'variables' },
          { min: '160–180', bloque: 'Probabilidad y prueba diagnóstica', eje: 'Metodología, eje 4', actividad: 'Probabilidad pretest y postest con un caso clínico', entregable: 'Ficha 2 entregada', seccion: 'diagnostica' } ] }
      ],
      independiente: 'Hasta el 31 de enero de 2027: ficha 2 terminada (una prueba diagnóstica o una revisión sistemática), práctica del árbol, biblioteca de Mendeley y repaso con las preguntas de práctica del aula.' },
    r2: { titulo: 'Segundo año (R2): Proyecto de investigación I y II',
      componentes: ['Proyecto de investigación I', 'Proyecto de investigación II'],
      resumen: 'Proyecto I: título, planteamiento del problema y pregunta; justificación y objetivos; marco teórico y metodología. Proyecto II: desarrollo del proyecto, recopilación de la información y avance de resultados. La sesión conjunta (PICO, tipos de estudio, árbol de decisión, lectura crítica y Mendeley) es la base del marco teórico y de la metodología.',
      sesiones: [
        { fecha: 'Viernes 4 de diciembre de 2026: Proyecto I en síntesis', bloques: [
          { min: '0–40', bloque: 'Título, problema y pregunta', actividad: 'Del tema clínico a la pregunta PICO; delimitar el problema', entregable: 'Problema y pregunta (una página)', seccion: 'pregunta' },
          { min: '40–80', bloque: 'Justificación y objetivos', actividad: 'Magnitud, vacío de conocimiento y utilidad; objetivo general y específicos', entregable: 'Justificación y objetivos', seccion: 'protocolo' },
          { min: '80–90', bloque: 'Descanso', descanso: true },
          { min: '90–130', bloque: 'Marco teórico', actividad: 'Estrategia de búsqueda, selección de artículos y citas con Mendeley en estilo Vancouver', entregable: 'Marco teórico con diez referencias', seccion: 'citas' },
          { min: '130–180', bloque: 'Metodología', actividad: 'Diseño con el árbol de decisión; variables, población y muestra, instrumento, análisis y consideraciones éticas', entregable: 'Esquema metodológico', seccion: 'protocolo' } ] },
        { fecha: 'Viernes 11 de diciembre de 2026: Proyecto II en síntesis', bloques: [
          { min: '0–60', bloque: 'Recopilación de la información', actividad: 'Instrumento y diccionario de variables; base de datos en Excel; control de calidad de los datos', entregable: 'Base de datos con diccionario', seccion: 'avance' },
          { min: '60–120', bloque: 'Avance de resultados', actividad: 'Tablas descriptivas y gráficos; lectura crítica de los propios resultados con la guía de reporte que corresponde', entregable: 'Tabla y gráfico de avance', seccion: 'avance' },
          { min: '120–130', bloque: 'Descanso', descanso: true },
          { min: '130–180', bloque: 'Presentación de avances', actividad: 'Cada estudiante presenta su avance; coevaluación en claridad, justificación y aplicabilidad', entregable: 'Presentación y coevaluación' } ] }
      ],
      independiente: 'Hasta el 31 de enero de 2027: ficha 2 (igual que primer año), síntesis de Proyecto I y avance de Proyecto II, práctica del árbol y biblioteca de Mendeley.',
      nota: 'Segundo año se califica con la misma rúbrica de cuatro evidencias, incluidas las fichas de lectura crítica 1 y 2. Como este ejercicio condensado cubre los contenidos de las dos asignaturas, la nota se registra por duplicado para Proyecto de investigación I y II. Los entregables del proyecto acompañan las fichas como soporte.' }
  },

  /* Cada tema: competencia que desarrolla y fuentes. Verifica los enlaces al actualizar. */
  contenidos: [
    { tema: 'Pregunta de investigación: PICO y PCC', competencia: 'Formular preguntas estructuradas y elegir el esquema según el tipo de pregunta.', fuentes: [
      { t: 'Mapa: El artículo de revisión', u: 'https://xmind.app/mindmap/el-art%C3%ADculo-de-revisi%C3%B3n/HkGMhD/?from=gallery' },
      { t: 'Cochrane Handbook v6.5', u: 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current' },
      { t: 'JBI, herramientas', u: 'https://jbi.global/critical-appraisal-tools' } ] },
    { tema: 'Diseños de estudio y tipos de publicación', competencia: 'Identificar el diseño por lo que hicieron los investigadores y no por cómo lo nombra el título.', fuentes: [
      { t: 'Mapa: Research method vs publication types', u: 'https://xmind.app/mindmap/research-method-vs-publication-types/rzCuWJ/?from=gallery' },
      { t: 'Red EQUATOR', u: 'https://www.equator-network.org' } ] },
    { tema: 'Muestreo y tamaño de muestra', competencia: 'Distinguir el muestreo probabilístico del no probabilístico y elegir el cálculo según el objetivo.', fuentes: [
      { t: 'Mapa: Muestreo', u: 'https://xmind.app/mindmap/muestreo/zGNKSL/?from=gallery' } ] },
    { tema: 'Epidemiología: definiciones y medidas', competencia: 'Calcular e interpretar incidencia, prevalencia y tasa de ataque, y distinguir brote, epidemia y pandemia.', fuentes: [
      { t: 'Mapa: Epidemic definitions & measures', u: 'https://xmind.app/mindmap/epidemic-definitions-&-measures/7yZBsX/?from=gallery' } ] },
    { tema: 'Lectura crítica según el diseño', competencia: 'Aplicar RoB 2, ROBINS-I, ROBINS-E, Newcastle-Ottawa, listas JBI, QUADAS-2 y AMSTAR 2 con juicios justificados por el texto.', fuentes: [
      { t: 'riskofbias.info', u: 'https://www.riskofbias.info' },
      { t: 'JBI', u: 'https://jbi.global/critical-appraisal-tools' },
      { t: 'CASP', u: 'https://casp-uk.net' },
      { t: 'Newcastle-Ottawa', u: 'https://www.ohri.ca/programs/clinical_epidemiology/oxford.asp' } ] },
    { tema: 'Guías de reporte', competencia: 'Elegir y usar CONSORT 2025, STROBE, CARE, PROCESS, TREND, STARD 2015 y PRISMA 2020 como lista de verificación.', fuentes: [
      { t: 'Red EQUATOR', u: 'https://www.equator-network.org' },
      { t: 'CONSORT 2025 (BMJ 2025;389:e081123)', u: 'https://pubmed.ncbi.nlm.nih.gov/40228833/' } ] },
    { tema: 'Interpretación de resultados', competencia: 'Leer RR, OR, HR, intervalos de confianza, reducción absoluta del riesgo y NNT, y separar significancia estadística de relevancia clínica.', fuentes: [
      { t: 'Cochrane Handbook, cap. 6 y 10', u: 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current' } ] },
    { tema: 'Estrategias de búsqueda', competencia: 'Construir ecuaciones con vocabulario controlado y operadores booleanos, y documentarlas para que otra persona las repita.', fuentes: [
      { t: 'Mapa: Search strategies for systematic review', u: 'https://xmind.app/mindmap/search-strategies-for-systematic-review/67g2TW/?from=gallery' },
      { t: 'PubMed', u: 'https://pubmed.ncbi.nlm.nih.gov' } ] },
    { tema: 'Revisión sistemática y metanálisis', competencia: 'Planear una revisión con protocolo, flujo PRISMA 2020 con conteos reales y síntesis cuantitativa cuando los estudios son comparables.', fuentes: [
      { t: 'Mapa: Systematic review and meta-analysis', u: 'https://xmind.app/mindmap/systematic-review-and-meta-analysis/MtpEBb/?from=gallery' },
      { t: 'Cochrane Handbook v6.5', u: 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current' } ] },
    { tema: 'Revisiones de alcance', competencia: 'Reconocer cuándo una revisión de alcance (PCC) es más adecuada que una sistemática y por qué no lleva metanálisis.', fuentes: [
      { t: 'JBI', u: 'https://jbi.global/critical-appraisal-tools' } ] },
    { tema: 'Certeza de la evidencia (GRADE) y CAT', competencia: 'Calificar la certeza de la evidencia y resumirla en un tema críticamente apreciado (CAT) de una a dos páginas.', fuentes: [
      { t: 'Cochrane Handbook, cap. 14', u: 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current' } ] },
    { tema: 'Evaluaciones económicas y acceso a medicamentos', competencia: 'Distinguir costo-efectividad, costo-utilidad, costo-beneficio e impacto presupuestal, y leer un manual metodológico.', fuentes: [
      { t: 'Mapa: Evaluaciones económicas en salud y acceso a medicamentos', u: 'https://xmind.app/mindmap/evaluaciones-econ%C3%B3micas-en-salud-y-acceso-a-medicamentos/rCCPXw/?from=gallery' } ] },
    { tema: 'Mapa del recorrido del paciente (patient journey)', competencia: 'Describir determinantes, sentimientos y actores a lo largo de la atención de un paciente.', fuentes: [
      { t: 'Mapa: Marco de referencia Patient Journey Map', u: 'https://xmind.app/mindmap/marco-de-referencia-patient-journey-map/qTwUvX/?from=gallery' } ] },
    { tema: 'Inteligencia artificial en la síntesis de evidencia', competencia: 'Usar IA con supervisión humana, declarar su uso y no delegarle juicios que le corresponden al equipo revisor.', fuentes: [
      { t: 'Declaración conjunta Cochrane, Campbell, JBI y CEE 2025', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12594113/' },
      { t: 'Cochrane: estándares para el uso responsable de IA', u: 'https://www.cochrane.org/about-us/news/setting-standards-responsible-ai-use-evidence-synthesis' },
      { t: 'PRISMA-trAIce (propuesta, JMIR AI 2025)', u: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12694947/' } ] },
    { tema: 'Gestores de referencias y estilo Vancouver', competencia: 'Mantener una biblioteca ordenada, citar desde Word con Mendeley Cite y producir una bibliografía Vancouver sin errores.', fuentes: [
      { t: 'Mendeley Reference Manager (Windows)', u: 'https://www.mendeley.com/download-reference-manager/windows' },
      { t: 'MyBib (extensión de Chrome)', u: 'https://chromewebstore.google.com/detail/mybib-free-citation-gener/phidhnmbkbkbkbknhldmpmnacgicphkf' },
      { t: 'Recomendaciones del ICMJE', u: 'https://www.icmje.org/recommendations/' },
      { t: 'Citing Medicine (NLM)', u: 'https://www.ncbi.nlm.nih.gov/books/NBK7256/' } ] },
    { tema: 'Normas ofimáticas en artículos y tesis', competencia: 'Dar formato profesional a un manuscrito en Word, ordenar datos en Excel y presentar resultados en PowerPoint.', fuentes: [
      { t: 'Recomendaciones del ICMJE', u: 'https://www.icmje.org/recommendations/' },
      { t: 'Soporte de Microsoft', u: 'https://support.microsoft.com' } ] },
    { tema: 'Redacción científica y ética de la publicación', competencia: 'Estructurar un manuscrito (IMRAD), respetar criterios de autoría y declarar el uso de IA.', fuentes: [
      { t: 'Recomendaciones del ICMJE', u: 'https://www.icmje.org/recommendations/' } ] },
    { tema: 'Publicación del artículo: revista, cobros y revisión por pares', competencia: 'Elegir una revista por su alcance e indexación verificable, reconocer revistas depredadoras, entender el acceso abierto y sus cobros, y redactar la carta de presentación y la respuesta a los revisores.', fuentes: [
      { t: 'Think. Check. Submit.', u: 'https://thinkchecksubmit.org/journals/' },
      { t: 'Publindex (Minciencias)', u: 'https://scienti.minciencias.gov.co/publindex/#/revistasPublindex/clasificacion' },
      { t: 'SCImago Journal & Country Rank', u: 'https://www.scimagojr.com/' },
      { t: 'ICMJE: envío del manuscrito', u: 'https://www.icmje.org/recommendations/browse/manuscript-preparation/sending-the-submission.html' },
      { t: 'Noble 2017: respuesta a los revisores', u: 'https://doi.org/10.1371/journal.pcbi.1005730' } ] }
  ],

  /* Selector de diseño del capítulo de lectura crítica. */
  disenos: [
    { nombre: 'Reporte de caso', guia: 'CARE', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/care/', herramienta: 'Lista de JBI para reportes de caso', herrUrl: 'https://jbi.global/critical-appraisal-tools',
      preguntas: ['¿Se describe con claridad la historia clínica y la cronología?', '¿Se describen la intervención y los resultados?', '¿Se extraen lecciones aplicables?'] },
    { nombre: 'Serie de casos', guia: 'PROCESS (series quirúrgicas)', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/process/', herramienta: 'Lista de JBI para series de casos', herrUrl: 'https://jbi.global/critical-appraisal-tools',
      preguntas: ['¿Se incluyeron los casos de forma consecutiva?', '¿Los criterios de inclusión son claros?', '¿La condición se midió de forma válida?'] },
    { nombre: 'Casos y controles', guia: 'STROBE', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/strobe/', herramienta: 'Lista de JBI o Newcastle-Ottawa', herrUrl: 'https://www.ohri.ca/programs/clinical_epidemiology/oxford.asp',
      preguntas: ['¿Los controles vienen de la misma población que los casos?', '¿La exposición se midió igual en ambos grupos?', '¿Qué sesgo de recuerdo es posible?'] },
    { nombre: 'Cohorte', guia: 'STROBE', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/strobe/', herramienta: 'ROBINS-E o Newcastle-Ottawa', herrUrl: 'https://www.riskofbias.info/welcome/robins-e-tool',
      preguntas: ['¿Qué variables confusoras midieron y cuáles faltan?', '¿Cuántos pacientes se perdieron en el seguimiento?', '¿El seguimiento fue suficiente para el desenlace?'] },
    { nombre: 'Cuasiexperimental', guia: 'TREND', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/improving-the-reporting-quality-of-nonrandomized-evaluations-of-behavioral-and-public-health-interventions-the-trend-statement/', herramienta: 'ROBINS-I', herrUrl: 'https://www.riskofbias.info/welcome/robins-i-v2',
      preguntas: ['¿Cómo se asignó la intervención si no hubo aleatorización?', '¿Los grupos eran comparables al inicio?', '¿Hay un grupo de comparación?'] },
    { nombre: 'Ensayo clínico aleatorizado', guia: 'CONSORT 2025', guiaUrl: 'https://pubmed.ncbi.nlm.nih.gov/40228833/', herramienta: 'RoB 2', herrUrl: 'https://www.riskofbias.info/welcome/rob-2-0-tool',
      preguntas: ['¿Se generó y se ocultó bien la secuencia de aleatorización?', '¿Hubo desviaciones de la intervención asignada?', '¿Faltan datos del desenlace?', '¿Quien midió sabía el grupo?', '¿Se reportó lo que prometía el protocolo?'] },
    { nombre: 'Estudio transversal analítico', guia: 'STROBE', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/strobe/', herramienta: 'Lista de JBI para estudios transversales analíticos', herrUrl: 'https://jbi.global/critical-appraisal-tools',
      preguntas: ['¿Se definieron con claridad los criterios de inclusión y el entorno?', '¿La exposición y el desenlace se midieron de forma válida y fiable?', '¿Se identificaron y manejaron los factores de confusión?'] },
    { nombre: 'Prueba diagnóstica', guia: 'STARD 2015', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/stard/', herramienta: 'QUADAS-2', herrUrl: 'https://www.bristol.ac.uk/population-health-sciences/projects/quadas/',
      preguntas: ['¿El espectro de pacientes es el de la práctica real?', '¿El estándar de referencia es adecuado?', '¿Se aplicó a todos los pacientes?'] },
    { nombre: 'Revisión sistemática o metanálisis', guia: 'PRISMA 2020', guiaUrl: 'https://www.prisma-statement.org/', herramienta: 'AMSTAR 2', herrUrl: 'https://amstar.ca',
      preguntas: ['¿Hubo protocolo previo?', '¿La búsqueda fue exhaustiva y reproducible?', '¿Se evaluó el riesgo de sesgo de los estudios incluidos?', '¿Se explica la heterogeneidad?'] },
    /* Agregados tras la sesión conjunta (27-11-2026): el árbol debe llegar también a revisiones narrativas y de alcance, guías y evaluaciones económicas */
    { nombre: 'Revisión de alcance', guia: 'PRISMA-ScR', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/prisma-scr/', herramienta: 'Manual de JBI para revisiones de alcance', herrUrl: 'https://jbi-global-wiki.refined.site/space/MANUAL',
      preguntas: ['¿Declara un marco PCC (población, concepto y contexto) explícito?', '¿Hubo protocolo previo y una búsqueda amplia y documentada?', '¿Presenta un mapa de la evidencia que responde a la pregunta, sin forzar un metanálisis?'] },
    { nombre: 'Revisión narrativa', guia: 'SANRA (criterios de calidad)', guiaUrl: 'https://doi.org/10.1186/s41073-019-0064-8', herramienta: 'SANRA', herrUrl: 'https://doi.org/10.1186/s41073-019-0064-8',
      preguntas: ['¿Justifica la importancia del tema para los lectores?', '¿Declara los objetivos y describe cómo buscó la literatura?', '¿Las afirmaciones clave están respaldadas por referencias y por evidencia adecuada?'] },
    { nombre: 'Guía de práctica clínica', guia: 'RIGHT o la lista de reporte de AGREE', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/right-statement/', herramienta: 'AGREE II', herrUrl: 'https://www.agreetrust.org/resource-centre/agree-ii/',
      preguntas: ['¿Describe el alcance, las preguntas clínicas y la población a la que aplica?', '¿Busca y evalúa la evidencia de forma sistemática y la vincula con cada recomendación?', '¿Declara la financiación y los conflictos de interés de quienes la elaboraron?'] },
    { nombre: 'Evaluación económica', guia: 'CHEERS 2022', guiaUrl: 'https://www.equator-network.org/reporting-guidelines/cheers/', herramienta: 'Lista de CASP para evaluaciones económicas', herrUrl: 'https://casp-uk.net/casp-tools-checklists/economic-evaluation-checklist/',
      preguntas: ['¿Compara alternativas relevantes desde una perspectiva declarada?', '¿Mide costos y efectos (por ejemplo, AVAC) con fuentes claras y presenta la razón incremental?', '¿Analiza la incertidumbre con análisis de sensibilidad?'] }
  ],

  /* Árbol de decisión: cada nodo es una pregunta o una hoja que apunta a un diseño por su nombre. */
  arbol: {
    inicio: 'q0',
    nodos: {
      /* c: rótulo corto para el diagrama del árbol */
      /* abajo: la respuesta continúa en la misma columna del diagrama */
      q0: { c: '¿Qué tipo de documento es?', p: '¿Qué tipo de documento tienes delante?',
            o: [{ t: 'Un estudio con pacientes o con sus datos (estudio primario)', c: 'Estudio primario', a: 'q1', abajo: true },
                { t: 'Una revisión de la literatura', c: 'Revisión', a: 'qR' },
                { t: 'Una guía de práctica clínica o un consenso', c: 'Guía', a: 'Guía de práctica clínica' },
                { t: 'Una evaluación económica (costos y efectos)', c: 'Evaluación económica', a: 'Evaluación económica' }] },
      qR: { c: '¿Cómo buscaron los estudios?', p: '¿Cómo se buscaron y eligieron los estudios de la revisión?',
            o: [{ t: 'Con búsqueda sistemática para una pregunta PICO, con o sin metanálisis', c: 'Sistemática (PICO)', a: 'Revisión sistemática o metanálisis' },
                { t: 'Con búsqueda sistemática para mapear un concepto (PCC)', c: 'Sistemática (PCC)', a: 'Revisión de alcance' },
                { t: 'Sin un método de búsqueda sistemático: los autores eligen lo que describen', c: 'Sin método sistemático', a: 'Revisión narrativa' }] },
      q1: { c: '¿Valida una prueba?', p: '¿El estudio mide qué tan bien una prueba detecta una enfermedad, comparándola con un estándar de referencia?',
            o: [{ t: 'Sí', a: 'Prueba diagnóstica' }, { t: 'No', a: 'q3' }] },
      q3: { c: '¿Asignaron la intervención?', p: '¿Los investigadores asignaron la intervención a los participantes?',
            o: [{ t: 'Sí', a: 'q3a' }, { t: 'No, solo observaron', a: 'q4' }] },
      q3a: { c: '¿Al azar?', p: '¿La asignación fue al azar?',
             o: [{ t: 'Sí, al azar', a: 'Ensayo clínico aleatorizado' }, { t: 'No, sin azar', a: 'Cuasiexperimental' }] },
      q4: { c: '¿Compara grupos?', p: '¿Compara grupos de participantes?',
            o: [{ t: 'Sí', a: 'q4a' }, { t: 'No, describe casos', a: 'q5' }] },
      q4a: { c: '¿Cómo se formaron?', p: '¿Cómo se formaron los grupos y cuándo se midió?',
             o: [{ t: 'Se parte de quienes tienen el desenlace y de quienes no, y se mira atrás la exposición', c: 'Desde el desenlace', a: 'Casos y controles' },
                 { t: 'Se parte de la exposición y se sigue a los participantes hasta el desenlace', c: 'Desde la exposición', a: 'Cohorte' },
                 { t: 'Exposición y desenlace se miden en el mismo momento', c: 'Al mismo tiempo', a: 'Estudio transversal analítico' }] },
      q5: { c: '¿Cuántos pacientes?', p: '¿Cuántos pacientes describe?',
            o: [{ t: 'Uno', a: 'Reporte de caso' }, { t: 'Varios', a: 'Serie de casos' }] }
    }
  },

  /* Preguntas de práctica (se pueden publicar con su respuesta). Las del examen no van en este archivo. */
  practica: [
    { q: 'Se asignan al azar 200 pacientes con insuficiencia cardíaca a dos esquemas de diurético y se miden las hospitalizaciones. ¿Qué guía de reporte y qué herramienta de evaluación corresponden?',
      o: ['CONSORT 2025 y RoB 2', 'STROBE y Newcastle-Ottawa', 'STARD 2015 y QUADAS-2', 'PRISMA 2020 y AMSTAR 2'], r: 0,
      e: 'Es un ensayo aleatorizado: se reporta con CONSORT y se evalúa el riesgo de sesgo con RoB 2.' },
    { q: 'Se sigue durante 10 años a 1.500 fumadores y 1.500 no fumadores para comparar la incidencia de EPOC. ¿Qué diseño es?',
      o: ['Casos y controles', 'Cohorte', 'Transversal', 'Ensayo clínico'], r: 1,
      e: 'Se parte de la exposición y se sigue a los participantes hasta el desenlace: es una cohorte.' },
    { q: 'Se compara a 80 pacientes con cáncer de páncreas con 160 pacientes sin él y se pregunta por una exposición previa. ¿Qué diseño es?',
      o: ['Cohorte', 'Serie de casos', 'Casos y controles', 'Cuasiexperimental'], r: 2,
      e: 'Se parte del desenlace (con y sin cáncer) y se mira hacia atrás la exposición: casos y controles.' },
    { q: '¿Qué dice una guía de reporte como STROBE o CONSORT?',
      o: ['Qué información debe contener el artículo', 'Cuánto confiar en el resultado', 'Qué prueba estadística usar', 'Si el estudio se debe publicar'], r: 0,
      e: 'La guía de reporte dice qué debe contar el artículo; la herramienta de evaluación crítica dice cuánto confiar en lo que cuenta.' },
    { q: 'Un estudio compara una troponina de alta sensibilidad con la coronariografía como estándar de referencia. ¿Qué herramienta de evaluación crítica se usa?',
      o: ['RoB 2', 'ROBINS-E', 'QUADAS-2', 'AMSTAR 2'], r: 2,
      e: 'Los estudios de validación de pruebas diagnósticas se evalúan con QUADAS-2 y se reportan con STARD 2015.' },
    { q: 'Un ensayo reporta un RR de 0,80 con IC 95 % de 0,60 a 1,05. ¿Cómo se interpreta?',
      o: ['El tratamiento reduce el riesgo de forma significativa', 'El intervalo incluye 1, así que no se demuestra diferencia', 'El tratamiento aumenta el riesgo', 'El resultado es válido porque el RR es menor de 1'], r: 1,
      e: 'Un intervalo que incluye 1 es compatible con ausencia de efecto, aunque el valor puntual sea menor de 1.' },
    { q: 'El riesgo del evento es 20 % en el grupo control y 15 % en el tratado. ¿Cuál es el NNT?',
      o: ['5', '10', '20', '25'], r: 2,
      e: 'La reducción absoluta es 5 puntos (0,05); el NNT es 1 / 0,05 = 20.' },
    { q: 'En un ensayo, 18 % de los pacientes del grupo tratado y 6 % del control no tienen dato del desenlace. ¿Qué dominio de RoB 2 se afecta?',
      o: ['Proceso de aleatorización', 'Desviaciones de la intervención', 'Datos faltantes del desenlace', 'Selección del resultado reportado'], r: 2,
      e: 'Las pérdidas altas y desiguales amenazan el dominio de datos faltantes del desenlace.' },
    { q: 'Los investigadores asignan la intervención según la sala del hospital, sin azar. ¿Qué diseño es y qué herramienta se usa?',
      o: ['Cohorte; ROBINS-E', 'Cuasiexperimental; ROBINS-I', 'Ensayo aleatorizado; RoB 2', 'Serie de casos; lista de JBI'], r: 1,
      e: 'Hay asignación por los investigadores pero sin azar: cuasiexperimental, con TREND y ROBINS-I.' },
    { q: 'Una revisión sistemática con metanálisis se reporta con PRISMA 2020. ¿Qué herramienta evalúa su calidad metodológica?',
      o: ['AMSTAR 2', 'QUADAS-2', 'RoB 2', 'Newcastle-Ottawa'], r: 0,
      e: 'AMSTAR 2 evalúa la calidad de las revisiones sistemáticas; PRISMA dice cómo reportarlas.' },
    { q: 'En GRADE, ¿qué puede disminuir la certeza de la evidencia de un conjunto de ensayos?',
      o: ['Solo el tamaño de la muestra', 'Riesgo de sesgo, inconsistencia, imprecisión, evidencia indirecta o sesgo de publicación', 'Que el estudio sea reciente', 'Que el IC 95 % sea estrecho'], r: 1,
      e: 'Los cinco motivos para bajar la certeza son esos; un IC estrecho no la baja.' },
    { q: '¿Desde dónde se instala Mendeley Cite para Word?',
      o: ['Desde Mendeley Reference Manager: Tools, Install Mendeley Cite for Microsoft Word', 'Desde el menú Revisar de Word', 'Desde PubMed', 'No se instala: Word lo trae'], r: 0,
      e: 'Se instala desde Reference Manager, con Word cerrado, y usa la biblioteca en la nube.' }
  ],

  /* Fases de una revisión sistemática con apoyo de IA. */
  fases: [
    { n: 1, nombre: 'Pregunta y protocolo', ia: 'Ayuda a refinar la pregunta PICO o PCC y a proponer sinónimos.', humano: 'Define los criterios de elegibilidad y registra el protocolo antes de buscar.', entregable: 'Protocolo registrado', riesgo: 'Cambiar la pregunta después de ver los resultados.' },
    { n: 2, nombre: 'Estrategia de búsqueda', ia: 'Propone términos controlados y la sintaxis por base de datos.', humano: 'Valida la ecuación con una persona experta en búsqueda y con artículos que ya se conocen; registra fecha y conteo por base (PRISMA-S).', entregable: 'Ecuación por base', riesgo: 'Ecuaciones que no se pueden repetir.' },
    { n: 3, nombre: 'Búsqueda y exportación', ia: 'Automatiza la exportación en bases que lo permiten, como PubMed.', humano: 'Guarda la ecuación exacta y el conteo real. Las plataformas que sancionan las búsquedas automatizadas, como LILACS/BVS, se consultan a mano.', entregable: 'Archivos exportados y conteos', riesgo: 'Conteos estimados en vez de reales.' },
    { n: 4, nombre: 'Deduplicación', ia: 'Un script detecta duplicados probables.', humano: 'Revisa los casos dudosos y fija un orden de atribución por base.', entregable: 'Lista única de registros', riesgo: 'Perder registros únicos por coincidencias falsas.' },
    { n: 5, nombre: 'Cribado de títulos y resúmenes', ia: 'Prioriza registros o actúa como segundo revisor, solo después de validarla en una muestra.', humano: 'Toma la decisión final de inclusión y resuelve discrepancias.', entregable: 'Decisiones registradas', riesgo: 'Delegar la inclusión a un modelo sin medir su desempeño.' },
    { n: 6, nombre: 'Texto completo y extracción', ia: 'Prellena la tabla de extracción citando la frase de origen.', humano: 'Verifica cada cifra contra el artículo; todo dato extraído por IA queda marcado hasta que alguien lo confirme.', entregable: 'Tabla de extracción verificada', riesgo: 'Cifras inventadas o mal copiadas.' },
    { n: 7, nombre: 'Riesgo de sesgo y calidad', ia: 'Sugiere un juicio y la frase que lo respalda.', humano: 'Emite el juicio final con la herramienta del diseño (RoB 2, ROBINS-I, Newcastle-Ottawa, listas de reporte EQUATOR).', entregable: 'Evaluación por estudio', riesgo: 'Juicios sin evidencia textual.' },
    { n: 8, nombre: 'Síntesis y metanálisis', ia: 'Ejecuta scripts versionados (PyMARE para comparaciones por pares, netmeta para redes).', humano: 'Elige el modelo, revisa la heterogeneidad y valida el código contra software de referencia como metafor. No aplica a revisiones de alcance.', entregable: 'Forest plot y tablas', riesgo: 'Combinar estudios que no son comparables.' },
    { n: 9, nombre: 'Certeza de la evidencia', ia: 'Redacta un borrador de la tabla de resumen de hallazgos.', humano: 'Califica la certeza con GRADE y justifica cada rebaja o aumento.', entregable: 'Tabla GRADE', riesgo: 'Certeza alta sin justificación.' },
    { n: 10, nombre: 'Redacción y reporte', ia: 'Propone borradores y ajusta el estilo.', humano: 'Verifica que cada referencia exista (DOI o URL), genera el diagrama PRISMA con conteos reales y declara el uso de IA.', entregable: 'Manuscrito y declaración de IA', riesgo: 'Referencias inexistentes generadas por el modelo.' }
  ],

  mejoresPracticas: [
    'Formula la pregunta (PICO o PCC) y registra el protocolo antes de buscar.',
    'Documenta cada ecuación con base de datos, fecha y conteo real; nunca estimes un conteo.',
    'Genera el diagrama PRISMA 2020 con el paquete PRISMA2020 (Haddaway et al., Campbell Syst Rev 2022;18:e1230) y cítalo al pie de la figura.',
    'Verifica cada referencia con su DOI o URL; un modelo de lenguaje puede inventar citas que parecen reales.',
    'Pon una aprobación humana entre fases: primero el protocolo, luego los datos, al final el análisis.',
    'Marca como pendiente todo dato que extrajo una IA y verifícalo contra el artículo antes de usarlo.',
    'Haz metanálisis solo con estudios comparables y un desenlace común; no lo hagas en una revisión de alcance.',
    'Valida el código estadístico contra un software de referencia y guarda las versiones de los scripts.',
    'Conserva el control de cambios y los comentarios con autoría humana en los documentos revisados.',
    'Registra cada uso de IA: herramienta, versión, fecha, paso y cómo se verificó el resultado.'
  ],

  /* Qué necesitas en Claude para ejecutar el flujo. */
  herramientasClaude: [
    { tipo: 'Skill', nombre: 'revision-sistematica', paraQue: 'Guía el flujo PICO o PCC, ecuaciones por base, conteos PRISMA, extracción, calidad e informe en Word.', nota: 'Skill propia del autor; el repo documenta su especificación en docs/skills-y-plugins.md.' },
    { tipo: 'Skill', nombre: 'metaanalisis', paraQue: 'Metanálisis por pares (PyMARE) y en red (netmeta) con scripts validados.', nota: 'Skill propia; se activa cuando los estudios son comparables.' },
    { tipo: 'Skill', nombre: 'docx', paraQue: 'Leer y editar Word, con control de cambios y comentarios.', nota: 'Skill de documentos de Claude.' },
    { tipo: 'Skill', nombre: 'xlsx', paraQue: 'Hojas de extracción y de cribado con fórmulas.', nota: 'Skill de hojas de cálculo de Claude.' },
    { tipo: 'Skill', nombre: 'pptx y pdf', paraQue: 'Presentaciones de sustentación y lectura de PDF de texto completo.', nota: 'Skills de Claude.' },
    { tipo: 'Conector', nombre: 'PubMed', paraQue: 'Buscar, leer metadatos y texto completo abierto.', nota: 'Conector MCP.' },
    { tipo: 'Conector', nombre: 'Consensus y Scholar Gateway', paraQue: 'Búsqueda semántica complementaria; sus resultados se verifican con la fuente.', nota: 'Conectores MCP.' },
    { tipo: 'Conector', nombre: 'ClinicalTrials.gov y bioRxiv', paraQue: 'Registros de ensayos y preprints para sesgo de publicación y literatura gris.', nota: 'Conectores MCP.' },
    { tipo: 'Conector', nombre: 'Google Drive y Claude Docs', paraQue: 'Guardar protocolos, tablas e informes donde el equipo los revise.', nota: 'Conectores MCP.' },
    { tipo: 'Entorno', nombre: 'Python con pandas y PyMARE', paraQue: 'Deduplicación, tablas y metanálisis por pares.', nota: 'Claude Code o el entorno de ejecución de código.' },
    { tipo: 'Entorno', nombre: 'R con metafor, netmeta y PRISMA2020', paraQue: 'Validación, metanálisis en red y diagrama PRISMA.', nota: 'Claude Code o el entorno de ejecución de código.' },
    { tipo: 'Fuera de Claude', nombre: 'Rayyan o Covidence', paraQue: 'Cribado por pares de revisores humanos.', nota: 'Herramientas externas.' },
    { tipo: 'Fuera de Claude', nombre: 'LILACS/BVS y Embase', paraQue: 'Búsquedas manuales con la ecuación adaptada.', nota: 'Acceso y licencia propios; no automatizar.' },
    { tipo: 'Fuera de Claude', nombre: 'Mendeley o Zotero', paraQue: 'Biblioteca y citas en Word.', nota: 'Gestor de referencias.' }
  ],

  recursos: [
    { t: 'El artículo de revisión', d: 'PICO, criterios, fuentes y estructura del reporte.', u: 'https://xmind.app/mindmap/el-art%C3%ADculo-de-revisi%C3%B3n/HkGMhD/?from=gallery' },
    { t: 'Research method vs publication types', d: 'Métodos de investigación frente a tipos de publicación.', u: 'https://xmind.app/mindmap/research-method-vs-publication-types/rzCuWJ/?from=gallery' },
    { t: 'Muestreo', d: 'Probabilístico y no probabilístico.', u: 'https://xmind.app/mindmap/muestreo/zGNKSL/?from=gallery' },
    { t: 'Systematic review and meta-analysis', d: 'Bases de datos, registros de protocolos y formación.', u: 'https://xmind.app/mindmap/systematic-review-and-meta-analysis/MtpEBb/?from=gallery' },
    { t: 'Search strategies for systematic review', d: 'Vocabulario controlado, literatura gris y documentación.', u: 'https://xmind.app/mindmap/search-strategies-for-systematic-review/67g2TW/?from=gallery' },
    { t: 'Evaluaciones económicas y acceso a medicamentos', d: 'Costo-efectividad, impacto presupuestal y manuales.', u: 'https://xmind.app/mindmap/evaluaciones-econ%C3%B3micas-en-salud-y-acceso-a-medicamentos/rCCPXw/?from=gallery' },
    { t: 'Epidemic definitions & measures', d: 'Incidencia, prevalencia, tasa de ataque.', u: 'https://xmind.app/mindmap/epidemic-definitions-&-measures/7yZBsX/?from=gallery' },
    { t: 'Marco de referencia Patient Journey Map', d: 'Determinantes, sentimientos y actores.', u: 'https://xmind.app/mindmap/marco-de-referencia-patient-journey-map/qTwUvX/?from=gallery' },
    { t: 'Mendeley Reference Manager (Windows)', d: 'Descarga oficial del gestor de referencias.', u: 'https://www.mendeley.com/download-reference-manager/windows' },
    { t: 'MyBib', d: 'Extensión de Chrome para generar citas desde una página web.', u: 'https://chromewebstore.google.com/detail/mybib-free-citation-gener/phidhnmbkbkbkbknhldmpmnacgicphkf' }
  ],

  /* Tamaño de muestra: las seis hojas del libro Muestreo.xlsx del autor (CAFI, CAIN, NUFI, NUIN, COCA, CONU),
     con sus fórmulas y sus valores de ejemplo. Las fórmulas se reproducen en js/app.js y se comprueban contra el Excel. */
  muestreo: {
    excel: 'https://docs.google.com/spreadsheets/d/1FjVKZDhr-GG2F2hjnFx0iw-6b7HbKPUk/edit?usp=sharing',
    video: 'https://youtu.be/zJSNGKfw71E',
    videoTitulo: 'Tamaño de muestra - Probabilístico',
    mapa: 'https://xmind.app/mindmap/muestreo/zGNKSL/?from=gallery',
    objetivos: [
      { id: 'frecuencia', t: 'Estimar una frecuencia', d: 'Qué proporción de la población tiene una condición (prevalencia, cobertura, uso).' },
      { id: 'promedio', t: 'Estimar un promedio', d: 'Cuál es el valor medio de una medida continua (presión, glucemia, días de estancia).' },
      { id: 'dosFrecuencias', t: 'Comparar dos frecuencias', d: 'Si una proporción difiere entre dos grupos.' },
      { id: 'dosPromedios', t: 'Comparar dos promedios', d: 'Si un valor medio difiere entre dos grupos.' }
    ],
    /* hoja: sigla del Excel (CA categórica, NU numérica, FI población finita o conocida, IN infinita o desconocida, CO comparación).
       p: parámetros que escribe quien calcula. v: valor de ejemplo del Excel. */
    calculadoras: [
      { hoja: 'CAFI', nombre: 'Categórica de población finita o conocida', objetivo: 'frecuencia', marco: true, t: 'Tamaño de la muestra para la estimación de frecuencias (marco muestral conocido)',
        p: [ { k: 'N', s: 'N', l: 'Marco muestral (tamaño de la población)', v: 10000, min: 50, max: 1000000, step: 1, tipo: 'entero' },
             { k: 'alfa', s: 'α', l: 'Alfa (máximo error tipo I)', v: 0.05, min: 0.01, max: 0.10, step: 0.01, tipo: 'pct' },
             { k: 'p', s: 'p', l: 'Prevalencia esperada', v: 0.5, min: 0.01, max: 0.99, step: 0.01, tipo: 'prop' },
             { k: 'd', s: 'd', l: 'Precisión (error absoluto aceptado)', v: 0.05, min: 0.01, max: 0.20, step: 0.005, tipo: 'prop' } ] },
      { hoja: 'CAIN', nombre: 'Categórica de población infinita o desconocida', objetivo: 'frecuencia', marco: false, t: 'Tamaño de la muestra para la estimación de frecuencias (marco muestral desconocido)',
        p: [ { k: 'alfa', s: 'α', l: 'Alfa (máximo error tipo I)', v: 0.05, min: 0.01, max: 0.10, step: 0.01, tipo: 'pct' },
             { k: 'p', s: 'p', l: 'Prevalencia esperada', v: 0.5, min: 0.01, max: 0.99, step: 0.01, tipo: 'prop' },
             { k: 'd', s: 'd', l: 'Precisión (error absoluto aceptado)', v: 0.05, min: 0.01, max: 0.20, step: 0.005, tipo: 'prop' } ] },
      { hoja: 'NUFI', nombre: 'Numérica de población finita o conocida', objetivo: 'promedio', marco: true, t: 'Tamaño de la muestra para la estimación de promedios (marco muestral conocido)',
        p: [ { k: 'N', s: 'N', l: 'Marco muestral (tamaño de la población)', v: 500000, min: 50, max: 1000000, step: 1, tipo: 'entero' },
             { k: 'alfa', s: 'α', l: 'Alfa (máximo error tipo I)', v: 0.05, min: 0.01, max: 0.10, step: 0.01, tipo: 'pct' },
             { k: 's', s: 's', l: 'Desviación estándar esperada', v: 1.1, min: 0.01, max: 1000, step: 0.01, tipo: 'dec' },
             { k: 'd', s: 'd', l: 'Precisión (en las unidades de la medida)', v: 0.11, min: 0.001, max: 1000, step: 0.01, tipo: 'dec' } ] },
      { hoja: 'NUIN', nombre: 'Numérica de población infinita o desconocida', objetivo: 'promedio', marco: false, t: 'Tamaño de la muestra para la estimación de promedios (marco muestral desconocido)',
        p: [ { k: 'alfa', s: 'α', l: 'Alfa (máximo error tipo I)', v: 0.05, min: 0.01, max: 0.10, step: 0.01, tipo: 'pct' },
             { k: 's', s: 's', l: 'Desviación estándar esperada', v: 2.6, min: 0.01, max: 1000, step: 0.01, tipo: 'dec' },
             { k: 'd', s: 'd', l: 'Precisión (en las unidades de la medida)', v: 0.26, min: 0.001, max: 1000, step: 0.01, tipo: 'dec' } ] },
      { hoja: 'COCA', nombre: 'Comparación de variables categóricas', objetivo: 'dosFrecuencias', t: 'Tamaño de la muestra para comparar frecuencias en dos grupos',
        p: [ { k: 'alfa', s: 'α', l: 'Alfa (máximo error tipo I)', v: 0.05, min: 0.01, max: 0.10, step: 0.01, tipo: 'pct' },
             { k: 'beta', s: 'β', l: 'Beta (máximo error tipo II)', v: 0.20, min: 0.05, max: 0.50, step: 0.01, tipo: 'pct' },
             { k: 'p1', s: 'p₁', l: 'Prevalencia en el primer grupo', v: 0.5, min: 0.01, max: 0.99, step: 0.01, tipo: 'prop' },
             { k: 'p2', s: 'p₂', l: 'Prevalencia en el segundo grupo', v: 0.1, min: 0.01, max: 0.99, step: 0.01, tipo: 'prop' } ] },
      { hoja: 'CONU', nombre: 'Comparación de variables numéricas', objetivo: 'dosPromedios', t: 'Tamaño de la muestra para comparar promedios en dos grupos',
        p: [ { k: 'alfa', s: 'α', l: 'Alfa (máximo error tipo I)', v: 0.05, min: 0.01, max: 0.10, step: 0.01, tipo: 'pct' },
             { k: 'beta', s: 'β', l: 'Beta (máximo error tipo II)', v: 0.20, min: 0.05, max: 0.50, step: 0.01, tipo: 'pct' },
             { k: 'v1', s: 's₁²', l: 'Varianza del grupo 1', v: 23.2, min: 0.01, max: 100000, step: 0.1, tipo: 'dec' },
             { k: 'v2', s: 's₂²', l: 'Varianza del grupo 2', v: 23.2, min: 0.01, max: 100000, step: 0.1, tipo: 'dec' },
             { k: 'dif', s: 'x̄₁ − x̄₂', l: 'Diferencia propuesta entre los promedios', v: 2.5, min: 0.001, max: 100000, step: 0.1, tipo: 'dec' } ] }
    ],
    /* Tipos de muestreo y casos especiales de la sección «¿Cuántos participantes necesitas?». Las marcas [n] remiten a fuentesMetodo. */
    tipos: [
      { id: 'simple', grupo: 'Probabilístico', t: 'Aleatorio simple',
        def: 'Cada persona del listado completo de la población (el marco muestral) tiene la misma probabilidad de ser elegida; se sortea con una lista de números aleatorios [9].',
        ej: 'Estimar la prevalencia de hipertensión no controlada en los pacientes inscritos en un programa de enfermedades crónicas.',
        cuid: 'Necesitas el listado completo y actualizado de la población.' },
      { id: 'sistematico', grupo: 'Probabilístico', t: 'Sistemático (por intervalo)',
        def: 'Se elige a una persona cada cierto intervalo fijo (k), a partir de un arranque al azar. Si las personas llegan en orden a un mismo sitio, a veces no hace falta el listado completo [9].',
        ej: 'Estimar la proporción de egresos con conciliación de medicamentos, revisando una de cada k historias clínicas del año.',
        cuid: 'Si el listado sigue un ciclo que coincide con el intervalo (turnos, días de la semana), la muestra se sesga.' },
      { id: 'estratificado', grupo: 'Probabilístico', t: 'Estratificado',
        def: 'La población se divide en subgrupos homogéneos (estratos), como sexo, edad o servicio, y se sortea dentro de cada uno. Así los grupos pequeños quedan representados [9].',
        ej: 'Estimar la cobertura de vacunación contra influenza en mayores de 60 años atendidos en tres servicios, con representación de cada servicio.',
        cuid: 'Aquí se usa asignación proporcional: cada estrato aporta según su tamaño. Si necesitas una estimación precisa dentro de cada estrato, calcula la muestra de cada uno por separado.' },
      { id: 'conglomerados', grupo: 'Probabilístico', t: 'Por conglomerados o en varias etapas',
        def: 'Se sortean grupos naturales (colegios, barrios, consultorios) y después personas dentro de ellos; se usa cuando no existe un listado de todas las personas. Cuando la selección pasa por varias etapas se llama polietápico [9].',
        ej: 'Estimar la prevalencia de anemia en escolares de un municipio, sorteando primero colegios y luego estudiantes.',
        cuid: 'Las personas de un mismo conglomerado se parecen entre sí: eso reduce la información y obliga a aumentar la muestra con el efecto de diseño. Aumentar el número de conglomerados rinde más que aumentar las personas por conglomerado [10].' },
      { id: 'consecutivo', grupo: 'No probabilístico', t: 'Consecutivo o por conveniencia',
        def: 'Se incluye a todas las personas que cumplen los criterios a medida que llegan, durante un periodo, hasta completar la muestra. Es el muestreo más usado en investigación clínica, pero no garantiza que todos tengan la misma probabilidad de ser elegidos [9].',
        ej: 'Describir la frecuencia de delirium en los mayores de 65 años que ingresan a hospitalización durante seis meses.',
        cuid: 'La fórmula da la precisión esperada, pero no corrige el sesgo de selección: describe bien a quienes llegan a ese servicio, no necesariamente a toda la población.' },
      { id: 'intencional', grupo: 'No probabilístico', t: 'Intencional (por juicio)',
        def: 'Los investigadores eligen a quienes tienen las características o la experiencia que el estudio necesita [9]. Es el muestreo no probabilístico más usado en investigación cualitativa, y su tamaño suele justificarse con la saturación [11].',
        ej: 'Comprender cómo deciden los pacientes con insuficiencia cardiaca suspender un medicamento, eligiendo a quienes lo han suspendido.',
        cuid: 'No sirve para estimar prevalencias: describe y explica experiencias.' },
      { id: 'bola', grupo: 'No probabilístico', t: 'Bola de nieve',
        def: 'Cada participante invita a otras personas de la misma población. Se usa cuando la población es difícil de ubicar en un solo lugar [9].',
        ej: 'Explorar las barreras de acceso a la atención en salud de personas en situación de calle.',
        cuid: 'Las redes de los primeros participantes marcan la muestra: diversifica los puntos de partida.' },
      { id: 'cualitativo', grupo: 'Casos especiales', t: 'Diseños cualitativos',
        def: 'En los diseños cualitativos el tamaño no se calcula con una fórmula de precisión ni de poder: se planea con la evidencia empírica sobre saturación [13] y con el poder de información de la muestra [14], y se confirma durante el análisis.',
        ej: 'Comprender la experiencia de los cuidadores de pacientes en hemodiálisis.',
        cuid: 'Declara en el protocolo el número planeado y cómo vas a decidir que alcanzaste la saturación.' },
      { id: 'mixto', grupo: 'Casos especiales', t: 'Métodos mixtos',
        def: 'Combinan un componente cuantitativo y uno cualitativo. Cada componente tiene su propio tamaño de muestra, y el diseño define en qué orden se recogen los datos y cómo se conectan [15] [16].',
        ej: 'Medir la adherencia al tratamiento antihipertensivo con una encuesta y explicar con entrevistas por qué algunos pacientes no la logran.',
        cuid: 'Calcula el componente cuantitativo con su fórmula y el cualitativo por saturación; después decide si los participantes se comparten entre componentes.' },
      { id: 'real', grupo: 'Casos especiales', t: 'Vida real con puntaje de propensión',
        def: 'Los estudios con datos de vida real (historias clínicas, registros) comparan tratamientos que no se asignaron al azar. El puntaje de propensión es la probabilidad de recibir el tratamiento según las características basales, y se usa para emparejar, estratificar o ponderar [18].',
        ej: 'Comparar la mortalidad a 30 días entre pacientes con y sin un tratamiento en una cohorte de historias clínicas electrónicas, ponderando por puntaje de propensión.',
        cuid: 'La ponderación reduce el tamaño efectivo de la muestra y el emparejamiento deja por fuera a quienes no encuentran pareja: calcula la muestra como en un ensayo y después auméntala [17] [19].' }
    ],
    /* Rangos empíricos de saturación por método (fuentes [11] a [13]) y elementos del poder de información (fuente [14]) */
    cualMetodos: [
      { id: 'ent', t: 'Entrevistas individuales', min: 9, max: 17, u: 'entrevistas',
        nota: 'En una revisión sistemática de estudios empíricos, la saturación se alcanzó entre 9 y 17 entrevistas, sobre todo con poblaciones homogéneas y objetivos acotados [13]. En un estudio con 60 entrevistas, ocurrió dentro de las primeras 12, y los elementos de los metatemas aparecían desde la sexta [11].' },
      { id: 'gf', t: 'Grupos focales', min: 4, max: 8, u: 'grupos focales',
        nota: 'La misma revisión encontró saturación entre 4 y 8 grupos focales [13]. En 40 grupos focales, más de 80 % de los temas apareció en 2 o 3 grupos y 90 % en 3 a 6 [12].' }
    ],
    poderInfo: [
      { k: 'obj', t: 'Objetivo del estudio', menos: 'Estrecho', mas: 'Amplio' },
      { k: 'esp', t: 'Especificidad de la muestra', menos: 'Densa: tienen justo la experiencia que estudias', mas: 'Escasa: la experiencia es parcial o variada' },
      { k: 'teo', t: 'Teoría establecida', menos: 'El estudio se apoya en una teoría', mas: 'Sin teoría de base' },
      { k: 'dia', t: 'Calidad del diálogo', menos: 'Fuerte', mas: 'Débil' },
      { k: 'ana', t: 'Estrategia de análisis', menos: 'A fondo, en pocos casos', mas: 'Comparación entre muchos casos' }
    ]
  },

  /* Segundo año. Listas de verificación del protocolo (Proyecto I) y del avance de resultados (Proyecto II):
     síntesis docente del autor a partir de los contenidos programáticos; seccion enlaza la herramienta del aula. */
  protocolo: [
    { g: 'Título', items: [ { t: 'Es breve y nombra la población, la intervención o exposición y el desenlace; si cabe, también el diseño.', seccion: 'pregunta' } ] },
    { g: 'Planteamiento del problema y pregunta', items: [
      { t: 'Muestra la magnitud del problema con datos y su fuente.' },
      { t: 'Explica qué se sabe y qué falta por saber: el vacío de conocimiento.' },
      { t: 'Termina en una pregunta de investigación en formato PICO (o de frecuencia, o PCC).', seccion: 'pregunta' } ] },
    { g: 'Justificación', items: [
      { t: 'Dice por qué importa responder la pregunta: magnitud, vacío y utilidad para los pacientes o el servicio.' },
      { t: 'Muestra que el estudio es viable con el tiempo, los pacientes y los recursos disponibles.' } ] },
    { g: 'Objetivos', items: [
      { t: 'El objetivo general responde la pregunta y empieza con un verbo en infinitivo que se pueda verificar.', seccion: 'pregunta' },
      { t: 'Los objetivos específicos son pocos, son pasos para lograr el general y cada uno tiene su análisis en la metodología.' } ] },
    { g: 'Marco teórico', items: [
      { t: 'La búsqueda está documentada: bases de datos, ecuación, fecha y número de resultados.' },
      { t: 'Los estudios clave se leyeron críticamente con la herramienta de su diseño.', seccion: 'diseno' },
      { t: 'Las citas están en estilo Vancouver, insertadas con Mendeley Cite.', seccion: 'citas' } ] },
    { g: 'Metodología', items: [
      { t: 'El tipo de estudio se eligió con el árbol de decisión y se justifica.', seccion: 'diseno' },
      { t: 'La población, los criterios de inclusión y de exclusión, el lugar y el periodo están definidos.' },
      { t: 'El tamaño de la muestra se calculó con la fórmula del objetivo y se explica el muestreo.', seccion: 'muestra' },
      { t: 'Cada variable tiene definición, tipo, escala y valores posibles (diccionario de variables).', seccion: 'variables' },
      { t: 'El formato o instrumento de recolección está diseñado y se probó.' },
      { t: 'El plan de análisis dice qué estadística describe cada variable y qué medida responde cada objetivo.', seccion: 'efecto' },
      { t: 'Hay un cronograma con las fases del estudio.' } ] },
    { g: 'Consideraciones éticas', items: [
      { t: 'El riesgo de la investigación está clasificado según el artículo 11 de la Resolución 8430 de 1993.' },
      { t: 'Si aplica, el consentimiento informado tiene lo que pide el artículo 15 de la Resolución 8430 de 1993.' },
      { t: 'Se protege la privacidad de los participantes (artículo 8 de la Resolución 8430 de 1993) y se prevé el aval del comité de ética.' } ] },
    { g: 'Guía para el protocolo', items: [
      { t: 'Si es un ensayo clínico, el protocolo sigue SPIRIT 2025; en otros diseños, la guía de reporte del diseño sirve de lista de lo que habrá que informar.' } ] }
  ],
  avance: [
    { g: 'Recolección de la información', items: [
      { t: 'El instrumento se probó en unos pocos casos antes de empezar y se ajustó.' },
      { t: 'Se registra cuántos participantes van frente a los planeados y en qué fechas.' } ] },
    { g: 'Base de datos', items: [
      { t: 'Una fila por participante y una columna por variable, con encabezados sin celdas combinadas.' },
      { t: 'Cada participante se identifica con un código, nunca con su nombre ni su documento (artículo 8 de la Resolución 8430 de 1993).' },
      { t: 'La hoja de datos crudos no se modifica; los cálculos van en otra hoja.' },
      { t: 'El diccionario de variables está al día.', seccion: 'variables' } ] },
    { g: 'Control de calidad', items: [
      { t: 'Se buscaron valores fuera de rango, datos faltantes por variable y registros duplicados.' },
      { t: 'Cada corrección queda anotada: qué se cambió, por qué y con qué fuente.' } ] },
    { g: 'Avance de resultados', items: [
      { t: 'El flujo de participantes dice cuántos fueron elegibles, incluidos, excluidos (con el motivo) y perdidos.' },
      { t: 'La tabla 1 describe la población con la estadística que corresponde a cada tipo de variable.', seccion: 'variables' },
      { t: 'El resultado principal se presenta con su medida y su intervalo de confianza del 95 %.', seccion: 'efecto' },
      { t: 'Cada gráfico tiene título, ejes con unidades, fuente y una frase que dice qué muestra.' } ] },
    { g: 'Informe de avance', items: [
      { t: 'Compara lo logrado con el cronograma y explica los problemas y los ajustes.' },
      { t: 'Revisa los resultados contra la guía de reporte del diseño (STROBE, CONSORT 2025 u otra).', seccion: 'diseno' },
      { t: 'Termina con los próximos pasos y las fechas.' } ] }
  ],
  /* Resolución 8430 de 1993, artículo 11: categorías de riesgo (resumen del texto oficial) */
  riesgo8430: [
    { id: 'sin', t: 'Investigación sin riesgo', d: 'Estudios con técnicas y métodos de investigación documental retrospectivos y aquellos en los que no se interviene ni se modifican intencionalmente variables biológicas, fisiológicas, psicológicas o sociales de los participantes.', ej: 'Revisión de historias clínicas, entrevistas o cuestionarios en los que no se identifica a la persona ni se tratan aspectos sensitivos de su conducta.' },
    { id: 'minimo', t: 'Investigación con riesgo mínimo', d: 'Estudios prospectivos que registran datos con procedimientos comunes de diagnóstico o tratamiento rutinario.', ej: 'Pesar al participante, electrocardiograma, extracción de sangre por punción venosa en adultos en buen estado de salud dentro de los límites de la norma, medicamentos de uso común con las indicaciones y dosis establecidas.' },
    { id: 'mayor', t: 'Investigación con riesgo mayor que el mínimo', d: 'Estudios en los que las probabilidades de afectar al participante son significativas.', ej: 'Estudios radiológicos y con microondas, estudios con los medicamentos y modalidades de los títulos III y IV de la resolución, ensayos con nuevos dispositivos.' }
  ],

  ofimatica: {
    Word: ['Usa estilos de título (Título 1, Título 2) para la jerarquía, no negritas manuales.', 'Genera la tabla de contenido de forma automática.', 'Numera tablas y figuras con Insertar título para que las referencias cruzadas se actualicen.', 'Inserta las citas con Mendeley Cite; no las escribas a mano.', 'Usa el control de cambios cuando otra persona revise el documento.', 'Aplica las márgenes, la fuente y el interlineado de la norma de la revista o de la institución.'],
    Excel: ['Una fila por observación y una columna por variable, con encabezados sin celdas combinadas.', 'Conserva una hoja de datos crudos que no se modifica y trabaja los cálculos en otra.', 'Agrega una hoja de diccionario con el significado, la unidad y los valores de cada variable.', 'Usa validación de datos para evitar entradas fuera de rango.', 'Resume con tablas dinámicas y fórmulas en vez de cálculos a mano.'],
    PowerPoint: ['Una idea por diapositiva y un título que diga la conclusión.', 'Texto legible desde el fondo de la sala.', 'Cada figura o tabla lleva su fuente.', 'Cierra con las referencias en el mismo estilo del manuscrito.']
  },

  /* Fuentes del módulo de método (FINER, orden del artículo y la IA como revisora). Verificadas el 7 de diciembre de 2026.
     Las secciones las citan con marcas [n]; cada marca enlaza con su entrada en #fuentes-metodo. No agregues fuentes sin verificarlas. */
  fuentesMetodo: [
    { id: 1, cita: 'Hulley SB, Cummings SR, Browner WS, Grady DG, Newman TB. Designing clinical research. 3rd ed. Philadelphia: Lippincott Williams & Wilkins; 2007.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4538941/table/T1', respalda: 'Los cinco criterios FINER.', limite: 'El enlace reproduce la tabla en un artículo abierto; el libro es de consulta impresa.' },
    { id: 2, cita: 'Farrugia P, Petrisor BA, Farrokhyar F, Bhandari M. Research questions, hypotheses and objectives. Can J Surg. 2010;53(4):278-81.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2912019', respalda: 'Uso de FINER al formular preguntas.', limite: 'La página no muestra DOI (PMID 20646403).' },
    { id: 3, cita: 'Zhang Q, Neupane B, Patel P, Alkhalifah FN, He Y, Hodges L. Large language model-assisted research question development in public health: a case study in the Special Supplemental Nutrition Program for Women, Infants, and Children. Public Health Nutr. 2026;29(1):e32.', doi: '10.1017/S1368980026101876', url: 'https://doi.org/10.1017/S1368980026101876', respalda: 'Preguntas generadas por modelos de lenguaje evaluadas con criterios tipo FINER.', limite: "Un solo caso; el estudio escribe la 'I' como 'Innovation'." },
    { id: 4, cita: 'International Committee of Medical Journal Editors. Recommendations for the conduct, reporting, editing, and publication of scholarly work in medical journals. Use of AI by authors. Consultado el 7 de diciembre de 2026.', url: 'https://www.icmje.org/recommendations/browse/artificial-intelligence/ai-use-by-authors.html', respalda: 'Declarar el uso de IA, la IA no es autora, responsabilidad humana, no citar la IA como fuente primaria.', limite: 'La página no muestra fecha de actualización.' },
    { id: 5, cita: "Hamm B, Marti-Bonmati L, Sardanelli F, en nombre de los editores jefe de las revistas de la ESR. ESR Journals editors' joint statement on Guidelines for the Use of Large Language Models by Authors, Reviewers, and Editors. Insights Imaging. 2024;15:18.", doi: '10.1186/s13244-023-01600-9', url: 'https://doi.org/10.1186/s13244-023-01600-9', respalda: 'Qué detalles registrar del uso de IA.', limite: 'Es una política de un grupo de revistas, no una norma universal.' },
    { id: 6, cita: 'Walters WH, Wilder EI. Fabrication and errors in the bibliographic citations generated by ChatGPT. Sci Rep. 2023;13:14045.', doi: '10.1038/s41598-023-41032-5', url: 'https://doi.org/10.1038/s41598-023-41032-5', respalda: 'Referencias inventadas por modelos de lenguaje (55 % con GPT-3.5 y 18 % con GPT-4 en su muestra).', limite: 'Modelos de 2023; los actuales pueden diferir.' },
    { id: 7, cita: 'Springer Nature. Structuring your manuscript. Consultado el 7 de diciembre de 2026.', url: 'https://www.springernature.com/gp/authors/campaigns/writing-a-manuscript/structuring-your-manuscript', respalda: 'Orden de redacción frente a orden de publicación.', limite: 'Es una recomendación editorial, no una norma.' },
    { id: 8, cita: "Katz MJ. From research to manuscript: a guide to scientific writing. Dordrecht: Springer; 2009. Capítulo 'Composing the sections of a research paper'.", doi: '10.1007/978-1-4020-9467-5_7', url: 'https://doi.org/10.1007/978-1-4020-9467-5_7', respalda: 'El orden de la versión publicada no es el mejor orden de redacción.', limite: 'La página pública solo muestra el inicio del capítulo.' },
    { id: 9, cita: 'Elfil M, Negida A. Sampling methods in clinical research; an educational review. Emerg (Tehran). 2017;5(1):e52.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5325924/', respalda: 'Definiciones del muestreo probabilístico (aleatorio simple, sistemático, estratificado y por conglomerados) y no probabilístico (por conveniencia, por juicio y bola de nieve).', limite: 'Es una revisión educativa breve, sin fórmulas de tamaño de muestra (PMID 28286859).' },
    { id: 10, cita: 'Killip S, Mahfoud Z, Pearce K. What is an intracluster correlation coefficient? Crucial concepts for primary care researchers. Ann Fam Med. 2004;2(3):204-8.', doi: '10.1370/afm.141', url: 'https://doi.org/10.1370/afm.141', respalda: 'El coeficiente de correlación intraclase y el tamaño del conglomerado reducen el tamaño efectivo de la muestra; aumentar el número de conglomerados rinde más que aumentar su tamaño.', limite: 'Los ejemplos son de atención primaria; el coeficiente hay que tomarlo de estudios previos parecidos.' },
    { id: 11, cita: 'Guest G, Bunce A, Johnson L. How many interviews are enough? Field Methods. 2006;18(1):59-82.', doi: '10.1177/1525822X05279903', url: 'https://doi.org/10.1177/1525822X05279903', respalda: 'En 60 entrevistas, la saturación ocurrió dentro de las primeras 12 y los elementos de los metatemas aparecían desde la sexta; el muestreo intencional suele justificarse por saturación.', limite: 'Es un solo estudio, con una población relativamente homogénea.' },
    { id: 12, cita: 'Guest G, Namey E, McKenna K. How many focus groups are enough? Building an evidence base for nonprobability sample sizes. Field Methods. 2017;29(1):3-22.', doi: '10.1177/1525822X16639015', url: 'https://doi.org/10.1177/1525822X16639015', respalda: 'En 40 grupos focales, más de 80 % de los temas apareció en 2 o 3 grupos y 90 % en 3 a 6.', limite: 'Es un solo conjunto de datos sobre un tema de salud; los autores discuten hasta dónde se generaliza.' },
    { id: 13, cita: 'Hennink M, Kaiser BN. Sample sizes for saturation in qualitative research: a systematic review of empirical tests. Soc Sci Med. 2022;292:114523.', doi: '10.1016/j.socscimed.2021.114523', url: 'https://doi.org/10.1016/j.socscimed.2021.114523', respalda: 'La saturación se alcanzó entre 9 y 17 entrevistas o entre 4 y 8 grupos focales, sobre todo con poblaciones homogéneas y objetivos acotados.', limite: 'Los estudios con varios países, metatemas o saturación de significado necesitaron muestras más grandes.' },
    { id: 14, cita: 'Malterud K, Siersma VD, Guassora AD. Sample size in qualitative interview studies: guided by information power. Qual Health Res. 2016;26(13):1753-60.', doi: '10.1177/1049732315617444', url: 'https://doi.org/10.1177/1049732315617444', respalda: 'Poder de información: cuanta más información relevante aporta la muestra, menos participantes se necesitan; depende del objetivo, la especificidad de la muestra, la teoría, la calidad del diálogo y la estrategia de análisis.', limite: 'Es un modelo conceptual: no convierte cada elemento en un número de participantes.' },
    { id: 15, cita: 'Fetters MD, Curry LA, Creswell JW. Achieving integration in mixed methods designs: principles and practices. Health Serv Res. 2013;48(6 Pt 2):2134-56.', doi: '10.1111/1475-6773.12117', url: 'https://doi.org/10.1111/1475-6773.12117', respalda: 'Los tres diseños mixtos básicos (convergente, explicativo secuencial y exploratorio secuencial) y la conexión de los componentes a través del muestreo.', limite: 'Trata la integración de los métodos, no el cálculo del tamaño de muestra.' },
    { id: 16, cita: 'Onwuegbuzie AJ, Collins KMT. A typology of mixed methods sampling designs in social science research. Qual Rep. 2007;12(2):281-316.', doi: '10.46743/2160-3715/2007.1638', url: 'https://doi.org/10.46743/2160-3715/2007.1638', respalda: 'Tipología de los diseños de muestreo mixtos según el orden de los componentes y la relación entre las muestras cuantitativa y cualitativa.', limite: 'Viene de las ciencias sociales; sus ejemplos no son clínicos.' },
    { id: 17, cita: 'Austin PC. Informing power and sample size calculations when using inverse probability of treatment weighting using the propensity score. Stat Med. 2021;40(27):6150-63.', doi: '10.1002/sim.9176', url: 'https://doi.org/10.1002/sim.9176', respalda: 'El factor de inflación de la varianza por ponderar con el puntaje de propensión se estima con la prevalencia del tratamiento y el estadístico c del modelo; la muestra de un ensayo equivalente se multiplica por ese factor (coeficientes de su tabla 1).', limite: 'Los coeficientes salen de simulaciones (estadístico c de 0,55 a 0,95 y prevalencia de 10 % a 90 %); el error de la estimación crece cuando las variables tienen distribuciones muy asimétricas.' },
    { id: 18, cita: 'Austin PC. An introduction to propensity score methods for reducing the effects of confounding in observational studies. Multivariate Behav Res. 2011;46(3):399-424.', doi: '10.1080/00273171.2011.568786', url: 'https://doi.org/10.1080/00273171.2011.568786', respalda: 'Qué es el puntaje de propensión y cómo se usa: emparejamiento, estratificación, ponderación y ajuste por covariables.', limite: 'Es una introducción metodológica; no trata el tamaño de muestra.' },
    { id: 19, cita: 'Sample size and power analysis for propensity score methods for causal inference in non-randomized interventional studies [Internet]. Foro Datamethods; 2022. Consultado el 8 de diciembre de 2026.', url: 'https://discourse.datamethods.org/t/sample-size-and-power-analysis-for-propensity-score-methods-for-causal-inference-in-non-randomized-interventional-studies/5733/5', respalda: 'Las preguntas prácticas al planear la muestra con puntaje de propensión: tamaño tras emparejar o ponderar, tamaño para el modelo de propensión y cuántos quedan tras emparejar; advierte que la muestra inicial suele ser mucho mayor que el doble de los pares emparejados.', limite: 'Es una discusión de foro, no una guía revisada por pares.' }
  ],
  fuentesMetodoAviso: 'Fuentes verificadas el 7 de diciembre de 2026 (1 a 8) y el 8 de diciembre de 2026 (9 a 19). Los enlaces pueden cambiar; si alguno no abre, busca la cita por su DOI o título.',

  /* Método FINER para evaluar la pregunta (fuentes [1] y [2] de fuentesMetodo) */
  finer: {
    intro: 'FINER es una lista de cinco criterios para juzgar si una pregunta de investigación vale la pena y se puede responder [1] [2]. PICO, PECO o PCC estructuran la pregunta; FINER ayuda a decidir si esa pregunta ya está lista.',
    criterios: [
      { k: 'F', n: 'Factible',
        preg: '¿Habrá suficientes participantes o estudios, la pericia técnica necesaria, tiempo y dinero, y un alcance manejable?',
        falla: 'Acotar la pregunta, elegir un diseño menos costoso, ajustar los criterios de inclusión o hacer un piloto.',
        nota: 'Se comprueba con tus recursos reales: cuántos pacientes elegibles atiende tu servicio, cuánto tiempo tienes hasta la entrega y qué tamaño de muestra necesitas (calculadora del aula).' },
      { k: 'I', n: 'Interesante',
        preg: '¿Me intriga la respuesta a mí, a mis colegas y a mi comunidad?',
        falla: 'Volver al problema clínico que originó la idea.',
        nota: 'Se comprueba conversando la pregunta con tu tutor y con colegas del servicio.' },
      { k: 'N', n: 'Novedosa',
        preg: '¿La respuesta confirma, refuta o amplía lo ya publicado?',
        falla: 'Reformular hacia lo que aún no se sabe, otra población u otro desenlace.',
        nota: 'La novedad se comprueba con tu propia búsqueda en PubMed y LILACS; una IA no puede confirmarla y puede inventar referencias.' },
      { k: 'E', n: 'Ética',
        preg: '¿Un comité de ética podría aprobar este estudio?',
        falla: 'Revisar riesgos, consentimiento y uso de datos.',
        nota: 'Se comprueba con la categoría de riesgo de la Resolución 8430 de 1993 (lista del protocolo) y, al final, con el comité de ética.' },
      { k: 'R', n: 'Relevante',
        preg: '¿Sirve al conocimiento científico, a la práctica clínica y la política en salud, o a investigaciones futuras?',
        falla: 'Precisar quién usaría la respuesta y para qué decisión.',
        nota: 'Se comprueba nombrando una decisión concreta que cambiaría según la respuesta.' }
    ],
    aviso: 'Esta herramienta es una lista de verificación para pensar tu pregunta; no es una escala con puntaje ni decide por ti.',
    ejemplo: {
      q: 'En adultos mayores con insuficiencia cardiaca, ¿el seguimiento telefónico semanal reduce los reingresos a 90 días frente a la atención habitual?',
      c: { F: { s: 'parte', p: 'Necesita un centro con seguimiento telefónico estructurado.' }, I: { s: 'si', p: '' }, N: { s: '', p: 'Falta buscar en PubMed.' }, E: { s: 'si', p: '' }, R: { s: 'si', p: '' } }
    }
  },
  /* Orden de construcción frente a orden de presentación del artículo (fuentes [7] y [8] de fuentesMetodo) */
  ordenArticulo: {
    textos: [
      'Un artículo original se presenta casi siempre en este orden: título, resumen, introducción, métodos, resultados, discusión y conclusión, con las referencias al final. Ese orden sirve al lector, que necesita un mapa para encontrar cada cosa [7].',
      'Para escribirlo conviene otro orden. Una guía editorial recomienda redactar primero métodos y resultados (se pueden escribir mientras se hace el estudio), después introducción, discusión y conclusión (cuando ya se analizaron los resultados y se vio su impacto) y dejar el título y el resumen para el final, porque se basan en todo lo demás [7]. Otro manual de redacción científica coincide en que el orden de publicación no es el mejor orden de redacción [8].'
    ],
    aviso: 'El paso 1, pregunta y objetivos, lo agrega esta app. Las guías citadas parten de los métodos porque suponen un estudio ya planteado. Sin una pregunta y unos objetivos claros no hay métodos que escribir. Además, este orden es una recomendación editorial, no una regla obligatoria.',
    referencias: 'Las referencias no son un paso: se reúnen en el gestor bibliográfico desde el inicio y se ordenan al final.',
    construccion: ['Pregunta y objetivos', 'Métodos', 'Resultados', 'Introducción', 'Discusión', 'Conclusión', 'Título', 'Resumen'],
    presentacion: ['Título', 'Resumen', 'Introducción', 'Métodos', 'Resultados', 'Discusión', 'Conclusión', 'Referencias'],
    tabla: [
      ['Pregunta y objetivos', '1', 'Dentro de la introducción (al final)', 'Definen el estudio; sin ellos no hay métodos que escribir. (Paso agregado por la app.)'],
      ['Métodos', '2', '4', 'Se pueden escribir mientras se hace el estudio [7].'],
      ['Resultados', '3', '5', 'Se pueden escribir a medida que se recogen los resultados [7].'],
      ['Introducción', '4', '3', 'Se escribe cuando ya se analizaron los resultados y se vio su impacto [7].'],
      ['Discusión', '5', '6', 'Se escribe cuando ya se analizaron los resultados y se vio su impacto [7].'],
      ['Conclusión', '6', '7', 'Se escribe cuando ya se analizaron los resultados y se vio su impacto [7].'],
      ['Título', '7', '1', 'Se basa en todas las demás secciones [7].'],
      ['Resumen', '8', '2', 'Se basa en todas las demás secciones [7].'],
      ['Referencias', 'Desde el paso 1', '8', 'Se reúnen en el gestor mientras se lee y se ordenan al final.']
    ]
  },
  /* La IA como revisora: ajuste de pregunta, objetivos, título, métodos y estado del arte (fuentes [3] a [6] de fuentesMetodo) */
  iaAjuste: {
    idea: 'En cada elemento del estudio, la IA hace una tarea acotada y la persona verifica algo concreto. La IA propone o critica; la persona decide, comprueba en la fuente y responde por el resultado. Usa la IA de tu elección y pega solo textos tuyos, sin datos de pacientes.',
    elementos: [
      { id: 'pregunta', t: '1. Pregunta', puede: 'actuar como revisora crítica con los cinco criterios FINER y proponer versiones más acotadas.', verificas: 'la novedad, con tu propia búsqueda en PubMed y LILACS, y la factibilidad con tus recursos reales.', alerta: 'la IA dice \'ya existe un estudio así\' o \'nadie lo ha estudiado\' sin que lo hayas comprobado.',
        prompt: 'Actúa como revisor crítico de una pregunta de investigación clínica. Te pego mi pregunta y el diseño que pienso usar. Evalúala con los cinco criterios FINER (factible, interesante, novedosa, ética, relevante). Para cada criterio dime: 1) si la veo débil, parcial o sólida, 2) por qué, citando mis propias palabras, 3) una pregunta que yo debería poder responder para mejorarla. No inventes literatura ni cifras. Si para juzgar la novedad hace falta buscar, dime qué debo buscar y dónde, pero no afirmes que algo ya existe o no existe. Al final reescribe la pregunta en dos versiones más acotadas y marca qué cambió. Mi pregunta: [PEGA AQUÍ]. Diseño previsto: [PEGA AQUÍ].' },
      { id: 'objetivos', t: '2. Objetivos', puede: 'revisar la coherencia entre pregunta, objetivo general y objetivos específicos.', verificas: 'que cada objetivo corresponda a una parte de la pregunta y que ninguna parte quede sin objetivo.', alerta: 'la IA agrega objetivos que tú no planteaste.',
        prompt: 'Revisa la coherencia entre mi pregunta, mi objetivo general y mis objetivos específicos. Responde en una tabla con estas columnas: elemento, qué dice, ¿responde a la pregunta?, problema detectado. Señala los objetivos con más de un verbo, los verbos no medibles, los objetivos que no corresponden a ninguna parte de la pregunta y las partes de la pregunta sin objetivo. No agregues objetivos nuevos: propón solo reformulaciones y márcalas como sugerencia. Texto: [PEGA AQUÍ].' },
      { id: 'titulo', t: '3. Título', puede: 'proponer variantes que nombren población, fenómeno o intervención, y diseño.', verificas: 'que el título no prometa más de lo que el diseño puede responder y que coincida con la pregunta y los objetivos.', alerta: 'títulos que afirman un efecto cuando el estudio solo describe, o que cambian el diseño.',
        prompt: 'Propón cinco títulos para mi estudio. Cada título debe nombrar la población, el fenómeno o la intervención y el diseño, y no debe afirmar resultados que el estudio aún no tiene. Para cada uno dime en una línea qué elemento de mi pregunta destaca y cuál omite, y si es incoherente con alguno de mis objetivos. Mi pregunta y mis objetivos: [PEGA AQUÍ].' },
      { id: 'metodos', t: '4. Métodos', puede: 'contrastar los métodos con cada objetivo específico y sugerir qué guía de reporte corresponde al diseño.', verificas: 'la guía de reporte en la página oficial de la guía, y cualquier cálculo de muestra, que debes repetir en la calculadora del aula.', alerta: 'un tamaño de muestra sin fórmula ni supuestos, o una guía de reporte que no corresponde al diseño.',
        prompt: 'Compara mis métodos con mis objetivos. Para cada objetivo específico dime: qué variable o dato lo responde, con qué instrumento, con qué análisis, y si falta alguno de los tres. Sugiere qué guía de reporte (por ejemplo STROBE, CONSORT, PRISMA o TRIPOD) corresponde a mi diseño y por qué, y avísame si no estás seguro. Si calculas un tamaño de muestra, muestra la fórmula y todos los supuestos que usaste; yo lo recalcularé aparte. Mis métodos: [PEGA AQUÍ].' },
      { id: 'estado', t: '5. Estado del arte', puede: 'resumir en una tabla los resúmenes (abstracts) que tú encontraste y proponer vacíos de conocimiento como hipótesis de trabajo.', verificas: 'cada referencia abriéndola por su DOI o PMID (autores, año, revista y título) y cada cifra contra el resumen o el artículo.', alerta: 'referencias que no aparecen al buscarlas, cifras que no están en el texto y afirmaciones sin cita.',
        prompt: 'Voy a pegarte los resúmenes de [N] artículos que yo encontré en [PubMed o LILACS]. Resume en una tabla: referencia (como la pegué), población, diseño, hallazgo principal y limitación declarada. Usa solo lo que está en el texto pegado, cita entre comillas la frase que sustenta cada hallazgo y escribe \'no consta\' cuando el resumen no lo diga. No agregues artículos ni referencias que yo no te haya dado. Después propón, como hipótesis de trabajo, dos o tres vacíos de conocimiento que sugieren estos resúmenes y dime qué búsqueda adicional los confirmaría. Resúmenes: [PEGA AQUÍ].' }
    ],
    fuentes: [
      'Quienes publican deben declarar el uso de IA en la carta de envío y en el manuscrito; la IA no puede figurar como autora; las personas responden por todo lo que la IA produzca; y la IA no se cita como fuente primaria [4].',
      'Conviene registrar nombre y versión de la herramienta, fecha de acceso y fabricante [5]. Por eso el registro de uso incluye esos campos.',
      'En un estudio con 636 citas generadas por ChatGPT, 55 % de las de GPT-3.5 y 18 % de las de GPT-4 eran inventadas [6]. Los modelos cambian y hoy pueden fallar menos o de otra forma; por eso toda referencia que proponga una IA se abre y se comprueba.',
      'Un estudio de caso en salud pública evaluó 90 preguntas generadas por modelos de lenguaje con criterios tipo FINER y las halló de calidad aceptable [3]. Es un solo caso en un tema específico: sirve para pensar, no para delegar la decisión.'
    ],
    usos: ['Pregunta', 'Objetivos', 'Título', 'Métodos', 'Estado del arte']
  },
  /* Lectura crítica asistida por IA (clase del 27 de noviembre de 2026) */
  lecturaIA: {
    pasos: [
      'Clasifica el artículo con el árbol de decisión: el diseño define la guía de reporte y la herramienta.',
      'Verifica que el artículo no esté retractado antes de leerlo a fondo.',
      'Descarga la herramienta y la guía en su versión vigente, desde su página oficial.',
      'Convierte los PDF a Markdown: la IA lee el texto plano con muchos menos tokens que el PDF.',
      'Sube a la IA el artículo y la herramienta en Markdown, con la instrucción del generador de abajo.',
      'Revisa cada juicio contra el texto del artículo: el juicio final es tuyo, no de la IA.'
    ],
    reglas: [
      'Si el artículo no informa lo que pide un ítem, el ítem es «no evaluable»: no se supone.',
      'Cada juicio de la IA debe venir con la cita textual del artículo que lo sustenta.',
      'No subas a una IA en línea documentos con datos de pacientes; prefiere conversores que funcionen en tu computador.',
      'Pide a la IA que no invente datos, cifras ni referencias que no estén en los archivos.'
    ],
    leccion: 'En la clase se evaluó con RoB 2 un ensayo retractado, y el juicio global fue «bajo riesgo de sesgo». La herramienta juzga lo que el artículo cuenta, no si lo que cuenta es cierto. Por eso, además de la herramienta, cuentan la verificación de retractaciones y el olfato: la experiencia que convierte señales objetivas (resultados demasiado buenos, tamaños de muestra inverosímiles, métodos poco claros) en sospecha.',
    retracciones: [
      { t: 'Base de datos de Retraction Watch', u: 'https://retractiondatabase.org/', d: 'Busca por DOI, título o autor.' },
      { t: 'Retraction Watch', u: 'https://retractionwatch.com/', d: 'Noticias y contexto de las retractaciones.' },
      { t: 'Publicaciones retractadas en PubMed', u: 'https://pubmed.ncbi.nlm.nih.gov/?term=retracted+publication%5Bpt%5D', d: 'En la ficha de PubMed, una retractación aparece como aviso en rojo y con el tipo «Retracted Publication».' }
    ],
    conversor: { t: 'Transcriptor Local', u: 'https://fadavilar.github.io/transcripcion/', d: 'Convierte PDF y documentos a Markdown (con OCR si el PDF es escaneado) en tu propio navegador, sin enviar los archivos a ningún servidor.' }
  },
  vancouver: {
    estilos: 'En medicina se usa Vancouver: numérico, en orden de primera mención. APA (autor y año) es frecuente en psicología y ciencias sociales. Usa el estilo que pida la revista o la institución y no los mezcles en un mismo documento.',
    identificadores: [
      ['PMID', 'Solo existe si el artículo está indexado en PubMed. Es el identificador más útil en medicina.'],
      ['DOI', 'Identificador permanente que asigna la editorial. Úsalo cuando no hay PMID.'],
      ['Enlace (URL)', 'Si no hay PMID ni DOI, usa el enlace estable y la fecha de consulta.']
    ],
    mybib: ['Agrega la extensión MyBib a Chrome desde la tienda de Chrome.', 'Abre el artículo o la página que vas a citar.', 'Toca el ícono de MyBib y elige el estilo Vancouver.', 'Revisa autor, año, título y DOI o URL, y corrige lo que falte.', 'Agrégala a tu proyecto y exporta la lista al final.'],
    reglas: ['En el texto, un número entre paréntesis o en superíndice, en orden de primera mención.', 'En la lista, las referencias se ordenan por ese número.', 'Las revistas se abrevian según la Biblioteca Nacional de Medicina de EE. UU.'],
    ejemplo: 'Hopewell S, Chan AW, Collins GS, et al. CONSORT 2025 statement: updated guideline for reporting randomised trials. BMJ. 2025;389:e081123. doi:10.1136/bmj-2024-081123',
    errores: ['Referencias sin DOI o sin año.', 'Autores duplicados con nombres distintos.', 'Títulos en mayúsculas sostenidas.', 'Estilo equivocado (por ejemplo APA en vez de Vancouver).', 'Citas escritas a mano y no insertadas con el complemento.', 'Referencias en la lista que nadie cita en el texto.']
  }
};
