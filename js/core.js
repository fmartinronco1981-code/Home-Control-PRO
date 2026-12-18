
/* ---------- Mensajes: aviso flotante, sin saltar arriba ---------- */
function mensaje(texto, tipo){
  const caja=$("mensaje");
  clearTimeout(temporizadorMensaje);
  if(!texto){ caja.innerHTML=""; return; }
  const esError=tipo==="error";
  caja.innerHTML=`<div class="toast ${esError?"error":"ok"}" role="${esError?"alert":"status"}" aria-live="${esError?"assertive":"polite"}"><span>${esc(texto)}</span><button type="button" aria-label="Cerrar aviso">×</button></div>`;
  caja.querySelector("button").onclick=()=>mensaje("");
  temporizadorMensaje=setTimeout(()=>mensaje(""), tipo==="error"?9000:5000);
}
function errorEspanol(e){
  const t=String((e&&e.message)||e||"");
  const reglas=[
    [/invalid login credentials/i,"Correo o contraseña incorrectos."],
    [/already registered|already exists|user already/i,"Ese correo ya tiene usuario. Pulsa Entrar."],
    [/email not confirmed/i,"Confirma tu correo desde el mensaje que te hemos enviado y vuelve a entrar."],
    [/invalid email|unable to validate email/i,"Ese correo no parece válido. Revísalo."],
    [/password.*(short|weak|at least)|weak password/i,"La contraseña es demasiado corta o débil. Usa al menos 10 caracteres."],
    [/rate limit|too many requests|over_email_send_rate_limit/i,"Demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo."],
    [/failed to fetch|network|load failed/i,"No hay conexión con el servidor. Revisa tu conexión y vuelve a intentarlo."],
    [/jwt expired|invalid jwt|session.*expired|refresh token/i,"Tu sesión ha caducado. Sal y vuelve a entrar."],
    [/invitation.*(expired|not found|invalid|used|revoked)|invitación.*(caduc|no vál|usada|anulada)/i,"Esa invitación ya no vale: puede haber caducado, estar usada o anulada. Pide un enlace nuevo."],
    [/subscription|suscripción|trial|prueba.*caduc/i,"La suscripción de esta casa no está activa. Renueva la prueba o la suscripción para seguir usando la casa."],
    [/overlap|solap|already.*shift|turno.*abierto|open shift/i,"Ese turno se solapa con otro que ya existe. Revisa las horas."],
    [/hourly_rate|tarifa debe|tarifa tiene/i,"La tarifa tiene que ser mayor que 0."],
    [/permission|row-level security|rls|not authorized|forbidden|42501/i,"No tienes permiso para hacer eso en esta casa."],
    [/duplicate key|unique constraint/i,"Eso ya existe. Revisa si ya lo habías guardado."],
    [/foreign key|violates/i,"Falta un dato relacionado. Recarga la app y vuelve a intentarlo."],
    [/not found|no existe/i,"No se ha encontrado. Puede que ya se haya borrado o dado de baja."],
    [/invalid input|invalid.*format|check constraint/i,"Algún dato no es válido. Revisa fechas, horas e importes."]
  ];
  for(const [re,texto] of reglas) if(re.test(t)) return texto;
  if(/^[áéíóúñ¡¿\w\s.,:;()€/-]+$/i.test(t) && /[áéíóúñ]|turno|casa|tarifa|pago|invitaci|permiso|fecha|hora/i.test(t)) return t;
  return "No se ha podido completar. Vuelve a intentarlo.";
}
/* Anti doble toque: bloqueo por clave y botón deshabilitado mientras dura */
async function accion(clave, fn, boton){
  if(accionesEnCurso.has(clave)) return;
  accionesEnCurso.add(clave);
  if(boton){ boton.disabled=true; boton.setAttribute("aria-busy","true"); }
  try{ return await fn(); }
  catch(e){ mensaje(errorEspanol(e),"error"); }
  finally{
    accionesEnCurso.delete(clave);
    if(boton && document.contains(boton)){ boton.disabled=false; boton.removeAttribute("aria-busy"); }
  }
}
/* Confirmaciones propias: dialog con foco, Escape y vuelta del foco. */
function dialogoConfirmar(texto,opciones){
  const pedirTexto=!!(opciones&&opciones.pedirTexto);
  return new Promise(resolve=>{
    const d=$("dialogoConfirmar"), entrada=$("dialogoEntrada");
    if(!d||typeof d.showModal!=="function"){ resolve(pedirTexto?null:false); return; }
    const focoPrevio=document.activeElement;
    $("dialogoTexto").textContent=texto;
    $("dialogoCampo").classList.toggle("oculto",!pedirTexto);
    entrada.value="";
    $("dialogoAceptar").textContent=(opciones&&opciones.textoAceptar)||"Confirmar";
    let resuelto=false;
    const terminar=valor=>{ if(resuelto) return; resuelto=true;
      d.removeEventListener("cancel",alCancelar);
      if(d.open) d.close();
      if(focoPrevio&&document.contains(focoPrevio)&&focoPrevio.focus) focoPrevio.focus();
      resolve(valor); };
    const alCancelar=e=>{ e.preventDefault(); terminar(pedirTexto?null:false); };
    d.addEventListener("cancel",alCancelar);
    $("dialogoCancelar").onclick=()=>terminar(pedirTexto?null:false);
    $("formDialogo").onsubmit=e=>{ e.preventDefault();
      terminar(pedirTexto?entrada.value:true); };
    d.onclick=e=>{ if(e.target===d) terminar(pedirTexto?null:false); };
    d.showModal();
    (pedirTexto?entrada:$("dialogoCancelar")).focus();
  });
}
function ayudaHTML(texto){ return `<button type="button" class="btn-ayuda" data-ayuda="${esc(texto)}" aria-label="Ayuda">?</button>`; }
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-ayuda]");
  if(b) mensaje(b.dataset.ayuda);
});
function rpcError(r){ if(r && r.error) throw r.error; return r ? r.data : null; }
function idDeRespuesta(data){
  if(!data) return null;
  if(typeof data==="string") return data;
  const fila=Array.isArray(data)?data[0]:data;
  if(!fila) return null;
  return typeof fila==="string" ? fila : (fila.id||fila.house_id||null);
}
function tokenDeTexto(texto){
  const t=String(texto||"").trim();
  try{ return new URL(t).searchParams.get("inv")||t; }catch{ return t; }
}
function invitacionGuardada(){ return sessionStorage.getItem("hcpro_invitacion")||""; }
function limpiarTokenDeUrl(){
  const url=new URL(location.href);
  if(url.searchParams.has("inv")){ url.searchParams.delete("inv"); history.replaceState(null,"",url.pathname+url.search+url.hash); }
}
function guardarInvitacionDeUrl(){
  const inv=new URLSearchParams(location.search).get("inv");
  if(inv){ sessionStorage.setItem("hcpro_invitacion",inv); limpiarTokenDeUrl(); }
}

