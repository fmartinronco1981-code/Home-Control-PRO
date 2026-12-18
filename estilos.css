:root{
  --fondo:#dfeef9;--fondo-grad:radial-gradient(900px 420px at 15% -80px,rgba(22,119,200,.20),transparent 60%),linear-gradient(180deg,#d7e9f7 0%,#eef6fc 52%,#e2eef8 100%);
  --tarjeta:#fff;--suave:#f3f8fd;--texto:#10243e;--gris:#526a84;--borde:#c7dcee;
  --principal:#0b5fa5;--principal-claro:#1683d6;--principal-oscuro:#073763;--azul:#0284c7;--azul-oscuro:#075985;--azul-suave:#e0f2fe;
  --verde:#059669;--verde-oscuro:#047857;--verde-suave:#d1fae5;
  --ambar:#d97706;--ambar-suave:#fef3c7;--rojo:#dc2626;--rojo-suave:#fee2e2;
  --radio:20px;--radio-sm:13px;--sombra:0 10px 28px rgba(7,55,99,.11);--sombra-sm:0 4px 14px rgba(7,55,99,.09);--toque:46px;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;width:100%;max-width:100vw;min-height:100dvh;background:var(--fondo-grad);color:var(--texto);
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.42}
body{overflow-x:clip;padding-top:var(--alto-cabecera,124px);padding-bottom:118px}
button,input,select,textarea{font-family:inherit;color:var(--texto)}
input,select,textarea{font-size:16px}
button{cursor:pointer;border:1px solid #084a82;background:linear-gradient(180deg,var(--principal-claro),var(--principal));color:#fff;min-height:var(--toque);border-radius:var(--radio-sm);
  font-weight:800;font-size:15px;padding:10px 16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 5px 14px rgba(11,95,165,.24);
  transition:transform .08s ease,filter .15s ease,box-shadow .15s ease,opacity .15s ease;max-width:100%}
