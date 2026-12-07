
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// 1. CONEXIÓN CON SUPABASE
const SUPABASE_URL = "https://goyxhottixzuagqmiecd.supabase.co";
const SUPABASE_KEY = "sb_publishable_-nPFKvjuqLi5KO2N887u9Q_oscP5W1c";

const supabase = createClient(https://goyxhottixzuagqmiecd.supabase.co, sb_publishable_-nPFKvjuqLi5KO2N887u9Q_oscP5W1c);
// 2. MENÚ
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", isOpen);
    menuButton.textContent = isOpen ? "✕" : "☰";
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.textContent = "☰";
    });
  });
}

// 3. ELEMENTOS DE CUENTA
const correoCuenta = document.getElementById("correo-cuenta");
const contrasenaCuenta = document.getElementById("contrasena-cuenta");
const mensajeCuenta = document.getElementById("mensaje-cuenta");

const btnRegistro = document.getElementById("registrarse");
const btnLogin = document.getElementById("iniciar-sesion");
const btnLogout = document.getElementById("cerrar-sesion");

function mostrarMensajeCuenta(texto) {
  if (mensajeCuenta) mensajeCuenta.textContent = texto;
}

// 4. CREAR CUENTA
btnRegistro?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signUp({
    email: correoCuenta.value,
    password: contrasenaCuenta.value
  });

  mostrarMensajeCuenta(
    error ? error.message : "¡Cuenta creada! Ya puedes iniciar sesión."
  );
});

// 5. INICIAR SESIÓN
btnLogin?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signInWithPassword({
    email: correoCuenta.value,
    password: contrasenaCuenta.value
  });

  mostrarMensajeCuenta(
    error ? error.message : "¡Sesión iniciada correctamente!"
  );

  if (!error) await cargarIntereses();
});

// 6. CERRAR SESIÓN
btnLogout?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  mostrarMensajeCuenta(error ? error.message : "Sesión cerrada.");
  if (!error) {
    btnLogout.hidden = true;
    if (btnLogin) btnLogin.hidden = false;
    if (btnRegistro) btnRegistro.hidden = false;
  }
});

// 7. GUARDAR RESPUESTAS
const formularioInteres = document.getElementById("formulario-interes");

formularioInteres?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    document.getElementById("mensaje").textContent =
      "Primero debes iniciar sesión.";
    return;
  }

  const { error } = await supabase.from("intereses").insert({
    user_id: user.id,
    nombre: document.getElementById("nombre").value,
    correo: user.email,
    producto: document.getElementById("interes-producto").value,
    motivo: document.getElementById("motivo").value
  });

  document.getElementById("mensaje").textContent = error
    ? "Error al guardar: " + error.message
    : "¡Gracias! Tus respuestas se guardaron correctamente.";

  if (!error) {
    formularioInteres.reset();
    await cargarIntereses();
  }
});

// 8. CONSULTAR RESPUESTAS DEL USUARIO
async function cargarIntereses() {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return;

  const { data, error } = await supabase
    .from("intereses")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error.message);
    return;
  }

  let historial = document.getElementById("mis-intereses");

  if (!historial) {
    historial = document.createElement("div");
    historial.id = "mis-intereses";
    formularioInteres?.after(historial);
  }

  historial.innerHTML = "<h3>Mis respuestas guardadas</h3>";

  data.forEach((registro) => {
    const elemento = document.createElement("p");
    elemento.textContent =
      `${registro.nombre} | ¿Interés?: ${registro.producto} | ${registro.motivo || "Sin comentario"}`;
    historial.appendChild(elemento);
  });
}

// 9. REVISAR SESIÓN AL ABRIR LA PÁGINA
async function revisarSesion() {
  const { data: { session } } = await supabase.auth.getSession();

  if (session) {
    if (btnLogout) btnLogout.hidden = false;
    if (btnLogin) btnLogin.hidden = true;
    if (btnRegistro) btnRegistro.hidden = true;
    await cargarIntereses();
  }
}

revisarSesion();
