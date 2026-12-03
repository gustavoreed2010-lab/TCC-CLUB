/* =========================================
   CLUB DA BARBA
   PAINEL ADMINISTRATIVO
========================================= */

const bancoAdmin = window.supabaseClient;

/* =========================================
   ELEMENTOS
========================================= */

const loginAdmin = document.getElementById("loginAdmin");
const painelAdmin = document.getElementById("painelAdmin");

const formLogin = document.getElementById("formLogin");
const emailAdmin = document.getElementById("emailAdmin");
const senhaAdmin = document.getElementById("senhaAdmin");
const erroLogin = document.getElementById("erroLogin");

const btnEntrar = document.getElementById("btnEntrar");
const btnSair = document.getElementById("btnSair");
const btnAtualizar = document.getElementById("btnAtualizar");

const totalAgendamentos = document.getElementById("totalAgendamentos");
const totalConfirmados = document.getElementById("totalConfirmados");
const totalPendentes = document.getElementById("totalPendentes");
const totalCancelados = document.getElementById("totalCancelados");

const buscaAgendamentos = document.getElementById("buscaAgendamentos");
const filtroStatus = document.getElementById("filtroStatus");

const mensagemCarregamento = document.getElementById(
  "mensagemCarregamento"
);

const listaAgendamentos = document.getElementById(
  "listaAgendamentos"
);

let agendamentosAdmin = [];

/* =========================================
   VERIFICAR CONEXÃO
========================================= */

if (!bancoAdmin) {
  erroLogin.textContent =
    "Não foi possível conectar ao Supabase. Confira o arquivo supabase.js.";
}

/* =========================================
   FUNÇÕES AUXILIARES
========================================= */

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caractere => {
    const mapa = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return mapa[caractere];
  });
}