/* ---------- Rueda de horas: minutos de 5 en 5, redondeo con acarreo ---------- */
function normalizarHora(hora,minuto){
  let total=Math.round((Number(hora)*60+Number(minuto))/5)*5;
  total=((total%1440)+1440)%1440;
  return {hora:Math.floor(total/60),minuto:total%60};
}
function ruedaHTML(id,etiqueta,hora,minuto){
  const n=normalizarHora(hora,minuto);
  const caja=(tipo,valores,actual)=>`<div class="rueda-caja"><div class="gris" id="${id}-${tipo}-rotulo">${tipo==="hora"?"Hora":"Minutos"}</div>
    <div class="rueda" id="${id}-${tipo}" data-actual="${actual}" tabindex="0" role="listbox" aria-labelledby="${id}-rotulo ${id}-${tipo}-rotulo">
    ${valores.map(v=>`<div class="rueda-item" data-valor="${v}" role="option" aria-selected="${v===actual}">${pad2(v)}</div>`).join("")}</div></div>`;
  return `<div class="rueda-grupo" role="group" aria-labelledby="${id}-rotulo"><label id="${id}-rotulo">${esc(etiqueta)}</label><div class="rueda-par">
    ${caja("hora",Array.from({length:24},(_,i)=>i),n.hora)}
    ${caja("minuto",Array.from({length:12},(_,i)=>i*5),n.minuto)}</div>
    <div class="rueda-elegida" id="${id}-elegida" aria-live="polite">${pad2(n.hora)}:${pad2(n.minuto)}</div></div>`;
}
function pintarRueda(id){
  const h=Number($(id+"-hora").dataset.actual), m=Number($(id+"-minuto").dataset.actual);
  $(id+"-elegida").textContent=pad2(h)+":"+pad2(m);
  ["hora","minuto"].forEach(tipo=>{
    const caja=$(id+"-"+tipo);
    caja.querySelectorAll(".rueda-item").forEach(it=>{ const elegido=Number(it.dataset.valor)===Number(caja.dataset.actual); it.classList.toggle("elegido",elegido); it.setAttribute("aria-selected",elegido?"true":"false"); });
  });
}
function iniciarRueda(id){
  ["hora","minuto"].forEach(tipo=>{
    const caja=$(id+"-"+tipo); if(!caja) return;
    const items=[...caja.querySelectorAll(".rueda-item")];
    const indice=Math.max(0,items.findIndex(it=>Number(it.dataset.valor)===Number(caja.dataset.actual)));
    caja.scrollTop=indice*40;
    let temporizador=null;
    const fijarDesdeScroll=()=>{
      const i=Math.min(items.length-1,Math.max(0,Math.round(caja.scrollTop/40)));
      caja.dataset.actual=items[i].dataset.valor;
      pintarRueda(id);
      return i;
    };
    caja.onscroll=()=>{
      fijarDesdeScroll();
      clearTimeout(temporizador);
      temporizador=setTimeout(()=>{ const i=fijarDesdeScroll(); caja.scrollTo({top:i*40,behavior:"smooth"}); },110);
    };
    caja.onkeydown=e=>{ if(e.key!=="ArrowUp"&&e.key!=="ArrowDown") return; e.preventDefault();
      const actual=Math.max(0,items.findIndex(it=>Number(it.dataset.valor)===Number(caja.dataset.actual)));
      const i=Math.min(items.length-1,Math.max(0,actual+(e.key==="ArrowDown"?1:-1)));
      caja.dataset.actual=items[i].dataset.valor; caja.scrollTop=i*40; pintarRueda(id); };
    items.forEach((it,i)=>it.onclick=()=>{
      caja.dataset.actual=it.dataset.valor;
      caja.scrollTo({top:i*40,behavior:"smooth"});
      pintarRueda(id);
    });
  });
  pintarRueda(id);
}
/* Al guardar se lee la posición real de la rueda, no un valor viejo */
function valorRueda(id){
  const leer=tipo=>{
    const caja=$(id+"-"+tipo), items=[...caja.querySelectorAll(".rueda-item")];
    const i=Math.min(items.length-1,Math.max(0,Math.round(caja.scrollTop/40)));
    caja.dataset.actual=items[i].dataset.valor;
    return Number(items[i].dataset.valor);
  };
  const h=leer("hora"), m=leer("minuto");
  pintarRueda(id);
  return pad2(h)+":"+pad2(m);
}
function fijarRueda(id,hora,minuto){
  const n=normalizarHora(hora,minuto);
  $(id+"-hora").dataset.actual=n.hora;
  $(id+"-minuto").dataset.actual=n.minuto;
  iniciarRueda(id);
}