button:active:not(:disabled){transform:translateY(1px) scale(.985);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 2px 7px rgba(11,95,165,.20)}
button:disabled{opacity:.45;cursor:not-allowed}
button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,a:focus-visible,summary:focus-visible,.rueda:focus-visible{outline:3px solid var(--principal-oscuro);outline-offset:2px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
dialog#dialogoConfirmar{border:1px solid var(--borde);border-radius:18px;padding:20px;max-width:min(440px,calc(100vw - 32px));color:var(--texto);box-shadow:0 24px 60px rgba(7,55,99,.35)}
dialog#dialogoConfirmar::backdrop{background:rgba(5,44,80,.45)}
dialog#dialogoConfirmar p{margin:0 0 6px;font-size:16px;font-weight:600;white-space:pre-line;overflow-wrap:anywhere}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
input,select,textarea{width:100%;min-width:0;border:1.5px solid var(--borde);background:linear-gradient(180deg,#fff,#f8fbfe);border-radius:var(--radio-sm);padding:10px 12px;min-height:var(--toque);box-shadow:inset 0 1px 3px rgba(7,55,99,.06)}
input:focus,select:focus,textarea:focus{border-color:var(--principal-claro);box-shadow:0 0 0 3px rgba(22,131,214,.16)}
input[type=color]{padding:4px;height:var(--toque)}
input[type=checkbox]{width:22px;height:22px;min-height:0;accent-color:var(--principal);vertical-align:-5px;margin-right:8px}
label{display:block;font-weight:700;margin:12px 0 5px}
label.casilla{font-weight:600;display:flex;align-items:center;gap:2px}
a{color:var(--azul-oscuro);font-weight:700}
@media(hover:hover) and (pointer:fine){
  button:hover:not(:disabled){filter:brightness(1.07);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 7px 18px rgba(11,95,165,.30)}
  button.secundario:hover:not(:disabled){background:linear-gradient(180deg,#fff,#e4f0fa)}
  button.peligro:hover:not(:disabled){background:linear-gradient(180deg,#f87171,#b91c1c)}
  button.verde:hover:not(:disabled){background:linear-gradient(180deg,#10b981,#047857)}
  .casa:hover,.persona:hover,.turno:hover,.pago:hover{box-shadow:0 8px 22px rgba(7,55,99,.13)}
  .barra-inferior button:hover:not(:disabled){background:var(--suave)}
  .barra-inferior button.activa:hover:not(:disabled){background:var(--principal-oscuro)}
  .pestanas button:hover:not(:disabled){background:var(--suave)}
  .pestanas button.activa:hover:not(:disabled){background:var(--principal-oscuro)}
  .dia:hover{border-color:var(--principal)}
}
/* Cabecera siempre pegada arriba: atrás, HomeControl Pro, Calendario, Casas, Cerrar sesión */
.cabecera{position:fixed;top:0;left:0;right:0;z-index:90;background:linear-gradient(118deg,#052c50 0%,#0b5fa5 58%,#087f6b 125%);color:#fff;border-bottom:1px solid rgba(255,255,255,.28);box-shadow:0 8px 24px rgba(5,44,80,.34)}
.cabecera-interior{max-width:980px;margin:0 auto;padding:8px 12px 10px}
.cabecera-fila{display:flex;align-items:center;gap:8px;min-height:48px}
.btn-atras{flex:0 0 auto;width:44px;height:44px;min-height:44px;border-radius:50%;background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.38);color:#fff;font-size:22px;padding:0;line-height:1;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 4px 12px rgba(0,0,0,.18)}
.marca{flex:1;min-width:0}
.marca h1{margin:0;font-size:20px;font-weight:900;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.marca p{margin:1px 0 0;font-size:12.5px;opacity:.94;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.btn-cerrar-sesion{flex:0 0 auto;background:linear-gradient(180deg,#ef4444,#b91c1c);color:#fff;border:1px solid #991b1b;
  min-height:42px;padding:8px 13px;border-radius:999px;font-size:13.5px;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 5px 14px rgba(185,28,28,.34)}
.cabecera-nav{display:flex;gap:6px;margin-top:6px}
.logo-commonnest{width:20px;height:20px;flex:0 0 auto;vertical-align:-5px;margin-right:5px}
.logo-commonnest.grande{width:34px;height:34px;vertical-align:-10px}
#btnDisponibilidadCabecera{line-height:1.15}
.titulo-disponibilidad{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cabecera-nav button{flex:1;background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.34);
  border-radius:999px;min-height:42px;padding:8px 8px;font-size:14.5px;box-shadow:inset 0 1px 0 rgba(255,255,255,.28)}
.cabecera-nav button.activa{background:linear-gradient(180deg,#fff,#e7f2fb);color:var(--principal-oscuro);border-color:#fff;font-weight:900;box-shadow:0 5px 14px rgba(0,0,0,.20)}
.cabecera-nav button.sin-pendientes{opacity:.78}
.contador-pendientes{display:inline-flex;align-items:center;justify-content:center;min-width:23px;height:23px;padding:0 6px;margin-left:5px;border-radius:999px;
  background:linear-gradient(180deg,#fde68a,#f59e0b);color:#451a03;border:1px solid #fbbf24;font-size:12.5px;font-weight:900;vertical-align:1px;box-shadow:0 3px 9px rgba(245,158,11,.42)}
button.enlace{background:transparent;border:none;box-shadow:none;color:var(--azul-oscuro);min-height:40px;padding:8px 6px;font-size:14px;text-decoration:underline}
button.enlace-peligro{background:linear-gradient(180deg,#fff1f2,#fee2e2);border:1px solid #fca5a5;color:#b91c1c;min-height:42px;padding:8px 14px;font-size:13.5px;border-radius:999px;box-shadow:0 3px 10px rgba(220,38,38,.14)}
.btn-mes-grande{width:100%;min-height:66px;font-size:18px;font-weight:900;border-radius:16px}
.centro{text-align:center}
main{max-width:980px;margin:0 auto;padding:14px 14px 16px;position:relative}
.tarjeta{background:linear-gradient(180deg,#fff 0%,#f8fbfe 100%);border:1px solid var(--borde);border-radius:var(--radio);padding:16px;margin:0 0 12px;box-shadow:var(--sombra);min-width:0}
.legal-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.legal-res{border:1px solid var(--borde);border-radius:14px;padding:12px;background:#f8fbfe}
.legal-res .fila{justify-content:space-between;padding:4px 0}
.legal-total{font-size:20px;font-weight:900}
.legal-pasos{margin:8px 0;padding-left:20px}
.legal-pasos li{margin:6px 0}
@media(max-width:560px){.legal-grid{grid-template-columns:1fr}}
.tarjeta h2{margin:0 0 8px;font-size:20px;font-weight:900;overflow-wrap:anywhere}
.tarjeta h3{margin:16px 0 8px;font-size:16px;font-weight:800}
.tarjeta h3:first-child{margin-top:0}
button.secundario{background:linear-gradient(180deg,#fff,#eaf3fb);border-color:#b9d2e8;color:var(--principal-oscuro);box-shadow:inset 0 1px 0 #fff,0 4px 12px rgba(7,55,99,.10)}
button.peligro{background:linear-gradient(180deg,#ef4444,#b91c1c);color:#fff;border-color:#991b1b;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 5px 14px rgba(185,28,28,.26)}
button.verde{background:linear-gradient(180deg,#12b981,#047857);color:#fff;border-color:#065f46;box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 6px 16px rgba(4,120,87,.28)}
button.btn-abrir-casa{min-height:56px;font-size:16.5px;border-radius:15px;background:linear-gradient(100deg,#0b5fa5 0%,#1683d6 58%,#07956f 130%)}
button.btn-abrir-casa::after{content:"  →";font-weight:900}
.fila{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
.fila>*{min-width:0}
.acciones{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.acciones button{flex:1 1 auto}
.acciones .crece{flex:2 1 auto}
.ancho{width:100%}
.gris{color:var(--gris);font-size:13px}
.oculto{display:none!important}
.aviso{border:1px solid #f59e0b;background:var(--ambar-suave);color:#7c4a03;border-radius:14px;padding:11px 14px;margin-bottom:12px;font-size:14px;font-weight:600;box-shadow:var(--sombra-sm)}
.aviso.rojo{border-color:#fecaca;background:var(--rojo-suave);color:#7f1d1d}
#mensaje{position:fixed;top:calc(var(--alto-cabecera,124px) + 8px);left:50%;transform:translateX(-50%);width:calc(100% - 24px);max-width:640px;z-index:120}
#mensaje .toast{display:flex;gap:10px;align-items:flex-start;border-radius:14px;padding:12px 14px;box-shadow:0 14px 34px rgba(20,33,58,.25);font-weight:600;overflow-wrap:anywhere}
#mensaje .toast.ok{background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46}
#mensaje .toast.error{background:#fef2f2;border:1px solid #fecaca;color:#7f1d1d}
#mensaje .toast span{flex:1}
#mensaje .toast button{background:transparent;color:inherit;border:none;box-shadow:none;min-height:32px;padding:2px 8px;font-size:18px;line-height:1}
.punto{display:inline-block;width:10px;height:10px;border-radius:999px;vertical-align:0;margin-right:6px;background:var(--verde);flex:0 0 auto}
.casa,.tarea,.turno,.pago,.persona{border:1px solid var(--borde);border-radius:16px;padding:13px;margin:9px 0;background:linear-gradient(180deg,#fff,#f2f8fd);box-shadow:var(--sombra-sm);display:flex;flex-direction:column;gap:6px;min-width:0}
.casa h3,.persona h3{margin:0}
.tarea.hecha{opacity:.68}.tarea.hecha .tarea-titulo{text-decoration:line-through}
.zona-peligro{border:1px solid #fecaca;background:#fff5f4;border-radius:14px;padding:14px;margin-top:16px}
.etiqueta{display:inline-flex;align-items:center;background:var(--verde-suave);color:#065f46;border:1px solid rgba(6,95,70,.14);border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800;margin:2px 4px 2px 0;white-space:nowrap}
.etiqueta.azul-et{background:var(--azul-suave);color:#075985}
.etiqueta.amarilla-et{background:var(--ambar-suave);color:#7c4a03}
.etiqueta.gris-et{background:#e2e8f0;color:#334155}
.etiqueta.roja-et{background:var(--rojo-suave);color:#991b1b}
.selector-empleada{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:12px;background:linear-gradient(180deg,#fff,#f3f8fd);border:1px solid var(--borde);border-radius:var(--radio);padding:12px 14px;margin:0 0 12px;box-shadow:var(--sombra-sm)}
.selector-empleada label{margin:0;color:var(--gris);font-weight:800}
.cal-cab,.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.cal-cab{margin-bottom:6px;text-align:center;font-size:12px;font-weight:800;color:var(--gris)}
.dia{min-height:56px;border:1.5px solid var(--borde);border-radius:10px;background:var(--tarjeta);padding:5px 3px;display:flex;flex-direction:column;
  align-items:center;justify-content:space-between;text-align:center;position:relative;overflow:hidden;font-size:13px;color:var(--texto);font-weight:600;box-shadow:0 2px 7px rgba(7,55,99,.06)}
.dia.fuera{opacity:.38}
.dia.hoy{outline:2.5px solid var(--principal-oscuro);outline-offset:-2.5px}
.dia.elegido{border-color:var(--principal);box-shadow:inset 0 0 0 2px var(--principal)}
.dia.estado-confirmado{background:#ecfdf5;border-color:#6ee7b7}
.dia.estado-pendiente{background:#fffbeb;border-color:#fcd34d}
.dia.estado-curso{background:#eff6ff;border-color:#7dd3fc}
.dia .dur{font-size:9.5px;font-weight:800;line-height:1.15;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#065f46}
.dia.estado-curso .dur{color:#075985}.dia.estado-pendiente .dur{color:#7c4a03}
.segmentos{display:flex;height:8px;border-radius:5px;overflow:hidden;margin:3px 0;width:100%}
.segmentos span{flex:1;min-width:3px}
.mini{font-size:10px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;font-weight:600}
.estadisticas{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
.estadistica{border:1px solid var(--borde);background:linear-gradient(180deg,#fff,#eaf4fc);border-radius:14px;padding:11px;min-width:0;box-shadow:var(--sombra-sm)}
.estadistica .rotulo{font-size:11.5px;color:var(--gris);font-weight:600}
.estadistica .valor{font-size:17px;font-weight:900;margin-top:2px;overflow-wrap:anywhere;color:var(--principal-oscuro)}
.pestanas{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
.pestanas button{flex:1 1 auto;background:linear-gradient(180deg,#fff,#eaf3fb);color:var(--principal-oscuro);border:1px solid #b9d2e8;border-radius:999px;padding:9px 14px;box-shadow:var(--sombra-sm)}
.pestanas button.activa{background:linear-gradient(180deg,var(--principal-claro),var(--principal-oscuro));color:#fff;border-color:var(--principal-oscuro);font-weight:900}
.cabecera-casa{border-left:6px solid var(--principal)}
.cabecera-casa h2{margin-top:10px}
.btn-volver{min-height:42px;padding:8px 14px}
.fichaje{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0 4px}
.fichaje button{min-height:60px;border-radius:14px;font-size:15px;font-weight:900;letter-spacing:.02em;width:100%;padding:10px 6px}
#btnFicharEntrada.estado-fuera{background:linear-gradient(180deg,#12b981,#047857);color:#fff;border-color:#065f46;box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 7px 18px rgba(4,120,87,.30)}
#btnFicharEntrada.estado-dentro{background:var(--ambar-suave);color:#7c4a03;border:2px solid var(--ambar);opacity:1}
#btnFicharSalida.estado-fuera{background:#e2e8f0;color:#334155}
#btnFicharSalida.estado-dentro{background:linear-gradient(180deg,#fbbf24,#d97706);color:#fff;border-color:#b45309;opacity:1;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 7px 18px rgba(217,119,6,.30)}
@keyframes parpadeo{0%,100%{background-color:#fef3c7;box-shadow:0 0 0 3px rgba(245,158,11,.42),0 0 16px rgba(245,158,11,.55)}50%{background-color:#fde68a;box-shadow:0 0 0 5px rgba(245,158,11,.52),0 0 22px rgba(245,158,11,.85)}}
.parpadea{animation:parpadeo 1.1s ease-in-out infinite}
.tiempo-dentro{text-align:center;font-size:17px;font-weight:800;margin:8px 0 2px;font-variant-numeric:tabular-nums}
.barra-inferior{position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);width:calc(100% - 24px);max-width:960px;
  background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border:1px solid var(--borde);border-radius:19px;padding:6px;box-shadow:0 14px 34px rgba(7,55,99,.22);
  display:grid;gap:6px;z-index:80}
.barra-inferior button{box-shadow:none;min-height:50px;border-radius:12px;font-size:12.5px;font-weight:800;color:var(--texto);background:transparent;border:1px solid transparent;padding:4px 2px;line-height:1.15;overflow:hidden;text-overflow:ellipsis}
.barra-inferior button.activa{background:linear-gradient(180deg,var(--principal-claro),var(--principal-oscuro));color:#fff;border-color:var(--principal-oscuro);font-weight:900;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 16px rgba(11,95,165,.30)}
.rueda-par{display:flex;gap:14px;align-items:flex-start}
.rueda-caja{flex:1;text-align:center;min-width:0}
.rueda{height:120px;overflow-y:auto;scroll-snap-type:y mandatory;border:1px solid var(--borde);border-radius:12px;background:var(--tarjeta);padding:40px 0;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.rueda::-webkit-scrollbar{display:none}
.rueda-item{height:40px;line-height:40px;scroll-snap-align:center;font-size:20px;color:var(--gris);cursor:pointer}
.rueda-item.elegido{font-weight:800;color:var(--principal-oscuro);background:#e0f2fe;border-top:2px solid var(--principal);border-bottom:2px solid var(--principal)}
.rueda-elegida{font-size:22px;font-weight:800;color:var(--principal-oscuro);text-align:center;margin:6px 0;font-variant-numeric:tabular-nums}
.formulario{border:1px solid var(--borde);border-radius:14px;padding:14px;margin:12px 0;background:var(--suave)}
.formulario h3{margin-top:0}
.tarifa-fila{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}
.tarifa-fila input{flex:1 1 110px}
.tarifa-fila button{flex:1 1 auto}
.mes-nav{display:flex;align-items:center;gap:8px;margin:8px 0}
.mes-nav h3{flex:1;text-align:center;margin:0;text-transform:none}
.mes-nav button{min-width:48px}
.leyenda{margin-top:10px;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px}
.recuadro-tareas{border-left:6px solid var(--azul)}
.recuadro-tareas .tareas-cab{display:flex;align-items:center;justify-content:space-between;gap:10px}
.recuadro-tareas .tareas-cab h3{margin:0}
.tareas-contador{background:var(--azul-suave);color:#075985;border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:900;white-space:nowrap}
.tarea-fila{display:flex;align-items:flex-start;gap:10px;border:1px solid var(--borde);border-radius:12px;padding:10px 12px;margin:8px 0;background:var(--suave)}
.tarea-fila input[type=checkbox]{flex:0 0 auto;width:24px;height:24px;margin:1px 0 0;accent-color:var(--verde)}
.tarea-fila .tarea-texto{flex:1;min-width:0}
.tarea-fila.hecha{opacity:.68}.tarea-fila.hecha .tarea-titulo{text-decoration:line-through}
.tarea-fila .btn-borrar-tarea{flex:0 0 auto;min-height:38px;padding:6px 10px;font-size:13px}
/* Dentro de la casa: en móvil vertical, una columna en el orden de siempre.
   En apaisado/tablet, dos columnas: fichaje y turnos a la izquierda, tareas a la derecha. */
.panel-turnos{display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"principal" "calendario" "tareas" "peticiones" "turnos"}
.panel-turnos .columna-izquierda,.panel-turnos .columna-derecha{display:contents}
.panel-turnos .bloque-principal{grid-area:principal}
.panel-turnos .bloque-calendario{grid-area:calendario}
.panel-turnos .bloque-tareas{grid-area:tareas}
.panel-turnos .bloque-peticiones{grid-area:peticiones}
.panel-turnos .bloque-turnos{grid-area:turnos}
@media(min-width:900px){
  main,.cabecera-interior{max-width:1180px}
  .barra-inferior{max-width:1140px}
  .panel-turnos{grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr);grid-template-areas:none;column-gap:14px;align-items:start}
  .panel-turnos .columna-izquierda,.panel-turnos .columna-derecha{display:flex;flex-direction:column;min-width:0}
  .panel-turnos .bloque-principal,.panel-turnos .bloque-calendario,.panel-turnos .bloque-tareas,
  .panel-turnos .bloque-peticiones,.panel-turnos .bloque-turnos{grid-area:auto}
  .panel-turnos .mini{display:none}
  .panel-turnos .dia{min-height:52px}
  .panel-turnos .fichaje button{min-height:64px}
}
.pendiente-item{border-left:6px solid #f59e0b}
.pendiente-item .pendiente-casa{font-size:13px;color:var(--principal-oscuro);font-weight:900}
.pendientes-vacio{text-align:center;padding:26px 16px}
.pendientes-vacio .vacio-icono{display:inline-flex;align-items:center;justify-content:center;width:58px;height:58px;border-radius:50%;
  background:linear-gradient(180deg,#12b981,#047857);color:#fff;font-size:30px;font-weight:900;box-shadow:0 8px 20px rgba(4,120,87,.30);margin-bottom:10px}
button.btn-salida-pendiente{background:linear-gradient(180deg,#fbbf24,#d97706);border-color:#b45309;color:#fff}
.btn-ayuda{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;min-height:26px;padding:0;border-radius:50%;
  background:var(--azul-suave);color:var(--principal-oscuro);border:1px solid #b9d2e8;font-size:15px;font-weight:900;box-shadow:none;vertical-align:2px;margin-left:6px}
.dia.estado-agenda{border-style:dashed}
.dia .dur-agenda{color:var(--principal-oscuro)}
.etiqueta.agenda-et{background:var(--azul-suave);color:#075985}
.agenda-item{border-left:6px dashed var(--principal)}
.btn-perfil{flex:0 0 auto;background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.34);min-height:42px;padding:8px 11px;border-radius:999px;font-size:13.5px;box-shadow:inset 0 1px 0 rgba(255,255,255,.28)}
details.nota-opcional{margin-top:10px}details.nota-opcional summary{cursor:pointer;color:var(--azul-oscuro);font-weight:800;padding:6px 0}
details.desplegable{margin-top:12px}details.desplegable>summary{cursor:pointer;font-weight:900;padding:8px 0}
.esperando{opacity:.72}
.dias-semana{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.dias-semana label{display:flex;align-items:center;gap:4px;margin:0;border:1px solid var(--borde);border-radius:999px;padding:7px 11px;background:#fff;font-weight:800}
.dias-semana input{width:20px;height:20px;margin:0}
.desplegable-cab{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left}
.mes-pagos-cab{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;margin-top:8px}
.pie{text-align:center;color:var(--gris);font-size:13px;margin-top:18px}
@media(max-width:650px){
  main{padding:12px 10px 16px}.tarjeta{padding:14px}.dia{min-height:52px;padding:4px 2px}.mini{display:none}
  .marca h1{font-size:19px}.fichaje{gap:10px}.barra-inferior button{font-size:11.5px}
  .estadistica .valor{font-size:16px}
}
@media(max-width:360px){.cabecera-nav{gap:4px}.cabecera-nav button{font-size:12px;padding:8px 3px}.contador-pendientes{min-width:20px;height:20px;font-size:11.5px}}
@media(max-width:390px){.selector-empleada{gap:8px;padding:10px}.marca h1{font-size:17px}.btn-cerrar-sesion{font-size:12.5px;padding:8px 9px}.cabecera-nav button{font-size:13px;padding:8px 4px}.contador-pendientes{min-width:21px;height:21px;margin-left:3px;padding:0 5px}}
