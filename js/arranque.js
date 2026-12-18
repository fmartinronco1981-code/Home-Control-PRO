/* ---------- Entrada, registro y recuperación de contraseña ---------- */
function mostrarLogin(){
  vistaActual="calendario"; vistaAnterior="calendario";
  $("pantallaLogin").classList.remove("oculto");
  $("pantallaApp").classList.add("oculto");
  $("avisoInvitacionLogin").classList.toggle("oculto",!invitacionGuardada());
  $("formLogin").classList.toggle("oculto",recuperandoClave);
  $("formNuevaClave").classList.toggle("oculto",!recuperandoClave);
  $("tituloLogin").textContent=recuperandoClave?"Contraseña nueva":(modoRegistro?"Crear usuario nuevo":"Entrar");
  pintarCabecera();
}
$("btnPerfilCabecera").onclick=()=>{
  if(vistaActual!=="perfil") vistaAnterior=vistaActual;
  vistaActual="perfil"; pintarPerfil(); aplicarVista(); window.scrollTo({top:0});
};
$("btnAtras").onclick=()=>{
  if(vistaActual==="casa") cerrarCasa();
  else if(vistaActual==="perfil"){
    if(vistaAnterior==="casa"&&casaAbiertaId&&casaDe(casaAbiertaId)){ vistaActual="casa"; pintarDetalleCasa(casaAbiertaId); aplicarVista(); }
    else cambiarVista(vistaAnterior==="perfil"?"calendario":vistaAnterior);
  }
};
$("btnSalir").onclick=e=>accion("salir",async()=>{
  if(accesoTemporal){ accesoTemporal=false; usuario=null; perfil=null; casaAbiertaId=null; vistaActual="calendario"; vistaAnterior="calendario"; pestanaCasa="turnos"; mostrarLogin(); mensaje("Prueba temporal cerrada."); return; }
  if(!await dialogoConfirmar("¿Cerrar sesión?")) return;
  casaAbiertaId=null; usuarioCargadoId=null; vistaActual="calendario"; vistaAnterior="calendario"; pestanaCasa="turnos";
  if(temporizadorDentro){ clearInterval(temporizadorDentro); temporizadorDentro=null; }
  await sb.auth.signOut();
  usuario=null; perfil=null;
  mostrarLogin();
  mensaje("Sesión cerrada.");
},e.currentTarget);
document.querySelectorAll("[data-vista]").forEach(b=>b.onclick=()=>cambiarVista(b.dataset.vista));
$("btnTemporalPropietario").onclick=()=>entrarTemporal("owner");
$("btnTemporalEmpleada").onclick=()=>entrarTemporal("employee");
$("btnRegistro").onclick=()=>{
  modoRegistro=!modoRegistro;
  $("camposRegistro").classList.toggle("oculto",!modoRegistro);
  $("tituloLogin").textContent=modoRegistro?"Crear usuario nuevo":"Entrar";
  $("btnEntrar").textContent=modoRegistro?"Crear mi usuario":"Entrar";
  $("btnRegistro").textContent=modoRegistro?"Ya tengo usuario":"Crear usuario nuevo";
  $("btnRecuperar").classList.toggle("oculto",modoRegistro);
  $("clave").autocomplete=modoRegistro?"new-password":"current-password";
};
$("formLogin").onsubmit=e=>{
  e.preventDefault();
  accion("entrar",async()=>{
    if(!sb) throw new Error("La app no está disponible ahora mismo. Vuelve a intentarlo en unos minutos.");
    const correo=$("correo").value.trim(), clave=$("clave").value;
    if(!correo||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) throw new Error("Escribe un correo válido.");
    if(!clave) throw new Error("Escribe tu contraseña.");
    if(modoRegistro){
      const nombre=$("nombre").value.trim();
      if(!nombre) throw new Error("Escribe tu nombre para crear el usuario.");
      if(clave.length<10) throw new Error("La contraseña tiene que tener al menos 10 caracteres.");
      const r=await sb.auth.signUp({email:correo,password:clave,options:{
        data:{full_name:nombre,phone:$("movil").value.trim()},
        emailRedirectTo:location.origin+location.pathname}});
      if(r.error) throw r.error;
      if(!r.data.session) mensaje("Usuario creado. Confirma tu correo desde el mensaje que te hemos enviado y después entra.");
      else mensaje("Usuario creado. Bienvenido a HomeControl Pro.");
    }else{
      const r=await sb.auth.signInWithPassword({email:correo,password:clave});
      if(r.error) throw r.error;
    }
  },e.submitter);
};
$("btnRecuperar").onclick=e=>accion("recuperar-clave",async()=>{
  if(!sb) throw new Error("La app no está disponible ahora mismo. Vuelve a intentarlo en unos minutos.");
  const correo=$("correo").value.trim();
  if(!correo||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo))
    throw new Error("Escribe primero tu correo arriba y pulsa otra vez «He olvidado mi contraseña».");
  const r=await sb.auth.resetPasswordForEmail(correo,{redirectTo:location.origin+location.pathname});
  if(r.error) throw r.error;
  mensaje("Te hemos enviado un correo para poner una contraseña nueva. Revisa también la carpeta de spam.");
},e.currentTarget);
$("formNuevaClave").onsubmit=e=>{
  e.preventDefault();
  accion("guardar-clave-nueva",async()=>{
    const clave=$("claveNueva").value;
    if(clave.length<10) throw new Error("La contraseña tiene que tener al menos 10 caracteres.");
    const r=await sb.auth.updateUser({password:clave});
    if(r.error) throw r.error;
    recuperandoClave=false;
    history.replaceState(null,"",location.pathname+location.search);
    usuarioCargadoId=null;
    await cargarYMostrar();
    mensaje("Contraseña cambiada. Ya estás dentro.");
  },e.submitter);
};
/* TEMPORAL: acceso de prueba local, sin contraseña y sin datos reales.
   Quitar este bloque y los dos botones del login antes del lanzamiento oficial. */
