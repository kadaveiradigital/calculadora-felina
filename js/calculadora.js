"use strict";

/*=========================================================
    RICAURTE MASCOTAS
    CALCULADORA DE ESTANCIA
=========================================================*/

/*=========================================================
REFERENCIAS DEL DOM
=========================================================*/
const formularioPresupuesto = document.getElementById("formularioPresupuesto");

const btnCalcular = document.getElementById("btnCalcular");
const btnNuevoCalculo = document.getElementById("btnNuevoCalculo");

const gatos = document.getElementById("gatos");
const noches = document.getElementById("noches");

const resultado = document.getElementById("resultado");

const loader = document.getElementById("loader");

const rGatos = document.getElementById("rGatos");
const rEntrada = document.getElementById("rEntrada");
const rSalida = document.getElementById("rSalida");
const rNoches = document.getElementById("rNoches");
const rTarifa = document.getElementById("rTarifa");

const rPrecioGato = document.getElementById("rPrecioGato");
const rTotalGato = document.getElementById("rTotalGato");
const rSubtotal = document.getElementById("rSubtotal");
const rTotal = document.getElementById("rTotal");

const btnWhatsapp = document.getElementById("btnWhatsapp");

/*=========================================================
CONFIGURACIÓN
=========================================================*/

// Tarifas por gato y noche (COP). Para cambiar precios, edita solo esta tabla.
const TARIFAS = {
  1: [
    { desde: 1, hasta: 2, valor: 30000 },
    { desde: 3, hasta: 4, valor: 25000 },
    { desde: 5, hasta: 29, valor: 20000 },
    { desde: 30, hasta: 9999, valor: 15000 },
  ],
  2: [
    { desde: 1, hasta: 4, valor: 20000 },
    { desde: 5, hasta: 9999, valor: 15000 },
  ],
  3: [{ desde: 1, hasta: 9999, valor: 15000 }], // 3 gatos o más
};

function calcular(gatos, noches, entrada, salida) {
  const grupo = TARIFAS[Math.min(gatos, 3)];
  const tarifa = grupo.find((f) => noches >= f.desde && noches <= f.hasta).valor;
  const totalPorGato = tarifa * noches;

  return {
    gatos,
    entrada,
    salida,
    noches,
    tarifa,
    descripcionTarifa: "$" + tarifa.toLocaleString("de-DE") + " por gato y noche",
    totalPorGato,
    total: totalPorGato * gatos,
  };
}

const TELEFONO = "573223442158";

/*=========================================================
UTILIDADES
=========================================================*/

function formatoCOP(valor) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(valor);
}

/*=========================================================
VALIDACIONES
=========================================================*/

function validarFormulario() {
  const numeroGatos = parseInt(gatos.value);

  const numeroNoches = parseInt(noches.value);

  if (isNaN(numeroGatos)) {
    alert("Ingrese el número de gatos.");

    gatos.focus();

    return false;
  }

  if (numeroGatos < 1) {
    alert("Debe ingresar mínimo un gato.");

    gatos.focus();

    return false;
  }

  if (numeroGatos > 50) {
    alert("Máximo permitido: 50 gatos.");

    gatos.focus();

    return false;
  }

  if (isNaN(numeroNoches) || numeroNoches < 1) {
    alert("Seleccione las fechas de entrada y salida.");

    return false;
  }

  if (numeroNoches > 365) {
    alert("Máximo permitido: 365 noches.");

    return false;
  }

  return true;
}

/*=========================================================
CONTROL DE TECLAS
=========================================================*/

gatos.addEventListener("keydown", function (e) {
  if (e.key === "Enter") btnCalcular.click();
});

/*=========================================================
VALIDACIÓN EN TIEMPO REAL
=========================================================*/

gatos.addEventListener("input", function () {
  let valor = parseInt(this.value);

  if (isNaN(valor)) return;

  if (valor < 1) this.value = 1;

  if (valor > 50) this.value = 50;
});

/*=========================================================
PREPARAR RESULTADO
=========================================================*/

function limpiarResultado() {
  resultado.classList.add("oculto");

  rGatos.textContent = "0";
  rEntrada.textContent = "-";
  rSalida.textContent = "-";
  rNoches.textContent = "0";
  rTarifa.textContent = "$0";

  rPrecioGato.textContent = "$0";
  rTotalGato.textContent = "$0";
  rSubtotal.textContent = "$0";
  rTotal.textContent = "$0";

  btnWhatsapp.removeAttribute("href");
}

/*=========================================================
CALCULAR PRESUPUESTO
=========================================================*/

