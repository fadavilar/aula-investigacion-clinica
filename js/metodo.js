/* Módulo de método: evaluar la pregunta con FINER, orden del artículo, la IA como revisora y fuentes del módulo.
   Usa el motor (window.Motor) y los datos de data/contenidos.js (window.APP). Todo ocurre en el navegador. */
(function(){
"use strict";
const M = window.Motor, A = window.APP, el = M.el;

/* almacenamiento: la sesión para borradores; el navegador para el registro de uso de IA. Sin almacenamiento, funciona en memoria */
const hace = s=> ({ get(k){ try{ return JSON.parse(window[s].getItem(k) || "null"); }catch(e){ return null; } }, set(k, v){ try{ window[s].setItem(k, JSON.stringify(v)); }catch(e){} }, del(k){ try{ window[s].removeItem(k); }catch(e){} }, ok(){ try{ window[s].setItem("aula-ic-prueba","1"); window[s].removeItem("aula-ic-prueba"); return true; }catch(e){ return false; } } });
const SES = hace("sessionStorage"), LOC = hace("localStorage");

/* copia al portapapeles y avisa en msg */
function copia(texto, msg){
  const ok = ()=>{ msg.textContent = "Copiado."; setTimeout(()=> msg.textContent = "", 2500); }, no = ()=> msg.textContent = "Selecciona el texto y cópialo con Ctrl+C.";
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, no); else no();
}

/* marcas de cita [n]: enlace interno a la fuente n de #fuentes-metodo */
function irFuente(n){
  M.openSection("fuentes-metodo"); M.scrollSoon("fm-" + n);
  const li = document.getElementById("fm-" + n); if(li){ li.classList.add("fm-on"); setTimeout(()=>{ try{ li.focus({ preventScroll:true }); }catch(e){} }, 450); setTimeout(()=> li.classList.remove("fm-on"), 2600); }
}
function citaLink(n){
  const a = el("a",{ href:"#fm-" + n, class:"cita-fm", "aria-label":"Fuente " + n },["[" + n + "]"]);
  a.addEventListener("click", e=>{ e.preventDefault(); irFuente(n); });
  return a;
}
function citar(txt){
  const out = []; let ult = 0; const re = /\[(\d+)\]/g; let m;
  while((m = re.exec(txt))){ if(m.index > ult) out.push(txt.slice(ult, m.index)); out.push(citaLink(m[1])); ult = m.index + m[0].length; }
  if(ult < txt.length) out.push(txt.slice(ult));
  return out;
}

/* ============================================================ FINER */
const EST_FINER = { "":"Sin evaluar", si:"Cumple", parte:"Cumple en parte", no:"No cumple" };
function finer(b){
  const F = A.finer, KEY = "aula-ic-finer";
  const vacio = ()=> ({ q:"", ejemplo:false, c:{} });
  let st = SES.get(KEY) || vacio();
  const guarda = ()=> SES.set(KEY, st);
  const cri = k=> st.c[k] || (st.c[k] = { s:"", p:"" });

  b.appendChild(el("p",null, citar(F.intro)));
  M.sub(b, "finer-criterios", "Los cinco criterios");
  b.appendChild(el("div",{class:"grid3 finer-cards"}, F.criterios.map(c=> el("article",{class:"card finer-card"},[
    el("h4",null,[ el("span",{class:"finer-k", "aria-hidden":"true"},[c.k]), " " + c.n ]),
    el("p",null,[ el("strong",null,["Pregúntate: "]), c.preg ]),
    el("p",null,[ el("strong",null,["Si falla, prueba esto: "]), c.falla ]),
    el("p",{class:"muted small"},[ el("strong",null,["Verificación: "]) ].concat(citar(c.nota)))
  ]))));

  M.sub(b, "finer-evaluador", "Evalúa tu pregunta", "Marca cada criterio y escribe por qué. El borrador queda solo en esta pestaña del navegador y no se envía a ningún lado.");
  const ta = el("textarea",{ id:"finer-q", maxlength:"600", rows:"3", "aria-describedby":"finer-cont" });
  const cont = el("span",{ id:"finer-cont", class:"muted small", "aria-live":"polite" }), marca = el("span",{class:"finer-ej", hidden:""},["Ejemplo ficticio"]);
  b.appendChild(el("div",{class:"finer-q"},[ el("label",{for:"finer-q"},["Tu pregunta ", marca]), ta, cont ]));

  const ctrl = {};
  const lista = el("div",{class:"finer-form"});
  F.criterios.forEach(c=>{
    const sel = el("select",{ id:"finer-s-" + c.k }, Object.keys(EST_FINER).map(v=> el("option",{value:v},[EST_FINER[v]])));
    const por = el("input",{ type:"text", id:"finer-p-" + c.k, maxlength:"300", "aria-describedby":"finer-a-" + c.k });
    const av = el("span",{ id:"finer-a-" + c.k, class:"finer-aviso", role:"status" });
    sel.addEventListener("change", ()=>{ cri(c.k).s = sel.value; cambio(); });
    por.addEventListener("input", ()=>{ cri(c.k).p = por.value; cambio(); });
    ctrl[c.k] = { sel, por, av };
    lista.appendChild(el("fieldset",{class:"finer-fs"},[
      el("legend",null,[c.k + " · " + c.n]),
      el("label",{for:"finer-s-" + c.k},["Estado", sel]),
      el("label",{for:"finer-p-" + c.k},["Por qué", por]),
      av ]));
  });
  b.appendChild(lista);

  const res = el("div",{class:"finer-res", "aria-live":"polite"});
  b.appendChild(el("h4",null,["Resumen"])); b.appendChild(res);
  b.appendChild(el("p",{class:"callout"},[F.aviso]));
  const bEj = el("button",{type:"button", class:"btn"},["Cargar el ejemplo"]), bCop = el("button",{type:"button", class:"btn btn-primary"},["Copiar resumen"]), bBor = el("button",{type:"button", class:"btn"},["Borrar todo"]), msg = el("span",{class:"muted small", role:"status"});
  b.appendChild(el("div",{class:"tools-row"},[bCop, bEj, bBor, msg]));

  ta.addEventListener("input", ()=>{ st.q = ta.value; st.ejemplo = false; cambio(); });
  bEj.addEventListener("click", ()=>{ st = JSON.parse(JSON.stringify({ q:F.ejemplo.q, ejemplo:true, c:F.ejemplo.c })); pinta(); guarda(); });
  bBor.addEventListener("click", ()=>{ st = vacio(); SES.del(KEY); pinta(); msg.textContent = "Se borró el borrador."; });
  bCop.addEventListener("click", ()=> copia(texto(), msg));

  /* un criterio en parte o sin cumplir solo cuenta como evaluado si dice por qué */
  const falta = c=> (c.s === "parte" || c.s === "no") && !c.p.trim();
  function estado(k){ const c = cri(k); return c.s && !falta(c) ? c.s : ""; }
  function prioridades(){
    const pr = [];
    ["no","parte"].forEach(s=> F.criterios.forEach(c=>{ if(estado(c.k) === s) pr.push({ c, s }); }));
    return pr;
  }
  function texto(){
    const L = ["Evaluación de la pregunta con FINER" + (st.ejemplo ? " (ejemplo ficticio)" : ""), "Pregunta: " + (st.q.trim() || "[sin escribir]"), ""];
    F.criterios.forEach(c=>{ const x = cri(c.k); L.push(c.k + " · " + c.n + ": " + EST_FINER[estado(c.k)] + (x.p.trim() ? ". Por qué: " + x.p.trim() : "")); });
    L.push("", "Para mejorar primero:");
    const pr = prioridades();
    if(pr.length) pr.forEach(x=> L.push("- " + x.c.k + " · " + x.c.n + " (" + EST_FINER[x.s].toLowerCase() + "): " + x.c.falla)); else L.push("- Ningún criterio está en «No cumple» ni en «Cumple en parte».");
    L.push("", F.aviso);
    return L.join("\n");
  }
  function cambio(){ guarda(); resumen(); }
  function resumen(){
    cont.textContent = ta.value.length + " de 600 caracteres";
    marca.hidden = !st.ejemplo;
    F.criterios.forEach(c=>{ const x = cri(c.k), K = ctrl[c.k];
      K.av.textContent = falta(x) ? "Escribe por qué para que este criterio cuente como evaluado." : ""; });
    res.innerHTML = "";
    res.appendChild(el("ul",{class:"finer-lista"}, F.criterios.map(c=>{ const s = estado(c.k), x = cri(c.k);
      return el("li",{class:"fe-" + (s || "na")},[ el("strong",null,[c.k + " · " + c.n + ": "]), EST_FINER[s] + (falta(x) ? " (falta el porqué: aún no cuenta)" : "") + (x.p.trim() ? ". Por qué: " + x.p.trim() : "") ]); })));
    const pr = prioridades();
    res.appendChild(el("p",null,[ el("strong",null,["Para mejorar primero:"]) ]));
    res.appendChild(pr.length ? el("ol",null, pr.map(x=> el("li",null,[ el("strong",null,[x.c.k + " · " + x.c.n + " (" + EST_FINER[x.s].toLowerCase() + "). "]), x.c.falla ])))
      : el("p",{class:"muted"},["Ningún criterio está en «No cumple» ni en «Cumple en parte»."]));
  }
  function pinta(){
    ta.value = st.q || "";
    F.criterios.forEach(c=>{ const x = cri(c.k); ctrl[c.k].sel.value = x.s; ctrl[c.k].por.value = x.p; });
    resumen();
  }
  pinta();
}


/* ============================================================ ORDEN DEL ARTÍCULO */
/* Diagrama: en escritorio, la geometría de referencia (viewBox 680 × 510); en el celular se redibuja en columnas
   más angostas con letra de 13 px para que siga legible a 360 px. Los colores salen de variables CSS (.orden-svg). */
function ordenSVG(mob){
  const O = A.ordenArticulo, C = O.construccion, P = O.presentacion;
  /* posición en la presentación de cada paso de construcción (Pregunta y objetivos va al final de la introducción) */
  const destino = C.map(n=> n === "Pregunta y objetivos" ? P.indexOf("Introducción") : P.indexOf(n));
  const hecho = i=> i < 3;                      // pregunta, métodos y resultados: lo que hiciste
  const G = mob
    ? { W:300, xL:0, xR:170, w:130, h:44, y0:100, dy:52, f:12.5, fh:13.5, fs:12, cx:[65,235], cl:17, ch:13, cs:16 }
    : { W:680, xL:40, xR:430, w:210, h:38, y0:70, dy:50, f:14, fh:14, fs:12, cx:[145,535], cl:99, ch:99, cs:99 };
  const H = G.y0 + 8*G.dy + (mob ? 84 : 12);
  /* parte un rótulo en dos líneas si pasa de n caracteres (solo en el celular) */
  const parte = (txt, n)=>{ if(txt.length <= n) return [txt]; const w = txt.split(" "); let a = "", i = 0; while(i < w.length && (a + " " + w[i]).trim().length <= n){ a = (a + " " + w[i]).trim(); i++; } return [a, w.slice(i).join(" ")]; };
  const esc = M.esc || (s=> String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"));
  const etiqueta = (x, yc, txt, cls)=>{
    const partes = parte(txt, G.cl);
    return partes.map((t,k)=> '<text x="' + x + '" y="' + (yc + (partes.length > 1 ? (k ? 8 : -8) : 0)) + '" text-anchor="middle" dominant-baseline="central" font-size="' + G.f + '" font-weight="500" style="fill:var(--diag-' + cls + '-text)">' + esc(t) + '</text>').join("");
  };
  const caja = (x, i, txt, cls, punteada)=>{ const y = G.y0 + i*G.dy, yc = y + G.h/2;
    return '<rect x="' + x + '" y="' + y + '" width="' + G.w + '" height="' + G.h + '" rx="6" stroke-width="' + (mob ? 1 : 0.5) + '"' + (punteada ? ' stroke-dasharray="4 3"' : '') + ' style="fill:var(--diag-' + cls + '-bg);stroke:var(--diag-' + cls + '-stroke)"/>' + etiqueta(x + G.w/2, yc, txt, cls); };
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + G.W + ' ' + H + '" role="img" aria-labelledby="orden-t orden-d" class="orden-svg-el">';
  s += '<title id="orden-t">Orden de construcción frente a orden de presentación del artículo científico</title>';
  s += '<desc id="orden-d">Dos columnas. A la izquierda el orden en que se construye: pregunta y objetivos, métodos, resultados, introducción, discusión, conclusión, título y resumen. A la derecha el orden en que se presenta: título, resumen, introducción, métodos, resultados, discusión, conclusión y referencias. Las líneas unen cada sección con su posición en el artículo.</desc>';
  [["Orden de construcción","Cómo se hace el trabajo"],["Orden de presentación","Cómo lo lee el lector"]].forEach((t,k)=>{
    const lin = parte(t[0], G.ch).map(x=> [x, G.fh, 500, "text"]).concat(parte(t[1], G.cs).map(x=> [x, G.fs, 400, "muted"]));
    lin.forEach((l,j)=>{ const y = mob ? 14 + j*19 : (j ? 44 : 24);
      s += '<text x="' + G.cx[k] + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-size="' + l[1] + '" font-weight="' + l[2] + '" style="fill:var(--diag-' + l[3] + ')">' + l[0] + '</text>'; }); });
  const x1 = G.xL + G.w, x2 = G.xR, xm = (x1 + x2)/2;
  C.forEach((n,i)=>{ const ya = G.y0 + i*G.dy + G.h/2, yb = G.y0 + destino[i]*G.dy + G.h/2, cls = hecho(i) ? "teal" : "purple";
    s += '<path d="M' + x1 + ' ' + ya + 'C' + xm + ' ' + ya + ',' + xm + ' ' + yb + ',' + x2 + ' ' + yb + '" fill="none" style="stroke:var(--diag-' + cls + '-line)" stroke-width="1.5"' + (i === 0 ? ' stroke-dasharray="5 4"' : '') + ' opacity="0.8"/>'; });
  C.forEach((n,i)=> s += caja(G.xL, i, (i+1) + ". " + n, hecho(i) ? "teal" : "purple"));
  P.forEach((n,i)=> s += caja(G.xR, i, (i+1) + ". " + n, n === "Referencias" ? "gray" : (["Métodos","Resultados"].includes(n) ? "teal" : "purple"), n === "Referencias"));
  const ley = [["teal","Lo que hiciste",false],["purple","Lo que significa y cómo lo cuentas",false],["gray","Se reúne desde el inicio",true]];
  const yl = G.y0 + 8*G.dy + (mob ? 4 : 0);
  ley.forEach((l,k)=>{ const x = mob ? 0 : [40,170,430][k], y = mob ? yl + k*26 : yl;
    s += '<rect x="' + x + '" y="' + y + '" width="12" height="12" rx="2" stroke-width="0.5"' + (l[2] ? ' stroke-dasharray="3 2"' : '') + ' style="fill:var(--diag-' + l[0] + '-bg);stroke:var(--diag-' + l[0] + '-stroke)"/>';
    s += '<text x="' + (x + 18) + '" y="' + (y + 7) + '" text-anchor="start" dominant-baseline="central" font-size="' + (mob ? 12.5 : 12) + '" font-weight="400" style="fill:var(--diag-muted)">' + l[1] + '</text>'; });
  return s + '</svg>';
}
function orden(b){
  const O = A.ordenArticulo;
  O.textos.forEach(t=> b.appendChild(el("p",null, citar(t))));
  b.appendChild(el("p",{class:"callout callout-warn"},[ el("strong",null,["Aviso de esta app. "]), O.aviso ]));
  b.appendChild(el("p",null,[O.referencias]));

  M.sub(b, "orden-diagrama", "Del orden de construcción al orden de presentación", "Cada línea une una sección con su posición en el artículo publicado.");
  b.appendChild(el("figure",{class:"orden-wrap"},[ el("div",{class:"orden-svg", html:ordenSVG(M.MOB())}),
    el("figcaption",{class:"muted small"},["Diagrama de la app, basado en la guía editorial citada [7]; el paso 1 lo agrega esta app. La tabla de abajo tiene la misma información."]) ]));
  const cap = b.querySelector(".orden-wrap figcaption"); cap.innerHTML = ""; citar("Diagrama de la app, basado en la guía editorial citada [7]; el paso 1 lo agrega esta app. La tabla de abajo tiene la misma información.").forEach(n=> cap.append(n));

  M.sub(b, "orden-tabla", "La misma información en una tabla");
  b.appendChild(M.tabla(["Sección","Se construye en el paso","Se presenta en la posición","Por qué se construye ahí"],
    O.tabla.map(r=> [r[0], r[1], r[2], el("span",null, citar(r[3]))]), "orden-tab"));

  M.sub(b, "orden-practica", "Para practicar", "Ordena las ocho secciones según el orden de construcción recomendado. Usa las flechas: funcionan con el teclado.");
  const C = O.construccion, KEY = "aula-ic-orden";
  const inicial = ["Título","Discusión","Métodos","Resumen","Pregunta y objetivos","Conclusión","Resultados","Introducción"];
  let st = SES.get(KEY) || { orden: inicial.slice(), intentos: 0 };
  const lista = el("ol",{class:"orden-lista"}), out = el("div",{class:"orden-out", "aria-live":"polite"});
  const bCom = el("button",{type:"button", class:"btn btn-primary"},["Comprobar"]), bRe = el("button",{type:"button", class:"btn"},["Empezar de nuevo"]);
  b.appendChild(lista); b.appendChild(el("div",{class:"tools-row"},[bCom, bRe])); b.appendChild(out);
  const guarda = ()=> SES.set(KEY, st);
  function mueve(i, d, foco){
    const j = i + d; if(j < 0 || j >= st.orden.length) return;
    const t = st.orden[i]; st.orden[i] = st.orden[j]; st.orden[j] = t; guarda(); pinta();
    const bt = lista.children[j] && lista.children[j].querySelector(foco); if(bt && !bt.disabled) bt.focus(); else if(lista.children[j]) lista.children[j].querySelector("button:not([disabled])").focus();
  }
  function pinta(){
    lista.innerHTML = "";
    st.orden.forEach((n,i)=>{
      const up = el("button",{type:"button", class:"btn btn-sm orden-mv", "aria-label":"Subir " + n, disabled: i === 0 ? "" : null},["↑"]);
      const dn = el("button",{type:"button", class:"btn btn-sm orden-mv", "aria-label":"Bajar " + n, disabled: i === st.orden.length - 1 ? "" : null},["↓"]);
      up.addEventListener("click", ()=> mueve(i, -1, ".orden-up")); dn.addEventListener("click", ()=> mueve(i, 1, ".orden-dn"));
      up.classList.add("orden-up"); dn.classList.add("orden-dn");
      lista.appendChild(el("li",null,[ el("span",{class:"orden-n"},[n]), el("span",{class:"orden-bts"},[up, dn]) ]));
    });
  }
  bCom.addEventListener("click", ()=>{
    st.intentos++; guarda(); out.innerHTML = "";
    const bien = st.orden.filter((n,i)=> C[i] === n).length, mal = st.orden.filter((n,i)=> C[i] !== n);
    out.appendChild(el("p",{class:"q"},[bien + " de " + C.length + " están en la posición de construcción recomendada."]));
    if(mal.length) out.appendChild(el("p",null,["Aún no están en su lugar: " + mal.join(", ") + "."]));
    else out.appendChild(el("p",null,["¡Muy bien! Ese es el orden de construcción recomendado."]));
    if(mal.length && st.intentos >= 2){ out.appendChild(el("p",null,[ el("strong",null,["Solución: "]), C.map((n,i)=> (i+1) + ". " + n).join(" · ") ])); }
    else if(mal.length) out.appendChild(el("p",{class:"muted small"},["Mueve las que faltan y vuelve a comprobar. La solución completa aparece a partir del segundo intento."]));
  });
  bRe.addEventListener("click", ()=>{ st = { orden: inicial.slice(), intentos: 0 }; guarda(); out.innerHTML = ""; pinta(); });
  pinta();
}

/* ============================================================ LA IA COMO REVISORA */
/* Registro de uso de IA: un solo componente para esta sección y para la revisión sistemática (mismo almacenamiento).
   Campos según la política de revistas citada [5]; la declaración sigue las recomendaciones citadas [4]. */
const REG_KEY = "aula-ic-registro-ia", REG_VISTAS = [];
const REG_CAMPOS = [
  ["herr","Herramienta","Ej.: nombre del asistente de IA"],
  ["ver","Versión o modelo","Ej.: nombre y versión del modelo"],
  ["fab","Fabricante","Ej.: empresa que la ofrece"],
  ["fecha","Fecha de acceso",""],
  ["uso","Para qué se usó",""],
  ["tarea","Qué le pediste","Ej.: revisar la coherencia de los objetivos"],
  ["acep","Qué se aceptó","Ej.: la reformulación del objetivo 2"],
  ["rech","Qué se rechazó","Ej.: dos objetivos nuevos que no planteé"],
  ["verif","Cómo se verificó","Ej.: abrí cada referencia por su DOI"],
  ["resp","Responsables","Ej.: autoras y autores del estudio"]
];
/* Copia en memoria: si el navegador no deja guardar, el registro dura mientras la página esté abierta. */
let REG_MEM = [];
const regLee = ()=>{ const x = LOC.get(REG_KEY); if(Array.isArray(x)) REG_MEM = x; return REG_MEM.slice(); };
const regGuarda = L=>{ REG_MEM = L.slice(); LOC.set(REG_KEY, L); };
const regBorra = ()=>{ REG_MEM = []; LOC.del(REG_KEY); };
function registro(b, pref){
  const usos = A.iaAjuste.usos.concat((A.fases || []).map(f=> "Revisión: " + f.nombre));
  const form = el("div",{class:"decl"}), inp = {};
  REG_CAMPOS.forEach(c=>{
    const id = pref + "-" + c[0];
    const x = c[0] === "uso" ? el("select",{id}, usos.map(u=> el("option",null,[u])))
      : el("input",{ id, type: c[0] === "fecha" ? "date" : "text", placeholder: c[2] });
    inp[c[0]] = x; x.addEventListener("input", decl); x.addEventListener("change", decl);
    form.appendChild(el("label",{for:id},[c[1], x]));
  });
  if(pref === "rv") inp.uso.value = usos[usos.length - 1] && usos.find(u=> /^Revisión/.test(u)) || usos[0];
  const outD = el("pre",{class:"out", tabindex:"0"}), msg = el("span",{class:"muted small", role:"status"});
  const bCop = el("button",{type:"button", class:"btn btn-primary"},["Copiar declaración"]), bAdd = el("button",{type:"button", class:"btn"},["Agregar al registro"]);
  const tabla = el("div",{class:"reg-tabla"}), bCsv = el("button",{type:"button", class:"btn"},["Exportar CSV"]), bBor = el("button",{type:"button", class:"btn"},["Borrar registro"]);
  b.appendChild(form); b.appendChild(el("h4",null,["Declaración para la sección de métodos"])); b.appendChild(outD);
  b.appendChild(el("div",{class:"tools-row"},[bCop, bAdd, msg]));
  b.appendChild(el("h4",null,["Tu registro de uso de IA"]));
  b.appendChild(el("p",{class:"muted small"},[LOC.ok() ? "Queda guardado solo en este navegador. Exporta el CSV para conservarlo o adjuntarlo a tu proyecto." : "Este navegador no permite guardar datos: el registro dura mientras la página esté abierta. Exporta el CSV antes de cerrarla."]));
  b.appendChild(tabla); b.appendChild(el("div",{class:"tools-row"},[bCsv, bBor]));
  const v = (k, alt)=> (inp[k].value || "").trim() || alt;
  function decl(){
    outD.textContent = "Declaración de uso de inteligencia artificial. Se utilizó " + v("herr","[herramienta]") + " (" + v("ver","[versión o modelo]") + "; " + v("fab","[fabricante]") + "; fecha de acceso: " + v("fecha","[fecha]") + ") para " + v("uso","[uso]").toLowerCase() + ": " + v("tarea","[qué se le pidió]") + ". Se aceptó: " + v("acep","[qué se aceptó]") + ". Se rechazó: " + v("rech","[qué se rechazó]") + ". Los resultados se verificaron así: " + v("verif","[cómo se verificó]") + ". La IA no figura como autora; la responsabilidad del contenido es de " + v("resp","[responsables]") + ".";
  }
  function pinta(){
    const R = regLee(); tabla.innerHTML = "";
    if(!R.length){ tabla.appendChild(el("p",{class:"muted"},["Aún no hay entradas."])); return; }
    tabla.appendChild(M.tabla(["Fecha","Herramienta","Versión o modelo","Fabricante","Uso","Qué se aceptó","Qué se rechazó",""], R.map((r,i)=>{
      const x = el("button",{type:"button", class:"btn btn-sm", "aria-label":"Quitar la entrada " + (i+1)},["Quitar"]);
      x.addEventListener("click", ()=>{ const L = regLee(); L.splice(i,1); regGuarda(L); REG_VISTAS.forEach(f=> f()); });
      return [r.fecha || "—", r.herr || "—", r.ver || "—", r.fab || "—", r.uso || "—", r.acep || "—", r.rech || "—", x]; }), "reg-tab"));
  }
  REG_VISTAS.push(pinta);
  bCop.addEventListener("click", ()=> copia(outD.textContent, msg));
  bAdd.addEventListener("click", ()=>{
    const e = {}; REG_CAMPOS.forEach(c=> e[c[0]] = (inp[c[0]].value || "").trim());
    if(!e.herr && !e.tarea){ msg.textContent = "Escribe al menos la herramienta o qué le pediste."; return; }
    const L = regLee(); L.push(e); regGuarda(L); REG_VISTAS.forEach(f=> f()); msg.textContent = "Entrada agregada al registro.";
  });
  bCsv.addEventListener("click", ()=>{ const R = regLee(); if(!R.length){ msg.textContent = "El registro está vacío."; return; }
    M.downloadCSV("registro_uso_IA.csv", REG_CAMPOS.map(c=> c[1]), R.map(r=> REG_CAMPOS.map(c=> r[c[0]] || ""))); });
  bBor.addEventListener("click", ()=>{ if(!regLee().length) return; if(window.confirm("¿Borrar todas las entradas del registro de este navegador? No se puede deshacer.")){ regBorra(); REG_VISTAS.forEach(f=> f()); msg.textContent = "Registro borrado."; } });
  decl(); pinta();
}
function iaAjuste(b){
  const I = A.iaAjuste;
  b.appendChild(el("p",null,[I.idea]));
  M.sub(b, "ia-elementos", "Qué hace la IA y qué verificas tú, elemento por elemento");
  I.elementos.forEach(e=>{
    const msg = el("span",{class:"muted small", role:"status"}), bt = el("button",{type:"button", class:"btn btn-primary btn-sm"},["Copiar prompt"]);
    bt.addEventListener("click", ()=> copia(e.prompt, msg));
    b.appendChild(el("article",{class:"card ia-el", id:"ia-" + e.id},[
      el("h4",null,[e.t]),
      el("div",{class:"grid3 ia-tres"},[
        el("p",null,[ el("strong",null,["La IA puede: "]), e.puede ]),
        el("p",null,[ el("strong",null,["Tú verificas: "]), e.verificas ]),
        el("p",{class:"ia-alerta"},[ el("strong",null,["Alerta: "]), e.alerta ]) ]),
      el("pre",{class:"prompt-out", tabindex:"0", "aria-label":"Prompt para " + e.t.replace(/^\d+\.\s*/, "").toLowerCase()},[e.prompt]),
      el("div",{class:"tools-row"},[bt, msg]) ]));
  });
  M.sub(b, "ia-fuentes", "Qué dicen las fuentes");
  b.appendChild(el("ul",null, I.fuentes.map(t=> el("li",null, citar(t)))));
  M.sub(b, "ia-registro", "Registro de uso de IA", "Anota cada uso: herramienta, versión o modelo, fabricante, fecha de acceso, para qué la usaste, qué aceptaste y qué rechazaste. Es el mismo registro de la revisión sistemática.");
  registro(b, "ia");
}

/* ============================================================ FUENTES DEL MÓDULO */
function fuentes(b){
  b.appendChild(el("p",null,["Estas son las fuentes que respaldan las secciones 'Evalúa tu pregunta con FINER', 'Se escribe en un orden y se lee en otro', 'La IA como revisora, no como autora' y el selector de tipos de muestreo de '¿Cuántos participantes necesitas?'. Cada marca [n] de esas secciones lleva aquí. Junto a cada fuente verás qué respalda y cuál es su límite."]));
  const ol = el("ol",{class:"ref-list fm-list"});
  (A.fuentesMetodo || []).forEach(f=>{
    ol.appendChild(el("li",{ id:"fm-" + f.id, value: String(f.id), tabindex:"-1" },[
      el("span",null,[ f.cita + (f.doi ? " doi:" + f.doi + "." : "") + " " ]),
      el("a",{ href:f.url, target:"_blank", rel:"noopener noreferrer" },[ f.url.replace(/^https?:\/\//,"") ]),
      el("span",{class:"fm-k"},[ el("strong",null,["Respalda: "]), f.respalda ]),
      el("span",{class:"fm-k"},[ el("strong",null,["Límite: "]), f.limite ])
    ]));
  });
  b.appendChild(ol);
  b.appendChild(el("p",{class:"muted small fm-aviso"},[ A.fuentesMetodoAviso || "" ]));
}

window.AULA_METODO = { finer, orden, iaAjuste, fuentes, registro, citar, copia, SES, LOC };
})();
