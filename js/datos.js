/* ---------- Carga de datos (solo lecturas; escribir, siempre por RPC) ---------- */
async function cargarPagosCompletos(){
  const todos=[]; const tamano=1000;
  for(let desde=0;;desde+=tamano){
    const r=await sb.from("payments").select("*").order("period_start",{ascending:false}).range(desde,desde+tamano-1);
    if(r.error) throw r.error;
    todos.push(...(r.data||[]));
    if(!r.data || r.data.length<tamano) break;
  }
  return todos;
}
function rangoCuadriculaMes(){
  const y=mesVisible.getFullYear(), mo=mesVisible.getMonth();
  const primero=new Date(y,mo,1), desplazamiento=(primero.getDay()+6)%7;
  const inicio=new Date(y,mo,1-desplazamiento);
  const fin=new Date(inicio); fin.setDate(inicio.getDate()+42);
  return {inicio,fin};
}
async function cargarDatos(){
  if(accesoTemporal) return; /* TEMPORAL: la prueba no lee ni escribe datos reales */
  versionDatos++; cachePendientes=null; cacheAgenda.clear();
  const [p,m]=await Promise.all([
    sb.from("profiles").select("*").eq("id",usuario.id).maybeSingle(),
    sb.from("house_members").select("*, houses(*)").eq("user_id",usuario.id).eq("status","active").order("joined_at")
  ]);
  if(p.error) throw p.error; if(m.error) throw m.error;
  perfil=p.data||{full_name:"",phone:""};
  const todas=(m.data||[]).filter(x=>x.houses);
  membresias=todas.filter(x=>!x.houses.archived_at);
  membresiasArchivadas=todas.filter(x=>x.houses.archived_at);
  const idsCasas=todas.map(x=>x.house_id), idsArchivadas=membresiasArchivadas.map(x=>x.house_id);
  const {inicio,fin}=rangoCuadriculaMes();
  const haceUnAno=new Date(); haceUnAno.setDate(haceUnAno.getDate()-370);
  const vacio=Promise.resolve({data:[],error:null});
  const [miembros,t,abierto,pagosCargados,pr,prPend,tp,ta,inv,tar,hor,res,chk,th]=await Promise.all([
    idsCasas.length?sb.from("house_members").select("*, profiles(full_name,phone)").in("house_id",idsCasas):vacio,
    sb.from("shifts").select("*").is("deleted_at",null).gte("start_at",inicio.toISOString()).lt("start_at",fin.toISOString()).order("start_at"),
    sb.from("shifts").select("*").is("deleted_at",null).eq("employee_user_id",usuario.id).is("end_at",null).order("start_at",{ascending:false}).limit(1),
    cargarPagosCompletos(),
    sb.from("shift_correction_requests").select("*").order("created_at",{ascending:false}).limit(300),
    sb.from("shift_correction_requests").select("*").eq("status","pending").order("created_at",{ascending:true}).limit(500),
    sb.from("shifts").select("*").is("deleted_at",null).or("end_at.is.null,status.eq.pending").order("start_at",{ascending:true}).limit(200),
    sb.from("tasks").select("*").is("deleted_at",null).order("due_date",{nullsFirst:false}).order("created_at",{ascending:false}).limit(500),
    sb.from("invitations").select("*").order("created_at",{ascending:false}).limit(100),
    sb.from("rate_change_requests").select("*").eq("status","pending").order("created_at",{ascending:true}).limit(200),
    sb.from("recurring_schedules").select("*").eq("active",true).is("deleted_at",null).order("created_at").limit(200),
    sb.from("schedule_resolutions").select("*").order("occurrence_date",{ascending:false}).limit(2000),
    sb.from("shifts").select("id,house_id,employee_user_id,start_at,end_at,deleted_at,status").eq("employee_user_id",usuario.id).is("deleted_at",null).gte("start_at",haceUnAno.toISOString()).order("start_at").limit(2000),
    idsArchivadas.length?sb.from("shifts").select("*").is("deleted_at",null).in("house_id",idsArchivadas).order("start_at",{ascending:false}).limit(1000):vacio
  ]);
  let rMiembros=miembros;
  if(rMiembros.error&&idsCasas.length) rMiembros=await sb.from("house_members").select("*").in("house_id",idsCasas);
  if(rMiembros.error) throw rMiembros.error;
  miembrosPorCasa={};
  (rMiembros.data||[]).forEach(x=>{(miembrosPorCasa[x.house_id]=miembrosPorCasa[x.house_id]||[]).push(x);});
  if(t.error) throw t.error; turnos=t.data||[];
  turnoAbiertoPropio=(!abierto.error&&abierto.data&&abierto.data[0])||null;
  pagos=pagosCargados;
  peticiones=pr.error?[]:(pr.data||[]);
  if(!prPend.error&&prPend.data){const porId=new Map(peticiones.map(x=>[x.id,x]));prPend.data.forEach(x=>porId.set(x.id,x));peticiones=[...porId.values()].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));}
  let turnosPend=tp;
  if(turnosPend.error) turnosPend=await sb.from("shifts").select("*").is("deleted_at",null).is("end_at",null).order("start_at",{ascending:true}).limit(200);
  turnosPendientes=turnosPend.error?[]:(turnosPend.data||[]);
  tareas=ta.error?[]:(ta.data||[]); invitaciones=inv.error?[]:(inv.data||[]);
  tarifasPendientes=tar.error?[]:(tar.data||[]); horarios=hor.error?[]:(hor.data||[]);
  resolucionesAgenda=res.error?[]:(res.data||[]); turnosAgendaCheck=chk.error?[]:(chk.data||[]);
  turnosArchivados=th.error?[]:(th.data||[]);
  turnosExtra={};
  const idsTurnos=new Set(turnos.map(x=>x.id));
  const idsFaltan=[...new Set(peticiones.map(x=>x.shift_id).filter(id=>id&&!idsTurnos.has(id)))];
  if(idsFaltan.length){const ex=await sb.from("shifts").select("*").in("id",idsFaltan);if(!ex.error)(ex.data||[]).forEach(x=>turnosExtra[x.id]=x);}
  if(casaAbiertaId&&!casaDe(casaAbiertaId)){casaAbiertaId=null;if(vistaActual==="casa")vistaActual="casas";}
}
async function refrescar(textoOk){
  const y=window.scrollY;
  await cargarDatos();
  pintarTodo();
  window.scrollTo({top:y});
  if(textoOk) mensaje(textoOk);
}
async function cargarYMostrar(){
  await cargarDatos();
  $("pantallaLogin").classList.add("oculto");
  $("pantallaApp").classList.remove("oculto");
  if(casaAbiertaId && casaDe(casaAbiertaId)) vistaActual="casa";
  else if(!membresias.length) vistaActual="casas";
  else if(vistaActual==="casa") vistaActual="calendario";
  pintarTodo();
}

