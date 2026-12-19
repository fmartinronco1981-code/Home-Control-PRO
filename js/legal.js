// ===== Legal: simulador de coste y alta guiada (datos 2026, actualizar cada año) =====
const LEGAL_2026={smiMes14:1221,smiHora:9.55,tramos:[[329,306],[510,436],[693,602],[877,785],[1061,970],[1242,1151],[1424.40,1424.40],[Infinity,null]]};
function baseCotizacion(retribucionMes){
  for(const [tope,base] of LEGAL_2026.tramos){ if(retribucionMes<=tope) return base===null?retribucionMes:base; }
  return retribucionMes;
}
function calculoLegal(horasSemana,salarioMes12,temporal){
  const base=baseCotizacion(salarioMes12);
  const ccEmp=base*0.236*0.80;                       // contingencias comunes empleador con reducción 20%
  const desEmp=base*(temporal?0.067:0.055)*0.20;     // desempleo con bonificación 80%
  const fogasa=base*0.002*0.20;                      // FOGASA con bonificación 80%
  const cp=base*0.015;                               // contingencias profesionales
  const meiEmp=base*0.0075;
  const cuotaEmpleador=ccEmp+desEmp+fogasa+cp+meiEmp;
  const cuotaTrabajadora=base*(0.047+(temporal?0.016:0.0155)+0.0015);
  const minimoMes=LEGAL_2026.smiMes14*14/12*(horasSemana/40);
  return {base,cuotaEmpleador,cuotaTrabajadora,cuotaTotal:cuotaEmpleador+cuotaTrabajadora,
    costeMes:salarioMes12+cuotaEmpleador,netoMes:salarioMes12-cuotaTrabajadora,minimoMes,
    bajoMinimo:salarioMes12<minimoMes-0.01};
}
function cuotaTrabajadoraDe(base,temporal){return base*(0.047+(temporal?0.016:0.0155)+0.0015);}
// Dado el neto que cobra ella, busca el bruto más bajo que deja ese neto
// (la cuota salta por tramos, por eso se resuelve tramo a tramo).
function brutoDesdeNeto(netoMes,temporal){
  let desde=0;
  for(const [tope,base] of LEGAL_2026.tramos){
    if(base===null){
      const tasa=0.047+(temporal?0.016:0.0155)+0.0015;
      const bruto=netoMes/(1-tasa);
      if(bruto>desde) return bruto;
    }else{
      const bruto=netoMes+cuotaTrabajadoraDe(base,temporal);
      if(bruto>desde&&bruto<=tope) return bruto;
    }
    desde=tope;
  }
  return netoMes;
}
function horasSemanalesHorario(houseId,employeeId){let min=0;horarios.filter(h=>h.house_id===houseId&&h.employee_user_id===employeeId).forEach(h=>{const a=String(h.start_time||"").split(":").map(Number),b=String(h.end_time||"").split(":").map(Number);const d=Math.max(0,(b[0]*60+(b[1]||0))-(a[0]*60+(a[1]||0)));min+=d*((h.weekdays||[]).length||0)});return min?Math.round(min/60*10)/10:10}
function panelLegalHTML(ctx){
  const empleada=ctx.empleadas.find(x=>x.user_id===empleadaFiltroId)||ctx.empleadas[0];
  const tarifa=empleada?tarifaEfectiva(empleada,ctx.casa):0;
  const horasSugeridas=empleada?horasSemanalesHorario(ctx.casa.id,empleada.user_id):10;const precioSugerido=tarifa||12;
  return `<div class="tarjeta">
    <h3>Todo legal: cuánto cuesta tenerla de alta</h3>
    <p class="gris">Pon lo que cobra ella neto por hora y las horas a la semana: te calculo el bruto, lo que pagas tú en total al mes y a cuánto te sale su hora como empleador. Cálculo orientativo con los tramos de 2026; el recibo oficial lo calcula la Tesorería y se domicilia el mes siguiente.</p>
    <div class="legal-grid">
      <div><label for="legalHoras">Horas a la semana</label>
      <input id="legalHoras" type="number" min="1" max="40" step="0.5" inputmode="decimal" value="${horasSugeridas}"></div>
      <div><label for="legalNetoHora">Ella cobra neto por hora (€)</label>
      <input id="legalNetoHora" type="number" min="0" step="0.5" inputmode="decimal" value="${precioSugerido}"></div>
      <div><label for="legalBrutoHora">Bruto por hora (€)</label>
      <input id="legalBrutoHora" type="number" min="0" step="0.01" inputmode="decimal" value=""></div>
      <div><label for="legalContrato">Tipo de contrato</label>
      <select id="legalContrato"><option value="indefinido">Indefinido</option><option value="temporal">Temporal</option></select></div>
    </div>
    <div id="legalResultado" style="margin-top:12px"></div>
    <h3>Nómina mensual y obligaciones</h3>
    <div class="legal-grid">
      <div><label for="nominaMes">Mes de la nómina</label><input id="nominaMes" type="month"></div>
      <div><label for="vacacionesUsadas">Vacaciones usadas (días naturales)</label><input id="vacacionesUsadas" type="number" min="0" max="30" value="0"></div>
    </div>
    <div id="nominaResultado" style="margin-top:12px"></div>
    <div class="acciones"><button type="button" id="btnNominaPDF" class="verde crece">Descargar nómina PDF</button></div>
    <p class="gris">Recordatorios: paga el neto a fin de mes, entrega la nómina y revisa el cargo de la cuota de Seguridad Social el mes siguiente. Vacaciones: 30 días naturales al año.</p>
    <div id="avisoCambios"></div>
    <h3>Gestoría</h3>
    <label><input id="gestoriaConsentimiento" type="checkbox"> Acepto que se preparen mis datos para pasarlos a la gestoría</label>
    <div class="acciones"><button type="button" id="btnGestoria" class="secundario crece">Preparar solicitud para gestoría</button></div>
    <p class="gris">No se envía nada automáticamente. La gestoría hace el alta; HomeControlPro solo prepara la solicitud con tu consentimiento.</p>
    <h3>Alta paso a paso</h3>
    <ol class="legal-pasos">
      <li>Acuerda jornada y salario por escrito. El alta es obligatoria aunque trabaje una hora a la semana, y debe pedirse <strong>antes del primer día</strong> (puedes hacerlo hasta 60 días antes).</li>
      <li>Ten a mano su DNI o NIE y fecha de nacimiento, la fecha de inicio, las horas y el salario.</li>
      <li>Entra en <a href="https://importass.seg-social.es/" target="_blank" rel="noopener">Import@ss</a>, identifícate con Cl@ve o certificado y elige «Alta en empleo de hogar». El propio trámite te confirma la cuota.</li>
      <li>Firma el contrato con el modelo oficial del SEPE (Empresas › Contratos › Modelos, cláusulas del servicio del hogar familiar) con las mismas horas y salario del alta.</li>
      <li>Cada mes: paga el salario neto y la Tesorería domicilia la cuota. Guarda la nómina: bruto, su parte de cotización y neto.</li>
      <li>Vacaciones: 30 días naturales al año. Si cambia jornada o salario, comunícalo en Import@ss.</li>
    </ol>
    <p class="gris">HomeControlPro te ayuda a calcularlo y a llevar las horas; el alta la presentas tú como empleador en la Seguridad Social.</p>
  </div>`;
}
function enlazarLegal(ctx){
  const horas=$("legalHoras"),neto=$("legalNetoHora"),bruto=$("legalBrutoHora"),contrato=$("legalContrato"),salida=$("legalResultado");
  if(!horas||!neto||!bruto||!contrato||!salida) return;
  let editando="neto"; // lo que pone el vecino es el neto
  const pintar=()=>{
    const h=Math.min(40,Math.max(0,parseImporte(horas.value)||0));
    const temporal=contrato.value==="temporal";
    if(!h){ salida.innerHTML=`<div class="aviso">Pon las horas a la semana y lo que cobra ella neto por hora.</div>`; return; }
    const horasMes=h*52/12;
    let salarioBrutoMes,netoMes;
    if(editando==="bruto"){
      const bh=Math.max(0,parseImporte(bruto.value)||0);
      if(!bh){ salida.innerHTML=`<div class="aviso">Pon lo que cobra ella neto por hora.</div>`; return; }
      salarioBrutoMes=bh*horasMes;
      netoMes=calculoLegal(h,salarioBrutoMes,temporal).netoMes;
      neto.value=(Math.round(netoMes/horasMes*100)/100).toFixed(2);
    }else{
      const nh=Math.max(0,parseImporte(neto.value)||0);
      if(!nh){ salida.innerHTML=`<div class="aviso">Pon lo que cobra ella neto por hora.</div>`; return; }
      netoMes=nh*horasMes;
      salarioBrutoMes=brutoDesdeNeto(netoMes,temporal);
      bruto.value=(Math.round(salarioBrutoMes/horasMes*100)/100).toFixed(2);
    }
    const r=calculoLegal(h,salarioBrutoMes,temporal);
    const netoMinimoHora=calculoLegal(h,r.minimoMes,temporal).netoMes/horasMes;
    salida.innerHTML=`${r.bajoMinimo?`<div class="aviso rojo"><strong>Ojo:</strong> con ese neto el bruto queda por debajo del mínimo para ${h} h/semana. Ella debería cobrar al menos ${euros(netoMinimoHora)}/h netos (${euros(r.minimoMes)}/mes brutos con pagas incluidas).</div>`:""}
    <div class="legal-res">
      <div class="fila"><span>Ella cobra neto</span><strong>${euros(netoMes/horasMes)}/h · ${euros(netoMes)}/mes</strong></div>
      <div class="fila"><span>Salario bruto (pagas incluidas)</span><span>${euros(salarioBrutoMes/horasMes)}/h · ${euros(salarioBrutoMes)}/mes</span></div>
      <div class="fila"><span>Base de cotización (tramo)</span><span>${euros(r.base)}</span></div>
      <div class="fila"><span>Su parte de cotización (ya descontada de su neto)</span><span>${euros(r.cuotaTrabajadora)}</span></div>
      <div class="fila"><span>Seguridad Social a tu cargo</span><span>${euros(r.cuotaEmpleador)}</span></div>
      <div class="fila"><span>Lo que pagas tú en total al mes</span><span class="legal-total">${euros(r.costeMes)}</span></div>
      <div class="fila"><span>La hora de la empleada te sale a ti a</span><strong>${euros(r.costeMes/horasMes)}/h</strong></div>
      <div class="fila"><span>Coste total al año</span><span>${euros(Math.round(r.costeMes*100)/100*12)}</span></div>
    </div>`;
  };
  neto.oninput=()=>{editando="neto";pintar();};
  bruto.oninput=()=>{editando="bruto";pintar();};
  [horas,contrato].forEach(el=>{ el.oninput=pintar; el.onchange=pintar; });
  pintar();
}

