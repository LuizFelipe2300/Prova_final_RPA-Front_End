const API_URL = "http://127.0.0.1:8000";

const form = document.getElementById("pessoaForm");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const listEl = document.getElementById("lista");
const emptyState = document.getElementById("emptyState");
const template = document.getElementById("pessoaTemplate");
const totalCount = document.getElementById("totalCount");
const apiStatus = document.getElementById("apiStatus");
const lastSync = document.getElementById("lastSync");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");
const apiUrl = document.getElementById("apiUrl");

const state = {
  pessoas: [],
  editingId: null,
};

apiUrl.textContent = API_URL;

const normalizeDoenca = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const lower = value.trim().toLowerCase();
    if (["sim", "true", "1", "yes"].includes(lower)) return true;
    if (["nao", "não", "false", "0", "no"].includes(lower)) return false;
  }
  return value;
};

const formatDoenca = (value) => {
  const normalized = normalizeDoenca(value);
  if (normalized === true) return "Doença prévia: Sim";
  if (normalized === false) return "Doença prévia: Não";
  if (normalized === null || normalized === undefined || normalized === "") {
    return "Doença prévia: Não informado";
  }
  return `Doença prévia: ${normalized}`;
};

const setStatus = (online, message) => {
  apiStatus.classList.toggle("offline", !online);
  apiStatus.textContent = message;
};

const updateLastSync = () => {
  const now = new Date();
  const formatted = now.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
  lastSync.textContent = formatted;
};

const setFormMode = (editing) => {
  submitBtn.textContent = editing ? "Salvar alterações" : "Cadastrar";
  cancelBtn.hidden = !editing;
};

const resetForm = () => {
  form.reset();
  state.editingId = null;
  setFormMode(false);
};

const fetchPessoas = async () => {
  try {
    setStatus(true, "Conectando a API...");
    const response = await fetch(`${API_URL}/pessoas`);
    if (!response.ok) {
      throw new Error(`Erro ${response.status}`);
    }
    const data = await response.json();
    state.pessoas = Array.isArray(data) ? data : [];
    setStatus(true, "API online");
    updateLastSync();
    renderPessoas();
  } catch (error) {
    console.error(error);
    setStatus(false, "API offline. Verifique se est� rodando.");
  }
};

const renderPessoas = () => {
  const query = searchInput.value.trim().toLowerCase();
  const pessoas = state.pessoas.filter((pessoa) =>
    pessoa.nome.toLowerCase().includes(query)
  );

  listEl.innerHTML = "";
  if (pessoas.length === 0) {
    emptyState.hidden = false;
    totalCount.textContent = state.pessoas.length;
    return;
  }

  emptyState.hidden = true;
  totalCount.textContent = state.pessoas.length;

  pessoas.forEach((pessoa, index) => {
    const node = template.content.cloneNode(true);
    const item = node.querySelector(".list-item");
    item.style.animationDelay = `${index * 0.05}s`;

    node.querySelector('[data-field="nome"]').textContent = pessoa.nome;
    node.querySelector('[data-field="idade"]').textContent = `Idade: ${pessoa.idade}`;
    node.querySelector('[data-field="doenca"]').textContent = formatDoenca(pessoa.doenca_previa);

    node.querySelector('[data-action="edit"]').addEventListener("click", () => {
      fillForm(pessoa);
    });

    node.querySelector('[data-action="delete"]').addEventListener("click", () => {
      removerPessoa(pessoa.id);
    });

    listEl.appendChild(node);
  });
};

const fillForm = (pessoa) => {
  form.nome.value = pessoa.nome ?? "";
  form.idade.value = pessoa.idade ?? "";
  form.doenca_previa.checked = normalizeDoenca(pessoa.doenca_previa) === true;
  state.editingId = pessoa.id;
  setFormMode(true);
  form.scrollIntoView({ behavior: "smooth", block: "start" });
};

const criarPessoa = async (payload) => {
  const response = await fetch(`${API_URL}/pessoas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Erro ao criar: ${response.status}`);
  }

  return response.json();
};

const atualizarPessoa = async (id, payload) => {
  const response = await fetch(`${API_URL}/pessoas/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Erro ao atualizar: ${response.status}`);
  }

  return response.json();
};

const removerPessoa = async (id) => {
  const confirmar = window.confirm("Deseja remover este cadastro?");
  if (!confirmar) return;

  try {
    const response = await fetch(`${API_URL}/pessoas/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error(`Erro ao remover: ${response.status}`);
    }
    state.pessoas = state.pessoas.filter((pessoa) => pessoa.id !== id);
    renderPessoas();
  } catch (error) {
    console.error(error);
    alert("N�o foi poss�vel remover o cadastro.");
  }
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitBtn.disabled = true;

  const payload = {
    nome: form.nome.value.trim(),
    idade: Number(form.idade.value),
    doenca_previa: form.doenca_previa.checked ? "Sim" : "Não",
  };

  try {
    if (state.editingId) {
      const updated = await atualizarPessoa(state.editingId, payload);
      state.pessoas = state.pessoas.map((pessoa) =>
        pessoa.id === state.editingId ? updated : pessoa
      );
    } else {
      const created = await criarPessoa(payload);
      state.pessoas = [created, ...state.pessoas];
    }

    resetForm();
    renderPessoas();
  } catch (error) {
    console.error(error);
    alert("Erro ao salvar. Verifique a API e tente novamente.");
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener("click", () => {
  resetForm();
});

searchInput.addEventListener("input", () => {
  renderPessoas();
});

refreshBtn.addEventListener("click", () => {
  fetchPessoas();
});

fetchPessoas();
