const CLAVE_STORAGE = 'dramastudio_proyectos_v1';
let proyectos = JSON.parse(localStorage.getItem(CLAVE_STORAGE) || '[]');
let proyectoActualId = null;
let escenaSeleccionadaIndex = 0;

const $ = (id) => document.getElementById(id);

function guardar() {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(proyectos));
}

function renderProyectos() {
  const lista = $('lista-proyectos');
  lista.innerHTML = '';

  if (proyectos.length === 0) {
    lista.innerHTML = '<p>Aún no tienes dramas creados. Pulsa "+ Nuevo Drama" para empezar.</p>';
    return;
  }

  proyectos.forEach((proy) => {
    const duracionTotal = proy.escenas.length * 10;
    const card = document.createElement('div');
    card.className = 'card-proyecto';
    card.innerHTML = `
      <h3>${proy.titulo || 'Drama sin título'}</h3>
      <p>${proy.escenas.length} escenas · ${duracionTotal}s</p>
    `;
    card.onclick = () => abrirProyecto(proy.id);
    lista.appendChild(card);
  });
}

function abrirProyecto(id) {
  proyectoActualId = id;
  escenaSeleccionadaIndex = 0;
  $('vista-proyectos').classList.add('oculto');
  $('vista-editor').classList.remove('oculto');
  renderEditor();
}

function renderEditor() {
  const proy = proyectos.find((p) => p.id === proyectoActualId);
  if (!proy) return;

  $('titulo-proyecto').value = proy.titulo;
  $('contador-tiempo').textContent = `${proy.escenas.length * 10}s total`;

  const listaEscenas = $('lista-escenas');
  listaEscenas.innerHTML = '';

  proy.escenas.forEach((esc, idx) => {
    const div = document.createElement('div');
    div.className = 'card-escena';
    div.innerHTML = `
      <strong>Escena ${idx + 1} (10s)</strong>
      <input type="text" placeholder="Personaje / Plano (ej. Primer plano - Clara)" value="${esc.plano || ''}" data-campo="plano" data-idx="${idx}" />
      <textarea rows="2" placeholder="Acción visual de 10 segundos..." data-campo="accion" data-idx="${idx}">${esc.accion || ''}</textarea>
      <input type="text" placeholder="Diálogo o subtítulo..." value="${esc.dialogo || ''}" data-campo="dialogo" data-idx="${idx}" />
    `;
    div.onclick = () => {
      escenaSeleccionadaIndex = idx;
      actualizarPreview();
    };
    listaEscenas.appendChild(div);
  });

  listaEscenas.querySelectorAll('input, textarea').forEach((campo) => {
    campo.oninput = (e) => {
      const idx = Number(e.target.dataset.idx);
      const prop = e.target.dataset.campo;
      proy.escenas[idx][prop] = e.target.value;
      guardar();
      if (idx === escenaSeleccionadaIndex) actualizarPreview();
    };
  });

  actualizarPreview();
}

function actualizarPreview() {
  const proy = proyectos.find((p) => p.id === proyectoActualId);
  const esc = proy?.escenas[escenaSeleccionadaIndex];

  if (!esc) {
    $('prev-numero').textContent = 'Sin escena';
    $('prev-accion').textContent = 'Añade una escena de 10s para previsualizar.';
    $('prev-dialogo').textContent = '"..."';
    return;
  }

  $('prev-numero').textContent = `Escena ${escenaSeleccionadaIndex + 1} · 10s ${esc.plano ? '· ' + esc.plano : ''}`;
  $('prev-accion').textContent = esc.accion || 'Describe la acción de esta escena...';
  $('prev-dialogo').textContent = esc.dialogo ? `"${esc.dialogo}"` : '"Sin diálogo"';
}

$('btn-nuevo-drama').onclick = () => {
  const nuevo = {
    id: Date.now().toString(),
    titulo: `Drama #${proyectos.length + 1}`,
    escenas: [{ plano: 'Plano medio', accion: 'Apertura del conflicto', dialogo: '' }]
  };
  proyectos.unshift(nuevo);
  guardar();
  abrirProyecto(nuevo.id);
};

$('btn-volver').onclick = () => {
  $('vista-editor').classList.add('oculto');
  $('vista-proyectos').classList.remove('oculto');
  renderProyectos();
};

$('titulo-proyecto').oninput = (e) => {
  const proy = proyectos.find((p) => p.id === proyectoActualId);
  if (proy) {
    proy.titulo = e.target.value;
    guardar();
  }
};

$('btn-agregar-escena').onclick = () => {
  const proy = proyectos.find((p) => p.id === proyectoActualId);
  if (!proy) return;
  proy.escenas.push({ plano: '', accion: '', dialogo: '' });
  escenaSeleccionadaIndex = proy.escenas.length - 1;
  guardar();
  renderEditor();
};

renderProyectos();
