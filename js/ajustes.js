function panelAjustesHTML(ctx){
  const {m,casa,bloqueada}=ctx;
  const propietario=esPropietario(m);
  const yo=ctx.activos.find(x=>x.user_id===usuario.id)||m;
  const miTarifa=tarifaEfectiva(yo,casa);
  return `<div class="tarjeta">
    <h3>Ajustes de la casa</h3>
    <form id="formAjustes" novalidate>
      <label for="ajusteNombre">Nombre de la casa</label><input id="ajusteNombre" autocomplete="off" value="${esc(casa.name)}" ${bloqueada?"disabled":""}>
      <div class="acciones"><button type="submit" class="verde crece" ${bloqueada?"disabled":""}>Guardar ajustes</button></div>
    </form>
    <h3>Mi color en el calendario</h3>
    <div class="tarifa-fila">
      <input id="miColor" type="color" value="${esc(m.color)}" style="flex:0 0 72px" aria-label="Color de esta casa en mi calendario">
    </div>
    ${empleadaQueGestiona(m)?`<h3>Mi tarifa</h3>
      <p class="gris">Ahora: <strong>${miTarifa?euros(miTarifa)+"/h":"falta ponerla"}</strong>${ayudaHTML("Se aplica a los turnos nuevos. Los cerrados o pagados no se recalculan.")}</p>
      <div class="tarifa-fila">
        <label class="sr-only" for="miTarifa">Mi tarifa en euros por hora</label><input id="miTarifa" type="number" min="0" step="0.01" inputmode="decimal" autocomplete="off" value="${miTarifa||""}" placeholder="€/hora" aria-label="Mi tarifa en euros por hora" ${bloqueada?"disabled":""}>
        <button type="button" id="btnModificarMiTarifa" ${bloqueada?"disabled":""}>Modificar tarifa</button>
      </div>`:""}
    ${invitacionHTML(ctx,"owner")}
    <details class="zona-peligro desplegable">
      <summary>Eliminar casa</summary>
      <strong>Eliminar esta casa</strong>${ayudaHTML("Desaparece de tus casas activas para todos. El histórico de turnos y pagos se conserva en Casas eliminadas.")}
      <label for="confirmarEliminar">Escribe el nombre exacto de la casa para confirmar</label>
      <input id="confirmarEliminar" placeholder="${esc(casa.name)}" autocomplete="off">
      <div class="acciones"><button type="button" id="btnEliminarCasa" class="peligro crece" disabled>Eliminar casa</button></div>
    </details>
    <div class="centro"><button type="button" id="btnSalirCasa" class="enlace-peligro">Salir de esta casa</button></div>
  </div>`;
}
function pintarDetalleCasa(houseId){
  const m=casaDe(houseId); if(!m) return;
  const ctx=contextoCasa(m);
  const pestanas=pestanasCasa(m);
  if(!pestanas.some(p=>p[0]===pestanaCasa)) pestanaCasa="turnos";
  let panel="";
  if(pestanaCasa==="turnos") panel=panelTurnosHTML(ctx);
  else if(pestanaCasa==="empleadas") panel=panelEmpleadasHTML(ctx);
  else if(pestanaCasa==="mespago") panel=panelMesPagoHTML(ctx);
  else if(pestanaCasa==="legal") panel=panelLegalHTML(ctx);
  else if(pestanaCasa==="ajustes") panel=panelAjustesHTML(ctx);
  const candidatas=ctx.archivada?ctx.empleadasHistorico:ctx.empleadas;
  const selectorGlobal=esPropietario(m)&&candidatas.length
    ? `<div class="selector-empleada"><label for="selectorEmpleada">Empleada:</label>
       <select id="selectorEmpleada">${candidatas.map(x=>`<option value="${esc(x.user_id)}" ${x.user_id===empleadaFiltroId?"selected":""}>${esc(nombrePersona(m.house_id,x.user_id))}${x.status!=="active"?" (de baja)":""}</option>`).join("")}</select></div>`:"";
  const avisosCasa=[ctx.archivada?`<div class="aviso"><strong>Casa eliminada.</strong> Solo histórico.</div>`:"",
    ctx.bloqueada?`<div class="aviso rojo"><strong>${esc(ctx.sub.texto)}.</strong> Acciones bloqueadas hasta renovar.</div>`:"",
    avisoFaltaTarifaHTML(ctx)].filter(Boolean).join("");
  $("vistaCasa").innerHTML=`
    ${avisosCasa?`<div class="tarjeta cabecera-casa" style="border-left-color:${esc(m.color)}">${avisosCasa}</div>`:""}
    ${selectorGlobal}
    ${panel}
    ${!puedeGestionar(m)&&!ctx.archivada&&pestanaCasa==="turnos"?`<div class="centro"><button type="button" id="btnSalirCasa" class="enlace-peligro">Salir de esta casa</button></div>`:""}
    <nav class="barra-inferior" aria-label="Secciones de la casa" style="grid-template-columns:repeat(${pestanas.length},minmax(0,1fr))">
      ${pestanas.map(([clave,etiqueta])=>`<button type="button" data-panel="${clave}" class="${pestanaCasa===clave?"activa":""}"
        aria-pressed="${pestanaCasa===clave}">${etiqueta}</button>`).join("")}
    </nav>`;
  enlazarCasa(ctx);
}
function enlazarCasa(ctx){
  const {m,casa,archivada,bloqueada}=ctx;
  const raiz=$("vistaCasa");
  raiz.querySelectorAll("[data-panel]").forEach(b=>b.onclick=()=>{
    pestanaCasa=b.dataset.panel;
    pintarDetalleCasa(m.house_id);
    window.scrollTo({top:0});
  });
  enlazarMesNav(raiz);
  enlazarInvitaciones(raiz,ctx);
  enlazarLegal(ctx);
  enlazarNomina();
  if($("selectorEmpleada")) $("selectorEmpleada").onchange=()=>{
    empleadaFiltroId=$("selectorEmpleada").value||null;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
  };
  raiz.querySelectorAll("[data-dia]").forEach(b=>b.onclick=()=>{
    diaCasa=b.dataset.dia;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
  });
  if($("btnIrCasaAbierta")) $("btnIrCasaAbierta").onclick=()=>abrirCasa(ctx.abiertoOtraCasa.house_id);
  if(temporizadorDentro){ clearInterval(temporizadorDentro); temporizadorDentro=null; }
  if(ctx.abiertoEstaCasa&&$("tiempoDentro")){
    const pintarTiempo=()=>{
      const el=$("tiempoDentro"); if(!el){ clearInterval(temporizadorDentro); temporizadorDentro=null; return; }
      const seg=Math.max(0,Math.floor((Date.now()-new Date(ctx.abiertoEstaCasa.start_at))/1000));
      el.textContent=Math.floor(seg/3600)+"h "+pad2(Math.floor(seg%3600/60))+"m "+pad2(seg%60)+"s";
    };
    pintarTiempo(); temporizadorDentro=setInterval(pintarTiempo,1000);
  }
  if($("btnFicharEntrada")) $("btnFicharEntrada").onclick=e=>accion("fichar-entrada",async()=>{
    rpcError(await sb.rpc("clock_in",{p_house_id:m.house_id,p_latitude:null,p_longitude:null,p_accuracy_m:null}));
    await refrescar("Entrada fichada.");
  },e.currentTarget);
  if($("btnFicharSalida")) $("btnFicharSalida").onclick=e=>accion("fichar-salida",
    ()=>ficharSalidaTurno(ctx.abiertoEstaCasa.id),e.currentTarget);
  if($("btnAnadirTurno")) $("btnAnadirTurno").onclick=()=>{
    formularioManual=!formularioManual;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    if(formularioManual){ iniciarRueda("manualInicio"); iniciarRueda("manualFin");
      $("formTurnoManual").scrollIntoView({behavior:"smooth",block:"center"}); }
  };
  if($("btnExportar")) $("btnExportar").onclick=()=>exportarRegistroPDF(ctx);
  if($("formTurnoManual")){
    iniciarRueda("manualInicio"); iniciarRueda("manualFin");
    $("btnCancelarManual").onclick=()=>{ formularioManual=false; const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y}); };
    $("formTurnoManual").onsubmit=e=>{
      e.preventDefault();
      accion("turno-manual",async()=>{
        const empleadaId=esPropietario(m)?empleadaFiltroId:usuario.id;
        if(!empleadaId) throw new Error("Primero invita a una empleada a esta casa.");
        const intervalo=await construirIntervalo($("manualFecha").value,valorRueda("manualInicio"),valorRueda("manualFin"));
        if(!intervalo) return;
        if(!await avisarSolape(m.house_id,empleadaId,intervalo.inicio,intervalo.fin,null)) return;
        rpcError(await sb.rpc("add_manual_shift",{p_house_id:m.house_id,p_employee_user_id:empleadaId,
          p_start_at:intervalo.inicio.toISOString(),p_end_at:intervalo.fin.toISOString(),
          p_notes:$("manualNotas").value.trim()||null}));
        formularioManual=false;
        diaCasa=$("manualFecha").value;
        const fechaTurno=parseFechaLocal(diaCasa);
        if(fechaTurno&&(fechaTurno.getFullYear()!==mesVisible.getFullYear()||fechaTurno.getMonth()!==mesVisible.getMonth())){
          mesVisible=new Date(fechaTurno.getFullYear(),fechaTurno.getMonth(),1,12); diaGeneral=diaCasa;
        }
        await refrescar("Turno guardado.");
      },e.submitter);
    };
  }
  const abrirCorreccion=(t,modo)=>{
    const ini=new Date(t.start_at), fin=t.end_at?new Date(t.end_at):null;
    correccion={id:t.id,modo,fecha:fechaISO(ini),horaInicio:ini.getHours(),minutoInicio:ini.getMinutes(),
      horaFin:fin?fin.getHours():ini.getHours(),minutoFin:fin?fin.getMinutes():0,abierto:!fin,
      empleadaId:t.employee_user_id};
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    iniciarRueda("corrInicio"); iniciarRueda("corrFin");
    $("formCorreccion").scrollIntoView({behavior:"smooth",block:"center"});
  };
  raiz.querySelectorAll("[data-corregir]").forEach(b=>b.onclick=()=>{
    const t=ctx.todos.find(x=>x.id===b.dataset.corregir); if(t) abrirCorreccion(t,"directa");
  });
  raiz.querySelectorAll("[data-pedir-correccion]").forEach(b=>b.onclick=()=>{
    const t=ctx.todos.find(x=>x.id===b.dataset.pedirCorreccion); if(t) abrirCorreccion(t,"peticion");
  });
  if($("formCorreccion")){
    iniciarRueda("corrInicio"); iniciarRueda("corrFin");
    $("btnCancelarCorreccion").onclick=()=>{ correccion=null; const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y}); };
    $("formCorreccion").onsubmit=e=>{
      e.preventDefault();
      accion("correccion-"+correccion.id,async()=>{
        const motivo=$("corrMotivo").value.trim();
        if(!motivo) throw new Error("El motivo es obligatorio.");
        let inicio,fin=null;
        if($("corrAbierto").checked){
          const f=parseFechaLocal($("corrFecha").value);
          if(!f) throw new Error("Elige la fecha de entrada.");
          const [h,mi]=valorRueda("corrInicio").split(":").map(Number);
          inicio=new Date(f.getFullYear(),f.getMonth(),f.getDate(),h,mi);
        }else{
          const intervalo=await construirIntervalo($("corrFecha").value,valorRueda("corrInicio"),valorRueda("corrFin"));
          if(!intervalo) return;
          inicio=intervalo.inicio; fin=intervalo.fin;
        }
        if(!await avisarSolape(m.house_id,correccion.empleadaId,inicio,fin,correccion.id)) return;
        if(correccion.modo==="peticion"){
          rpcError(await sb.rpc("request_shift_correction",{p_shift_id:correccion.id,
            p_start_at:inicio.toISOString(),p_end_at:fin?fin.toISOString():null,p_reason:motivo}));
          correccion=null;
          await refrescar("Petición enviada. El propietario la verá en esta casa para aprobarla o rechazarla.");
        }else{
          rpcError(await sb.rpc("correct_shift",{p_shift_id:correccion.id,
            p_start_at:inicio.toISOString(),p_end_at:fin?fin.toISOString():null,p_reason:motivo}));
          correccion=null;
          diaCasa=fechaISO(inicio);
          if(inicio.getFullYear()!==mesVisible.getFullYear()||inicio.getMonth()!==mesVisible.getMonth()){
            mesVisible=new Date(inicio.getFullYear(),inicio.getMonth(),1,12); diaGeneral=diaCasa;
          }
          await refrescar("Turno corregido con rastro.");
        }
      },e.submitter);
    };
  }
  raiz.querySelectorAll("[data-anular-turno]").forEach(b=>b.onclick=e=>accion("anular-turno-"+b.dataset.anularTurno,async()=>{
    const motivo=await dialogoConfirmar("Motivo para anular el turno (obligatorio)",{pedirTexto:true,textoAceptar:"Anular turno"});
    if(motivo===null) return;
    if(!motivo.trim()) throw new Error("El motivo es obligatorio para anular el turno.");
    rpcError(await sb.rpc("void_shift",{p_shift_id:b.dataset.anularTurno,p_reason:motivo.trim()}));
    await refrescar("Turno anulado con motivo.");
  },e.currentTarget));
  raiz.querySelectorAll("[data-aprobar]").forEach(b=>b.onclick=e=>accion("aprobar-"+b.dataset.aprobar,
    ()=>revisarPeticion(b.dataset.aprobar,true),e.currentTarget));
  raiz.querySelectorAll("[data-rechazar]").forEach(b=>b.onclick=e=>accion("rechazar-"+b.dataset.rechazar,
    ()=>revisarPeticion(b.dataset.rechazar,false),e.currentTarget));
  raiz.querySelectorAll("[data-modificar-tarifa]").forEach(b=>b.onclick=e=>accion("tarifa-"+b.dataset.modificarTarifa,async()=>{
    const nueva=parseImporte($("tarifa-"+b.dataset.modificarTarifa).value);
    if(!(nueva>0)) throw new Error("La tarifa tiene que ser mayor que 0.");
    const miembro=ctx.empleadas.find(x=>x.user_id===b.dataset.modificarTarifa);
    const anterior=tarifaEfectiva(miembro,casa);
    if(!await dialogoConfirmar((anterior?"Proponer":"Poner")+" la tarifa de "+nombrePersona(m.house_id,b.dataset.modificarTarifa)
      +" de "+(anterior?euros(anterior)+"/h":"sin tarifa")+" a "+euros(nueva)+"/h."
      +(anterior?"\n\nQuedará pendiente de su confirmación. Hasta que acepte seguirá la anterior.":""))) return;
    const resultado=rpcError(await sb.rpc("set_employee_rate",{p_house_id:m.house_id,
      p_employee_user_id:b.dataset.modificarTarifa,p_hourly_rate:nueva}));
    await refrescar(resultado==="pendiente"
      ? "Propuesta enviada: "+euros(nueva)+"/h. Pendiente de confirmación de la empleada."
      : "Tarifa guardada: "+euros(nueva)+"/h.");
  },e.currentTarget));
  raiz.querySelectorAll("[data-baja-empleada]").forEach(b=>b.onclick=()=>{
    bajaEmpleadaId=b.dataset.bajaEmpleada;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    if($("confirmarBaja")) $("confirmarBaja").focus();
  });
  raiz.querySelectorAll("[data-baja-cancelar]").forEach(b=>b.onclick=()=>{
    bajaEmpleadaId=null; const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
  });
  if($("confirmarBaja")){
    const btnBaja=raiz.querySelector("[data-baja-confirmar]");
    $("confirmarBaja").oninput=()=>{
      if(btnBaja) btnBaja.disabled=$("confirmarBaja").value.trim()!==btnBaja.dataset.nombre;
    };
  }
  raiz.querySelectorAll("[data-baja-confirmar]").forEach(b=>b.onclick=e=>accion("baja-"+b.dataset.bajaConfirmar,async()=>{
    if(!$("confirmarBaja")||$("confirmarBaja").value.trim()!==b.dataset.nombre)
      throw new Error("El nombre no coincide. No se ha dado de baja.");
    if(!await dialogoConfirmar("Última confirmación: ¿dar de baja a "+b.dataset.nombre+" de esta casa?")) return;
    rpcError(await sb.rpc("remove_house_member",{p_house_id:m.house_id,p_user_id:b.dataset.bajaConfirmar}));
    bajaEmpleadaId=null;
    await refrescar(b.dataset.nombre+" dada de baja. Su histórico se conserva.");
  },e.currentTarget));
  raiz.querySelectorAll("[data-tarifa-aceptar]").forEach(b=>b.onclick=e=>
    accion("tarifa-aceptar-"+b.dataset.tarifaAceptar,()=>revisarTarifa(b.dataset.tarifaAceptar,true,b.dataset.nueva),e.currentTarget));
  raiz.querySelectorAll("[data-tarifa-rechazar]").forEach(b=>b.onclick=e=>
    accion("tarifa-rechazar-"+b.dataset.tarifaRechazar,()=>revisarTarifa(b.dataset.tarifaRechazar,false,b.dataset.nueva),e.currentTarget));
  raiz.querySelectorAll("[data-tarifa-anular]").forEach(b=>b.onclick=e=>
    accion("tarifa-anular-"+b.dataset.tarifaAnular,()=>anularTarifa(b.dataset.tarifaAnular),e.currentTarget));
  if($("btnAnadirHorario")) $("btnAnadirHorario").onclick=()=>{
    formularioHorario=!formularioHorario; editandoHorarioId=null;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    if(formularioHorario){ iniciarRueda("horarioInicio"); iniciarRueda("horarioFin"); }
  };
  raiz.querySelectorAll("[data-horario-editar]").forEach(b=>b.onclick=()=>{
    editandoHorarioId=b.dataset.horarioEditar; formularioHorario=true;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    iniciarRueda("horarioInicio"); iniciarRueda("horarioFin");
    if($("formHorario")) $("formHorario").scrollIntoView({behavior:"smooth",block:"center"});
  });
  raiz.querySelectorAll("[data-horario-borrar]").forEach(b=>b.onclick=e=>accion("horario-borrar-"+b.dataset.horarioBorrar,async()=>{
    const h=horarios.find(x=>x.id===b.dataset.horarioBorrar);
    if(!await dialogoConfirmar("¿Borrar tu horario habitual"+(h?" de "+diasTexto(h.weekdays)+" "+horaAgenda(h.start_time)+" – "+horaAgenda(h.end_time):"")+"?\n\nLos turnos ya confirmados no se tocan.")) return;
    rpcError(await sb.rpc("delete_recurring_schedule",{p_schedule_id:b.dataset.horarioBorrar}));
    formularioHorario=false; editandoHorarioId=null;
    await refrescar("Horario habitual borrado.");
  },e.currentTarget));
  if($("formHorario")){
    iniciarRueda("horarioInicio"); iniciarRueda("horarioFin");
    $("btnCancelarHorario").onclick=()=>{
      formularioHorario=false; editandoHorarioId=null;
      const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    };
    $("formHorario").onsubmit=e=>{
      e.preventDefault();
      accion("guardar-horario",async()=>{
        const dias=[...document.querySelectorAll('input[name="diaHorario"]:checked')].map(x=>Number(x.value));
        if(!dias.length) throw new Error("Elige al menos un día de la semana.");
        const ini=valorRueda("horarioInicio"), fin=valorRueda("horarioFin");
        if(fin<=ini) throw new Error("La hora de salida debe ser posterior a la de entrada.");
        rpcError(await sb.rpc("upsert_recurring_schedule",{
          p_schedule_id:editandoHorarioId,p_house_id:m.house_id,p_weekdays:dias,
          p_start_time:ini,p_end_time:fin,p_starts_on:hoyISO()}));
        formularioHorario=false; editandoHorarioId=null;
        await refrescar("Horario habitual guardado. Lo verás en tu calendario como Agenda.");
      },e.submitter);
    };
  }
  if($("btnPagosRegistrados")) $("btnPagosRegistrados").onclick=()=>{
    pagosRegistradosAbierto=!pagosRegistradosAbierto;
    if(!pagosRegistradosAbierto) mesPagosAbierto=null;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
  };
  raiz.querySelectorAll("[data-mes-pagos]").forEach(b=>b.onclick=()=>{
    mesPagosAbierto=mesPagosAbierto===b.dataset.mesPagos?null:b.dataset.mesPagos;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
  });
  if($("btnAnadirTarea")) $("btnAnadirTarea").onclick=()=>{
    formularioTarea=!formularioTarea;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    if(formularioTarea&&$("tareaTitulo")) $("tareaTitulo").focus();
  };
  if($("formTarea")){
    $("btnCancelarTarea").onclick=()=>{ formularioTarea=false; const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y}); };
    $("formTarea").onsubmit=e=>{
      e.preventDefault();
      accion("crear-tarea",async()=>{
        const titulo=$("tareaTitulo").value.trim();
        if(!titulo) throw new Error("Escribe la tarea.");
        const asignada=$("tareaAsignada")?($("tareaAsignada").value||null):(esPropietario(m)?empleadaFiltroId:usuario.id);
        rpcError(await sb.rpc("create_task",{p_house_id:m.house_id,p_title:titulo,
          p_detail:$("tareaDetalle").value.trim()||null,
          p_due_date:$("tareaFecha").value||null,p_assigned_user_id:asignada}));
        formularioTarea=false;
        await refrescar("Tarea guardada.");
      },e.submitter);
    };
  }
  raiz.querySelectorAll("[data-tarea-estado]").forEach(b=>b.onchange=e=>accion("tarea-"+b.dataset.tareaEstado,async()=>{
    rpcError(await sb.rpc("set_task_done",{p_task_id:b.dataset.tareaEstado,p_done:b.dataset.hecha==="1"}));
    await refrescar(b.dataset.hecha==="1"?"Tarea marcada como hecha.":"Tarea marcada como pendiente.");
  },e.currentTarget));
  raiz.querySelectorAll("[data-tarea-borrar]").forEach(b=>b.onclick=e=>accion("borrar-tarea-"+b.dataset.tareaBorrar,async()=>{
    if(!await dialogoConfirmar("¿Borrar esta tarea?")) return;
    rpcError(await sb.rpc("delete_task",{p_task_id:b.dataset.tareaBorrar}));
    await refrescar("Tarea borrada.");
  },e.currentTarget));
  if($("btnPagarMes")) $("btnPagarMes").onclick=e=>accion("pagar-mes",async()=>{
    const propietario=esPropietario(m);
    const empleadaId=propietario?empleadaFiltroId:usuario.id;
    if(!empleadaId) throw new Error("Primero invita a una empleada a esta casa.");
    const stats=estadisticasTurnos(turnosDelMesVisible(ctx.vista));
    const ini=inicioMesISO(mesVisible), fin=finMesISO(mesVisible);
    const pagosMes=pagos.filter(p=>p.house_id===m.house_id&&p.employee_user_id===empleadaId
      &&String(p.period_start).slice(0,10)<=fin&&String(p.period_end).slice(0,10)>=ini);
    const pagadoMes=sumaCentimos(pagosMes.filter(p=>p.status==="paid"))/100;
    const falta=Math.max(0,centimos(stats.importe)-centimos(pagadoMes))/100;
    if(!(falta>0)) throw new Error("Este mes ya está "+(propietario?"pagado":"cobrado")+".");
    const mesTexto=(()=>{const x=mesVisible.toLocaleDateString("es-ES",{month:"long",year:"numeric"});return x.charAt(0).toUpperCase()+x.slice(1).replace(/\sDe\s/," de ")})();
    const quien=propietario?" a "+nombrePersona(m.house_id,empleadaId):"";
    if(!await dialogoConfirmar("¿Registrar el "+(propietario?"pago":"cobro")+" de "+euros(falta)+quien+" de "+mesTexto+"?\n\n"
      +(propietario
        ? "Quedará registrado como pagado hoy y pendiente de confirmación de la empleada. El contador del mes volverá a cero."
        : "Quedará registrado por ti como cobrado hoy y el contador del mes volverá a cero."))) return;
    const pendientesExactos=pagosMes.filter(p=>p.status!=="paid"
      &&String(p.period_start).slice(0,10)===ini&&String(p.period_end).slice(0,10)===fin);
    const totalPendiente=sumaCentimos(pendientesExactos)/100;
    if(pendientesExactos.length&&centimos(totalPendiente)===centimos(falta)){
      for(const p of pendientesExactos)
        rpcError(await sb.rpc("mark_payment_paid",{p_payment_id:p.id,p_paid:true}));
    }else{
      rpcError(await sb.rpc("register_payment",{p_house_id:m.house_id,p_employee_user_id:empleadaId,
        p_period_start:ini,p_period_end:fin,p_amount:falta,
        p_notes:(propietario?"Pago":"Cobro")+" del mes "+mesTexto,p_paid:true}));
    }
    formularioPago=false;
    await refrescar(propietario
      ? "Pago de "+mesTexto+" registrado: "+euros(falta)+". Pendiente de confirmación de la empleada."
      : "Cobro de "+mesTexto+" registrado por ti: "+euros(falta)+". Contador a cero.");
  },e.currentTarget);
  if($("btnRegistrarPago")) $("btnRegistrarPago").onclick=()=>{
    formularioPago=!formularioPago;
    const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y});
    if(formularioPago&&$("pagoImporte")) $("pagoImporte").focus();
  };
  if($("formPago")){
    $("btnCancelarPago").onclick=()=>{ formularioPago=false; const y=window.scrollY; pintarDetalleCasa(m.house_id); window.scrollTo({top:y}); };
    $("formPago").onsubmit=e=>{
      e.preventDefault();
      accion("registrar-pago",async()=>{
        const empleadaId=esPropietario(m)?empleadaFiltroId:usuario.id;
        if(!empleadaId) throw new Error("Primero invita a una empleada a esta casa.");
        const mesPago=$("pagoMes").value;
        if(!/^\d{4}-\d{2}$/.test(mesPago)) throw new Error("Elige el mes.");
        const fechaMes=parseFechaLocal(mesPago+"-01");
        const desde=inicioMesISO(fechaMes), hasta=finMesISO(fechaMes);
        const importe=parseImporte($("pagoImporte").value);
        if(!(importe>0)) throw new Error("El importe tiene que ser mayor que 0.");
        rpcError(await sb.rpc("register_payment",{p_house_id:m.house_id,p_employee_user_id:empleadaId,
          p_period_start:desde,p_period_end:hasta,p_amount:importe,
          p_notes:$("pagoNotas").value.trim()||null,p_paid:$("pagoPagado").checked}));
        formularioPago=false;
        const yaPagado=$("pagoPagado").checked;
        await refrescar(esPropietario(m)
          ? (yaPagado?"Pago registrado: "+euros(importe)+". Pendiente de confirmación de la empleada."
                     :"Pago pendiente registrado: "+euros(importe)+".")
          : (yaPagado?"Cobro registrado por ti: "+euros(importe)+"."
                     :"Cobro pendiente registrado: "+euros(importe)+"."));
      },e.submitter);
    };
  }
  raiz.querySelectorAll("[data-marcar-pago]").forEach(b=>b.onclick=e=>accion("marcar-pago-"+b.dataset.marcarPago,
    ()=>marcarPago(b.dataset.marcarPago,b.dataset.pagado==="1",esPropietario(m)),e.currentTarget));
  raiz.querySelectorAll("[data-confirmar-pago]").forEach(b=>b.onclick=e=>accion("confirmar-pago-"+b.dataset.confirmarPago,
    ()=>confirmarPago(b.dataset.confirmarPago,b.dataset.importe),e.currentTarget));
  if($("formAjustes")){
    $("formAjustes").onsubmit=e=>{
      e.preventDefault();
      accion("guardar-ajustes",async()=>{
        const nombre=$("ajusteNombre").value.trim();
        if(!nombre) throw new Error("La casa necesita un nombre.");
        rpcError(await sb.rpc("update_house_settings",{p_house_id:m.house_id,p_name:nombre,
          p_address:casa.address||null,
          p_location_enabled:!!casa.location_enabled,
          p_latitude:casa.latitude??null,
          p_longitude:casa.longitude??null,
          p_geofence_radius_m:casa.geofence_radius_m||150}));
        await refrescar("Ajustes de la casa guardados.");
      },e.submitter);
    };
  }
  if($("miColor")) $("miColor").onchange=e=>accion("mi-color",async()=>{
    rpcError(await sb.rpc("set_my_house_color",{p_house_id:m.house_id,p_color:$("miColor").value}));
    await refrescar("Color guardado.");
  },e.currentTarget);
  if($("btnModificarMiTarifa")) $("btnModificarMiTarifa").onclick=e=>accion("mi-tarifa",async()=>{
    const nueva=parseImporte($("miTarifa").value);
    if(!(nueva>0)) throw new Error("Tu tarifa tiene que ser mayor que 0.");
    const yo=ctx.activos.find(x=>x.user_id===usuario.id)||m;
    const anterior=tarifaEfectiva(yo,casa);
    if(!await dialogoConfirmar("Cambiar tu tarifa de "+(anterior?euros(anterior)+"/h":"sin tarifa")+" a "+euros(nueva)+"/h.\n\n"
      +"Se aplica a los turnos nuevos; los cerrados o pagados no se recalculan.")) return;
    rpcError(await sb.rpc("set_employee_rate",{p_house_id:m.house_id,p_employee_user_id:usuario.id,p_hourly_rate:nueva}));
    await refrescar("Tu tarifa queda en "+euros(nueva)+"/h para los turnos nuevos.");
  },e.currentTarget);
  if($("btnSalirCasa")) $("btnSalirCasa").onclick=e=>accion("salir-casa",async()=>{
    if(!await dialogoConfirmar("¿Salir de «"+casa.name+"»?\n\nDejarás de ver esta casa. El histórico de turnos y pagos se conserva.")) return;
    rpcError(await sb.rpc("leave_house",{p_house_id:m.house_id}));
    casaAbiertaId=null; vistaActual="casas";
    await cargarDatos(); pintarTodo(); window.scrollTo({top:0});
    mensaje("Has salido de «"+casa.name+"».");
  },e.currentTarget);
  if($("confirmarEliminar")){
    $("confirmarEliminar").oninput=()=>{
      $("btnEliminarCasa").disabled=$("confirmarEliminar").value.trim()!==casa.name;
    };
    $("btnEliminarCasa").onclick=e=>accion("eliminar-casa",async()=>{
      if($("confirmarEliminar").value.trim()!==casa.name)
        throw new Error("El nombre no coincide. La casa no se ha eliminado.");
      if(!await dialogoConfirmar("Última confirmación: ¿eliminar «"+casa.name+"» de tus casas activas?\n\nEl histórico se conserva en «Casas eliminadas · histórico».")) return;
      rpcError(await sb.rpc("archive_house",{p_house_id:m.house_id}));
      casaAbiertaId=null; vistaActual="casas";
      await cargarDatos(); pintarTodo(); window.scrollTo({top:0});
      mensaje("Casa eliminada de tus casas activas. Su histórico sigue guardado con su nombre.");
    },e.currentTarget);
  }
}