function calcularPresupuesto() {
  limpiarResultado();

  if (!validarFormulario()) {
    return;
  }

  mostrarResultado(
    calcular(
      parseInt(gatos.value),
      parseInt(noches.value),
      document.getElementById("entrada").value,
      document.getElementById("salida").value,
    ),
  );
}
/*=========================================================
MOSTRAR RESULTADOS
=========================================================*/

function mostrarResultado(datos) {
  formularioPresupuesto.classList.add("oculto");

  mostrarResultadoAnimado();

  rGatos.textContent = datos.gatos;

  rEntrada.textContent = datos.entrada;

  rSalida.textContent = datos.salida;

  rNoches.textContent = datos.noches;

  rTarifa.textContent = datos.descripcionTarifa;

  rPrecioGato.textContent = formatoCOP(datos.tarifa);

  rTotalGato.textContent = formatoCOP(datos.totalPorGato);

  rSubtotal.textContent = formatoCOP(datos.total);

  animarTotal(datos.total);

  crearMensajeWhatsapp(datos);
}

/*=========================================================
ANIMACIÓN DEL TOTAL
=========================================================*/

function animarTotal(valorFinal) {
  let actual = 0;

  const incremento = Math.ceil(valorFinal / 60);

  const intervalo = setInterval(function () {
    actual += incremento;

    if (actual >= valorFinal) {
      actual = valorFinal;

      clearInterval(intervalo);
    }

    rTotal.textContent = formatoCOP(actual);
  }, 15);
}

/*=========================================================
GENERAR MENSAJE WHATSAPP
=========================================================*/

function crearMensajeWhatsapp(datos) {
  const mensaje = `Hola.

He utilizado la calculadora de Ricaurte Mascotas.

Cantidad de gatos: ${datos.gatos}

Fecha de entrada: ${datos.entrada}

Fecha de salida: ${datos.salida}

Número de noches: ${datos.noches}

Tarifa aplicada:
${datos.descripcionTarifa}

Valor por gato:
${formatoCOP(datos.totalPorGato)}

TOTAL:
${formatoCOP(datos.total)}

Quisiera reservar una estancia para mis gatos.`;

  const url =
    "https://wa.me/" + TELEFONO + "?text=" + encodeURIComponent(mensaje);

  btnWhatsapp.href = url;
}

/*=========================================================
ANIMACIÓN RESULTADO
=========================================================*/

function mostrarResultadoAnimado() {
  resultado.style.opacity = "0";

  resultado.style.transform = "translateY(20px)";

  resultado.classList.remove("oculto");

  setTimeout(function () {
    resultado.style.transition = ".35s";

    resultado.style.opacity = "1";

    resultado.style.transform = "translateY(0px)";
  }, 80);
}

/*=========================================================
BOTÓN WHATSAPP
=========================================================*/

btnWhatsapp.addEventListener("click", function () {
  if (!btnWhatsapp.href) {
    alert("Primero debe calcular un presupuesto.");
  }
});

btnCalcular.addEventListener("click", calcularPresupuesto);

btnNuevoCalculo.addEventListener("click", function () {
  resultado.classList.add("oculto");

  formularioPresupuesto.classList.remove("oculto");
});
/*=========================================================
FIN
=========================================================*/
let calendarioSalida;

flatpickr.localize({
  firstDayOfWeek: 1,
  weekdays: {
    shorthand: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
    longhand: ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
  },
  months: {
    shorthand: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    longhand: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
  },
});

flatpickr("#entrada", {
  dateFormat: "d/m/Y",
  disableMobile: true,

  onChange: function (selectedDates) {
    if (!selectedDates.length) return;

    // Si ya existe el calendario de salida lo destruimos
    if (calendarioSalida) {
      calendarioSalida.destroy();
    }

    // Limpiamos la fecha de salida anterior
    document.getElementById("salida").value = "";
    document.getElementById("noches").value = 0;
    document.getElementById("textoNoches").textContent =
      "Seleccione la fecha de salida";

    // Creamos el calendario de salida
    calendarioSalida = flatpickr("#salida", {
      dateFormat: "d/m/Y",
      disableMobile: true,

      minDate: selectedDates[0].fp_incr(1),

      onChange: function (fechasSalida) {
        if (!fechasSalida.length) return;

        const noches = Math.round(
          (fechasSalida[0] - selectedDates[0]) / 86400000,
        );

        document.getElementById("noches").value = noches;

        document.getElementById("textoNoches").textContent =
          noches + (noches === 1 ? " noche" : " noches");
      },
    });
  },
});

/*=========================================================
APP INSTALABLE (PWA)
=========================================================*/

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}
