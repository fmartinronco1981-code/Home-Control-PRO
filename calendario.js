/* ---------- Pintado general ---------- */
function ajustarAltoCabecera(){
  const cab=$("cabeceraPrincipal"); if(!cab) return;
  document.documentElement.style.setProperty("--alto-cabecera",cab.offsetHeight+"px");
}
window.addEventListener("resize",ajustarAltoCabecera);
window.addEventListener("orientationchange",()=>setTimeout(ajustarAltoCabecera,80));
function pintarCabecera(){
  const dentro=!!usuario&&!recuperandoClave;
  $("btnSalir").classList.toggle("oculto",!dentro);
  $("btnPerfilCabecera").classList.toggle("oculto",!dentro);
  $("cabeceraNav").classList.toggle("oculto",!dentro);
  const hayAtras=dentro&&(vistaActual==="casa"||vistaActual==="perfil");
  $("btnAtras").classList.toggle("oculto",!hayAtras);
  const abierta=casaAbiertaId&&vistaActual==="casa"?casaDe(casaAbiertaId):null;
  $("subtituloCabecera").textContent=accesoTemporal?"Modo prueba · datos de ejemplo":abierta
    ? abierta.houses.name
    : vistaActual==="perfil" ? "Mi perfil"
    : vistaActual==="pendientes" ? "Pendientes"
    : vistaActual==="disponibilidad" ? "Disponibilidad para CommonNest"
    : "";
  const esEmpleada=dentro&&membresias.some(m=>m.role==="employee");
  $("btnDisponibilidadCabecera").classList.toggle("oculto",!esEmpleada);
  const totalPendientes=dentro?listaPendientes().totalAccionable:0;
  const contador=$("contadorPendientes"), btnPendientes=$("btnPendientesCabecera");
  if(contador){ contador.textContent=totalPendientes; contador.classList.toggle("oculto",!totalPendientes); }
  if(btnPendientes){
    btnPendientes.classList.toggle("sin-pendientes",!totalPendientes);
    btnPendientes.setAttribute("aria-label",totalPendientes
      ? "Pendientes por confirmar: "+totalPendientes
      : "Pendientes por confirmar: ninguno");
  }
  requestAnimationFrame(ajustarAltoCabecera);
}
function pintarTodo(){
  pintarCabecera(); pintarInvitacionPendiente();
  if(vistaActual==="calendario") pintarCalendarioGeneral();
  else if(vistaActual==="casas") pintarCasas();
  else if(vistaActual==="pendientes") pintarPendientes();
  else if(vistaActual==="perfil") pintarPerfil();
  else if(vistaActual==="disponibilidad") pintarDisponibilidad();
  else if(vistaActual==="casa"&&casaAbiertaId&&casaDe(casaAbiertaId)) pintarDetalleCasa(casaAbiertaId);
  aplicarVista();
}
function aplicarVista(){
  const enCasa=vistaActual==="casa"&&casaAbiertaId;
  document.querySelectorAll("[data-vista]").forEach(b=>{
    b.classList.toggle("activa",b.dataset.vista===vistaActual);
    b.setAttribute("aria-pressed",b.dataset.vista===vistaActual?"true":"false");
  });
  $("vistaCalendario").classList.toggle("oculto",vistaActual!=="calendario");
  $("vistaCasas").classList.toggle("oculto",vistaActual!=="casas");
  $("vistaPendientes").classList.toggle("oculto",vistaActual!=="pendientes");
  $("vistaPerfil").classList.toggle("oculto",vistaActual!=="perfil");
  $("vistaDisponibilidad").classList.toggle("oculto",vistaActual!=="disponibilidad");
  $("vistaCasa").classList.toggle("oculto",!enCasa);
  pintarCabecera();
}
function cambiarVista(v){
  vistaActual=v;
  if(v==="calendario") pintarCalendarioGeneral();
  else if(v==="casas") pintarCasas();
  else if(v==="pendientes") pintarPendientes();
  else if(v==="perfil") pintarPerfil();
  else if(v==="disponibilidad") pintarDisponibilidad();
  aplicarVista();
  window.scrollTo({top:0});
}
function abrirCasa(id){
  if(casaAbiertaId!==id){ pestanaCasa="turnos"; empleadaFiltroId=null; formularioManual=false; formularioPago=false; formularioTarea=false; correccion=null;
    bajaEmpleadaId=null; formularioHorario=false; editandoHorarioId=null; pagosRegistradosAbierto=false; mesPagosAbierto=null; }
  casaAbiertaId=id;
  diaCasa=(mesVisible.getFullYear()===new Date().getFullYear()&&mesVisible.getMonth()===new Date().getMonth())?hoyISO():inicioMesISO(mesVisible);
  vistaActual="casa";
  pintarDetalleCasa(id);
  aplicarVista();
  window.scrollTo({top:0});
}
function cerrarCasa(){
  casaAbiertaId=null; pestanaCasa="turnos"; empleadaFiltroId=null; correccion=null;
  if(temporizadorDentro){ clearInterval(temporizadorDentro); temporizadorDentro=null; }
  cambiarVista("casas");
  pintarCabecera();
}
async function cambiarMes(delta,boton){
  await accion("cambiar-mes",async()=>{
    const y=window.scrollY;
    mesVisible=new Date(mesVisible.getFullYear(),mesVisible.getMonth()+delta,1,12);
    const esMesActual=mesVisible.getFullYear()===new Date().getFullYear()&&mesVisible.getMonth()===new Date().getMonth();
    diaGeneral=esMesActual?hoyISO():inicioMesISO(mesVisible);
    diaCasa=diaGeneral;
    await cargarDatos();
    pintarTodo();
    window.scrollTo({top:y});
  },boton);
}
function mesNavHTML(){
  return `<div class="mes-nav">
    <button type="button" data-mes="-1" class="secundario" aria-label="Mes anterior">◀</button>
    <h3>${esc((()=>{const x=mesVisible.toLocaleDateString("es-ES",{month:"long",year:"numeric"});return x.charAt(0).toUpperCase()+x.slice(1).replace(/\sDe\s/," de ")})())}</h3>
    <button type="button" data-mes="1" class="secundario" aria-label="Mes siguiente">▶</button>
    <button type="button" data-mes-hoy class="secundario">Hoy</button></div>`;
}
function enlazarMesNav(raiz){
  raiz.querySelectorAll("[data-mes]").forEach(b=>b.onclick=e=>cambiarMes(Number(b.dataset.mes),e.currentTarget));
  raiz.querySelectorAll("[data-mes-hoy]").forEach(b=>b.onclick=e=>accion("mes-hoy",async()=>{
    const y=window.scrollY;
    mesVisible=new Date(); mesVisible.setDate(1); mesVisible.setHours(12,0,0,0);
    diaGeneral=hoyISO(); diaCasa=hoyISO();
    await cargarDatos(); pintarTodo(); window.scrollTo({top:y});
  },e.currentTarget));
}
function calendarioHTML(turnosLista,diaElegido,modo,agendaLista){
  const y=mesVisible.getFullYear(), mo=mesVisible.getMonth();
  const {inicio}=rangoCuadriculaMes();
  const turnosPorDia=new Map(), agendaPorDia=new Map();
  turnosLista.forEach(t=>{const k=fechaISO(new Date(t.start_at));(turnosPorDia.get(k)||turnosPorDia.set(k,[]).get(k)).push(t);});
  (agendaLista||[]).forEach(o=>{(agendaPorDia.get(o.fecha)||agendaPorDia.set(o.fecha,[]).get(o.fecha)).push(o);});
  let dias="";
  for(let i=0;i<42;i++){
    const d=new Date(inicio); d.setDate(inicio.getDate()+i);
    const iso=fechaISO(d);
    const delDia=turnosPorDia.get(iso)||[];
    const agendaDia=agendaPorDia.get(iso)||[];
    const estados=delDia.map(t=>estadoTurno(t).clave);
    const estado=estados.includes("curso")?"curso":estados.includes("pendiente")?"pendiente":estados.length?"confirmado":agendaDia.length?"agenda":"";
    const horas=delDia.reduce((s,t)=>s+horasTurno(t),0);
    const segmentos=modo==="general"&&(delDia.length||agendaDia.length)
      ? `<div class="segmentos">${delDia.map(t=>`<span title="${esc(nombreCasa(t.house_id))}" style="background:${esc(colorCasa(t.house_id))}"></span>`).join("")}${agendaDia.map(o=>`<span title="Agenda ${esc(nombreCasa(o.house_id))}" style="background:${esc(colorSuave(colorCasa(o.house_id),.38))};box-shadow:inset 0 0 0 1.5px ${esc(colorCasa(o.house_id))}"></span>`).join("")}</div>`:"";
    const mini=modo==="general"
      ? delDia.slice(0,2).map(t=>`<div class="mini">${esc(nombreCasa(t.house_id))} ${horaCorta(t.start_at)}</div>`).join("")
        +agendaDia.slice(0,1).map(o=>`<div class="mini">${esc(nombreCasa(o.house_id))} ${horaCorta(o.inicio)}</div>`).join(""):"";
    const estiloAgenda=estado==="agenda"&&agendaDia.length?` style="background:${esc(colorSuave(colorCasa(agendaDia[0].house_id),.18))};border-color:${esc(colorCasa(agendaDia[0].house_id))}"`:"";
    dias+=`<button type="button" class="dia ${estado?"estado-"+estado:""} ${d.getMonth()!==mo?"fuera":""} ${iso===hoyISO()?"hoy":""} ${iso===diaElegido?"elegido":""}"${estiloAgenda}
      data-dia="${iso}" aria-label="${esc(fechaLarga(iso))}${delDia.length?", "+delDia.length+" turno"+(delDia.length===1?"":"s"):", sin turnos"}">
      <strong>${d.getDate()}</strong>${segmentos}${mini}
      ${horas?`<div class="dur">${duracionTexto(horas)}</div>`:delDia.length?`<div class="dur">En curso</div>`:agendaDia.length?`<div class="dur dur-agenda">${horaCorta(agendaDia[0].inicio)}</div>`:""}</button>`;
  }
  return `<div class="cal-cab"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
    <div class="cal">${dias}</div>`;
}
function estadisticasHTML(stats,etiquetaImporte){
  return `<div class="estadisticas">
    <div class="estadistica"><div class="rotulo">Días con turnos</div><div class="valor">${stats.dias}</div></div>
    <div class="estadistica"><div class="rotulo">Horas confirmadas</div><div class="valor">${duracionTexto(stats.horas)}</div></div>
    <div class="estadistica"><div class="rotulo">En curso</div><div class="valor">${stats.enCurso?stats.enCurso+" turno"+(stats.enCurso===1?"":"s"):"Ninguno"}</div></div>
    <div class="estadistica"><div class="rotulo">${esc(etiquetaImporte||"Importe confirmado")}</div>
      <div class="valor">${euros(stats.importe)}${stats.faltaTarifa?` <span class="etiqueta amarilla-et">Falta tarifa en algún turno</span>`:""}</div></div>
  </div>`;
}
function turnoResumenHTML(t,mostrarCasa,mostrarPersona,corto){
  const est=estadoTurno(t);
  return `<div class="turno">
    <div>${mostrarCasa?`<span class="punto" style="background:${esc(colorCasa(t.house_id))}"></span><strong>${esc(nombreCasa(t.house_id))}</strong> · `:""}
    <strong>${horaCorta(t.start_at)} – ${t.end_at?horaCorta(t.end_at):"en curso"}</strong>
    <span class="etiqueta ${est.clase}">${est.texto}</span></div>
    ${corto?`<div class="gris">${mostrarPersona?esc(nombrePersona(t.house_id,t.employee_user_id))+" · ":""}<strong>${sinTarifa(t)?"Falta tarifa":t.end_at?euros(importeTurno(t)):"En curso"}</strong></div>`
    :`<div class="gris">${mostrarPersona?esc(nombrePersona(t.house_id,t.employee_user_id))+" · ":""}Duración: <strong>${t.end_at?duracionTexto(horasTurno(t)):"en curso"}</strong>
    · Tarifa: ${Number(t.hourly_rate)>0?euros(t.hourly_rate)+"/h":"falta tarifa"}
    · Importe: <strong>${sinTarifa(t)?"Falta tarifa":euros(importeTurno(t))}</strong></div>`}
  </div>`;
}
function pintarCalendarioGeneral(){
  const activas=new Set(membresias.map(m=>m.house_id));
  const deCasasActivas=turnos.filter(t=>activas.has(t.house_id));
  const stats=estadisticasTurnos(turnosDelMesVisible(deCasasActivas));
  const delDia=deCasasActivas.filter(t=>mismoDiaLocal(t.start_at,diaGeneral))
    .sort((a,b)=>new Date(a.start_at)-new Date(b.start_at));
  const {inicio:iniCal,fin:finCal}=rangoCuadriculaMes();
  const agendaMes=ocurrenciasAgenda(fechaISO(iniCal),fechaISO(finCal),{});
  const agendaDia=agendaMes.filter(o=>o.fecha===diaGeneral);
  const casasDelDia=[...new Set(delDia.map(t=>t.house_id))];
  $("vistaCalendario").innerHTML=`
    <h2>Calendario de mis casas</h2>
    ${mesNavHTML()}
    ${estadisticasHTML(stats,"Importe confirmado del mes")}
    ${calendarioHTML(deCasasActivas,diaGeneral,"general",agendaMes)}
    <div class="leyenda">${membresias.map(m=>`<span><span class="punto" style="background:${esc(m.color)}"></span>${esc(m.houses.name)}</span>`).join("")
      ||"<span class='gris'>Sin casas todavía.</span>"}</div>
    <h3>Turnos del ${esc(fechaLarga(diaGeneral).toLowerCase())}</h3>
    ${delDia.map(t=>{
      const m=casaDe(t.house_id);
      return turnoResumenHTML(t,true,!!(m&&esPropietario(m)),true);
    }).join("")}
    ${agendaDia.map(o=>agendaItemHTML(o,true)).join("")}
    ${!delDia.length&&!agendaDia.length?"<p class='gris'>Sin turnos este día.</p>":""}
    ${casasDelDia.length?`<div class="acciones">${casasDelDia.map(id=>`<button type="button" data-abrir-casa="${esc(id)}" class="secundario">Abrir ${esc(nombreCasa(id))}</button>`).join("")}</div>`:""}`;
  enlazarMesNav($("vistaCalendario"));
  $("vistaCalendario").querySelectorAll("[data-dia]").forEach(b=>b.onclick=()=>{
    diaGeneral=b.dataset.dia;
    const y=window.scrollY; pintarCalendarioGeneral(); window.scrollTo({top:y});
  });
  $("vistaCalendario").querySelectorAll("[data-abrir-casa]").forEach(b=>b.onclick=()=>abrirCasa(b.dataset.abrirCasa));
}

