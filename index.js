
const landing = document.getElementById("welcome-screen");
const menu = document.getElementById("mainMenu");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("modal-overlay");
const teamView = document.getElementById("team-view");

const loginModal = document.getElementById("login-modal");
const registerModal = document.getElementById("register-modal");
const guestModal = document.getElementById("guest-modal");
const createTeamModal = document.getElementById("create-team-modal");
const joinTeamModal = document.getElementById("join-team-modal");
const playerModal = document.getElementById("player-modal");
const adminModal = document.getElementById("admin-modal");

const bell = document.getElementById("noti-bell");
const notiDropdown = document.getElementById("noti-dropdown");
const notiCount = document.getElementById("noti-count");
const notiList = document.getElementById("noti-list");
const adminBtn = document.getElementById("adminPanelBtn");

const loginUserInput = document.getElementById("login-username");
const loginPassInput = document.getElementById("login-password");
const regUserInput = document.getElementById("reg-username");
const regPassInput = document.getElementById("reg-password");
const guestNameInput = document.getElementById("guest-name-input");

let nombreEquipoActual = localStorage.getItem("user_team_name") || "SIN EQUIPO";
let esPresidente = localStorage.getItem("is_president") === "true";
let notificaciones = [];

function entrarAlSistema(username) {
    landing.classList.add("hidden");
    loginModal.style.display = "none";
    registerModal.style.display = "none";
    guestModal.style.display = "none";
    overlay.style.display = "none";

    menu.classList.remove("hidden");
    sidebar.classList.remove("visible");

    const userDisplay = document.getElementById("user-display");
    if (userDisplay) {
        userDisplay.innerText = username.toUpperCase();
    }
    localStorage.setItem("username", username);

    verificarAdmin(username);
    enviarNotificacion(`¡Hola ${username}! Bienvenido a la Pajaritos Hax League.`);
}

function verificarAdmin(username) {
    const admins = ["LUIXXIN", "PANTUFLA FONSECA"];
    if (admins.includes(username.toUpperCase())) {
        adminBtn.style.display = "block";
    } else {
        adminBtn.style.display = "none";
    }
}

adminBtn.onclick = () => {
    overlay.style.display = "block";
    adminModal.style.display = "block";
};

function enviarNotificacion(texto) {
    notificaciones.unshift({ 
        texto: texto, 
        leida: false, 
        fecha: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
    });
    actualizarInterfazNotis();
}

function actualizarInterfazNotis() {
    const pendientes = notificaciones.filter(n => !n.leida).length;
    if (notiCount) {
        if (pendientes > 0) {
            notiCount.innerText = pendientes;
            notiCount.classList.remove("hidden");
        } else {
            notiCount.classList.add("hidden");
        }
    }

    notiList.innerHTML = notificaciones.length === 0 
        ? '<li style="padding: 15px; color: #666; text-align: center;">Sin notificaciones</li>'
        : notificaciones.map(n => `
            <li style="padding: 12px; border-bottom: 1px solid #222; background: ${n.leida ? 'transparent' : 'rgba(0,212,255,0.05)'};">
                <div style="color: #eee; font-size: 13px;">${n.texto}</div>
                <div style="color: #555; font-size: 10px; margin-top: 4px;">${n.fecha}</div>
            </li>
        `).join('');
}

bell.onclick = (e) => {
    e.stopPropagation();
    notiDropdown.classList.toggle("hidden");
    notificaciones.forEach(n => n.leida = true);
    actualizarInterfazNotis();
};

document.addEventListener("click", () => notiDropdown.classList.add("hidden"));

document.getElementById("login-btn").onclick = () => {
    overlay.style.display = "block";
    loginModal.style.display = "block";
};

document.getElementById("register-btn").onclick = () => {
    overlay.style.display = "block";
    registerModal.style.display = "block";
};

document.getElementById("guestBtn").onclick = () => {
    overlay.style.display = "block";
    guestModal.style.display = "block";
    guestNameInput.value = "";
    guestNameInput.focus();
};

document.getElementById("btn-confirm-guest").onclick = () => {
    const nombre = guestNameInput.value.trim();
    if (nombre !== "") entrarAlSistema(nombre);
};

