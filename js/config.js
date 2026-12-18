"use strict";
/* Configuración pública de la app (heredada, no tocar). */
const SUPABASE_URL = "https://bxpptrxwmjyaqtpxagoa.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_-H5GGzFvfO09AsE7NM2CRw_nB01fD9O";

const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const centimos = n => Math.round((Number(n) || 0) * 100);
const redondearCentimos = n => centimos(n) / 100;
const sumaCentimos = lista => (lista || []).reduce((s,p) => s + centimos(p && p.amount), 0);
const euros = n => (centimos(n) / 100).toLocaleString("es-ES",{style:"currency",currency:"EUR"});

/* ---------- Fechas siempre en hora local (nunca toISOString para el día) ---------- */
const pad2 = n => String(n).padStart(2,"0");
function fechaISO(d){ return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate()); }
function hoyISO(){ return fechaISO(new Date()); }
function parseFechaLocal(iso){
  const p = String(iso||"").slice(0,10).split("-").map(Number);
  return p.length===3 && p[0] ? new Date(p[0],p[1]-1,p[2],12,0,0) : null;
}
function fechaCorta(v){
  if(!v) return "—";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? parseFechaLocal(v) : new Date(v);
  return d && !isNaN(d) ? d.toLocaleDateString("es-ES") : "—";
}
function fechaLarga(iso){
  const d = parseFechaLocal(iso); if(!d) return "—";
  const t = d.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"});
  return t.charAt(0).toUpperCase()+t.slice(1);
}
const horaCorta = v => v ? new Date(v).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"}) : "—";
const fechaHora = v => v ? fechaCorta(v)+" "+horaCorta(v) : "—";
function mismoDiaLocal(v, iso){ return !!v && fechaISO(new Date(v)) === iso; }
function inicioMesISO(d){ return fechaISO(new Date(d.getFullYear(),d.getMonth(),1)); }
function finMesISO(d){ return fechaISO(new Date(d.getFullYear(),d.getMonth()+1,0)); }
function duracionTexto(horas){
  const totalMin = Math.round(Math.max(0,horas)*60);
  return Math.floor(totalMin/60)+"h "+pad2(totalMin%60)+"m";
}
function parseImporte(v){
  const t = String(v ?? "").trim().replace(/\s/g,"").replace(",",".");
  return t === "" ? NaN : redondearCentimos(Number(t));
}

/* ---------- Estado ---------- */
let sb=null, usuario=null, perfil=null, usuarioCargadoId=null, recuperandoClave=false;
let accesoTemporal=false; /* TEMPORAL: quitar botones de prueba antes del lanzamiento oficial */
let membresias=[], membresiasArchivadas=[], miembrosPorCasa={}, turnos=[], turnosArchivados=[], turnosExtra={};
let turnoAbiertoPropio=null, pagos=[], peticiones=[], tareas=[], invitaciones=[], turnosPendientes=[];
let tarifasPendientes=[], horarios=[], resolucionesAgenda=[], turnosAgendaCheck=[];
let vistaActual="calendario", vistaAnterior="calendario", casaAbiertaId=null, pestanaCasa="turnos";
let empleadaFiltroId=null, modoRegistro=false, formularioCasa=null, formularioManual=false, formularioPago=false, formularioTarea=false;
let correccion=null, enlaceRecienCreado=null, temporizadorDentro=null, temporizadorMensaje=null;
let bajaEmpleadaId=null, formularioHorario=false, editandoHorarioId=null, modificandoAgenda=null;
let cachePendientes=null, cacheAgenda=new Map(), versionDatos=0;
let pagosRegistradosAbierto=false, mesPagosAbierto=null;
let mesVisible=new Date(); mesVisible.setDate(1); mesVisible.setHours(12,0,0,0);
let diaGeneral=hoyISO(), diaCasa=hoyISO();
const accionesEnCurso=new Set();