/* ---------- Invitación pendiente: un toque si ya hay sesión y nombre ---------- */
function pintarInvitacionPendiente(){
  const caja=$("invitacionPendiente");
  const token=invitacionGuardada();
  if(!token||!usuario){ caja.innerHTML=""; return; }
  const tieneNombre=!!(perfil&&perfil.full_name&&perfil.full_name.trim());
  caja.innerHTML=`<div class="tarjeta" style="border-left:6px solid var(--principal)">
    <h2>Tienes una invitación</h2>
    ${tieneNombre
      ? `<p>Entrarás como <strong>${esc(perfil.full_name)}</strong>${perfil.phone?" · "+esc(perfil.phone):""}.</p>
         <div class="acciones"><button id="btnAceptarInvitacion" class="verde crece">Aceptar y entrar</button>
         <button id="btnDescartarInvitacion" class="secundario">No es para mí</button></div>`
      : `<p>Escribe tu nombre y tu móvil para aceptar.</p>
         <label for="invNombrePendiente">Tu nombre</label><input id="invNombrePendiente" autocomplete="name">
         <label for="invMovilPendiente">Tu móvil</label><input id="invMovilPendiente" inputmode="tel" autocomplete="tel">
         <div class="acciones"><button id="btnAceptarInvitacion" class="verde crece">Aceptar y entrar</button>
         <button id="btnDescartarInvitacion" class="secundario">No es para mí</button></div>`}
  </div>`;
  $("btnAceptarInvitacion").onclick=e=>accion("aceptar-invitacion",async()=>{
    const nombre=tieneNombre?perfil.full_name.trim():$("invNombrePendiente").value.trim();
    const movil=tieneNombre?(perfil.phone||""):$("invMovilPendiente").value.trim();
    if(!nombre) throw new Error("Escribe tu nombre para aceptar la invitación.");
    const data=rpcError(await sb.rpc("accept_invitation",{p_token:token,p_full_name:nombre,p_phone:movil}));
    sessionStorage.removeItem("hcpro_invitacion");
    limpiarTokenDeUrl();
    const id=idDeRespuesta(data);
    await cargarDatos();
    if(id&&casaDe(id)){ abrirCasa(id); } else { vistaActual="casas"; pintarTodo(); }
    mensaje("Invitación aceptada. Ya estás dentro de la casa.");
  },e.currentTarget);
  $("btnDescartarInvitacion").onclick=()=>{
    sessionStorage.removeItem("hcpro_invitacion");
    limpiarTokenDeUrl();
    pintarTodo();
    mensaje("Invitación descartada.");
  };
}