function formatarData(data) {
  if (!data) return "-";

  const partes = String(data).split("-");

  if (partes.length !== 3) return data;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function mostrarMensagem(texto, tipo = "") {
  mensagemCarregamento.textContent = texto;
  mensagemCarregamento.className = "mensagem " + tipo;
}

/* =========================================
   MOSTRAR E ESCONDER PAINEL
========================================= */

function mostrarPainel() {
  loginAdmin.hidden = true;
  painelAdmin.hidden = false;
}

function mostrarLogin() {
  painelAdmin.hidden = true;
  loginAdmin.hidden = false;
}

/* =========================================
   VERIFICAR ADMINISTRADOR
========================================= */

async function verificarAdministrador() {
  if (!bancoAdmin) return;

  const { data, error } = await bancoAdmin.auth.getSession();

  if (error || !data.session) {
    mostrarLogin();
    return;
  }

  const usuario = data.session.user;

  if (usuario.app_metadata?.role !== "admin") {
    await bancoAdmin.auth.signOut();

    mostrarLogin();

    erroLogin.textContent =
      "Este usuário não tem permissão para acessar o painel.";

    return;
  }

  mostrarPainel();
  await carregarAgendamentos();
}

/* =========================================
   LOGIN
========================================= */

formLogin.addEventListener("submit", async evento => {
  evento.preventDefault();

  if (!bancoAdmin) {
    erroLogin.textContent = "Supabase não conectado.";
    return;
  }

  erroLogin.textContent = "";
  btnEntrar.disabled = true;
  btnEntrar.textContent = "Entrando...";

  const email = emailAdmin.value.trim();
  const senha = senhaAdmin.value;

  try {
    const { data, error } = await bancoAdmin.auth.signInWithPassword({
      email,
      password: senha
    });

    if (error) {
      throw error;
    }

    if (data.user?.app_metadata?.role !== "admin") {
      await bancoAdmin.auth.signOut();

      throw new Error(
        "Usuário sem permissão de administrador."
      );
    }

    senhaAdmin.value = "";

    mostrarPainel();
    await carregarAgendamentos();

  } catch (erro) {
    erroLogin.textContent =
      erro.message || "Não foi possível realizar o login.";

  } finally {
    btnEntrar.disabled = false;
    btnEntrar.textContent = "Entrar no painel";
  }
});

/* =========================================
   CARREGAR AGENDAMENTOS
========================================= */

async function carregarAgendamentos() {
  mostrarMensagem("Carregando agendamentos...");

  listaAgendamentos.innerHTML = `
    <tr>
      <td colspan="9">Carregando...</td>
    </tr>
  `;

  try {
    const { data, error } = await bancoAdmin
      .from("agendamentos")
      .select("*")
      .order("data", { ascending: true })
      .order("horario", { ascending: true });

    if (error) {
      throw error;
    }

    agendamentosAdmin = data || [];

    atualizarResumo();
    renderizarAgendamentos();

    mostrarMensagem(
      `${agendamentosAdmin.length} agendamento(s) encontrado(s).`,
      "sucesso"
    );

  } catch (erro) {
    console.error("Erro ao carregar agendamentos:", erro);

    mostrarMensagem(
      "Erro ao carregar os agendamentos: " + erro.message,
      "erro"
    );

    listaAgendamentos.innerHTML = `
      <tr>
        <td colspan="9">
          Não foi possível carregar os agendamentos.
        </td>
      </tr>
    `;
  }
}

/* =========================================
   ATUALIZAR INDICADORES
========================================= */

function atualizarResumo() {
  totalAgendamentos.textContent = agendamentosAdmin.length;

  totalConfirmados.textContent =
    agendamentosAdmin.filter(
      item => item.status === "confirmado"
    ).length;

  totalPendentes.textContent =
    agendamentosAdmin.filter(
      item => item.status === "pendente"
    ).length;

  totalCancelados.textContent =
    agendamentosAdmin.filter(
      item => item.status === "cancelado"
    ).length;
}

/* =========================================
   RENDERIZAR AGENDAMENTOS
========================================= */

function renderizarAgendamentos() {
  const busca = buscaAgendamentos.value
    .trim()
    .toLowerCase();

  const statusSelecionado = filtroStatus.value;

  const filtrados = agendamentosAdmin.filter(item => {
    const texto = [
      item.nome,
      item.telefone,
      item.barbeiro,
      item.servico
    ].join(" ").toLowerCase();

    const correspondeBusca = texto.includes(busca);

    const correspondeStatus =
      statusSelecionado === "todos" ||
      item.status === statusSelecionado;

    return correspondeBusca && correspondeStatus;
  });

  if (filtrados.length === 0) {
    listaAgendamentos.innerHTML = `
      <tr>
        <td colspan="9">
          Nenhum agendamento encontrado.
        </td>
      </tr>
    `;

    return;
  }

  listaAgendamentos.innerHTML = filtrados.map(item => {
    const status = item.status || "pendente";

    const classeStatus = {
      confirmado: "status-confirmado",
      pendente: "status-pendente",
      cancelado: "status-cancelado"
    }[status] || "status-pendente";

    const acoes = status === "cancelado"
      ? `
        <button
          class="btn-excluir"
          data-action="excluir"
          data-id="${escaparHTML(item.id)}"
          type="button"
        >
          Excluir
        </button>
      `
      : `
        <button
          class="btn-cancelar"
          data-action="cancelar"
          data-id="${escaparHTML(item.id)}"
          type="button"
        >
          Cancelar
        </button>
      `;

    return `
      <tr>
        <td>${escaparHTML(item.nome)}</td>
        <td>${escaparHTML(item.telefone)}</td>
        <td>${escaparHTML(item.barbeiro)}</td>
        <td>${escaparHTML(item.servico)}</td>
        <td>${formatarData(item.data)}</td>
        <td>${escaparHTML(item.horario)}</td>
        <td>${escaparHTML(item.pagamento || "-")}</td>
        <td>
          <span class="status ${classeStatus}">
            ${escaparHTML(status)}
          </span>
        </td>
        <td>
          <div class="acoes">
            <button
              type="button"
              data-action="detalhes"
              data-id="${escaparHTML(item.id)}"
            >
              Detalhes
            </button>
            ${acoes}
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

/* =========================================
   DETALHES DO AGENDAMENTO
========================================= */

function mostrarDetalhes(id) {
  const item = agendamentosAdmin.find(
    reserva => String(reserva.id) === String(id)
  );

  if (!item) return;

  const detalhes = [
    `Cliente: ${item.nome}`,
    `Telefone: ${item.telefone}`,
    `Barbeiro: ${item.barbeiro}`,
    `Serviço: ${item.servico}`,
    `Data: ${formatarData(item.data)}`,
    `Horário: ${item.horario}`,
    `Pagamento: ${item.pagamento || "-"}`,
    `Preferências: ${item.preferencias || "-"}`,
    `Observações: ${item.observacoes || "-"}`,
    `Status: ${item.status}`
  ].join("\n");

  alert(detalhes);
}

/* =========================================
   CANCELAR AGENDAMENTO
========================================= */

async function cancelarAgendamentoAdmin(id) {
  const confirmar = confirm(
    "Deseja realmente cancelar este agendamento?"
  );

  if (!confirmar) return;

  try {
    const { error } = await bancoAdmin
      .from("agendamentos")
      .update({
        status: "cancelado",
        cancelado_em: new Date().toISOString()
      })
      .eq("id", id);

    if (error) throw error;

    alert("Agendamento cancelado com sucesso!");

    await carregarAgendamentos();

  } catch (erro) {
    console.error(erro);

    alert(
      "Não foi possível cancelar o agendamento: " +
      erro.message
    );
  }
}

/* =========================================
   EXCLUIR AGENDAMENTO CANCELADO
========================================= */

async function excluirAgendamentoAdmin(id) {
  const item = agendamentosAdmin.find(
    reserva => String(reserva.id) === String(id)
  );

  if (!item || item.status !== "cancelado") {
    alert("Somente agendamentos cancelados podem ser excluídos.");
    return;
  }

  const confirmar = confirm(
    "Deseja excluir definitivamente este agendamento?"
  );

  if (!confirmar) return;

  try {
    const { error } = await bancoAdmin
      .from("agendamentos")
      .delete()
      .eq("id", id);

    if (error) throw error;

    alert("Agendamento excluído com sucesso!");

    await carregarAgendamentos();

  } catch (erro) {
    console.error(erro);

    alert(
      "Não foi possível excluir: " + erro.message
    );
  }
}

/* =========================================
   AÇÕES DA TABELA
========================================= */

listaAgendamentos.addEventListener("click", async evento => {
  const botao = evento.target.closest("button[data-action]");

  if (!botao) return;

  const acao = botao.dataset.action;
  const id = botao.dataset.id;

  if (acao === "detalhes") {
    mostrarDetalhes(id);
  }

  if (acao === "cancelar") {
    await cancelarAgendamentoAdmin(id);
  }

  if (acao === "excluir") {
    await excluirAgendamentoAdmin(id);
  }
});

/* =========================================
   FILTROS E ATUALIZAÇÃO
========================================= */

buscaAgendamentos.addEventListener(
  "input",
  renderizarAgendamentos
);

filtroStatus.addEventListener(
  "change",
  renderizarAgendamentos
);

btnAtualizar.addEventListener("click", async () => {
  btnAtualizar.disabled = true;

  await carregarAgendamentos();

  btnAtualizar.disabled = false;
});

/* =========================================
   SAIR
========================================= */

btnSair.addEventListener("click", async () => {
  const confirmar = confirm(
    "Deseja sair do painel administrativo?"
  );

  if (!confirmar) return;

  await bancoAdmin.auth.signOut();

  agendamentosAdmin = [];

  mostrarLogin();
});

/* =========================================
   INICIAR PAINEL
========================================= */

verificarAdministrador();