/* ---------- Casa por dentro ---------- */
function pestanasCasa(m){
  const dinero=esPropietario(m)?"Pagos":"Mis cobros";
  if(m.houses.archived_at) return [["turnos","Turnos"],["mespago",dinero]];
  if(esPropietario(m)) return [["turnos","Turnos"],["empleadas","Empleadas"],["mespago",dinero],["legal","Legal"],["ajustes","Ajustes"]];
  if(empleadaQueGestiona(m)) return [["turnos","Turnos"],["mespago",dinero],["ajustes","Ajustes"]];
  return [["turnos","Turnos"],["mespago",dinero]];
}
function contextoCasa(m){
  const casa=m.houses, archivada=!!casa.archived_at, sub=estadoSuscripcion(casa);
  const activos=miembrosActivos(m.house_id);
  const empleadas=activos.filter(x=>x.role==="employee");
  const empleadasHistorico=miembrosCasa(m.house_id).filter(x=>x.role==="employee");
  if(esPropietario(m)){
    const candidatas=archivada?empleadasHistorico:empleadas;
    if(candidatas.length&&!candidatas.some(x=>x.user_id===empleadaFiltroId)) empleadaFiltroId=candidatas[0].user_id;
    if(!candidatas.length) empleadaFiltroId=null;
  }
  const todos=(archivada?turnosArchivados:turnos).filter(t=>t.house_id===m.house_id);
  const vista=esPropietario(m)
    ? (empleadaFiltroId?todos.filter(t=>t.employee_user_id===empleadaFiltroId):todos)
    : todos.filter(t=>t.employee_user_id===usuario.id);
  return {m,casa,archivada,sub,bloqueada:sub.bloqueada&&!archivada,activos,empleadas,empleadasHistorico,
    propietarios:activos.filter(x=>x.role==="owner"),todos,vista,
    abiertoEstaCasa:turnoAbiertoPropio&&turnoAbiertoPropio.house_id===m.house_id?turnoAbiertoPropio:null,
    abiertoOtraCasa:turnoAbiertoPropio&&turnoAbiertoPropio.house_id!==m.house_id?turnoAbiertoPropio:null};
}
function avisoFaltaTarifaHTML(ctx){
  const {m,casa,archivada}=ctx;
  if(archivada) return "";
  if(esPropietario(m)){
    const sin=ctx.empleadas.filter(x=>!tarifaEfectiva(x,casa));
    if(!sin.length) return "";
    return `<div class="aviso"><strong>Falta poner la tarifa</strong> de ${sin.map(x=>esc(nombrePersona(m.house_id,x.user_id))).join(", ")}.
      Ponla en Empleadas.</div>`;
  }
  const yo=ctx.activos.find(x=>x.user_id===usuario.id)||m;
  if(tarifaEfectiva(yo,casa)) return "";
  return empleadaQueGestiona(m)
    ? `<div class="aviso"><strong>Falta poner tu tarifa.</strong> Ponla en Ajustes.</div>`
    : `<div class="aviso"><strong>Falta poner tu tarifa.</strong> Pídesela al propietario.</div>`;
}
function invitacionHTML(ctx,rol){
  const {m,casa,bloqueada,archivada}=ctx;
  if(archivada) return "";
  const pendientes=invitacionesPendientes(m.house_id,rol);
  const quien=rol==="employee"?"empleada":"propietario";
  const titulo=rol==="employee"?"Invitar empleada":(empleadaQueGestiona(m)?"Invitar al propietario":"Invitar propietario extra");
  let html=`<h3>${titulo}</h3>`;
  if(pendientes.length){
    html+=pendientes.map(inv=>{
      const token=inv.token||(enlaceRecienCreado&&enlaceRecienCreado.houseId===m.house_id&&enlaceRecienCreado.rol===rol?enlaceRecienCreado.token:"");
      const enlace=token?enlaceInvitacion(token):"";
      const texto="Hola, te invito a HomeControl Pro para la casa "+casa.name+". Abre este enlace, crea tu usuario o entra, y acepta la invitación: "+enlace;
      return `<div class="casa"><div><strong>Invitación pendiente para ${quien}</strong>
        ${inv.expires_at?`<div class="gris">Caduca el ${fechaHora(inv.expires_at)}</div>`:""}</div>
        <div class="acciones">
          ${enlace?`<a href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener"><button type="button" class="verde">Enviar por WhatsApp</button></a>
          <button type="button" data-copiar-enlace="${esc(enlace)}" class="secundario">Copiar enlace</button>`:""}
          <button type="button" data-anular-invitacion="${esc(inv.id)}" class="peligro" ${bloqueada?"disabled":""}>Anular invitación</button>
        </div>
        ${enlace?"":`<div class="gris">Si el enlace se ha perdido, anula esta invitación y crea una nueva.</div>`}
      </div>`;
    }).join("");
  }else{
    html+=`<div class="acciones"><button type="button" data-invitar="${rol}" class="crece" ${bloqueada?"disabled":""}>${titulo} por WhatsApp</button></div>
      `;
  }
  return html;
}
function enlazarInvitaciones(raiz,ctx){
  raiz.querySelectorAll("[data-invitar]").forEach(b=>b.onclick=e=>{
    const ventana=window.open("about:blank","_blank");
    accion("invitar-"+ctx.m.house_id+"-"+b.dataset.invitar,async()=>{
      const data=rpcError(await sb.rpc("create_invitation",{p_house_id:ctx.m.house_id,p_role:b.dataset.invitar}));
      const fila=Array.isArray(data)?data[0]:data;
      if(fila&&fila.token){
        enlaceRecienCreado={houseId:ctx.m.house_id,rol:b.dataset.invitar,token:fila.token};
        const enlace=enlaceInvitacion(fila.token);
        const texto="Hola, te invito a HomeControl Pro para la casa "+ctx.casa.name+". Abre este enlace, crea tu usuario o entra, y acepta la invitación: "+enlace;
        const url="https://wa.me/?text="+encodeURIComponent(texto);
        if(ventana) ventana.location.href=url; else window.open(url,"_blank","noopener");
      }else if(ventana) ventana.close();
      await refrescar("Invitación creada y lista para enviar por WhatsApp.");
    },e.currentTarget);
  });
  raiz.querySelectorAll("[data-copiar-enlace]").forEach(b=>b.onclick=async()=>{
    try{ await navigator.clipboard.writeText(b.dataset.copiarEnlace); mensaje("Enlace copiado."); }
    catch(e){ mensaje("No se ha podido copiar. Usa Enviar por WhatsApp.","error"); }
  });
  raiz.querySelectorAll("[data-anular-invitacion]").forEach(b=>b.onclick=e=>accion("anular-inv-"+b.dataset.anularInvitacion,async()=>{
    if(!await dialogoConfirmar("¿Anular esta invitación? El enlace dejará de funcionar.")) return;
    rpcError(await sb.rpc("revoke_invitation",{p_invitation_id:b.dataset.anularInvitacion}));
    if(enlaceRecienCreado&&enlaceRecienCreado.houseId===ctx.m.house_id) enlaceRecienCreado=null;
    await refrescar("Invitación anulada.");
  },e.currentTarget));
}
async function construirIntervalo(fecha,horaInicio,horaFin){
  if(!fecha) throw new Error("Elige la fecha.");
  const ini=parseFechaLocal(fecha); if(!ini) throw new Error("Esa fecha no es válida.");
  const [hi,mi]=horaInicio.split(":").map(Number), [hf,mf]=horaFin.split(":").map(Number);
  const inicio=new Date(ini.getFullYear(),ini.getMonth(),ini.getDate(),hi,mi);
  let fin=new Date(ini.getFullYear(),ini.getMonth(),ini.getDate(),hf,mf);
  if(fin.getTime()===inicio.getTime())
    throw new Error("La entrada y la salida son a la misma hora. Revisa las horas: no se crea un turno de 24 horas.");
  if(fin<inicio){
    if(!await dialogoConfirmar("La salida ("+horaFin+") es antes que la entrada ("+horaInicio+").\n\n¿La salida es del día siguiente?"))
      return null;
    fin.setDate(fin.getDate()+1);
  }
  return {inicio,fin};
}
async function avisarSolape(houseId,empleadaId,inicio,fin,excluirId){
  const conocidos=[...turnos,...turnosArchivados,...(turnoAbiertoPropio?[turnoAbiertoPropio]:[])];
  const solapa=conocidos.some(t=>{
    if(t.house_id!==houseId||t.employee_user_id!==empleadaId||t.id===excluirId||t.deleted_at) return false;
    const ti=new Date(t.start_at), tf=t.end_at?new Date(t.end_at):new Date(8640000000000000);
    return inicio<tf&&(fin||new Date(8640000000000000))>ti;
  });
  if(solapa) return await dialogoConfirmar("Ojo: este turno se solapa con otro turno ya guardado de esta empleada.\n\n¿Guardarlo igualmente?");
  return true;
}
function exportarRegistroPDF(ctx){
  if(!esPropietario(ctx.m)){ mensaje("El registro solo lo puede exportar el propietario.","error"); return; }
  const delMes=turnosDelMesVisible(ctx.vista).slice().sort((a,b)=>new Date(a.start_at)-new Date(b.start_at));
  const mesTexto=(()=>{const x=mesVisible.toLocaleDateString("es-ES",{month:"long",year:"numeric"});return x.charAt(0).toUpperCase()+x.slice(1).replace(/\sDe\s/," de ")})();
  const mesArchivo=mesVisible.getFullYear()+"-"+pad2(mesVisible.getMonth()+1);
  const empleada=empleadaFiltroId?nombrePersona(ctx.m.house_id,empleadaFiltroId):"Todas las empleadas";
  const totalHoras=delMes.reduce((sum,t)=>sum+horasTurno(t),0);
  const totalImporte=delMes.reduce((sum,t)=>sum+importeTurnoCentimos(t),0)/100;
  const nombreArchivo="registro-"+ctx.casa.name.replace(/[^\wáéíóúñ -]/gi,"").trim().replace(/\s+/g,"-")+"-"+mesArchivo+".pdf";
  const filas=delMes.map(t=>[
    fechaCorta(t.start_at),
    nombrePersona(ctx.m.house_id,t.employee_user_id),
    horaCorta(t.start_at),
    t.end_at?horaCorta(t.end_at):"En curso",
    t.end_at?duracionTexto(horasTurno(t)):"—",
    Number(t.hourly_rate)>0?euros(t.hourly_rate):"Falta tarifa",
    sinTarifa(t)?"Falta tarifa":euros(importeTurno(t)),
    estadoTurno(t).texto+(t.source==="schedule"?" · Agenda":t.source==="manual"?" · Manual":" · Fichaje")
  ]);
  try{
    if(!window.jspdf||!window.jspdf.jsPDF) throw new Error("sin librería");
    const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4",orientation:"landscape"});
    doc.setFont("helvetica","bold"); doc.setFontSize(17);
    doc.text("Registro de jornada",14,16);
    doc.setFontSize(12);
    doc.text(ctx.casa.name+" · "+mesTexto,14,24);
    doc.setFont("helvetica","normal"); doc.setFontSize(10.5);
    doc.text("Empleada: "+empleada,14,31);
    doc.text("Generado el "+fechaHora(new Date().toISOString())+" con HomeControl Pro. Conservar 4 años.",14,37);
    if(doc.autoTable){
      doc.autoTable({
        startY:42,
        head:[["Fecha","Empleada","Entrada","Salida","Horas","Tarifa","Importe","Estado"]],
        body:filas.length?filas:[["Sin turnos este mes","","","","","","",""]],
        foot:[["","","","Total",duracionTexto(totalHoras),"",euros(totalImporte),delMes.length+" turnos"]],
        styles:{font:"helvetica",fontSize:9,cellPadding:2.2},
        headStyles:{fillColor:[7,55,99],textColor:255,fontStyle:"bold"},
        footStyles:{fillColor:[227,235,245],textColor:[20,33,58],fontStyle:"bold"},
        alternateRowStyles:{fillColor:[246,249,253]}
      });
    }else{
      let y=46; doc.setFontSize(9.5);
      filas.forEach(f=>{ if(y>195){ doc.addPage("a4","landscape"); y=16; } doc.text(f.join("   "),14,y); y+=6; });
      doc.setFont("helvetica","bold");
      doc.text("Total: "+duracionTexto(totalHoras)+" · "+euros(totalImporte)+" · "+delMes.length+" turnos",14,y+4);
    }
    doc.save(nombreArchivo);
    mensaje("PDF del registro generado: "+delMes.length+" turnos de "+mesTexto+".");
  }catch(e){
    /* Respaldo: ventana imprimible para guardar como PDF desde el móvil */
    let w=null;
    try{ w=window.open("","_blank"); }catch(e2){ w=null; }
    if(!w){ mensaje("No se ha podido generar el PDF. Permite las ventanas emergentes de esta página y vuelve a intentarlo.","error"); return; }
    try{
    w.document.write("<!DOCTYPE html><html lang='es'><head><meta charset='utf-8'><title>"+esc(nombreArchivo)+"</title>"
      +"<style>body{font-family:Arial,sans-serif;color:#14213a}table{width:100%;border-collapse:collapse;font-size:12px}"
      +"th,td{border:1px solid #d3dfec;padding:6px;text-align:left}th{background:#0b5fa5;color:#fff}tfoot{font-weight:bold;background:#e3ebf5}</style></head><body>"
      +"<h1>Registro de jornada</h1><h2>"+esc(ctx.casa.name)+" · "+esc(mesTexto)+"</h2>"
      +"<p>Empleada: "+esc(empleada)+"<br>Generado el "+esc(fechaHora(new Date().toISOString()))+" con HomeControl Pro. Conservar 4 años.</p>"
      +"<table><thead><tr><th>Fecha</th><th>Empleada</th><th>Entrada</th><th>Salida</th><th>Horas</th><th>Tarifa</th><th>Importe</th><th>Estado</th></tr></thead><tbody>"
      +filas.map(f=>"<tr>"+f.map(c=>"<td>"+esc(c)+"</td>").join("")+"</tr>").join("")
      +"</tbody><tfoot><tr><td colspan='4'>Total</td><td>"+esc(duracionTexto(totalHoras))+"</td><td></td><td>"+esc(euros(totalImporte))+"</td><td>"+delMes.length+" turnos</td></tr></tfoot></table>"
      +"<script>window.onload=function(){window.print()}<\/script></body></html>");
    w.document.close();
    mensaje("Se ha abierto el registro para guardarlo como PDF.");
    }catch(e2){
      try{ w.close(); }catch(e3){}
      mensaje("No se ha podido generar el PDF. Vuelve a intentarlo; si sigue fallando, prueba desde el ordenador.","error");
    }
  }
}