/* ---------- Ayudantes de casa, rol, tarifa y suscripción ---------- */
function casaDe(id){ return membresias.find(m=>m.house_id===id)||membresiasArchivadas.find(m=>m.house_id===id)||null; }
function nombreCasa(id){
  const m=casaDe(id);
  if(m) return m.houses.name+(m.houses.archived_at?" (eliminada)":"");
  const p=pagos.find(x=>x.house_id===id);
  return (p&&p.house_name_snapshot)||"Casa";
}
function colorCasa(id){ const m=casaDe(id); return m?m.color:"#0b5fa5"; }
function colorSuave(hex,alfa){
  const h=String(hex||"#0b5fa5").replace("#","");
  if(!/^[0-9a-f]{6}$/i.test(h)) return "rgba(11,95,165,"+(alfa||.16)+")";
  const n=parseInt(h,16);
  return "rgba("+(n>>16)+","+((n>>8)&255)+","+(n&255)+","+(alfa||.16)+")";
}
function colorAutomatico(){
  const paleta=["#2563eb","#059669","#d97706","#dc2626","#0891b2","#65a30d","#db2777","#4f46e5"];
  const usados=new Set(membresias.map(m=>String(m.color).toLowerCase()));
  return paleta.find(c=>!usados.has(c))||paleta[membresias.length%paleta.length];
}
function miembrosCasa(houseId){ return miembrosPorCasa[houseId]||[]; }
function miembrosActivos(houseId){ return miembrosCasa(houseId).filter(x=>x.status==="active"); }
function nombrePersona(houseId,userId){
  const x=miembrosCasa(houseId).find(y=>y.user_id===userId);
  if(x) return x.display_name||(x.profiles&&x.profiles.full_name)||"Sin nombre";
  const p=pagos.find(y=>y.house_id===houseId&&y.employee_user_id===userId&&y.employee_name_snapshot);
  return (p&&p.employee_name_snapshot)||"Empleada";
}
function esPropietario(m){ return m.role==="owner"; }
function gestionaElla(m){ return m.houses.house_type==="employee_managed"; }
function empleadaQueGestiona(m){ return !esPropietario(m)&&gestionaElla(m); }
function puedeGestionar(m){ return esPropietario(m)||empleadaQueGestiona(m); }
function tarifaEfectiva(miembro,casa){
  if(miembro && Number(miembro.hourly_rate)>0) return Number(miembro.hourly_rate);
  if(casa && Number(casa.default_hourly_rate)>0) return Number(casa.default_hourly_rate);
  return null;
}
function estadoSuscripcion(casa){
  const estado=String(casa.subscription_status||"").toLowerCase();
  const finPrueba=casa.trial_ends_at?new Date(casa.trial_ends_at):null;
  const fin=casa.subscription_ends_at||casa.current_period_end||casa.trial_ends_at;
  if(estado==="active"||estado==="activa") return {texto:"Suscripción activa"+(fin?" hasta el "+fechaCorta(fin):""),bloqueada:false};
  if(estado==="trialing"||estado==="trial"||estado==="en_prueba"||estado==="prueba"){
    if(finPrueba && finPrueba<new Date()) return {texto:"En prueba hasta el "+fechaCorta(finPrueba)+" · prueba caducada",bloqueada:true};
    return {texto:"Prueba gratis hasta el "+(finPrueba?fechaCorta(finPrueba):"—")+" · después 39 €/año por casa",bloqueada:false};
  }
  if(estado==="past_due") return {texto:"Suscripción con pago pendiente",bloqueada:true};
  if(estado==="canceled"||estado==="cancelled"||estado==="cancelada") return {texto:"Suscripción cancelada"+(fin?" · hasta el "+fechaCorta(fin):""),bloqueada:true};
  if(estado==="expired"||estado==="caducada") return {texto:"Suscripción caducada"+(fin?" el "+fechaCorta(fin):""),bloqueada:true};
  if(estado==="incomplete"||estado==="incomplete_expired") return {texto:"Suscripción sin completar",bloqueada:true};
  if(finPrueba && finPrueba<new Date()) return {texto:"En prueba hasta el "+fechaCorta(finPrueba)+" · prueba caducada",bloqueada:true};
  return {texto:finPrueba?"En prueba hasta el "+fechaCorta(finPrueba):"",bloqueada:false};
}
function minutosTurno(t){ return t.end_at?Math.max(0,Math.round((new Date(t.end_at)-new Date(t.start_at))/60000)):0; }
function horasTurno(t){ return minutosTurno(t)/60; }
function importeTurnoCentimos(t){ return Math.round(minutosTurno(t)/60*Number(t.hourly_rate||0)*100); }
function importeTurno(t){ return importeTurnoCentimos(t)/100; }
function sinTarifa(t){ return !!t.end_at && !(Number(t.hourly_rate)>0); }
function peticionPendienteDe(turnoId){ return peticiones.find(x=>x.shift_id===turnoId&&x.status==="pending")||null; }
function estadoTurno(t){
  if(!t.end_at) return {clave:"curso",texto:"En curso",clase:"azul-et"};
  if(peticionPendienteDe(t.id)) return {clave:"pendiente",texto:"Corrección pendiente",clase:"amarilla-et"};
  if(["pending","pendiente"].includes(String(t.status||"").toLowerCase())) return {clave:"pendiente",texto:"Pendiente",clase:"amarilla-et"};
  return {clave:"confirmado",texto:"Confirmado",clase:""};
}
function estadisticasTurnos(lista){
  const delMes=lista;
  const confirmados=delMes.filter(t=>t.end_at);
  return {
    dias:new Set(delMes.map(t=>fechaISO(new Date(t.start_at)))).size,
    horas:confirmados.reduce((s,t)=>s+horasTurno(t),0),
    importe:confirmados.reduce((s,t)=>s+importeTurnoCentimos(t),0)/100,
    enCurso:delMes.filter(t=>!t.end_at).length,
    faltaTarifa:confirmados.some(sinTarifa),
    total:delMes.length
  };
}
function turnosDelMesVisible(lista){
  const ini=inicioMesISO(mesVisible), fin=finMesISO(mesVisible);
  return lista.filter(t=>{ const d=fechaISO(new Date(t.start_at)); return d>=ini&&d<=fin; });
}
function invitacionesPendientes(houseId,rol){
  const ahora=new Date();
  return invitaciones.filter(x=>x.house_id===houseId&&x.role===rol
    &&(!x.status||x.status==="pending")&&!x.accepted_at&&!x.revoked_at
    &&(!x.expires_at||new Date(x.expires_at)>ahora));
}
function enlaceInvitacion(token){ return location.origin+location.pathname+"?inv="+encodeURIComponent(token); }

