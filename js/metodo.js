/* Módulo de método: evaluar la pregunta con FINER, orden del artículo, la IA como revisora y fuentes del módulo.
   Usa el motor (window.Motor) y los datos de data/contenidos.js (window.APP). Todo ocurre en el navegador. */
(function(){
"use strict";
const M = window.Motor, A = window.APP, el = M.el;

/* almacenamiento: la sesión para borradores; el navegador para el registro de uso de IA. Sin almacenamiento, funciona en memoria */
const hace = s=> ({ get(k){ try{ return JSON.parse(window[s].getItem(k) || "null"); }catch(e){ return null; } }, set(k, v){ try{ window[s].setItem(k, JSON.stringify(v)); }catch(e){} }, del(k){ try{ window[s].removeItem(k); }catch(e){} } });
const SES = hace("sessionStorage"), LOC = hace("localStorage");

/* copia al portapapeles y avisa en msg */
function copia(texto, msg){
  const ok = ()=>{ msg.textContent = "Copiado."; setTimeout(()=> msg.textContent = "", 2500); }, no = ()=> msg.textContent = "Selecciona el texto y cópialo con Ctrl+C.";
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, no); else no();
}

/* marcas de cita [n]: enlace interno a la fuente n de #fuentes-metodo */
function irFuente(n){
  M.openSection("fuentes-metodo"); M.scrollSoon("fm-" + n);
  const li = document.getElementById("fm-" + n); if(li){ li.classList.add("fm-on"); setTimeout(()=> li.classList.remove("fm-on"), 2200); }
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

window.AULA_METODO = { finer, citar, copia, SES, LOC };
})();
