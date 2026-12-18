function listaPendientes(){
  if(cachePendientes) return cachePendientes;
  if(!usuario) return {correcciones:[],pagos:[],turnos:[],tarifas:[],agenda:[],total:0,totalAccionable:0};
  const activas=new Map(membresias.map(m=>[m.house_id,m]));
  const bloqueadaDe=m=>estadoSuscripcion(m.houses).bloqueada;
  const correcciones=peticiones
    .filter(x=>x.status==="pending"&&activas.has(x.house_id))
    .map(x=>({x,m:activas.get(x.house_id)}))
    .filter(({x,m})=>esPropietario(m)||x.employee_user_id===usuario.id)
    .map(o=>({...o,accionable:esPropietario(o.m),bloqueada:bloqueadaDe(o.m)}))
    .sort((a,b)=>new Date(a.x.created_at)-new Date(b.x.created_at));
  const pagosPendientes=pagos
    .filter(p=>activas.has(p.house_id))
    .map(p=>({p,m:activas.get(p.house_id)}))
    .filter(({p,m})=>{
      const propietario=esPropietario(m), esMio=p.employee_user_id===usuario.id;
      if(pagoPendienteConfirmacion(p)) return esMio||propietario;
      return p.status!=="paid"&&(propietario||esMio);
    })
    .map(o=>({...o,propietario:esPropietario(o.m),bloqueada:bloqueadaDe(o.m),
      accionable:pagoPendienteConfirmacion(o.p)
        ? !esPropietario(o.m)&&o.p.employee_user_id===usuario.id
        : true}))
    .sort((a,b)=>String(a.p.period_start).localeCompare(String(b.p.period_start)));
  const turnosPend=turnosPendientes
    .filter(t=>activas.has(t.house_id)&&!t.deleted_at)
    .map(t=>({t,m:activas.get(t.house_id)}))
    .filter(({t,m})=>esPropietario(m)||t.employee_user_id===usuario.id)
    .map(o=>({...o,propietario:esPropietario(o.m),bloqueada:bloqueadaDe(o.m),
      propio:o.t.employee_user_id===usuario.id,
      accionable:o.t.employee_user_id===usuario.id&&!o.t.end_at}))
    .sort((a,b)=>new Date(a.t.start_at)-new Date(b.t.start_at));
  const tarifas=tarifasPendientes
    .filter(x=>activas.has(x.house_id))
    .map(x=>({x,m:activas.get(x.house_id)}))
    .filter(({x,m})=>esPropietario(m)||x.employee_user_id===usuario.id)
    .map(o=>({...o,propietario:esPropietario(o.m),bloqueada:bloqueadaDe(o.m),
      accionable:!esPropietario(o.m)&&o.x.employee_user_id===usuario.id}))
    .sort((a,b)=>new Date(a.x.created_at)-new Date(b.x.created_at));
  const agenda=agendaPendiente()
    .filter(o=>activas.has(o.house_id)&&(esPropietario(activas.get(o.house_id))||o.employee_user_id===usuario.id))
    .map(o=>({...o,m:activas.get(o.house_id),bloqueada:bloqueadaDe(activas.get(o.house_id))}));
  const accionables=[...correcciones,...pagosPendientes,...turnosPend,...tarifas].filter(x=>x.accionable&&!x.bloqueada).length
    +agenda.filter(x=>!x.bloqueada).length;
  cachePendientes={correcciones,pagos:pagosPendientes,turnos:turnosPend,tarifas,agenda,
    total:correcciones.length+pagosPendientes.length+turnosPend.length+tarifas.length+agenda.length,
    totalAccionable:accionables};
  return cachePendientes;
}
async function revisarPeticion(id,aprobar){
  const x=peticiones.find(y=>y.id===id);
  const t=x?(turnos.find(y=>y.id===x.shift_id)||turnosExtra[x.shift_id]):null;
  const antes=t?fechaHora(t.start_at)+" – "+(t.end_at?fechaHora(t.end_at):"en curso"):"—";
  const despues=x?fechaHora(x.requested_start_at)+" – "+(x.requested_end_at?fechaHora(x.requested_end_at):"en curso"):"—";
  if(aprobar&&!await dialogoConfirmar("¿Aprobar la corrección?\n\nAntes: "+antes+"\nDespués: "+despues)) return;
  if(!aprobar&&!await dialogoConfirmar("¿Rechazar esta petición de corrección? El turno se queda como está.")) return;
  rpcError(await sb.rpc("review_shift_correction",{p_request_id:id,p_approve:aprobar}));
  await refrescar(aprobar
    ? "Petición aprobada. El turno queda: "+despues+"."
    : "Petición rechazada. El turno no ha cambiado.");
}
async function confirmarPago(id,importe){
  if(!await dialogoConfirmar("¿Confirmas que has cobrado "+euros(Number(importe||0))+"?")) return;
  rpcError(await sb.rpc("confirm_payment",{p_payment_id:id}));
  await refrescar("Cobro confirmado. Queda cerrado para los dos.");
}
async function marcarPago(id,pagado,propietario){
  rpcError(await sb.rpc("mark_payment_paid",{p_payment_id:id,p_paid:pagado}));
  await refrescar(pagado
    ? (propietario?"Pago registrado. Pendiente de confirmación de la empleada.":"Cobro registrado por ti.")
    : "Marcado como pendiente.");
}
async function ficharSalidaTurno(id){
  if(!await dialogoConfirmar("¿De verdad vas a salir?")) return;
  rpcError(await sb.rpc("clock_out",{p_shift_id:id,p_latitude:null,p_longitude:null,p_accuracy_m:null}));
  await refrescar("Salida fichada.");
}
async function revisarTarifa(id,aceptar,nueva){
  if(!await dialogoConfirmar(aceptar
    ? "¿Aceptas la nueva tarifa de "+euros(Number(nueva))+"/h desde hoy?"
    : "¿Rechazas la nueva tarifa? Seguirá la anterior.")) return;
  rpcError(await sb.rpc("review_rate_change",{p_request_id:id,p_accept:aceptar}));
  await refrescar(aceptar?"Tarifa aceptada: "+euros(Number(nueva))+"/h desde ahora.":"Tarifa rechazada. Sigue la anterior.");
}
async function anularTarifa(id){
  if(!await dialogoConfirmar("¿Anular la propuesta de tarifa?")) return;
  rpcError(await sb.rpc("cancel_rate_change",{p_request_id:id}));
  await refrescar("Propuesta de tarifa anulada.");
}
async function resolverAgenda(o,accionAgenda,inicio,fin){
  rpcError(await sb.rpc("resolve_schedule_occurrence",{
    p_schedule_id:o.horario.id,p_occurrence_date:o.fecha,p_action:accionAgenda,
    p_start_at:inicio?inicio.toISOString():null,p_end_at:fin?fin.toISOString():null}));
  modificandoAgenda=null;
  await refrescar(accionAgenda==="skipped"?"Marcado: no fuiste ese día.":"Turno confirmado. Ya suma para cobrar.");
}
async function abrirCasaDesdePendientes(houseId,panel,fecha,empleadaId){
  if(fecha){
    const f=parseFechaLocal(fecha);
    if(f&&(f.getFullYear()!==mesVisible.getFullYear()||f.getMonth()!==mesVisible.getMonth())){
      mesVisible=new Date(f.getFullYear(),f.getMonth(),1,12);
      await cargarDatos();
    }
    diaCasa=fecha; diaGeneral=fecha;
  }
  abrirCasa(houseId);
  if(empleadaId) empleadaFiltroId=empleadaId;
  if(panel) pestanaCasa=panel;
  pintarDetalleCasa(houseId);
  aplicarVista();
  window.scrollTo({top:0});
}
function pintarPendientes(){
  const caja=$("vistaPendientes"); if(!caja) return;
  const lista=listaPendientes();
  const listaAcc={agenda:lista.agenda, tarifas:lista.tarifas.filter(x=>x.accionable||x.propietario),
    correcciones:lista.correcciones.filter(x=>x.accionable), pagos:lista.pagos.filter(x=>x.accionable),
    turnos:lista.turnos.filter(x=>x.accionable)};
  const esperando=[
    ...lista.correcciones.filter(x=>!x.accionable).map(x=>({texto:"Corrección esperando al propietario",casa:x.m.houses.name,color:x.m.color})),
    ...lista.tarifas.filter(x=>!x.accionable&&!x.propietario).map(x=>({texto:"Tarifa esperando confirmación",casa:x.m.houses.name,color:x.m.color})),
    ...lista.pagos.filter(x=>!x.accionable).map(x=>({texto:"Pago esperando a la empleada",casa:x.m.houses.name,color:x.m.color})),
    ...lista.turnos.filter(x=>!x.accionable).map(x=>({texto:!x.t.end_at?"Turno en curso":"Turno pendiente",casa:x.m.houses.name,color:x.m.color}))
  ];
  const resueltas=peticiones.filter(x=>x.employee_user_id===usuario.id&&x.status!=="pending").slice(0,10);
  let html=`<div class="tarjeta">
    <h2>Pendientes${ayudaHTML("Turnos, cobros, correcciones, tarifas y agenda por confirmar, de todas tus casas.")}</h2>
    ${lista.totalAccionable?"":`<div class="pendientes-vacio"><div class="vacio-icono">✓</div><h3>Todo confirmado</h3></div>`}
  </div>`;
  if(listaAcc.agenda.length){
    html+=`<div class="tarjeta"><h3>Agenda por confirmar</h3>${listaAcc.agenda.map(o=>{
      const clave=o.horario.id+"|"+o.fecha;
      const modificando=modificandoAgenda===clave;
      return `<div class="turno pendiente-item agenda-item" style="border-left-color:${esc(o.m.color)};background:${esc(colorSuave(o.m.color,.10))}">
        <div class="pendiente-casa"><span class="punto" style="background:${esc(o.m.color)}"></span>${esc(o.m.houses.name)}</div>
        <div><strong>${esc(fechaLarga(o.fecha))}</strong></div>
        <div>¿Trabajaste de <strong>${horaCorta(o.inicio)} a ${horaCorta(o.fin)}</strong>?
        ${o.bloqueada?`<span class="etiqueta roja-et">Suscripción bloqueada</span>`:""}</div>
        ${modificando?`<form class="formulario" data-form-agenda="${esc(clave)}" novalidate>
          ${ruedaHTML("agendaInicio","Hora de entrada",o.inicio.getHours(),o.inicio.getMinutes())}
          ${ruedaHTML("agendaFin","Hora de salida",o.fin.getHours(),o.fin.getMinutes())}
          <div class="acciones"><button type="submit" class="verde crece" ${o.bloqueada?"disabled":""}>Guardar horas</button>
          <button type="button" data-agenda-cancelar class="secundario">Cancelar</button></div>
        </form>`:`<div class="acciones">
          <button type="button" data-agenda-si="${esc(clave)}" class="verde crece" ${o.bloqueada?"disabled":""}>Sí, esas horas</button>
          <button type="button" data-agenda-no="${esc(clave)}" class="peligro" ${o.bloqueada?"disabled":""}>No fui</button>
          <button type="button" data-agenda-modificar="${esc(clave)}" class="secundario" ${o.bloqueada?"disabled":""}>Modificar horas</button>
        </div>`}
      </div>`;
    }).join("")}</div>`;
  }
  if(listaAcc.tarifas.length){
    html+=`<div class="tarjeta"><h3>Tarifas por confirmar</h3>${listaAcc.tarifas.map(({x,m,propietario,accionable,bloqueada})=>`
      <div class="casa pendiente-item">
        <div class="pendiente-casa"><span class="punto" style="background:${esc(m.color)}"></span>${esc(m.houses.name)}</div>
        <div>${propietario?`<strong>${esc(nombrePersona(m.house_id,x.employee_user_id))}</strong> · `:""}
        Nueva tarifa: <strong>${euros(x.new_rate)}/h</strong> desde hoy. ¿Aceptas?
        <span class="etiqueta amarilla-et">${accionable?"Pendiente de tu confirmación":"Esperando a la empleada"}</span>
        ${bloqueada?`<span class="etiqueta roja-et">Suscripción bloqueada</span>`:""}</div>
        <div class="gris">Antes: ${x.old_rate?euros(x.old_rate)+"/h":"sin tarifa"}</div>
        <div class="acciones">
          ${accionable
            ? `<button type="button" data-tarifa-aceptar="${esc(x.id)}" data-nueva="${esc(x.new_rate)}" class="verde crece">Acepto</button>
               <button type="button" data-tarifa-rechazar="${esc(x.id)}" data-nueva="${esc(x.new_rate)}" class="peligro">No acepto</button>`
            : propietario
              ? `<button type="button" data-tarifa-anular="${esc(x.id)}" class="peligro crece" ${bloqueada?"disabled":""}>Anular propuesta</button>`
              : ""}
        </div>
      </div>`).join("")}</div>`;
  }
  if(listaAcc.correcciones.length){
    html+=`<div class="tarjeta"><h3>Peticiones de corrección</h3>${listaAcc.correcciones.map(({x,m,accionable,bloqueada})=>{
      const t=turnos.find(y=>y.id===x.shift_id)||turnosExtra[x.shift_id]||null;
      return `<div class="casa pendiente-item">
        <div class="pendiente-casa"><span class="punto" style="background:${esc(m.color)}"></span>${esc(m.houses.name)}</div>
        <div><strong>${esc(nombrePersona(m.house_id,x.employee_user_id))}</strong>
        <span class="etiqueta amarilla-et">${accionable?"Pendiente de tu aprobación":"Esperando al propietario"}</span>
        ${bloqueada?`<span class="etiqueta roja-et">Suscripción bloqueada</span>`:""}</div>
        <div>Antes: ${t?fechaHora(t.start_at)+" – "+(t.end_at?fechaHora(t.end_at):"en curso"):"—"}</div>
        <div>Después: ${fechaHora(x.requested_start_at)} – ${x.requested_end_at?fechaHora(x.requested_end_at):"en curso"}</div>
        <div class="gris">Motivo: ${esc(x.reason||"")}</div>
        <div class="acciones">
          ${accionable
            ? `<button type="button" data-pend-aprobar="${esc(x.id)}" class="verde crece" ${bloqueada?"disabled":""}>Aprobar</button>
               <button type="button" data-pend-rechazar="${esc(x.id)}" class="peligro" ${bloqueada?"disabled":""}>Rechazar</button>`
            : `<button type="button" data-pend-abrir="${esc(m.house_id)}" data-pend-panel="turnos" data-pend-fecha="${esc(fechaISO(new Date(x.requested_start_at)))}" class="secundario crece">Abrir casa</button>`}
        </div></div>`;
    }).join("")}</div>`;
  }
  if(listaAcc.pagos.length){
    html+=`<div class="tarjeta"><h3>Cobros y pagos</h3>${listaAcc.pagos.map(({p,m,propietario,accionable,bloqueada})=>{
      const porConfirmar=pagoPendienteConfirmacion(p);
      return `<div class="pago pendiente-item">
        <div class="pendiente-casa"><span class="punto" style="background:${esc(m.color)}"></span>${esc(m.houses.name)}</div>
        <div>${propietario?`<strong>${esc(nombrePersona(m.house_id,p.employee_user_id))}</strong> · `:""}
        <strong>${euros(p.amount)}</strong>
        <span class="etiqueta amarilla-et">${esc(estadoPagoTexto(p,propietario))}</span>
        ${bloqueada?`<span class="etiqueta roja-et">Suscripción bloqueada</span>`:""}</div>
        <div class="gris">${detallePagoTexto(p,propietario)}</div>
        <div class="acciones">
          ${accionable&&porConfirmar
            ? `<button type="button" data-pend-confirmar-pago="${esc(p.id)}" data-importe="${esc(p.amount)}" class="verde crece" ${bloqueada?"disabled":""}>Sí, cobrado</button>`
            : accionable
              ? `<button type="button" data-pend-marcar-pago="${esc(p.id)}" data-propietario="${propietario?"1":"0"}" class="verde crece" ${bloqueada?"disabled":""}>${propietario?"Marcar pagado":"Marcar cobrado"}</button>`
              : `<button type="button" data-pend-abrir="${esc(m.house_id)}" data-pend-panel="mespago" data-pend-empleada="${esc(p.employee_user_id)}" class="secundario crece">Abrir casa</button>`}
        </div></div>`;
    }).join("")}</div>`;
  }
  if(listaAcc.turnos.length){
    html+=`<div class="tarjeta"><h3>Turnos abiertos o pendientes</h3>${listaAcc.turnos.map(({t,m,propietario,propio,bloqueada})=>{
      const abierto=!t.end_at;
      return `<div class="turno pendiente-item">
        <div class="pendiente-casa"><span class="punto" style="background:${esc(m.color)}"></span>${esc(m.houses.name)}</div>
        <div><strong>${esc(fechaLarga(fechaISO(new Date(t.start_at))))} · ${horaCorta(t.start_at)} – ${abierto?"en curso":horaCorta(t.end_at)}</strong>
        <span class="etiqueta ${abierto?"azul-et":"amarilla-et"}">${abierto?"En curso":"Pendiente"}</span>
        ${bloqueada?`<span class="etiqueta roja-et">Suscripción bloqueada</span>`:""}</div>
        <div class="gris">${propietario?esc(nombrePersona(m.house_id,t.employee_user_id))+" · ":""}Duración: <strong>${abierto?"en curso":duracionTexto(horasTurno(t))}</strong>
        · Tarifa: ${Number(t.hourly_rate)>0?euros(t.hourly_rate)+"/h":"falta tarifa"}
        · Importe: <strong>${sinTarifa(t)?"Falta tarifa":abierto?"en curso":euros(importeTurno(t))}</strong></div>
        <div class="acciones">
          ${abierto&&propio
            ? `<button type="button" data-pend-salida="${esc(t.id)}" class="btn-salida-pendiente crece" ${bloqueada?"disabled":""}>Fichar salida</button>`
            : `<button type="button" data-pend-abrir="${esc(m.house_id)}" data-pend-panel="turnos" data-pend-fecha="${esc(fechaISO(new Date(t.start_at)))}" data-pend-empleada="${esc(t.employee_user_id)}" class="secundario crece">Abrir casa</button>`}
        </div></div>`;
    }).join("")}</div>`;
  }
  if(esperando.length) html+=`<div class="tarjeta esperando"><h3>Esperando a otra persona</h3>${esperando.map(x=>`<div class="gris"><span class="punto" style="background:${esc(x.color)}"></span>${esc(x.casa)} · ${esc(x.texto)}</div>`).join("")}</div>`;
  if(resueltas.length) html+=`<div class="tarjeta"><details class="desplegable"><summary>Mis peticiones resueltas</summary>${resueltas.map(x=>`<div class="casa"><div>${fechaHora(x.requested_start_at)} – ${x.requested_end_at?fechaHora(x.requested_end_at):"en curso"} <span class="etiqueta ${x.status==="approved"?"":"roja-et"}">${x.status==="approved"?"Aprobada":"Rechazada"}</span></div><div class="gris">Motivo: ${esc(x.reason||"")}</div></div>`).join("")}</details></div>`;
  caja.innerHTML=html;
  caja.querySelectorAll("[data-pend-aprobar]").forEach(b=>b.onclick=e=>
    accion("pend-aprobar-"+b.dataset.pendAprobar,()=>revisarPeticion(b.dataset.pendAprobar,true),e.currentTarget));
  caja.querySelectorAll("[data-pend-rechazar]").forEach(b=>b.onclick=e=>
    accion("pend-rechazar-"+b.dataset.pendRechazar,()=>revisarPeticion(b.dataset.pendRechazar,false),e.currentTarget));
  caja.querySelectorAll("[data-pend-confirmar-pago]").forEach(b=>b.onclick=e=>
    accion("pend-confirmar-pago-"+b.dataset.pendConfirmarPago,
      ()=>confirmarPago(b.dataset.pendConfirmarPago,b.dataset.importe),e.currentTarget));
  caja.querySelectorAll("[data-pend-marcar-pago]").forEach(b=>b.onclick=e=>
    accion("pend-marcar-pago-"+b.dataset.pendMarcarPago,
      ()=>marcarPago(b.dataset.pendMarcarPago,true,b.dataset.propietario==="1"),e.currentTarget));
  caja.querySelectorAll("[data-pend-salida]").forEach(b=>b.onclick=e=>
    accion("pend-salida-"+b.dataset.pendSalida,()=>ficharSalidaTurno(b.dataset.pendSalida),e.currentTarget));
  caja.querySelectorAll("[data-pend-abrir]").forEach(b=>b.onclick=e=>
    accion("pend-abrir-"+b.dataset.pendAbrir,
      ()=>abrirCasaDesdePendientes(b.dataset.pendAbrir,b.dataset.pendPanel||"turnos",
        b.dataset.pendFecha||"",b.dataset.pendEmpleada||""),e.currentTarget));
  const buscarAgenda=clave=>lista.agenda.find(o=>o.horario.id+"|"+o.fecha===clave);
  caja.querySelectorAll("[data-agenda-si]").forEach(b=>b.onclick=e=>{
    const o=buscarAgenda(b.dataset.agendaSi); if(!o) return;
    accion("agenda-si-"+b.dataset.agendaSi,()=>resolverAgenda(o,"confirmed",o.inicio,o.fin),e.currentTarget);
  });
  caja.querySelectorAll("[data-agenda-no]").forEach(b=>b.onclick=async e=>{
    const o=buscarAgenda(b.dataset.agendaNo); if(!o) return;
    if(!await dialogoConfirmar("¿Seguro que no fuiste el "+fechaCorta(o.fecha)+" a "+nombreCasa(o.house_id)+"?")) return;
    accion("agenda-no-"+b.dataset.agendaNo,()=>resolverAgenda(o,"skipped",null,null),e.currentTarget);
  });
  caja.querySelectorAll("[data-agenda-modificar]").forEach(b=>b.onclick=()=>{
    modificandoAgenda=b.dataset.agendaModificar;
    const y=window.scrollY; pintarPendientes(); window.scrollTo({top:y});
    if($("agendaInicio-hora")){ iniciarRueda("agendaInicio"); iniciarRueda("agendaFin"); }
  });
  caja.querySelectorAll("[data-agenda-cancelar]").forEach(b=>b.onclick=()=>{
    modificandoAgenda=null; const y=window.scrollY; pintarPendientes(); window.scrollTo({top:y});
  });
  caja.querySelectorAll("[data-form-agenda]").forEach(f=>f.onsubmit=e=>{
    e.preventDefault();
    const o=buscarAgenda(f.dataset.formAgenda); if(!o) return;
    accion("agenda-mod-"+f.dataset.formAgenda,async()=>{
      const intervalo=await construirIntervalo(o.fecha,valorRueda("agendaInicio"),valorRueda("agendaFin"));
      if(!intervalo) return;
      await resolverAgenda(o,"confirmed",intervalo.inicio,intervalo.fin);
    },e.submitter);
  });
  if(modificandoAgenda&&$("agendaInicio-hora")){ iniciarRueda("agendaInicio"); iniciarRueda("agendaFin"); }
  caja.querySelectorAll("[data-tarifa-aceptar]").forEach(b=>b.onclick=e=>
    accion("tarifa-aceptar-"+b.dataset.tarifaAceptar,()=>revisarTarifa(b.dataset.tarifaAceptar,true,b.dataset.nueva),e.currentTarget));
  caja.querySelectorAll("[data-tarifa-rechazar]").forEach(b=>b.onclick=e=>
    accion("tarifa-rechazar-"+b.dataset.tarifaRechazar,()=>revisarTarifa(b.dataset.tarifaRechazar,false,b.dataset.nueva),e.currentTarget));
  caja.querySelectorAll("[data-tarifa-anular]").forEach(b=>b.onclick=e=>
    accion("tarifa-anular-"+b.dataset.tarifaAnular,()=>anularTarifa(b.dataset.tarifaAnular),e.currentTarget));
}