function entrarTemporal(rol){
  const hoy=new Date(); hoy.setHours(9,0,0,0);
  const fin=new Date(hoy); fin.setHours(13,0,0,0);
  const prueba=new Date(); prueba.setDate(prueba.getDate()+30);
  const casa={id:"temporal-casa",name:"Casa de ejemplo (temporal)",house_type:"owner_managed",
    default_hourly_rate:12,subscription_status:"trialing",trial_ends_at:prueba.toISOString(),archived_at:null};
  const yo={id:"temporal-"+rol,email:"temporal@ejemplo.local"};
  accesoTemporal=true; usuario=yo; usuarioCargadoId=yo.id;
  perfil={full_name:rol==="owner"?"Propietario (temporal)":"Empleada (temporal)",phone:""};
  membresias=[{house_id:casa.id,user_id:yo.id,role:rol,color:"#2563eb",status:"active",
    display_name:perfil.full_name,hourly_rate:12,houses:casa}];
  membresiasArchivadas=[];
  miembrosPorCasa={[casa.id]:[
    {house_id:casa.id,user_id:"temporal-propietario",role:"owner",status:"active",display_name:"Propietario (temporal)",hourly_rate:12,profiles:{full_name:"Propietario (temporal)",phone:""}},
    {house_id:casa.id,user_id:"temporal-empleada",role:"employee",status:"active",display_name:"Empleada (temporal)",hourly_rate:12,profiles:{full_name:"Empleada (temporal)",phone:""}}
  ]};
  turnos=[{id:"temporal-turno",house_id:casa.id,employee_user_id:"temporal-empleada",
    start_at:hoy.toISOString(),end_at:fin.toISOString(),hourly_rate:12,status:"confirmed",deleted_at:null}];
  turnosArchivados=[]; turnosExtra={}; turnoAbiertoPropio=null; pagos=[]; peticiones=[]; tareas=[];
  invitaciones=[]; turnosPendientes=[]; tarifasPendientes=[]; horarios=[]; resolucionesAgenda=[];
  turnosAgendaCheck=[]; cachePendientes=null; cacheAgenda.clear(); versionDatos++;
  casaAbiertaId=null; vistaActual="calendario"; diaGeneral=hoyISO(); diaCasa=hoyISO();
  $("pantallaLogin").classList.add("oculto");
  $("pantallaApp").classList.remove("oculto");
  pintarTodo(); window.scrollTo({top:0});
  mensaje("Modo temporal de prueba: datos de ejemplo, no se guarda nada.");
}
async function iniciar(){
  guardarInvitacionDeUrl();
  if(location.hash.includes("type=recovery")) recuperandoClave=true;
  if(SUPABASE_URL.includes("__CONFIG")||SUPABASE_ANON_KEY.includes("__CONFIG")
     ||SUPABASE_URL.includes("PEGA_AQUI")||SUPABASE_ANON_KEY.includes("PEGA_AQUI")){
    mostrarLogin();
    mensaje("La app no está disponible ahora mismo. Vuelve a intentarlo en unos minutos.","error");
    return;
  }
  sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{
    auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:"homecontrolpro-auth"}
  });
  sb.auth.onAuthStateChange(async(evento,session)=>{
    if(evento==="PASSWORD_RECOVERY"){
      recuperandoClave=true;
      usuario=session?session.user:null;
      mostrarLogin();
      return;
    }
    const nuevoUsuario=session?session.user:null;
    if(!nuevoUsuario){
      if(accesoTemporal) return; /* TEMPORAL */
      usuario=null; usuarioCargadoId=null;
      if(!recuperandoClave) mostrarLogin();
      return;
    }
    if(recuperandoClave){ usuario=nuevoUsuario; mostrarLogin(); return; }
    if(usuarioCargadoId===nuevoUsuario.id&&usuario) return;
    usuario=nuevoUsuario;
    usuarioCargadoId=nuevoUsuario.id;
    try{ await cargarYMostrar(); }
    catch(e){ usuarioCargadoId=null; mensaje(errorEspanol(e),"error"); mostrarLogin(); }
  });
  const {data}=await sb.auth.getSession();
  usuario=data.session?data.session.user:null;
  if(usuario&&!recuperandoClave){
    if(usuarioCargadoId!==usuario.id){
      usuarioCargadoId=usuario.id;
      await cargarYMostrar();
    }
  }else mostrarLogin();
}
ajustarAltoCabecera();
iniciar().catch(e=>{ mensaje(errorEspanol(e),"error"); mostrarLogin(); });
