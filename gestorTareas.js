// Array de estudiantes y control de ID
let estudiantes = [];
let nextId = 1;
let editId = null;

// Elementos
const form = document.getElementById('formEstudiante');
const nombreInput = document.getElementById('nombre');
const matriculaInput = document.getElementById('matricula');
const carreraInput = document.getElementById('carrera');
const semestreInput = document.getElementById('semestre');
const calificacionInput = document.getElementById('calificacion');
const listaDiv = document.getElementById('listaEstudiantes');
const formMsg = document.getElementById('formMsg');
const btnCancelar = document.getElementById('btnCancelar');
const formTitle = document.getElementById('formTitle');

const searchName = document.getElementById('searchName');
const filterCarrera = document.getElementById('filterCarrera');
const filterEstado = document.getElementById('filterEstado');

const totalCount = document.getElementById('totalCount');
const aprobadosCount = document.getElementById('aprobadosCount');
const reprobadosCount = document.getElementById('reprobadosCount');
const promedioGeneral = document.getElementById('promedioGeneral');

// Inicializar
loadFromStorage();
render();

// Eventos
form.addEventListener('submit', onSubmit);
btnCancelar.addEventListener('click', resetForm);
searchName.addEventListener('input', render);
filterCarrera.addEventListener('change', render);
filterEstado.addEventListener('change', render);
listaDiv.addEventListener('click', onListClick);

// Funciones
function onSubmit(e){
    e.preventDefault();
    clearMsg();
    const nombre = nombreInput.value.trim();
    const matricula = matriculaInput.value.trim();
    const carrera = carreraInput.value;
    const semestre = Number(semestreInput.value);
    const calificacion = Number(calificacionInput.value);

    // Validaciones
    if (!nombre || !matricula || !carrera || !semestreInput.value || !calificacionInput.value) {
        return showMsg('Todos los campos son obligatorios.');
    }
    if (semestre < 1 || semestre > 12) return showMsg('Semestre debe estar entre 1 y 12.');
    if (isNaN(calificacion) || calificacion < 0 || calificacion > 100) return showMsg('Calificación debe estar entre 0 y 100.');

    // Matrícula única
    const duplicate = estudiantes.some(s => s.matricula.toLowerCase() === matricula.toLowerCase() && s.id !== editId);
    if (duplicate) return showMsg('La matrícula ya existe.');

    const estado = calificacion >= 60 ? 'aprobado' : 'reprobado';
    const fechaRegistro = new Date().toLocaleDateString();

    if (editId) {
        // editar
        const idx = estudiantes.findIndex(s => s.id === editId);
        if (idx !== -1) {
            estudiantes[idx] = {
                ...estudiantes[idx],
                nombre, matricula, carrera, semestre, calificacion, estado
            };
            editId = null;
        }
    } else {
        // crear
        estudiantes.push({
            id: nextId++,
            nombre, matricula, carrera, semestre, calificacion,
            estado, fechaRegistro
        });
    }

    saveToStorage();
    resetForm();
    render();
}

function onListClick(e){
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    if (action === 'edit') loadForEdit(id);
    if (action === 'delete') removeEstudiante(id);
}

function loadForEdit(id){
    const s = estudiantes.find(x => x.id === id);
    if (!s) return;
    editId = id;
    nombreInput.value = s.nombre;
    matriculaInput.value = s.matricula;
    carreraInput.value = s.carrera;
    semestreInput.value = s.semestre;
    calificacionInput.value = s.calificacion;
    formTitle.textContent = 'Editar estudiante';
}

function removeEstudiante(id){
    if (!confirm('¿Eliminar este estudiante?')) return;
    estudiantes = estudiantes.filter(s => s.id !== id);
    saveToStorage();
    render();
}

function resetForm(){
    form.reset();
    editId = null;
    formTitle.textContent = 'Agregar estudiante';
    clearMsg();
}

function render(){
    const q = searchName.value.trim().toLowerCase();
    const carreraFilter = filterCarrera.value;
    const estadoFilter = filterEstado.value;

    const filtered = estudiantes.filter(s => {
        if (q && !s.nombre.toLowerCase().includes(q)) return false;
        if (carreraFilter && s.carrera !== carreraFilter) return false;
        if (estadoFilter && s.estado !== estadoFilter) return false;
        return true;
    });

    // Render cards
    listaDiv.innerHTML = filtered.map(s => cardHTML(s)).join('') || '<p>No hay estudiantes.</p>';

    // Estadísticas (sobre todos los estudiantes)
    const total = estudiantes.length;
    const aprobados = estudiantes.filter(s => s.estado === 'aprobado').length;
    const reprobados = estudiantes.filter(s => s.estado === 'reprobado').length;
    const promedio = total ? (estudiantes.reduce((a,b)=>a+b.calificacion,0)/total).toFixed(2) : 0;

    totalCount.textContent = total;
    aprobadosCount.textContent = aprobados;
    reprobadosCount.textContent = reprobados;
    promedioGeneral.textContent = promedio;
}

function cardHTML(s){
    return `
    <div class="card">
        <div class="meta">${s.carrera} • Sem ${s.semestre} • ${s.fechaRegistro}</div>
        <div class="nombre"><strong>${escapeHtml(s.nombre)}</strong></div>
        <div class="meta">Matrícula: ${escapeHtml(s.matricula)}</div>
        <div>Calificación: <span class="estado ${s.estado}">${s.calificacion} (${s.estado})</span></div>
        <div class="actions">
            <button data-action="edit" data-id="${s.id}">Editar</button>
            <button data-action="delete" data-id="${s.id}">Eliminar</button>
        </div>
    </div>`;
}

function showMsg(txt){
    formMsg.textContent = txt;
}

function clearMsg(){
    formMsg.textContent = '';
}

function saveToStorage(){
    localStorage.setItem('estudiantes', JSON.stringify({estudiantes,nextId}));
}

function loadFromStorage(){
    const raw = localStorage.getItem('estudiantes');
    if (!raw) return;
    try{
        const parsed = JSON.parse(raw);
        estudiantes = parsed.estudiantes || [];
        nextId = parsed.nextId || (estudiantes.reduce((a,b)=>Math.max(a,b.id),0)+1) || 1;
    }catch(e){
        console.error(e);
    }
}

function escapeHtml(str){
    return String(str)
        .replaceAll('&','&amp;')
        .replaceAll('<','&lt;')
        .replaceAll('>','&gt;')
        .replaceAll('"','&quot;')
        .replaceAll("'",'&#39;');
}