document.getElementById("btn-register").onclick = async () => {
    const user = regUserInput.value.trim();
    const pass = regPassInput.value.trim();
    if (!user || !pass) return alert("Completa todos los campos.");

    try {
        const res = await fetch("http://localhost:3000/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user, password: pass })
        });
        const data = await res.json();
        if (data.success) {
            alert("Usuario registrado: " + data.username);
            cerrarTodo();
        } else { alert("Error: " + data.error); }
    } catch (e) { alert("Error al conectar con el servidor."); }
};

document.getElementById("btn-login").onclick = async () => {
    const user = loginUserInput.value.trim();
    const pass = loginPassInput.value.trim();
    if (!user || !pass) return alert("Completa todos los campos.");

    try {
        const res = await fetch("http://localhost:3000/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: user, password: pass })
        });
        const data = await res.json();
        if (data.success) {
            localStorage.setItem("userId", data.id); 
            localStorage.setItem("username", data.username);
            localStorage.setItem("user_card_skin", data.skin || 'classic');
            entrarAlSistema(data.username);
            recuperarEquipo(data.id); 
        } else { alert("Error: " + data.error); }
    } catch (e) { alert("Error al conectar con el servidor."); }
};

document.getElementById("create-team-btn").onclick = () => {
    overlay.style.display = "block";
    createTeamModal.style.display = "block";
};

document.getElementById("btn-save-team").onclick = async () => {
    const name = document.getElementById("team-name").value.trim();
    const abbr = document.getElementById("team-abbr").value.trim();
    const president = document.getElementById("team-president").value.trim();
    const userId = localStorage.getItem("userId");

    if (!name || !abbr || !president) return alert("Completa todos los campos.");

    try {
        const res = await fetch("http://localhost:3000/api/create-team", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, abbr, president, userId })
        });
        const data = await res.json();
        if (data.success) {
            nombreEquipoActual = name;
            esPresidente = true;
            localStorage.setItem("user_team_name", name);
            localStorage.setItem("is_president", "true");
            localStorage.setItem("teamId", data.team.id);
            alert("¡Equipo creado con éxito!");
            document.getElementById("team-code").innerText = "Código: " + data.team.id;
        } else { alert("Error: " + data.error); }
    } catch (e) { alert("Error de red."); }
};

async function recuperarEquipo(userId) {
    if (!userId) return;
    try {
        const res = await fetch(`http://localhost:3000/api/user-team/${userId}`);
        const data = await res.json();
        if (data.success) {
            nombreEquipoActual = data.team.nombre;
            const miUser = localStorage.getItem("username");
            esPresidente = (data.team.presidente.toUpperCase() === miUser.toUpperCase());
            localStorage.setItem("user_team_name", nombreEquipoActual);
            localStorage.setItem("is_president", esPresidente);
            localStorage.setItem("teamId", data.team.id);
        }
    } catch (e) { console.error("Error recuperando club"); }
}

document.getElementById("view-team-btn").onclick = async () => {
    const teamId = localStorage.getItem("teamId");
    if (!teamId) return alert("No tienes equipo.");

    menu.classList.add("hidden");
    teamView.classList.remove("hidden");
    document.getElementById("team-name-display").innerText = nombreEquipoActual.toUpperCase();

    try {
        const res = await fetch(`http://localhost:3000/api/team/${teamId}`);
        const data = await res.json();
        if (data.success) {
            const list = document.getElementById("team-members-list");
            list.innerHTML = data.members.map(m => `
                <li style="display:flex; justify-content:space-between; padding:5px 0;">
                    <span>${m.username}</span>
                    ${esPresidente ? `<button onclick="expulsarJugador('${m.username}')" style="background:#ff4d4d; color:white; border:none; border-radius:3px; padding:2px 5px; font-size:10px;">EXPULSAR</button>` : ""}
                </li>
            `).join('');
        }
    } catch (e) { console.error("Error de carga"); }
};

