/* ---------- Pagos: solo dentro de cada casa ---------- */
/* Si registra el propietario, queda pendiente de confirmación de la
   empleada; si registra ella su cobro, queda registrado por ella. */
function pagoRegistradoPorEmpleada(p){ return p.status==="paid"&&p.created_by===p.employee_user_id; }
function pagoConfirmado(p){ return p.status==="paid"&&!!p.confirmed_by; }
function pagoPendienteConfirmacion(p){
  return p.status==="paid"&&!p.confirmed_by&&p.created_by!==p.employee_user_id;
}
function estadoPagoTexto(p,propietario){
  if(p.status!=="paid") return "Pendiente";
  if(pagoRegistradoPorEmpleada(p)) return propietario?"Registrado por la empleada":"Registrado por ti";
  if(pagoConfirmado(p)) return propietario?"Confirmado por la empleada":"Confirmado por ti";
  return propietario?"Pendiente de confirmación":"Pendiente de tu confirmación";
}
function detallePagoTexto(p,propietario){
  const partes=[fechaCorta(p.period_start)+" – "+fechaCorta(p.period_end)];
  const quien=p.created_by===p.employee_user_id
    ? (propietario?"la empleada":"ti")
    : p.created_by
      ? (propietario&&p.created_by===usuario.id?"ti":"el propietario")
      : null;
  partes.push(quien
    ? "Registrado por "+quien+(p.created_at?" el "+fechaCorta(p.created_at):"")
    : "Registrado"+(p.created_at?" el "+fechaCorta(p.created_at):""));
  if(pagoConfirmado(p)&&!pagoRegistradoPorEmpleada(p))
    partes.push("Confirmado por "+(propietario?"la empleada":"ti")
      +(p.confirmed_at?" el "+fechaCorta(p.confirmed_at):""));
  if(p.notes) partes.push(esc(p.notes));
  return partes.join(" · ");
}

/* ---------- Mi perfil ---------- */
function pintarPerfil(){
  $("vistaPerfil").innerHTML=`
    <h2>Mi perfil</h2>
    <form id="formPerfil" novalidate>
      <label for="perfilNombre">Nombre</label><input id="perfilNombre" value="${esc((perfil&&perfil.full_name)||"")}" autocomplete="name">
      <label for="perfilMovil">Móvil</label><input id="perfilMovil" value="${esc((perfil&&perfil.phone)||"")}" inputmode="tel" autocomplete="tel">
      <label for="perfilCorreo">Correo</label><input id="perfilCorreo" type="email" value="${esc(usuario?usuario.email||"":"")}" autocomplete="email" readonly>
      <div class="acciones"><button type="submit" class="verde crece">Guardar perfil</button></div>
    </form>
    <div class="acciones"><button type="button" id="btnCambiarClave" class="secundario ancho">Enviarme un enlace para cambiar la contraseña</button></div>`;
  $("formPerfil").onsubmit=e=>{
    e.preventDefault();
    accion("guardar-perfil",async()=>{
      const nombre=$("perfilNombre").value.trim();
      if(!nombre) throw new Error("Escribe tu nombre.");
      rpcError(await sb.rpc("update_my_profile",{p_full_name:nombre,p_phone:$("perfilMovil").value.trim()}));
      await refrescar("Perfil guardado.");
    },e.submitter);
  };
  $("btnCambiarClave").onclick=e=>accion("cambiar-clave",async()=>{
    const r=await sb.auth.resetPasswordForEmail(usuario.email,{redirectTo:location.origin+location.pathname});
    if(r.error) throw r.error;
    mensaje("Te hemos enviado un correo para cambiar la contraseña. Revisa también la carpeta de spam.");
  },e.currentTarget);
}
