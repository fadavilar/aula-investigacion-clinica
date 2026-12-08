/* Aula de investigación clínica: secciones, gráficos y herramientas. El motor (window.Motor) hace el resto:
   portada, acordeón, índice, buscador, tema, tamaño del texto, glosario, referencias y exportación. */
(function(){
"use strict";
const M = window.Motor, { el, esc, fmt, svgEl, VW, MOB } = M, A = window.APP, C = window.CONTENIDO;
const $ = id=> document.getElementById("body-" + id);
const NS = M.SVGNS;

/* ------------------------------------------------------------ fichas de los gráficos: al pasar el cursor se ven; al hacer clic quedan fijas
   con sus enlaces activos (guía, herramienta, sección para repasar). En pantallas táctiles el motor ya las fija abajo. */
let toque = false;
document.addEventListener("pointerdown", e=>{ toque = e.pointerType === "touch"; }, true);
const PISTA = "<p class='tip-pista'>Haz clic para fijar la ficha y abrir sus enlaces.</p>";
const fijo = el("div",{ class:"tip-fijo", role:"dialog", "aria-label":"Ficha del gráfico", hidden:"" }); document.body.appendChild(fijo);
let fijoDe = null;
function cierraFijo(){ if(fijo.hidden) return; fijo.hidden = true; const o = fijoDe; fijoDe = null; if(o && o.focus && document.activeElement && fijo.contains(document.activeElement)) o.focus(); }
function abreFijo(nodo, html){
  M.closeTip(); fijoDe = nodo;
  fijo.innerHTML = html;
  const x = el("button",{type:"button", class:"tip-close", "aria-label":"Cerrar la ficha"},["×"]); x.addEventListener("click", cierraFijo); fijo.appendChild(x);
  fijo.hidden = false;
  const r = nodo.getBoundingClientRect(), w = fijo.offsetWidth, h = fijo.offsetHeight;
  let left = r.left + r.width/2 - w/2 + scrollX, top = r.bottom + 10 + scrollY;
  left = Math.max(scrollX + 8, Math.min(left, scrollX + innerWidth - w - 8));
  if(r.bottom + 10 + h > innerHeight && r.top - h - 10 > 0) top = r.top - h - 10 + scrollY;
  fijo.style.left = left + "px"; fijo.style.top = top + "px";
  const primero = fijo.querySelector("a, button"); if(primero) primero.focus({ preventScroll:true });
}
document.addEventListener("keydown", e=>{ if(e.key === "Escape") cierraFijo(); });
document.addEventListener("pointerdown", e=>{ if(!fijo.hidden && !fijo.contains(e.target) && !(fijoDe && fijoDe.contains(e.target))) cierraFijo(); });
/* Enlaces internos dentro de las fichas: data-ir abre la sección del aula */
document.addEventListener("click", e=>{ const a = e.target.closest && e.target.closest("a[data-ir]"); if(!a) return; e.preventDefault(); cierraFijo(); M.closeTip(); M.openSection(a.dataset.ir); M.scrollSoon("sec-" + a.dataset.ir); });
function bindTip(nodo, htmlFn){
  M.bindTip(nodo, ()=>{ const h = htmlFn(); return /<a\s/.test(h) && !toque && !MOB() ? h + PISTA : h; });
  const fija = ()=>{ if(toque || MOB()) return; setTimeout(()=> abreFijo(nodo, htmlFn()), 20); };
  nodo.addEventListener("click", fija);
  nodo.addEventListener("keydown", e=>{ if(e.key === "Enter" || e.key === " ") fija(); });
}
const enlace = (url, t)=> "<a href='" + esc(url) + "' target='_blank' rel='noopener'>" + esc(t) + " ↗</a>";
const enlacesDiseno = d=> "<p class='tip-links'>" + enlace(d.guiaUrl, "Guía " + d.guia.replace(" (series quirúrgicas)","")) + " " + enlace(d.herrUrl, d.herramienta.replace(/^Lista de JBI.*/, "Lista de JBI")) + "</p>";

/* ------------------------------------------------------------ utilidades SVG */
function sv(tag, attrs, parent){ const n = document.createElementNS(NS, tag); Object.keys(attrs||{}).forEach(k=> n.setAttribute(k, attrs[k])); if(parent) parent.appendChild(n); return n; }
function tx(parent, x, y, text, cls, anchor){ const t = sv("text", { x:x, y:y, class:cls || "ax-t", "text-anchor":anchor || "start" }, parent); t.textContent = text; return t; }
function txs(parent, x, y, arr, cls, anchor, lh){ arr.forEach((s,i)=> tx(parent, x, y + i*lh, s, cls, anchor)); }
/* Medida real del texto en unidades del SVG. El tamaño de la letra de los gráficos lo fija el CSS (crece con el celular y con el
   tamaño de texto elegido), así que los márgenes, las columnas y los saltos de línea se calculan con lo que mide cada texto. */
const medidor = (()=>{ let t = null; return (texto, cls)=>{
  if(!t){ const s = document.createElementNS(NS, "svg"); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden;pointer-events:none"; t = document.createElementNS(NS, "text"); s.appendChild(t); document.body.appendChild(s); }
  t.setAttribute("class", cls || "ax-t"); t.textContent = texto; return t; }; })();
const anchoTx = (texto, cls)=> medidor(String(texto), cls).getComputedTextLength();
const letra = cls=> parseFloat(getComputedStyle(medidor("M", cls)).fontSize) || 14;
const interl = cls=> Math.ceil(letra(cls)*1.25);
const anchoMax = (arr, cls)=> arr.reduce((a, s)=> Math.max(a, anchoTx(s, cls)), 0);
/* Parte un texto en líneas que caben en «ancho»; una palabra más larga que el ancho queda sola en su línea */
function envuelve(texto, cls, ancho){
  const ls = []; let l = "";
  /* una palabra que no cabe (un DOI, una dirección) se corta después de «/», «-» o «.» */
  const trozos = w=>{ if(anchoTx(w, cls) <= ancho) return [w]; const out = []; let a = ""; w.split(/(?<=[\/\-.])/).forEach(t=>{ if(a && anchoTx(a + t, cls) > ancho){ out.push(a); a = t; } else a += t; }); if(a) out.push(a); return out; };
  String(texto).split(/\s+/).filter(Boolean).flatMap(trozos).forEach(p=>{ const c = l ? l + " " + p : p; if(l && anchoTx(c, cls) > ancho){ ls.push(l); l = p; } else l = c; });
  if(l) ls.push(l); return ls;
}
function activable(node, label, act){
  node.setAttribute("tabindex","0"); node.setAttribute("role","button"); node.setAttribute("aria-label", label);
  if(act){ node.addEventListener("click", act); node.addEventListener("keydown", e=>{ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); act(); } }); }
}
const store = { get(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }, set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} } };
const pct = (x, d)=> fmt(x*100, d === undefined ? 1 : d) + " %";
const sinTildes = s=> String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");

/* Diseños con un código propio para la selección compartida entre el árbol, el selector y el relato */
const DIS = A.disenos.map((d,i)=> Object.assign({ cod:"d"+i }, d));
const disPor = nombre=> DIS.find(d=> d.nombre === nombre);
const disCod = cod=> DIS.find(d=> d.cod === cod);

/* ------------------------------------------------------------ partes y secciones (toda sección analítica es una pregunta) */
const PARTES = [
  { id:"S", k:"Primera sesión", t:"Sesión conjunta (R1 y R2)", d:"Alcance, preguntas y entregas de la primera sesión, para los dos grupos." },
  { id:"A1", k:"Primer año", t:"Ruta R1", d:"Metodología I y Lectura crítica: alcance, preguntas y entregas." },
  { id:"A2", k:"Segundo año", t:"Ruta R2", d:"Proyecto de investigación I y II: alcance, preguntas y entregas." },
  { id:"N", k:"Calificación", t:"Rúbrica y notas", d:"Cómo se evalúa, calendario, calculadora y consolidador del docente." },
  { id:"I", k:"Primera parte", t:"Planear el estudio", d:"Lo que se decide antes de recoger el primer dato." },
  { id:"II", k:"Segunda parte", t:"Leer y evaluar", d:"Cuánto confiar en un resultado antes de aplicarlo a un paciente." },
  { id:"III", k:"Tercera parte", t:"Sintetizar y publicar", d:"De los datos al manuscrito, con la IA como apoyo que se verifica." },
  { id:"IV", k:"Cuarta parte", t:"Recursos", d:"Material de consulta para repasar y verificar." }
];
const SECCIONES = [
  { id:"resumen", part:null, toc:"Resumen", title:"Resumen", sub:"Para qué sirve el aula y cómo recorrerla", open:true, subs:[{id:"resumen-relato",label:"El recorrido, paso a paso"},{id:"resumen-preguntas",label:"Las preguntas del aula"}] },
  { id:"conjunta-alcance", part:"S", toc:"¿Qué cubre la sesión conjunta?", title:"¿Qué cubre la sesión conjunta?", sub:"Objetivos, contenidos y bloques del viernes 27 de noviembre", open:false },
  { id:"conjunta-preguntas", part:"S", toc:"Preguntas de la sesión conjunta", title:"¿Qué aprendiste en la sesión conjunta?", sub:"Preguntas con intentos ilimitados y envío de resultados", open:false },
  { id:"conjunta-entregas", part:"S", toc:"Entregas de la sesión conjunta", title:"¿Qué entregas de la sesión conjunta?", sub:"Diagnóstico, ficha 1, árbol y Mendeley, coevaluación y tarea", open:false },
  { id:"r1-alcance", part:"A1", toc:"¿Qué cubre primer año?", title:"¿Qué cubre la ruta de primer año?", sub:"Sesiones del 4 y el 11 de diciembre y trabajo independiente", open:false },
  { id:"r1-preguntas", part:"A1", toc:"Preguntas de primer año", title:"¿Qué aprendiste en primer año?", sub:"Preguntas de Metodología I y Lectura crítica, con envío de resultados", open:false },
  { id:"r1-entregas", part:"A1", toc:"Entregas de primer año", title:"¿Qué entregas en primer año?", sub:"Ficha 2, pregunta y objetivos, y base de datos con histograma", open:false },
  { id:"r2-alcance", part:"A2", toc:"¿Qué cubre segundo año?", title:"¿Qué cubre la ruta de segundo año?", sub:"Proyecto I y Proyecto II en síntesis", open:false },
  { id:"r2-preguntas", part:"A2", toc:"Preguntas de segundo año", title:"¿Qué aprendiste en segundo año?", sub:"Preguntas de Proyecto de investigación I y II, con envío de resultados", open:false },
  { id:"r2-entregas", part:"A2", toc:"Entregas de segundo año", title:"¿Qué entregas en segundo año?", sub:"Pregunta y objetivos, y entregables del proyecto", open:false },
  { id:"evaluacion", part:"N", toc:"¿Cómo se evalúa?", title:"¿Cómo se evalúa y cuándo?", sub:"Cuatro evidencias, calendario y calculadora de la nota", open:false, subs:[{id:"evaluacion-criterios",label:"Las cuatro evidencias"},{id:"evaluacion-calendario",label:"Calendario"},{id:"evaluacion-calculadora",label:"Calculadora de la nota"}] },
  { id:"docente", part:"N", toc:"Consolidar las notas (docente)", title:"¿Cómo se consolidan las notas? (para el docente)", sub:"Archivos y códigos de entrega de los estudiantes, tabla de notas", open:false },
  { id:"pregunta", part:"I", toc:"¿Cómo se formula la pregunta?", title:"¿Cómo se convierte una duda clínica en pregunta, título y objetivos?", sub:"Constructor de la pregunta PICO, de frecuencia o PCC", open:false },
  { id:"finer", part:"I", toc:"¿Tu pregunta está lista?", title:"Evalúa tu pregunta con FINER", sub:"Factible, interesante, novedosa, ética y relevante: una lista de verificación, sin puntaje", open:false, subs:[{id:"finer-criterios",label:"Los cinco criterios"},{id:"finer-evaluador",label:"Evalúa tu pregunta"}] },
  { id:"diseno", part:"I", toc:"¿Qué diseño tiene el estudio?", title:"¿Qué diseño tiene el estudio que lees?", sub:"Árbol de decisión, guía de reporte, herramienta de evaluación y lectura asistida por IA", open:false, subs:[{id:"diseno-arbol",label:"Árbol de decisión"},{id:"diseno-selector",label:"Guía y herramienta por diseño"},{id:"diseno-ficha",label:"Ficha de lectura crítica"},{id:"diseno-ia",label:"Lectura crítica asistida por IA"}] },
  { id:"muestra", part:"I", toc:"¿Cuántos participantes?", title:"¿Cuántos participantes necesitas?", sub:"Tabla de cálculo del Excel, tipos de muestreo y casos especiales", open:false, subs:[{id:"muestra-calculadora",label:"Tabla de cálculo"},{id:"muestra-formula",label:"La fórmula, paso a paso"},{id:"muestra-tipos",label:"Según el tipo de muestreo"}] },
  { id:"variables", part:"I", toc:"¿Qué variables mides?", title:"¿Qué variables vas a medir y cómo se describen?", sub:"Tipo de variable, escala y estadística descriptiva en Excel", open:false, subs:[{id:"variables-tipo",label:"Tipo de variable"},{id:"variables-excel",label:"Estadística descriptiva en Excel"}] },
  { id:"protocolo", part:"I", toc:"¿Qué debe tener tu protocolo?", title:"¿Qué debe tener tu protocolo de investigación?", sub:"Lista de Proyecto I y categoría de riesgo ético", open:false, subs:[{id:"protocolo-riesgo",label:"Categoría de riesgo"}] },
  { id:"efecto", part:"II", toc:"¿Qué tan grande es el efecto?", title:"¿Qué tan grande y qué tan preciso es el efecto?", sub:"Riesgos, RR, OR, reducción absoluta y NNT", open:false },
  { id:"pronostico", part:"II", toc:"¿Cómo se lee un pronóstico?", title:"¿Cómo se lee un estudio de pronóstico?", sub:"Cohorte, hazard ratio y curvas de supervivencia", open:false, subs:[{id:"pronostico-lectura",label:"Cinco preguntas de lectura"}] },
  { id:"diagnostica", part:"II", toc:"¿Qué tan buena es la prueba?", title:"¿Qué tan buena es una prueba diagnóstica?", sub:"Sensibilidad, especificidad, razones de verosimilitud y probabilidad postest", open:false },
  { id:"metanalisis", part:"II", toc:"¿Cómo se lee un metanálisis?", title:"¿Cómo se lee un metanálisis?", sub:"Forest plot con llamadas, heterogeneidad y metanálisis en red", open:false, subs:[{id:"metanalisis-forest",label:"El forest plot, paso a paso"},{id:"metanalisis-red",label:"Metanálisis en red"}] },
  { id:"guias", part:"II", toc:"¿Cuánto confiar en una guía?", title:"¿Cuánto confiar en una guía de práctica clínica y en un estudio económico?", sub:"AGREE II y razón de costo-efectividad incremental", open:false, subs:[{id:"guias-agree",label:"AGREE II"},{id:"guias-rcei",label:"Costo-efectividad"}] },
  { id:"articulos", part:"II", toc:"¿Y en un artículo real?", title:"¿Cómo se lee críticamente un artículo real?", sub:"Cinco artículos de PubMed, uno por diseño, con preguntas ajustadas", open:false },
  { id:"practica", part:"II", toc:"¿Reconoces el diseño?", title:"¿Reconoces el diseño, la herramienta y la medida?", sub:"Preguntas de práctica con retroalimentación", open:false },
  { id:"revision", part:"III", toc:"¿Cómo se hace una revisión con IA?", title:"¿Cómo se hace una revisión sistemática con apoyo de IA?", sub:"Diez fases, buenas prácticas y declaración de uso", open:false, subs:[{id:"revision-fases",label:"Las diez fases"},{id:"revision-practicas",label:"Buenas prácticas"},{id:"revision-declaracion",label:"Registro y declaración de uso de IA"},{id:"revision-claude",label:"Qué necesitas en Claude"}] },
  { id:"ia-ajuste", part:"III", toc:"¿Cómo ayuda la IA a ajustar tu estudio?", title:"La IA como revisora, no como autora", sub:"Pregunta, objetivos, título, métodos y estado del arte: qué hace la IA y qué verificas tú", open:false, subs:[{id:"ia-elementos",label:"Elemento por elemento"},{id:"ia-fuentes",label:"Qué dicen las fuentes"},{id:"ia-registro",label:"Registro de uso de IA"}] },
  { id:"avance", part:"III", toc:"¿Cómo presentas el avance?", title:"¿Cómo se recogen los datos y se presenta el avance de resultados?", sub:"Lista de Proyecto II y plantilla del diccionario de variables", open:false, subs:[{id:"avance-diccionario",label:"Diccionario de variables"}] },
  { id:"citas", part:"III", toc:"¿Cómo se citan las referencias?", title:"¿Cómo se citan las referencias?", sub:"Mendeley y estilo Vancouver", open:false },
  { id:"orden-articulo", part:"III", toc:"¿En qué orden se escribe?", title:"Se escribe en un orden y se lee en otro", sub:"Orden de construcción frente a orden de presentación del artículo", open:false, subs:[{id:"orden-diagrama",label:"Diagrama"},{id:"orden-tabla",label:"Tabla"},{id:"orden-practica",label:"Para practicar"}] },
  { id:"formato", part:"III", toc:"¿Cómo se presenta el manuscrito?", title:"¿Cómo se presenta el manuscrito?", sub:"Listas de verificación para Word, Excel y PowerPoint", open:false },
  { id:"publicacion", part:"III", toc:"¿Dónde y cómo se publica?", title:"¿Dónde y cómo se publica tu artículo?", sub:"Elegir la revista, índices de calidad, revistas depredadoras, acceso abierto y cobros, carta de presentación y respuesta a los revisores", open:false, subs:[{id:"publicacion-ruta",label:"El recorrido del manuscrito"},{id:"publicacion-revista",label:"Elegir la revista"},{id:"publicacion-depredadoras",label:"Revistas depredadoras"},{id:"publicacion-acceso",label:"Acceso abierto y cobros"},{id:"publicacion-carta",label:"Carta de presentación"},{id:"publicacion-respuesta",label:"Respuesta a los revisores"},{id:"publicacion-rechazo",label:"Si te rechazan"}] },
  { id:"temas", part:"IV", toc:"¿Qué temas cubre el aula?", title:"¿Qué temas cubre el aula?", sub:"Temas, competencias y fuentes", open:false },
  { id:"recursos", part:"IV", toc:"¿Dónde profundizar?", title:"¿Dónde profundizar?", sub:"Mapas mentales y herramientas", open:false },
  { id:"glosario", part:"IV", toc:"Glosario", title:"Glosario", sub:"Términos del aula, con su fuente", open:false },
  { id:"fuentes-metodo", part:"IV", toc:"Fuentes de este módulo", title:"Fuentes de este módulo", sub:"FINER, orden del artículo, la IA como revisora y tamaño de muestra", open:false },
  { id:"referencias", part:"IV", toc:"Referencias", title:"Referencias", sub:"Con enlace verificable", open:false }
];
const IDEAS = {
  "conjunta-alcance":"La primera sesión es común a los dos grupos: pregunta, diseño, guía y herramienta, números, sesgos, ficha de lectura crítica y Mendeley.",
  "conjunta-preguntas":"Equivocarse aquí es parte del aprendizaje: cada intento sortea preguntas nuevas de la sesión conjunta y te dice qué repasar.",
  "conjunta-entregas":"Cada entrega se descarga como archivo y se envía al docente por correo; ese correo es el soporte de entrega y de calificación.",
  "r1-alcance":"Primer año condensa Metodología I y Lectura crítica en dos sesiones más trabajo independiente hasta el 31 de enero de 2027.",
  "r1-preguntas":"Las preguntas de primer año cubren variables y estadística, pronóstico, pruebas diagnósticas, metanálisis, guías y costo-efectividad.",
  "r1-entregas":"Primer año entrega la ficha 2, su pregunta con título y objetivos, y una base de datos con su histograma.",
  "r2-alcance":"Segundo año sintetiza Proyecto I (de la pregunta a la metodología) y Proyecto II (de la recolección al avance de resultados).",
  "r2-preguntas":"Las preguntas de segundo año siguen los elementos del protocolo y del avance de resultados.",
  "r2-entregas":"Segundo año entrega su pregunta con título y objetivos y los entregables del proyecto.",
  evaluacion:"La nota definitiva suma cuatro evidencias con pesos de 40, 30, 15 y 15 % y se expresa con un entero y un decimal.",
  docente:"La nota definitiva sale de las cuatro evidencias con sus pesos; el docente revisa y ajusta cada valor sugerido.",
  articulos:"La lectura crítica se aprende sobre artículos reales: diseño, guía, herramienta, resultado y aplicabilidad.",
  pregunta:"Una buena pregunta ya contiene el título, el objetivo general y el diseño probable del estudio.",
  variables:"El tipo de variable decide cómo se resume: frecuencias para categorías; media o mediana para números, según la forma de la distribución.",
  protocolo:"Un protocolo coherente encadena la pregunta, los objetivos, el diseño, la muestra, las variables, el análisis y la ética.",
  avance:"Un buen avance muestra cuántos participantes van, qué tan limpios están los datos y una primera tabla con su medida principal.",
  pronostico:"El hazard ratio compara el riesgo instantáneo del evento entre grupos, pero la decisión clínica también necesita el riesgo absoluto en el tiempo.",
  diagnostica:"La sensibilidad y la especificidad describen la prueba; las razones de verosimilitud cambian la probabilidad de enfermedad de tu paciente.",
  metanalisis:"El efecto combinado vale tanto como la comparabilidad de los estudios: antes del rombo, mira la heterogeneidad.",
  guias:"Una guía se evalúa por cómo se hizo, dominio por dominio; un estudio económico, por su razón incremental y su incertidumbre.",
  temas:"El aula recorre el ciclo de un estudio, de la pregunta a la publicación, con una competencia concreta por tema.",
  diseno:"El diseño se identifica por lo que hicieron los investigadores, no por cómo lo nombra el título.",
  muestra:"La muestra depende de la confianza, la precisión y la variabilidad esperadas: pedir el doble de precisión casi cuadruplica el número de participantes.",
  practica:"Clasificar bien el diseño es el primer paso para elegir la guía de reporte y la herramienta de evaluación correctas.",
  efecto:"Un resultado se lee con su tamaño, absoluto y relativo, y con su intervalo de confianza.",
  finer:"PICO, PECO o PCC dan forma a la pregunta; FINER ayuda a decidir si ya está lista para convertirse en un estudio.",
  "orden-articulo":"El lector recorre el artículo de título a conclusión, pero quien escribe empieza por la pregunta, los métodos y los resultados.",
  "ia-ajuste":"La IA propone o critica; la persona decide, comprueba en la fuente y responde por el resultado.",
  "fuentes-metodo":"Cada afirmación del módulo remite a una fuente que puedes abrir, con lo que respalda y su límite.",
  revision:"La IA acelera tareas; las decisiones y la responsabilidad son del equipo revisor.",
  citas:"Las citas se insertan con un gestor de referencias y cada una se verifica con su DOI o su URL.",
  formato:"Un manuscrito bien presentado usa estilos, numeración automática y datos ordenados.",
  publicacion:"Publicar bien empieza por elegir bien la revista: alcance adecuado, indexación verificable en la fuente, cobros claros y una respuesta respetuosa a cada revisor.",
  recursos:"Cada mapa mental resume un tema del aula y sirve para repasarlo antes de clase."
};

