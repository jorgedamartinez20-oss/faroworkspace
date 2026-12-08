/* Faro Workspace · Convenio de pago (modelos, talentos, colaboradores): texto del convenio.
 * Se guarda tal cual en doc_convenios.texto (JSON de bloques) y no cambia después. Reutiliza ayudas de contrato-doc.js.
 * Uso:  FaroConvenioDoc.bloques(datos) -> bloques · FaroContratoDoc.cuerpo(bloques) -> HTML escapado
 */
(function () {
  'use strict';
  const CD = window.FaroContratoDoc;
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const BL = '________';
  const PARAMS = { cancPct: '50', cancHoras: '48', mora: '3', diasGracia: '5', usoMeses: '12', territorio: 'Guatemala' };
  const fechaTexto = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? 'el ' + (+m[3]) + ' de ' + MESES[+m[2] - 1] + ' de ' + m[1] : 'el _____ de ____________ de ________'; };

  function bloques(d) {
    d = Object.assign({}, PARAMS, d || {});
    const v = k => { const x = String(d[k] == null ? '' : d[k]).trim(); return x || BL; };
    const total = +d.total || 0;
    const B = [];
    const t = x => B.push({ t: 't', x }), h = x => B.push({ t: 'h', x });
    const p = (b, x) => B.push({ t: 'p', b: b || '', x: x || '' }), li = (b, x) => B.push({ t: 'li', b: b || '', x });

    t('CONVENIO DE PAGO POR PARTICIPACIÓN EN PRODUCCIÓN');
    t('FARO STUDIOS — GUATEMALA · No. ' + v('numero'));
    p('', 'En la ciudad de Guatemala, ' + fechaTexto(d.fecha) + ', comparecen: por una parte FARO STUDIOS, empresa mercantil individual registrada en Guatemala, representada por ' + v('repFaro') + ', en adelante «EL CONTRATANTE»; y por la otra ' + v('persona') + ', quien se identifica con el Documento Personal de Identificación (DPI) que consigna al aceptar este convenio, en adelante «LA PERSONA».');
    p('', 'Ambas partes manifiestan tener capacidad legal para obligarse y acuerdan este convenio, de naturaleza civil y mercantil conforme al Código Civil y al Código de Comercio de Guatemala. LA PERSONA actúa como prestadora independiente, sin relación laboral con EL CONTRATANTE.');

    h('PRIMERA. OBJETO Y SERVICIO');
    p('', 'LA PERSONA participará en la producción que se describe a continuación, bajo la dirección creativa de EL CONTRATANTE:');
    li('Producción: ', v('produccion'));
    li('Participación: ', v('rol'));
    li('Fecha y horario: ', (d.fechaServicio ? CD.dmy(d.fechaServicio) : BL) + (String(d.horario || '').trim() ? ' · ' + String(d.horario).trim() : ''));
    li('Lugar: ', v('lugar'));

    h('SEGUNDA. HONORARIOS Y FORMA DE PAGO');
    p('', 'EL CONTRATANTE pagará a LA PERSONA la suma total de ' + (total > 0 ? CD.montoLetras(total) + ' (' + CD.money(total) + ')' : BL + ' QUETZALES (Q. ' + BL + ')') + ', en un solo pago, a más tardar ' + fechaTexto(d.fechaPago) + ', mediante ' + v('formaPago') + '.');
    li('Cuenta o medio de pago: ', v('cuenta'));
    li('Comprobante: ', 'LA PERSONA entregará el recibo o la factura que corresponda a su régimen tributario al recibir el pago. Si es contribuyente, EL CONTRATANTE le indicará los datos para emitirla.');
    li('Sin anticipo: ', 'LA PERSONA no cobra anticipo ni pagos parciales; el pago diferido a la fecha indicada es la forma acordada por ambas partes.');
    p('Retraso. ', 'Si el pago no se realiza en la fecha acordada, LA PERSONA podrá reclamarlo por escrito y EL CONTRATANTE lo cancelará dentro de ' + v('diasGracia') + ' días hábiles siguientes al reclamo.');

    h('TERCERA. USO DE IMAGEN, VOZ Y MATERIAL');
    p('', 'LA PERSONA autoriza a EL CONTRATANTE y a su cliente de esta producción a usar su imagen, fotografías y video resultantes de esta participación en: ' + v('usoImagen') + ', durante ' + v('usoMeses') + ' meses contados desde la fecha de la producción, en el territorio de ' + v('territorio') + '.');
    p('', 'Cualquier otro uso, canal o plazo distinto requiere una nueva autorización escrita y, si corresponde, un pago adicional. EL CONTRATANTE conserva la autoría y los derechos del material producido; LA PERSONA no lo utilizará comercialmente sin autorización escrita, salvo para mostrar su trabajo personal una vez publicado por EL CONTRATANTE.');

    h('CUARTA. PUNTUALIDAD, CANCELACIÓN Y REPROGRAMACIÓN');
    li('Inasistencia: ', 'si LA PERSONA no se presenta sin aviso, no se genera el pago. Si avisa con ' + v('cancHoras') + ' horas o más de anticipación, la fecha se reprograma sin costo, según disponibilidad.');
    li('Cancelación por EL CONTRATANTE: ', 'si cancela con menos de ' + v('cancHoras') + ' horas de aviso, pagará a LA PERSONA el ' + v('cancPct') + '% del monto acordado. Con más aviso no se genera pago.');
    li('Fuerza mayor: ', 'las causas fuera del control de las partes (clima, enfermedad, emergencia) permiten reprogramar sin penalidad.');

    h('QUINTA. CONFIDENCIALIDAD');
    p('', 'LA PERSONA no publicará ni compartirá material, guiones, tomas o información de la producción antes de que EL CONTRATANTE lo publique o lo autorice por escrito.');

    h('SEXTA. COMUNICACIONES Y FIRMA ELECTRÓNICA');
    p('', 'Conforme a la Ley para el Reconocimiento de las Comunicaciones y Firmas Electrónicas (Decreto 47-2008), las partes aceptan que este convenio se firme electrónicamente. Al aceptarlo, LA PERSONA consigna su nombre, DPI y celular, y el sistema registra la fecha, la hora, la dirección IP y el navegador, junto con una huella digital del texto, como constancia de su aceptación. LA PERSONA puede descargar su copia.');

    h('SÉPTIMA. JURISDICCIÓN Y ACEPTACIÓN');
    p('', 'Para cualquier controversia, las partes buscarán primero un arreglo directo y, de no lograrlo, se someten a los tribunales competentes de la ciudad de Guatemala. LA PERSONA declara haber leído este convenio completo y estar conforme con todas sus cláusulas.');
    return B;
  }

  window.FaroConvenioDoc = { bloques, PARAMS };
})();