function nominaDatos(){
 const h=parseImporte($("legalHoras").value)||0,phNeto=parseImporte($("legalNetoHora").value)||0;
 const temporal=$("legalContrato").value==="temporal";
 const s=h&&phNeto?brutoDesdeNeto(phNeto*h*52/12,temporal):0;
 const ph=h?s/(h*52/12):0;
 const r=calculoLegal(h,s,temporal);
 const mes=$("nominaMes").value||new Date().toISOString().slice(0,7);
 const vac=Math.min(30,Math.max(0,parseImporte($("vacacionesUsadas").value)||0));
 return {h,ph,phNeto,s,r,mes,vac,restan:30-vac};
}
function pintarNomina(){
 const d=nominaDatos(),o=$("nominaResultado"); if(!o)return;
 o.innerHTML=`<div class="legal-res"><div class="fila"><span>Mes</span><strong>${esc(d.mes)}</strong></div>
 <div class="fila"><span>Salario bruto</span><span>${euros(d.s)}</span></div>
 <div class="fila"><span>Cuota Seguridad Social empleada</span><span>-${euros(d.r.cuotaTrabajadora)}</span></div>
 <div class="fila"><span>Neto a pagar</span><strong>${euros(d.r.netoMes)}</strong></div>
 <div class="fila"><span>Cuota a tu cargo</span><span>${euros(d.r.cuotaEmpleador)}</span></div>
 <div class="fila"><span>Coste total mes</span><span>${euros(d.r.costeMes)}</span></div>
 <div class="fila"><span>Vacaciones restantes</span><span>${d.restan} días naturales</span></div></div>`;
 const prev=JSON.parse(localStorage.getItem("hcp_legal_prev")||"null");
 $("avisoCambios").innerHTML=prev&&(prev.h!==d.h||prev.s!==d.s)?`<div class="aviso rojo"><strong>Cambio de horas o sueldo:</strong> comunícalo en Import@ss y actualiza contrato y nómina.</div>`:"";
 localStorage.setItem("hcp_legal_prev",JSON.stringify({h:d.h,s:d.s}));
}
function descargarNominaPDF(){
 try{
  const d=nominaDatos(); if(!window.jspdf) throw new Error("sin librería");
  const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
  doc.setFontSize(16);doc.text("Nómina mensual - empleo de hogar",14,18);
  doc.setFontSize(11);
  const lineas=[["Mes",d.mes],["Horas semana",String(d.h)],["Salario bruto",euros(d.s)],["Cuota empleada","-"+euros(d.r.cuotaTrabajadora)],["Neto a pagar",euros(d.r.netoMes)],["Cuota empleador",euros(d.r.cuotaEmpleador)],["Coste total",euros(d.r.costeMes)],["Vacaciones restantes",d.restan+" días naturales"]];
  lineas.forEach((x,i)=>{doc.text(x[0],14,32+i*9);doc.text(String(x[1]),120,32+i*9);});
  doc.text("Documento orientativo generado por HomeControlPro.",14,115);
  doc.save("nomina-"+d.mes+".pdf"); mensaje("Nómina PDF generada.");
 }catch(e){mensaje("No se ha podido generar la nómina PDF. Vuelve a intentarlo.","error");}
}
function enlazarNomina(){
 if(!$("nominaMes"))return;
 $("nominaMes").value=new Date().toISOString().slice(0,7);
 ["legalHoras","legalNetoHora","legalBrutoHora","legalContrato","nominaMes","vacacionesUsadas"].forEach(id=>{$(id).addEventListener("input",pintarNomina);$(id).addEventListener("change",pintarNomina);});
 $("btnNominaPDF").onclick=descargarNominaPDF;
 $("btnGestoria").onclick=()=>{
  if(!$("gestoriaConsentimiento").checked){mensaje("Marca primero el consentimiento para preparar la solicitud.","error");return;}
  const d=nominaDatos();
  const texto=`Solicitud gestoría empleo de hogar\nMes: ${d.mes}\nHoras/semana: ${d.h}\nNeto hora empleada: ${euros(d.phNeto)}/h\nBruto hora: ${euros(d.ph)}/h\nSalario bruto mes: ${euros(d.s)}\nNeto mes: ${euros(d.r.netoMes)}\nCoste total empleador mes: ${euros(d.r.costeMes)}\nCuota total: ${euros(d.r.cuotaTotal)}`;
  navigator.clipboard&&navigator.clipboard.writeText(texto);
  mensaje("Solicitud preparada y copiada. No se ha enviado a ninguna gestoría.");
 };
 pintarNomina();
}