/* ---------- Casas ---------- */
function tarjetaCasaHTML(m){
  const casa=m.houses, sub=estadoSuscripcion(casa);
  const miMiembro=miembrosActivos(m.house_id).find(x=>x.user_id===usuario.id)||m;
  const tarifa=tarifaEfectiva(miMiembro,casa);
  const soloColor=!esPropietario(m)&&!gestionaElla(m);
  return `<div class="casa" style="border-left:6px solid ${esc(m.color)}">
    <h3><span class="punto" style="background:${esc(m.color)}"></span>${esc(casa.name)}</h3>
    ${!esPropietario(m)?`<div class="gris">Tu tarifa: <strong>${tarifa?euros(tarifa)+"/h":"falta"}</strong></div>`:""}
    ${sub.texto?`<div class="gris">${esc(sub.texto)}</div>`:""}
    <div class="acciones"><button type="button" data-abrir-casa="${esc(m.house_id)}" class="crece btn-abrir-casa">Abrir casa</button></div>
    ${soloColor?`<div class="tarifa-fila"><input id="color-${esc(m.house_id)}" data-color-casa="${esc(m.house_id)}" type="color" value="${esc(m.color)}" style="flex:0 0 52px" title="Mi color en el calendario" aria-label="Mi color en el calendario para ${esc(casa.name)}"></div>`:""}
  </div>`;
}
function pintarCasas(){
  const hayPendiente=!!invitacionGuardada();
  const tieneCasaPropietario=membresias.some(esPropietario);
  const sinCasas=!membresias.length;
  const mostrarGestionada=sinCasas||!tieneCasaPropietario;
  $("vistaCasas").innerHTML=`
  <div class="tarjeta">
    <h2>Mis casas</h2>
    ${membresias.length?membresias.map(tarjetaCasaHTML).join(""):""}
    <div class="acciones">
      <button type="button" id="btnFormCasaPropietario" class="${formularioCasa==="propietario"?"secundario":""} crece">Crear casa</button>
      ${mostrarGestionada?`<button type="button" id="btnFormCasaGestionada" class="${formularioCasa==="gestionada"?"secundario":""}">Añadir casa que gestiono yo</button>`:""}
    </div>
    ${formularioCasa==="propietario"?`<form id="formCrearCasa" class="formulario" novalidate>
      <h3>Crear casa${ayudaHTML("Cada casa es una suscripción: primer mes de prueba gratis y después 39 €/año por casa.")}</h3>
      <p class="gris">Prueba gratis 1 mes · después <strong>39 €/año</strong>${tieneCasaPropietario?" más, por esta casa":""}.</p>
      <label for="nuevaCasaNombre">Nombre de la casa</label><input id="nuevaCasaNombre" placeholder="Ej.: Casa de Las Rozas" autocomplete="off">
      <div class="acciones"><button type="submit" class="verde crece">Crear casa</button>
      <button type="button" data-cerrar-form-casa class="secundario">Cancelar</button></div>
    </form>`:""}
    ${formularioCasa==="gestionada"&&mostrarGestionada?`<form id="formCrearGestionada" class="formulario" novalidate>
      <h3>Añadir casa que gestiono yo${ayudaHTML("Casa donde trabajas y el propietario no usa la app. Tú pones turnos y tarifa. No pagas nada.")}</h3>
      
      <label for="casaGestionadaNombre">Nombre de la casa</label><input id="casaGestionadaNombre" placeholder="Ej.: Casa de Carmen" autocomplete="off">
      <div class="acciones"><button type="submit" class="verde crece">Añadir casa</button>
      <button type="button" data-cerrar-form-casa class="secundario">Cancelar</button></div>
    </form>`:""}
  </div>
  ${membresiasArchivadas.length?`<div class="tarjeta"><h2>Casas eliminadas · histórico</h2>
    
    ${membresiasArchivadas.map(m=>{
      const turnosCasa=turnosArchivados.filter(t=>t.house_id===m.house_id);
      const pagosCasa=pagos.filter(p=>p.house_id===m.house_id);
      const horas=turnosCasa.reduce((s,t)=>s+horasTurno(t),0);
      return `<div class="casa" style="border-left:6px solid ${esc(m.color)}">
        <h3>${esc(m.houses.name)} <span class="etiqueta gris-et">Eliminada</span></h3>
        <div class="gris">${turnosCasa.length} turnos guardados · ${duracionTexto(horas)} · ${pagosCasa.length} pagos registrados</div>
        <div class="acciones"><button type="button" data-abrir-casa="${esc(m.house_id)}" class="secundario crece">Ver histórico</button></div>
      </div>`;
    }).join("")}</div>`:""}`;
  const raiz=$("vistaCasas");
  raiz.querySelectorAll("[data-abrir-casa]").forEach(b=>b.onclick=()=>abrirCasa(b.dataset.abrirCasa));
  raiz.querySelectorAll("[data-color-casa]").forEach(inp=>inp.onchange=e=>accion("color-"+inp.dataset.colorCasa,async()=>{
    rpcError(await sb.rpc("set_my_house_color",{p_house_id:inp.dataset.colorCasa,p_color:inp.value}));
    await refrescar("Color guardado.");
  },e.currentTarget));
  $("btnFormCasaPropietario").onclick=()=>{ formularioCasa=formularioCasa==="propietario"?null:"propietario"; pintarCasas(); };
  if($("btnFormCasaGestionada")) $("btnFormCasaGestionada").onclick=()=>{ formularioCasa=formularioCasa==="gestionada"?null:"gestionada"; pintarCasas(); };
  raiz.querySelectorAll("[data-cerrar-form-casa]").forEach(b=>b.onclick=()=>{ formularioCasa=null; pintarCasas(); });
  if($("formCrearCasa")) $("formCrearCasa").onsubmit=e=>{
    e.preventDefault();
    accion("crear-casa",async()=>{
      const nombre=$("nuevaCasaNombre").value.trim();
      if(!nombre) throw new Error("La casa necesita un nombre.");
      const data=rpcError(await sb.rpc("create_house",{p_name:nombre,p_house_type:"owner_managed",
        p_color:colorAutomatico(),p_hourly_rate:null}));
      formularioCasa=null;
      await cargarDatos();
      const id=idDeRespuesta(data);
      if(id&&casaDe(id)) abrirCasa(id); else { vistaActual="casas"; pintarTodo(); }
      mensaje("Casa creada. Invita a tu empleada desde la pestaña Empleadas.");
    },e.submitter);
  };
  if($("formCrearGestionada")) $("formCrearGestionada").onsubmit=e=>{
    e.preventDefault();
    accion("crear-gestionada",async()=>{
      const nombre=$("casaGestionadaNombre").value.trim();
      if(!nombre) throw new Error("La casa necesita un nombre.");
      const data=rpcError(await sb.rpc("create_house",{p_name:nombre,p_house_type:"employee_managed",
        p_color:colorAutomatico(),p_hourly_rate:null}));
      formularioCasa=null;
      await cargarDatos();
      const id=idDeRespuesta(data);
      if(id&&casaDe(id)) abrirCasa(id); else { vistaActual="casas"; pintarTodo(); }
      mensaje("Casa añadida. Puedes fichar, poner tus turnos e invitar al propietario desde Ajustes.");
    },e.submitter);
  };
}


/* ---------- Pendientes por confirmar: acceso directo en la cabecera ---------- */
/* Solo cosas que ya existen: peticiones de corrección, cobros/pagos por
   confirmar o registrar, y turnos abiertos o pendientes. Sin funciones nuevas. */
