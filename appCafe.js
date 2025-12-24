const nombreCafeteria = "Café para llevar";
const claveStorageCarrito = "carritoCafe";

class Cafe {
  constructor(id, nombre, precio) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
  }
}


let cafes = [];

let carrito = [];

const listaCafes = document.getElementById("listaCafes");
const inputCafeId = document.getElementById("inputCafeId");
const listaCarrito = document.getElementById("listaCarrito");
const totalSpan = document.getElementById("total");
const nombreInput = document.getElementById("nombreCliente");
const mensaje = document.getElementById("mensaje");
const mensajeFinal = document.getElementById("mensajeFinal");
const btnAgregar = document.getElementById("btnAgregar");
const btnQuitarUltimo = document.getElementById("btnQuitarUltimo");
const btnFinalizar = document.getElementById("btnFinalizar");

function mostrarMensaje(texto) {
  mensaje.textContent = texto;
}

function mostrarMensajeFinal(texto) {
  mensajeFinal.textContent = texto;
}

function guardarCarritoEnStorage() {
  localStorage.setItem(claveStorageCarrito, JSON.stringify(carrito));
}

function cargarCarritoDeStorage() {
  const data = localStorage.getItem(claveStorageCarrito);
  if (data) {
    carrito = JSON.parse(data);
  } else {
    carrito = [];
  }
}

function calcularTotal(arr) {
  let total = 0;
  arr.forEach(function (cafe) {
    total += cafe.precio;
  });
  return total;
}

function renderMenuCafes() {
  listaCafes.innerHTML = "";

  cafes.forEach(function (cafe) {
    const li = document.createElement("li");
    li.textContent = cafe.id + ". " + cafe.nombre + " - $" + cafe.precio;
    listaCafes.appendChild(li);
  });
}

function renderCarrito() {
  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    const li = document.createElement("li");
    li.textContent = "El carrito está vacío.";
    listaCarrito.appendChild(li);
    totalSpan.textContent = "0";
    return;
  }

  carrito.forEach(function (cafe, index) {
    const li = document.createElement("li");
    li.textContent = (index + 1) + ") " + cafe.nombre + " - $" + cafe.precio;
    listaCarrito.appendChild(li);
  });

  const total = calcularTotal(carrito);
  totalSpan.textContent = total;
}


function mostrarToast(texto) {
  Toastify({
    text: texto,
    duration: 2500,
    close: true,
    gravity: "top",
    position: "right",
    stopOnFocus: true
  }).showToast();
}


async function cargarCafesDesdeJSON() {
  try {
    const resp = await fetch("./cafes.json");
    const data = await resp.json();

    cafes = data.map(function (item) {
      return new Cafe(item.id, item.nombre, item.precio);
    });
  } catch (error) {

    mostrarMensaje("No se pudo cargar el menú (cafes.json).");
    cafes = [];
  }
}

function agregarCafeAlCarritoPorId(idCafe) {
  const idNumero = parseInt(idCafe, 10);

  if (isNaN(idNumero)) {
    mostrarMensaje("Ingresá un número de café válido.");
    return;
  }

  const cafeEncontrado = cafes.find(function (cafe) {
    return cafe.id === idNumero;
  });

  if (!cafeEncontrado) {
    mostrarMensaje("No existe un café con ese número. Revisá el menú.");
    return;
  }

  carrito.push(cafeEncontrado);
  guardarCarritoEnStorage();
  renderCarrito();
  mostrarMensaje("Producto agregado: " + cafeEncontrado.nombre);


  mostrarToast("Agregado: " + cafeEncontrado.nombre);
}

function quitarUltimoProducto() {
  if (carrito.length === 0) {
    mostrarMensaje("El carrito está vacío, no hay nada para quitar.");
    return;
  }

  carrito.pop();
  guardarCarritoEnStorage();
  renderCarrito();
  mostrarMensaje("Se quitó el último producto del carrito.");


  mostrarToast("Se quitó el último producto");
}

function finalizarPedido() {
  if (carrito.length === 0) {
    mostrarMensaje("Todavía no agregaste ningún café al carrito.");
    return;
  }

  let nombreCliente = nombreInput.value.trim();
  if (nombreCliente === "") {
    nombreCliente = "Invitado";
  }

  const totalFinal = calcularTotal(carrito);

  mostrarMensajeFinal(
    "Gracias " +
      nombreCliente +
      " por tu pedido en " +
      nombreCafeteria +
      ". El total es de $" +
      totalFinal +
      "."
  );


  mostrarToast("Pedido finalizado ✅");

  carrito = [];
  guardarCarritoEnStorage();
  renderCarrito();
}

btnAgregar.addEventListener("click", function () {
  const idIngresado = inputCafeId.value;
  agregarCafeAlCarritoPorId(idIngresado);
  inputCafeId.value = "";
  inputCafeId.focus();
});

btnQuitarUltimo.addEventListener("click", function () {
  quitarUltimoProducto();
});

btnFinalizar.addEventListener("click", function () {
  finalizarPedido();
});


async function iniciarApp() {
  await cargarCafesDesdeJSON();
  cargarCarritoDeStorage();
  renderMenuCafes();
  renderCarrito();
  mostrarMensaje("Bienvenido/a, cargá tu pedido de café.");
}

iniciarApp();