/* ---------- Agenda: horario habitual, no suma hasta confirmar ---------- */
const DIAS_SEMANA=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
function diasTexto(dias){ return (dias||[]).slice().sort((a,b)=>a-b).map(d=>DIAS_SEMANA[d-1].slice(0,3)).join(", "); }
function horaAgenda(t){ return String(t||"").slice(0,5); }
function tarifaPendienteDe(houseId,empleadaId){
  return tarifasPendientes.find(x=>x.house_id===houseId&&x.employee_user_id===empleadaId)||null;
}
function turnosParaSolape(){
  const porId=new Map();
  turnos.concat(turnosPendientes,turnosAgendaCheck).forEach(t=>porId.set(t.id,t));
  return [...porId.values()];
}
function ocurrenciasAgenda(inicioISO,finISO,filtro){
  const claveCache=versionDatos+"|"+inicioISO+"|"+finISO+"|"+JSON.stringify(filtro||{});
  if(cacheAgenda.has(claveCache)) return cacheAgenda.get(claveCache);
  const resueltas=new Set(resolucionesAgenda.map(x=>x.schedule_id+"|"+String(x.occurrence_date).slice(0,10)));
  const existentes=turnosParaSolape();
  const salida=[];
  const ini=parseFechaLocal(inicioISO), fin=parseFechaLocal(finISO);
  if(!ini||!fin) return salida;
  horarios.forEach(h=>{
    if(filtro&&filtro.houseId&&h.house_id!==filtro.houseId) return;
    if(filtro&&filtro.empleadaId&&h.employee_user_id!==filtro.empleadaId) return;
    if(filtro&&filtro.soloMias&&h.employee_user_id!==usuario.id) return;
    const desde=String(h.starts_on).slice(0,10), hasta=h.ends_on?String(h.ends_on).slice(0,10):null;
    for(let d=new Date(ini);d<=fin;d.setDate(d.getDate()+1)){
      const iso=fechaISO(d), isoDia=(d.getDay()+6)%7+1;
      if(iso<desde||(hasta&&iso>hasta)) continue;
      if(!(h.weekdays||[]).includes(isoDia)) continue;
      if(resueltas.has(h.id+"|"+iso)) continue;
      const [hi,mi]=horaAgenda(h.start_time).split(":").map(Number);
      const [hf,mf]=horaAgenda(h.end_time).split(":").map(Number);
      const inicio=new Date(d.getFullYear(),d.getMonth(),d.getDate(),hi,mi);
      const finT=new Date(d.getFullYear(),d.getMonth(),d.getDate(),hf,mf);
      const yaHay=existentes.some(t=>t.house_id===h.house_id&&t.employee_user_id===h.employee_user_id
        &&!t.deleted_at&&t.status!=="void"
        &&new Date(t.start_at)<finT&&(!t.end_at||new Date(t.end_at)>inicio));
      if(yaHay) continue;
      salida.push({horario:h,fecha:iso,inicio,fin:finT,house_id:h.house_id,employee_user_id:h.employee_user_id});
    }
  });
  salida.sort((a,b)=>a.inicio-b.inicio); cacheAgenda.set(claveCache,salida); return salida;
}
function agendaPendiente(){
  const ayer=new Date(); ayer.setDate(ayer.getDate()-1);
  const desde=new Date(); desde.setDate(desde.getDate()-370);
  return ocurrenciasAgenda(fechaISO(desde),fechaISO(ayer),{});
}
function agendaItemHTML(o,mostrarCasa){
  return `<div class="turno agenda-item" style="border-left-color:${esc(colorCasa(o.house_id))};background:${esc(colorSuave(colorCasa(o.house_id),.10))}">
    <div>${mostrarCasa?`<span class="punto" style="background:${esc(colorCasa(o.house_id))}"></span><strong>${esc(nombreCasa(o.house_id))}</strong> · `:""}
    <strong>${horaCorta(o.inicio)} – ${horaCorta(o.fin)}</strong>
    <span class="etiqueta agenda-et">Agenda</span></div>
  </div>`;
}
