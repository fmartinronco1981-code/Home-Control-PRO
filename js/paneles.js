function panelTurnosHTML(ctx){
  const {m,casa,archivada,bloqueada}=ctx;
  const propietario=esPropietario(m), gestiona=puedeGestionar(m);
  const stats=estadisticasTurnos(turnosDelMesVisible(ctx.vista));
  const delDia=ctx.vista.filter(t=>mismoDiaLocal(t.start_at,diaCasa)).sort((a,b)=>new Date(a.start_at)-new Date(b.start_at));
  const empleadaSel=ctx.empleadasHistorico.find(x=>x.user_id===empleadaFiltroId);
  const yo=ctx.activos.find(x=>x.user_id===usuario.id)||m;
  const tarifaInfo=propietario
    ? (empleadaSel?`Tarifa de ${esc(nombrePersona(m.house_id,empleadaSel.user_id))}: <strong>${tarifaEfectiva(empleadaSel,casa)?euros(tarifaEfectiva(empleadaSel,casa))+"/h":"falta ponerla"}</strong>`:"")
    : `Tu tarifa: <strong>${tarifaEfectiva(yo,casa)?euros(tarifaEfectiva(yo,casa))+"/h":"falta ponerla"}</strong>`;
  let principal="", bloquePeticiones="";
  if(propietario&&!(archivada?ctx.empleadasHistorico:ctx.empleadas).length)
    principal+=`<div class="aviso bloque-principal">Todavía no hay empleadas en esta casa. Invita a la primera desde la pestaña Empleadas.</div>`;
  if(!propietario&&!archivada){
    const abierto=ctx.abiertoEstaCasa;
    principal+=`<div class="tarjeta bloque-principal"><h3>Fichaje</h3>
      ${ctx.abiertoOtraCasa?`<div class="aviso">Ya tienes un turno abierto en <strong>${esc(nombreCasa(ctx.abiertoOtraCasa.house_id))}</strong> desde las ${horaCorta(ctx.abiertoOtraCasa.start_at)}. Ficha la salida allí antes de entrar aquí.</div>
        <div class="acciones"><button type="button" id="btnIrCasaAbierta" class="secundario crece">Ir a ${esc(nombreCasa(ctx.abiertoOtraCasa.house_id))}</button></div>`:""}
      ${abierto?`<div class="tiempo-dentro">Dentro desde las ${horaCorta(abierto.start_at)} · <span id="tiempoDentro">0h 00m 00s</span></div>`:""}
      <div class="fichaje">
        <button type="button" id="btnFicharEntrada" class="${abierto?"estado-dentro parpadea":"estado-fuera"}" ${abierto||ctx.abiertoOtraCasa||bloqueada?"disabled":""}>${abierto?"Dentro":"Fichar entrada"}</button>
        <button type="button" id="btnFicharSalida" class="${abierto?"estado-dentro":"estado-fuera"}" ${abierto&&!bloqueada?"":"disabled"}>Fichar salida</button>
      </div>
    </div>
    <div class="tarjeta bloque-principal"><details class="desplegable" ${formularioHorario?"open":""}>
      <summary>Mi horario habitual${ayudaHTML("Tus días y horas de siempre en esta casa. En el futuro solo es agenda: no suma horas ni dinero hasta que confirmes el día en Pendientes.")}</summary>
      ${horarios.filter(h=>h.house_id===m.house_id&&h.employee_user_id===usuario.id).map(h=>`
        <div class="turno agenda-item" style="border-left-color:${esc(m.color)};background:${esc(colorSuave(m.color,.10))}">
          <div><strong>${esc(diasTexto(h.weekdays))} · ${horaAgenda(h.start_time)} – ${horaAgenda(h.end_time)}</strong></div>
          <div class="acciones">
            <button type="button" data-horario-editar="${esc(h.id)}" class="secundario crece" ${bloqueada?"disabled":""}>Modificar</button>
            <button type="button" data-horario-borrar="${esc(h.id)}" class="peligro" ${bloqueada?"disabled":""}>Borrar</button>
          </div>
        </div>`).join("")}
      <div class="acciones"><button type="button" id="btnAnadirHorario" class="secundario crece" ${bloqueada?"disabled":""}>${formularioHorario?"Cerrar":"＋ Añadir horario habitual"}</button></div>
      ${formularioHorario?`<form id="formHorario" class="formulario" novalidate>
        <h3>${editandoHorarioId?"Modificar horario habitual":"Nuevo horario habitual"}</h3>
        <div class="dias-semana">${DIAS_SEMANA.map((d,i)=>`<label><input type="checkbox" name="diaHorario" aria-label="${d}" value="${i+1}" ${(()=>{const h=horarios.find(x=>x.id===editandoHorarioId);return h&&(h.weekdays||[]).includes(i+1)?"checked":"";})()}>${d.slice(0,3)}</label>`).join("")}</div>
        ${(()=>{const h=horarios.find(x=>x.id===editandoHorarioId);
          const ini=h?horaAgenda(h.start_time).split(":").map(Number):[9,0];
          const fin=h?horaAgenda(h.end_time).split(":").map(Number):[13,0];
          return ruedaHTML("horarioInicio","Hora de entrada",ini[0],ini[1])+ruedaHTML("horarioFin","Hora de salida",fin[0],fin[1]);})()}
        <div class="acciones"><button type="submit" class="verde crece">Guardar horario</button>
        <button type="button" id="btnCancelarHorario" class="secundario">Cancelar</button></div>
      </form>`:""}
      </details>
    </div>`;
  }
  const {inicio:iniCalCasa,fin:finCalCasa}=rangoCuadriculaMes();
  const agendaCasa=ocurrenciasAgenda(fechaISO(iniCalCasa),fechaISO(finCalCasa),
    {houseId:m.house_id,empleadaId:propietario?empleadaFiltroId:usuario.id});
  const agendaDiaCasa=agendaCasa.filter(o=>o.fecha===diaCasa);
  const bloqueCalendario=`<div class="tarjeta bloque-calendario">
    <h3>Calendario${propietario&&empleadaSel?" de "+esc(nombrePersona(m.house_id,empleadaSel.user_id)):""}</h3>
    ${tarifaInfo?`<p class="gris">${tarifaInfo}</p>`:""}
    ${mesNavHTML()}
    ${estadisticasHTML(stats,"Importe confirmado del mes")}
    ${calendarioHTML(ctx.vista,diaCasa,"casa",agendaCasa)}
  </div>`;
  const bloqueTareas=recuadroTareasHTML(ctx);
  const bloqueTurnos=`<div class="tarjeta bloque-turnos">
    <h3>Turnos del ${esc(fechaLarga(diaCasa).toLowerCase())}</h3>
    <div class="acciones">
      ${gestiona&&!archivada?`<button type="button" id="btnAnadirTurno" class="verde crece" ${bloqueada||(propietario&&!empleadaFiltroId)?"disabled":""}>+ Añadir turno</button>`:""}
    </div>
    ${formularioManual&&gestiona&&!archivada?`<form id="formTurnoManual" class="formulario" novalidate>
      <h3>Añadir turno${propietario&&empleadaSel?" de "+esc(nombrePersona(m.house_id,empleadaSel.user_id)):""}</h3>
      <label for="manualFecha">Fecha</label><input id="manualFecha" type="date" value="${diaCasa}">
      ${ruedaHTML("manualInicio","Hora de entrada",9,0)}
      ${ruedaHTML("manualFin","Hora de salida",13,0)}
      <details class="nota-opcional"><summary>Añadir nota</summary><label for="manualNotas">Notas</label><input id="manualNotas" autocomplete="off"></details>
      <div class="acciones"><button type="submit" class="verde crece">Guardar turno</button>
      <button type="button" id="btnCancelarManual" class="secundario">Cancelar</button></div>
    </form>`:""}
    ${delDia.map(t=>{
      const est=estadoTurno(t);
      return `<div class="turno">
        <div><strong>${horaCorta(t.start_at)} – ${t.end_at?horaCorta(t.end_at):"en curso"}</strong>
        <span class="etiqueta ${est.clase}">${est.texto}</span></div>
        <div class="gris">${propietario?esc(nombrePersona(m.house_id,t.employee_user_id))+" · ":""}Duración: <strong>${t.end_at?duracionTexto(horasTurno(t)):"en curso"}</strong>
        · Tarifa: ${Number(t.hourly_rate)>0?euros(t.hourly_rate)+"/h":"falta tarifa"}
        · Importe: <strong>${sinTarifa(t)?"Falta tarifa":euros(importeTurno(t))}</strong>
        ${t.notes?"<br>Notas: "+esc(t.notes):""}</div>
        ${!archivada?`<div class="acciones">
          ${gestiona?`<button type="button" data-corregir="${esc(t.id)}" class="secundario" ${bloqueada?"disabled":""}>Ajustar</button>
                      <button type="button" data-anular-turno="${esc(t.id)}" class="peligro" ${bloqueada?"disabled":""}>Anular</button>`
            :`<button type="button" data-pedir-correccion="${esc(t.id)}" class="secundario" ${bloqueada?"disabled":""}>Pedir corrección</button>`}
        </div>`:""}
      </div>`;
    }).join("")}
    ${agendaDiaCasa.map(o=>agendaItemHTML(o,false)).join("")}
    ${!delDia.length&&!agendaDiaCasa.length?"<p class='gris'>Sin turnos este día.</p>":""}
    ${correccion?`<form id="formCorreccion" class="formulario" novalidate>
      <h3>${correccion.modo==="peticion"?"Pedir corrección al propietario":"Corregir turno"}</h3>
      <label for="corrFecha">Fecha de entrada</label><input id="corrFecha" type="date" value="${esc(correccion.fecha)}">
      ${ruedaHTML("corrInicio","Hora de entrada correcta",correccion.horaInicio,correccion.minutoInicio)}
      ${ruedaHTML("corrFin","Hora de salida correcta",correccion.horaFin,correccion.minutoFin)}
      <label class="casilla"><input id="corrAbierto" type="checkbox" ${correccion.abierto?"checked":""}> El turno sigue abierto (sin salida)</label>
      <label for="corrMotivo">Motivo (obligatorio)</label><input id="corrMotivo" autocomplete="off">
      <div class="acciones"><button type="submit" class="verde crece">${correccion.modo==="peticion"?"Enviar petición":"Guardar corrección"}</button>
      <button type="button" id="btnCancelarCorreccion" class="secundario">Cancelar</button></div>
    </form>`:""}
  </div>`;
  /* Apaisado/tablet: izquierda fichaje (o selector) + turnos del día con Añadir turno
     justo debajo de los botones; derecha tareas y calendario. En móvil, display:contents
     y las áreas dejan el orden de siempre: fichaje, calendario, tareas, peticiones, turnos. */
  return `<div class="panel-turnos">
    <div class="columna-izquierda">${principal}${bloqueTurnos}${bloquePeticiones}</div>
    <div class="columna-derecha">${bloqueTareas}${bloqueCalendario}</div>
  </div>`;
}
function panelEmpleadasHTML(ctx){
  const {m,casa,bloqueada}=ctx;
  let html=`<div class="tarjeta"><h3>Empleadas de esta casa</h3>
    ${ctx.propietarios.map(x=>`<div class="gris">${esc(nombrePersona(m.house_id,x.user_id))} <span class="etiqueta gris-et">Propietario</span></div>`).join("")}
    ${ctx.empleadas.length?ctx.empleadas.map(x=>{
      const tarifa=tarifaEfectiva(x,casa);
      const esDefecto=!(Number(x.hourly_rate)>0)&&tarifa;
      const tp=tarifaPendienteDe(m.house_id,x.user_id);
      const nombre=nombrePersona(m.house_id,x.user_id);
      return `<div class="persona">
        <div class="fila"><strong style="font-size:18px">${esc(nombre)}</strong>
        <span class="etiqueta ${tarifa?"":"amarilla-et"}">${tarifa?euros(tarifa)+"/h":"Falta tarifa"}</span>
        ${tp?`<span class="etiqueta amarilla-et">Nueva tarifa ${euros(tp.new_rate)}/h · esperando a la empleada</span>`:""}
</div>
        ${horarios.filter(h=>h.house_id===m.house_id&&h.employee_user_id===x.user_id).length?`<div class="gris">${horarios.filter(h=>h.house_id===m.house_id&&h.employee_user_id===x.user_id).map(h=>esc(diasTexto(h.weekdays))+" · "+horaAgenda(h.start_time)+" – "+horaAgenda(h.end_time)).join(" · ")}</div>`:""}
        <div class="tarifa-fila">
          <label class="sr-only" for="tarifa-${esc(x.user_id)}">Tarifa de ${esc(nombre)} en euros por hora</label>
          <input id="tarifa-${esc(x.user_id)}" type="number" min="0" step="0.01" inputmode="decimal" autocomplete="off"
            value="${tp?tp.new_rate:(tarifa||"")}" placeholder="€/hora" aria-label="Tarifa de ${esc(nombre)} en euros por hora" ${bloqueada?"disabled":""}>
          <button type="button" data-modificar-tarifa="${esc(x.user_id)}" ${bloqueada?"disabled":""}>${tarifa?"Proponer tarifa":"Poner tarifa"}</button>
          ${tp?`<button type="button" data-tarifa-anular="${esc(tp.id)}" class="peligro" ${bloqueada?"disabled":""}>Anular propuesta</button>`:""}
        </div>
        ${bajaEmpleadaId===x.user_id?`<div class="zona-peligro">
          <strong>Dar de baja a ${esc(nombre)}</strong>${ayudaHTML("Dejará de ver la casa y no podrá fichar. Su histórico de turnos y pagos se conserva con su nombre.")}
          <label for="confirmarBaja">Escribe su nombre exacto para confirmar</label>
          <input id="confirmarBaja" placeholder="${esc(nombre)}" autocomplete="off">
          <div class="acciones">
            <button type="button" data-baja-confirmar="${esc(x.user_id)}" data-nombre="${esc(nombre)}" class="peligro crece" disabled>Dar de baja</button>
            <button type="button" data-baja-cancelar class="secundario">Cancelar</button>
          </div>
        </div>`:`<div class="acciones">
          <button type="button" data-baja-empleada="${esc(x.user_id)}" class="peligro crece" ${bloqueada?"disabled":""}>Dar de baja</button>
        </div>`}
      </div>`;
    }).join(""):"<p class='gris'>Todavía no hay empleadas en esta casa.</p>"}
    ${invitacionHTML(ctx,"employee")}
  </div>`;
  return html;
}

