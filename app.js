    let tareas = JSON.parse(localStorage.getItem("tareas")) || [];
    let filtroActual = "todas";
    let tareaEditandoId = null;

    // Elementos del DOM
    const inputTitulo = document.getElementById("input-titulo");
    const inputDescripcion = document.getElementById("input-descripcion");
    const inputFecha = document.getElementById("input-fecha");
    const inputPrioridad = document.getElementById("input-prioridad");
    const btnAñadir = document.getElementById("btn-añadir");
    const listaTareas = document.getElementById("lista-tareas");
    const modal = document.getElementById("modal");
    const editTitulo = document.getElementById("edit-titulo");
    const editDescripcion = document.getElementById("edit-descripcion");
    const editFecha = document.getElementById("edit-fecha");
    const editPrioridad = document.getElementById("edit-prioridad");

    // Guardar en localStorage
    function guardarTareas() {
    localStorage.setItem("tareas", JSON.stringify(tareas));
    }

    // Generar ID único
    function generarId() {
    return Date.now().toString();
    }

    // Calcular tiempo restante
    function calcularTiempo(fecha) {
    if (!fecha) return null;
    const ahora = new Date();
    const limite = new Date(fecha);
    const diff = limite - ahora;

    if (diff < 0) return { texto: "⚠️ Vencida", clase: "vencida" };

    const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (dias > 0) return { texto: `⏰ ${dias}d ${horas}h restantes`, clase: "" };
    if (horas > 0)
        return { texto: `⏰ ${horas}h ${minutos}m restantes`, clase: "urgente" };
    return { texto: `⚠️ ${minutos}m restantes`, clase: "urgente" };
    }

    // Actualizar estadísticas
    function actualizarStats() {
    const total = tareas.length;
    const completadas = tareas.filter((t) => t.completada).length;
    document.getElementById("total").textContent = `${total} tareas`;
    document.getElementById("completadas").textContent =
        `${completadas} completadas`;
    }

    // Renderizar tareas
    function renderizarTareas() {
    let tareasFiltradas = tareas;

    if (filtroActual === "pendientes") {
        tareasFiltradas = tareas.filter((t) => !t.completada);
    } else if (filtroActual === "completadas") {
        tareasFiltradas = tareas.filter((t) => t.completada);
    }

    if (tareasFiltradas.length === 0) {
        listaTareas.innerHTML =
        '<p class="sin-tareas">No hay tareas aquí todavía 🎉</p>';
        actualizarStats();
        return;
    }

    listaTareas.innerHTML = tareasFiltradas
        .map((tarea) => {
        const tiempo = calcularTiempo(tarea.fecha);
        return `
            <div class="tarea ${tarea.completada ? "completada" : ""}" id="tarea-${tarea.id}">
                <div class="tarea-header">
                <div class="tarea-check ${tarea.completada ? "checked" : ""}" onclick="toggleCompletada('${tarea.id}')"></div>
                <span class="tarea-titulo">${tarea.titulo}</span>
                <span class="prioridad ${tarea.prioridad}">${tarea.prioridad}</span>
                </div>
                ${tarea.descripcion ? `<p class="tarea-descripcion">${tarea.descripcion}</p>` : ""}
                <div class="tarea-footer">
                ${tiempo ? `<span class="tarea-tiempo ${tiempo.clase}">${tiempo.texto}</span>` : "<span></span>"}
                <div class="tarea-acciones">
                    <button class="btn-editar" onclick="abrirModal('${tarea.id}')">
                    <i class="fas fa-pen"></i> Editar
                    </button>
                    <button class="btn-eliminar" onclick="eliminarTarea('${tarea.id}')">
                    <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
                </div>
            </div>
            `;
        })
        .join("");

    actualizarStats();
    }

    // Añadir tarea
    btnAñadir.addEventListener("click", () => {
    const titulo = inputTitulo.value.trim();
    if (!titulo) {
        inputTitulo.style.borderColor = "#ff4d4d";
        setTimeout(() => (inputTitulo.style.borderColor = "#2a2a4a"), 2000);
        return;
    }

    const tarea = {
        id: generarId(),
        titulo,
        descripcion: inputDescripcion.value.trim(),
        fecha: inputFecha.value,
        prioridad: inputPrioridad.value,
        completada: false,
        creadaEn: new Date().toISOString(),
    };

    tareas.unshift(tarea);
    guardarTareas();
    renderizarTareas();

    inputTitulo.value = "";
    inputDescripcion.value = "";
    inputFecha.value = "";
    inputPrioridad.value = "media";
    });

    // Completar tarea
    function toggleCompletada(id) {
    tareas = tareas.map((t) =>
        t.id === id ? { ...t, completada: !t.completada } : t,
    );
    guardarTareas();
    renderizarTareas();
    }

    // Eliminar tarea
    function eliminarTarea(id) {
    tareas = tareas.filter((t) => t.id !== id);
    guardarTareas();
    renderizarTareas();
    }

    // Abrir modal editar
    function abrirModal(id) {
    const tarea = tareas.find((t) => t.id === id);
    tareaEditandoId = id;
    editTitulo.value = tarea.titulo;
    editDescripcion.value = tarea.descripcion;
    editFecha.value = tarea.fecha;
    editPrioridad.value = tarea.prioridad;
    modal.classList.add("activo");
    }

    // Guardar edición
    document.getElementById("btn-guardar-edit").addEventListener("click", () => {
    const titulo = editTitulo.value.trim();
    if (!titulo) return;

    tareas = tareas.map((t) =>
        t.id === tareaEditandoId
        ? {
            ...t,
            titulo,
            descripcion: editDescripcion.value.trim(),
            fecha: editFecha.value,
            prioridad: editPrioridad.value,
            }
        : t,
    );

    guardarTareas();
    renderizarTareas();
    modal.classList.remove("activo");
    tareaEditandoId = null;
    });

    // Cancelar edición
    document.getElementById("btn-cancelar").addEventListener("click", () => {
    modal.classList.remove("activo");
    tareaEditandoId = null;
    });

    // Filtros
    document.querySelectorAll(".filtro").forEach((btn) => {
    btn.addEventListener("click", () => {
        document
        .querySelectorAll(".filtro")
        .forEach((b) => b.classList.remove("activo"));
        btn.classList.add("activo");
        filtroActual = btn.dataset.filtro;
        renderizarTareas();
    });
    });

    // Actualizar tiempos cada minuto
    setInterval(renderizarTareas, 60000);

    // Iniciar
    renderizarTareas();