/* ============================================================ TAMAÑO DE MUESTRA (fórmulas del Excel Muestreo.xlsx) */
/* Inversa de la normal estándar (algoritmo de Acklam, error relativo < 1,2e-9): equivale a NORMINV(p; 0; 1) del Excel. */
function normInv(p){
  const a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00];
  const b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01];
  const c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00];
  const d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];
  const pl = 0.02425; let q, r;
  if(p < pl){ q = Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if(p > 1-pl){ q = Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  q = p - 0.5; r = q*q;
  return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}
const MU = A.muestreo, HOJA = {}; MU.calculadoras.forEach(h=> HOJA[h.hoja] = h);
const f2 = x=> fmt(x, 2), f4 = x=> fmt(x, 4);
const fN = x=> Number(x).toLocaleString("es-CO", { maximumFractionDigits: Math.abs(x) >= 100 ? 0 : Math.abs(x) >= 10 ? 1 : Math.abs(x) >= 1 ? 2 : 3 });
/* Devuelve n (sin redondear), las filas intermedias del Excel y la fórmula general y con números */
function calcular(hoja, v){
  const z = normInv(1 - v.alfa/2), pasos = [ { s:"1 − α/2", l:"Nivel de confianza a dos colas", t:pct(1 - v.alfa/2) }, { s:"Z₁₋α/₂", l:"Valor Z de la confianza: NORMINV(1 − α/2; 0; 1)", t:f4(z) } ];
  const Z2 = "Z₁₋α/₂²";
  let n, gen, sus;
  if(hoja === "CAFI" || hoja === "CAIN"){
    const q = 1 - v.p; pasos.push({ s:"q", l:"Complemento de p: 1 − p", t:f2(q) });
    if(hoja === "CAFI"){
      n = (v.N*z*z*v.p*q)/((v.d*v.d)*(v.N-1) + z*z*v.p*q);
      gen = ["N · " + Z2 + " · p · q", "d² · (N − 1) + " + Z2 + " · p · q"];
      sus = [fmt(v.N) + " · " + f4(z) + "² · " + f2(v.p) + " · " + f2(q), fmt(v.d,3) + "² · " + fmt(v.N - 1) + " + " + f4(z) + "² · " + f2(v.p) + " · " + f2(q)];
    } else {
      n = (z*z*v.p*q)/(v.d*v.d);
      gen = [Z2 + " · p · q", "d²"]; sus = [f4(z) + "² · " + f2(v.p) + " · " + f2(q), fmt(v.d,3) + "²"];
    }
  } else if(hoja === "NUFI" || hoja === "NUIN"){
    const s2 = v.s*v.s; pasos.push({ s:"s²", l:"Varianza: s · s", t:fN(s2) });
    if(hoja === "NUFI"){
      n = (v.N*z*z*s2)/((v.d*v.d)*(v.N-1) + z*z*s2);
      gen = ["N · " + Z2 + " · s²", "d² · (N − 1) + " + Z2 + " · s²"];
      sus = [fmt(v.N) + " · " + f4(z) + "² · " + fN(s2), fN(v.d) + "² · " + fmt(v.N - 1) + " + " + f4(z) + "² · " + fN(s2)];
    } else {
      n = (z*z*s2)/(v.d*v.d);
      gen = [Z2 + " · s²", "d²"]; sus = [f4(z) + "² · " + fN(s2), fN(v.d) + "²"];
    }
  } else {
    const zb = normInv(1 - v.beta);
    pasos.push({ s:"1 − β", l:"Poder estadístico", t:pct(1 - v.beta) }, { s:"Z₁₋β", l:"Valor Z del poder: NORMINV(1 − β; 0; 1)", t:f4(zb) });
    if(hoja === "COCA"){
      const pm = (v.p1 + v.p2)/2; pasos.push({ s:"p̄", l:"Promedio de las prevalencias: (p₁ + p₂) / 2", t:f2(pm) });
      n = Math.pow(z*Math.sqrt(2*pm*(1-pm)) + zb*Math.sqrt(v.p1*(1-v.p1) + v.p2*(1-v.p2)), 2)/Math.pow(v.p1 - v.p2, 2);
      gen = ["[ Z₁₋α/₂ · √(2 · p̄ · (1 − p̄)) + Z₁₋β · √(p₁(1 − p₁) + p₂(1 − p₂)) ]²", "(p₁ − p₂)²"];
      sus = ["[ " + f4(z) + " · √(2 · " + f2(pm) + " · " + f2(1-pm) + ") + " + f4(zb) + " · √(" + f2(v.p1) + " · " + f2(1-v.p1) + " + " + f2(v.p2) + " · " + f2(1-v.p2) + ") ]²", "(" + f2(v.p1) + " − " + f2(v.p2) + ")²"];
    } else {
      n = (z + zb)*(z + zb)*(v.v1 + v.v2)/(v.dif*v.dif);
      gen = ["(Z₁₋α/₂ + Z₁₋β)² · (s₁² + s₂²)", "(x̄₁ − x̄₂)²"];
      sus = ["(" + f4(z) + " + " + f4(zb) + ")² · (" + fN(v.v1) + " + " + fN(v.v2) + ")", fN(v.dif) + "²"];
    }
  }
  return { n:n, pasos:pasos, gen:gen, sus:sus, grupos:/^CO/.test(hoja) };
}
const nEnt = n=> Math.ceil(n - 1e-9);
const nDe = (hoja, v)=> calcular(hoja, v).n;

/* Estado de la tabla de cálculo de cada hoja: se conserva cuando el documento se redibuja al cruzar el ancho del celular */
const MS = { obj:"frecuencia", marco:true, hojas:{} };
const hojaActual = ()=> MU.calculadoras.find(h=> h.objetivo === MS.obj && (h.marco === undefined || h.marco === MS.marco));
const esComparacion = h=> h.objetivo.indexOf("dos") === 0;

/* Parámetro que más pesa en cada objetivo: con él se escribe la lectura */
const pp = x=> fmt(x*100, Math.abs(x*100 - Math.round(x*100)) > 1e-6 ? 1 : 0);
function ejeMuestra(h){
  if(h.objetivo === "frecuencia") return { k:"d", largo:x=> "una precisión de ±" + pp(x) + " puntos porcentuales" };
  if(h.objetivo === "promedio") return { k:"d", largo:x=> "una precisión de ±" + fN(x) + " unidades" };
  if(h.objetivo === "dosFrecuencias") return { k:"dp", largo:x=> "una diferencia de " + pp(x) + " puntos porcentuales" };
  return { k:"dif", largo:x=> "una diferencia de " + fN(x) + " unidades" };
}
/* n en función de x, conservando el resto de los valores */
function nEnX(h, v, x){
  const w = Object.assign({}, v);
  if(h.objetivo === "dosFrecuencias"){ const sg = v.p1 >= v.p2 ? -1 : 1; w.p2 = v.p1 + sg*x; } else w[ejeMuestra(h).k] = x;
  return nDe(h.hoja, w);
}
function xActual(h, v){ return h.objetivo === "dosFrecuencias" ? Math.abs(v.p1 - v.p2) : v[ejeMuestra(h).k]; }
function lecturaMuestra(h, v){
  const E = ejeMuestra(h), x = xActual(h, v), n = nEnt(nDe(h.hoja, v));
  if(!esComparacion(h)){
    const nMas = nEnt(nEnX(h, v, x*1.5)), nMenos = nEnt(nEnX(h, v, x*0.5)), r = nMenos/n;
    let t = "Con " + E.largo(x) + " necesitas <strong>" + fmt(n) + "</strong> participantes. Si aceptas " + E.largo(x*1.5) + ", bastan " + fmt(nMas) + "; si exiges " + E.largo(x*0.5) + ", necesitas " + fmt(nMenos) + ": " + fmt(r, 1) + " veces más.";
    if(h.marco === true){ const ninf = nEnt(nDe(h.hoja === "CAFI" ? "CAIN" : "NUIN", v)), ah = 1 - n/ninf; t += " Como conoces el tamaño de la población (N = " + fmt(v.N) + "), la muestra es " + (ah >= 0.005 ? fmt(ah*100, 1) + " % menor que" : "prácticamente igual a") + " la que pedirías si no lo conocieras (" + fmt(ninf) + ")."; }
    return t + " La precisión es lo que más encarece un estudio.";
  }
  const nMitad = nEnt(nEnX(h, v, x*0.5));
  return "Para detectar " + E.largo(x) + " con un poder de " + pct(1 - v.beta, 0) + " necesitas <strong>" + fmt(n) + " por grupo</strong> (" + fmt(2*n) + " en total). Si la diferencia real fuera la mitad, necesitarías " + fmt(nMitad) + " por grupo, unas " + fmt(nMitad/n, 1) + " veces más. Las diferencias pequeñas exigen muestras grandes.";
}

/* Notación con subíndices y superíndices reales (el texto viene de calcular(), no del usuario, y se escapa igual) */
function mathHTML(s){
  return esc(s).replace(/Z₁₋α\/₂/g, "<i>Z</i><sub>1−α/2</sub>").replace(/Z₁₋β/g, "<i>Z</i><sub>1−β</sub>")
    .replace(/x̄₁/g, "<i>x̄</i><sub>1</sub>").replace(/x̄₂/g, "<i>x̄</i><sub>2</sub>")
    .replace(/([spd])₁/g, "<i>$1</i><sub>1</sub>").replace(/([spd])₂/g, "<i>$1</i><sub>2</sub>")
    .replace(/²/g, "<sup>2</sup>").replace(/(^|[^\w>])([Npqds])(?![\w̄])(?![^<]*>)/g, "$1<i>$2</i>");
}
function fraccion(num, den){ return el("div",{class:"fx", role:"math", "aria-label":"n igual a " + num + " dividido por " + den},[ el("span",{class:"fx-lhs"},["n ="]), el("span",{class:"frac"},[ el("span",{class:"fx-num", html:mathHTML(num)}), el("span",{class:"fx-den", html:mathHTML(den)}) ]) ]); }

/* Qué va en la tabla de cada hoja: parámetros fijos, filas y columnas (con sus valores de partida) y la celda elegida al abrir.
   La celda elegida al abrir reproduce el ejemplo del Excel. */
const TAB_HOJA = {
  CAFI:{ par:["alfa","N"], fila:["p", [0.10, 0.20, 0.30, 0.50]], col:["d", [0.02, 0.03, 0.05, 0.10]], sel:[3, 2] },
  CAIN:{ par:["alfa"], fila:["p", [0.10, 0.20, 0.30, 0.50]], col:["d", [0.02, 0.03, 0.05, 0.10]], sel:[3, 2] },
  NUFI:{ par:["alfa","N"], fila:["s", [0.5, 1.1, 2, 3]], col:["dn", [0.05, 0.11, 0.2, 0.5]], sel:[1, 1] },
  NUIN:{ par:["alfa"], fila:["s", [1, 2.6, 5, 10]], col:["dn", [0.1, 0.26, 0.5, 1]], sel:[1, 1] },
  COCA:{ par:["alfa","p1"], fila:["p2", [0.10, 0.20, 0.30, 0.40]], col:["poder", [0.80, 0.85, 0.90, 0.95]], sel:[0, 0] },
  CONU:{ par:["alfa","v1","v2"], fila:["dif", [1, 2.5, 4, 5]], col:["poder", [0.80, 0.85, 0.90, 0.95]], sel:[1, 0] }
};
function estadoHoja(h){
  if(!MS.hojas[h.hoja]){
    const T = TAB_HOJA[h.hoja], v = {}; h.p.forEach(p=> v[p.k] = p.v);
    MS.hojas[h.hoja] = { v:v, filas:T.fila[1].slice(), cols:T.col[1].slice(), sel:T.sel.slice() };
  }
  return MS.hojas[h.hoja];
}
/* Valores completos de una celda: los parámetros fijos más el valor de su fila y el de su columna */
function valoresCelda(h, E, fv, cv){
  const T = TAB_HOJA[h.hoja], w = Object.assign({}, E.v), fa = AXM[T.fila[0]], ca = AXM[T.col[0]];
  w[fa.k] = fa.tr ? fa.tr(fv) : fv; w[ca.k] = ca.tr ? ca.tr(cv) : cv;
  return w;
}

function muestra(){
  const b = $("muestra");
  b.appendChild(el("p",null,["Esta tabla de cálculo reproduce las seis hojas del libro de Excel de muestreo, con las mismas fórmulas y los mismos valores de ejemplo, para que no tengas que abrir el archivo. Cada hoja tiene una sigla de cuatro letras para recordarla: las dos primeras dicen qué variable mides o si comparas dos grupos, y las dos últimas, si conoces el tamaño de la población."]));
  b.appendChild(M.tabla(["Hoja","Se lee","Úsala para"], MU.calculadoras.map(h=> [ el("strong",null,[h.hoja]), h.nombre, MU.objetivos.find(o=> o.id === h.objetivo).t + (h.marco === true ? ", si conoces N" : h.marco === false ? ", si no conoces N" : "") ]), "m-siglas"));
  b.appendChild(el("p",{class:"muted small"},["CA: variable categórica. NU: variable numérica. FI: población finita o conocida. IN: población infinita o desconocida. CO: comparación de dos grupos (COCA, de una variable categórica; CONU, de una numérica)."]));
  b.appendChild(el("p",{class:"link-row"},[
    el("a",{href:MU.excel, target:"_blank", rel:"noopener", class:"btn"},["Abrir el Excel original"]), " ",
    el("a",{href:MU.video, target:"_blank", rel:"noopener", class:"btn"},["Video: " + MU.videoTitulo]), " ",
    el("a",{href:MU.mapa, target:"_blank", rel:"noopener", class:"btn"},["Mapa mental de muestreo"])
  ]));
  M.sub(b, "muestra-calculadora", "Tabla de cálculo", "Elige qué quieres hacer y si conoces la población; luego cambia los valores y toca una celda para ver su resultado.");
  const objRow = el("div",{class:"m-step"},[ el("p",{class:"m-step-k"},["1. ¿Qué quieres hacer?"]), M.chips(MU.objetivos.map(o=> ({ id:o.id, label:o.t })), MS.obj, id=>{ MS.obj = id; arma(); }, "Objetivo del cálculo") ]);
  const objDesc = el("p",{class:"muted m-desc"}), marcoBox = el("div",{class:"m-step"}), paso3 = el("div",{class:"m-step"});
  const grid = el("div",{class:"m-grid tc-grid"}), zona = el("div",{class:"m-inputs"}), out = el("div",{class:"m-out", "aria-live":"polite"}), lec = M.reading();
  grid.appendChild(zona); grid.appendChild(out);
  [objRow, objDesc, marcoBox, paso3, grid, lec].forEach(n=> b.appendChild(n));
  M.sub(b, "muestra-formula", "La fórmula, paso a paso", "Las mismas filas que el Excel, con los valores de la celda que elegiste.");
  const fx = el("div",{class:"m-formula"}); b.appendChild(fx);
  b.appendChild(M.sourceLine("Fuente: libro Muestreo.xlsx del autor (hojas CAFI, CAIN, NUFI, NUIN, COCA y CONU). El resultado se redondea al entero superior, como es convención al calcular tamaños de muestra."));

  function muestraCelda(h, E, fv, cv){
    out.innerHTML = ""; fx.innerHTML = "";
    const w = isFinite(fv) && isFinite(cv) ? valoresCelda(h, E, fv, cv) : null, r = w ? calcular(h.hoja, w) : null;
    if(!r || !isFinite(r.n) || r.n <= 0){
      out.appendChild(el("p",{class:"m-err"},[ h.objetivo === "dosFrecuencias" ? "Con estos valores no se puede calcular: las dos prevalencias deben ser distintas." : "Con estos valores no se puede calcular: revisa los encabezados de la fila y la columna elegidas." ]));
      leeR(lec, "Elige una celda con un número para ver qué significa."); return;
    }
    const n = nEnt(r.n), sig = h.hoja + " (" + h.nombre.toLowerCase() + ")";
    out.appendChild(el("div",{class:"m-res"},[
      el("span",{class:"m-res-k"},[r.grupos ? "Tamaño de cada grupo" : "Tamaño de la muestra"]),
      el("strong",{class:"m-res-n"},["n = " + fmt(n)]),
      el("span",{class:"m-res-d"},[ r.grupos ? "participantes por grupo; " + fmt(2*n) + " en total." : "participantes." ]),
      el("span",{class:"m-res-d muted"},["Valor exacto: " + fmt(r.n, 2) + ", redondeado hacia arriba. Hoja " + sig + " del Excel."])
    ]));
    fx.appendChild(el("p",{class:"m-formula-k"},["Hoja " + sig + ": " + h.t.charAt(0).toLowerCase() + h.t.slice(1) + "."]));
    fx.appendChild(fraccion(r.gen[0], r.gen[1]));
    const fila = p=> [p.s, p.l, p.tipo === "pct" ? pct(w[p.k], 0) : p.tipo === "prop" ? pct(w[p.k], 1) + " (" + fmt(w[p.k], 3) + ")" : p.tipo === "entero" ? fmt(w[p.k]) : fN(w[p.k])];
    fx.appendChild(M.tabla(["Símbolo","Qué es","Valor"], h.p.map(fila).concat(r.pasos.map(p=> [p.s, p.l, p.t])), "m-tab"));
    fx.appendChild(el("p",{class:"m-formula-k"},["Con los números de la celda:"]));
    fx.appendChild(fraccion(r.sus[0], r.sus[1]));
    fx.appendChild(el("p",{class:"m-formula-res"},["n = " + fmt(r.n, 2) + " → " + fmt(n) + (r.grupos ? " por grupo" : "")]));
    leeR(lec, lecturaMuestra(h, w));
  }
  function arma(){
    const O = MU.objetivos.find(o=> o.id === MS.obj); objDesc.textContent = O.d;
    marcoBox.innerHTML = "";
    if(!esComparacion({ objetivo:MS.obj })){
      marcoBox.appendChild(el("p",{class:"m-step-k"},["2. ¿Conoces el tamaño de la población (marco muestral)?"]));
      marcoBox.appendChild(M.chips([{id:"si", label:"Sí, lo conozco"},{id:"no", label:"No, o es muy grande"}], MS.marco ? "si" : "no", id=>{ MS.marco = id === "si"; arma(); }, "Marco muestral"));
    } else marcoBox.appendChild(el("p",{class:"m-step-k"},["2. Son dos grupos: la fórmula incluye el poder estadístico (1 − β)."]));
    const h = hojaActual(), E = estadoHoja(h), T = TAB_HOJA[h.hoja];
    paso3.innerHTML = ""; paso3.appendChild(el("p",{class:"m-step-k"},["3. Hoja " + h.hoja + ": " + h.nombre.toLowerCase() + ". Cambia los valores y toca una celda."]));
    zona.innerHTML = "";
    const tc = tablaCalc({
      id:"m-" + h.hoja,
      pars: T.par.map(k=> ({ ax:AXM[k], get:()=> E.v[k], set:x=>{ E.v[k] = x; } })),
      fila:{ ax:AXM[T.fila[0]], vals:E.filas }, col:{ ax:AXM[T.col[0]], vals:E.cols }, sel:E.sel,
      valor:(fv, cv)=>{ const n = nDe(h.hoja, valoresCelda(h, E, fv, cv)); return isFinite(n) && n > 0 ? nEnt(n) : NaN; },
      texto:x=> fmt(x),
      aria:(fv, cv, x)=> AXM[T.fila[0]].t + " " + AXM[T.fila[0]].ver(fv) + ", " + AXM[T.col[0]].t.toLowerCase() + " " + AXM[T.col[0]].ver(cv) + ": n = " + fmt(x) + (esComparacion(h) ? " por grupo" : ""),
      caption:(esComparacion(h) ? "Participantes por grupo" : "Participantes necesarios") + " según " + AXM[T.fila[0]].t.toLowerCase() + " (filas) y " + AXM[T.col[0]].t.toLowerCase() + " (columnas). Más oscuro: más participantes. Escribe otros valores en los encabezados; el botón i de cada uno explica qué es y da un ejemplo.",
      elige:(fv, cv)=> muestraCelda(h, E, fv, cv)
    });
    zona.appendChild(tc.nodo);
    const reset = el("button",{type:"button", class:"btn btn-sm tc-reset"},["Volver a los valores del Excel"]);
    reset.addEventListener("click", ()=>{ delete MS.hojas[h.hoja]; arma(); });
    zona.appendChild(reset);
  }
  arma();
  muestraTipos(b);
}

/* ============================================================ TIPOS DE MUESTREO */
const CONF = [0.80, 0.85, 0.90, 0.95, 0.98, 0.99, 0.999];
const zDe = c=> normInv(1 - (1 - c)/2);
const confTxt = c=> fmt(c*100, c > 0.99 ? 1 : 0) + " %";
const r1 = x=> String(Math.round(x*10)/10);
const numIn = s=> parseFloat(String(s).replace(/\s/g, "").replace(",", "."));
const citarM = t=> window.AULA_METODO ? window.AULA_METODO.citar(t) : [t];
/* n para estimar una proporción: la misma fórmula de las hojas CAIN (sin N) y CAFI (con N) */
function nProp(z, p, d, N){ const a = z*z*p*(1 - p); return N ? N*a/(d*d*(N - 1) + a) : a/(d*d); }
/* Margen de error con un n dado: la fórmula anterior despejada para d */
function eProp(z, p, n, N){ let v = p*(1 - p)/n; if(N) v *= Math.max(N - n, 0)/(N - 1); return z*Math.sqrt(v); }
const conPerd = (n, L)=> nEnt(n/(1 - L));
/* Lectura del resultado (el motor rotula «Lectura del gráfico»; aquí no hay gráfico) */
function leeR(node, html){ M.setReading(node, html); const k = node.querySelector(".reading-k"); if(k) k.textContent = "Qué significa"; }

/* Campos de formulario que no dependen del estado de las hojas del Excel */
function campoN(o){
  const inp = el("input",{ type:"number", id:o.id, inputmode:"decimal", min:String(o.min), max:String(o.max), step:String(o.step || "any"), value: o.v === null || o.v === undefined ? "" : String(o.v) });
  if(o.ph) inp.setAttribute("placeholder", o.ph);
  const err = el("span",{class:"m-err", role:"status"});
  inp.addEventListener("input", ()=>{
    const raw = inp.value.trim();
    if(raw === "" && o.vacio){ err.textContent = ""; inp.removeAttribute("aria-invalid"); o.cambia(null); return; }
    const x = numIn(raw);
    if(!isFinite(x) || x < o.min || x > o.max){ err.textContent = "Escribe un valor entre " + fN(o.min) + " y " + fN(o.max) + (o.u ? " " + o.u : "") + "."; inp.setAttribute("aria-invalid","true"); return; }
    err.textContent = ""; inp.removeAttribute("aria-invalid"); o.cambia(x);
  });
  return el("div",{class:"m-field"},[ el("label",{for:o.id},[o.l]), el("div",{class:"m-ctrl"},[ el("span",{class:"m-num"},[ inp, o.u ? el("span",{class:"m-unit"},[o.u]) : null ]) ]), o.ayuda ? el("span",{class:"m-ayuda"}, citarM(o.ayuda)) : null, err ]);
}
function campoS(o){
  const s = el("select",{id:o.id}, o.ops.map(x=> el("option",{value:String(x[0])},[x[1]])));
  s.value = String(o.v); s.addEventListener("change", ()=> o.cambia(s.value));
  return el("div",{class:"m-field"},[ el("label",{for:o.id},[o.l]), s, o.ayuda ? el("span",{class:"m-ayuda"},[o.ayuda]) : null ]);
}
const resBox = (k, n, ds)=> el("div",{class:"m-res"},[ el("span",{class:"m-res-k"},[k]), el("strong",{class:"m-res-n"},[n]) ].concat(ds.filter(Boolean).map(d=> el("span",{class:"m-res-d"},[d]))));
const fxLinea = html=> el("p",{class:"mt-fx", html:html});

/* ============================================================ TABLA DE CÁLCULO
   Los parámetros fijos y los encabezados de filas y columnas se editan; cada celda es un resultado. Al tocar una celda se
   muestran su resultado, su fórmula y su lectura. Cada valor editable tiene un botón ⓘ con su explicación y un ejemplo. */
const rd = x=> String(Math.round(x*1e4)/1e4);
const citaTip = t=> String(t).replace(/\[(\d+)\]/g, "<a href='#sec-fuentes-metodo' data-ir='fuentes-metodo'>[$1]</a>");
function fichaI(ax){
  const b = el("button",{type:"button", class:"tc-i", "aria-label":"Qué es: " + ax.t.toLowerCase() + ", con un ejemplo"},["i"]);
  bindTip(b, ()=> "<h5>" + (ax.s ? esc(ax.s) + " · " : "") + esc(ax.t) + "</h5><p>" + citaTip(ax.ayuda) + "</p>" + (ax.ej ? "<p><b>Ejemplo:</b> " + ax.ej + "</p>" : ""));
  return b;
}
/* Ejes y parámetros. esc: factor entre lo que se escribe y lo que se guarda (100 para porcentajes). k: clave en los valores de la
   hoja del Excel; tr: transformación (el poder se guarda como β = 1 − poder). ver: cómo se lee el valor en voz alta. */
const vPct = x=> pp(x) + " %", vPp = x=> "±" + pp(x) + " puntos", vNum = x=> fN(x);
const AXM = {
  alfa:{ k:"alfa", t:"Alfa (error tipo I)", s:"α", u:"%", esc:100, min:1, max:10, step:0.5, ver:vPct,
    ayuda:"Probabilidad de equivocarse por puro azar: de que el intervalo no contenga el valor real o de concluir que hay una diferencia que no existe. Con α = 5 % la confianza es 95 % y Z vale 1,96.",
    ej:"5 % es lo usual. Con 1 % (99 % de confianza) la muestra crece cerca de 73 %." },
  N:{ k:"N", t:"Tamaño de la población", s:"N", u:"personas", esc:1, min:50, max:10000000, step:1, entero:true, ver:vNum,
    ayuda:"Número de personas del marco muestral, es decir, de la población de donde sale la muestra. Si N es pequeño, la muestra necesaria baja; si es muy grande, casi no cambia.",
    ej:"Los 10.000 pacientes inscritos en un programa de control de hipertensión." },
  p:{ k:"p", t:"Prevalencia esperada", c:"Prevalencia (%)", s:"p", u:"%", esc:100, min:1, max:99, step:1, ver:vPct,
    ayuda:"Proporción de la población que esperas que tenga la condición. Tómala de estudios previos o de una prueba piloto; si no la conoces, usa 50 %, que da la muestra más grande.",
    ej:"Si estudios previos reportan 30 % de adherencia al tratamiento, escribe 30." },
  d:{ k:"d", t:"Precisión", c:"Precisión (± pp)", s:"d", u:"± pp", esc:100, min:0.5, max:30, step:0.5, ver:vPp,
    ayuda:"Margen de error absoluto que aceptas alrededor de la prevalencia, en puntos porcentuales. Cuanto más pequeño, más participantes.",
    ej:"±5 pp con una prevalencia de 30 % significa que el valor real estaría entre 25 % y 35 %." },
  s:{ k:"s", t:"Desviación estándar esperada", c:"Desv. estándar", s:"s", u:"unidades", esc:1, min:0.01, max:1000, step:"any", ver:vNum,
    ayuda:"Cuánto varía la medida entre las personas, en sus propias unidades. Tómala de estudios previos o de una prueba piloto.",
    ej:"Si estudios previos reportan una desviación estándar de 1,1 puntos en la hemoglobina glicada, escribe 1,1." },
  dn:{ k:"d", t:"Precisión", c:"Precisión (± unid.)", s:"d", u:"± unidades", esc:1, min:0.001, max:1000, step:"any", ver:x=> "±" + fN(x),
    ayuda:"Margen de error que aceptas alrededor del promedio, en las mismas unidades de la medida. Cuanto más pequeño, más participantes.",
    ej:"Si esperas un promedio de 7 % de hemoglobina glicada y aceptas ±0,11, el valor real estaría entre 6,89 % y 7,11 %." },
  p1:{ k:"p1", t:"Prevalencia en el grupo 1", s:"p₁", u:"%", esc:100, min:1, max:99, step:1, ver:vPct,
    ayuda:"Proporción esperada del desenlace en el primer grupo, por lo general el de referencia o control.",
    ej:"Si 50 % de los pacientes con el tratamiento usual presentan el desenlace, escribe 50." },
  p2:{ k:"p2", t:"Prevalencia en el grupo 2", c:"p₂ (%)", s:"p₂", u:"%", esc:100, min:1, max:99, step:1, ver:vPct,
    ayuda:"Proporción esperada en el segundo grupo. La diferencia con p₁ es la que quieres poder detectar: cuanto más pequeña, más participantes.",
    ej:"Si esperas que con la intervención baje a 10 %, escribe 10." },
  poder:{ k:"beta", tr:x=> 1 - x, t:"Poder estadístico", c:"Poder (%)", s:"1 − β", u:"%", esc:100, min:50, max:99, step:1, ver:vPct,
    ayuda:"Probabilidad de detectar la diferencia si de verdad existe. β, el error tipo II, es 1 − poder.",
    ej:"80 % es el mínimo usual. Al comparar dos promedios, pasar de 80 % a 90 % aumenta la muestra cerca de 34 %." },
  v1:{ k:"v1", t:"Varianza del grupo 1", s:"s₁²", u:"unidades²", esc:1, min:0.01, max:100000, step:"any", ver:vNum,
    ayuda:"Variabilidad esperada de la medida en el primer grupo: su desviación estándar elevada al cuadrado. Tómala de estudios previos.",
    ej:"Con una desviación estándar de 4,8 mmHg, la varianza es 4,8² ≈ 23 (el Excel usa 23,2)." },
  v2:{ k:"v2", t:"Varianza del grupo 2", s:"s₂²", u:"unidades²", esc:1, min:0.01, max:100000, step:"any", ver:vNum,
    ayuda:"Variabilidad esperada de la medida en el segundo grupo: su desviación estándar elevada al cuadrado.",
    ej:"Si esperas que los dos grupos varíen igual, escribe la misma varianza que en el grupo 1." },
  dif:{ k:"dif", t:"Diferencia entre los promedios", c:"Diferencia (unid.)", s:"x̄₁ − x̄₂", u:"unidades", esc:1, min:0.001, max:100000, step:"any", ver:vNum,
    ayuda:"Diferencia mínima entre los dos promedios que tiene importancia clínica y que quieres poder detectar. Cuanto más pequeña, más participantes.",
    ej:"Una reducción de 2,5 mmHg en la presión arterial sistólica." }
};
const AXT = {
  conf:{ t:"Nivel de confianza", s:"1 − α", ops:CONF.map(c=> [c, confTxt(c)]),
    ayuda:"Probabilidad de que el intervalo calculado contenga el valor real. A más confianza, más participantes.",
    ej:"95 % es lo usual (Z = 1,96); con 99 % la muestra crece cerca de 73 %." },
  Nopt:{ t:"Tamaño de la población", s:"N", u:"personas", esc:1, min:10, max:100000000, step:1, entero:true, vacio:true,
    ayuda:"Número de personas del listado o de la población de donde sale la muestra. Es opcional: déjalo vacío si no lo conoces o si es muy grande, porque entonces casi no cambia la muestra.",
    ej:"Los 5.000 pacientes registrados en un programa de control de hipertensión." },
  Nsis:{ t:"Tamaño de la población", s:"N", u:"personas", esc:1, min:10, max:100000000, step:1, entero:true,
    ayuda:"Número de personas del listado ordenado. El muestreo sistemático lo necesita para calcular cada cuántas personas se elige una.",
    ej:"Un listado de 5.000 historias clínicas con una muestra de 357: se toma una de cada 14 (5.000 / 357 ≈ 14)." },
  perd:{ t:"Pérdidas esperadas", u:"%", esc:100, min:0, max:60, step:1,
    ayuda:"Porcentaje de personas que esperas que no respondan o abandonen. La muestra se divide entre (1 − pérdidas) para compensarlas.",
    ej:"Con 10 % de pérdidas, 385 participantes se vuelven 428." },
  m:{ t:"Personas por conglomerado", s:"m", u:"personas", esc:1, min:2, max:5000, step:1, entero:true,
    ayuda:"Número de personas que se incluyen de cada conglomerado (centro de salud, servicio, barrio o colegio).",
    ej:"20 pacientes de cada centro de salud seleccionado." },
  icc:{ t:"Correlación intraclase", s:"CCI", esc:1, min:0, max:0.5, step:0.001,
    ayuda:"Cuánto se parecen entre sí las personas de un mismo conglomerado: 0 es nada y los valores mayores, más parecido. Tómala de estudios previos con conglomerados parecidos [10].",
    ej:"Con CCI = 0,05 y 20 personas por conglomerado, el efecto de diseño es 1 + 19 · 0,05 = 1,95: la muestra casi se duplica." },
  ritmo:{ t:"Elegibles que llegan por mes", u:"personas", esc:1, min:1, max:1000000, step:1,
    ayuda:"Personas que cumplen los criterios de selección y llegan cada mes al sitio de reclutamiento.",
    ej:"30 pacientes nuevos con diabetes al mes en la consulta externa." },
  acepta:{ t:"Aceptación", u:"%", esc:100, min:1, max:100, step:1,
    ayuda:"Porcentaje de las personas elegibles que acepta participar.",
    ej:"Si 8 de cada 10 aceptan, escribe 80." },
  n:{ t:"Tamaño de la muestra", c:"Muestra (n)", s:"n", u:"personas", esc:1, min:2, max:10000000, step:1, entero:true, ver:vNum,
    ayuda:"Número de participantes que ya tienes o que puedes reclutar.",
    ej:"200 historias clínicas disponibles para revisar." }
};
/* Campo de un parámetro fijo, con su ⓘ */
function campoTC(id, P, alCambiar){
  const ax = P.ax, k = ax.esc || 1, err = el("span",{class:"m-err", role:"status"});
  let ctrl;
  const marca = ok=>{ err.textContent = ok ? "" : "Escribe un valor entre " + fN(ax.min) + " y " + fN(ax.max) + (ax.u ? " " + ax.u : "") + "."; if(ok) ctrl.removeAttribute("aria-invalid"); else ctrl.setAttribute("aria-invalid","true"); };
  if(ax.ops){
    ctrl = el("select",{id:id}, ax.ops.map(o=> el("option",{value:String(o[0])},[o[1]])));
    ctrl.value = String(P.get()); ctrl.addEventListener("change", ()=>{ P.set(+ctrl.value); alCambiar(); });
  } else {
    const v = P.get();
    ctrl = el("input",{ type:"number", id:id, inputmode:"decimal", min:String(ax.min), max:String(ax.max), step:String(ax.step || "any"), value: v === null || v === undefined ? "" : rd(v*k) });
    if(ax.vacio) ctrl.setAttribute("placeholder", "Opcional");
    ctrl.addEventListener("input", ()=>{
      const raw = ctrl.value.trim();
      if(raw === "" && ax.vacio){ marca(true); P.set(null); alCambiar(); return; }
      const x = numIn(raw);
      if(!isFinite(x) || x < ax.min || x > ax.max){ marca(false); return; }
      marca(true); P.set(ax.entero ? Math.round(x) : x/k); alCambiar();
    });
  }
  return el("div",{class:"tc-par"},[
    el("div",{class:"tc-lab"},[ el("label",{for:id},[ ax.s ? el("span",{class:"m-sym"},[ax.s]) : null, ax.t ]), fichaI(ax) ]),
    el("span",{class:"m-num"},[ ctrl, ax.u && !ax.ops ? el("span",{class:"m-unit"},[ax.u]) : null ]), err ]);
}
/* cfg = { id, pars:[{ ax, get, set }], antes (nodo opcional), fila:{ ax, vals }, col:{ ax, vals }, sel:[i, j],
   valor(fv, cv) → número o NaN, texto(x), aria(fv, cv, x), caption, elige(fv, cv, x) }. vals y sel se modifican en su lugar. */
function tablaCalc(cfg){
  const F = cfg.fila, C = cfg.col, wrap = el("div",{class:"tc"});
  if(cfg.pars && cfg.pars.length) wrap.appendChild(el("div",{class:"tc-pars"}, cfg.pars.map((P,i)=> campoTC(cfg.id + "-par-" + i, P, ()=> pinta()))));
  if(cfg.antes) wrap.appendChild(cfg.antes);
  const entrada = (arr, k, ax, label)=>{
    const e = ax.esc || 1, inp = el("input",{ type:"number", inputmode:"decimal", min:String(ax.min), max:String(ax.max), step:String(ax.step || "any"), value:rd(arr[k]*e), "aria-label":label });
    inp.addEventListener("input", ()=>{ const x = numIn(inp.value), ok = isFinite(x) && x >= ax.min && x <= ax.max; arr[k] = ok ? (ax.entero ? Math.round(x) : x/e) : NaN; if(ok) inp.removeAttribute("aria-invalid"); else inp.setAttribute("aria-invalid","true"); pinta(); });
    return inp;
  };
  const eje = (ax, flecha)=> el("span",{class:"tc-eje"},[ el("span",null,[(ax.c || ax.t) + " " + flecha]), fichaI(ax) ]);
  const hr = el("tr",null,[ el("th",{scope:"col", class:"tc-esq"},[ eje(F.ax, "↓"), eje(C.ax, "→") ]) ]), tbody = el("tbody"), celdas = [];
  C.vals.forEach((v,j)=> hr.appendChild(el("th",{scope:"col"},[ entrada(C.vals, j, C.ax, C.ax.t + " de la columna " + (j + 1) + (C.ax.u ? ", en " + C.ax.u : "")) ])));
  F.vals.forEach((v,i)=>{
    const tr = el("tr",null,[ el("th",{scope:"row"},[ entrada(F.vals, i, F.ax, F.ax.t + " de la fila " + (i + 1) + (F.ax.u ? ", en " + F.ax.u : "")) ]) ]);
    celdas[i] = C.vals.map((w,j)=>{
      const bt = el("button",{type:"button", class:"tc-c"});
      bt.addEventListener("click", ()=>{ cfg.sel[0] = i; cfg.sel[1] = j; pinta(); });
      tr.appendChild(el("td",null,[bt])); return bt;
    });
    tbody.appendChild(tr);
  });
  wrap.appendChild(el("div",{class:"tc-scroll"},[ el("table",{class:"tc-tab"},[ el("caption",null,[cfg.caption]), el("thead",null,[hr]), tbody ]) ]));
  function pinta(){
    let max = null, min = null;
    F.vals.forEach((fv,i)=> C.vals.forEach((cv,j)=>{
      const bt = celdas[i][j], x = isFinite(fv) && isFinite(cv) ? cfg.valor(fv, cv) : NaN; bt._x = x;
      if(!isFinite(x)){ bt.textContent = "—"; bt.setAttribute("aria-label", "Sin resultado: revisa los encabezados de esta fila y esta columna"); return; }
      bt.textContent = cfg.texto(x); bt.setAttribute("aria-label", cfg.aria(fv, cv, x));
      if(min === null || x < min) min = x; if(max === null || x > max) max = x;
    }));
    /* más = celda más oscura y cálida (escala logarítmica entre el menor y el mayor valor de la tabla) */
    celdas.forEach((f,i)=> f.forEach((bt,j)=>{
      const x = bt._x, on = i === cfg.sel[0] && j === cfg.sel[1];
      bt.classList.toggle("on", on); bt.setAttribute("aria-pressed", on ? "true" : "false");
      if(!isFinite(x) || !(min > 0)){ bt.style.background = ""; return; }
      const t = max === min ? 0.5 : Math.log(x/min)/Math.log(max/min);
      bt.style.background = "color-mix(in srgb, var(--carga) " + Math.round(6 + t*30) + "%, var(--surface))";
    }));
    cfg.elige(F.vals[cfg.sel[0]], C.vals[cfg.sel[1]], celdas[cfg.sel[0]][cfg.sel[1]]._x);
  }
  pinta();
  return { nodo:wrap, pinta };
}
/* Tabla del resumen: estimar una prevalencia (hojas CAIN y CAFI) */
const RS = { conf:0.95, N:null, ps:[0.10, 0.20, 0.30, 0.50], ds:[0.02, 0.03, 0.05, 0.10], sel:[3, 2] };
function tablaResumen(){
  const lec = el("p",{class:"tc-lec", "aria-live":"polite"});
  const tc = tablaCalc({ id:"rs",
    pars:[ { ax:AXT.conf, get:()=> RS.conf, set:x=>{ RS.conf = x; } }, { ax:AXT.Nopt, get:()=> RS.N, set:x=>{ RS.N = x; } } ],
    fila:{ ax:AXM.p, vals:RS.ps }, col:{ ax:AXM.d, vals:RS.ds }, sel:RS.sel,
    valor:(p, d)=> nEnt(nProp(zDe(RS.conf), p, d, RS.N)), texto:x=> fmt(x),
    aria:(p, d, x)=> "Prevalencia " + pp(p) + " %, precisión ±" + pp(d) + " puntos: " + fmt(x) + " personas",
    caption:"Personas necesarias según la prevalencia esperada (filas) y la precisión (columnas). Más oscuro: más personas. Toca una celda; el botón i explica cada valor.",
    elige:(p, d, x)=>{ lec.innerHTML = isFinite(x) ? "Con " + confTxt(RS.conf) + " de confianza" + (RS.N ? " y una población de " + fmt(RS.N) + " personas" : "") + ", para estimar una prevalencia de " + pp(p) + " % con ±" + pp(d) + " puntos necesitas <strong>" + fmt(x) + "</strong> personas. Una prevalencia cercana a 50 % es la que más personas pide" + (RS.N ? "." : ", y reducir el error a la mitad multiplica la muestra por cuatro.") : "Escribe valores válidos en los encabezados de la fila y la columna elegidas."; }
  });
  tc.nodo.appendChild(lec);
  return tc.nodo;
}

/* Estado del selector de tipos de muestreo: se conserva cuando el documento se redibuja */
const MT = { tipo:"simple", conf:0.95, p:0.5, d:0.05, N:null, perd:0.10, modo:"n", nDado:200,
  ps:[0.10, 0.20, 0.30, 0.50], ds:[0.02, 0.03, 0.05, 0.10], ns:[100, 200, 400, 800], sel:[3, 2], selE:[3, 1],
  estratos:[ { t:"Urgencias", N:400 }, { t:"Hospitalización", N:1000 }, { t:"Consulta externa", N:2600 } ],
  m:20, icc:0.05, ritmo:30, acepta:0.80,
  q:{ met:"ent", obj:0, esp:0, teo:0, dia:0, ana:0, sub:1, perd:0.10 },
  mx:{ dis:"explicativo", rel:"anidada", nq:null, nc:null },
  rw:{ p0:0.20, p1:0.15, poder:0.80, prev:0.30, c:0.70, peso:"ate", ret:0.80 } };
const nSimple = ()=> conPerd(nEnt(nProp(zDe(MT.conf), MT.p, MT.d, MT.N)), MT.perd);
function planCual(){
  const Q = MT.q, met = MU.cualMetodos.find(m=> m.id === Q.met), k = MU.poderInfo.reduce((a,f)=> a + (+Q[f.k] || 0), 0);
  const plan = Math.round(met.min + (met.max - met.min)*k/MU.poderInfo.length), total = plan*Q.sub;
  return { met, k, plan, total, reclutar: conPerd(total, Q.perd) };
}

function muestraTipos(b){
  const T = MU.tipos, G = ["Probabilístico","No probabilístico","Casos especiales"];
  M.sub(b, "muestra-tipos", "Según el tipo de muestreo", "Elige cómo vas a seleccionar a los participantes: verás qué es, un ejemplo de objetivo, la fórmula y un cálculo con valores que puedes cambiar.");
  const sel = el("select",{id:"mt-tipo"}, G.map(g=> el("optgroup",{label:g}, T.filter(t=> t.grupo === g).map(t=> el("option",{value:t.id},[t.t])))));
  sel.value = MT.tipo;
  b.appendChild(el("div",{class:"m-field mt-sel"},[ el("label",{for:"mt-tipo"},["Tipo de muestreo o de diseño"]), sel ]));
  const ficha = el("div",{class:"grid3 mt-ficha"}), cuerpo = el("div",{class:"mt-cuerpo"});
  b.appendChild(ficha); b.appendChild(cuerpo);
  sel.addEventListener("change", ()=>{ MT.tipo = sel.value; arma(); });
  function arma(){
    const t = T.find(x=> x.id === MT.tipo);
    ficha.innerHTML = "";
    [["Qué es", t.def], ["Ejemplo de objetivo", t.ej], ["Ten en cuenta", t.cuid]].forEach(x=> ficha.appendChild(el("div",{class:"card mt-card"},[ el("h4",null,[x[0]]), el("p",null, citarM(x[1])) ])));
    cuerpo.innerHTML = "";
    ({ simple:mtProb, sistematico:mtProb, estratificado:mtProb, conglomerados:mtProb, consecutivo:mtProb, intencional:mtCual, bola:mtCual, cualitativo:mtCual, mixto:mtMixto, real:mtReal })[t.id](cuerpo, t.id);
  }
  arma();
}

/* Probabilísticos y consecutivo: estimar una prevalencia con precisión d. Todo se calcula en la tabla. */
function mtProb(c, id){
  if(id === "sistematico" && !MT.N) MT.N = 5000; /* el intervalo necesita N: valor de ejemplo que se puede cambiar */
  const conModo = id === "simple" || id === "consecutivo", modoE = conModo && MT.modo === "e";
  if(conModo) c.appendChild(el("div",{class:"m-step"},[ M.chips([{id:"n", label:"Calcular el tamaño de la muestra"},{id:"e", label:"Ya tengo el tamaño: calcular la precisión"}], MT.modo, x=>{ MT.modo = x; c.innerHTML = ""; mtProb(c, id); }, "Qué quieres calcular") ]));
  const zona = el("div",{class:"m-inputs"}), out = el("div",{class:"m-out", "aria-live":"polite"});
  const extra = el("div"), fx = el("div",{class:"m-formula"}), lec = M.reading();
  c.appendChild(el("div",{class:"m-grid tc-grid"},[zona, out])); c.appendChild(extra); c.appendChild(lec);
  c.appendChild(el("h4",{class:"mt-h"},["La fórmula, con los números de la celda"])); c.appendChild(fx);
  const P = (ax, k)=> ({ ax:ax, get:()=> MT[k], set:x=>{ MT[k] = x; } });
  const pars = [ P(AXT.conf, "conf") ];
  if(id !== "estratificado") pars.push(P(id === "sistematico" ? AXT.Nsis : AXT.Nopt, "N"));
  if(id === "conglomerados") pars.push(P(AXT.m, "m"), P(AXT.icc, "icc"));
  if(id === "consecutivo") pars.push(P(AXT.ritmo, "ritmo"), P(AXT.acepta, "acepta"));
  if(!modoE) pars.push(P(AXT.perd, "perd"));
  const Nde = ()=> (id === "estratificado" ? MT.estratos.reduce((a,e)=> a + (e.N || 0), 0) : MT.N) || null;
  const deffDe = ()=> id === "conglomerados" ? 1 + (MT.m - 1)*MT.icc : 1;
  /* n final de una celda: tamaño base (hoja CAFI o CAIN), efecto de diseño y pérdidas */
  const nCelda = (p, d)=>{ const N = Nde(); if(id === "sistematico" && !N) return NaN; const n0 = nProp(zDe(MT.conf), p, d, N); return isFinite(n0) && n0 > 0 ? conPerd(nEnt(n0*deffDe()), MT.perd) : NaN; };
  const eCelda = (p, n)=>{ const N = Nde(); return N && n > N ? NaN : eProp(zDe(MT.conf), p, n, N); };
  let tc = null;
  const recalc = ()=>{ if(tc) tc.pinta(); };
  tc = tablaCalc({ id:"mt", pars:pars, antes: id === "estratificado" ? estratosEditor() : null,
    fila:{ ax:AXM.p, vals:MT.ps }, col: modoE ? { ax:AXT.n, vals:MT.ns } : { ax:AXM.d, vals:MT.ds }, sel: modoE ? MT.selE : MT.sel,
    valor: modoE ? eCelda : nCelda,
    texto: modoE ? x=> "±" + pp(x) : x=> fmt(x),
    aria: modoE ? (p, n, x)=> "Prevalencia " + pp(p) + " %, muestra de " + fmt(n) + ": precisión de ±" + pp(x) + " puntos" : (p, d, x)=> "Prevalencia " + pp(p) + " %, precisión ±" + pp(d) + " puntos: " + fmt(x) + " participantes",
    caption: modoE ? "Precisión (± puntos porcentuales) que logras según la prevalencia esperada (filas) y el tamaño de la muestra (columnas). Más oscuro: mayor margen de error. Toca una celda; el botón i de cada encabezado explica qué es y da un ejemplo."
      : "Participantes necesarios" + (id === "conglomerados" ? ", con el efecto de diseño" : "") + " y las pérdidas, según la prevalencia esperada (filas) y la precisión (columnas). Más oscuro: más participantes. Toca una celda; el botón i de cada encabezado explica qué es y da un ejemplo.",
    elige:(fv, cv)=> calc(fv, cv) });
  zona.appendChild(tc.nodo);
  function estratosEditor(){
    const box = el("div",{class:"mt-estr"}), lista = el("div");
    box.appendChild(el("p",{class:"m-step-k"},["Estratos (nombre y tamaño)"])); box.appendChild(lista);
    const bAdd = el("button",{type:"button", class:"btn btn-sm"},["Agregar estrato"]);
    bAdd.addEventListener("click", ()=>{ if(MT.estratos.length < 6){ MT.estratos.push({ t:"Estrato " + (MT.estratos.length + 1), N:500 }); dibuja(); recalc(); } });
    box.appendChild(bAdd);
    function dibuja(){
      lista.innerHTML = "";
      MT.estratos.forEach((e,i)=>{
        const nom = el("input",{ type:"text", value:e.t, "aria-label":"Nombre del estrato " + (i + 1), maxlength:"40" });
        nom.addEventListener("input", ()=>{ e.t = nom.value.trim() || "Estrato " + (i + 1); recalc(); });
        const tam = el("input",{ type:"number", min:"1", max:"100000000", step:"1", value:String(e.N), "aria-label":"Tamaño del estrato " + (i + 1) });
        tam.addEventListener("input", ()=>{ const x = numIn(tam.value); if(isFinite(x) && x >= 1){ e.N = Math.round(x); tam.removeAttribute("aria-invalid"); } else { e.N = 0; tam.setAttribute("aria-invalid","true"); } recalc(); });
        const q = el("button",{type:"button", class:"btn btn-sm", "aria-label":"Quitar el estrato " + (i + 1)},["Quitar"]);
        q.disabled = MT.estratos.length <= 2;
        q.addEventListener("click", ()=>{ MT.estratos.splice(i, 1); dibuja(); recalc(); });
        lista.appendChild(el("div",{class:"mt-estr-f"},[nom, tam, q]));
      });
      bAdd.disabled = MT.estratos.length >= 6;
    }
    dibuja();
    return box;
  }
  function calc(p, cv){
    out.innerHTML = ""; fx.innerHTML = ""; extra.innerHTML = "";
    const z = zDe(MT.conf), L = MT.perd, alfa = 1 - MT.conf, N = Nde();
    if(id === "sistematico" && !N){ out.appendChild(el("p",{class:"m-err"},["El muestreo sistemático necesita el tamaño de la población (N) para calcular el intervalo."])); leeR(lec, "Escribe N para ver el intervalo de selección."); return; }
    if(!isFinite(p) || !isFinite(cv)){ out.appendChild(el("p",{class:"m-err"},["Revisa los encabezados de la fila y la columna de la celda elegida."])); leeR(lec, "Elige una celda con un número para ver qué significa."); return; }
    MT.p = p;
    if(modoE){
      const n = cv; MT.nDado = n;
      if(N && n > N){ out.appendChild(el("p",{class:"m-err"},["La muestra no puede ser mayor que la población."])); leeR(lec, "Elige una muestra menor que la población."); return; }
      const e = eProp(z, p, n, N);
      out.appendChild(resBox("Precisión con tu muestra", "± " + pp(e) + " pp", [ "Con n = " + fmt(n) + ", p = " + pp(p) + " % y " + confTxt(MT.conf) + " de confianza.", "Intervalo esperado: de " + pp(Math.max(p - e, 0)) + " % a " + pp(Math.min(p + e, 1)) + " %." ]));
      fx.appendChild(fxLinea("<i>d</i> = <i>Z</i><sub>1−α/2</sub> · √( <i>p</i> · (1 − <i>p</i>) / <i>n</i>" + (N ? " · (<i>N</i> − <i>n</i>) / (<i>N</i> − 1)" : "") + " )"));
      fx.appendChild(fxLinea("<i>d</i> = " + f4(z) + " · √( " + f2(p) + " · " + f2(1 - p) + " / " + fmt(n) + (N ? " · " + fmt(N - n) + " / " + fmt(N - 1) : "") + " ) = " + fmt(e, 4) + " → ± " + pp(e) + " puntos porcentuales"));
      leeR(lec, "Con <strong>" + fmt(n) + "</strong> participantes, una prevalencia de " + pp(p) + " % se estimaría con un margen de ±" + pp(e) + " puntos porcentuales. Para reducir ese margen a la mitad necesitarías unas cuatro veces más participantes." + (id === "consecutivo" ? " Recuerda que en un muestreo consecutivo este margen no incluye el posible sesgo de selección." : ""));
      return;
    }
    const d = cv; MT.d = d;
    const hoja = N ? "CAFI" : "CAIN", r = calcular(hoja, { N:N, alfa:alfa, p:p, d:d }), n = nEnt(r.n);
    const deff = deffDe(), nT = nEnt(r.n*deff);
    const nF = conPerd(nT, L), dsc = [];
    if(id === "conglomerados") dsc.push("Efecto de diseño: " + fmt(deff, 2) + ". Equivale a " + fmt(Math.ceil(nF/MT.m)) + " conglomerados de " + fmt(MT.m) + " personas.");
    if(L > 0) dsc.push(fmt(nT) + " participantes más " + pp(L) + " % de pérdidas esperadas.");
    let k = null;
    if(id === "sistematico"){ k = Math.floor(N/nF); dsc.push(k >= 2 ? "Intervalo: una de cada " + fmt(k) + " personas del listado, con un arranque al azar entre 1 y " + fmt(k) + "." : "La muestra es casi toda la población: incluye a todos."); }
    if(id === "consecutivo"){ const meses = nF/(MT.ritmo*MT.acepta); dsc.push("Tiempo de reclutamiento estimado: " + fmt(meses, 1) + " meses."); }
    out.appendChild(resBox("Tamaño de la muestra", "n = " + fmt(nF), dsc));
    /* fórmula de la hoja del Excel y ajustes */
    fx.appendChild(el("p",{class:"m-formula-k"},["Tamaño base (hoja " + hoja + " del Excel, " + HOJA[hoja].nombre.toLowerCase() + (id === "estratificado" ? ", con N = suma de los estratos" : "") + "):"]));
    fx.appendChild(fraccion(r.gen[0], r.gen[1]));
    fx.appendChild(fraccion(r.sus[0], r.sus[1]));
    fx.appendChild(fxLinea("<i>n</i> = " + fmt(r.n, 2) + " → " + fmt(n)));
    if(id === "conglomerados") fx.appendChild(fxLinea("Efecto de diseño = 1 + (<i>m</i> − 1) · CCI = 1 + (" + fmt(MT.m) + " − 1) · " + fmt(MT.icc, 3) + " = " + fmt(deff, 2) + " → <i>n</i> = " + fmt(r.n, 2) + " · " + fmt(deff, 2) + " = " + fmt(nT)));
    if(L > 0) fx.appendChild(fxLinea("Con pérdidas: <i>n</i> / (1 − pérdidas) = " + fmt(nT) + " / " + fmt(1 - L, 2) + " = " + fmt(nF)));
    if(id === "sistematico" && k) fx.appendChild(fxLinea("Intervalo: <i>k</i> = <i>N</i> / <i>n</i> = " + fmt(N) + " / " + fmt(nF) + " = " + fmt(N/nF, 2) + " → " + fmt(k)));
    if(id === "consecutivo") fx.appendChild(fxLinea("Meses = <i>n</i> / (elegibles por mes · aceptación) = " + fmt(nF) + " / (" + fmt(MT.ritmo) + " · " + fmt(MT.acepta, 2) + ") = " + fmt(nF/(MT.ritmo*MT.acepta), 1)));
    if(id === "estratificado"){
      fx.appendChild(fxLinea("Cada estrato: <i>n<sub>h</sub></i> = <i>n</i> · <i>N<sub>h</sub></i> / <i>N</i> (asignación proporcional)"));
      const nh = MT.estratos.map(e=> N ? Math.ceil(nF*(e.N || 0)/N - 1e-9) : 0);
      const filas = MT.estratos.map((e,i)=> [ e.t, fmt(e.N || 0), pct(N ? (e.N || 0)/N : 0, 1), fmt(nh[i]) ]);
      extra.appendChild(el("h4",{class:"mt-h"},["Muestra por estrato"]));
      extra.appendChild(M.tabla(["Estrato","Tamaño","Proporción","Muestra"], filas.concat([[ "Total", fmt(N), "100 %", fmt(nh.reduce((a,x)=> a + x, 0)) ]]), "mt-tab"));
      extra.appendChild(el("p",{class:"muted small"},["Cada estrato se redondea hacia arriba, por eso el total puede superar un poco a n."]));
    }
    const lecs = {
      simple:"Para estimar una prevalencia de " + pp(p) + " % con ±" + pp(d) + " puntos y " + confTxt(MT.conf) + " de confianza necesitas <strong>" + fmt(nF) + "</strong> participantes sorteados del listado completo" + (N ? " de " + fmt(N) + " personas" : "") + ".",
      sistematico:"Necesitas <strong>" + fmt(nF) + "</strong> participantes: ordena el listado de " + fmt(N) + " personas, sortea un número entre 1 y " + fmt(k || 1) + " y desde ahí toma una de cada " + fmt(k || 1) + ".",
      estratificado:"Necesitas <strong>" + fmt(nF) + "</strong> participantes repartidos entre " + MT.estratos.length + " estratos según su tamaño; dentro de cada estrato se sortea como en el aleatorio simple.",
      conglomerados:"Por el parecido entre las personas de un mismo conglomerado, la muestra pasa de " + fmt(n) + " a <strong>" + fmt(nF) + "</strong> participantes (" + fmt(Math.ceil(nF/MT.m)) + " conglomerados de " + fmt(MT.m) + "). Si puedes, usa más conglomerados con menos personas: rinde más.",
      consecutivo:"Necesitas <strong>" + fmt(nF) + "</strong> participantes; con " + fmt(MT.ritmo) + " personas elegibles al mes y " + pct(MT.acepta, 0) + " de aceptación, el reclutamiento tomaría unos " + fmt(nF/(MT.ritmo*MT.acepta), 1) + " meses. La fórmula asegura la precisión, no la representatividad."
    };
    leeR(lec, lecs[id]);
  }
}

/* Cualitativo, intencional y bola de nieve: rango empírico de saturación y poder de información */
function mtCual(c, id){
  const Q = MT.q;
  if(id !== "cualitativo") c.appendChild(el("div",{class:"callout"},[ el("p",null, citarM(id === "intencional" ? "El muestreo intencional se usa sobre todo en estudios cualitativos: el tamaño se justifica por saturación, no con una fórmula de precisión [11]. Planéalo así:" : "La bola de nieve sirve para llegar a poblaciones difíciles de ubicar [9]; en estudios cualitativos su tamaño, como en el muestreo intencional, se justifica por saturación [11]. Planéalo así:")) ]));
  const grid = el("div",{class:"m-grid"}), ins = el("div",{class:"m-inputs"}), out = el("div",{class:"m-out", "aria-live":"polite"});
  grid.appendChild(ins); grid.appendChild(out); c.appendChild(grid);
  const nota = el("p",{class:"mt-nota"}), fx = el("div",{class:"m-formula"}), lec = M.reading();
  ins.appendChild(el("p",{class:"m-step-k"},["Tu estudio"]));
  ins.appendChild(campoS({ id:"mt-met", l:"Método de recolección", ops:MU.cualMetodos.map(m=> [m.id, m.t]), v:Q.met, cambia:v=>{ Q.met = v; calc(); } }));
  ins.appendChild(el("p",{class:"m-step-k mt-sub"},["Poder de información de la muestra"]));
  MU.poderInfo.forEach(f=> ins.appendChild(campoS({ id:"mt-pi-" + f.k, l:f.t, ops:[[0, f.menos + " (menos participantes)"], [1, f.mas + " (más participantes)"]], v:Q[f.k], cambia:v=>{ Q[f.k] = +v; calc(); } })));
  ins.appendChild(campoN({ id:"mt-sub", l:"Subgrupos que quieres comparar", v:Q.sub, min:1, max:10, step:1, ayuda:"Por ejemplo, países, servicios o tipos de participante. Los estudios con varios países necesitaron muestras más grandes.", cambia:x=>{ Q.sub = Math.round(x); calc(); } }));
  ins.appendChild(campoN({ id:"mt-qperd", l:"Inasistencias o pérdidas esperadas", u:"%", v:r1(Q.perd*100), min:0, max:60, step:1, cambia:x=>{ Q.perd = x/100; calc(); } }));
  c.appendChild(nota);
  c.appendChild(el("h4",{class:"mt-h"},["Cómo se ubica tu número dentro del rango"])); c.appendChild(fx); c.appendChild(lec);
  function calc(){
    const P = planCual(), m = P.met, nP = MU.poderInfo.length;
    out.innerHTML = ""; fx.innerHTML = ""; nota.innerHTML = "";
    out.appendChild(resBox("Número planeado", fmt(P.total) + " " + m.u, [ "Rango de referencia: " + m.min + " a " + m.max + " " + m.u + (Q.sub > 1 ? " por subgrupo" : "") + ".", Q.perd > 0 ? "Convoca a " + fmt(P.reclutar) + " para cubrir " + pp(Q.perd) + " % de inasistencias." : null, "Confírmalo con la saturación durante el análisis." ]));
    citarM(m.nota).forEach(x=> nota.appendChild(typeof x === "string" ? document.createTextNode(x) : x));
    fx.appendChild(fxLinea("Planeado = mínimo + (máximo − mínimo) · elementos que piden más participantes / " + nP));
    fx.appendChild(fxLinea("Planeado = " + m.min + " + (" + m.max + " − " + m.min + ") · " + P.k + " / " + nP + " = " + fmt(m.min + (m.max - m.min)*P.k/nP, 1) + " → " + P.plan + (Q.sub > 1 ? " · " + Q.sub + " subgrupos = " + P.total : "")));
    fx.appendChild(el("p",{class:"muted small"}, citarM("Esta regla es una orientación del aula: ubica tu estudio dentro del rango empírico [13] según los cinco elementos del poder de información [14], que por sí solos no dan un número. No reemplaza la saturación observada.")));
    leeR(lec, P.k === 0 ? "Tu muestra tiene mucho poder de información (objetivo estrecho, participantes con justo la experiencia que buscas, teoría de base, buen diálogo y análisis a fondo): planea cerca del mínimo, <strong>" + fmt(P.total) + " " + m.u + "</strong>." : P.k === nP ? "Todos los elementos piden más participantes: planea cerca del máximo, <strong>" + fmt(P.total) + " " + m.u + "</strong>, y considera si el objetivo puede acotarse." : P.k + " de " + nP + " elementos piden más participantes: planea <strong>" + fmt(P.total) + " " + m.u + "</strong> y registra, entrevista por entrevista, si aparecen códigos nuevos para decidir cuándo parar.");
  }
  calc();
}

/* Métodos mixtos: dos componentes y la relación entre sus muestras */
function mtMixto(c){
  const X = MT.mx;
  if(X.nq === null) X.nq = nSimple();
  if(X.nc === null) X.nc = planCual().total;
  const DIS = { convergente:["Convergente", "Los dos componentes se recogen en el mismo periodo y se comparan o se combinan al analizar."],
    explicativo:["Explicativo secuencial", "Primero el componente cuantitativo; después el cualitativo explica sus resultados. Los participantes cualitativos se eligen entre los del componente cuantitativo (conexión por el muestreo)."],
    exploratorio:["Exploratorio secuencial", "Primero el componente cualitativo; sus hallazgos construyen el instrumento o la intervención que se prueba después en el componente cuantitativo."] };
  const REL = { identica:["Idéntica", "Las mismas personas participan en los dos componentes."], paralela:["Paralela", "Personas distintas de la misma población."],
    anidada:["Anidada", "Los participantes del componente cualitativo son un subgrupo de los del cuantitativo."], multinivel:["Multinivel", "Personas de niveles distintos, por ejemplo, pacientes en un componente y profesionales en el otro."] };
  const grid = el("div",{class:"m-grid"}), ins = el("div",{class:"m-inputs"}), out = el("div",{class:"m-out", "aria-live":"polite"});
  grid.appendChild(ins); grid.appendChild(out); c.appendChild(grid);
  const lec = M.reading();
  ins.appendChild(el("p",{class:"m-step-k"},["Tu diseño"]));
  ins.appendChild(campoS({ id:"mt-dis", l:"Diseño mixto", ops:Object.keys(DIS).map(k=> [k, DIS[k][0]]), v:X.dis, cambia:v=>{ X.dis = v; calc(); } }));
  ins.appendChild(campoS({ id:"mt-rel", l:"Relación entre las muestras", ops:Object.keys(REL).map(k=> [k, REL[k][0] + ": " + REL[k][1]]), v:X.rel, cambia:v=>{ X.rel = v; calc(); } }));
  ins.appendChild(campoN({ id:"mt-nq", l:"Componente cuantitativo (participantes)", v:X.nq, min:2, max:1e7, step:1, ayuda:"Valor inicial: el del aleatorio simple con los valores de este selector. Cámbialo por el tuyo.", cambia:x=>{ X.nq = Math.round(x); calc(); } }));
  ins.appendChild(campoN({ id:"mt-nc", l:"Componente cualitativo (participantes o grupos)", v:X.nc, min:1, max:1e5, step:1, ayuda:"Valor inicial: el número planeado en «Diseños cualitativos».", cambia:x=>{ X.nc = Math.round(x); calc(); } }));
  c.appendChild(el("p",{class:"muted small"}, citarM("Diseños según Fetters, Curry y Creswell [15]; relación entre las muestras según Onwuegbuzie y Collins [16].")));
  c.appendChild(lec);
  function calc(){
    out.innerHTML = "";
    const comp = X.rel === "identica" || X.rel === "anidada", total = comp ? Math.max(X.nq, X.nc) : X.nq + X.nc, malo = X.rel === "anidada" && X.nc > X.nq;
    out.appendChild(resBox("Personas distintas que debes reclutar", fmt(total), [ "Cuantitativo: " + fmt(X.nq) + ". Cualitativo: " + fmt(X.nc) + ".", comp ? "Los participantes se comparten entre componentes." : "Los componentes no comparten participantes." ]));
    if(malo) out.appendChild(el("p",{class:"m-err"},["En una muestra anidada, el componente cualitativo no puede tener más personas que el cuantitativo."]));
    const conflicto = X.dis === "exploratorio" && X.rel === "anidada" ? " Ojo: en un diseño exploratorio el componente cualitativo va primero, así que no puede salir de la muestra cuantitativa; una relación paralela o multinivel encaja mejor." : X.dis === "explicativo" && X.rel === "paralela" ? " Ojo: en un diseño explicativo secuencial lo usual es elegir a los participantes cualitativos entre los cuantitativos (relación anidada) para explicar sus propios resultados." : "";
    leeR(lec, "<strong>" + esc(DIS[X.dis][0]) + ".</strong> " + esc(DIS[X.dis][1]) + " <strong>Relación " + esc(REL[X.rel][0].toLowerCase()) + ":</strong> " + esc(REL[X.rel][1]) + " En total reclutas " + fmt(total) + " personas distintas." + conflicto);
  }
  calc();
}

/* Vida real con puntaje de propensión: tamaño de un ensayo con la misma proporción de tratados, multiplicado por el
   factor de inflación de la varianza (VIF) estimado con la tabla 1 de Austin 2021 (log VIF; prevalencia de referencia 10 %). */
const VIF_COEF = {
  ate:{ t:"Efecto en toda la población (ATE)", b:[10.88, -34.53, 28.03], prev:{ 0.1:0, 0.2:-0.16, 0.3:-0.25, 0.4:-0.34, 0.5:-0.36, 0.6:-0.36, 0.7:-0.21, 0.8:-0.18, 0.9:0 } },
  att:{ t:"Efecto en los tratados (ATT)", b:[8.65, -29.9, 24.84], prev:{ 0.1:0, 0.2:0.09, 0.3:0.24, 0.4:0.36, 0.5:0.39, 0.6:0.48, 0.7:0.55, 0.8:0.61, 0.9:0.66 } },
  ow:{ t:"Pesos de superposición (overlap)", b:[1.18, -4.59, 4.21], prev:{ 0.1:0, 0.2:0.06, 0.3:0.09, 0.4:0.1, 0.5:0.1, 0.6:0.1, 0.7:0.09, 0.8:0.06, 0.9:0 } }
};
const vifDe = (peso, c, prev)=>{ const k = VIF_COEF[peso]; return Math.exp(k.b[0] + k.b[1]*c + k.b[2]*c*c + k.prev[prev]); };
/* n de tratados para comparar dos proporciones con r controles por tratado; con r = 1 es la fórmula de la hoja COCA */
function nDosProp(p1, p2, zA, zB, r){
  const pb = (p1 + r*p2)/(1 + r);
  return Math.pow(zA*Math.sqrt(pb*(1 - pb)*(1 + 1/r)) + zB*Math.sqrt(p1*(1 - p1) + p2*(1 - p2)/r), 2)/Math.pow(p1 - p2, 2);
}
function mtReal(c){
  const W = MT.rw;
  const grid = el("div",{class:"m-grid"}), ins = el("div",{class:"m-inputs"}), out = el("div",{class:"m-out", "aria-live":"polite"});
  grid.appendChild(ins); grid.appendChild(out); c.appendChild(grid);
  const fx = el("div",{class:"m-formula"}), lec = M.reading();
  ins.appendChild(el("p",{class:"m-step-k"},["Tu estudio"]));
  ins.appendChild(campoN({ id:"mt-p1", l:"Desenlace esperado con el tratamiento (p₁)", u:"%", v:r1(W.p1*100), min:0.5, max:99.5, step:0.5, cambia:x=>{ W.p1 = x/100; calc(); } }));
  ins.appendChild(campoN({ id:"mt-p2", l:"Desenlace esperado sin el tratamiento (p₂)", u:"%", v:r1(W.p0*100), min:0.5, max:99.5, step:0.5, cambia:x=>{ W.p0 = x/100; calc(); } }));
  ins.appendChild(campoS({ id:"mt-rconf", l:"Nivel de confianza (dos colas)", ops:CONF.map(x=> [x, confTxt(x)]), v:MT.conf, cambia:v=>{ MT.conf = +v; calc(); } }));
  ins.appendChild(campoS({ id:"mt-poder", l:"Poder estadístico (1 − β)", ops:[0.80, 0.85, 0.90, 0.95].map(x=> [x, pct(x, 0)]), v:W.poder, cambia:v=>{ W.poder = +v; calc(); } }));
  ins.appendChild(campoS({ id:"mt-prev", l:"Proporción de la cohorte que recibe el tratamiento", ops:[0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9].map(x=> [x, pct(x, 0)]), v:W.prev, cambia:v=>{ W.prev = +v; calc(); } }));
  ins.appendChild(campoN({ id:"mt-c", l:"Estadístico c esperado del modelo de propensión", v:W.c, min:0.55, max:0.95, step:0.01, ayuda:"Mide cuánto se diferencian tratados y no tratados: 0,5 es nada; cerca de 1, casi no se superponen.", cambia:x=>{ W.c = x; calc(); } }));
  ins.appendChild(campoS({ id:"mt-peso", l:"Tipo de ponderación", ops:Object.keys(VIF_COEF).map(k=> [k, VIF_COEF[k].t]), v:W.peso, cambia:v=>{ W.peso = v; calc(); } }));
  ins.appendChild(campoN({ id:"mt-ret", l:"Si emparejas 1:1: tratados que encuentran pareja", u:"%", v:r1(W.ret*100), min:10, max:100, step:1, cambia:x=>{ W.ret = x/100; calc(); } }));
  c.appendChild(el("h4",{class:"mt-h"},["La fórmula, con tus números"])); c.appendChild(fx); c.appendChild(lec);
  function calc(){
    out.innerHTML = ""; fx.innerHTML = "";
    if(Math.abs(W.p1 - W.p0) < 1e-9){ out.appendChild(el("p",{class:"m-err"},["Las dos proporciones son iguales: no hay diferencia que detectar."])); leeR(lec, "Cambia una de las dos proporciones."); return; }
    const zA = zDe(MT.conf), zB = normInv(W.poder), pr = W.prev, r = (1 - pr)/pr;
    const n1 = nDosProp(W.p1, W.p0, zA, zB, r), nT = nEnt(n1), nC = nEnt(n1*r), nECA = nT + nC;
    const vif = vifDe(W.peso, W.c, pr), nObs = nEnt(nECA*vif);
    const nPar = nEnt(nDosProp(W.p1, W.p0, zA, zB, 1)), trat = nEnt(nPar/W.ret), coh = nEnt(trat/pr);
    out.appendChild(resBox("Cohorte necesaria con ponderación", "n = " + fmt(nObs), [ "Ensayo equivalente: " + fmt(nECA) + " (" + fmt(nT) + " tratados y " + fmt(nC) + " no tratados).", "Factor de inflación de la varianza: " + fmt(vif, 2) + ".", "Si emparejas 1:1: " + fmt(nPar) + " pares; necesitas unos " + fmt(trat) + " tratados y una cohorte de unas " + fmt(coh) + " personas." ]));
    fx.appendChild(el("p",{class:"m-formula-k"},["1. Tratados en un ensayo con " + fmt(r, 2) + " no tratados por cada tratado (r); con r = 1 es la fórmula de la hoja COCA:"]));
    fx.appendChild(fraccion("[ Z₁₋α/₂ · √(p̄ · (1 − p̄) · (1 + 1/r)) + Z₁₋β · √(p₁(1 − p₁) + p₂(1 − p₂)/r) ]²", "(p₁ − p₂)²"));
    fx.appendChild(fxLinea("p̄ = (<i>p</i><sub>1</sub> + r · <i>p</i><sub>2</sub>) / (1 + r) = " + f2((W.p1 + r*W.p0)/(1 + r)) + "; <i>n</i><sub>tratados</sub> = " + fmt(n1, 2) + " → " + fmt(nT) + "; no tratados = r · <i>n</i> = " + fmt(nC)));
    fx.appendChild(el("p",{class:"m-formula-k"},["2. Factor de inflación de la varianza (VIF) por ponderar:"]));
    const k = VIF_COEF[W.peso];
    fx.appendChild(fxLinea("VIF = exp( " + fmt(k.b[0], 2) + " " + (k.b[1] < 0 ? "− " : "+ ") + fmt(Math.abs(k.b[1]), 2) + " · c + " + fmt(k.b[2], 2) + " · c² " + (k.prev[pr] < 0 ? "− " : "+ ") + fmt(Math.abs(k.prev[pr]), 2) + " ) con c = " + fmt(W.c, 2) + " → VIF = " + fmt(vif, 2)));
    fx.appendChild(fxLinea("3. <i>n</i><sub>cohorte</sub> = " + fmt(nECA) + " · " + fmt(vif, 2) + " = " + fmt(nObs)));
    fx.appendChild(fxLinea("4. Emparejamiento 1:1: tratados = pares / proporción con pareja = " + fmt(nPar) + " / " + fmt(W.ret, 2) + " = " + fmt(trat) + "; cohorte = tratados / " + fmt(pr, 1) + " = " + fmt(coh)));
    fx.appendChild(el("p",{class:"muted small"}, citarM("Coeficientes de la tabla 1 de Austin 2021, para la proporción de tratados elegida [17]. El paso 4 es aritmética del aula a partir de la pregunta planteada en la discusión del foro Datamethods [19].")));
    leeR(lec, "Un ensayo aleatorizado con " + pct(pr, 0) + " de tratados necesitaría " + fmt(nECA) + " personas para detectar " + pp(W.p1) + " % frente a " + pp(W.p0) + " % con " + pct(W.poder, 0) + " de poder. Al ponderar con " + esc(k.t.toLowerCase()) + " y un estadístico c de " + fmt(W.c, 2) + ", la varianza crece " + fmt(vif, 2) + " veces, así que la cohorte debe tener unas <strong>" + fmt(nObs) + "</strong> personas." + (vif > 2 ? " Un VIF mayor de 2 quiere decir que la ponderación reduce el tamaño efectivo a menos de la mitad: considera pesos de superposición." : "") + " Si emparejas y solo " + pct(W.ret, 0) + " de los tratados encuentra pareja, necesitas una cohorte de unas " + fmt(coh) + " personas.");
  }
  calc();
}

/* ============================================================ ÁRBOL DE DECISIÓN */
const AR = A.arbol.nodos;
const cortoOp = o=> o.c || (/^Sí/.test(o.t) ? "Sí" : /^No/.test(o.t) ? "No" : o.t);
/* Distribución en escalera: la respuesta «No» que lleva a otra pregunta baja por la misma columna;
   las demás respuestas salen a la derecha. Así el árbol cabe en tres columnas legibles. */
function layoutArbol(){
  const P = {}, E = [];
  (function lay(id, col, fila){
    P[id] = { col:col, fila:fila };
    let r = fila;
    const abajo = o=> AR[o.a] && (o.abajo || /^No/.test(o.t));
    AR[id].o.filter(o=> !abajo(o)).forEach(o=>{
      if(AR[o.a]){ E.push({ de:id, a:o.a, t:cortoOp(o), dir:"der" }); r = lay(o.a, col + 1, r); }
      else { const k = "hoja:" + o.a; P[k] = { col:col + 1, fila:r, hoja:true, nombre:o.a }; E.push({ de:id, a:k, t:cortoOp(o), dir:"der" }); r++; }
    });
    r = Math.max(r, fila + 1);
    AR[id].o.filter(abajo).forEach(o=>{ E.push({ de:id, a:o.a, t:cortoOp(o), dir:"abajo" }); r = lay(o.a, col, r); });
    return Math.max(r, fila + 1);
  })(A.arbol.inicio, 0, 0);
  return { P:P, E:E, filas:Math.max(...Object.values(P).map(p=> p.fila)) + 1, cols:Math.max(...Object.values(P).map(p=> p.col)) + 1 };
}
/* ruta: ids de las preguntas recorridas; fin: nombre del diseño al que se llegó */
function arbolSVG(ruta, fin){
  const { P, E, filas, cols } = layoutArbol();
  /* el árbol se desplaza de lado y conserva su tamaño: con letra más grande, todo crece en la misma proporción */
  const ka = Math.max(1, letra("tree-t")/13, letra("tree-et")/12), bw = 184*ka, gap = 150*ka, fila = 64*ka, bh = 46*ka, W = 16 + cols*bw + (cols - 1)*gap, H = filas*fila + 10 + 18*ka;
  const X = p=> 8 + p.col*(bw + gap), Y = p=> 6 + p.fila*fila;
  const s = svgEl(W, H, "tree-svg", "Árbol de decisión para clasificar el diseño del estudio"); s.style.minWidth = Math.round(W) + "px";
  const enRuta = new Set(ruta || []), llegada = fin ? "hoja:" + fin : null, activo = (ruta && ruta.length) || fin;
  E.forEach(e=>{
    const a = P[e.de], c = P[e.a], on = enRuta.has(e.de) && (enRuta.has(e.a) || e.a === llegada), cls = "tree-e" + (on ? " on" : activo ? " dim" : "");
    if(e.dir === "abajo"){
      const x = X(a) + 26*ka, y1 = Y(a) + bh, y2 = Y(c);
      sv("path",{ d:"M" + x + " " + y1 + " V" + y2, class:cls }, s);
      tx(s, x + 8*ka, (y1 + y2)/2 + 5*ka, e.t, "tree-et" + (on ? " on" : ""), "start");
    } else {
      const x1 = X(a) + bw, y1 = Y(a) + bh/2, x2 = X(c), y2 = Y(c) + bh/2, xm = x1 + 14*ka, lE = interl("tree-et");
      sv("path",{ d:"M" + x1 + " " + y1 + " H" + xm + " V" + y2 + " H" + x2, class:cls }, s);
      const ls = envuelve(e.t, "tree-et", x2 - xm - 14*ka).slice(0, 2);
      txs(s, xm + 8*ka, y2 - 7*ka - (ls.length - 1)*lE, ls, "tree-et" + (on ? " on" : ""), "start", lE);
    }
  });
  Object.keys(P).forEach(k=>{
    const p = P[k], g = sv("g",{ class:"tree-n" + (p.hoja ? " hoja" : "") + ((p.hoja ? k === llegada : enRuta.has(k)) ? " on" : activo ? " dim" : "") }, s);
    sv("rect",{ x:X(p), y:Y(p), width:bw, height:bh, rx:p.hoja ? 23 : 8 }, g);
    const lab = p.hoja ? p.nombre : AR[k].c, ls = envuelve(lab, "tree-t", bw - 16), lT = interl("tree-t"), fT = letra("tree-t");
    txs(g, X(p) + bw/2, Y(p) + bh/2 - (ls.length - 1)*lT/2 + fT*0.35, ls, "tree-t", "middle", lT);
    if(p.hoja){ const d = disPor(p.nombre); g.setAttribute("data-cod", d.cod); activable(g, d.nombre + ": " + d.guia + " y " + d.herramienta, ()=> M.select(d.cod));
      bindTip(g, ()=> "<h5>" + esc(d.nombre) + "</h5><p>Guía de reporte: <strong>" + esc(d.guia) + "</strong></p><p>Herramienta: <strong>" + esc(d.herramienta) + "</strong></p>" + enlacesDiseno(d) + "<p class='muted small'>Descarga siempre la versión vigente desde la página oficial.</p>"); }
    else { activable(g, AR[k].p); bindTip(g, ()=> "<h5>" + esc(AR[k].c) + "</h5><p>" + esc(AR[k].p) + "</p>"); }
  });
  const marca = cod=> s.querySelectorAll("[data-cod]").forEach(n=> n.classList.toggle("sel", n.getAttribute("data-cod") === cod));
  marca(M.STATE.sel); M.onSelect(marca);
  return s;
}
function fichaDiseno(d){
  return el("div",{class:"grid2"},[
    el("article",{class:"card"},[ el("h4",null,["Guía de reporte"]), el("p",null,[ el("strong",null,[d.guia]) ]), el("p",null,[ el("a",{href:d.guiaUrl, target:"_blank", rel:"noopener"},["Abrir la guía"]) ]),
      el("h4",null,["Herramienta de evaluación crítica"]), el("p",null,[ el("strong",null,[d.herramienta]) ]), el("p",null,[ el("a",{href:d.herrUrl, target:"_blank", rel:"noopener"},["Abrir la herramienta"]) ]),
      el("p",{class:"muted small"},["Descarga siempre la versión vigente desde la página oficial: las herramientas se actualizan."]) ]),
    el("article",{class:"card"},[ el("h4",null,["Preguntas clave"]), el("ul",null, d.preguntas.map(p=> el("li",null,[p]))) ])
  ]);
}
const AST = { ruta:[], resp:[], fin:null };
function diseno(){
  const b = $("diseno");
  b.appendChild(el("p",null,["Cada diseño tiene su guía de reporte y su herramienta de evaluación. La guía dice qué debe contar el artículo; la herramienta dice cuánto confiar en lo que cuenta."]));
  M.sub(b, "diseno-arbol", "Árbol de decisión: clasifica tu estudio", "Responde sobre el artículo que tienes delante. El diagrama marca tu camino y al final verás su diseño, su guía y su herramienta.");
  const box = el("div",{class:"tree-q", "aria-live":"polite"}), dia = el("div",{class:"diagram-wrap tree-wrap"});
  const linkA = el("button",{type:"button", class:"btn btn-sm"},["Copiar enlace directo al árbol"]), linkMsg = el("span",{class:"muted small", role:"status"});
  linkA.addEventListener("click", ()=>{ const u = location.href.split("#")[0] + "#arbol";
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(()=> linkMsg.textContent = "Enlace copiado: " + u, ()=> linkMsg.textContent = u); else linkMsg.textContent = u; });
  b.appendChild(el("div",{class:"tools-row"},[linkA, linkMsg]));
  b.appendChild(box);
  b.appendChild(M.howTo("cada recuadro es una pregunta y cada óvalo, un diseño. Las líneas marcadas son tus respuestas; toca un óvalo para ver su guía y su herramienta."));
  b.appendChild(dia);
  const pinta = ()=>{ dia.innerHTML = ""; dia.appendChild(arbolSVG(AST.ruta, AST.fin)); };
  const botones = ()=>{
    if(!AST.resp.length) return;
    const at = el("button",{type:"button", class:"btn"},["Volver atrás"]), re = el("button",{type:"button", class:"btn"},[AST.fin ? "Clasificar otro estudio" : "Empezar de nuevo"]);
    at.addEventListener("click", ()=>{ AST.resp.pop(); const prev = AST.ruta.pop(); AST.fin = null; pregunta(prev || A.arbol.inicio); });
    re.addEventListener("click", ()=>{ AST.ruta = []; AST.resp = []; AST.fin = null; pregunta(A.arbol.inicio); });
    box.appendChild(el("div",{class:"tools-row"},[at, re]));
  };
  const pregunta = id=>{
    const n = AR[id];
    box.innerHTML = "";
    if(AST.resp.length) box.appendChild(el("p",{class:"trail"},["Tus respuestas: " + AST.resp.join(" → ")]));
    box.appendChild(el("p",{class:"q"},[n.p]));
    const ops = el("div",{class:"opts"});
    n.o.forEach(o=>{ const bt = el("button",{type:"button", class:"opt"},[o.t]); bt.addEventListener("click", ()=> responde(id, o)); ops.appendChild(bt); });
    box.appendChild(ops); botones(); pinta();
  };
  const responde = (id, o)=>{
    AST.ruta.push(id); AST.resp.push(o.t);
    if(AR[o.a]) return pregunta(o.a);
    AST.fin = o.a; const d = disPor(o.a);
    box.innerHTML = "";
    box.appendChild(el("p",{class:"trail"},["Tus respuestas: " + AST.resp.join(" → ")]));
    box.appendChild(el("p",{class:"q"},["Tu estudio es: " + d.nombre]));
    box.appendChild(fichaDiseno(d));
    box.appendChild(el("p",{class:"muted small"},["Si el artículo se declara de un diseño distinto del que muestra el árbol (por ejemplo, un estudio observacional llamado ensayo), la clasificación correcta es la que describe su método."]));
    botones(); pinta(); M.select(d.cod);
  };
  /* reanuda donde iba si el documento se redibuja al cambiar de ancho */
  if(AST.fin){ const ult = AST.ruta.pop(); AST.resp.pop(); responde(ult, AR[ult].o.find(o=> o.a === AST.fin)); }
  else if(AST.ruta.length){ const ult = AST.ruta[AST.ruta.length-1]; pregunta(AR[ult].o.find(o=> o.t === AST.resp[AST.resp.length-1]).a); }
  else pregunta(A.arbol.inicio);

  M.sub(b, "diseno-selector", "Guía y herramienta por diseño", "O elige el diseño directamente; también cambia al tocar un óvalo del árbol.");
  const sel = el("select",{id:"sel-diseno"}, DIS.map(d=> el("option",{value:d.cod},[d.nombre])));
  const out = el("div");
  b.appendChild(el("label",{class:"field"},[ el("span",null,["Diseño del estudio"]), sel ])); b.appendChild(out);
  const muestraDis = cod=>{ const d = disCod(cod) || DIS[0]; sel.value = d.cod; out.innerHTML = ""; out.appendChild(fichaDiseno(d)); };
  sel.addEventListener("change", ()=> M.select(sel.value));
  muestraDis(M.STATE.sel); M.onSelect(muestraDis);

  M.sub(b, "diseno-ficha", "Ficha de lectura crítica en cinco pasos");
  b.appendChild(el("ol",{class:"steps"},[
    el("li",null,[ el("strong",null,["Pregunta. "]), "¿Cuál es la población, la intervención o exposición, el comparador y el desenlace?" ]),
    el("li",null,[ el("strong",null,["Diseño. "]), "¿Qué diseño es y qué guía de reporte le corresponde?" ]),
    el("li",null,[ el("strong",null,["Validez interna. "]), "¿Qué sesgos podrían explicar el resultado?" ]),
    el("li",null,[ el("strong",null,["Resultados. "]), "¿Qué tan grande y qué tan preciso es el efecto?" ]),
    el("li",null,[ el("strong",null,["Aplicabilidad. "]), "¿Mi paciente se parece a los del estudio y el beneficio supera el daño?" ])
  ]));
  M.sub(b, "diseno-ia", "Lectura crítica asistida por IA", "La IA lee rápido; tú decides. Así se usó en la primera sesión.");
  const LI = A.lecturaIA;
  b.appendChild(el("p",{class:"callout callout-warn"},[ el("strong",null,["Usa siempre la versión vigente. "]), "Descarga la herramienta y la guía desde su página oficial (EQUATOR Network, Cochrane, JBI, CASP o AGREE) cada vez que evalúes. Las herramientas cambian: RoB 2 reemplazó a la primera versión de RoB y CONSORT 2025 reemplazó a la versión de 2010." ]));
  b.appendChild(el("div",{class:"grid2"},[
    el("article",{class:"card"},[ el("h4",null,["Paso a paso"]), el("ol",{class:"steps small"}, LI.pasos.map(t=> el("li",null,[t]))),
      el("p",{class:"muted small"},["Para convertir a Markdown: ", el("a",{href:LI.conversor.u, target:"_blank", rel:"noopener"},[LI.conversor.t]), ". " + LI.conversor.d]) ]),
    el("article",{class:"card"},[ el("h4",null,["Reglas para el uso de la IA"]), el("ul",{class:"small"}, LI.reglas.map(t=> el("li",null,[t]))),
      el("h4",null,["¿Está retractado?"]), el("ul",{class:"small"}, LI.retracciones.map(r=> el("li",null,[ el("a",{href:r.u, target:"_blank", rel:"noopener"},[r.t]), ". " + r.d ]))) ])
  ]));
  b.appendChild(el("p",{class:"callout"},[ el("strong",null,["Más allá de la herramienta. "]), LI.leccion ]));
  /* generador de la instrucción para la IA según el diseño */
  const KIA = "aula-ic-ia", gIA = store.get(KIA) || {};
  const selIA = el("select",{id:"sel-ia"}, DIS.map(d=> el("option",{value:d.cod},[d.nombre])));
  const titIA = el("input",{type:"text", id:"tit-ia", placeholder:"Título o DOI del artículo", value:gIA.t || ""});
  const outIA = el("pre",{class:"prompt-out", tabindex:"0", "aria-live":"polite"}), msgIA = el("span",{class:"muted small", role:"status"});
  const eca = DIS.find(d=> /aleatorizado/i.test(d.nombre)); selIA.value = gIA.d && disCod(gIA.d) ? gIA.d : (eca || DIS[0]).cod;
  const armaIA = ()=>{
    const d = disCod(selIA.value) || DIS[0], art = titIA.value.trim() ? " «" + titIA.value.trim() + "»" : "";
    store.set(KIA, { d:selIA.value, t:titIA.value });
    outIA.textContent = "Actúa como evaluador metodológico. Te adjunto en Markdown (1) el artículo" + art + " y (2) la herramienta " + d.herramienta + " en su versión vigente, descargada de su página oficial. La guía de reporte que corresponde es " + d.guia + ".\n\n" +
      "1. Confirma el diseño según lo que hicieron los investigadores, no según cómo se nombra el estudio. Si no es " + d.nombre.toLowerCase() + ", dilo y detente.\n" +
      "2. Aplica cada dominio o ítem de " + d.herramienta + " en el orden de la herramienta. Para cada uno da el juicio, la cita textual del artículo que lo sustenta (con la sección) y una explicación breve.\n" +
      "3. Si el artículo no informa lo que pide un ítem, responde «no evaluable». No supongas.\n" +
      "4. Señala qué ítems de " + d.guia + " no informa el artículo.\n" +
      "5. Responde también: " + d.preguntas.join(" ") + "\n" +
      "6. Da el juicio global con la regla de la herramienta y lista las dudas que debo verificar yo.\n\n" +
      "No inventes datos, cifras ni referencias que no estén en los archivos. Responde en español.";
  };
  selIA.addEventListener("change", armaIA); titIA.addEventListener("input", armaIA);
  const copIA = el("button",{type:"button", class:"btn btn-primary"},["Copiar la instrucción"]);
  copIA.addEventListener("click", ()=>{ const t = outIA.textContent;
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(()=> msgIA.textContent = "Copiada.", ()=> msgIA.textContent = "Selecciona el texto y cópialo con Ctrl+C."); else msgIA.textContent = "Selecciona el texto y cópialo con Ctrl+C."; });
  b.appendChild(el("h4",null,["Generador de la instrucción para la IA"]));
  b.appendChild(el("div",{class:"pq-form"},[ el("label",{for:"sel-ia"},["Diseño del estudio", selIA]), el("label",{for:"tit-ia"},["Artículo (opcional)", titIA]) ]));
  b.appendChild(outIA); b.appendChild(el("div",{class:"tools-row"},[copIA, msgIA])); armaIA();
}

/* ============================================================ PRÁCTICA */
const QZ = { i:0, puntos:0 };
function practica(){
  const b = $("practica");
  b.appendChild(el("p",null,[A.practica.length + " preguntas de práctica con retroalimentación. No son las del examen: sirven para entrenar el criterio."]));
  const qz = el("div",{class:"quiz", "aria-live":"polite"}); b.appendChild(qz);
  const pinta = ()=>{
    qz.innerHTML = "";
    if(QZ.i >= A.practica.length){
      qz.appendChild(el("p",{class:"q"},["Terminaste: " + QZ.puntos + " de " + A.practica.length + " respuestas correctas."]));
      qz.appendChild(el("p",null,["Repasa las explicaciones de las que fallaste y vuelve a intentarlo."]));
      const r = el("button",{type:"button", class:"btn btn-primary"},["Repetir la práctica"]); r.addEventListener("click", ()=>{ QZ.i = 0; QZ.puntos = 0; pinta(); });
      qz.appendChild(el("div",{class:"tools-row"},[r])); return;
    }
    const q = A.practica[QZ.i];
    qz.appendChild(el("div",{class:"qz-bar", role:"progressbar", "aria-label":"Avance de la práctica", "aria-valuemin":"0", "aria-valuemax":String(A.practica.length), "aria-valuenow":String(QZ.i)},[ el("span",{style:"width:" + (100*QZ.i/A.practica.length) + "%"}) ]));
    qz.appendChild(el("p",{class:"trail"},["Pregunta " + (QZ.i + 1) + " de " + A.practica.length + " · aciertos: " + QZ.puntos]));
    qz.appendChild(el("p",{class:"q"},[q.q]));
    const ops = el("div",{class:"opts"}), fb = el("div");
    q.o.forEach((t,k)=>{ const bt = el("button",{type:"button", class:"opt"},[t]); bt.addEventListener("click", ()=>{
      if(bt.disabled) return; if(k === q.r) QZ.puntos++;
      ops.querySelectorAll(".opt").forEach((x,j)=>{ x.disabled = true; if(j === q.r) x.classList.add("ok"); else if(j === k) x.classList.add("bad"); });
      fb.appendChild(el("p",{class:"fb " + (k === q.r ? "fb-ok" : "fb-bad")},[ el("strong",null,[k === q.r ? "Correcto. " : "No es esa. "]), q.e ]));
      const sg = el("button",{type:"button", class:"btn btn-primary"},[QZ.i + 1 < A.practica.length ? "Siguiente pregunta" : "Ver resultado"]);
      sg.addEventListener("click", ()=>{ QZ.i++; pinta(); }); fb.appendChild(el("div",{class:"tools-row"},[sg])); sg.focus();
    }); ops.appendChild(bt); });
    qz.appendChild(ops); qz.appendChild(fb);
  };
  pinta();
}

/* ============================================================ EFECTO */
const EF = { a:15, n1:100, c:20, n2:100 };
function efectoCalc(v){
  const ok0 = v.n1 > 0 && v.n2 > 0 && v.a >= 0 && v.c >= 0 && v.a <= v.n1 && v.c <= v.n2 && [v.a, v.c, v.n1, v.n2].every(Number.isInteger);
  if(!ok0) return null;
  const r1 = v.a/v.n1, r0 = v.c/v.n2, rar = r0 - r1, ok = v.a > 0 && v.c > 0 && v.a < v.n1 && v.c < v.n2, z = 1.96;
  const rr = r1/r0, or = (v.a/(v.n1-v.a))/(v.c/(v.n2-v.c));
  const se1 = Math.sqrt(1/v.a - 1/v.n1 + 1/v.c - 1/v.n2), se2 = Math.sqrt(1/v.a + 1/(v.n1-v.a) + 1/v.c + 1/(v.n2-v.c));
  return { r1, r0, rar, ok, rr, or, rrLo:Math.exp(Math.log(rr) - z*se1), rrHi:Math.exp(Math.log(rr) + z*se1), orLo:Math.exp(Math.log(or) - z*se2), orHi:Math.exp(Math.log(or) + z*se2), nnt: rar === 0 ? Infinity : 1/Math.abs(rar) };
}
function efectoSVG(r, story){
  const W = story ? VW(560, 340) : VW(780, 344), fT = letra("ax-t ax-b"), lT = interl("ax-t ax-b"), fS = letra("ax-s"), lS = interl("ax-s");
  const L = Math.max(VW(110, 84), anchoMax(["Tratados","Control","RR","OR"], "ax-t ax-b") + 16), R = VW(30, 18), barra = Math.max(24, fT + 8), paso = barra + 12;
  const vMax = anchoMax([pct(r.r1), pct(r.r0)], "ax-t ax-b") + 12, rmax = M.niceMax(Math.max(r.r1, r.r0)*100), bx = x=> L + (W - L - R - vMax)*x/rmax;
  const t1 = envuelve("Riesgo del evento", "ax-t ax-b", W), yb0 = fT + 2 + (t1.length - 1)*lT + 10;
  const t2 = envuelve("Efecto relativo (escala logarítmica)", "ax-t ax-b", W), y2 = yb0 + 2*paso + 10 + fT, yTop = y2 + (t2.length - 1)*lT + 10;
  const filaCI = Math.max(40, fT + 16), ci0 = yTop + 22, ty = ci0 + filaCI + 22, tickY = ty + fS + 6, unoY = tickY + lS, H = unoY + 8;
  const s = svgEl(W, H, "efecto-svg" + (story ? " story-svg" : ""), "Riesgos por grupo y medidas de efecto con su intervalo de confianza");
  txs(s, 0, fT + 2, t1, "ax-t ax-b", "start", lT);
  [["Tratados", r.r1, "ef-bar-t"], ["Control", r.r0, "ef-bar-c"]].forEach((d,i)=>{
    const y = yb0 + i*paso, g = sv("g",{class:"ef-row"}, s), yc = y + barra/2 + fT*0.35;
    tx(g, L - 10, yc, d[0], "ax-t", "end");
    sv("rect",{x:L, y:y, width:Math.max(1, bx(d[1]*100) - L), height:barra, rx:3, class:d[2]}, g);
    tx(g, bx(d[1]*100) + 8, yc, pct(d[1]), "ax-t ax-b");
    activable(g, d[0] + ": " + pct(d[1])); bindTip(g, ()=> "<h5>" + d[0] + "</h5><p>Riesgo: <strong>" + pct(d[1]) + "</strong></p>");
  });
  const lo = Math.min(0.25, r.ok ? Math.min(r.rrLo, r.orLo)*0.8 : 0.25), hi = Math.max(4, r.ok ? Math.max(r.rrHi, r.orHi)*1.25 : 4);
  const lx = x=> L + (W - L - R)*(Math.log(x) - Math.log(lo))/(Math.log(hi) - Math.log(lo));
  txs(s, 0, y2, t2, "ax-t ax-b", "start", lT);
  const marcas = [0.1, 0.25, 0.5, 1, 2, 4, 10, 20].filter(t=> t >= lo && t <= hi);
  marcas.forEach(t=> sv("line",{x1:lx(t), x2:lx(t), y1:yTop, y2:ty, class:t === 1 ? "ef-uno" : "grid-l"}, s));
  let fin = -Infinity; marcas.forEach(t=>{ const et = fmt(t, t < 1 ? 2 : 0), w = anchoTx(et, "ax-s"); if(lx(t) - w/2 > fin + 6){ tx(s, lx(t), tickY, et, "ax-s", "middle"); fin = lx(t) + w/2; } });
  const wU = anchoTx("1 = sin diferencia", "ax-s ax-muted");
  tx(s, Math.min(Math.max(lx(1), wU/2 + 2), W - wU/2 - 2), unoY, "1 = sin diferencia", "ax-s ax-muted", "middle");
  if(r.ok) [["RR", r.rr, r.rrLo, r.rrHi], ["OR", r.or, r.orLo, r.orHi]].forEach((d,i)=>{
    const y = ci0 + i*filaCI, g = sv("g",{class:"ef-ci"}, s);
    tx(g, L - 10, y + fT*0.35, d[0], "ax-t ax-b", "end");
    sv("line",{x1:lx(d[2]), x2:lx(d[3]), y1:y, y2:y, class:"ef-ci-l"}, g);
    sv("rect",{x:lx(d[1]) - 7, y:y - 7, width:14, height:14, class:"ef-ci-p"}, g);
    activable(g, d[0] + " " + fmt(d[1], 2) + ", intervalo de " + fmt(d[2], 2) + " a " + fmt(d[3], 2));
    bindTip(g, ()=> "<h5>" + d[0] + "</h5><p><strong>" + fmt(d[1], 2) + "</strong>, IC 95 %: " + fmt(d[2], 2) + " a " + fmt(d[3], 2) + "</p><p>" + (d[2] <= 1 && d[3] >= 1 ? "El intervalo incluye 1." : "El intervalo no incluye 1.") + "</p>");
  });
  else txs(s, L, ci0 + 10, envuelve("Necesita eventos en ambos grupos para el intervalo.", "ax-s ax-muted", W - L), "ax-s ax-muted", "start", lS);
  return s;
}
function lecturaEfecto(r){
  if(!r) return "Revisa los datos: los eventos deben ser enteros y no pueden superar el total del grupo.";
  const nnt = r.nnt === Infinity ? null : Math.ceil(r.nnt - 1e-9);
  const t = "El riesgo es " + pct(r.r1) + " en los tratados y " + pct(r.r0) + " en el control: una " + (r.rar >= 0 ? "reducción" : "diferencia en contra") + " absoluta de " + fmt(Math.abs(r.rar)*100, 1) + " puntos" + (nnt ? " (" + (r.rar >= 0 ? "NNT" : "NNH") + " = " + fmt(nnt) + ")" : "") + ". ";
  if(!r.ok) return t + "Con cero eventos, o con todos los pacientes con evento, el intervalo no se calcula con este método.";
  const cruza = r.rrLo <= 1 && r.rrHi >= 1;
  return t + "El RR es <strong>" + fmt(r.rr, 2) + "</strong> (IC 95 %: " + fmt(r.rrLo, 2) + " a " + fmt(r.rrHi, 2) + "). " + (cruza ? "El intervalo incluye 1: el estudio no demuestra diferencia, aunque el valor puntual sea " + fmt(r.rr, 2) + "." : "El intervalo no incluye 1: la diferencia es estadísticamente significativa.") + " Pregúntate también si la magnitud importa clínicamente.";
}
function efecto(){
  const b = $("efecto");
  b.appendChild(el("p",null,["Escribe los eventos y los totales de cada grupo. Los intervalos de confianza del 95 % usan el método logarítmico."]));
  const f = (id, l, k)=>{ const i = el("input",{type:"number", id:id, min:"0", step:"1", value:String(EF[k]), inputmode:"numeric"}); i.addEventListener("input", ()=>{ EF[k] = Number(i.value); calc(); }); return el("label",null,[l, i]); };
  b.appendChild(el("div",{class:"calc"},[
    el("fieldset",null,[ el("legend",null,["Grupo tratado"]), f("ef-a","Eventos","a"), f("ef-n1","Total","n1") ]),
    el("fieldset",null,[ el("legend",null,["Grupo control"]), f("ef-c","Eventos","c"), f("ef-n2","Total","n2") ])
  ]));
  const kp = el("div",{class:"kpis", "aria-live":"polite"}), box = el("div",{class:"chart-box"}), lec = M.reading();
  b.appendChild(kp); b.appendChild(M.howTo("arriba, el riesgo de cada grupo (barras desde cero); abajo, el RR y el OR con su intervalo. Si la línea del intervalo cruza el 1, no hay diferencia demostrada.")); b.appendChild(box); b.appendChild(lec);
  b.appendChild(M.sourceLine("Cálculo propio a partir de la tabla de 2 × 2 que escribes. Definiciones: Cochrane Handbook, capítulos 6 y 15."));
  function calc(){
    const r = efectoCalc(EF); kp.innerHTML = ""; box.innerHTML = "";
    if(r){
      const k = (t, v, s)=> kp.appendChild(el("div",{class:"kpi"},[ el("small",null,[t]), el("strong",null,[v]), el("span",null,[s||""]) ]));
      k("Riesgo tratados", pct(r.r1)); k("Riesgo control", pct(r.r0)); k("Reducción absoluta", fmt(r.rar*100, 1) + " pts");
      k("RR", r.ok ? fmt(r.rr, 2) : "—", r.ok ? "IC 95 %: " + fmt(r.rrLo, 2) + " a " + fmt(r.rrHi, 2) : "Necesita eventos en ambos grupos");
      k("OR", r.ok ? fmt(r.or, 2) : "—", r.ok ? "IC 95 %: " + fmt(r.orLo, 2) + " a " + fmt(r.orHi, 2) : "");
      k(r.rar >= 0 ? "NNT" : "NNH", r.nnt === Infinity ? "—" : fmt(Math.ceil(r.nnt - 1e-9)), "Pacientes a tratar");
      box.appendChild(efectoSVG(r));
    }
    M.setReading(lec, lecturaEfecto(r));
  }
  calc();
}

/* ============================================================ REVISIÓN CON IA */
const RV = { fase:0 };
function fasesSVG(story, onPick){
  const n = A.fases.length, W = story ? VW(560, 340) : VW(840, 344), R = 6, fK = letra("ax-t ax-b"), lK = interl("ax-t ax-b"), fS = letra("ax-s"), lS = interl("ax-s");
  const etIA = ["La IA", "propone"], etEq = ["El equipo", "decide"], anchoEt = anchoMax(etIA.concat(etEq), "ax-t ax-b");
  const lado = anchoEt + 22 <= W*0.2; /* rótulos de los carriles a la izquierda solo si caben; si no, encima de cada carril */
  const L = lado ? anchoEt + 22 : 6, cw = (W - L - R)/n, r = Math.min(14, cw/2 - 2);
  let yIA, yEq;
  if(lado){ yIA = Math.max(48, lK + 8); yEq = yIA + Math.max(70, 2*lK + 24); }
  else { yIA = fK + 2 + 8 + r; yEq = yIA + r + 10 + fK + 8 + r; }
  const nombres = !MOB() && !story, fN = letra("fa-name"), lN = interl("fa-name");
  let filasN = null, yA = yEq + r + 8 + fN, H;
  if(nombres){ /* nombres bajo cada columna; si una palabra no cabe, se alternan en dos alturas con el doble de ancho */
    const una = A.fases.every(f=> f.nombre.split(/\s+/).every(w=> anchoTx(w, "fa-name") <= cw - 14));
    filasN = A.fases.map((f, i)=>{ const cx = L + cw*(i + 0.5); return envuelve(f.nombre, "fa-name", una ? cw - 14 : Math.min(2*cw - 14, 2*Math.min(cx, W - cx) - 4)); });
    const maxA = Math.max(...filasN.filter((x, i)=> una || i % 2 === 0).map(l=> l.length)), maxB = una ? 0 : Math.max(...filasN.filter((x, i)=> i % 2 === 1).map(l=> l.length));
    filasN.una = una; filasN.yB = yA + maxA*lN + 6; H = (una ? yA + (maxA - 1)*lN : filasN.yB + (maxB - 1)*lN) + 10;
  }
  const nota = MOB() ? "Toca cada fase para ver su detalle." : "Pasa el cursor o toca cada fase para ver su detalle.", notaL = nombres ? [] : envuelve(nota, "ax-s ax-muted", W - L);
  if(!nombres) H = yEq + r + 14 + fS + (notaL.length - 1)*lS + 10;
  const s = svgEl(W, H, "fases-svg" + (story ? " story-svg" : ""), "Las diez fases de una revisión sistemática con apoyo de IA");
  if(lado){ txs(s, L - 14, yIA - lK/2 + fK*0.35, etIA, "ax-t ax-b fa-ia-t", "end", lK); txs(s, L - 14, yEq - lK/2 + fK*0.35, etEq, "ax-t ax-b fa-eq-t", "end", lK); }
  else { tx(s, L, yIA - r - 8, etIA.join(" "), "ax-t ax-b fa-ia-t"); tx(s, L, yEq - r - 8, etEq.join(" "), "ax-t ax-b fa-eq-t"); }
  sv("line",{x1:L, x2:W-R, y1:yIA, y2:yIA, class:"fa-lane"}, s); sv("line",{x1:L, x2:W-R, y1:yEq, y2:yEq, class:"fa-lane"}, s);
  A.fases.forEach((f,i)=>{
    const cx = L + cw*(i + 0.5), g = sv("g",{class:"fa-col" + (!story && i === RV.fase ? " on" : "")}, s);
    sv("rect",{x:cx - cw/2 + 1, y:yIA - r - 6, width:cw - 2, height:(yEq - yIA) + 2*r + 12, rx:8, class:"fa-hit"}, g);
    sv("line",{x1:cx, x2:cx, y1:yIA, y2:yEq, class:"fa-link"}, g);
    sv("circle",{cx:cx, cy:yIA, r:r, class:"fa-ia"}, g); sv("circle",{cx:cx, cy:yEq, r:r, class:"fa-eq"}, g);
    const fNum = letra("fa-num")*0.35; tx(g, cx, yIA + fNum, String(f.n), "fa-num", "middle"); tx(g, cx, yEq + fNum, String(f.n), "fa-num", "middle");
    if(nombres){ const wN = anchoMax(filasN[i], "fa-name"); txs(g, Math.min(Math.max(cx, wN/2 + 2), W - wN/2 - 2), filasN.una || i % 2 === 0 ? yA : filasN.yB, filasN[i], "fa-name", "middle", lN); }
    activable(g, "Fase " + f.n + ": " + f.nombre, onPick ? ()=> onPick(i) : null);
    bindTip(g, ()=> "<h5>" + f.n + ". " + esc(f.nombre) + "</h5><p><strong>IA:</strong> " + esc(f.ia) + "</p><p><strong>Equipo:</strong> " + esc(f.humano) + "</p>");
  });
  if(!nombres) txs(s, L, yEq + r + 14 + fS, notaL, "ax-s ax-muted", "start", lS);
  return s;
}
function revision(){
  const b = $("revision");
  b.appendChild(el("p",null,["La IA acelera tareas, pero las decisiones y la responsabilidad son del equipo revisor. Estas son las diez fases, qué hace cada parte y qué se entrega."]));
  M.sub(b, "revision-fases", "Las diez fases", "Toca una fase para ver qué puede hacer la IA, qué hace el equipo, qué se entrega y qué riesgo vigilar.");
  const box = el("div",{class:"diagram-wrap fases-wrap"}), card = el("div",{class:"fase-card", "aria-live":"polite"});
  b.appendChild(M.howTo("cada columna es una fase; arriba lo que propone la IA y abajo lo que decide el equipo.")); b.appendChild(box); b.appendChild(card);
  const pick = i=>{ RV.fase = i; box.innerHTML = ""; box.appendChild(fasesSVG(false, pick)); const f = A.fases[i];
    card.innerHTML = "";
    card.appendChild(el("h4",null,["Fase " + f.n + ". " + f.nombre]));
    card.appendChild(el("div",{class:"grid2"},[
      el("article",{class:"card fa-card-ia"},[ el("h5",null,["Qué puede hacer la IA"]), el("p",null,[f.ia]) ]),
      el("article",{class:"card fa-card-eq"},[ el("h5",null,["Qué hace el equipo"]), el("p",null,[f.humano]) ]),
      el("article",{class:"card"},[ el("h5",null,["Entregable"]), el("p",null,[f.entregable]) ]),
      el("article",{class:"card fa-card-r"},[ el("h5",null,["Riesgo a vigilar"]), el("p",null,[f.riesgo]) ])
    ]));
    const nav = el("div",{class:"tools-row"});
    if(i > 0){ const p = el("button",{type:"button", class:"btn"},["← Fase " + i]); p.addEventListener("click", ()=> pick(i-1)); nav.appendChild(p); }
    if(i < A.fases.length - 1){ const nx = el("button",{type:"button", class:"btn btn-primary"},["Fase " + (i+2) + " →"]); nx.addEventListener("click", ()=> pick(i+1)); nav.appendChild(nx); }
    card.appendChild(nav);
  };
  pick(RV.fase);

  M.sub(b, "revision-practicas", "Buenas prácticas");
  b.appendChild(el("ul",{class:"bp"}, A.mejoresPracticas.map(t=> el("li",null,[t]))));

  M.sub(b, "revision-declaracion", "Registro y declaración de uso de IA", "Completa los campos, copia la declaración para la sección de métodos y guarda cada uso en el registro. Es una plantilla: revísala con tu equipo y con las normas de la revista.");
  if(window.AULA_METODO) window.AULA_METODO.registro(b, "rv");

  M.sub(b, "revision-claude", "Qué necesitas en Claude");
  b.appendChild(M.tabla(["Nombre","Tipo","Para qué","Nota"], A.herramientasClaude.map(h=> [h.nombre, h.tipo, h.paraQue, h.nota])));
  b.appendChild(el("p",{class:"muted small"},["Sobre el reporte: la declaración conjunta de Cochrane, Campbell, JBI y CEE (2025) pide supervisión humana e informar con transparencia cualquier uso de IA que sugiera juicios. PRISMA-trAIce es una propuesta de lista de verificación y no una extensión oficial de PRISMA."]));
}

/* ============================================================ CITAS, FORMATO, TEMAS Y RECURSOS */
function citas(){
  const b = $("citas");
  b.appendChild(el("div",{class:"grid2"},[
    el("article",{class:"card"},[ el("h4",null,["Mendeley en cinco pasos"]), el("ol",{class:"steps small"},[
      el("li",null,["Crea tu cuenta y descarga ", el("a",{href:"https://www.mendeley.com/download-reference-manager/windows", target:"_blank", rel:"noopener"},["Mendeley Reference Manager"]), "."]),
      el("li",null,["Instálalo y, en el menú Tools, elige Install Mendeley Cite for Microsoft Word."]),
      el("li",null,["Importa el artículo con su DOI, su PDF o el Web Importer."]),
      el("li",null,["Crea una carpeta por trabajo."]),
      el("li",null,["En Word, abre Referencias, Mendeley Cite, inserta la cita y elige el estilo Vancouver."]) ]),
      el("p",{class:"muted small"},["Para páginas web sin DOI puedes usar MyBib (abajo); revisa autor, fecha y URL antes de aceptar la cita."]) ]),
    el("article",{class:"card"},[ el("h4",null,["Estilo Vancouver"]), el("ul",null, A.vancouver.reglas.map(t=> el("li",null,[t]))),
      el("p",{class:"ex"},[A.vancouver.ejemplo]), el("h5",null,["Errores frecuentes"]), el("ul",null, A.vancouver.errores.map(t=> el("li",null,[t]))) ])
  ]));
  const V = A.vancouver;
  b.appendChild(el("div",{class:"grid2"},[
    el("article",{class:"card"},[ el("h4",null,["MyBib en Chrome"]), el("ol",{class:"steps small"}, V.mybib.map((t,i)=> el("li",null, i === 0 ? ["Agrega la extensión ", el("a",{href:"https://chromewebstore.google.com/detail/mybib-free-citation-gener/phidhnmbkbkbkbknhldmpmnacgicphkf", target:"_blank", rel:"noopener"},["MyBib"]), " a Chrome desde la tienda de Chrome."] : [t]))) ]),
    el("article",{class:"card"},[ el("h4",null,["¿Con qué identificador cito?"]), M.tabla(["Identificador","Cuándo usarlo"], V.identificadores),
      el("p",{class:"small"},["Lo importante es que cualquier lector pueda encontrar la fuente."]), el("h5",null,["Vancouver o APA"]), el("p",{class:"small"},[V.estilos]) ])
  ]));
}
function formato(){
  const b = $("formato"), KEY = "aula-ofimatica-v1", saved = store.get(KEY) || {};
  let total = 0; Object.keys(A.ofimatica).forEach(k=> total += A.ofimatica[k].length);
  const prog = el("p",{class:"progress", "aria-live":"polite"}), bar = el("div",{class:"qz-bar"},[ el("span") ]);
  const upd = ()=>{ const n = Object.keys(saved).filter(k=> saved[k]).length; prog.textContent = "Tu avance: " + n + " de " + total + " puntos cumplidos."; bar.firstChild.style.width = (100*n/total) + "%"; };
  b.appendChild(el("p",null,["Marca lo que ya cumples en tu manuscrito; el progreso queda guardado solo en este navegador."]));
  b.appendChild(prog); b.appendChild(bar);
  const grid = el("div",{class:"grid3"});
  Object.keys(A.ofimatica).forEach(k=> grid.appendChild(el("article",{class:"card ofi"},[ el("h4",null,[k]) ].concat(A.ofimatica[k].map((t,i)=>{
    const id = k + "-" + i, cb = el("input",{type:"checkbox"}); cb.checked = !!saved[id];
    cb.addEventListener("change", ()=>{ saved[id] = cb.checked; store.set(KEY, saved); upd(); });
    return el("label",{class:"chk"},[cb, el("span",null,[t])]);
  })))));
  b.appendChild(grid); upd();
}
/* ============================================================ PUBLICACIÓN DEL ARTÍCULO */
/* Fuentes verificadas: ICMJE (envío, cobros, pseudorrevistas), Think. Check. Submit., Publindex (Minciencias), SJR,
   guía de Elsevier para autores, Grudniewicz 2019, Noble 2017 y Bourne 2005 (DOI en CONTENIDO.referencias). */
function plantilla(texto, etiqueta){
  const out = el("pre",{class:"prompt-out", tabindex:"0"},[texto]), msg = el("span",{class:"muted small", role:"status"});
  const bt = el("button",{type:"button", class:"btn btn-primary"},[etiqueta]);
  bt.addEventListener("click", ()=>{ if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(()=> msg.textContent = "Copiada.", ()=> msg.textContent = "Selecciona el texto y cópialo con Ctrl+C."); else msg.textContent = "Selecciona el texto y cópialo con Ctrl+C."; });
  return [out, el("div",{class:"tools-row"},[bt, msg])];
}
function publicacion(){
  const b = $("publicacion"), add = n=> b.appendChild(n), ul = arr=> el("ul",null, arr.map(t=> el("li",null, Array.isArray(t) ? t : [t]))), ol = (arr, cls)=> el("ol",{class:cls || "steps"}, arr.map(t=> el("li",null,[t])));
  /* en pantallas angostas cada fila se apila como tarjeta y cada celda muestra el nombre de su columna */
  const tablaP = (cab, filas, cls)=>{ const w = M.tabla(cab, filas, "pub-tab " + cls); w.querySelectorAll("tbody tr").forEach(tr=> [...tr.children].forEach((c,i)=> c.setAttribute("data-label", cab[i]))); return w; };
  const ir = (id, texto)=>{ const bt = el("button",{class:"finding-link", type:"button"},[texto]); bt.addEventListener("click", ()=>{ M.openSection(id); M.scrollSoon("sec-" + id); }); return bt; };
  add(el("div",{class:"callout"},[ el("p",null,[ el("strong",null,["Ya que llegaste hasta aquí… "]), "Formulaste la pregunta, elegiste el diseño, recogiste los datos y escribiste el manuscrito. Falta el paso que convierte tu trabajo en conocimiento compartido: publicarlo. Esta sección reúne lo que conviene saber antes de someter un artículo por primera vez y lo que sirve cuando los intentos anteriores no funcionaron." ]) ]));

  M.sub(b, "publicacion-ruta", "El recorrido del manuscrito", "De elegir la revista a compartir el artículo publicado. Cada revista tiene su propio proceso; este es el recorrido general que describe la guía de Elsevier para autores.");
  add(ol([
    "Elige la revista antes de terminar de escribir: su alcance, su público y su guía para autores definen el formato del manuscrito.",
    "Prepara el manuscrito según la guía para autores: estructura, extensión, resumen, estilo de referencias, figuras y declaraciones.",
    "Somételo en la plataforma de la revista con la carta de presentación y los formularios de autoría, conflictos de interés y uso de IA.",
    "Revisión editorial inicial: el editor decide si el trabajo encaja en la revista y si tiene la calidad suficiente. Aquí puede rechazarse sin enviarlo a pares.",
    "Revisión por pares: por lo general, dos o tres expertos evalúan el manuscrito y emiten sus comentarios.",
    "Decisión del editor: aceptar, pedir cambios, rechazar o proponer la transferencia a otra revista de la misma editorial.",
    "Respuesta y nuevo envío: carta de respuesta punto por punto y manuscrito con los cambios señalados. Es común que haya más de una ronda.",
    "Pruebas de imprenta y publicación: revísalas con cuidado, porque después solo se corrige con una fe de erratas.",
    "Difunde el artículo según su licencia y sigue quién lo cita." ]));
  add(tablaP(["Decisión","Qué significa","Qué hacer"], [
    ["Aceptación sin cambios","Es poco frecuente en el primer envío.","Revisa las pruebas de imprenta."],
    ["Revisión menor","El manuscrito está cerca de ser aceptado.","Responde cada punto y reenvía dentro del plazo."],
    ["Revisión mayor","Hay interés, pero también problemas importantes.","Tómala como una oportunidad: responde todo, con análisis nuevos si los piden, o argumenta con respeto cuando no estés de acuerdo."],
    ["Rechazo sin revisión","El editor considera que el trabajo no encaja en el alcance o no es prioritario para la revista.","No es un juicio sobre toda tu investigación: revisa el alcance y elige otra revista."],
    ["Rechazo tras la revisión","Los revisores encontraron problemas que la revista no considera resolubles.","Usa los comentarios para mejorar el manuscrito antes de someterlo a otra revista."],
    ["Transferencia","La editorial sugiere otra de sus revistas.","Revisa el alcance, la indexación y los cobros de esa revista antes de aceptar."] ], "pub-decisiones"));

  M.sub(b, "publicacion-revista", "¿Dónde publicar? Índices de calidad", "Alcance, público e indicadores: qué mide cada uno y qué no.");
  add(el("p",null,["La revista adecuada es la que publica trabajos como el tuyo y la que lee el público al que te diriges. Antes de mirar indicadores, lee el alcance de la revista (aims and scope), su guía para autores y varios de sus artículos recientes: si no encuentras estudios parecidos al tuyo, probablemente no es la revista."]));
  add(tablaP(["Indicador","Quién lo calcula","Qué mide","Cuidado"], [
    ["Factor de impacto (JIF)","Clarivate, en Journal Citation Reports (Web of Science)","Las citas que reciben en un año los artículos publicados por la revista en los dos años anteriores, divididas por el número de artículos citables de esos dos años.","Describe a la revista, no a tu artículo, y varía mucho entre disciplinas."],
    ["CiteScore","Elsevier, con datos de Scopus","Las citas de una ventana de cuatro años divididas por los documentos publicados en esos mismos cuatro años.","Cuenta más tipos de documentos que el factor de impacto; no son intercambiables."],
    ["SJR (SCImago Journal Rank)","SCImago, con datos de Scopus","Las citas de tres años, ponderadas según la revista que cita, divididas por los documentos citables.","Compáralo solo dentro de la misma categoría temática."],
    ["Cuartil (Q1 a Q4)","JCR o SJR, por categoría temática","La posición de la revista en su categoría: Q1 es el 25 % superior y Q4, el 25 % inferior.","Una revista puede ser Q1 en una categoría y Q2 en otra."],
    ["Índice h de la revista","SJR, entre otros","El número h de artículos de la revista que tienen al menos h citas cada uno.","Crece con la antigüedad de la revista."] ], "pub-indicadores"));
  add(el("p",{class:"callout"},[ el("strong",null,["Un indicador no reemplaza la lectura. "]), "La Declaración de San Francisco sobre la evaluación de la investigación (DORA) recomienda evaluar cada trabajo por sus propios méritos y no por el factor de impacto de la revista donde se publicó." ]));
  add(el("h4",null,["Publindex: las categorías de revistas en Colombia"]));
  add(el("p",null,["Publindex, de Minciencias, clasifica las revistas para la evaluación de la producción científica en el país. Tiene dos listas que conviene no confundir:"]));
  add(ul([
    [ el("strong",null,["Revistas nacionales: "]), "el Índice Bibliográfico Nacional las clasifica en A1, A2, B y C. Las «reconocidas – no clasificadas» cumplen los requisitos editoriales mínimos, pero no los indicadores de impacto. La clasificación vigente resultó de la convocatoria 977 (Publindex 2026) y rige hasta la siguiente convocatoria. ", el("a",{href:"https://scienti.minciencias.gov.co/publindex/#/revistasPublindex/clasificacion", target:"_blank", rel:"noopener"},["Consulta la clasificación"]), "." ],
    [ el("strong",null,["Revistas extranjeras (homologación): "]), "se clasifican según su cuartil en JCR o en SJR. No se homologan series de libros, memorias de congresos ni títulos cancelados o descontinuados. ", el("a",{href:"https://scienti.minciencias.gov.co/publindex/#/revistasHomologadas/buscador", target:"_blank", rel:"noopener"},["Busca una revista homologada"]), "." ] ]));
  add(tablaP(["Categoría","Revista extranjera homologada"], [
    ["A1","Q1 en JCR o en SJR"], ["A2","Q2"], ["B","Q3"], ["C","Q4, o indexada en Index Medicus, PsycINFO o Arts & Humanities Citation Index"] ], "pub-publindex"));
  add(el("p",{class:"callout callout-warn"},[ el("strong",null,["Estar en una lista no certifica las prácticas editoriales. "]), "Minciencias aclara que la homologación no valida los criterios editoriales ni el sitio web de cada revista. Verificar que envías el manuscrito al sitio oficial es responsabilidad de los autores." ]));

  M.sub(b, "publicacion-depredadoras", "Revistas depredadoras y secuestradas", "Cómo reconocerlas antes de enviarles tu trabajo.");
  add(el("p",null,["Un consenso internacional (Grudniewicz y colaboradores, 2019) define las revistas depredadoras como entidades que anteponen su propio interés al de la ciencia. Se caracterizan por información falsa o engañosa, prácticas editoriales alejadas de las buenas prácticas, falta de transparencia o invitaciones agresivas e indiscriminadas a publicar."]));
  add(el("p",null,["El ICMJE las llama también pseudorrevistas: aceptan casi todo lo que reciben, cobran por publicar (a menudo lo informan después de aceptar el artículo), dicen hacer revisión por pares sin hacerla, usan nombres parecidos a los de revistas reconocidas y pueden afirmar, sin serlo, que siguen al ICMJE o a COPE. Quien somete es responsable de evaluar la revista; la WAME publica criterios para identificarlas."]));
  add(el("div",{class:"grid2"},[
    el("article",{class:"card"},[ el("h4",null,["Señales de alerta"]), ul([
      "Te invitan por correo a publicar, con elogios genéricos y plazos muy cortos.",
      "Prometen aceptación o revisión por pares en pocos días.",
      "No dicen con claridad cuánto cobran, cuándo ni en qué moneda.",
      "El nombre imita al de una revista reconocida, o el sitio tiene errores, datos de contacto incompletos o un comité editorial que no puedes verificar.",
      "Anuncian un factor de impacto o una indexación que no aparece en la fuente oficial (JCR, Scopus, SJR, DOAJ o Publindex)." ]) ]),
    el("article",{class:"card"},[ el("h4",null,["Revistas secuestradas"]),
      el("p",null,["Una revista secuestrada es un sitio web falso que copia el nombre, el ISSN o el diseño de una revista legítima para cobrar a los autores. La revista real existe y puede estar bien indexada: el problema es el sitio."]),
      el("p",null,["Llega al sitio oficial desde la base de indexación (Scopus, SJR, DOAJ o el portal de la editorial), nunca desde un enlace en un correo, y consulta el Hijacked Journal Checker de Retraction Watch."]) ]) ]));
  const RV_KEY = "aula-revista-v1", rv = store.get(RV_KEY) || {};
  const RV = [
    "Tú o tus colegas conocen la revista y han leído artículos suyos.",
    "El nombre es único y coincide con su ISSN en el portal del ISSN.",
    "La editorial se identifica con su nombre y datos de contacto verificables.",
    "La revista explica cómo es su revisión por pares y no garantiza la aceptación ni tiempos muy cortos.",
    "Sus artículos están indexados o archivados en servicios reconocidos y tienen un identificador persistente, como el DOI.",
    "Los cobros (cuánto, cuándo, en qué moneda y si hay exenciones) están publicados antes del envío.",
    "Tiene guía para autores y una política clara de licencias y derechos de autor.",
    "Tiene una política de conflictos de interés para autores, editores y revisores.",
    "Si es de acceso abierto, aparece en DOAJ; si dice ser miembro de COPE, lo confirmaste en el sitio de COPE.",
    "Llegaste al sitio de envío desde Scopus, SJR, DOAJ, Publindex o la editorial, no desde un correo." ];
  const rvMsg = el("p",{class:"progress", "aria-live":"polite"}), rvBar = el("div",{class:"qz-bar"},[ el("span") ]);
  const rvUpd = ()=>{ const n = RV.filter((t,i)=> rv[i]).length; rvMsg.textContent = n + " de " + RV.length + " puntos verificados." + (n < RV.length ? " Si alguno queda sin marcar, averigua más o consulta con tu tutor antes de someter." : " La revista pasa la lista; aun así, confirma que su alcance encaja con tu trabajo."); rvBar.firstChild.style.width = (100*n/RV.length) + "%"; };
  const rvCards = RV.map((t,i)=>{ const cb = el("input",{type:"checkbox"}); cb.checked = !!rv[i]; cb.addEventListener("change", ()=>{ rv[i] = cb.checked; store.set(RV_KEY, rv); rvUpd(); }); return el("label",{class:"chk"},[cb, el("span",null,[t])]); });
  const rvReset = el("button",{type:"button", class:"btn"},["Empezar con otra revista"]);
  rvReset.addEventListener("click", ()=>{ RV.forEach((t,i)=>{ rv[i] = false; rvCards[i].querySelector("input").checked = false; }); store.set(RV_KEY, rv); rvUpd(); });
  add(el("article",{class:"card ofi"},[ el("h4",null,["¿Es confiable tu revista candidata?"]), el("p",{class:"small"},["Lista adaptada de Think. Check. Submit. Tus respuestas quedan guardadas solo en este navegador."]), rvMsg, rvBar ].concat(rvCards, [ el("div",{class:"tools-row"},[rvReset]) ])));
  rvUpd();

  M.sub(b, "publicacion-acceso", "Acceso abierto, APC y otros cobros", "Quién paga, quién lee y qué derechos conservas.");
  add(tablaP(["Modelo","Quién lee","Quién paga","Qué revisar"], [
    ["Suscripción","Quien tiene suscripción o paga por el artículo.","Los lectores o las bibliotecas; el autor suele no pagar.","Si puedes depositar una versión del artículo en un repositorio."],
    ["Acceso abierto oro","Cualquier persona, gratis.","Con frecuencia el autor, mediante el APC.","Monto, moneda, exenciones y licencia (por ejemplo, CC BY)."],
    ["Híbrido","Cualquier persona, solo si el autor pagó la apertura.","El autor paga el APC de ese artículo; el resto de la revista sigue por suscripción.","Que pagar no sea un requisito para publicar."],
    ["Diamante","Cualquier persona, gratis.","Ni el autor ni el lector; la financian instituciones o sociedades científicas.","Muchas revistas de SciELO y Redalyc no cobran al autor; confírmalo en la página de cada revista."],
    ["Verde (autoarchivo)","Cualquier persona, en un repositorio.","Nadie paga por el depósito.","Qué versión permite depositar la revista y con qué embargo; consúltalo en Open policy finder."] ], "pub-acceso"));
  add(el("div",{class:"grid2"},[
    el("article",{class:"card"},[ el("h4",null,["Los cobros que puedes encontrar"]), ul([
      "APC (cargo por procesamiento del artículo): se paga cuando el artículo es aceptado, para publicarlo en acceso abierto.",
      "Cargo por envío: algunas revistas cobran por evaluar el manuscrito, aunque luego lo rechacen.",
      "Cargos por página, por figuras en color o por material adicional, más frecuentes en revistas de suscripción.",
      "Exenciones y descuentos: algunas editoriales los ofrecen según el país de los autores o por solicitud. Pídelos antes de someter, no después de la aceptación.",
      "Acuerdos institucionales: pregunta en la biblioteca de tu institución si hay acuerdos con editoriales que cubran el APC." ]) ]),
    el("article",{class:"card"},[ el("h4",null,["Antes de pagar"]),
      el("p",null,["El ICMJE pide que las revistas publiquen sus cobros en un lugar fácil de encontrar antes del envío. Un cobro que aparece solo después de la aceptación es una señal de alerta."]),
      el("p",null,["Pagar no compra calidad: un APC alto no garantiza una buena revista, y una revista que no cobra puede ser excelente. Incluye el costo de publicación en el presupuesto del proyecto desde el protocolo."]) ]) ]));

  M.sub(b, "publicacion-carta", "La carta de presentación", "Lo que el editor necesita saber, en una página.");
  add(el("p",null,["La carta de presentación (o el formulario de envío) acompaña al manuscrito. Según el ICMJE, debe incluir:"]));
  add(ul([
    "Una declaración sobre envíos o informes previos del mismo trabajo que pudieran considerarse publicación redundante.",
    "Las relaciones financieras o de otro tipo que puedan generar conflicto de interés, si no van en el manuscrito o en un formulario aparte.",
    "Una declaración de autoría: todos los autores leyeron y aprobaron el manuscrito y cumplen los criterios de autoría.",
    "Los datos de contacto del autor de correspondencia.",
    "Cualquier preocupación que se haya planteado sobre la conducción del estudio y el tipo de artículo que se somete.",
    "Si el manuscrito fue rechazado en otra revista, puede ayudar adjuntar los comentarios previos y tus respuestas." ]));
  add(el("p",null,["Agrega, en dos o tres frases, qué pregunta respondes, qué encontraste y por qué les interesa a los lectores de esa revista. Escríbela en el idioma de la revista y dirígela al editor por su nombre cuando lo conozcas. Para declarar el uso de IA, revisa ", ir("ia-ajuste", "la IA como revisora, no como autora"), "."]));
  plantilla([
    "[Ciudad], [fecha]",
    "",
    "Dr(a). [nombre del editor o editora]",
    "Editor(a) jefe, [nombre de la revista]",
    "",
    "Estimado(a) Dr(a). [apellido]:",
    "",
    "Le presentamos el manuscrito «[título]», un [tipo de artículo según la guía para autores], para su consideración en [revista].",
    "",
    "[Una o dos frases: la pregunta y por qué importa.] [Una frase: el hallazgo principal, con su cifra clave.] [Una frase: por qué encaja en el alcance de la revista y a qué lectores les sirve.]",
    "",
    "Declaramos que:",
    "- El manuscrito es original, no se ha publicado y no está en evaluación en otra revista. [Si hay un preprint o un resumen presentado en un congreso, indíquelo.]",
    "- Todos los autores leímos y aprobamos la versión enviada y cumplimos los criterios de autoría del ICMJE.",
    "- [Conflictos de interés, o «Los autores declaramos no tener conflictos de interés».]",
    "- [Fuente de financiación.]",
    "- [Aprobación del comité de ética y registro del estudio, si aplica.]",
    "- [Uso de herramientas de IA y para qué, si aplica.]",
    "",
    "Autor(a) de correspondencia: [nombre, afiliación y correo].",
    "",
    "Cordialmente,",
    "[Nombre]" ].join("\n"), "Copiar la plantilla").forEach(add);

  M.sub(b, "publicacion-respuesta", "La respuesta a los revisores", "La carta de respuesta (rebuttal letter): diez reglas para responder punto por punto.");
  add(el("p",null,["Una revisión mayor no es un rechazo: es una invitación a mejorar. La carta de respuesta acompaña al manuscrito corregido y debe permitir que el editor y los revisores verifiquen cada cambio sin tener que buscarlo. Estas reglas resumen las de Noble (2017):"]));
  add(ol([
    "Empieza con un resumen breve de los cambios principales y luego copia todos los comentarios, sin omitir ninguno.",
    "Sé cortés: agradece el tiempo de los revisores, aunque algún comentario te parezca injusto.",
    "Asume la responsabilidad: si el revisor no entendió algo, probablemente el texto no era claro.",
    "Haz que la respuesta se entienda sola: cita el texto nuevo en lugar de escribir solo «se corrigió».",
    "Responde a cada punto, incluidos los que decides no cambiar.",
    "Usa la tipografía para orientar: numera los comentarios y distingue con formato el comentario, tu respuesta y el texto nuevo.",
    "Empieza cada respuesta con una contestación directa (sí, no o hecho) y después explica.",
    "Cuando sea posible, haz lo que pide el revisor; si no estás de acuerdo, argumenta con datos, referencias y respeto.",
    "Di con exactitud qué cambiaste y dónde (página y líneas).",
    "Si hace falta, escríbela dos veces: una para desahogarte y otra, la que envías." ]));
  add(tablaP(["Comentario","Respuesta","Cambio en el manuscrito"], [
    ["R1.1 «No se justifica el tamaño de la muestra.»","Gracias por la observación. Agregamos el cálculo con sus supuestos.","Métodos, página 6, líneas 112 a 118: «Se calculó una muestra de…»"],
    ["R2.3 «Falta un análisis de sensibilidad.»","Hecho. Repetimos el análisis excluyendo los estudios con alto riesgo de sesgo; la conclusión no cambia.","Resultados, página 9, líneas 201 a 206, y tabla suplementaria 4."] ], "pub-respuesta"));
  plantilla([
    "Respuesta a los revisores. Manuscrito [número]: «[título]»",
    "",
    "Agradecemos al editor y a los revisores sus comentarios. Los cambios principales son: [dos o tres frases]. A continuación respondemos cada comentario; los cambios están resaltados en el manuscrito.",
    "",
    "Revisor 1",
    "Comentario 1.1: [copia textual del comentario]",
    "Respuesta: [sí, no o hecho, y por qué]",
    "Cambio: [página y líneas] «[texto nuevo]»",
    "",
    "Comentario 1.2: …" ].join("\n"), "Copiar la plantilla").forEach(add);

  M.sub(b, "publicacion-rechazo", "Si te rechazan", "Qué hacer después de uno o de varios intentos fallidos.");
  add(el("p",null,["El rechazo es parte normal de publicar y casi todos los autores lo viven (Bourne, 2005). Lo que cambia el resultado es qué haces con él:"]));
  add(ol([
    "Lee la carta y los comentarios, déjalos reposar un día y luego clasifícalos: alcance, método, análisis, redacción o formato.",
    "Si fue un rechazo sin revisión, casi siempre se debe al alcance o a la prioridad de la revista: busca una cuyo alcance y artículos recientes se parezcan a tu trabajo.",
    "Si hubo revisión por pares, corrige lo que señalaron los revisores antes de someter a otra revista; es posible que el nuevo revisor piense igual.",
    "Ajusta el manuscrito a la guía para autores de la nueva revista: extensión, resumen, referencias y figuras.",
    "Si la editorial te ofrece la transferencia, valórala: puede ahorrar tiempo, pero revisa el alcance y los cobros de la otra revista.",
    "Somete a una sola revista a la vez: el ICMJE pide no enviar el mismo manuscrito a dos revistas al mismo tiempo.",
    "Si la política de la revista lo permite, considera publicar un preprint para que el trabajo sea visible mientras se evalúa.",
    "Pide a un colega con experiencia que lea el manuscrito como lo haría un revisor, y acepta invitaciones a revisar: es una de las mejores escuelas para escribir.",
    "No resuelvas la frustración en una revista depredadora: lo que se publica ahí cuenta como publicado, ya no podrás llevarlo a una revista seria y puede quedar poco visible." ]));
  add(el("p",{class:"callout"},[ el("strong",null,["Las reglas de Bourne, en una línea. "]), "Lee mucho, sé objetivo con tu propio trabajo, aprende a vivir con el rechazo, empieza a escribir desde que tienes la idea, decide pronto dónde publicar y recuerda que la calidad lo es todo." ]));
  add(el("p",{class:"callout"},[ el("strong",null,["Cierre del recorrido. "]), "Con esta sección se completa el ciclo del aula: de una duda clínica a una pregunta, de la pregunta a un protocolo, del protocolo a los datos y de los datos a un artículo que otros pueden leer, criticar y usar." ]));
}
function temas(){
  const b = $("temas");
  b.appendChild(el("p",null,["Cada tema indica la competencia que desarrolla y sus fuentes. Filtra por palabra clave."]));
  const inp = el("input",{type:"search", id:"filtro-temas", placeholder:"Filtrar: PRISMA, Mendeley, GRADE…"}), host = el("div");
  b.appendChild(el("label",{class:"field", for:"filtro-temas"},[ el("span",null,["Filtrar temas"]), inp ])); b.appendChild(host);
  const pinta = ()=>{
    const q = sinTildes(inp.value);
    const filas = A.contenidos.filter(c=> sinTildes(c.tema + " " + c.competencia + " " + c.fuentes.map(f=> f.t).join(" ")).indexOf(q) !== -1)
      .map(c=> [c.tema, c.competencia, el("ul",{class:"src-list"}, c.fuentes.map(f=> el("li",null,[ el("a",{href:f.u, target:"_blank", rel:"noopener"},[f.t]) ])))]);
    host.innerHTML = "";
    host.appendChild(filas.length ? M.tabla(["Tema","Competencia a desarrollar","Fuentes"], filas, "temas-tab") : el("p",{class:"muted"},["Sin resultados para ese filtro."]));
  };
  inp.addEventListener("input", pinta); pinta();
}
function recursos(){
  const b = $("recursos");
  b.appendChild(el("div",{class:"grid3"}, A.recursos.map(r=> el("article",{class:"card rec"},[ el("h4",null,[ el("a",{href:r.u, target:"_blank", rel:"noopener"},[r.t]) ]), el("p",null,[r.d]) ]))));
}

/* ============================================================ RUTA R1 Y R2: PREGUNTA, TÍTULO Y OBJETIVOS */
const PQ_KEY = "aula-ic-pregunta";
const PQ = (function(){ try{ return JSON.parse(localStorage.getItem(PQ_KEY) || "null") || { tipo:"efecto", v:{} }; }catch(e){ return { tipo:"efecto", v:{} }; } })();
const guardaPQ = ()=>{ try{ localStorage.setItem(PQ_KEY, JSON.stringify(PQ)); }catch(e){} };
const TIPOS_PQ = {
  efecto: { label:"Efecto de una intervención (PICO)", campos:[ ["P","Población","adultos con insuficiencia cardíaca"], ["I","Intervención o exposición","un iSGLT2"], ["C","Comparador","placebo"], ["O","Desenlace","la hospitalización por insuficiencia cardíaca"] ],
    arma: v=> ({ pregunta:"En " + v.P + ", ¿" + v.I + ", comparado con " + v.C + ", modifica " + v.O + "?",
      titulo:"Efecto de " + v.I + " frente a " + v.C + " sobre " + v.O + " en " + v.P,
      general:"Comparar " + v.O + " en " + v.P + " tratados con " + v.I + " frente a " + v.C + ".",
      especificos:["Describir las características clínicas y sociodemográficas de " + v.P + " incluidos en el estudio.", "Estimar la frecuencia de " + v.O + " en cada grupo.", "Estimar el efecto de " + v.I + " sobre " + v.O + " con su intervalo de confianza del 95 %."],
      diseno:"Si los investigadores pueden asignar la intervención al azar, el diseño es un ensayo clínico aleatorizado (CONSORT 2025 y RoB 2). Si solo se observa quién la recibe, es una cohorte (STROBE).", seccion:"diseno" }) },
  frecuencia: { label:"Frecuencia de una condición", campos:[ ["X","Condición","la enfermedad renal crónica"], ["P","Población","adultos con diabetes tipo 2"], ["L","Lugar","la consulta externa de medicina interna"], ["T","Periodo","2025"] ],
    arma: v=> ({ pregunta:"¿Cuál es la prevalencia de " + v.X + " en " + v.P + " de " + v.L + " durante " + v.T + "?",
      titulo:"Prevalencia de " + v.X + " en " + v.P + " de " + v.L + ", " + v.T,
      general:"Estimar la prevalencia de " + v.X + " en " + v.P + " de " + v.L + " durante " + v.T + ".",
      especificos:["Describir las características clínicas y sociodemográficas de " + v.P + ".", "Estimar la prevalencia de " + v.X + " por sexo y grupo de edad.", "Explorar los factores asociados con " + v.X + "."],
      diseno:"Es un estudio transversal (STROBE). El tamaño de la muestra se calcula con la calculadora de estimación de frecuencias.", seccion:"muestra" }) },
  alcance: { label:"Revisión de alcance (PCC)", campos:[ ["P","Población","adultos con insuficiencia cardíaca"], ["K","Concepto","los factores sociodemográficos asociados con la rehospitalización"], ["X","Contexto","una ciudad de Colombia"] ],
    arma: v=> ({ pregunta:"¿Qué evidencia existe sobre " + v.K + " en " + v.P + " en " + v.X + "?",
      titulo:v.K.charAt(0).toUpperCase() + v.K.slice(1) + " en " + v.P + " en " + v.X + ": revisión de alcance",
      general:"Mapear la evidencia disponible sobre " + v.K + " en " + v.P + " en " + v.X + ".",
      especificos:["Identificar los tipos de estudio que abordan " + v.K + ".", "Describir las características de " + v.P + " incluidos en esos estudios.", "Identificar los vacíos de conocimiento que orienten investigaciones futuras."],
      diseno:"Es una revisión de alcance con el esquema PCC de JBI; no lleva metanálisis.", seccion:"revision" }) }
};
function pregunta(){
  const b = $("pregunta");
  b.appendChild(el("p",null,["Escribe los elementos de tu pregunta y el aula arma la pregunta, un título y los objetivos. Es una plantilla para empezar: ajusta la redacción con tu tutor. Lo que escribes queda guardado solo en este navegador, así que sirve para la tarea del 4 de diciembre."]));
  b.appendChild(M.chips(Object.keys(TIPOS_PQ).map(k=> ({ id:k, label:TIPOS_PQ[k].label })), PQ.tipo, id=>{ PQ.tipo = id; guardaPQ(); arma(); }, "Tipo de pregunta"));
  const form = el("div",{class:"pq-form"}), out = el("div",{class:"pq-out", "aria-live":"polite"});
  b.appendChild(form); b.appendChild(out);
  b.appendChild(el("p",{class:"callout"},[ el("strong",null,["El problema del «ya que». "]), "Al presentar un proyecto es común oír «y ya que va a hacer esto, mida también aquello». Cada «ya que» amplía el alcance, y la lista de lo que se quiere saber no tiene fin. PICO y PCC sirven para delimitar: lo que no responde a la pregunta queda para otro estudio. PICO se usa para preguntas de efecto (con intervención y comparador); PCC, para revisiones de alcance que mapean lo que se sabe de un concepto en una población y un contexto, sin comparar intervenciones." ]));
  b.appendChild(el("p",{class:"muted small"},["Los objetivos empiezan con un verbo en infinitivo que se pueda verificar: describir, estimar, comparar, determinar o evaluar. Evita «conocer» o «entender», que no se pueden medir. Plantilla del autor del aula."]));
  function arma(){
    const T = TIPOS_PQ[PQ.tipo]; form.innerHTML = "";
    T.campos.forEach(c=>{ const id = "pq-" + PQ.tipo + "-" + c[0], i = el("input",{type:"text", id:id, placeholder:"Ej.: " + c[2], value:(PQ.v[PQ.tipo + c[0]] || "")});
      i.addEventListener("input", ()=>{ PQ.v[PQ.tipo + c[0]] = i.value; guardaPQ(); resultado(); });
      form.appendChild(el("label",{for:id},[ el("span",{class:"m-sym"},[c[0]]), " " + c[1], i ])); });
    resultado();
  }
  function resultado(){
    const T = TIPOS_PQ[PQ.tipo], v = {}, faltan = [];
    T.campos.forEach(c=>{ const t = (PQ.v[PQ.tipo + c[0]] || "").trim(); if(!t) faltan.push(c[1].toLowerCase()); v[c[0]] = t || c[2]; });
    const r = T.arma(v); out.innerHTML = "";
    if(faltan.length) out.appendChild(el("p",{class:"muted"},[(faltan.length === T.campos.length ? "Así queda con el ejemplo. " : "Falta: " + faltan.join(", ") + ". Mientras tanto se usa el ejemplo. ")]));
    const bloque = (k, t)=> out.appendChild(el("div",{class:"pq-b"},[ el("span",{class:"pq-k"},[k]), el("p",null,[t]) ]));
    bloque("Pregunta", r.pregunta); bloque("Título", r.titulo); bloque("Objetivo general", r.general);
    out.appendChild(el("div",{class:"pq-b"},[ el("span",{class:"pq-k"},["Objetivos específicos"]), el("ol",null, r.especificos.map(e=> el("li",null,[e]))) ]));
    const ir = el("button",{type:"button", class:"btn btn-sm"},["Ir a la sección"]); ir.addEventListener("click", ()=> irA(r.seccion));
    out.appendChild(el("div",{class:"pq-b"},[ el("span",{class:"pq-k"},["Diseño probable"]), el("p",null,[r.diseno + " "]), ir ]));
    const copiar = el("button",{type:"button", class:"btn btn-primary"},["Copiar todo"]), msg = el("span",{class:"muted small", role:"status"});
    copiar.addEventListener("click", ()=>{ const t = "Pregunta: " + r.pregunta + "\nTítulo: " + r.titulo + "\nObjetivo general: " + r.general + "\nObjetivos específicos:\n" + r.especificos.map((e,i)=> (i+1) + ". " + e).join("\n");
      if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(()=> msg.textContent = "Copiado.", ()=> msg.textContent = "Selecciona el texto y cópialo con Ctrl+C."); else msg.textContent = "Selecciona el texto y cópialo con Ctrl+C."; });
    out.appendChild(el("div",{class:"tools-row"},[copiar, msg]));
  }
  arma();
}

/* ============================================================ RUTA R1: VARIABLES Y ESTADÍSTICA DESCRIPTIVA EN EXCEL */
const TIPO_VAR = {
  continua: { t:"Cuantitativa continua", escala:"De intervalo o de razón", ej:"Hemoglobina (g/dL), presión arterial sistólica, creatinina sérica.", describe:"Media y desviación estándar si la distribución es simétrica; mediana y rango intercuartílico si es asimétrica.", grafico:"Histograma o diagrama de caja.", excel:"=PROMEDIO(A2:A101), =DESVEST.M(A2:A101), =MEDIANA(A2:A101), =CUARTIL.INC(A2:A101;1) y =CUARTIL.INC(A2:A101;3)" },
  discreta: { t:"Cuantitativa discreta", escala:"De razón", ej:"Número de hospitalizaciones en el año, número de fármacos que recibe.", describe:"Mediana y rango intercuartílico; media y desviación estándar si hay muchos valores posibles y la distribución es simétrica.", grafico:"Barras (pocos valores) o histograma (muchos valores).", excel:"=MEDIANA(A2:A101), =CUARTIL.INC(A2:A101;1), =CONTAR.SI(A2:A101;0)" },
  ordinal: { t:"Cualitativa ordinal", escala:"Ordinal", ej:"Clase funcional NYHA I a IV, estadio de la enfermedad renal crónica.", describe:"Frecuencias y porcentajes de cada categoría, en su orden; puede agregarse la mediana.", grafico:"Barras con las categorías en su orden natural.", excel:"=CONTAR.SI(A2:A101;\"III\") y su porcentaje: =CONTAR.SI(A2:A101;\"III\")/CONTARA(A2:A101)" },
  dicotomica: { t:"Cualitativa nominal dicotómica", escala:"Nominal", ej:"Diabetes (sí o no), muerte a 30 días, sexo.", describe:"Frecuencia y porcentaje; si interesa la proporción, con su intervalo de confianza.", grafico:"Barras (o el porcentaje escrito, si es un solo dato).", excel:"=CONTAR.SI(A2:A101;\"Sí\")/CONTARA(A2:A101)" },
  nominal: { t:"Cualitativa nominal", escala:"Nominal", ej:"Grupo sanguíneo, régimen de afiliación, servicio de ingreso.", describe:"Frecuencias y porcentajes de cada categoría.", grafico:"Barras ordenadas de mayor a menor; evita el gráfico de pastel cuando hay muchas categorías.", excel:"=CONTAR.SI(A2:A101;\"O+\") o una tabla dinámica" }
};
const ARBOL_VAR = {
  q1: { p:"¿Los valores son números que resultan de contar o de medir?", o:[["Sí","q2"],["No, son categorías","q3"]] },
  q2: { p:"¿Puede tomar valores intermedios, con decimales?", o:[["Sí","continua"],["No, solo enteros","discreta"]] },
  q3: { p:"¿Las categorías tienen un orden natural?", o:[["Sí","ordinal"],["No","q4"]] },
  q4: { p:"¿Tiene solo dos categorías?", o:[["Sí","dicotomica"],["No, tres o más","nominal"]] }
};
const VA = { nodo:"q1", ruta:[], datos:"34\n41\n45\n47\n52\n53\n55\n58\n59\n61\n62\n63\n65\n66\n68\n70\n72\n75\n79\n88", nombre:"Edad", unidad:"años" };
function cuartilInc(s, p){ const h = (s.length - 1)*p, lo = Math.floor(h); return lo + 1 < s.length ? s[lo] + (h - lo)*(s[lo + 1] - s[lo]) : s[lo]; }
function descriptiva(xs){
  const s = xs.slice().sort((a,b)=> a - b), n = s.length, media = s.reduce((a,b)=> a + b, 0)/n;
  const de = n > 1 ? Math.sqrt(s.reduce((a,x)=> a + (x - media)*(x - media), 0)/(n - 1)) : 0;
  return { n, media, de, mediana:cuartilInc(s, 0.5), q1:cuartilInc(s, 0.25), q3:cuartilInc(s, 0.75), min:s[0], max:s[n-1], s };
}
function leeNumeros(t){ return String(t).split(/[\s;]+/).map(x=> x.trim()).filter(Boolean).map(x=> Number(x.replace(",", "."))); }
function histogramaSVG(d, nombre, unidad){
  const W = VW(780, 344), H = VW(300, 280), fS = letra("ax-s"), lS = interl("ax-s"), fB = letra("ax-s ax-b"), R = 14;
  const k = Math.max(1, Math.ceil(Math.log2(d.n) + 1)), ancho = (d.max - d.min)/k || 1, cuentas = new Array(k).fill(0);
  d.s.forEach(x=>{ let i = Math.floor((x - d.min)/ancho); if(i >= k) i = k - 1; cuentas[i]++; });
  const ymax = M.niceMax(Math.max(...cuentas)), tk = M.ticks(ymax), L = Math.max(VW(52, 40), anchoMax(tk.map(t=> fmt(t)), "ax-s") + 14);
  /* arriba: título del eje y una fila para la media y otra para la mediana; abajo: valores y nombre de la variable */
  const tituloY = fB + 2, mediaY = tituloY + lS + 2, medianaY = mediaY + lS, T = medianaY + fS*0.75 + 8, B = Math.round(1.5*fS) + 4 + lS + 8;
  const sx = x=> L + (W - L - R)*(x - d.min)/(ancho*k), sy = y=> T + (H - T - B)*(1 - y/ymax);
  const s = svgEl(W, H, "hist-svg", "Histograma de " + nombre);
  tk.forEach(t=>{ sv("line",{x1:L, x2:W-R, y1:sy(t), y2:sy(t), class:"grid-l"}, s); tx(s, L - 8, sy(t) + fS*0.35, fmt(t), "ax-s", "end"); });
  cuentas.forEach((c,i)=>{ const a = d.min + i*ancho, b2 = a + ancho, g = sv("g",{class:"hist-b"}, s);
    sv("rect",{x:sx(a) + 1, y:sy(c), width:Math.max(1, sx(b2) - sx(a) - 2), height:sy(0) - sy(c)}, g);
    const lab = fN(a) + " a " + fN(b2) + (i === k - 1 ? " (incluido)" : "");
    activable(g, lab + ": " + c + " datos"); bindTip(g, ()=> "<h5>" + esc(lab) + " " + esc(unidad) + "</h5><p><strong>" + c + "</strong> de " + d.n + " datos (" + pct(c/d.n) + ")</p>"); });
  const wX = anchoMax(Array.from({length:k + 1}, (x, i)=> fN(d.min + i*ancho)), "ax-s"), paso = Math.max(1, Math.ceil((wX + 10)/((W - L - R)/k)));
  for(let i=0;i<=k;i+=paso) tx(s, sx(d.min + i*ancho), H - B + Math.round(1.5*fS) + 2, fN(d.min + i*ancho), "ax-s", "middle");
  txs(s, (L + W - R)/2, H - 8, [nombre + (unidad ? " (" + unidad + ")" : "")], "ax-s ax-b", "middle", lS);
  tx(s, 4, tituloY, "Número de datos", "ax-s ax-b");
  sv("line",{x1:L, x2:W-R, y1:sy(0), y2:sy(0), class:"axis-l"}, s);
  [["Media", d.media, "hist-media", mediaY], ["Mediana", d.mediana, "hist-mediana", medianaY]].forEach(m=>{
    const x = sx(m[1]), et = m[0] + " " + fN(m[1]), w = anchoTx(et, "ax-s ax-b"); sv("line",{x1:x, x2:x, y1:m[3] + 4, y2:sy(0), class:m[2]}, s);
    const izq = x - 5 - w >= 0; tx(s, izq ? x - 5 : Math.min(x + 5, W - w), m[3], et, "ax-s ax-b " + m[2] + "-t", izq ? "end" : "start"); });
  return s;
}
function variables(){
  const b = $("variables");
  b.appendChild(el("p",null,["Una variable es una característica que cambia de un participante a otro. Su tipo decide cómo se resume y cómo se grafica. Clasifica la tuya con tres preguntas y después calcula su estadística descriptiva con las mismas fórmulas de Excel."]));
  M.sub(b, "variables-tipo", "¿Qué tipo de variable es?");
  const box = el("div",{class:"tree-q", "aria-live":"polite"}); b.appendChild(box);
  const pinta = ()=>{
    box.innerHTML = "";
    if(VA.ruta.length) box.appendChild(el("p",{class:"trail"},["Tus respuestas: " + VA.ruta.map(r=> r[1]).join(" → ")]));
    const R = TIPO_VAR[VA.nodo];
    if(R){
      box.appendChild(el("p",{class:"q"},["Es una variable " + R.t.toLowerCase() + "."]));
      box.appendChild(M.tabla(["Aspecto","Qué hacer"], [["Escala de medición", R.escala], ["Ejemplos", R.ej], ["Cómo se describe", R.describe], ["Gráfico", R.grafico], ["En Excel", R.excel]], "var-tab"));
    } else {
      const n = ARBOL_VAR[VA.nodo]; box.appendChild(el("p",{class:"q"},[n.p]));
      const ops = el("div",{class:"opts"});
      n.o.forEach(o=>{ const bt = el("button",{type:"button", class:"opt"},[o[0]]); bt.addEventListener("click", ()=>{ VA.ruta.push([VA.nodo, o[0]]); VA.nodo = o[1]; pinta(); }); ops.appendChild(bt); });
      box.appendChild(ops);
    }
    if(VA.ruta.length){ const at = el("button",{type:"button", class:"btn"},["Volver atrás"]), re = el("button",{type:"button", class:"btn"},["Clasificar otra variable"]);
      at.addEventListener("click", ()=>{ VA.nodo = VA.ruta.pop()[0]; pinta(); }); re.addEventListener("click", ()=>{ VA.nodo = "q1"; VA.ruta = []; pinta(); });
      box.appendChild(el("div",{class:"tools-row"},[at, re])); }
  };
  pinta();
  b.appendChild(el("p",{class:"muted small"},["Síntesis docente del autor del aula. Los nombres de las funciones son los de Excel en español; ver las funciones de Excel por categoría en el soporte de Microsoft."]));

  M.sub(b, "variables-excel", "Estadística descriptiva, como en Excel", "Pega una columna de números (desde Excel, uno por fila) y obtén el resumen, la fórmula de Excel de cada medida y el histograma.");
  const f = el("div",{class:"desc-form"});
  const nom = el("input",{type:"text", id:"va-nombre", value:VA.nombre}), uni = el("input",{type:"text", id:"va-unidad", value:VA.unidad});
  const ta = el("textarea",{id:"va-datos", rows:"6", spellcheck:"false"}); ta.value = VA.datos;
  f.appendChild(el("label",{for:"va-nombre"},["Nombre de la variable", nom])); f.appendChild(el("label",{for:"va-unidad"},["Unidad", uni]));
  f.appendChild(el("label",{for:"va-datos", class:"desc-datos"},["Datos (separados por salto de línea, espacio o punto y coma; decimales con coma o punto)", ta]));
  b.appendChild(f);
  b.appendChild(el("p",{class:"muted small"},["Los datos que trae son de ejemplo, inventados para practicar: la edad de 20 pacientes."]));
  const res = el("div",{"aria-live":"polite"}), how = M.howTo("cada barra cuenta cuántos datos caen en el intervalo; la línea discontinua marca la media y la continua, la mediana. Los intervalos siguen la regla de Sturges."), box2 = el("div",{class:"chart-box"}), lec = M.reading();
  b.appendChild(res); b.appendChild(how); b.appendChild(box2); b.appendChild(lec);
  b.appendChild(M.sourceLine("Cálculo propio con las mismas definiciones de Excel: DESVEST.M divide por n − 1 y CUARTIL.INC interpola entre los datos ordenados."));
  const calc = ()=>{
    VA.nombre = nom.value.trim() || "Variable"; VA.unidad = uni.value.trim(); VA.datos = ta.value;
    const xs = leeNumeros(ta.value), malos = xs.filter(x=> !isFinite(x)).length;
    res.innerHTML = ""; box2.innerHTML = "";
    if(malos){ res.appendChild(el("p",{class:"m-err"},[malos + " valor(es) no son números. Revisa que no haya texto ni celdas con símbolos."])); M.setReading(lec, "Corrige los datos para ver el resumen."); return; }
    if(xs.length < 3){ res.appendChild(el("p",{class:"m-err"},["Escribe al menos tres datos."])); M.setReading(lec, "Faltan datos."); return; }
    const d = descriptiva(xs), r = "A2:A" + (d.n + 1), u = VA.unidad ? " " + VA.unidad : "";
    res.appendChild(M.tabla(["Medida","Valor","Fórmula en Excel (datos en " + r + ")"], [
      ["Número de datos (n)", fmt(d.n), "=CONTAR(" + r + ")"], ["Media", fN(d.media) + u, "=PROMEDIO(" + r + ")"], ["Desviación estándar", fN(d.de) + u, "=DESVEST.M(" + r + ")"],
      ["Mediana", fN(d.mediana) + u, "=MEDIANA(" + r + ")"], ["Primer cuartil (Q1)", fN(d.q1) + u, "=CUARTIL.INC(" + r + ";1)"], ["Tercer cuartil (Q3)", fN(d.q3) + u, "=CUARTIL.INC(" + r + ";3)"],
      ["Rango intercuartílico", fN(d.q3 - d.q1) + u, "=CUARTIL.INC(" + r + ";3)-CUARTIL.INC(" + r + ";1)"], ["Mínimo y máximo", fN(d.min) + " y " + fN(d.max) + u, "=MIN(" + r + ") y =MAX(" + r + ")"] ], "desc-tab"));
    box2.appendChild(histogramaSVG(d, VA.nombre, VA.unidad));
    const asim = d.de > 0 ? 3*(d.media - d.mediana)/d.de : 0;
    const guia = asim > 0.5 ? "La media supera claramente a la mediana: hay asimetría hacia los valores altos, así que conviene reportar mediana y rango intercuartílico." : asim < -0.5 ? "La media queda claramente por debajo de la mediana: hay asimetría hacia los valores bajos, así que conviene reportar mediana y rango intercuartílico." : "La media y la mediana están cerca: la distribución es aproximadamente simétrica y puedes reportar media y desviación estándar.";
    M.setReading(lec, "<strong>" + esc(VA.nombre) + "</strong>: mediana " + fN(d.mediana) + u + " (RIC " + fN(d.q1) + " a " + fN(d.q3) + ") y media " + fN(d.media) + u + " (DE " + fN(d.de) + "), con " + fmt(d.n) + " datos. " + guia + " Es una orientación: revisa también la forma del histograma.");
  };
  [nom, uni, ta].forEach(i=> i.addEventListener("input", calc)); calc();
}

/* ============================================================ RUTA R1: PRONÓSTICO */
const PR = { hr:0.7, s12:0.7 };
function supervivenciaSVG(){
  const W = VW(780, 344), H = VW(320, 290), fS = letra("ax-s"), lS = interl("ax-s"), fB = letra("ax-s ax-b"), meses = 24;
  const L = Math.max(VW(56, 44), anchoTx("100 %", "ax-s") + 14), R = VW(30, 16), tituloY = fB + 2, T = tituloY + fS*0.75 + 10, B = Math.round(1.5*fS) + 4 + lS + 8;
  const lam = -Math.log(PR.s12)/12, S0 = t=> Math.exp(-lam*t), S1 = t=> Math.pow(S0(t), PR.hr);
  const sx = t=> L + (W - L - R)*t/meses, sy = p=> T + (H - T - B)*(1 - p);
  const s = svgEl(W, H, "surv-svg", "Curvas de supervivencia ilustrativas con el hazard ratio elegido");
  [0, 0.25, 0.5, 0.75, 1].forEach(p=>{ sv("line",{x1:L, x2:W-R, y1:sy(p), y2:sy(p), class:"grid-l"}, s); tx(s, L - 8, sy(p) + fS*0.35, fmt(p*100, 0) + " %", "ax-s", "end"); });
  [0, 6, 12, 18, 24].forEach(t=> tx(s, sx(t), H - B + Math.round(1.5*fS) + 2, String(t), "ax-s", "middle"));
  tx(s, (L + W - R)/2, H - 8, "Meses de seguimiento", "ax-s ax-b", "middle"); tx(s, 4, tituloY, "Sin el evento", "ax-s ax-b");
  const path = f=>{ let d = ""; for(let i=0;i<=48;i++){ const t = meses*i/48; d += (i ? "L" : "M") + sx(t).toFixed(1) + " " + sy(f(t)).toFixed(1); } return d; };
  sv("path",{d:path(S0), class:"surv-0"}, s); sv("path",{d:path(S1), class:"surv-1"}, s);
  /* cada nombre de curva busca, junto a su extremo, un sitio que no tape los puntos de 12 y 24 meses ni el otro nombre */
  const ocS = []; [12, 24].forEach(t=> [S0, S1].forEach(f=>{ const x = sx(t), y = sy(f(t)); ocS.push([x - 9, y - 9, x + 9, y + 9]); }));
  [[S0, "Sin el factor", "surv-0-t"], [S1, "Con el factor (HR " + fmt(PR.hr, 2) + ")", "surv-1-t"]].forEach((c,i)=>{ const y = sy(c[0](meses)), arriba = c[0](meses) >= (i ? S0 : S1)(meses), cls = "ax-s ax-b " + c[2], xE = W - R - 12;
    const sube = [y - 10, y - 10 - lS, y - 10 - 2*lS], baja = [y + fS + 8, y + fS + 8 + lS, y + fS + 8 + 2*lS], cand = (arriba ? sube.concat(baja) : baja.concat(sube)).map(v=> Math.min(Math.max(v, T + fS), sy(0) - 6));
    const yL = cand.find(v=> !choca(cajaTx(xE, v, c[1], cls, "end"), ocS)); const yF = yL === undefined ? cand[0] : yL;
    tx(s, xE, yF, c[1], cls, "end"); ocS.push(cajaTx(xE, yF, c[1], cls, "end")); });
  [12, 24].forEach(t=>{ [S0, S1].forEach((f,i)=>{ const g = sv("g",{class:"surv-pt"}, s); sv("circle",{cx:sx(t), cy:sy(f(t)), r:6, class:i ? "surv-1-p" : "surv-0-p"}, g);
    const txt = (i ? "Con el factor" : "Sin el factor") + " a los " + t + " meses: " + pct(f(t));
    activable(g, txt); bindTip(g, ()=> "<h5>" + t + " meses</h5><p>" + esc(txt) + "</p>"); }); });
  return s;
}
function pronostico(){
  const b = $("pronostico");
  b.appendChild(el("p",null,["Un estudio de pronóstico sigue a una cohorte desde un punto común (el diagnóstico, el ingreso o el inicio de un tratamiento) para estimar qué tan probable es un desenlace y qué factores lo modifican. Su medida típica es el hazard ratio (HR): compara el riesgo instantáneo del evento entre quienes tienen el factor y quienes no, en cualquier momento del seguimiento."]));
  const f = el("div",{class:"nota-form"});
  const mk = (id, l, min, max, step, k)=>{ const r = el("input",{type:"range", id:id, min:min, max:max, step:step, value:String(PR[k])}), o = el("output",{for:id, class:"m-unit"},[k === "hr" ? fmt(PR[k], 2) : pct(PR[k], 0)]);
    r.addEventListener("input", ()=>{ PR[k] = Number(r.value); o.textContent = k === "hr" ? fmt(PR[k], 2) : pct(PR[k], 0); pinta(); }); f.appendChild(el("label",{for:id},[l, el("span",{class:"m-ctrl"},[r, o])])); };
  mk("pr-hr", "Hazard ratio del factor", 0.3, 3, 0.05, "hr"); mk("pr-s12", "Supervivencia sin el factor a los 12 meses", 0.3, 0.95, 0.05, "s12");
  b.appendChild(f);
  const box = el("div",{class:"chart-box"}), lec = M.reading();
  b.appendChild(M.howTo("cada curva es la proporción que sigue sin el evento a lo largo del tiempo. Mueve el HR y mira cómo se separan; toca los puntos para ver los porcentajes a los 12 y 24 meses.")); b.appendChild(box); b.appendChild(lec);
  b.appendChild(M.sourceLine("Curvas ilustrativas, no de un estudio real: suponen un riesgo constante en el tiempo y riesgos proporcionales (la curva con el factor es la otra elevada al HR). En un artículo se leen las curvas de Kaplan-Meier."));
  function pinta(){
    box.innerHTML = ""; box.appendChild(supervivenciaSVG());
    const lam = -Math.log(PR.s12)/12, s0 = t=> Math.exp(-lam*t), s1 = t=> Math.pow(s0(t), PR.hr), dif = Math.abs(1 - PR.hr);
    M.setReading(lec, "Con un HR de <strong>" + fmt(PR.hr, 2) + "</strong>, en cualquier momento del seguimiento el riesgo instantáneo del evento es " + (PR.hr < 1 ? fmt(dif*100, 0) + " % menor" : PR.hr > 1 ? fmt(dif*100, 0) + " % mayor" : "igual") + " con el factor. A los 12 meses siguen sin el evento " + pct(s0(12)) + " sin el factor y " + pct(s1(12)) + " con él; a los 24 meses, " + pct(s0(24)) + " y " + pct(s1(24)) + ". El HR no es una diferencia de porcentajes: para el paciente importa también el riesgo absoluto en el tiempo que interesa.");
  }
  pinta();
  M.sub(b, "pronostico-lectura", "Cinco preguntas para leer un estudio de pronóstico");
  b.appendChild(el("ol",{class:"steps"},[
    el("li",null,[ el("strong",null,["Cohorte. "]), "¿Los pacientes representan a los que verás y entraron en un momento parecido de la enfermedad?" ]),
    el("li",null,[ el("strong",null,["Seguimiento. "]), "¿Fue suficientemente largo y completo? ¿Cuántos se perdieron y por qué?" ]),
    el("li",null,[ el("strong",null,["Desenlace. "]), "¿Se definió con criterios objetivos y se midió sin conocer el factor pronóstico?" ]),
    el("li",null,[ el("strong",null,["Confusión. "]), "¿Ajustaron por los factores que podrían explicar la asociación?" ]),
    el("li",null,[ el("strong",null,["Precisión. "]), "¿Qué tan estrecho es el intervalo de confianza del HR y cuántos eventos hubo?" ])
  ]));
  b.appendChild(el("p",null,["Para evaluar el riesgo de sesgo de un estudio de factores pronósticos existe QUIPS, con seis dominios: participación en el estudio, pérdidas en el seguimiento, medición del factor pronóstico, medición del desenlace, confusión, y análisis estadístico y reporte. Se reporta con STROBE, porque es una cohorte."]));
}

/* ============================================================ RUTA R1: PRUEBAS DIAGNÓSTICAS */
const DX = { vp:90, fp:30, fn:10, vn:170, pre:0.2 };
function dxCalc(v){
  const enf = v.vp + v.fn, sanos = v.fp + v.vn, n = enf + sanos;
  if([v.vp, v.fp, v.fn, v.vn].some(x=> !Number.isInteger(x) || x < 0) || !enf || !sanos) return null;
  const se = v.vp/enf, es = v.vn/sanos, lrp = es < 1 ? se/(1 - es) : Infinity, lrn = es > 0 ? (1 - se)/es : Infinity;
  const odds = v.pre/(1 - v.pre), post = lr=> lr === Infinity ? 1 : (odds*lr)/(1 + odds*lr);
  return { se, es, vpp: (v.vp + v.fp) ? v.vp/(v.vp + v.fp) : NaN, vpn: (v.fn + v.vn) ? v.vn/(v.fn + v.vn) : NaN, lrp, lrn, prev: enf/n, n, postPos:post(lrp), postNeg:post(lrn) };
}
function probSVG(r){
  const W = VW(780, 344), fS = letra("ax-s"), lB = interl("ax-s ax-b"), rr = VW(10, 9), m = anchoTx("100 %", "ax-s")/2 + 4, sx = p=> m + (W - 2*m)*p;
  /* cada rótulo busca la primera fila libre de su lado (arriba o abajo del eje) para no encimarse con los otros */
  const marcas = [ { p:r.postPos, cls:"pos", lab:"Si es positiva", lado:-1 }, { p:DX.pre, cls:"pre", lab:"Antes de la prueba", lado:-1 }, { p:r.postNeg, cls:"neg", lab:"Si la prueba es negativa", lado:1 } ];
  const filas = { "-1":[], "1":[] };
  marcas.forEach(o=>{ o.t = o.lab + ": " + pct(o.p); const w = anchoTx(o.t, "ax-s ax-b"); o.x = Math.min(Math.max(sx(o.p), w/2 + 2), W - w/2 - 2); const iv = [o.x - w/2 - 8, o.x + w/2 + 8];
    const libre = f=> !f.some(j=> iv[0] < j[1] && iv[1] > j[0]);
    for(let k=0; ; k++){ const lados = [o.lado, -o.lado]; let ok = false; for(const l of lados){ const fs = filas[l]; if(!fs[k]) fs[k] = []; if(libre(fs[k])){ fs[k].push(iv); o.l = l; o.k = k; ok = true; break; } } if(ok) break; } });
  const nA = filas["-1"].filter(f=> f.length).length, nB = filas["1"].filter(f=> f.length).length;
  const y = 8 + nA*lB + rr + 4, tickY = y + rr + 5 + Math.ceil(fS*0.85), H = tickY + nB*lB + 10;
  const s = svgEl(W, H, "prob-svg", "Probabilidad antes y después de la prueba");
  sv("line",{x1:sx(0), x2:sx(1), y1:y, y2:y, class:"prob-eje"}, s);
  [0, 0.25, 0.5, 0.75, 1].forEach(p=>{ sv("line",{x1:sx(p), x2:sx(p), y1:y - 6, y2:y + 6, class:"axis-l"}, s); tx(s, sx(p), tickY, fmt(p*100, 0) + " %", "ax-s", "middle"); });
  sv("line",{x1:sx(DX.pre), x2:sx(r.postPos), y1:y - 2, y2:y - 2, class:"prob-flecha pos"}, s); sv("line",{x1:sx(DX.pre), x2:sx(r.postNeg), y1:y + 2, y2:y + 2, class:"prob-flecha neg"}, s);
  [marcas[2], marcas[0], marcas[1]].forEach(o=>{ const g = sv("g",{class:"prob-m " + o.cls}, s); sv("circle",{cx:sx(o.p), cy:y, r:rr}, g);
    tx(g, o.x, o.l < 0 ? y - rr - 6 - o.k*lB : tickY + (o.k + 1)*lB, o.t, "ax-s ax-b", "middle");
    activable(g, o.lab + " " + pct(o.p)); bindTip(g, ()=> "<h5>" + esc(o.lab) + "</h5><p><strong>" + pct(o.p) + "</strong></p>"); });
  return s;
}
function diagnostica(){
  const b = $("diagnostica");
  b.appendChild(el("p",null,["La exactitud de una prueba se resume en una tabla de 2 × 2 que la compara con el estándar de referencia. La sensibilidad y la especificidad describen la prueba; los valores predictivos dependen además de cuántos enfermos hay. Las razones de verosimilitud (LR) llevan la probabilidad que tenías antes de la prueba (pretest) a la probabilidad después (postest). Se reporta con STARD 2015 y se evalúa con QUADAS-2."]));
  const t = el("table",{class:"cmp-table dx-tab"}), inp = (k, l)=>{ const i = el("input",{type:"number", min:"0", step:"1", value:String(DX[k]), "aria-label":l, id:"dx-" + k}); i.addEventListener("input", ()=>{ DX[k] = Number(i.value); calc(); }); return i; };
  t.appendChild(el("thead",null,[ el("tr",null,[ el("th",{scope:"col"},[""]), el("th",{scope:"col"},["Con la enfermedad (estándar)"]), el("th",{scope:"col"},["Sin la enfermedad"]) ]) ]));
  t.appendChild(el("tbody",null,[
    el("tr",null,[ el("th",{scope:"row"},["Prueba positiva"]), el("td",null,[inp("vp","Verdaderos positivos"), el("span",{class:"dx-k"},["Verdaderos positivos"])]), el("td",null,[inp("fp","Falsos positivos"), el("span",{class:"dx-k"},["Falsos positivos"])]) ]),
    el("tr",null,[ el("th",{scope:"row"},["Prueba negativa"]), el("td",null,[inp("fn","Falsos negativos"), el("span",{class:"dx-k"},["Falsos negativos"])]), el("td",null,[inp("vn","Verdaderos negativos"), el("span",{class:"dx-k"},["Verdaderos negativos"])]) ]) ]));
  b.appendChild(el("div",{class:"table-wrap"},[t]));
  b.appendChild(el("p",{class:"muted small"},["Los números de partida son de ejemplo, inventados para practicar."]));
  const pr = el("input",{type:"range", id:"dx-pre", min:"0.01", max:"0.99", step:"0.01", value:String(DX.pre)}), po = el("output",{for:"dx-pre", class:"m-unit"},[pct(DX.pre, 0)]);
  const usaPrev = el("button",{type:"button", class:"btn btn-sm"},["Usar la prevalencia de la tabla"]);
  pr.addEventListener("input", ()=>{ DX.pre = Number(pr.value); po.textContent = pct(DX.pre, 0); calc(); });
  usaPrev.addEventListener("click", ()=>{ const r = dxCalc(DX); if(r){ DX.pre = Math.min(0.99, Math.max(0.01, Math.round(r.prev*100)/100)); pr.value = String(DX.pre); po.textContent = pct(DX.pre, 0); calc(); } });
  b.appendChild(el("label",{for:"dx-pre", class:"field dx-pre"},["Probabilidad pretest: qué tan probable te parece la enfermedad en tu paciente antes de la prueba", el("span",{class:"m-ctrl"},[pr, po]), usaPrev]));
  const kp = el("div",{class:"kpis", "aria-live":"polite"}), box = el("div",{class:"chart-box"}), lec = M.reading();
  b.appendChild(kp); b.appendChild(M.howTo("el punto del centro es tu probabilidad antes de la prueba; las flechas muestran a dónde llega si la prueba sale positiva o negativa.")); b.appendChild(box); b.appendChild(lec);
  b.appendChild(M.sourceLine("Cálculo propio: odds postest = odds pretest × LR. Definiciones según Deeks y Altman (BMJ 2004) y el manual Cochrane de revisiones de exactitud diagnóstica."));
  function calc(){
    const r = dxCalc(DX); kp.innerHTML = ""; box.innerHTML = "";
    if(!r){ M.setReading(lec, "Revisa la tabla: deben ser números enteros, con al menos un enfermo y un sano."); return; }
    const k = (t2, v, s2)=> kp.appendChild(el("div",{class:"kpi"},[ el("small",null,[t2]), el("strong",null,[v]), el("span",null,[s2||""]) ]));
    const lr = x=> x === Infinity ? "∞" : fmt(x, 2);
    k("Sensibilidad", pct(r.se), "VP ÷ enfermos"); k("Especificidad", pct(r.es), "VN ÷ sanos"); k("LR positiva", lr(r.lrp), "Sensibilidad ÷ (1 − especificidad)"); k("LR negativa", lr(r.lrn), "(1 − sensibilidad) ÷ especificidad");
    k("Valor predictivo positivo", isFinite(r.vpp) ? pct(r.vpp) : "—", "Con la prevalencia de la tabla: " + pct(r.prev)); k("Valor predictivo negativo", isFinite(r.vpn) ? pct(r.vpn) : "—", "Con la prevalencia de la tabla");
    box.appendChild(probSVG(r));
    const fuerza = r.lrp >= 10 ? "una LR positiva de 10 o más, que suele cambiar mucho la probabilidad" : r.lrp >= 5 ? "una LR positiva moderada" : "una LR positiva baja: la prueba positiva mueve poco la probabilidad";
    M.setReading(lec, "Si antes de la prueba la probabilidad es <strong>" + pct(DX.pre) + "</strong>, un resultado positivo la lleva a <strong>" + pct(r.postPos) + "</strong> y uno negativo a <strong>" + pct(r.postNeg) + "</strong>. La prueba tiene " + fuerza + ". Los valores predictivos de la tabla (" + (isFinite(r.vpp) ? pct(r.vpp) : "—") + " y " + (isFinite(r.vpn) ? pct(r.vpn) : "—") + ") solo valen para una prevalencia de " + pct(r.prev) + "; con otra probabilidad pretest, usa las LR.");
  }
  calc();
}

/* ============================================================ RUTA R1: METANÁLISIS */
const MA = { modelo:"fijo", llamadas:true, filas:[ ["Estudio A",12,100,24,100], ["Estudio B",30,250,45,250], ["Estudio C",9,80,8,80], ["Estudio D",25,300,50,300], ["Estudio E",22,120,15,120] ] };
/* Normal estándar acumulada (aproximación de Abramowitz y Stegun 7.1.26) */
function normCdf(z){ const x = Math.abs(z)/Math.SQRT2, t = 1/(1 + 0.3275911*x), e = 1 - (((((1.061405429*t - 1.453152027)*t + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t)*Math.exp(-x*x); return z >= 0 ? (1 + e)/2 : (1 - e)/2; }
function lnGamma(z){ const g = [676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(z < 0.5) return Math.log(Math.PI/Math.sin(Math.PI*z)) - lnGamma(1 - z);
  z -= 1; let x = 0.99999999999980993; for(let i=0;i<8;i++) x += g[i]/(z + i + 1); const t = z + 7.5; return 0.5*Math.log(2*Math.PI) + (z + 0.5)*Math.log(t) - t + Math.log(x); }
/* P(χ² > x) con k grados de libertad: gamma incompleta regularizada (serie o fracción continua) */
function chi2Sf(x, k){
  if(!(x > 0)) return 1; const a = k/2, y = x/2, f = Math.exp(-y + a*Math.log(y) - lnGamma(a));
  if(y < a + 1){ let s = 1/a, t = s; for(let n=1;n<300;n++){ t *= y/(a + n); s += t; if(t < s*1e-13) break; } return Math.max(0, 1 - s*f); }
  let b = y + 1 - a, c = 1e300, d = 1/b, h = d;
  for(let i=1;i<300;i++){ const an = -i*(i - a); b += 2; d = an*d + b; if(Math.abs(d) < 1e-300) d = 1e-300; c = b + an/c; if(Math.abs(c) < 1e-300) c = 1e-300; d = 1/d; const del = d*c; h *= del; if(Math.abs(del - 1) < 1e-13) break; }
  return f*h;
}
const pTxt = p=> p < 0.001 ? "< 0,001" : "= " + fmt(p, 3);
function metaCalc(filas, modelo){
  const est = filas.map(f=>{ let [n, a, n1, c, n2] = f; if([a,n1,c,n2].some(x=> !Number.isInteger(x) || x < 0) || a > n1 || c > n2 || !n1 || !n2) return null;
    let A = a, B = n1 - a, Cc = c, D = n2 - c; if(!A || !Cc || !B || !D){ A += 0.5; B += 0.5; Cc += 0.5; D += 0.5; }
    const y = Math.log((A/(A + B))/(Cc/(Cc + D))), v = 1/A - 1/(A + B) + 1/Cc - 1/(Cc + D); return { n, a, n1, c, n2, y, v, se:Math.sqrt(v) }; });
  if(est.some(e=> !e) || est.length < 2) return null;
  const w = est.map(e=> 1/e.v), sw = w.reduce((a,b)=> a + b, 0), yf = est.reduce((a,e,i)=> a + w[i]*e.y, 0)/sw;
  const Q = est.reduce((a,e,i)=> a + w[i]*(e.y - yf)*(e.y - yf), 0), df = est.length - 1, I2 = Q > 0 ? Math.max(0, (Q - df)/Q) : 0;
  const tau2 = Math.max(0, (Q - df)/(sw - w.reduce((a,x)=> a + x*x, 0)/sw));
  const wr = est.map(e=> 1/(e.v + (modelo === "aleatorio" ? tau2 : 0))), swr = wr.reduce((a,b)=> a + b, 0), y = est.reduce((a,e,i)=> a + wr[i]*e.y, 0)/swr, se = Math.sqrt(1/swr);
  const z = y/se;
  return { est:est.map((e,i)=> Object.assign(e, { peso:wr[i]/swr, lo:Math.exp(e.y - 1.96*e.se), hi:Math.exp(e.y + 1.96*e.se) })), y, se, Q, df, I2, tau2, pQ:chi2Sf(Q, df), z, pZ:2*(1 - normCdf(Math.abs(z))), rr:Math.exp(y), lo:Math.exp(y - 1.96*se), hi:Math.exp(y + 1.96*se) };
}
/* Llamadas del forest plot, en el orden de lectura que proponen Dettori y colaboradores (2021): primero la medida, luego los estudios,
   el rombo y la heterogeneidad. El texto se recalcula con los datos de la tabla. */
const CO_FOREST = [
  { t:"Empieza por la medida", d:r=> "La columna de la derecha dice qué se combinó: aquí, un riesgo relativo (RR) de un desenlace binario, en escala logarítmica. Con un RR o un OR la línea de no efecto está en 1; con una diferencia de medias (desenlace continuo), en 0." },
  { t:"Los datos de cada grupo", d:r=> "Eventos y total de participantes en la intervención y en el control. Con un desenlace continuo verías la media, la desviación estándar y el tamaño de cada grupo." + (MOB() ? " En el celular están en la tabla de arriba." : "") },
  { t:"El cuadrado: estimación y peso", d:r=>{ const m = r.est.reduce((a,e)=> e.peso > a.peso ? e : a); return "El centro del cuadrado es el efecto de cada estudio y su área es proporcional al peso: los estudios más grandes y precisos pesan más y atraen la mirada. Aquí el que más pesa es " + m.n + " (" + fmt(m.peso*100, 1) + " %)."; } },
  { t:"La línea: el intervalo de confianza", d:r=>{ const k = r.est.filter(e=> e.lo <= 1 && e.hi >= 1).length; return "La línea horizontal es el IC 95 % de cada estudio. Si cruza la línea de no efecto, ese estudio por sí solo no demuestra diferencia: aquí la cruzan " + k + " de " + r.est.length + "."; } },
  { t:"La línea de no efecto", d:r=> "La vertical punteada marca RR = 1. Como el desenlace es indeseable, a la izquierda (RR menor de 1) se favorece la intervención y a la derecha, el control." },
  { t:"El rombo: el efecto combinado", d:r=> "Su centro es el RR combinado (" + fmt(r.rr, 2) + ") y su ancho, el IC 95 % (" + fmt(r.lo, 2) + " a " + fmt(r.hi, 2) + "). " + (r.lo <= 1 && r.hi >= 1 ? "Cruza 1: el conjunto no demuestra diferencia." : "No cruza 1: el conjunto muestra una diferencia.") },
  { t:"La heterogeneidad", d:r=> "Mira primero si los intervalos se superponen. Luego la prueba Q (p " + pTxt(r.pQ) + "; tiene poca potencia con pocos estudios) e I² (" + fmt(r.I2*100, 0) + " %), que estima qué parte de la variación entre estudios no se debe al azar." },
  { t:"La prueba del efecto global", d:r=> "Z = " + fmt(r.z, 2) + " (p " + pTxt(r.pZ) + ") confirma lo que muestra el rombo. Que sea significativa no dice si el efecto importa en la clínica: para eso mira el tamaño del efecto y su intervalo." }
];
/* Llamada numerada dentro de un SVG: círculo con número, operable con teclado y con su ficha */
function llamada(s, x, y, i, html){
  const g = sv("g",{class:"co-b"}, s); sv("circle",{cx:x, cy:y, r:10}, g); tx(g, x, y + 4.5, String(i), "co-n", "middle");
  activable(g, "Llamada " + i); bindTip(g, html); return g;
}
function forestSVG(r, co){
  const mob = MOB(), W = VW(820, 344), n = r.est.length, fS = letra("ax-s"), lS = interl("ax-s");
  /* columnas y márgenes según lo que mide el texto: con letra grande nada se encima */
  const filaTxt = e=> fmt(Math.exp(e.y), 2) + " (" + fmt(e.lo, 2) + " a " + fmt(e.hi, 2) + ") · " + fmt(e.peso*100, 1) + " %", combTxt = fmt(r.rr, 2) + " (" + fmt(r.lo, 2) + " a " + fmt(r.hi, 2) + ")";
  const fila = Math.max(VW(34, 40), letra("ax-t") + 16), lab = Math.max(VW(120, 92), anchoMax(r.est.map(e=> e.n).concat("Combinado"), "ax-t ax-b") + 16);
  const cw = mob ? 0 : Math.max(anchoTx("eventos/total", "ax-s"), anchoTx("Intervención", "ax-s ax-b"), anchoMax(r.est.flatMap(e=> [e.a + "/" + e.n1, e.c + "/" + e.n2]), "ax-s")) + 18, cols = 2*cw;
  const der = mob ? 0 : Math.max(anchoTx("RR (IC 95 %) · peso", "ax-s ax-b"), anchoMax(r.est.map(filaTxt), "ax-s"), anchoTx(combTxt, "ax-s ax-b")) + 20;
  const h1 = fS + 2, h2 = mob ? h1 : h1 + lS, T = Math.max(mob ? 34 : 42, h2 + 14);
  const ty = T + (n + 1)*fila + 6, tickY = ty + fS + 6, favY = tickY + lS + 2;
  const all = r.est.flatMap(e=> [e.lo, e.hi]).concat([r.lo, r.hi]);
  const lo = Math.min(0.2, Math.min(...all)*0.9), hi = Math.max(2, Math.max(...all)*1.1), x0 = lab + cols + (co ? 8 : 0), x1 = W - der - (mob ? 14 : 16);
  const lx = x=> x0 + (x1 - x0)*(Math.log(Math.min(hi, Math.max(lo, x))) - Math.log(lo))/(Math.log(hi) - Math.log(lo));
  /* pie: heterogeneidad y efecto global, como en los forest plots publicados */
  const fx0 = co ? 24 : 0, tau = MA.modelo === "aleatorio" ? "τ² = " + fmt(r.tau2, 3) + "; " : "", qTxt = "Q = " + fmt(r.Q, 2) + ", gl = " + r.df + " (p " + pTxt(r.pQ) + ")", i2Txt = "I² = " + fmt(r.I2*100, 0) + " %", glob = "Z = " + fmt(r.z, 2) + " (p " + pTxt(r.pZ) + ")";
  const pie1 = envuelve("Heterogeneidad: " + tau + qTxt + "; " + i2Txt, "ax-s", W - fx0 - 4), pie2 = envuelve((mob ? "Efecto global: " : "Prueba del efecto global: ") + glob, "ax-s", W - fx0 - 4);
  const fy = favY + lS + 12, fy2 = fy + pie1.length*lS, H = fy2 + (pie2.length - 1)*lS + 12;
  const s = svgEl(W, H, "forest-svg", "Forest plot del metanálisis" + (co ? ", con llamadas numeradas" : ""));
  tx(s, 0, h2, "Estudio", "ax-s ax-b");
  if(!mob){ [["Intervención", lab + cw/2], ["Control", lab + cw*1.5]].forEach(c=>{ tx(s, c[1], h1, c[0], "ax-s ax-b", "middle"); tx(s, c[1], h2, "eventos/total", "ax-s ax-muted", "middle"); }); tx(s, W, h2, "RR (IC 95 %) · peso", "ax-s ax-b", "end"); }
  const ticks = [0.25, 0.5, 1, 2, 4].filter(t=> t >= lo && t <= hi);
  ticks.forEach(t=>{ sv("line",{x1:lx(t), x2:lx(t), y1:T - 6, y2:ty, class:t === 1 ? "ef-uno" : "grid-l"}, s); });
  let finTick = -Infinity; ticks.forEach(t=>{ const et = fmt(t, t < 1 ? 2 : 0), w = anchoTx(et, "ax-s"); if(lx(t) - w/2 > finTick + 6 || t === 1){ tx(s, lx(t), tickY, et, "ax-s", "middle"); finTick = lx(t) + w/2; } });
  const fI = mob ? "← Intervención" : "← Favorece la intervención", fC = mob ? "Control →" : "Favorece el control →", xF = Math.max(anchoTx(fI, "ax-s") + 8, Math.min(lx(1), W - anchoTx(fC, "ax-s") - 8));
  tx(s, xF - 8, favY, fI, "ax-s ax-muted", "end"); tx(s, xF + 8, favY, fC, "ax-s ax-muted", "start");
  const maxP = Math.max(...r.est.map(e=> e.peso)), pos = {};
  r.est.forEach((e,i)=>{ const y = T + i*fila + fila/2, g = sv("g",{class:"fo-row"}, s), lado = 6 + 14*Math.sqrt(e.peso/maxP), cx = lx(Math.exp(e.y));
    tx(g, 0, y + fS*0.38, e.n, "ax-t");
    if(!mob){ tx(g, lab + cw/2, y + fS*0.38, e.a + "/" + e.n1, "ax-s", "middle"); tx(g, lab + cw*1.5, y + fS*0.38, e.c + "/" + e.n2, "ax-s", "middle"); }
    sv("line",{x1:lx(e.lo), x2:lx(e.hi), y1:y, y2:y, class:"ef-ci-l"}, g); sv("rect",{x:cx - lado/2, y:y - lado/2, width:lado, height:lado, class:"fo-sq"}, g);
    const txt = filaTxt(e);
    if(!mob) tx(g, W, y + fS*0.38, txt, "ax-s", "end");
    if(e.peso === maxP) pos.cuad = [Math.min(cx + lado/2 + 12, x1 + 4), y - lado/2 - 6];
    if(!pos.ic || lx(e.hi) - lx(e.lo) > pos.ancho){ pos.ancho = lx(e.hi) - lx(e.lo); pos.ic = lx(e.lo) - 14 > x0 + 4 ? [lx(e.lo) - 14, y] : [lx(e.hi) + 14, y]; }
    activable(g, e.n + ": RR " + txt); bindTip(g, ()=> "<h5>" + esc(e.n) + "</h5><p>RR <strong>" + fmt(Math.exp(e.y), 2) + "</strong>, IC 95 %: " + fmt(e.lo, 2) + " a " + fmt(e.hi, 2) + "</p><p>Eventos: " + e.a + "/" + e.n1 + " en la intervención y " + e.c + "/" + e.n2 + " en el control.</p><p>Peso en el combinado: " + fmt(e.peso*100, 1) + " %</p>"); });
  const yd = T + n*fila + fila/2, g = sv("g",{class:"fo-comb"}, s);
  sv("polygon",{points:[lx(r.lo) + "," + yd, lx(r.rr) + "," + (yd - 9), lx(r.hi) + "," + yd, lx(r.rr) + "," + (yd + 9)].join(" "), class:"fo-diam"}, g);
  tx(g, 0, yd + fS*0.38, "Combinado", "ax-t ax-b"); if(!mob) tx(g, W, yd + fS*0.38, combTxt, "ax-s ax-b", "end");
  activable(g, "Combinado: RR " + fmt(r.rr, 2)); bindTip(g, ()=> "<h5>Efecto combinado</h5><p>RR <strong>" + fmt(r.rr, 2) + "</strong>, IC 95 %: " + fmt(r.lo, 2) + " a " + fmt(r.hi, 2) + "</p><p>I² = " + fmt(r.I2*100, 0) + " %</p>");
  txs(s, fx0, fy, pie1, "ax-s", "start", lS); txs(s, fx0, fy2, pie2, "ax-s", "start", lS);
  if(co){
    const tip = i=> ()=> "<h5>" + (i + 1) + ". " + esc(CO_FOREST[i].t) + "</h5><p>" + esc(CO_FOREST[i].d(r)) + "</p>";
    const P = [
      mob ? [W - 11, h2 - fS*0.35] : [W - anchoTx("RR (IC 95 %) · peso", "ax-s ax-b") - 16, h2 - fS*0.35],
      mob ? [Math.min(lab - 12, anchoTx("Estudio", "ax-s ax-b") + 16), h2 - fS*0.35] : [lab + cw/2 - anchoTx("Intervención", "ax-s ax-b")/2 - 14, h1 - fS*0.35],
      pos.cuad, pos.ic,
      [lx(1), T - 18],
      [Math.min(lx(r.hi) + 16, x1 + (mob ? 2 : 10)), yd],
      [10, fy - fS*0.35], [10, fy2 - fS*0.35]
    ];
    P.forEach((p,i)=> llamada(s, p[0], p[1], i + 1, tip(i)));
  }
  return s;
}
function metanalisis(){
  const b = $("metanalisis");
  b.appendChild(el("p",null,["Un metanálisis combina los resultados de varios estudios comparables en un solo efecto, dando más peso a los más precisos. El forest plot muestra cada estudio (un cuadrado, más grande cuanto más pesa, con su intervalo) y el efecto combinado (el rombo). La heterogeneidad (I²) dice qué parte de la variación entre estudios no se explica por el azar."]));
  M.sub(b, "metanalisis-forest", "El forest plot, paso a paso", "Los números del gráfico siguen el orden de lectura: de la medida a la heterogeneidad. Pasa el cursor o toca cada número.");
  b.appendChild(M.chips([{id:"fijo", label:"Efecto fijo (inverso de la varianza)"},{id:"aleatorio", label:"Efectos aleatorios (DerSimonian-Laird)"}], MA.modelo, id=>{ MA.modelo = id; calc(); }, "Modelo"));
  const tabla = el("div"), add = el("button",{type:"button", class:"btn"},["Agregar estudio"]), reset = el("button",{type:"button", class:"btn"},["Volver al ejemplo"]);
  b.appendChild(tabla); b.appendChild(el("div",{class:"tools-row"},[add, reset]));
  b.appendChild(el("p",{class:"muted small"},["Los cinco estudios de partida son ficticios, para practicar. El desenlace se supone indeseable (un RR menor de 1 favorece la intervención)."]));
  const how = M.howTo("cada fila es un estudio; si su línea cruza el 1, ese estudio solo no demuestra diferencia. El rombo es el efecto combinado y su ancho, el intervalo. Los círculos numerados explican cada parte."), box = el("div",{class:"chart-box"}), guia = el("ol",{class:"co-lista"}), lec = M.reading();
  b.appendChild(M.chips([{id:"si", label:"Con llamadas"},{id:"no", label:"Sin llamadas"}], MA.llamadas ? "si" : "no", id=>{ MA.llamadas = id === "si"; calc(); }, "Llamadas del gráfico"));
  b.appendChild(how); b.appendChild(box); b.appendChild(guia); b.appendChild(lec);
  b.appendChild(M.sourceLine("Cálculo propio sobre el logaritmo del RR, con corrección de 0,5 si una celda vale cero. Métodos: DerSimonian y Laird (1986); I² según Higgins y colaboradores (2003); interpretación según el Cochrane Handbook, capítulo 10. Orden de lectura y llamadas basados en Dettori y colaboradores (2021)."));
  const ejemplo = MA.filas.map(f=> f.slice());
  function pintaTabla(){
    tabla.innerHTML = "";
    const t = el("table",{class:"cmp-table ma-tab"}), tb = el("tbody");
    t.appendChild(el("thead",null,[ el("tr",null, ["Estudio","Eventos intervención","Total intervención","Eventos control","Total control",""].map(x=> el("th",{scope:"col"},[x]))) ]));
    MA.filas.forEach((f,i)=>{ const tr = el("tr");
      f.forEach((v,j)=>{ const inp = el("input",{type:j ? "number" : "text", min:"0", step:"1", value:String(v), "aria-label":["Estudio","Eventos intervención","Total intervención","Eventos control","Total control"][j] + " " + (i + 1)});
        inp.addEventListener("input", ()=>{ MA.filas[i][j] = j ? Number(inp.value) : inp.value; calc(); }); tr.appendChild(el("td",{"data-label":["Estudio","Eventos I","Total I","Eventos C","Total C"][j]},[inp])); });
      const del = el("button",{type:"button", class:"btn btn-sm", "aria-label":"Quitar " + f[0]},["Quitar"]); del.addEventListener("click", ()=>{ MA.filas.splice(i, 1); pintaTabla(); calc(); });
      tr.appendChild(el("td",null,[MA.filas.length > 2 ? del : null])); tb.appendChild(tr); });
    t.appendChild(tb); tabla.appendChild(el("div",{class:"table-wrap"},[t]));
  }
  add.addEventListener("click", ()=>{ MA.filas.push(["Estudio " + String.fromCharCode(65 + MA.filas.length % 26), 10, 100, 12, 100]); pintaTabla(); calc(); });
  reset.addEventListener("click", ()=>{ MA.filas = ejemplo.map(f=> f.slice()); pintaTabla(); calc(); });
  function calc(){
    const r = metaCalc(MA.filas, MA.modelo); box.innerHTML = ""; guia.innerHTML = "";
    if(!r){ M.setReading(lec, "Revisa la tabla: al menos dos estudios, con números enteros y eventos que no superen el total."); return; }
    box.appendChild(forestSVG(r, MA.llamadas));
    CO_FOREST.forEach(c=> guia.appendChild(el("li",null,[ el("strong",null,[c.t + ". "]), c.d(r) ])));
    guia.hidden = !MA.llamadas;
    const i2 = r.I2*100, het = i2 < 30 ? "baja (de 0 a 40 % podría no ser importante)" : i2 < 50 ? "moderada" : i2 < 75 ? "sustancial" : "considerable";
    const cruza = r.lo <= 1 && r.hi >= 1;
    M.setReading(lec, "El RR combinado es <strong>" + fmt(r.rr, 2) + "</strong> (IC 95 %: " + fmt(r.lo, 2) + " a " + fmt(r.hi, 2) + ") con el modelo de " + (MA.modelo === "aleatorio" ? "efectos aleatorios" : "efecto fijo") + ". " + (cruza ? "El intervalo incluye 1: el conjunto no demuestra diferencia." : "El intervalo no incluye 1: el conjunto muestra una diferencia estadísticamente significativa.") + " La heterogeneidad es " + het + ": I² = " + fmt(i2, 0) + " % (Q = " + fmt(r.Q, 2) + " con " + r.df + " grados de libertad, p " + pTxt(r.pQ) + (MA.modelo === "aleatorio" ? "; τ² = " + fmt(r.tau2, 3) : "") + "). Con pocos estudios, I² es impreciso; y el sesgo de publicación se explora con un gráfico de embudo, útil desde unos diez estudios.");
  }
  pintaTabla(); calc();
  metanalisisRed(b);
}

/* ------------------------------------------------------------ metanálisis en red (NMA) */
/* Red ficticia para practicar: cuatro tratamientos, ensayos de dos brazos con asignación 1:1 */
const RED = { nodos:[ { id:"P", t:"Placebo", x:0.50, y:0.52, et:"der" }, { id:"A", t:"Fármaco A", x:0.12, y:0.16, et:"arr" }, { id:"B", t:"Fármaco B", x:0.88, y:0.16, et:"arr" }, { id:"C", t:"Fármaco C", x:0.50, y:0.90, et:"aba" } ],
  aristas:[ { a:"A", b:"P", k:5, n:1200 }, { a:"B", b:"P", k:3, n:600 }, { a:"C", b:"P", k:2, n:300 }, { a:"A", b:"B", k:1, n:200 } ], par:"A-C",
  ind:[ ["Fármaco A frente a placebo", 0.70, 0.58, 0.85], ["Fármaco C frente a placebo", 0.85, 0.62, 1.17] ] };
const redNodo = id=> RED.nodos.find(n=> n.id === id);
const redNom = id=> id === "P" ? "placebo" : redNodo(id).t;
const redPart = id=> RED.aristas.filter(e=> e.a === id || e.b === id).reduce((s,e)=> s + e.n/2, 0);
const redArista = (u, v)=> RED.aristas.find(e=> (e.a === u && e.b === v) || (e.a === v && e.b === u));
/* Camino más corto entre u y v sin usar la arista directa: si existe, hay evidencia indirecta */
function redCamino(u, v){
  const prev = { [u]:null }, cola = [u];
  while(cola.length){ const x = cola.shift(); if(x === v) break;
    RED.aristas.forEach(e=>{ const y = e.a === x ? e.b : e.b === x ? e.a : null; if(!y || y in prev) return; if((x === u && y === v) || (x === v && y === u)) return; prev[y] = x; cola.push(y); }); }
  if(!(v in prev)) return null; const c = [v]; while(prev[c[0]] !== null) c.unshift(prev[c[0]]); return c;
}
function redEvidencia(par){ const [u, v] = par.split("-"), dir = redArista(u, v), cam = redCamino(u, v); return { u, v, dir, cam, tipo: dir && cam ? "red" : dir ? "directa" : cam ? "indirecta" : "ninguna" }; }
const CO_RED = [
  { t:"Nodo", d:"Cada círculo es una intervención; su área es proporcional a los participantes asignados a ella en todos los ensayos." },
  { t:"Arista", d:"Cada línea une dos intervenciones comparadas de forma directa en al menos un ensayo; su grosor es proporcional al número de ensayos, que se lee junto a la línea." },
  { t:"Comparación sin arista", d:"Si dos nodos no están unidos, su comparación solo puede estimarse de forma indirecta, a través de un comparador común." }
];
/* Caja que ocupa un texto (para no encimar etiquetas) y prueba de choque entre cajas */
const cajaTx = (x, y, t, cls, anchor)=>{ const w = anchoTx(t, cls), f = letra(cls), x0 = anchor === "middle" ? x - w/2 : anchor === "end" ? x - w : x; return [x0 - 3, y - f*0.82, x0 + w + 3, y + f*0.28]; };
const choca = (c, cajas)=> cajas.some(o=> c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1]);
function redSVG(){
  const W = VW(620, 344), fS = letra("ax-s"), H = Math.round(VW(380, 340)*Math.max(1, fS/VW(16.25, 17.75))), m = VW(70, 40); /* con letra grande la red gana altura para que quepan las etiquetas */
  const px = n=> m + (W - 2*m)*n.x, py = n=> fS + 40 + (H - 2*fS - 80)*n.y;
  const s = svgEl(W, H, "red-svg", "Diagrama de una red de cuatro tratamientos"), ev = redEvidencia(RED.par);
  const maxK = Math.max(...RED.aristas.map(e=> e.k)), maxN = Math.max(...RED.nodos.map(n=> redPart(n.id))), rad = n=> 12 + 22*Math.sqrt(redPart(n.id)/maxN);
  const enCamino = (e)=> ev.cam && ev.cam.some((x,i)=> i && ((ev.cam[i-1] === e.a && x === e.b) || (ev.cam[i-1] === e.b && x === e.a)));
  /* primero lo que no se mueve: los nodos y sus nombres; las etiquetas de las aristas buscan un sitio libre */
  /* los nombres de los nodos de las esquinas se alinean hacia afuera para que la red use todo el ancho */
  const ocup = [], nombre = n=>{ const r = rad(n), w = anchoTx(n.t, "ax-s ax-b");
    if(n.et === "der") return [px(n) + r + 8, py(n) + fS*0.35, "start"];
    const y = n.et === "arr" ? py(n) - r - 9 : py(n) + r + fS + 4;
    return px(n) - w/2 < 2 ? [Math.max(2, px(n) - r), y, "start"] : px(n) + w/2 > W - 2 ? [Math.min(W - 2, px(n) + r), y, "end"] : [px(n), y, "middle"]; };
  RED.nodos.forEach(n=>{ const r = rad(n), nm = nombre(n); ocup.push([px(n) - r, py(n) - r, px(n) + r, py(n) + r], cajaTx(nm[0], nm[1], n.t, "ax-s ax-b", nm[2])); });
  /* también ocupan sitio las líneas (muestreadas cada pocos píxeles) y las llamadas 1 y 3 */
  const traza = (u, v, g2)=>{ const L2 = Math.hypot(px(v) - px(u), py(v) - py(u)), k2 = Math.ceil(L2/6); for(let i=0;i<=k2;i++){ const x = px(u) + (px(v) - px(u))*i/k2, y = py(u) + (py(v) - py(u))*i/k2; ocup.push([x - g2, y - g2, x + g2, y + g2]); } };
  RED.aristas.forEach(e=> traza(redNodo(e.a), redNodo(e.b), 2 + 3.5*e.k/maxK));
  const P0 = redNodo("P"), rP = rad(P0), b1 = [px(P0) - rP - 6, py(P0) + rP];
  if(!ev.dir) traza(redNodo(ev.u), redNodo(ev.v), 2);
  ocup.push([b1[0] - 11, b1[1] - 11, b1[0] + 11, b1[1] + 11]);
  /* etiquetas de las aristas: «5 ensayos» a un lado de la línea si hay sitio libre para todas; si no, solo el número sobre la línea */
  const base = ocup.slice(), pAD = {};
  const ubica = completo=>{ const oc = base.slice(), res = [];
    for(const e of RED.aristas){
      const A = redNodo(e.a), B = redNodo(e.b), dx = px(B) - px(A), dy = py(B) - py(A), L = Math.hypot(dx, dy) || 1, et = completo ? e.k + (e.k === 1 ? " ensayo" : " ensayos") : String(e.k);
      let nx = -dy/L, ny = dx/L; if(ny > 0 || (ny === 0 && nx < 0)){ nx = -nx; ny = -ny; } /* primero se prueba el lado de arriba de la línea */
      let sel = null;
      if(completo){ for(const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78]){ for(const d of [14 + fS*0.5, 18 + fS]){ for(const lado of [1, -1]){ const x = px(A) + dx*t + lado*d*nx, y = py(A) + dy*t + lado*d*ny + fS*0.35, c = cajaTx(x, y, et, "ax-s nm-lab", "middle");
        if(c[0] >= 0 && c[2] <= W && c[1] >= 0 && c[3] <= H && !choca(c, oc)){ sel = { x, y, c, t, lado }; break; } } if(sel) break; } if(sel) break; }
        if(!sel) return null; }
      else { const t = [0.5, 0.42, 0.58, 0.35, 0.65].find(t2=>{ const c = cajaTx(px(A) + dx*t2, py(A) + dy*t2 + fS*0.35, et, "ax-s nm-lab", "middle"); return !choca(c, oc.slice(base.length)); }) || 0.5;
        const x = px(A) + dx*t, y = py(A) + dy*t + fS*0.35; sel = { x, y, c:cajaTx(x, y, et, "ax-s nm-lab", "middle"), t, lado:1 }; }
      oc.push(sel.c); sel.e = e; sel.et = et; sel.nx = nx; sel.ny = ny; sel.A = A; sel.dx = dx; sel.dy = dy;
      if(e.a === "A" && e.b === "P"){ const cw = sel.c[2] - sel.c[0], ch = sel.c[3] - sel.c[1], d2 = 15 + Math.max(cw, ch)/2; /* en modo compacto la llamada se aparta del número, que va sobre la línea */
        const q = completo ? { x:px(A) + dx*sel.t - sel.lado*18*nx, y:py(A) + dy*sel.t - sel.lado*18*ny } : { x:(sel.c[0] + sel.c[2])/2 - d2*nx, y:(sel.c[1] + sel.c[3])/2 - d2*ny }; sel.b2 = q; oc.push([q.x - 11, q.y - 11, q.x + 11, q.y + 11]); }
      res.push(sel); }
    return res; };
  const etqs = ubica(true) || ubica(false);
  etqs.forEach(o=>{ const e = o.e, g = sv("g",{class:"nm-e" + (ev.dir === e ? " nm-dir" : "") + (enCamino(e) ? " nm-cam" : "")}, s);
    sv("line",{x1:px(redNodo(e.a)), y1:py(redNodo(e.a)), x2:px(redNodo(e.b)), y2:py(redNodo(e.b)), "stroke-width":2 + 7*e.k/maxK}, g);
    if(!/ /.test(o.et)) sv("rect",{x:o.c[0] - 2, y:o.c[1] - 1, width:o.c[2] - o.c[0] + 4, height:o.c[3] - o.c[1] + 2, rx:6, class:"nm-pill"}, g);
    tx(g, o.x, o.y, o.et, "ax-s nm-lab", "middle"); if(o.b2) Object.assign(pAD, o.b2);
    const et = e.k + (e.k === 1 ? " ensayo" : " ensayos");
    activable(g, redNodo(e.a).t + " frente a " + redNodo(e.b).t + ": " + et);
    bindTip(g, ()=> "<h5>" + esc(redNodo(e.a).t) + " frente a " + esc(redNodo(e.b).t) + "</h5><p>Evidencia directa: <strong>" + et + "</strong> con " + fmt(e.n) + " participantes.</p>"); });
  /* la llamada 3 va al final: busca un sitio junto a la línea punteada libre de nodos, nombres, etiquetas y de las otras llamadas */
  const b3 = ev.dir ? null : (()=>{ const U = redNodo(ev.u), V = redNodo(ev.v), libres = ocup.slice(0, 2*RED.nodos.length).concat(etqs.map(o=> o.c), [[b1[0] - 16, b1[1] - 16, b1[0] + 16, b1[1] + 16], [pAD.x - 16, pAD.y - 16, pAD.x + 16, pAD.y + 16]]);
    for(const t of [0.68, 0.8, 0.56, 0.88, 0.45, 0.35]) for(const off of [-18, 18]){ const x = px(U) + t*(px(V) - px(U)) + off, y = py(U) + t*(py(V) - py(U)); if(x > 11 && x < W - 11 && !choca([x - 11, y - 11, x + 11, y + 11], libres)) return [x, y]; }
    return [px(U) + 0.68*(px(V) - px(U)) - 18, py(U) + 0.68*(py(V) - py(U))]; })();
  if(!ev.dir){ const U = redNodo(ev.u), V = redNodo(ev.v); sv("line",{x1:px(U), y1:py(U), x2:px(V), y2:py(V), class:"nm-ind"}, s); }
  RED.nodos.forEach(n=>{
    const r = rad(n), g = sv("g",{class:"nm-n" + (n.id === ev.u || n.id === ev.v ? " on" : "")}, s), nm = nombre(n);
    sv("circle",{cx:px(n), cy:py(n), r:r}, g);
    tx(g, px(n), py(n) + letra("nm-id")*0.35, n.id, "nm-id", "middle");
    tx(g, nm[0], nm[1], n.t, "ax-s ax-b", nm[2]);
    activable(g, n.t + ": " + fmt(redPart(n.id)) + " participantes");
    bindTip(g, ()=> "<h5>" + esc(n.t) + "</h5><p>" + fmt(redPart(n.id)) + " participantes asignados en " + RED.aristas.filter(e=> e.a === n.id || e.b === n.id).reduce((s2,e)=> s2 + e.k, 0) + " ensayos.</p>");
  });
  const tip = i=> ()=> "<h5>" + (i + 1) + ". " + CO_RED[i].t + "</h5><p>" + CO_RED[i].d + "</p>";
  llamada(s, b1[0], b1[1], 1, tip(0));
  llamada(s, pAD.x, pAD.y, 2, tip(1));
  if(b3) llamada(s, b3[0], b3[1], 3, tip(2));
  return s;
}
/* Comparación indirecta ajustada de Bucher: log RR(A frente a C) = log RR(A frente a P) − log RR(C frente a P); las varianzas se suman */
function bucher(f){
  const lse = x=> (Math.log(x[3]) - Math.log(x[2]))/(2*1.96), y = Math.log(f[0][1]) - Math.log(f[1][1]), se = Math.sqrt(lse(f[0])**2 + lse(f[1])**2);
  return { y, se, se1:lse(f[0]), se2:lse(f[1]), rr:Math.exp(y), lo:Math.exp(y - 1.96*se), hi:Math.exp(y + 1.96*se) };
}
function metanalisisRed(b){
  M.sub(b, "metanalisis-red", "¿Y si hay más de dos tratamientos? El metanálisis en red", "Combina la evidencia directa y la indirecta para comparar tres o más intervenciones a la vez.");
  b.appendChild(el("p",null,["Un metanálisis tradicional compara dos intervenciones con los ensayos que las enfrentaron entre sí: es la evidencia directa. Cuando dos tratamientos nunca se compararon, pero cada uno se comparó con un tercero, ese comparador común permite estimar su efecto relativo: es la evidencia indirecta. El metanálisis en red combina las dos para comparar tres o más intervenciones a la vez y, en teoría, gana precisión, como explican Puerto Niño y Brignardello-Petersen (2023)."]));
  const ops = []; RED.nodos.forEach((u,i)=> RED.nodos.slice(i + 1).forEach(v=> ops.push({ id:[u.id, v.id].sort((x,y)=> x === "P" ? 1 : y === "P" ? -1 : x < y ? -1 : 1).join("-"), label:u.id === "P" || v.id === "P" ? (u.id === "P" ? v.id : u.id) + " frente a placebo" : u.id + " frente a " + v.id })));
  ops.sort((x,y)=> (/P/.test(x.id) ? 1 : 0) - (/P/.test(y.id) ? 1 : 0) || (x.id < y.id ? -1 : 1));
  b.appendChild(el("p",{class:"m-step-k"},["Elige una comparación y mira de dónde sale su evidencia:"]));
  b.appendChild(M.chips(ops, RED.par, id=>{ RED.par = id; pinta(); }, "Comparación de la red"));
  const box = el("div",{class:"chart-box"}), guia = el("ol",{class:"co-lista"}), lec = M.reading();
  CO_RED.forEach(c=> guia.appendChild(el("li",null,[ el("strong",null,[c.t + ". "]), c.d ])));
  b.appendChild(M.howTo("el tamaño de cada círculo es el número de participantes y el grosor de cada línea, el número de ensayos. La línea punteada marca una comparación que solo se puede estimar de forma indirecta.")); b.appendChild(box); b.appendChild(guia); b.appendChild(lec);
  b.appendChild(el("p",{class:"muted small"},["Red ficticia, para practicar; en un artículo, el diagrama de la red suele ser la primera figura."]));
  function pinta(){
    box.innerHTML = ""; box.appendChild(redSVG());
    const ev = redEvidencia(RED.par), U = redNom(ev.u), V = redNom(ev.v), via = ev.cam ? ev.cam.slice(1, -1).map(redNom).join(" y ") : "";
    const t = {
      directa:()=> U + " frente a " + V + " tiene solo <strong>evidencia directa</strong>: " + ev.dir.k + " ensayos. No hay otro camino en la red que las una, así que la red no agrega información a esta comparación.",
      indirecta:()=> U + " frente a " + V + " <strong>no tiene ensayos directos</strong>: su efecto se estima solo de forma <strong>indirecta</strong>, a través de " + via + ". Es válido solo si se cumple la transitividad, y será menos preciso que cada comparación directa.",
      red:()=> U + " frente a " + V + " tiene <strong>evidencia directa</strong> (" + ev.dir.k + (ev.dir.k === 1 ? " ensayo" : " ensayos") + ") e <strong>indirecta</strong>, a través de " + via + ". La red las combina; antes, los autores deben comprobar que las dos coinciden (coherencia).",
      ninguna:()=> "Estas intervenciones no están conectadas en la red."
    }[ev.tipo]();
    M.setReading(lec, t);
  }
  pinta();

  /* Comparación indirecta, con números */
  b.appendChild(el("h4",{class:"mt-h"},["Una comparación indirecta, con números"]));
  b.appendChild(el("p",null,["El método más sencillo, de Bucher y colaboradores (1997), resta los efectos de dos comparaciones con el mismo comparador en escala logarítmica y suma sus varianzas. Escribe el RR y el IC 95 % de cada comparación directa:"]));
  const tb = el("tbody"), out = el("div",{"aria-live":"polite"}), lec2 = M.reading();
  const t = el("table",{class:"cmp-table ma-tab nm-tab"},[ el("thead",null,[ el("tr",null,["Comparación","RR","IC 95 % inferior","IC 95 % superior"].map(x=> el("th",{scope:"col"},[x]))) ]), tb ]);
  RED.ind.forEach((f,i)=>{
    const tr = el("tr",null,[ el("th",{scope:"row"},[f[0]]) ]);
    [1,2,3].forEach(j=>{ const inp = el("input",{type:"number", min:"0.01", max:"100", step:"0.01", value:String(f[j]), "aria-label":f[0] + ": " + ["RR","IC 95 % inferior","IC 95 % superior"][j - 1]});
      inp.addEventListener("input", ()=>{ const x = numIn(inp.value); if(isFinite(x) && x > 0){ f[j] = x; inp.removeAttribute("aria-invalid"); } else inp.setAttribute("aria-invalid","true"); calc2(); });
      tr.appendChild(el("td",{"data-label":["RR","IC inferior","IC superior"][j - 1]},[inp])); });
    tb.appendChild(tr);
  });
  const filaRes = el("tr",{class:"nm-res"}); tb.appendChild(filaRes);
  b.appendChild(el("div",{class:"table-wrap"},[t])); b.appendChild(out); b.appendChild(lec2);
  function calc2(){
    const f = RED.ind, ok = f.every(x=> x[2] > 0 && x[2] <= x[1] && x[1] <= x[3]);
    filaRes.innerHTML = ""; out.innerHTML = "";
    if(!ok){ filaRes.appendChild(el("td",{colspan:"4"},["Revisa los valores: el RR debe quedar entre los dos límites del intervalo."])); M.setReading(lec2, "Ajusta los valores para ver la comparación indirecta."); return; }
    const r = bucher(f);
    [ "Fármaco A frente a Fármaco C (indirecta)", fmt(r.rr, 2), fmt(r.lo, 2), fmt(r.hi, 2) ].forEach((x,i)=> filaRes.appendChild(el(i ? "td" : "th", i ? {"data-label":["RR","IC inferior","IC superior"][i - 1]} : {scope:"row"},[ el("strong",null,[x]) ])));
    out.appendChild(fxLinea("ln RR<sub>A–C</sub> = ln " + fmt(f[0][1], 2) + " − ln " + fmt(f[1][1], 2) + " = " + fmt(r.y, 3) + " → RR = " + fmt(r.rr, 2)));
    out.appendChild(fxLinea("EE = √(" + fmt(r.se1, 3) + "² + " + fmt(r.se2, 3) + "²) = " + fmt(r.se, 3) + " → IC 95 % = e<sup>" + fmt(r.y, 3) + " ± 1,96 · " + fmt(r.se, 3) + "</sup> = " + fmt(r.lo, 2) + " a " + fmt(r.hi, 2)));
    out.appendChild(el("p",{class:"muted small"},["El error estándar (EE) de cada comparación se obtiene de su intervalo: (ln superior − ln inferior) / (2 · 1,96)."]));
    const ancho = x=> Math.log(x[3]/x[2]), mas = Math.log(r.hi/r.lo)/Math.max(ancho(f[0]), ancho(f[1]));
    M.setReading(lec2, "La comparación indirecta da un RR de <strong>" + fmt(r.rr, 2) + "</strong> (IC 95 %: " + fmt(r.lo, 2) + " a " + fmt(r.hi, 2) + ")" + (r.lo <= 1 && r.hi >= 1 ? ", un intervalo que incluye 1" : "") + ". Su intervalo es " + fmt(mas, 1) + " veces más ancho, en escala logarítmica, que el más ancho de las dos comparaciones directas: la evidencia indirecta es menos precisa. Además, solo es válida si los ensayos de las dos comparaciones se parecen en lo que modifica el efecto (transitividad).");
  }
  calc2();

  /* Cómo leer un metanálisis en red */
  b.appendChild(el("h4",{class:"mt-h"},["Cinco preguntas para leer un metanálisis en red"]));
  b.appendChild(el("ol",{class:"nm-pasos"}, [
    ["¿Cómo es la red?", "Mira el diagrama: qué intervenciones incluye, si está el tratamiento estándar y qué comparaciones tienen evidencia directa, indirecta o ambas. Una red confiable incluye todas las intervenciones relevantes."],
    ["¿Se cumplen los supuestos?", "Transitividad: los ensayos de las distintas comparaciones se parecen en los factores que modifican el efecto. Coherencia: la evidencia directa y la indirecta coinciden. Confía más si los autores los evaluaron, mejor aún comparación por comparación."],
    ["¿Qué tan grande es el efecto?", "Como en cualquier metanálisis, lee la estimación y su intervalo para la comparación que te interesa, en términos relativos (RR, OR) y absolutos (diferencia de riesgos); en desenlaces continuos, la diferencia de medias."],
    ["¿Qué dice el ranking, y qué no?", "Muchas redes ordenan los tratamientos con probabilidades, puntajes p o SUCRA. El orden no tiene en cuenta cuánto difieren los efectos ni la certeza de la evidencia: no decidas solo con él."],
    ["¿Qué tanta certeza hay?", "Una red confiable califica la certeza de cada comparación, por ejemplo con GRADE (de alta a muy baja). Un tratamiento puede quedar primero en el ranking con certeza baja."]
  ].map(x=> el("li",null,[ el("strong",null,[x[0] + " "]), x[1] ]))));
  b.appendChild(el("p",null,["Para aplicarlo a tu paciente, suma a lo anterior si la red responde los desenlaces que importan, si sus estudios se parecen a tu contexto y el balance entre beneficios y daños, los valores y preferencias, los recursos y la factibilidad. El artículo de referencia lo ilustra con una red de 34 estudios sobre terapias mínimamente invasivas para la obstrucción prostática benigna, donde ningún ensayo comparaba esas terapias entre sí."]));
  b.appendChild(M.sourceLine("Fuentes: Puerto Niño y Brignardello-Petersen (2023), cómo leer un metanálisis en red; Bucher y colaboradores (1997), comparación indirecta ajustada. Red y valores ficticios, para practicar."));
}

/* ============================================================ RUTA R1: GUÍAS DE PRÁCTICA CLÍNICA Y COSTO-EFECTIVIDAD */
const AGREE = [ ["Alcance y objetivo", 3], ["Participación de los implicados", 3], ["Rigor en la elaboración", 8], ["Claridad de la presentación", 3], ["Aplicabilidad", 4], ["Independencia editorial", 2] ];
const AG = { evaluadores:2, prom:AGREE.map(()=> 4) };
const CE = { cn:"12.000.000", cc:"8.000.000", en:"6,2", ec:"5,8", umbral:"" };
function agreeSVG(sc){
  const W = VW(780, 344), fS = letra("ax-s"), lS = interl("ax-s"), etq = AGREE.map((d,i)=> (i + 1) + ". " + d[0]);
  const R = anchoTx("100 %", "ax-s ax-b") + 10, anchoEt = anchoMax(etq, "ax-s"), lado = !MOB() && anchoEt + 18 <= W*0.42; /* etiqueta a la izquierda solo si cabe; si no, encima de la barra */
  const L = lado ? anchoEt + 18 : anchoTx("0 %", "ax-s")/2 + 4, barra = Math.max(18, fS + 6), sx = p=> L + (W - L - R)*p;
  const filas = AGREE.map((d,i)=> lado ? { ls:[etq[i]], h:Math.max(VW(36, 52), barra + 12) } : (()=>{ const ls = envuelve(etq[i], "ax-s ax-b", W - L); return { ls, h:ls.length*lS + barra + 12 }; })());
  const T = 10, H = T + filas.reduce((a2, f)=> a2 + f.h, 0) + fS + 14, s = svgEl(W, H, "agree-svg", "Puntaje escalado de cada dominio de AGREE II");
  [0, 0.25, 0.5, 0.75, 1].forEach(p=>{ sv("line",{x1:sx(p), x2:sx(p), y1:T, y2:H - fS - 12, class:"grid-l"}, s); tx(s, sx(p), H - 6, fmt(p*100, 0) + " %", "ax-s", "middle"); });
  let y = T;
  AGREE.forEach((d,i)=>{ const g = sv("g",{class:"ag-row"}, s), p = sc[i], f = filas[i];
    if(lado){ const yb = y + (f.h - barra)/2; tx(g, L - 10, yb + barra/2 + fS*0.35, etq[i], "ax-s", "end"); sv("rect",{x:L, y:yb, width:Math.max(2, sx(p) - L), height:barra, rx:3, class:"ag-bar"}, g); tx(g, sx(p) + 6, yb + barra/2 + fS*0.35, fmt(p*100, 0) + " %", "ax-s ax-b"); }
    else { txs(g, L, y + fS, f.ls, "ax-s ax-b", "start", lS); const yb = y + f.ls.length*lS + 4; sv("rect",{x:L, y:yb, width:Math.max(2, sx(p) - L), height:barra, rx:3, class:"ag-bar"}, g); tx(g, Math.min(sx(p) + 6, W - R + 4), yb + barra/2 + fS*0.35, fmt(p*100, 0) + " %", "ax-s ax-b"); }
    y += f.h;
    activable(g, d[0] + ": " + fmt(p*100, 0) + " %"); bindTip(g, ()=> "<h5>Dominio " + (i + 1) + ". " + esc(d[0]) + "</h5><p>" + d[1] + " ítems · puntaje escalado <strong>" + fmt(p*100, 1) + " %</strong></p><p class='tip-links'>" + enlace("https://www.agreetrust.org/resource-centre/agree-ii/", "Instrumento y manual de AGREE II") + "</p>"); });
  return s;
}
function planoSVG(dc, de, umbral){
  const W = VW(520, 344), H = VW(360, 330), fS = letra("ax-s"), lS = interl("ax-s"), m = 8, top = lS + 8, bot = H - lS - 6, cx = W/2, cy = (top + bot)/2;
  const s = svgEl(W, H, "plano-svg", "Plano de costo-efectividad"), ocup = [];
  sv("line",{x1:m, x2:W - m, y1:cy, y2:cy, class:"axis-l"}, s); sv("line",{x1:cx, x2:cx, y1:top, y2:bot, class:"axis-l"}, s);
  /* los extremos de los ejes van fuera de los cuadrantes; los nombres de los cuadrantes, en sus esquinas */
  const pon = (x, y, t, cls, anchor)=>{ tx(s, x, y, t, cls, anchor); ocup.push(cajaTx(x, y, t, cls, anchor)); };
  pon(cx, fS + 2, "Más costosa", "ax-s", "middle"); pon(cx, H - 6, "Menos costosa", "ax-s", "middle");
  pon(m, cy + fS + 6, "← Menos efectiva", "ax-s", "start"); pon(W - m, cy + fS + 6, "Más efectiva →", "ax-s", "end");
  const anchoC = W/2 - m - 16;
  envuelve("Más efectiva y más costosa", "ax-s ax-muted", anchoC).forEach((l,i)=> pon(W - m, top + fS + 4 + i*lS, l, "ax-s ax-muted", "end"));
  pon(m, top + fS + 4, "Dominada", "ax-s ax-b pl-domd", "start"); pon(W - m, bot - 8, "Dominante", "ax-s ax-b pl-dom", "end");
  /* el punto no llega a la esquina: se acerca al centro hasta no tapar el nombre del cuadrante */
  let kx = 0, ky = 0, pc = null;
  for(const f of [0.75, 0.65, 0.55, 0.45, 0.35]){
    kx = f*(W/2 - m)/Math.max(Math.abs(de), 1e-9); ky = f*(cy - top)/Math.max(Math.abs(dc), 1e-9);
    const qx = cx + de*kx, qy = cy - dc*ky; pc = [qx - 13, qy - 13, qx + 13, qy + 13];
    if(!choca(pc, ocup)) break; }
  ocup.push(pc);
  if(umbral > 0){ /* recta costo = umbral × efecto, desde el origen hasta el borde del cuadrante superior derecho */
    let X = (W/2 - m)/kx, y2 = cy - umbral*X*ky; if(y2 < top){ X = (cy - top)/(umbral*ky); y2 = top; }
    const x2 = cx + X*kx; sv("line",{x1:cx, y1:cy, x2:x2, y2:y2, class:"pl-umbral"}, s);
    let sitio = null; for(const t of [1, 0.85, 0.7, 0.55]){ for(const [dx, dy, an] of [[-6, fS + 6, "end"], [8, fS*0.35, "start"], [-6, -8, "end"]]){ const x = cx + (x2 - cx)*t + dx, y = cy + (y2 - cy)*t + dy, c = cajaTx(x, y, "Umbral", "ax-s", an);
      if(c[0] >= 0 && c[2] <= W && c[1] >= top && c[3] <= cy && !choca(c, ocup)){ sitio = [x, y, an]; break; } } if(sitio) break; }
    if(sitio) tx(s, sitio[0], sitio[1], "Umbral", "ax-s", sitio[2]); }
  const px = cx + de*kx, py = cy - dc*ky, g = sv("g",{class:"pl-pt"}, s); sv("circle",{cx:px, cy:py, r:9}, g);
  activable(g, "Nueva frente al comparador"); bindTip(g, ()=> "<h5>Nueva frente al comparador</h5><p>Δ costo: " + fmt(dc) + "</p><p>Δ efecto: " + fmt(de, 2) + " AVAC</p>");
  return s;
}
function guias(){
  const b = $("guias");
  b.appendChild(el("p",null,["Una guía de práctica clínica convierte la evidencia en recomendaciones. Antes de seguirla, conviene evaluar cómo se hizo: el instrumento internacional es AGREE II. En Colombia, las guías del Ministerio de Salud se elaboran con un manual metodológico que incluye la evaluación económica; las guías publicadas están en el portal de guías de práctica clínica del Ministerio y los manuales metodológicos en el IETS."]));
  M.sub(b, "guias-agree", "AGREE II: puntaje de cada dominio", "23 ítems en seis dominios; cada ítem se califica de 1 (muy en desacuerdo) a 7 (muy de acuerdo). Se recomienda que evalúen al menos dos personas, idealmente cuatro.");
  b.appendChild(M.chips([1,2,3,4].map(n=> ({ id:String(n), label:n + (n === 1 ? " evaluador" : " evaluadores") })), String(AG.evaluadores), id=>{ AG.evaluadores = Number(id); calcAg(); }, "Número de evaluadores"));
  const f = el("div",{class:"ag-form"});
  AGREE.forEach((d,i)=>{ const id = "ag-" + i, r = el("input",{type:"range", id:id, min:"1", max:"7", step:"0.25", value:String(AG.prom[i])}), o = el("output",{for:id, class:"m-unit"},[fmt(AG.prom[i], 2)]);
    r.addEventListener("input", ()=>{ AG.prom[i] = Number(r.value); o.textContent = fmt(AG.prom[i], 2); calcAg(); });
    f.appendChild(el("label",{for:id},[(i + 1) + ". " + d[0] + " (" + d[1] + " ítems): promedio de los ítems", el("span",{class:"m-ctrl"},[r, o])])); });
  b.appendChild(f);
  const agBox = el("div",{class:"chart-box"}), agTab = el("div"), agLec = M.reading();
  b.appendChild(M.howTo("cada barra es el puntaje escalado de un dominio, de 0 a 100 %. Los dominios se interpretan por separado: no se suman en un puntaje total.")); b.appendChild(agBox); b.appendChild(agTab); b.appendChild(agLec);
  b.appendChild(M.sourceLine("Puntaje escalado = (obtenido − mínimo posible) ÷ (máximo posible − mínimo posible), según el manual de AGREE II. Valores de partida neutros: muévelos con tu evaluación."));
  function calcAg(){
    const e = AG.evaluadores, sc = AGREE.map((d,i)=>{ const min = 1*d[1]*e, max = 7*d[1]*e, ob = AG.prom[i]*d[1]*e; return (ob - min)/(max - min); });
    agBox.innerHTML = ""; agBox.appendChild(agreeSVG(sc));
    agTab.innerHTML = ""; agTab.appendChild(M.tabla(["Dominio","Obtenido","Mínimo","Máximo","Escalado"], AGREE.map((d,i)=> [(i + 1) + ". " + d[0], fmt(AG.prom[i]*d[1]*e, 1), fmt(d[1]*e), fmt(7*d[1]*e), fmt(sc[i]*100, 1) + " %"]), "ag-tab"));
    const iMax = sc.indexOf(Math.max(...sc)), iMin = sc.indexOf(Math.min(...sc));
    const primera = Math.abs(sc[iMax] - sc[iMin]) < 1e-9 ? "Todos los dominios tienen el mismo puntaje (" + fmt(sc[iMax]*100, 0) + " %): mueve los deslizadores con tu evaluación." : "El dominio más fuerte es <strong>" + AGREE[iMax][0].toLowerCase() + "</strong> (" + fmt(sc[iMax]*100, 0) + " %) y el más débil, <strong>" + AGREE[iMin][0].toLowerCase() + "</strong> (" + fmt(sc[iMin]*100, 0) + " %).";
    M.setReading(agLec, primera + " AGREE II no fija un umbral universal de calidad: cada grupo lo acuerda; por ejemplo, exigir más de 70 % en rigor en la elaboración. Con " + e + (e === 1 ? " evaluador" : " evaluadores") + (e < 2 ? ", el manual recomienda sumar al menos otra persona." : "."));
  }
  calcAg();

  M.sub(b, "guias-rcei", "Costo-efectividad: la razón incremental", "La razón de costo-efectividad incremental (RCEI) divide la diferencia de costos por la diferencia de efectos entre dos alternativas.");
  const cf = el("div",{class:"nota-form"});
  [["cn","Costo de la alternativa nueva (pesos)"],["cc","Costo del comparador (pesos)"],["en","Efecto de la nueva (AVAC)"],["ec","Efecto del comparador (AVAC)"],["umbral","Umbral de disposición a pagar por AVAC (opcional)"]].forEach(c=>{
    const i = el("input",{type:"text", inputmode:"decimal", id:"ce-" + c[0], value:CE[c[0]]}); i.addEventListener("input", ()=>{ CE[c[0]] = i.value; calcCe(); }); cf.appendChild(el("label",{for:"ce-" + c[0]},[c[1], i])); });
  b.appendChild(cf);
  b.appendChild(el("p",{class:"muted small"},["Los valores de partida son ficticios. AVAC: año de vida ajustado por calidad. El aula no propone un umbral: escríbelo si tu análisis usa uno."]));
  const ceOut = el("div",{class:"ce-grid"}), ceLec = M.reading();
  b.appendChild(ceOut); b.appendChild(ceLec);
  b.appendChild(M.sourceLine("RCEI = (costo nueva − costo comparador) ÷ (efecto nueva − efecto comparador). Los estudios económicos se reportan con CHEERS 2022."));
  /* pesos: el punto separa miles; AVAC: la coma o el punto separan decimales */
  const pesos = x=>{ const t = String(x).replace(/[\s$.]/g, "").replace(",", "."); return t === "" ? NaN : Number(t); };
  const decimal = x=>{ const t = String(x).replace(/\s/g, "").replace(",", "."); return t === "" ? NaN : Number(t); };
  function calcCe(){
    const cn = pesos(CE.cn), cc = pesos(CE.cc), en = decimal(CE.en), ec = decimal(CE.ec), um = pesos(CE.umbral);
    ceOut.innerHTML = "";
    if([cn, cc, en, ec].some(x=> !isFinite(x))){ M.setReading(ceLec, "Escribe los cuatro valores de costo y efecto."); return; }
    const dc = cn - cc, de = en - ec, rcei = de !== 0 ? dc/de : Infinity;
    const box = el("div",{class:"chart-box"}); box.appendChild(planoSVG(dc, de, isFinite(um) ? um : 0)); ceOut.appendChild(box);
    const k = el("div",{class:"kpis ce-kpis"}); [["Δ costo", fmt(dc) + " pesos"],["Δ efecto", fmt(de, 2) + " AVAC"],["RCEI", isFinite(rcei) ? fmt(rcei) + " pesos por AVAC" : "No se calcula (Δ efecto = 0)"]].forEach(x=> k.appendChild(el("div",{class:"kpi"},[ el("small",null,[x[0]]), el("strong",null,[x[1]]) ]))); ceOut.appendChild(k);
    let t;
    if(de > 0 && dc <= 0) t = "La alternativa nueva es <strong>dominante</strong>: más efectiva y no más costosa.";
    else if(de < 0 && dc >= 0) t = "La alternativa nueva está <strong>dominada</strong>: menos efectiva y no más barata.";
    else if(de > 0) t = "La nueva es más efectiva y más costosa: cada AVAC adicional cuesta <strong>" + fmt(rcei) + " pesos</strong>. " + (isFinite(um) ? (rcei <= um ? "Queda por debajo del umbral que escribiste, así que sería costo-efectiva con ese criterio." : "Supera el umbral que escribiste, así que no sería costo-efectiva con ese criterio.") : "Para decidir hace falta un umbral de disposición a pagar.");
    else if(de < 0) t = "La nueva es menos efectiva y más barata: se ahorran " + fmt(Math.abs(rcei)) + " pesos por cada AVAC que se pierde; la decisión depende del umbral y de la ética de renunciar a salud.";
    else t = "No hay diferencia de efecto: la comparación se reduce a los costos.";
    M.setReading(ceLec, t + " Lee también cómo se analizó la incertidumbre: una RCEI sin ese análisis dice poco.");
  }
  calcCe();
}

/* ============================================================ RUTA R2: PROTOCOLO Y AVANCE DE RESULTADOS */
/* Lista de verificación con avance guardado en el navegador. El texto va fuera de <label> para que sus enlaces no marquen la casilla. */
function listaVerificacion(b, clave, grupos){
  const saved = store.get(clave) || {}, total = grupos.reduce((a,g)=> a + g.items.length, 0);
  const prog = el("p",{class:"progress", "aria-live":"polite"}), bar = el("div",{class:"qz-bar"},[ el("span") ]);
  const upd = ()=>{ const n = Object.keys(saved).filter(k=> saved[k]).length; prog.textContent = "Tu avance: " + n + " de " + total + " puntos cumplidos."; bar.firstChild.style.width = (100*n/total) + "%"; };
  b.appendChild(prog); b.appendChild(bar);
  const grid = el("div",{class:"lv-grid"});
  grupos.forEach((g,gi)=>{
    const ul = el("ul",{class:"lv"});
    g.items.forEach((it,ii)=>{
      const id = clave + "-" + gi + "-" + ii, cb = el("input",{type:"checkbox", id:id, "aria-labelledby":id + "-t"}); cb.checked = !!saved[id];
      cb.addEventListener("change", ()=>{ saved[id] = cb.checked; store.set(clave, saved); upd(); });
      const ir = it.seccion && M.SEC[it.seccion] ? el("button",{type:"button", class:"btn btn-sm lv-ir"},["Herramienta: " + (M.SEC[it.seccion].toc || M.SEC[it.seccion].title)]) : null;
      if(ir) ir.addEventListener("click", ()=> irA(it.seccion));
      ul.appendChild(el("li",{class:"lv-i"},[cb, el("span",{id:id + "-t", class:"lv-t"},[it.t]), ir]));
    });
    grid.appendChild(el("article",{class:"card lv-card"},[ el("h4",null,[g.g]), ul ]));
  });
  b.appendChild(grid); upd();
}
const RG = { id:null };
function protocolo(){
  const b = $("protocolo");
  b.appendChild(el("p",null,["Un protocolo responde, antes de empezar, qué se va a estudiar, por qué, cómo y con qué cuidado ético. Esta lista sigue los elementos de Proyecto de investigación I: título, problema y pregunta, justificación, objetivos, marco teórico y metodología, más las consideraciones éticas. Marca lo que tu protocolo ya cumple; el avance queda guardado en este navegador."]));
  listaVerificacion(b, "aula-ic-protocolo", A.protocolo);
  b.appendChild(el("p",{class:"muted small"},["Síntesis docente del autor del aula a partir de los contenidos programáticos de Proyecto de investigación I."]));
  M.sub(b, "protocolo-riesgo", "¿En qué categoría de riesgo queda tu estudio?", "La Resolución 8430 de 1993 clasifica las investigaciones en salud en tres categorías (artículo 11). Elige la que describe tu estudio y confírmala con el comité de ética.");
  const out = el("div",{"aria-live":"polite"});
  b.appendChild(M.chips(A.riesgo8430.map(r=> ({ id:r.id, label:r.t })), RG.id, id=>{ RG.id = id; pinta(); }, "Categoría de riesgo"));
  b.appendChild(out);
  function pinta(){
    out.innerHTML = "";
    const r = A.riesgo8430.find(x=> x.id === RG.id);
    if(!r){ out.appendChild(el("p",{class:"muted"},["Elige una categoría para ver su definición y ejemplos."])); return; }
    out.appendChild(el("div",{class:"card riesgo-card riesgo-" + r.id},[ el("h4",null,[r.t]), el("p",null,[r.d]), el("p",{class:"muted"},[ el("strong",null,["Ejemplos de la norma: "]), r.ej ]),
      el("p",{class:"small"},["Resumen del artículo 11 de la Resolución 8430 de 1993. El texto completo manda."]) ]));
  }
  pinta();
}
function avance(){
  const b = $("avance");
  b.appendChild(el("p",null,["En Proyecto de investigación II el protocolo se vuelve datos: se recoge la información, se organiza la base, se controla su calidad y se presenta un primer avance de resultados. Esta lista sigue esos pasos."]));
  listaVerificacion(b, "aula-ic-avance", A.avance);
  b.appendChild(el("p",{class:"muted small"},["Síntesis docente del autor del aula a partir de los contenidos programáticos de Proyecto de investigación II."]));
  M.sub(b, "avance-diccionario", "Plantilla del diccionario de variables", "Descárgala, ábrela en Excel y llena una fila por variable de tu estudio. Las filas que trae son ejemplos para borrar.");
  const cab = ["Variable","Definición","Tipo","Escala","Unidad o categorías","Valores permitidos","Fuente del dato"];
  const filas = [
    ["codigo","Código del participante (nunca el nombre ni el documento)","Identificador","Nominal","Texto","P001 a P999","Asignado por el equipo"],
    ["edad","Edad cumplida al ingreso","Cuantitativa discreta","Razón","Años","18 a 110","Historia clínica"],
    ["nyha","Clase funcional de la NYHA al ingreso","Cualitativa ordinal","Ordinal","I, II, III, IV","I a IV","Historia clínica"],
    ["hb","Hemoglobina al ingreso","Cuantitativa continua","Razón","g/dL","3,0 a 22,0","Laboratorio"],
    ["muerte30","Muerte por cualquier causa a 30 días","Cualitativa nominal dicotómica","Nominal","Sí, No","Sí o No","Seguimiento"] ];
  b.appendChild(M.tabla(cab, filas, "dic-tab"));
  const dl = el("button",{type:"button", class:"btn btn-primary"},["Descargar la plantilla (CSV)"]);
  dl.addEventListener("click", ()=> M.downloadCSV("diccionario_de_variables.csv", cab, filas));
  b.appendChild(el("div",{class:"tools-row"},[dl]));
}

/* ============================================================ TU CURSO: RUTAS Y EVALUACIÓN */
const ANIO_KEY = "aula-ic-anio";
const anioGuardado = ()=>{ try{ return localStorage.getItem(ANIO_KEY) || "conjunta"; }catch(e){ return "conjunta"; } };
const guardaAnio = v=>{ try{ localStorage.setItem(ANIO_KEY, v); }catch(e){} };
const irA = id=>{ M.openSection(id); M.scrollSoon("sec-" + id); };
/* Pestañas accesibles: role="tablist", flechas, Inicio y Fin; tabindex móvil */
function pestanas(opciones, activa, alElegir, rotulo){
  const lista = el("div",{class:"tabs", role:"tablist", "aria-label":rotulo});
  const botones = opciones.map(o=>{
    const b = el("button",{type:"button", role:"tab", class:"tab", id:"tab-" + o.id, "aria-selected":String(o.id === activa), tabindex:o.id === activa ? "0" : "-1", "aria-controls":"panel-tab-" + o.id},[o.label]);
    b.addEventListener("click", ()=> elegir(o.id, true)); lista.appendChild(b); return b;
  });
  function elegir(id, foco){
    botones.forEach((b,i)=>{ const on = opciones[i].id === id; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if(on && foco) b.focus(); });
    alElegir(id);
  }
  lista.addEventListener("keydown", e=>{
    const i = botones.indexOf(document.activeElement); if(i < 0) return;
    let j = null;
    if(e.key === "ArrowRight") j = (i + 1) % botones.length; else if(e.key === "ArrowLeft") j = (i - 1 + botones.length) % botones.length;
    else if(e.key === "Home") j = 0; else if(e.key === "End") j = botones.length - 1;
    if(j !== null){ e.preventDefault(); elegir(opciones[j].id, true); }
  });
  return { nodo:lista, elegir:elegir };
}
function tablaBloques(bloques){
  const t = el("table",{class:"cmp-table bloques-tab"}), tb = el("tbody");
  t.appendChild(el("thead",null,[ el("tr",null, ["Minutos","Bloque","Actividad","Entregable","En el aula"].map(x=> el("th",{scope:"col"},[x]))) ]));
  bloques.forEach(b=>{
    const apoyo = b.seccion && M.SEC[b.seccion] ? el("button",{type:"button", class:"btn btn-sm"},[M.SEC[b.seccion].toc || M.SEC[b.seccion].title]) : null;
    if(apoyo) apoyo.addEventListener("click", ()=> irA(b.seccion));
    tb.appendChild(el("tr",{class:b.descanso ? "descanso" : null},[
      el("td",{"data-label":"Minutos", class:"min"},[b.min]),
      el("th",{scope:"row", "data-label":"Bloque"},[b.bloque, b.eje ? el("span",{class:"eje"},[b.eje]) : null]),
      el("td",{"data-label":"Actividad"},[b.descanso ? "Pausa" : b.actividad || ""]),
      el("td",{"data-label":"Entregable"},[b.descanso ? "" : b.entregable || ""]),
      el("td",{"data-label":"En el aula"},[apoyo])
    ]));
  });
  t.appendChild(tb);
  return el("div",{class:"table-wrap"},[t]);
}
/* Alcance de cada bloque del curso: conjunta (R1 y R2), r1 o r2. Termina con los botones a sus preguntas y sus entregas. */
function alcance(clave, sec){
  const b = $(sec), R = A.rutas, r = R[clave], pref = clave === "conjunta" ? "conjunta" : clave;
  const p = el("div",{class:"ruta-panel alcance"});
  p.appendChild(el("h4",{class:"ruta-t"},[r.titulo]));
  if(r.fecha) p.appendChild(el("p",{class:"muted"},[r.fecha + " · " + r.duracion + " minutos"]));
  if(r.componentes) p.appendChild(el("p",{class:"tag-row"}, r.componentes.map(c=> el("span",{class:"tag-pill"},[c]))));
  if(r.resumen) p.appendChild(el("p",null,[r.resumen]));
  if(r.objetivos){ p.appendChild(el("h5",{class:"ruta-fecha"},["Objetivos"])); p.appendChild(el("ol",{class:"steps"}, r.objetivos.map(o=> el("li",null,[o])))); }
  if(r.contenidos){ p.appendChild(el("h5",{class:"ruta-fecha"},["Contenidos de la sesión"]));
    p.appendChild(el("div",{class:"cont-grid"}, r.contenidos.map(c=>{ const ir = c.seccion && M.SEC[c.seccion] ? el("button",{type:"button", class:"btn btn-sm"},["Abrir: " + (M.SEC[c.seccion].toc || M.SEC[c.seccion].title)]) : null;
      if(ir) ir.addEventListener("click", ()=> irA(c.seccion)); return el("article",{class:"card cont-card"},[ el("h5",null,[c.t]), el("p",null,[c.d]), ir ]); }))); }
  r.sesiones.forEach(s=>{ p.appendChild(el("h5",{class:"ruta-fecha"},[s.fecha])); p.appendChild(tablaBloques(s.bloques)); });
  if(r.independiente) p.appendChild(el("p",{class:"callout"},[ el("strong",null,["Trabajo independiente. "]), r.independiente ]));
  if(r.nota) p.appendChild(el("p",{class:"callout callout-warn"},[r.nota]));
  if(clave === "conjunta") p.appendChild(el("p",{class:"callout"},[ el("strong",null,["Tarea para los dos grupos. "]), R.tarea ]));
  const q = el("button",{type:"button", class:"btn btn-primary"},["Responder las preguntas"]), e = el("button",{type:"button", class:"btn"},["Ir a las entregas"]);
  q.addEventListener("click", ()=> irA(pref + "-preguntas")); e.addEventListener("click", ()=> irA(pref + "-entregas"));
  p.appendChild(el("div",{class:"tools-row"},[q, e]));
  b.appendChild(p);
}
const redondea1 = x=> Math.round((x + 1e-9)*10)/10;
function notaDefinitiva(v){ /* v: { taller, ficha1, ficha2, practica, particip } en la escala de 0 a 5 */
  const W = {}; A.evaluacion.criterios.forEach(c=> W[c.id] = c.peso);
  const fichas = (v.ficha1 + v.ficha2)/2, aportes = { taller:W.taller*v.taller, fichas:W.fichas*fichas, practica:W.practica*v.practica, particip:W.particip*v.particip };
  const total = aportes.taller + aportes.fichas + aportes.practica + aportes.particip;
  return { fichas, aportes, total, nota:redondea1(total) };
}
const EV = { anio:"r1", vals:{} };
function evaluacion(){
  const b = $("evaluacion"), E = A.evaluacion;
  b.appendChild(el("p",null,["La escala va de " + fmt(E.escala.min, 1) + " a " + fmt(E.escala.max, 1) + " y toda nota se expresa con un entero y un decimal. Las cuatro evidencias y sus pesos son los mismos para primer y segundo año; en segundo año la nota se registra por duplicado para Proyecto de investigación I y II."]));
  const anioRow = M.chips([{id:"r1", label:"Primer año (R1)"},{id:"r2", label:"Segundo año (R2)"}], EV.anio, id=>{ EV.anio = id; pintaCriterios(); armaCalc(); }, "Año");
  b.appendChild(anioRow);
  M.sub(b, "evaluacion-criterios", "Las cuatro evidencias");
  const crit = el("div"), barra = el("div",{class:"chart-box"});
  b.appendChild(barra); b.appendChild(crit);
  function pesosSVG(){
    const W = VW(760, 340), mob = MOB(), lS = interl("ax-s"), fS = letra("ax-s"), bh = Math.max(VW(40, 46), letra("pe-t") + 18), cls = ["pe-0","pe-1","pe-2","pe-3"];
    const crit = E.criterios.map(c=> ({ c, nombre: EV.anio === "r2" && c.nombreR2 ? c.nombreR2 : c.nombre }));
    /* en el celular los nombres van en una leyenda debajo de la barra: en las porciones angostas no caben */
    const ley = mob ? crit.map(o=> envuelve(fmt(o.c.peso*100, 0) + " % · " + o.nombre.split(" (")[0].split(":")[0], "ax-s", W - 24)) : [];
    const H = 6 + bh + (mob ? 14 + ley.reduce((a2, l)=> a2 + l.length*lS + 8, 0) : 8), s = svgEl(W, H, "pesos-svg", "Peso de cada evidencia en la nota");
    let x = 0, y = 6 + bh + 14;
    crit.forEach((o,i)=>{
      const c = o.c, nombre = o.nombre, w = W*c.peso, g = sv("g",{class:"pe " + cls[i]}, s), et = fmt(c.peso*100, 0) + " %";
      sv("rect",{x:x + 1, y:6, width:w - 2, height:bh, rx:6}, g);
      if(anchoTx(et, "pe-t") <= w - 8) tx(g, x + w/2, 6 + bh/2 + letra("pe-t")*0.35, et, "pe-t", "middle");
      if(mob){ sv("rect",{x:0, y:y, width:14, height:14, rx:3}, g); txs(g, 22, y + fS*0.85, ley[i], "ax-s", "start", lS); y += ley[i].length*lS + 8; }
      activable(g, nombre + ": " + et); bindTip(g, ()=> "<h5>" + esc(nombre) + "</h5><p>Peso: <strong>" + et + "</strong></p><p>" + esc(EV.anio === "r2" && c.evaluaR2 ? c.evaluaR2 : c.evalua) + "</p>");
      x += w;
    });
    return s;
  }
  function pintaCriterios(){
    barra.innerHTML = ""; barra.appendChild(pesosSVG());
    crit.innerHTML = "";
    crit.appendChild(M.tabla(["Evidencia","Peso","Qué se evalúa"], E.criterios.map(c=> [EV.anio === "r2" && c.nombreR2 ? c.nombreR2 : c.nombre, fmt(c.peso*100, 0) + " %", EV.anio === "r2" && c.evaluaR2 ? c.evaluaR2 : c.evalua])));
    if(EV.anio === "r2") crit.appendChild(el("p",{class:"callout callout-warn"},[A.rutas.r2.nota]));
  }
  M.sub(b, "evaluacion-calendario", "Calendario");
  const hoy = new Date().toISOString().slice(0,10), prox = E.calendario.find(c=> c.fecha && c.fecha >= hoy);
  b.appendChild(el("ol",{class:"cal"}, E.calendario.map(c=> el("li",{class:"cal-i" + (c.fecha && c.fecha < hoy ? " pasado" : "") + (c === prox ? " proximo" : "")},[
    el("span",{class:"cal-f"},[c.texto, c.fecha === hoy ? el("span",{class:"cal-hoy"},["Hoy"]) : c === prox ? el("span",{class:"cal-hoy"},["Lo siguiente"]) : null]),
    el("span",{class:"cal-q"},[c.que]), el("span",{class:"cal-e muted"},["Evidencia: " + c.evidencia]) ]))));
  M.sub(b, "evaluacion-calculadora", "Calculadora de la nota", "Escribe tus notas de 0,0 a 5,0. La segunda evidencia es el promedio de sus dos partes.");
  const form = el("div",{class:"nota-form"}), out = el("div",{class:"nota-out", "aria-live":"polite"});
  const botones = el("div",{class:"tools-row"}), ej = el("button",{type:"button", class:"btn"},["Usar el ejemplo"]), lim = el("button",{type:"button", class:"btn"},["Borrar"]);
  botones.appendChild(ej); botones.appendChild(lim);
  b.appendChild(form); b.appendChild(botones); b.appendChild(out);
  b.appendChild(el("p",{class:"muted small"},["El ejemplo usa notas inventadas, solo para mostrar la cuenta."]));
  const campos = ()=> [
    { k:"taller", l:"Taller de preguntas (40 %)" },
    { k:"ficha1", l:"Ficha de lectura crítica 1 (15 %)" },
    { k:"ficha2", l:"Ficha de lectura crítica 2 (15 %)" },
    { k:"practica", l:"Práctica con árbol y Mendeley (15 %)" },
    { k:"particip", l:"Participación y coevaluación (15 %)" } ];
  function armaCalc(){
    form.innerHTML = "";
    campos().forEach(c=>{
      const i = el("input",{type:"text", inputmode:"decimal", id:"nota-" + c.k, placeholder:"0,0 a 5,0", value: EV.vals[c.k] !== undefined ? String(EV.vals[c.k]).replace(".", ",") : ""});
      i.addEventListener("input", ()=>{ const t = i.value.trim(); if(t === "") delete EV.vals[c.k]; else EV.vals[c.k] = t; calcula(); });
      form.appendChild(el("label",{for:"nota-" + c.k},[c.l, i]));
    });
    calcula();
  }
  function calcula(){
    out.innerHTML = "";
    const cs = campos(), vals = {}, malos = [], vacios = [];
    cs.forEach(c=>{ const t = EV.vals[c.k]; if(t === undefined || String(t).trim() === ""){ vacios.push(c.l); return; }
      const x = parseFloat(String(t).replace(",", ".")); if(!isFinite(x) || x < E.escala.min || x > E.escala.max) malos.push(c.l); else vals[c.k] = x;
      const inp = form.querySelector("#nota-" + c.k); if(inp){ if(!isFinite(x) || x < E.escala.min || x > E.escala.max) inp.setAttribute("aria-invalid","true"); else inp.removeAttribute("aria-invalid"); } });
    if(malos.length){ out.appendChild(el("p",{class:"m-err"},["Revisa: " + malos.join("; ") + ". Cada nota va de 0,0 a 5,0."])); return; }
    if(vacios.length){ out.appendChild(el("p",{class:"muted"},["Faltan " + vacios.length + " de 5 notas para calcular: " + vacios.join("; ") + "."])); return; }
    const r = notaDefinitiva(vals);
    const filas = [
      [cs[0].l.replace(/ \(.*/,""), fmt(vals.taller, 1), "40 %", fmt(r.aportes.taller, 3)],
      ["Fichas 1 y 2 (promedio)", fmt(r.fichas, 2), "30 %", fmt(r.aportes.fichas, 3)],
      [cs[3].l.replace(/ \(.*/,""), fmt(vals.practica, 1), "15 %", fmt(r.aportes.practica, 3)],
      [cs[4].l.replace(/ \(.*/,""), fmt(vals.particip, 1), "15 %", fmt(r.aportes.particip, 3)] ];
    out.appendChild(M.tabla(["Evidencia","Nota","Peso","Aporte"], filas, "nota-tab"));
    out.appendChild(el("div",{class:"m-res nota-res"},[ el("span",{class:"m-res-k"},["Nota definitiva"]), el("strong",{class:"m-res-n"},[fmt(r.nota, 1)]),
      el("span",{class:"m-res-d"},["Suma exacta: " + fmt(r.total, 3) + ", redondeada a una décima."]),
      el("span",{class:"m-res-d muted"},[E.notaMinima === null ? "La nota mínima de aprobación se confirma con el reglamento de posgrado." : (r.nota >= E.notaMinima ? "Alcanza" : "No alcanza") + " la nota mínima de aprobación (" + fmt(E.notaMinima, 1) + ")."]) ]));
  }
  ej.addEventListener("click", ()=>{ Object.keys(E.ejemplo).forEach(k=> EV.vals[k] = E.ejemplo[k]); armaCalc(); });
  lim.addEventListener("click", ()=>{ EV.vals = {}; armaCalc(); });
  pintaCriterios(); armaCalc();
}

/* ============================================================ RESUMEN Y RELATO */
function picoSVG(){
  const mob = MOB(), W = VW(560, 340), H = VW(300, 420), s = svgEl(W, H, "pico-svg story-svg", "Esquemas PICO y PCC");
  const cols = [ { t:"Pregunta de efecto: PICO", f:[["P","Población"],["I","Intervención"],["C","Comparador"],["O","Desenlace"]], cl:"pi" },
                 { t:"Revisión de alcance: PCC", f:[["P","Población"],["C","Concepto"],["C","Contexto"]], cl:"pc" } ];
  const cw = mob ? W : (W - 24)/2;
  cols.forEach((c,j)=>{
    const x0 = mob ? 0 : j*(cw + 24), y0 = mob ? j*230 : 0, bh = mob ? 38 : 52, gap = mob ? 8 : 12;
    tx(s, x0, y0 + 18, c.t, "ax-t ax-b");
    c.f.forEach((f,i)=>{ const y = y0 + 32 + i*(bh + gap), g = sv("g",{class:"pico-b " + c.cl}, s);
      sv("rect",{x:x0, y:y, width:cw, height:bh, rx:8}, g);
      tx(g, x0 + 16, y + bh/2 + 9, f[0], "pico-l"); tx(g, x0 + 54, y + bh/2 + 6, f[1], "ax-t"); });
  });
  return s;
}
function familiasSVG(){
  const fam = [ { t:"Prueba diagnóstica", d:["Prueba diagnóstica"] }, { t:"Revisiones de la literatura", d:["Revisión sistemática o metanálisis","Revisión de alcance","Revisión narrativa"] },
    { t:"Experimentales: los investigadores asignan", d:["Ensayo clínico aleatorizado","Cuasiexperimental"] },
    { t:"Observacionales analíticos: comparan grupos", d:["Casos y controles","Cohorte","Estudio transversal analítico"] },
    { t:"Descriptivos: describen casos", d:["Reporte de caso","Serie de casos"] },
    { t:"Guías y evaluaciones económicas", d:["Guía de práctica clínica","Evaluación económica"] } ];
  const W = VW(560, 340), lT = interl("ax-t"), lK = interl("ax-s ax-b"), fT = letra("ax-t"), fK = letra("ax-s ax-b");
  const bloques = fam.map(f=> ({ f, tl:envuelve(f.t, "ax-s ax-b", W), ds:f.d.map(nm=> ({ d:disPor(nm), ls:envuelve(disPor(nm).nombre, "ax-t", W - 44) })) }));
  const H = 6 + bloques.reduce((a, b)=> a + b.tl.length*lK + 6 + b.ds.reduce((a2, x)=> a2 + x.ls.length*lT + 14, 0) + 6, 0), s = svgEl(W, H, "fam-svg story-svg", "Los " + DIS.length + " diseños del aula agrupados por familia");
  let y = 4;
  bloques.forEach((b, j)=>{
    txs(s, 0, y + fK, b.tl, "ax-s ax-b fam-k fam-" + j, "start", lK); y += b.tl.length*lK + 6;
    b.ds.forEach(x=>{ const d = x.d, rh = x.ls.length*lT + 8, g = sv("g",{class:"fam-d fam-" + j, "data-cod":d.cod}, s);
      sv("rect",{x:12, y:y, width:W - 12, height:rh, rx:Math.min(13, rh/2)}, g); txs(g, 28, y + 4 + (lT + fT*0.7)/2, x.ls, "ax-t", "start", lT);
      activable(g, d.nombre); bindTip(g, ()=> "<h5>" + esc(d.nombre) + "</h5><p>" + esc(d.guia) + " · " + esc(d.herramienta) + "</p>" + enlacesDiseno(d) + "<p class='tip-links'><a href='#sec-diseno' data-ir='diseno'>Ver en el árbol de decisión</a></p>"); y += rh + 6; });
    y += 6;
  });
  return s;
}
function matrizSVG(){
  const W = VW(560, 340), mob = MOB(), lS = interl("ax-s"), fS = letra("ax-s"), pad = 8, gap = 14;
  const fil = DIS.map(d=> ({ d, nom: mob ? d.nombre : d.nombre.replace("Revisión sistemática o metanálisis","Revisión sistemática").replace("Estudio transversal analítico","Transversal analítico"),
    guia: d.guia.replace(" (series quirúrgicas)",""), herr: d.herramienta.replace(/^Lista de JBI.*/, "Lista de JBI") }));
  const C1 = "ax-s", C2 = "ax-s ax-b mat-g", C3 = "ax-s mat-h", CH = "ax-s ax-b";
  let cab, xs = [], filas;
  if(!mob){ /* tres columnas con el ancho de su texto; si no caben, se reparten y el texto pasa a otra línea */
    const w = [anchoMax(fil.map(f=> f.nom).concat("Diseño"), C1), anchoMax(fil.map(f=> f.guia), C2), anchoMax(fil.map(f=> f.herr), C3)], disp = W - 2*pad - 2*gap, tot = w[0] + w[1] + w[2];
    /* ninguna columna queda más angosta que su palabra más larga; lo que sobra se descuenta de las que tienen holgura */
    const minW = [fil.map(f=> f.nom).concat("Diseño"), fil.map(f=> f.guia), fil.map(f=> f.herr)].map((col, i)=> anchoMax(col.flatMap(t=> t.split(/\s+/)), [C1, C2, C3][i]));
    let c = tot <= disp ? w.map((x, i)=> i === 2 ? x + disp - tot : x) : w.map((x, i)=> Math.max(minW[i], x*disp/tot));
    const exceso = c.reduce((a, x)=> a + x, 0) - disp, flex = c.map((x, i)=> x - minW[i]), sf = flex.reduce((a, x)=> a + x, 0);
    if(exceso > 0 && sf > 0) c = c.map((x, i)=> x - exceso*flex[i]/sf);
    xs = [pad, pad + c[0] + gap, pad + c[0] + c[1] + 2*gap];
    cab = ["Diseño","Guía de reporte","Herramienta"].map((t, i)=> envuelve(t, CH, c[i]));
    filas = fil.map(f=> { const ls = [envuelve(f.nom, C1, c[0]), envuelve(f.guia, C2, c[1]), envuelve(f.herr, C3, c[2])]; return { f, ls, h:Math.max(...ls.map(l=> l.length))*lS + 12 }; });
  } else {
    cab = [envuelve("Diseño · guía · herramienta", CH, W - 2*pad)];
    filas = fil.map(f=> { const a = envuelve(f.nom, "ax-s ax-b", W - 2*pad), b = envuelve(f.guia + " · " + f.herr, C3, W - 2*pad); return { f, a, b, h:(a.length + b.length)*lS + 12 }; });
  }
  const hc = Math.max(...cab.map(l=> l.length))*lS + 8, H = hc + filas.reduce((a, r)=> a + r.h + 4, 0), s = svgEl(W, H, "mat-svg story-svg", "Guía de reporte y herramienta por diseño");
  if(!mob) cab.forEach((ls, i)=> txs(s, xs[i], fS + 2, ls, CH, "start", lS)); else txs(s, pad, fS + 2, cab[0], CH, "start", lS);
  let y = hc;
  filas.forEach(r=>{ const d = r.f.d, g = sv("g",{class:"mat-r", "data-cod":d.cod}, s), b0 = y + 6 + fS*0.95;
    sv("rect",{x:0, y:y, width:W, height:r.h, rx:6, class:"mat-bg"}, g);
    if(!mob){ txs(g, xs[0], b0, r.ls[0], C1, "start", lS); txs(g, xs[1], b0, r.ls[1], C2, "start", lS); txs(g, xs[2], b0, r.ls[2], C3, "start", lS); }
    else { txs(g, pad, b0, r.a, "ax-s ax-b", "start", lS); txs(g, pad, b0 + r.a.length*lS, r.b, C3, "start", lS); }
    activable(g, d.nombre + ": " + d.guia + "; " + d.herramienta); bindTip(g, ()=> "<h5>" + esc(d.nombre) + "</h5><p>Guía: " + esc(d.guia) + "</p><p>Herramienta: " + esc(d.herramienta) + "</p>" + enlacesDiseno(d));
    y += r.h + 4; });
  return s;
}
function vancouverSVG(){
  const partes = [ ["Autores","Hopewell S, Chan AW, Collins GS, et al."], ["Título","CONSORT 2025 statement: updated guideline for reporting randomised trials."], ["Revista abreviada","BMJ."], ["Año; volumen: identificador","2025;389:e081123."], ["DOI","doi:10.1136/bmj-2024-081123"] ];
  const W = VW(560, 340), fK = letra("ax-s ax-b"), lT = interl("ax-t"), fT = letra("ax-t");
  const lK = interl("ax-s ax-b"), bloques = partes.map(p=> ({ kl:envuelve(p[0], "ax-s ax-b van-k", W - 20), ls:envuelve(p[1], "ax-t", W - 20) })), alto = b=> fK + (b.kl.length - 1)*lK + 4 + b.ls.length*lT + 6, H = bloques.reduce((a,b)=> a + alto(b) + 8, 0);
  const s = svgEl(W, H, "van-svg story-svg", "Partes de una referencia en estilo Vancouver");
  let y = 2;
  bloques.forEach((p,i)=>{ const g = sv("g",{class:"van-p van-" + i}, s), h = alto(p);
    sv("rect",{x:0, y:y, width:6, height:h, rx:3}, g);
    txs(g, 18, y + fK, p.kl, "ax-s ax-b van-k", "start", lK); txs(g, 18, y + fK + (p.kl.length - 1)*lK + 4 + fT*0.95, p.ls, "ax-t", "start", lT); y += h + 8; });
  return s;
}
function resumen(){
  const b = $("resumen");
  b.appendChild(el("p",null,["Este documento acompaña un curso de investigación clínica. Reúne en un solo lugar lo que se necesita para pasar de una pregunta clínica a un artículo: herramientas para practicar, calculadoras que muestran sus fórmulas y enlaces a las guías originales."]));
  b.appendChild(el("p",null,["Está organizado en cuatro partes. La primera ayuda a planear el estudio; la segunda, a leer y evaluar artículos; la tercera, a sintetizar evidencia y publicar; la cuarta reúne mapas mentales, glosario y referencias. Cada sección abre con su idea clave en una frase y termina con la pregunta siguiente."]));
  const r = efectoCalc({ a:15, n1:100, c:20, n2:100 });
  M.sub(b, "resumen-relato", "El recorrido, paso a paso", MOB() ? "Cada paso trae su gráfico; tócalo para ver el detalle." : "Desplázate: el gráfico de la derecha cambia con cada paso.");
  M.story(b, [
    { t:"Todo empieza con una pregunta bien formulada", d:"Una pregunta de efecto se arma con PICO: población, intervención, comparador y desenlace. Una revisión de alcance usa PCC: población, concepto y contexto.", cap:"Dos esquemas para dos tipos de pregunta", draw:picoSVG, note:"Fuentes: Cochrane Handbook y JBI.", sec:"temas" },
    { t:"El objetivo define el diseño, no el título", d:"El aula distingue " + DIS.length + " diseños: en los estudios primarios, según quién asignó la intervención, si hubo azar y cómo se formaron los grupos; en las revisiones, según cómo se buscó la evidencia. El árbol de decisión llega a cada uno con una a cinco preguntas.", cap:"Los " + DIS.length + " diseños del árbol, por familia", draw:familiasSVG, note:"Agrupación según las ramas del árbol de decisión del aula.", sec:"diseno" },
    { t:"Cuántos participantes: depende de la prevalencia y de la precisión", d:"Para estimar una prevalencia, el tamaño de la muestra depende de tres valores: la prevalencia que esperas, el error que aceptas (la precisión) y el nivel de confianza. Cambia los valores de los encabezados o la confianza y toca una celda: la tabla calcula cuántas personas necesitas. En la sección completa están las seis hojas del Excel y el tipo de muestreo.", cap:"Personas necesarias para estimar una prevalencia", draw:()=> tablaResumen(), note:"Fórmula de las hojas CAIN (categórica de población infinita o desconocida) y CAFI (categórica de población finita o conocida) del Excel de muestreo; n redondeado al entero superior.", sec:"muestra" },
    { t:"Cada diseño tiene su guía de reporte y su herramienta", d:"La guía dice qué debe contar el artículo; la herramienta, cuánto confiar en lo que cuenta. Un ensayo aleatorizado se reporta con CONSORT 2025 y se evalúa con RoB 2.", cap:"Guía de reporte y herramienta de evaluación por diseño", draw:matrizSVG, note:"Fuentes: red EQUATOR, riskofbias.info, JBI y QUADAS.", sec:"diseno" },
    { t:"Un efecto se lee con su tamaño y su precisión", d:"Con 15 de 100 eventos en el grupo tratado y 20 de 100 en el control, el RR es " + fmt(r.rr, 2) + ", pero su IC 95 % va de " + fmt(r.rrLo, 2) + " a " + fmt(r.rrHi, 2) + " e incluye 1: el estudio no demuestra diferencia. La reducción absoluta es de " + fmt(r.rar*100, 0) + " puntos y el NNT, " + fmt(Math.ceil(r.nnt - 1e-9)) + ".", cap:"Riesgos por grupo y efecto relativo con su intervalo", draw:()=> efectoSVG(r, true), note:"Ejemplo de la calculadora de efecto; IC por el método logarítmico.", sec:"efecto" },
    { t:"En una revisión con IA, la IA propone y el equipo decide", d:"Diez fases, del protocolo al reporte. En cada una la IA puede acelerar una tarea, y una persona verifica y toma la decisión final.", cap:"Las diez fases de una revisión sistemática con apoyo de IA", draw:()=> fasesSVG(true), note:"Basado en la declaración conjunta de Cochrane, Campbell, JBI y CEE (2025).", sec:"revision" },
    { t:"Publicar: citar bien y dar formato", d:"En Vancouver, cada referencia lleva autores, título, revista abreviada, año, volumen y páginas o identificador, y DOI. Mendeley Cite las inserta desde Word y evita errores de numeración.", cap:"Las partes de una referencia en estilo Vancouver", draw:vancouverSVG, note:"Ejemplo: CONSORT 2025 (BMJ 2025;389:e081123).", sec:"citas" }
  ]);
  M.sub(b, "resumen-preguntas", "Las preguntas del aula", "Cada pregunta abre su sección.");
  M.recorrido(b);
}

/* ============================================================ ENLACES A LAS FUENTES CON FICHA AL PASAR EL CURSOR */
/* Cada guía, herramienta, base de datos o documento nombrado en el texto se vuelve un enlace a su fuente (una vez por párrafo)
   y muestra una ficha con qué es y su cita. El registro está en CONTENIDO.enlaces. */
const FUENTE = {}, FRE = (C.enlaces || []).map(f=>{ FUENTE[f.id] = f; return { id:f.id, re:new RegExp(f.re) }; });
const NO_ENLAZAR = "a, button, .term, svg, input, select, option, textarea, label, .glossary, .ref-list, .sources-panel, .chart-tip, .src-tip, h1, h2, h3, h4, figcaption, .search-panel, pre, #body-finer, #body-orden-articulo, #body-ia-ajuste, #body-fuentes-metodo"; /* el módulo de método solo enlaza sus fuentes [n] */
function enlazar(root){
  if(!root || !FRE.length) return;
  const SEL = "p, li, td, dd, tbody th";
  const bloques = root.matches && root.matches(SEL) ? [root] : root.querySelectorAll(SEL);
  bloques.forEach(b=>{
    if(b.closest(NO_ENLAZAR)) return;
    const usados = new Set(), walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: t=> t.parentNode.closest(NO_ENLAZAR) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const textos = []; while(walker.nextNode()) textos.push(walker.currentNode);
    textos.forEach(tn=>{
      let node = tn, guard = 0;
      while(node && guard++ < 12){
        let mejor = null;
        FRE.forEach(f=>{ if(usados.has(f.id)) return; const m = f.re.exec(node.nodeValue); if(m && (!mejor || m.index < mejor.m.index || (m.index === mejor.m.index && m[0].length > mejor.m[0].length))) mejor = { m:m, id:f.id }; });
        if(!mejor) break;
        const f = FUENTE[mejor.id], antes = node.splitText(mejor.m.index), resto = antes.splitText(mejor.m[0].length);
        const a = el("a",{ href:f.url, target:"_blank", rel:"noopener", class:"src-link", "data-src":f.id, "aria-label":antes.nodeValue + " (abre " + f.t + " en una pestaña nueva)" },[antes.nodeValue]);
        antes.parentNode.replaceChild(a, antes); usados.add(mejor.id); node = resto;
      }
    });
  });
}
const srcTip = el("div",{ class:"src-tip", role:"tooltip", hidden:"" }); document.body.appendChild(srcTip);
function fichaFuente(a){
  const f = FUENTE[a.dataset.src]; if(!f) return;
  let host = ""; try{ host = new URL(f.url).hostname.replace(/^www\./, ""); }catch(e){}
  srcTip.innerHTML = "<strong>" + esc(f.t) + "</strong><p>" + esc(f.d) + "</p>" + (f.cita ? "<p class='src-cita'>" + esc(f.cita) + "</p>" : "") + "<p class='src-host'>Abre " + esc(host) + " ↗</p>";
  srcTip.hidden = false;
  const r = a.getBoundingClientRect(), w = Math.min(340, innerWidth - 24); srcTip.style.width = w + "px";
  const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width/2 - w/2));
  const h = srcTip.offsetHeight, arriba = r.top - h - 10 > 70;
  srcTip.style.left = left + "px"; srcTip.style.top = (arriba ? r.top - h - 10 : r.bottom + 10) + "px";
}
const ocultaFicha = ()=>{ srcTip.hidden = true; };
document.addEventListener("mouseover", e=>{ const a = e.target.closest && e.target.closest("a.src-link"); if(a) fichaFuente(a); });
document.addEventListener("mouseout", e=>{ if(e.target.closest && e.target.closest("a.src-link")) ocultaFicha(); });
document.addEventListener("focusin", e=>{ const a = e.target.closest && e.target.closest("a.src-link"); if(a) fichaFuente(a); else ocultaFicha(); });
document.addEventListener("keydown", e=>{ if(e.key === "Escape") ocultaFicha(); });
window.addEventListener("scroll", ocultaFicha, { passive:true });
/* Lo que se redibuja al interactuar (lecturas, fichas de diseño, fases, retroalimentación) también se enlaza */
let pendientes = new Set(), programado = false;
new MutationObserver(ms=>{
  ms.forEach(m=> m.addedNodes.forEach(n=>{ if(n.nodeType === 1 && !n.matches("a.src-link")) pendientes.add(n); else if(n.nodeType === 3 && n.parentElement) pendientes.add(n.parentElement.closest("p, li, td, dd, th") || n.parentElement); }));
  if(!programado && pendientes.size){ programado = true; requestAnimationFrame(()=>{ const l = [...pendientes]; pendientes = new Set(); programado = false; l.forEach(n=>{ if(n.isConnected) enlazar(n); }); }); }
}).observe(document.getElementById("main"), { childList:true, subtree:true });
/* El panel de fuentes reúne también las guías, herramientas y bases enlazadas en el texto */
if(C.enlaces && C.fuentes){ const ya = new Set(); C.fuentes.forEach(g=> g.items.forEach(i=> ya.add(i.url)));
  const extra = C.enlaces.filter(f=> !ya.has(f.url)).map(f=> ({ label:f.t, url:f.url }));
  if(extra.length) C.fuentes.push({ grupo:"Guías, herramientas, bases de datos y programas citados", items:extra }); }

/* Perfiles públicos del autor en la portada y en el pie (una sola vez, aunque el documento se redibuje) */
function perfilesAutor(){
  const P = C.meta.perfiles || []; if(!P.length) return;
  const fila = ()=> el("p",{class:"perfiles"}, P.map(p=> el("a",{href:p.url, target:"_blank", rel:"noopener me"},[p.t])));
  const by = document.getElementById("byline"); if(by && !by.querySelector(".perfiles")) by.appendChild(fila());
  const pie = document.getElementById("footer-author"); if(pie && !pie.nextElementSibling?.classList.contains("perfiles")) pie.after(fila());
  /* el motor escribe el pie después de dibujar las secciones: se reemplaza por una sola línea con nombre y títulos */
  setTimeout(()=>{ const p = document.getElementById("footer-author"); if(p) p.innerHTML = "Elaboración: <strong>" + esc(C.meta.autor) + "</strong>. " + esc(C.equipo[0].rol); }, 0);
}

M.iniciar({
  contenido: C, secciones: SECCIONES, partes: PARTES, ideas: IDEAS,
  entidad: { nombre:"diseño", inicial:null, valida: cod=> !!disCod(cod) },
  render(){ perfilesAutor(); resumen(); alcance("conjunta", "conjunta-alcance"); alcance("r1", "r1-alcance"); alcance("r2", "r2-alcance"); evaluacion();
    const F = window.AULA_FORM; if(F){ [["C","conjunta"],["R1","r1"],["R2","r2"]].forEach(x=>{ F.evaluar($(x[1] + "-preguntas"), x[0]); F.entregas($(x[1] + "-entregas"), x[0]); }); F.docente($("docente")); F.articulos($("articulos")); } temas(); pregunta(); const AM = window.AULA_METODO; if(AM){ AM.finer($("finer")); } diseno(); muestra(); variables(); protocolo(); practica(); efecto(); pronostico(); diagnostica(); metanalisis(); guias(); revision(); if(AM) AM.iaAjuste($("ia-ajuste")); avance(); citas(); if(AM){ AM.orden($("orden-articulo")); AM.fuentes($("fuentes-metodo")); } formato(); publicacion(); recursos(); if(AM) ["finer","orden-articulo","ia-ajuste","fuentes-metodo"].forEach(id=> $(id).querySelectorAll("p, li, dd, blockquote").forEach(n=> n.dataset.dec = "1")); /* sin enlaces automáticos: el módulo solo enlaza sus fuentes [n] */ enlazar(document.getElementById("accordion")); },
  indice(){
    return DIS.map(d=> ({ type:"Diseño", label:d.nombre, detail:d.guia + " · " + d.herramienta, sec:"diseno", anchor:"diseno-selector", cod:d.cod }))
      .concat(MU.calculadoras.map(h=> ({ type:"Tamaño de muestra", label:h.t, detail:"Hoja " + h.hoja + " del Excel", sec:"muestra", anchor:"muestra-calculadora" })))
      .concat(A.fases.map(f=> ({ type:"Fase de la revisión", label:f.n + ". " + f.nombre, detail:f.entregable, sec:"revision", anchor:"revision-fases" })))
      .concat(A.contenidos.map(c=> ({ type:"Tema", label:c.tema, detail:c.competencia, sec:"temas", anchor:"sec-temas" })));
  }
});
/* Enlace directo: #arbol, #ia o el id de una sección o subsección abre la sección y baja hasta el punto */
function vaAlHash(){
  const h = decodeURIComponent((location.hash || "").slice(1)); if(!h) return;
  const id = ({ arbol:"diseno-arbol", ia:"diseno-ia" })[h] || h, t = document.getElementById(id) || document.getElementById("sec-" + id); if(!t) return;
  const item = t.closest(".acc-item"); if(item) M.openSection(item.id.replace(/^sec-/, ""));
  M.scrollSoon(t.id);
  /* si la carga de la página interrumpe el desplazamiento suave, se completa sin animación */
  setTimeout(()=>{ const r = t.getBoundingClientRect().top; if(Math.abs(r - 86) > 40) window.scrollTo({ top: r + window.scrollY - 86 }); }, 900);
}
if(document.readyState === "complete") setTimeout(vaAlHash, 200); else window.addEventListener("load", ()=> setTimeout(vaAlHash, 200)); window.addEventListener("hashchange", vaAlHash);
/* Lo que el estudiante escribió en el constructor de la pregunta (para la entrega de la pregunta, el título y los objetivos) */
function preguntaActual(){
  let st; try{ st = JSON.parse(localStorage.getItem(PQ_KEY) || "null"); }catch(e){} st = st || PQ;
  const T = TIPOS_PQ[st.tipo] || TIPOS_PQ.efecto, v = {}, faltan = [];
  T.campos.forEach(c=>{ const t = ((st.v || {})[st.tipo + c[0]] || "").trim(); if(!t) faltan.push(c[1]); v[c[0]] = t || c[2]; });
  return Object.assign({ tipo:T.label, campos:T.campos.map(c=> ({ k:c[0], l:c[1], v:((st.v || {})[st.tipo + c[0]] || "").trim() })), faltan }, T.arma(v));
}
window.AULA = { normInv, calcular, efectoCalc, notaDefinitiva, descriptiva, dxCalc, metaCalc, bindTip, preguntaActual };
})();