function recuadroTareasHTML(ctx){
  /* Como en la app antigua: al abrir la casa, recuadro de tareas de hoy junto al calendario.
     Propietario asigna; empleada marca hecha con la casilla. Sin pestaña aparte. */
  const {m,archivada,bloqueada}=ctx;
  const gestiona=puedeGestionar(m), propietario=esPropietario(m);
  const hoy=hoyISO();
  const deCasa=tareas.filter(x=>x.house_id===m.house_id);
  const relevante=x=>{
    if(propietario) return !empleadaFiltroId||!x.assigned_user_id||x.assigned_user_id===empleadaFiltroId;
    return !x.assigned_user_id||x.assigned_user_id===usuario.id;
  };
  const fecha=x=>x.due_date?String(x.due_date).slice(0,10):"";
  const deHoy=deCasa.filter(x=>relevante(x)&&fecha(x)===hoy);
  const atrasadas=deCasa.filter(x=>relevante(x)&&x.status!=="done"&&fecha(x)&&fecha(x)<hoy);
  const sinFecha=deCasa.filter(x=>relevante(x)&&x.status!=="done"&&!fecha(x));
  const futuras=deCasa.filter(x=>relevante(x)&&x.status!=="done"&&fecha(x)>hoy);
  const visibles=atrasadas.concat(sinFecha,deHoy);
  const hechasHoy=deHoy.filter(x=>x.status==="done").length;
  const puedeMarcar=x=>!archivada&&!bloqueada&&!propietario&&(x.assigned_user_id===usuario.id||!x.assigned_user_id);
  const titulo=propietario?"Tareas asignadas · hoy":"Tareas de hoy";
  return `<div class="tarjeta recuadro-tareas bloque-tareas">
    <div class="tareas-cab"><h3>${titulo}</h3><span class="tareas-contador">${hechasHoy}/${deHoy.length} hechas</span></div>
    ${atrasadas.length?`<p class="gris"><strong>${atrasadas.length} pendiente${atrasadas.length===1?"":"s"} de días anteriores</strong> incluida${atrasadas.length===1?"":"s"} abajo.</p>`:""}
    ${gestiona&&!archivada?`<div class="acciones"><button type="button" id="btnAnadirTarea" class="verde crece" ${bloqueada?"disabled":""}>${propietario?"+ Asignar tarea":"+ Añadir tarea"}</button></div>`:""}
    ${formularioTarea&&gestiona&&!archivada?`<form id="formTarea" class="formulario" novalidate>
      <h3>${propietario?"Asignar tarea especial":"Nueva tarea"}</h3>
      ${!propietario&&ctx.empleadas.length>1?`<label for="tareaAsignada">Para</label>
        <select id="tareaAsignada">${ctx.empleadas.map(x=>`<option value="${esc(x.user_id)}" ${x.user_id===usuario.id?"selected":""}>${esc(nombrePersona(m.house_id,x.user_id))}</option>`).join("")}</select>`:""}
      <label for="tareaFecha">Fecha</label><input id="tareaFecha" type="date" value="${hoy}">
      <label for="tareaTitulo">Tarea</label><input id="tareaTitulo" placeholder="Ej.: Limpiar hornos o cambiar sábanas" autocomplete="off">
      <details class="nota-opcional"><summary>Añadir detalle</summary><label for="tareaDetalle">Detalle</label><input id="tareaDetalle" autocomplete="off"></details>
      <div class="acciones"><button type="submit" class="verde crece">${propietario?"Asignar tarea":"Guardar tarea"}</button>
      <button type="button" id="btnCancelarTarea" class="secundario">Cancelar</button></div>
    </form>`:""}
    ${visibles.length?visibles.map(x=>{
      const hecha=x.status==="done";
      const asignadaAOtra=x.assigned_user_id&&x.assigned_user_id!==usuario.id;
      const marca=puedeMarcar(x)
        ? `<input type="checkbox" data-tarea-estado="${esc(x.id)}" data-hecha="${hecha?"0":"1"}" ${hecha?"checked":""} aria-label="Marcar hecha: ${esc(x.title)}">`
        : `<input type="checkbox" ${hecha?"checked":""} disabled aria-label="${hecha?"Hecha":"Pendiente"}: ${esc(x.title)}">`;
      return `<div class="tarea-fila ${hecha?"hecha":""}">
        ${marca}
        <div class="tarea-texto">
          <div class="tarea-titulo"><strong>${esc(x.title)}</strong>
          ${hecha?`<span class="etiqueta gris-et">Hecha</span>`:fecha(x)&&fecha(x)<hoy?`<span class="etiqueta roja-et">Pendiente de ${fechaCorta(fecha(x))}</span>`:`<span class="etiqueta amarilla-et">Pendiente</span>`}</div>
          ${x.detail?`<div>${esc(x.detail)}</div>`:""}
          <div class="gris">${x.assigned_user_id?"Para: "+esc(nombrePersona(m.house_id,x.assigned_user_id)):"Para todas las empleadas"}${asignadaAOtra&&!propietario?" · La hace ella":""}</div>
        </div>
        ${gestiona&&!archivada?`<button type="button" data-tarea-borrar="${esc(x.id)}" class="peligro btn-borrar-tarea" ${bloqueada?"disabled":""}>Borrar</button>`:""}
      </div>`;
    }).join(""):`<p class="gris">Sin tareas para hoy en esta casa.</p>`}
    ${futuras.length?`<p class="gris">Además hay ${futuras.length} tarea${futuras.length===1?"":"s"} pendiente${futuras.length===1?"":"s"} para próximos días; aparecerá${futuras.length===1?"":"n"} aquí en su fecha.</p>`:""}
  </div>`;
}
function panelMesPagoHTML(ctx){
  const {m,archivada,bloqueada}=ctx;
  const propietario=esPropietario(m), gestiona=puedeGestionar(m);
  const puedeRegistrar=true;
  const titulo=propietario?"Pagos":"Mis cobros";
  const verbo=propietario?"Registrar pago":"Registrar cobro";
  const etiquetaPagado=propietario?"Pagado":"Cobrado";
  const empleadaId=propietario?empleadaFiltroId:usuario.id;
  const stats=estadisticasTurnos(turnosDelMesVisible(ctx.vista));
  const pagosCasa=pagos.filter(p=>p.house_id===m.house_id&&(propietario||p.employee_user_id===usuario.id));
  const ini=inicioMesISO(mesVisible), fin=finMesISO(mesVisible);
  const pagosMes=pagosCasa.filter(p=>p.employee_user_id===empleadaId
    &&String(p.period_start).slice(0,10)<=fin&&String(p.period_end).slice(0,10)>=ini);
  const pagadoMes=sumaCentimos(pagosMes.filter(p=>p.status==="paid"))/100;
  const pendienteConfirmacionMes=sumaCentimos(pagosMes.filter(pagoPendienteConfirmacion))/100;
  const falta=Math.max(0,centimos(stats.importe)-centimos(pagadoMes))/100;
  const mesTexto=(()=>{const x=mesVisible.toLocaleDateString("es-ES",{month:"long",year:"numeric"});return x.charAt(0).toUpperCase()+x.slice(1).replace(/\sDe\s/," de ")})();
  const nombreEmpleada=empleadaId?nombrePersona(m.house_id,empleadaId):"";
  const pagoMesCompleto=pagosMes.some(p=>p.status==="paid"&&/^(Pago|Cobro) del mes /.test(p.notes||""));
  const diferencia=(centimos(stats.importe)-centimos(pagadoMes))/100;
  const avisarDiferencia=pagadoMes>0&&Math.abs(centimos(diferencia))>1&&(diferencia<0||pagoMesCompleto);
  return `<div class="tarjeta">
    <h3>${titulo}</h3>
    ${mesNavHTML()}
    <div class="estadisticas">
      <div class="estadistica"><div class="rotulo">${etiquetaPagado} este mes</div><div class="valor">${euros(pagadoMes)}</div></div>
      <div class="estadistica"><div class="rotulo">Falta por ${propietario?"pagar":"cobrar"}</div><div class="valor">${euros(falta)}${stats.faltaTarifa?` <span class="etiqueta amarilla-et">Falta tarifa</span>`:""}</div></div>
    </div>
    ${propietario?`<div class="acciones"><button type="button" id="btnExportar" class="secundario crece">Exportar registro PDF</button></div>`:""}
    ${avisarDiferencia?`<div class="aviso"><strong>Ojo:</strong> ${mesTexto} ya estaba ${etiquetaPagado.toLowerCase()} por ${euros(pagadoMes)}
      y ahora los turnos suman ${euros(stats.importe)}. Diferencia: <strong>${euros(Math.abs(diferencia))}</strong>
      ${diferencia>0?"a favor de la empleada":"de más"}.
      El ${propietario?"pago":"cobro"} registrado no se ha cambiado; revísalo con calma.</div>`:""}
    ${archivada?`<p class="gris">Casa eliminada: solo consulta del histórico.</p>`
      :!empleadaId?`<p class="gris">Primero invita a una empleada a esta casa.</p>`
      :falta>0
        ? puedeRegistrar
          ? `<button type="button" id="btnPagarMes" class="verde btn-mes-grande" ${bloqueada?"disabled":""}>${verbo} del mes: ${euros(falta)}</button>
             <p class="gris centro">${propietario?"Para "+esc(nombreEmpleada)+" · ":""}${esc(mesTexto)} · ${duracionTexto(stats.horas)}${pagadoMes>0?" · ya "+etiquetaPagado.toLowerCase()+" "+euros(pagadoMes):""}${propietario?" · quedará pendiente de su confirmación":" · quedará registrado por ti"}</p>`
          : `<div class="aviso">Te falta por cobrar <strong>${euros(falta)}</strong> de ${esc(mesTexto)}.</div>`
        : stats.importe>0
          ? pendienteConfirmacionMes>0
            ? `<div class="aviso"><strong>${esc(mesTexto)}: ${propietario?"pagado, pendiente de confirmación de "+esc(nombreEmpleada):"el propietario registró el pago"}</strong>
               ${propietario?"Cuando ella confirme «sí, cobrado», quedará cerrado para los dos.":"Si ya lo has cobrado, pulsa «Sí, cobrado» en el pago de abajo."}</div>`
            : `<div class="aviso" style="border-color:#6ee7b7;background:#ecfdf5;color:#065f46"><strong>${esc(mesTexto)}: ${etiquetaPagado.toLowerCase()} ✓</strong> El contador vuelve a cero el mes siguiente.</div>`
          : `<p class="gris">Sin importe este mes todavía.</p>`}
    ${puedeRegistrar&&!archivada&&empleadaId?`<div class="centro">
      <button type="button" id="btnRegistrarPago" class="enlace" ${bloqueada?"disabled":""}>Registrar ${propietario?"pago":"cobro"} de otro importe</button></div>`:""}
    ${formularioPago&&puedeRegistrar&&!archivada?`<form id="formPago" class="formulario" novalidate>
      <h3>Registrar ${propietario?"pago":"cobro"} de otro importe</h3>
      
      <label for="pagoMes">Mes</label><input id="pagoMes" type="month" value="${ini.slice(0,7)}">
      <label for="pagoImporte">Importe (€)</label>
      <input id="pagoImporte" type="number" min="0" step="0.01" inputmode="decimal" autocomplete="off" value="${falta?falta.toFixed(2):""}">
      <details class="nota-opcional"><summary>Añadir nota</summary><label for="pagoNotas">Notas</label><input id="pagoNotas" autocomplete="off"></details>
      <label class="casilla"><input id="pagoPagado" type="checkbox" checked> Ya está ${propietario?"pagado (quedará pendiente de su confirmación)":"cobrado"}</label>
      <div class="acciones"><button type="submit" class="verde crece">Guardar ${propietario?"pago":"cobro"}</button>
      <button type="button" id="btnCancelarPago" class="secundario">Cancelar</button></div>
    </form>`:""}
    ${(()=>{
      const porMes=new Map();
      pagosCasa.forEach(p=>{
        const clave=String(p.period_start).slice(0,7);
        if(!porMes.has(clave)) porMes.set(clave,[]);
        porMes.get(clave).push(p);
      });
      const meses=[...porMes.entries()].sort((a,b)=>b[0].localeCompare(a[0]));
      const totalPagos=sumaCentimos(pagosCasa)/100;
      const pagoHTML=p=>{
        const pagado=p.status==="paid";
        const esMio=p.employee_user_id===usuario.id;
        const registradoPorMi=p.created_by===usuario.id;
        let accionPago="";
        if(!archivada){
          if(!propietario&&esMio&&pagoPendienteConfirmacion(p))
            accionPago=`<button type="button" data-confirmar-pago="${esc(p.id)}" data-importe="${esc(p.amount)}" class="verde crece" ${bloqueada?"disabled":""}>Sí, cobrado</button>`;
          else if(!pagado&&(propietario||esMio))
            accionPago=`<button type="button" data-marcar-pago="${esc(p.id)}" data-pagado="1" class="verde crece" ${bloqueada?"disabled":""}>${propietario?"Marcar pagado":"Marcar cobrado"}</button>`;
          else if(pagado&&registradoPorMi&&!pagoConfirmado(p))
            accionPago=`<button type="button" data-marcar-pago="${esc(p.id)}" data-pagado="0" class="secundario crece" ${bloqueada?"disabled":""}>Marcar pendiente</button>`;
          else if(pagado&&registradoPorMi&&esMio&&pagoRegistradoPorEmpleada(p))
            accionPago=`<button type="button" data-marcar-pago="${esc(p.id)}" data-pagado="0" class="secundario crece" ${bloqueada?"disabled":""}>Marcar pendiente</button>`;
        }
        return `<div class="pago">
          <div>${propietario?`<strong>${esc(nombrePersona(m.house_id,p.employee_user_id))}</strong> · `:""}
          <strong>${euros(p.amount)}</strong>
          <span class="etiqueta ${pagado&&!pagoPendienteConfirmacion(p)?"":"amarilla-et"}">${estadoPagoTexto(p,propietario)}</span></div>
          <div class="gris">${detallePagoTexto(p,propietario)}</div>
          ${accionPago?`<div class="acciones">${accionPago}</div>`:""}
        </div>`;
      };
      return `<h3>${propietario?"Pagos registrados":"Mis cobros registrados"}${ayudaHTML("Historial por meses. Toca un mes para ver sus pagos.")}</h3>
      ${pagosCasa.length?`
        <button type="button" id="btnPagosRegistrados" class="secundario desplegable-cab" aria-expanded="${pagosRegistradosAbierto}">
          <span>${pagosCasa.length} ${propietario?"pagos":"cobros"} · ${euros(totalPagos)}</span>
          <span>${pagosRegistradosAbierto?"▲":"▼"}</span>
        </button>
        ${pagosRegistradosAbierto?meses.map(([clave,listaMes])=>{
          const fechaMes=parseFechaLocal(clave+"-01");
          const nombreMes=fechaMes?(()=>{const x=fechaMes.toLocaleDateString("es-ES",{month:"long",year:"numeric"});return x.charAt(0).toUpperCase()+x.slice(1).replace(/\sDe\s/," de ")})():clave;
          const totalMes=sumaCentimos(listaMes)/100;
          const abierto=mesPagosAbierto===clave;
          return `<button type="button" data-mes-pagos="${esc(clave)}" class="secundario mes-pagos-cab" aria-expanded="${abierto}">
            <span>${esc(nombreMes.charAt(0).toUpperCase()+nombreMes.slice(1))} · ${listaMes.length}</span>
            <span>${euros(totalMes)} ${abierto?"▲":"▼"}</span>
          </button>
          ${abierto?listaMes.map(pagoHTML).join(""):""}`;
        }).join(""):""}`
      :`<p class="gris">Todavía no hay ${propietario?"pagos":"cobros"} registrados.</p>`}`;
    })()}
  </div>`;
}