function verPerfilJugador(nombre) {
    const modales = document.querySelectorAll("#player-modal");
    const overlays = document.querySelectorAll("#modal-overlay, #overlay");
    const pNames = document.querySelectorAll("#p-name");

    pNames.forEach(el => el.innerText = nombre.toUpperCase());
    document.querySelectorAll("#p-ovr").forEach(el => el.innerText = "60");
    document.querySelectorAll("#p-pj").forEach(el => el.innerText = "0");
    document.querySelectorAll("#p-gl").forEach(el => el.innerText = "0");
    document.querySelectorAll("#p-as").forEach(el => el.innerText = "0");

    const userSkin = localStorage.getItem("user_card_skin") || 'classic';
    document.querySelectorAll('.player-card').forEach(card => {
        card.className = "player-card card-skin-" + userSkin;
    });

    const miNombre = localStorage.getItem("username");
    const optGolds = document.querySelectorAll("#skin-opt-gold");
    const optIcons = document.querySelectorAll("#skin-opt-icon");

    optGolds.forEach(el => el.style.display = "none");
    optIcons.forEach(el => el.style.display = "none");

    if (miNombre && nombre.toLowerCase() === miNombre.toLowerCase()) {
        if (userSkin === 'gold') optGolds.forEach(el => el.style.display = "block");
        if (userSkin === 'icon') optIcons.forEach(el => el.style.display = "block");
    }

    modales.forEach(m => m.style.display = "flex");
    overlays.forEach(o => o.style.display = "block");
}

function cambiarSkin(skinName) {
    const currentUser = (localStorage.getItem("username") || "").toUpperCase();
    let unlocked = JSON.parse(localStorage.getItem(`unlocked_${currentUser}`)) || ["classic", "pride"];
    if (currentUser === "LUIXXIN") unlocked = ["classic", "gold", "pride", "icon"];

    if (!unlocked.includes(skinName)) return alert("❌ Skin exclusiva.");

    document.querySelectorAll('.player-card').forEach(cardElement => {
        cardElement.classList.remove('card-skin-classic', 'card-skin-gold', 'card-skin-pride', 'card-skin-icon');
        cardElement.classList.add('card-skin-' + skinName);
    });
    localStorage.setItem("user_card_skin", skinName);
}

document.getElementById("btn-send-global").onclick = () => {
    const msg = document.getElementById("admin-global-msg").value;
    if (msg) {
        enviarNotificacion(`📢 ANUNCIO: ${msg}`);
        document.getElementById("admin-global-msg").value = "";
        alert("Mensaje enviado.");
    }
};

document.getElementById("btn-gift-skin").onclick = async () => {
    const targetUser = document.getElementById("admin-target-user").value.trim();
    const selectedSkin = document.getElementById("admin-skin-select").value;
    if (!targetUser) return alert("Escribe el nombre.");

    try {
        const res = await fetch("http://localhost:3000/api/gift-skin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: targetUser, skin: selectedSkin })
        });
        const data = await res.json();
        if (data.success) {
            alert(`Skin ${selectedSkin} enviada!`);
            enviarNotificacion(`Sistema: Skin otorgada a ${targetUser}.`);
        }
    } catch (e) { alert("Error de servidor."); }
};

const cerrarTodo = () => {
    const overlays = document.querySelectorAll("#modal-overlay, #overlay");
    const modales = document.querySelectorAll(".modal, #login-modal, #register-modal, #guest-modal, #create-team-modal, #join-team-modal, #player-modal, #admin-modal");
    overlays.forEach(o => o.style.display = "none");
    modales.forEach(m => m.style.display = "none");
};

document.querySelectorAll(".modal-close, #modal-overlay, #overlay").forEach(el => el.onclick = cerrarTodo);

document.querySelectorAll(".close-session").forEach(btn => {
    btn.onclick = () => { localStorage.clear(); location.reload(); };
});

document.getElementById("openSidebar").onclick = () => sidebar.classList.toggle("visible");
document.getElementById("back-to-menu").onclick = () => {
    teamView.classList.add("hidden");
    menu.classList.remove("hidden");
};

function rotarNoticias() {
    const cards = document.querySelectorAll('.news-card');
    let actual = 0;
    if(cards.length < 2) return;
    setInterval(() => {
        cards[actual].classList.add('hidden');
        actual = (actual + 1) % cards.length;
        cards[actual].classList.remove('hidden');
    }, 5000);
}
rotarNoticias();

async function recuperarSesion() {
    const userId = localStorage.getItem("userId");
    const username = localStorage.getItem("username");
    if (userId && username) {
        entrarAlSistema(username);
        await recuperarEquipo(userId);
    }
}
recuperarSesion();