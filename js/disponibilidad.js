/* Disponibilidad empleada -> CommonNest Servicios (opt-in, local hasta enlace backend) */
const COMMONNEST_BACKEND_URL="https://jstyfpoqjfpoanptdalu.supabase.co";
const COMMONNEST_BACKEND_KEY="sb_publishable_dxh_M8NUmREmgulbSHfaQQ_uUglCFgf"; /* clave pública CommonNest: solo listado urbanizaciones */
let dispUrbanizaciones=null,dispUrbanizacionesError=false;
async function cargarUrbanizacionesCommonNest(){if(dispUrbanizaciones)return dispUrbanizaciones;try{const r=await fetch(COMMONNEST_BACKEND_URL+"/rest/v1/rpc/urbanizaciones_disponibles",{method:"POST",headers:{apikey:COMMONNEST_BACKEND_KEY,Authorization:"Bearer "+COMMONNEST_BACKEND_KEY,"Content-Type":"application/json"},body:"{}"});if(!r.ok)throw 0;dispUrbanizaciones=await r.json()}catch(e){dispUrbanizaciones=[];dispUrbanizacionesError=true}return dispUrbanizaciones}
const DISP_PERFILES=["Limpieza","Cocina","Cuidado de niños","Cuidado de mayores","Plancha","Interna","Por horas"];
function dispLeer(){try{return JSON.parse(localStorage.getItem("hcp_disponibilidad")||"{}")}catch(e){return{}}}
function dispTurnos(d){return Array.isArray(d.turnos)&&d.turnos.length?d.turnos:[{dias:d.dias||[],desde:d.desde||"09:00",hasta:d.hasta||"13:00"}]}
function dispPerfiles(d){return Array.isArray(d.perfiles)?d.perfiles:(d.perfil?[d.perfil]:[])}
function dispTurnoHTML(t,i){const dias=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];return `<fieldset class="tarjeta"><legend>Turno ${i+1}</legend><div class="dias-semana">${dias.map(x=>`<label><input type="checkbox" name="dispDia${i}" value="${x}" ${(t.dias||[]).includes(x)?"checked":""}>${x}</label>`).join("")}</div><label>Desde<input type="time" id="dispDesde${i}" value="${esc(t.desde||"09:00")}"></label><label>Hasta<input type="time" id="dispHasta${i}" value="${esc(t.hasta||"13:00")}"></label>${i?`<button type="button" class="secundario" data-disp-quitar="${i}">Quitar turno</button>`:""}</fieldset>`}
function disponibilidadHTML(){
 const d=dispLeer(),perfiles=dispPerfiles(d),turnos=dispTurnos(d);
 return `<div class="tarjeta bloque-principal"><details class="desplegable" open>
 <summary>Disponibilidad para CommonNest</summary>
 <p class="gris">Solo apareces en Servicios · Empleadas de hogar si marcas la casilla. Contacto gratis; no pagas por aparecer ni por conseguir trabajo.</p>
 <form id="formDisponibilidad" class="formulario" novalidate>
 <label for="dispNombre">Nombre que verá el vecino</label><input id="dispNombre" value="${esc(d.nombre||(perfil&&perfil.full_name)||"")}" autocomplete="name">
 <label for="dispComunidad">Urbanización donde quieres aparecer</label><select id="dispComunidad" required><option value="">Cargando urbanizaciones…</option>${d.comunidad_id?`<option value="${esc(d.comunidad_id)}" selected>${esc(d.comunidad||"Urbanización elegida")}</option>`:""}</select><p class="gris" id="dispComunidadAyuda">Elige tu urbanización de la lista de CommonNest.</p>
 <fieldset><legend>Qué sabes hacer (marca todo lo que aplique)</legend><div class="dias-semana">${DISP_PERFILES.map(x=>`<label><input type="checkbox" name="dispPerfil" value="${x}" ${perfiles.includes(x)?"checked":""}>${x}</label>`).join("")}</div></fieldset>
 <div id="dispTurnos">${turnos.map(dispTurnoHTML).join("")}</div>
 <button type="button" id="btnDispAnadirTurno" class="secundario">＋ Añadir otro turno</button>
 <label class="casilla"><input id="dispOptin" type="checkbox" ${d.optin?"checked":""}> Quiero aparecer en CommonNest Servicios</label>
 <div class="acciones"><button type="submit" class="verde crece">Guardar disponibilidad</button></div>
 </form></details></div>`;
}
function dispRecoger(){
 const turnos=[...document.querySelectorAll("#dispTurnos fieldset")].map((f,i)=>({dias:[...f.querySelectorAll(`[name=dispDia${i}]:checked`)].map(x=>x.value),desde:document.getElementById("dispDesde"+i).value,hasta:document.getElementById("dispHasta"+i).value}));
 const perfiles=[...document.querySelectorAll("[name=dispPerfil]:checked")].map(x=>x.value);
 return {nombre:document.getElementById("dispNombre").value.trim(),perfiles,perfil:perfiles.join(", "),turnos,dias:turnos[0]?.dias||[],desde:turnos[0]?.desde||"",hasta:turnos[0]?.hasta||"",optin:document.getElementById("dispOptin").checked,comunidad_id:document.getElementById("dispComunidad").value,comunidad:(document.getElementById("dispComunidad").selectedOptions[0]||{}).textContent?.trim()||""};
}
function enlazarDisponibilidad(){
 const f=document.getElementById("formDisponibilidad"); if(!f)return;
 (accesoTemporal?Promise.resolve([{id:"demo-urbanizacion",name:"Urbanización de ejemplo"}]):cargarUrbanizacionesCommonNest()).then(list=>{const s=document.getElementById("dispComunidad");if(!s)return;const prev=s.value||dispLeer().comunidad_id||"";s.innerHTML='<option value="">Elige una urbanización</option>'+list.map(u=>`<option value="${esc(u.id)}" ${u.id===prev?"selected":""}>${esc(u.name)}</option>`).join("");const a=document.getElementById("dispComunidadAyuda");if(a)a.textContent=dispUrbanizacionesError?"No se ha podido cargar la lista. Inténtalo otra vez en unos minutos.":list.length?"Elige tu urbanización de la lista de CommonNest.":"Todavía no hay urbanizaciones disponibles en CommonNest.";});
 document.getElementById("btnDispAnadirTurno").onclick=()=>{const d=dispRecoger();d.turnos.push({dias:[],desde:"16:00",hasta:"20:00"});localStorage.setItem("hcp_disponibilidad",JSON.stringify(d));pintarDisponibilidad()};
 f.querySelectorAll("[data-disp-quitar]").forEach(b=>b.onclick=()=>{const d=dispRecoger();d.turnos.splice(+b.dataset.dispQuitar,1);localStorage.setItem("hcp_disponibilidad",JSON.stringify(d));pintarDisponibilidad()});
 f.addEventListener("submit",e=>{e.preventDefault();const d=dispRecoger();
  if(d.optin&&!d.nombre)return mensaje("Escribe el nombre que verá el vecino.");
  if(d.optin&&!d.comunidad_id)return mensaje("Elige una urbanización de la lista.");
  if(d.optin&&!d.perfiles.length)return mensaje("Marca al menos una cosa que sabes hacer.");
  if(d.optin&&!d.turnos.some(t=>t.dias.length&&t.desde<t.hasta))return mensaje("Añade al menos un turno con días y horas válidas.");
  localStorage.setItem("hcp_disponibilidad",JSON.stringify(d));guardarDisponibilidadBackend(d);});
}
async function guardarDisponibilidadBackend(d){
 if(accesoTemporal)return mensaje("Modo prueba: disponibilidad de ejemplo, no se publica nada.");
 if(!sb)return mensaje("Guardada en este dispositivo; no se pudo publicar todavía.");
 let token=localStorage.getItem("hcp_disp_token");if(!token){token=crypto.randomUUID();localStorage.setItem("hcp_disp_token",token)}
 try{
  const r=await sb.rpc("publicar_disponibilidad_commonnest",{p_token:token,p_nombre:d.nombre,p_perfiles:d.perfiles,p_turnos:d.turnos,p_comunidad:d.comunidad,p_comunidad_id:d.comunidad_id||null,p_optin:d.optin});
  if(r.error)throw r.error;
  mensaje(d.optin?"Disponibilidad publicada: aparecerás en CommonNest Servicios.":"Disponibilidad guardada sin aparecer en CommonNest.");
 }catch(e){mensaje("Guardada en el dispositivo; no se pudo publicar: "+(e&&e.message?e.message:e));}
}
function pintarDisponibilidad(){
 $("vistaDisponibilidad").innerHTML=`<h2 class="titulo-disponibilidad"><svg class="logo-commonnest grande" viewBox="0 0 64 64" role="img" aria-label="CommonNest"><defs><linearGradient id="cnHcpTitulo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1663b8"/><stop offset="1" stop-color="#159a7c"/></linearGradient></defs><path d="M32 3 57 17.5v29L32 61 7 46.5v-29Z" fill="url(#cnHcpTitulo)" stroke-linejoin="round"/><path d="M13 34 20 27l7 7v9H13Z" fill="#fff" opacity=".82"/><path d="M37 34 44 27l7 7v9H37Z" fill="#fff" opacity=".82"/><path d="M23 32 32 22l9 10v13H23Z" fill="#fff"/><path d="M29 45v-7a3 3 0 0 1 6 0v7Z" fill="#f28c28"/><path d="M13 47Q32 59 51 47" fill="none" stroke="#ffa64d" stroke-width="4" stroke-linecap="round"/><path d="M19 52Q32 59 45 52" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>Disponibilidad para CommonNest ${ayudaHTML("Lo que marques aquí se verá en CommonNest, en Servicios · Empleadas de hogar de la comunidad de vecinos: tu nombre, perfiles y turnos. Solo apareces si marcas la casilla y no pagas nada.")}</h2><p class="gris">Pestaña aparte, fuera de ninguna casa.</p>${disponibilidadHTML()}`;
 enlazarDisponibilidad();
}
