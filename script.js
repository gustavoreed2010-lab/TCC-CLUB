/* =========================================
   CLUB DA BARBA
   SISTEMA PRINCIPAL
   Integração com Supabase
========================================= */


/* =========================================
   1. CONFIGURAÇÕES
========================================= */

const CFG = {
  whatsapp: "5500000000000",
  instagram: "clubedabarba2025filial",
  endereco: "Bairro Santa Isabel, Viamão - RS",
  abertura: 9,
  fechamento: 20,
  intervalo: 40,
  diasFuncionamento: [1, 2, 3, 4, 5, 6]
};

const CHAVE_RESERVAS = "clubBarbaReservas";
const CHAVE_FEEDBACKS = "clubBarbaFeedbacks";

const banco = window.supabaseClient;


/* =========================================
   2. EQUIPE
========================================= */

const equipe = [
  {
    nome: "Roger Bento",
    imagem: "./roger.jpg",
    especialidade: "cabelos afro"
  },
  {
    nome: "Anderson da Silva Alves",
    imagem: "./andy.jpg",
    especialidade: "cortes com tesoura"
  },
  {
    nome: "Nicolas de Oliveira",
    imagem: "./nicolas.jpg",
    especialidade: "pigmentação"
  }
];

const equipeGrade = document.getElementById("equipeGrade");

equipeGrade.innerHTML = equipe.map(barbeiro => `
  <article class="card-barbeiro">
    <img src="${barbeiro.imagem}" alt="${barbeiro.nome}">

    <div class="info-barbeiro">
      <h3>${barbeiro.nome}</h3>
      <p>${barbeiro.especialidade}</p>
    </div>
  </article>
`).join("");

/* =========================================
   3. SERVIÇOS
========================================= */

const servicos = [
  { nome: "Corte adulto", duracao: 40, preco: 40 },
  { nome: "Corte infantil", duracao: 40, preco: 40 },
  { nome: "Barba", duracao: 40, preco: 40 },
  { nome: "Corte + Barba", duracao: 80, preco: 80 },
  { nome: "Sobrancelha", duracao: 20, preco: 20 },
  { nome: "Pigmentação", duracao: 40, preco: 40 },
  { nome: "Plano mensal", duracao: 40, preco: null }
];


/* =========================================
   3.1. EXIBIR SERVIÇOS NO SITE
========================================= */

function renderizarServicos() {
  const tabela = document.getElementById("tabela");

  if (!tabela) return;

  tabela.innerHTML = servicos.map(servico => `
    <article class="servico-card">
      <div>
        <h3>${escaparHTML(servico.nome)}</h3>
        <p>${servico.duracao} minutos</p>
      </div>

      <strong class="servico-preco">
        ${
          servico.preco !== null
            ? `R$ ${servico.preco.toFixed(2).replace(".", ",")}`
            : "Sob consulta"
        }
      </strong>
    </article>
  `).join("");
}

renderizarServicos();

/* =========================================
   4. ELEMENTOS
========================================= */

const $ = (seletor) => document.querySelector(seletor);

const form = $("#form");
const barbeiroSelect = $("#barbeiro");
const servicoSelect = $("#servico");
const dataInput = $("#data");
const horasSelect = $("#horas");

const nomeInput = $("#nome");
const telefoneInput = $("#tel");
const observacoesInput = $("#observacoes");

const erro = $("#erro");

const secaoConfirmacao = $("#ok");
const resumoAgendamento = $("#resumoAgendamento");
const pagamentoSelect = $("#pagamento");

const finalizarAgendamento = $("#finalizarAgendamento");
const voltarEdicao = $("#voltarEdicao");

const secaoSucesso = $("#sucesso");
const mensagemSucesso = $("#mensagemSucesso");

const enviarWhats = $("#enviarWhats");
const novoAgendamento = $("#novo");
const cancelarUltimo = $("#cancelarUltimo");

const meusAgendamentosSec = $("#meusAgendamentosSec");
const listaAgendamentos = $("#listaAgendamentos");

const formFeedback = $("#formFeedback");
const notaFeedback = $("#nota");
const comentarioFeedback = $("#comentario");
const nomeFeedback = $("#nomeFeedback");
const erroFeedback = $("#erroFeedback");
const semFeedback = $("#semFeedback");
const listaFeedbacks = $("#listaFeedbacks");


/* =========================================
   5. VARIÁVEIS
========================================= */

let agendamentoTemporario = null;
let ultimoAgendamento = null;
let horariosOcupados = [];
let solicitacaoHorarios = 0;
let horarioSelecionado = "";

/* =========================================
   6. ARMAZENAMENTO LOCAL
========================================= */

function carregarDados(chave) {
  try {
    const dados = JSON.parse(localStorage.getItem(chave));

    return Array.isArray(dados) ? dados : [];

  } catch (erro) {
    console.error("Erro ao carregar dados:", erro);
    return [];
  }
}

function salvarDados(chave, dados) {
  try {
    localStorage.setItem(chave, JSON.stringify(dados));
    return true;

  } catch (erro) {
    console.error("Erro ao salvar dados:", erro);
    return false;
  }
}


/* =========================================
   7. FUNÇÕES AUXILIARES
========================================= */

function mostrarErro(mensagem) {
  if (!erro) return;

  erro.textContent = mensagem;
  erro.style.display = "block";
}

function limparErro() {
  if (!erro) return;

  erro.textContent = "";
  erro.style.display = "none";
}

function obterDuracao(servico) {
  const encontrado = servicos.find(
    item => item.nome === servico
  );

  return encontrado ? encontrado.duracao : 40;
}

function converterHorarioEmMinutos(horario) {
  const [hora, minuto] = horario.split(":").map(Number);

  return hora * 60 + minuto;
}

function formatarData(data) {
  if (!data) return "";

  const partes = data.split("-");

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function dataLocal() {
  const agora = new Date();

  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function horarioPassado(data, horario) {
  if (data !== dataLocal()) return false;

  const [hora, minuto] = horario.split(":").map(Number);

  const agora = new Date();

  const minutosAtuais =
    agora.getHours() * 60 + agora.getMinutes();

  return hora * 60 + minuto <= minutosAtuais;
}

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


/* =========================================
   8. VERIFICAR CONEXÃO
========================================= */

if (!banco) {
  console.error("Supabase não conectado.");
}


/* =========================================
   9. CONSULTAR HORÁRIOS NO SUPABASE
========================================= */

async function consultarHorariosOcupados(profissional, data) {
  if (!banco) {
    throw new Error("Supabase não conectado.");
  }

  const { data: resultado, error } = await banco.rpc(
    "consultar_horarios_ocupados",
    {
      p_barbeiro: profissional,
      p_data: data
    }
  );

  if (error) {
    console.error("Erro ao consultar horários:", error);
    throw error;
  }

  return resultado || [];
}


/* =========================================
   10. VERIFICAR CONFLITOS
========================================= */

function existeConflitoLocal(
  profissional,
  data,
  horario,
  duracao
) {
  const reservas = carregarDados(CHAVE_RESERVAS);

  const inicioNovo = converterHorarioEmMinutos(horario);
  const fimNovo = inicioNovo + duracao;

  return reservas.some(reserva => {
    if (
      reserva.status === "cancelado" ||
      reserva.barbeiro !== profissional ||
      reserva.data !== data
    ) {
      return false;
    }

    const inicioExistente =
      converterHorarioEmMinutos(reserva.horario);

    const fimExistente =
      inicioExistente + obterDuracao(reserva.servico);

    return (
      inicioNovo < fimExistente &&
      fimNovo > inicioExistente
    );
  });
}

function existeConflitoRemoto(
  horario,
  servico,
  ocupados
) {
  const inicioNovo = converterHorarioEmMinutos(horario);
  const fimNovo = inicioNovo + obterDuracao(servico);

  return ocupados.some(reserva => {
    const inicioExistente =
      converterHorarioEmMinutos(reserva.horario);

    const fimExistente =
      inicioExistente + obterDuracao(reserva.servico);

    return (
      inicioNovo < fimExistente &&
      fimNovo > inicioExistente
    );
  });
}


/* =========================================
   11. GERAR HORÁRIOS
========================================= */

function gerarHorarios() {
  const horarios = [];
  const duracao = obterDuracao(servicoSelect.value);

  const inicio = CFG.abertura * 60;
  const fechamento = CFG.fechamento * 60;

  for (
    let minutos = inicio;
    minutos + duracao <= fechamento;
    minutos += CFG.intervalo
  ) {
    const hora = Math.floor(minutos / 60);
    const minuto = minutos % 60;

  
   horarios.push(
    `${String(hora).padStart(2, "0")}:${String(minuto).padStart(2, "0")}`
);
  }

  return horarios;
}



/* =========================================
   12. ATUALIZAR HORÁRIOS
========================================= */

async function atualizarHorarios() {
  if (!horasSelect) return;

  horarioSelecionado = "";

  const profissional = barbeiroSelect?.value;
  const data = dataInput?.value;
  const servico = servicoSelect?.value;

  horasSelect.innerHTML = "";

  const mensagem = document.createElement("p");
  mensagem.className = "dica";

  if (!profissional || !data || !servico) {
    mensagem.textContent =
      "Escolha o barbeiro, o serviço e a data para consultar os horários.";
    horasSelect.appendChild(mensagem);
    return;
  }

  const dataSelecionada = new Date(data + "T12:00:00");

  if (!CFG.diasFuncionamento.includes(dataSelecionada.getDay())) {
    mensagem.textContent = "Não funcionamos neste dia.";
    horasSelect.appendChild(mensagem);
    return;
  }

  if (data < dataLocal()) {
    mensagem.textContent = "Escolha uma data futura.";
    horasSelect.appendChild(mensagem);
    return;
  }

  const numeroSolicitacao = ++solicitacaoHorarios;

  mensagem.textContent = "Carregando horários...";
  horasSelect.appendChild(mensagem);

  try {
    const ocupados = await consultarHorariosOcupados(
      profissional,
      data
    );

    if (numeroSolicitacao !== solicitacaoHorarios) return;

    horariosOcupados = ocupados;

    horasSelect.innerHTML = "";

    let quantidadeDisponivel = 0;

    gerarHorarios().forEach(horario => {
      const botao = document.createElement("button");

      botao.type = "button";
      botao.className = "hora";
      botao.textContent = horario;

      const conflitoRemoto = existeConflitoRemoto(
        horario,
        servico,
        ocupados
      );

      const conflitoLocal = existeConflitoLocal(
        profissional,
        data,
        horario,
        obterDuracao(servico)
      );

      const passado = horarioPassado(data, horario);

      if (conflitoRemoto || conflitoLocal || passado) {
        botao.disabled = true;
        botao.classList.add("indisponivel");

        botao.title = passado
          ? "Horário já passou"
          : "Horário ocupado";

      } else {
        quantidadeDisponivel++;

        botao.addEventListener("click", () => {
          horarioSelecionado = horario;

          document.querySelectorAll("#horas .hora").forEach(item => {
            item.classList.remove("selecionado");
            item.setAttribute("aria-pressed", "false");
          });

          botao.classList.add("selecionado");
          botao.setAttribute("aria-pressed", "true");
        });
      }

      botao.setAttribute("aria-pressed", "false");
      horasSelect.appendChild(botao);
    });

    if (quantidadeDisponivel === 0) {
      horasSelect.innerHTML = "";

      mensagem.textContent = "Nenhum horário disponível.";
      horasSelect.appendChild(mensagem);
    }

  } catch (erroConsulta) {
    console.error("Erro ao atualizar horários:", erroConsulta);

    horasSelect.innerHTML = "";

    mensagem.textContent =
      "Não foi possível consultar os horários. Tente novamente.";

    horasSelect.appendChild(mensagem);
  }
}

/* =========================================
   12.5. PREENCHER PROFISSIONAIS E SERVIÇOS
========================================= */

function preencherProfissionais() {
  if (!barbeiroSelect) return;

  barbeiroSelect.innerHTML =
    '<option value="">Selecione um profissional</option>';

  equipe.forEach(profissional => {
    const opcao = document.createElement("option");

    opcao.value = profissional.nome;
    opcao.textContent = profissional.nome;

    barbeiroSelect.appendChild(opcao);
  });
}

function preencherServicos() {
  if (!servicoSelect) return;

  servicoSelect.innerHTML =
    '<option value="">Selecione um serviço</option>';

  servicos.forEach(servico => {
    const opcao = document.createElement("option");

    opcao.value = servico.nome;
    opcao.textContent =
      `${servico.nome} — ${servico.duracao} min`;

    servicoSelect.appendChild(opcao);
  });
}

preencherProfissionais();
preencherServicos();

/* =========================================
   13. EVENTOS DOS CAMPOS
========================================= */

barbeiroSelect?.addEventListener(
  "change",
  atualizarHorarios
);

servicoSelect?.addEventListener(
  "change",
  atualizarHorarios
);

dataInput?.addEventListener(
  "change",
  atualizarHorarios
);


/* =========================================
   14. CONFIGURAR DATA MÍNIMA
========================================= */

if (dataInput) {
  dataInput.min = dataLocal();
}


/* =========================================
   15. VALIDAR TELEFONE
========================================= */

function telefoneValido(telefone) {
  const numeros = telefone.replace(/\D/g, "");

  return numeros.length >= 10 && numeros.length <= 13;
}


/* =========================================
   16. PREFERÊNCIAS
========================================= */

function obterPreferencias() {
  return Array.from(
    document.querySelectorAll(
      'input[name="preferencia"]:checked'
    )
  ).map(item => item.value);
}


/* =========================================
   17. ENVIAR FORMULÁRIO
========================================= */

form?.addEventListener("submit", async evento => {
  evento.preventDefault();

  limparErro();

  const nome = nomeInput.value.trim();
  const telefone = telefoneInput.value.trim();

  const profissional = barbeiroSelect.value;
  const servico = servicoSelect.value;
  const data = dataInput.value;
  const horario = horarioSelecionado;

  if (
    !nome ||
    !telefone ||
    !profissional ||
    !servico ||
    !data ||
    !horario
  ) {
    mostrarErro("Preencha todos os campos obrigatórios.");
    return;
  }

  if (!telefoneValido(telefone)) {
    mostrarErro("Informe um telefone válido.");
    return;
  }

  if (data < dataLocal()) {
    mostrarErro("Escolha uma data futura.");
    return;
  }

  const dataSelecionada = new Date(data + "T12:00:00");

  if (!CFG.diasFuncionamento.includes(dataSelecionada.getDay())) {
    mostrarErro("A barbearia não funciona neste dia.");
    return;
  }

  const botao = form.querySelector('[type="submit"]');

  if (botao) botao.disabled = true;

  try {
    const ocupados = await consultarHorariosOcupados(
      profissional,
      data
    );

    const conflitoRemoto = existeConflitoRemoto(
      horario,
      servico,
      ocupados
    );

    const conflitoLocal = existeConflitoLocal(
      profissional,
      data,
      horario,
      obterDuracao(servico)
    );

    if (conflitoRemoto || conflitoLocal) {
      mostrarErro(
        "Esse horário acabou de ser ocupado. Escolha outro."
      );

      await atualizarHorarios();
      return;
    }

    agendamentoTemporario = {
      id: Date.now(),
      nome,
      telefone,
      barbeiro: profissional,
      servico,
      data,
      horario,
      preferencias: obterPreferencias(),
      observacoes: observacoesInput?.value.trim() || ""
    };

    if (resumoAgendamento) {
      resumoAgendamento.innerHTML = `
        <p><strong>Cliente:</strong> ${escaparHTML(nome)}</p>
        <p><strong>Telefone:</strong> ${escaparHTML(telefone)}</p>
        <p><strong>Barbeiro:</strong> ${escaparHTML(profissional)}</p>
        <p><strong>Serviço:</strong> ${escaparHTML(servico)}</p>
        <p><strong>Data:</strong> ${formatarData(data)}</p>
        <p><strong>Horário:</strong> ${escaparHTML(horario)}</p>
      `;
    }

    if (form) form.hidden = true;
    if (secaoConfirmacao) secaoConfirmacao.hidden = false;

  } catch (erroConsulta) {
    console.error(erroConsulta);

    mostrarErro(
      "Não foi possível verificar os horários. Tente novamente."
    );

  } finally {
    if (botao) botao.disabled = false;
  }
});


/* =========================================
   18. VOLTAR PARA EDIÇÃO
========================================= */

voltarEdicao?.addEventListener("click", () => {
  if (secaoConfirmacao) secaoConfirmacao.hidden = true;
  if (form) form.hidden = false;
});


/* =========================================
   19. SALVAR NO SUPABASE
========================================= */

async function salvarAgendamentoSupabase(reserva) {
  if (!banco) {
    console.error("Supabase não conectado.");
    return false;
  }

  const { error } = await banco
    .from("agendamentos")
    .insert({
      id: reserva.id,
      nome: reserva.nome,
      telefone: reserva.telefone,
      barbeiro: reserva.barbeiro,
      servico: reserva.servico,
      data: reserva.data,
      horario: reserva.horario,
      pagamento: reserva.pagamento,
      preferencias: Array.isArray(reserva.preferencias)
        ? reserva.preferencias.join(", ")
        : reserva.preferencias || "",
      observacoes: reserva.observacoes || "",
      status: "confirmado",
      criado_em: new Date().toISOString()
    });

  if (error) {
    console.error("Erro ao salvar agendamento:", error);
    return false;
  }

  return true;
}


/* =========================================
   20. FINALIZAR AGENDAMENTO
========================================= */

finalizarAgendamento?.addEventListener("click", async () => {
  if (!agendamentoTemporario) return;

  limparErro();

  const pagamento = pagamentoSelect?.value;

  if (!pagamento) {
    alert("Escolha uma forma de pagamento para continuar.");
    pagamentoSelect?.focus();
    return;
  }

  finalizarAgendamento.disabled = true;

  const textoOriginal = finalizarAgendamento.textContent;

  finalizarAgendamento.textContent = "Salvando...";

  try {
    const reserva = {
      ...agendamentoTemporario,
      pagamento,
      status: "confirmado"
    };

    // Verifica novamente antes de salvar.
    const ocupados = await consultarHorariosOcupados(
      reserva.barbeiro,
      reserva.data
    );

    const conflito = existeConflitoRemoto(
      reserva.horario,
      reserva.servico,
      ocupados
    );

    if (conflito) {
      alert(
        "Esse horário foi ocupado por outra pessoa. Escolha outro horário."
      );

      if (secaoConfirmacao) secaoConfirmacao.hidden = true;
      if (form) form.hidden = false;

      await atualizarHorarios();
      return;
    }

    const salvou = await salvarAgendamentoSupabase(reserva);

    if (!salvou) {
      alert(
        "Não foi possível salvar seu agendamento. Tente novamente."
      );

      return;
    }

    const reservas = carregarDados(CHAVE_RESERVAS);

    reservas.push(reserva);

    salvarDados(CHAVE_RESERVAS, reservas);

    ultimoAgendamento = reserva;

    if (secaoConfirmacao) secaoConfirmacao.hidden = true;
    if (secaoSucesso) secaoSucesso.hidden = false;

    if (mensagemSucesso) {
      mensagemSucesso.textContent =
        "Seu horário foi solicitado com sucesso!";
    }

    renderizarAgendamentos();

    form?.reset();

    agendamentoTemporario = null;

    if (form) form.hidden = true;

    await atualizarHorarios();

  } catch (erroFinalizacao) {
    console.error(erroFinalizacao);

    alert(
      "Ocorreu um erro ao finalizar o agendamento. Tente novamente."
    );

  } finally {
    finalizarAgendamento.disabled = false;
    finalizarAgendamento.textContent = textoOriginal;
  }
});


/* =========================================
   21. WHATSAPP
========================================= */

enviarWhats?.addEventListener("click", () => {
  const reserva = ultimoAgendamento;

  if (!reserva) return;

  const mensagem = [
    "Olá! Acabei de realizar um agendamento no Club da Barba.",
    "",
    `Nome: ${reserva.nome}`,
    `Barbeiro: ${reserva.barbeiro}`,
    `Serviço: ${reserva.servico}`,
    `Data: ${formatarData(reserva.data)}`,
    `Horário: ${reserva.horario}`,
    `Pagamento: ${reserva.pagamento}`
  ].join("\n");

  const url =
    `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(mensagem)}`;

  window.open(url, "_blank");
});


/* =========================================
   22. NOVO AGENDAMENTO
========================================= */

novoAgendamento?.addEventListener("click", () => {
  if (secaoSucesso) secaoSucesso.hidden = true;
  if (form) form.hidden = false;

  form?.reset();

  ultimoAgendamento = null;
  agendamentoTemporario = null;

  atualizarHorarios();
});


/* =========================================
   23. CANCELAMENTO LOCAL DO ÚLTIMO
========================================= */

cancelarUltimo?.addEventListener("click", () => {
  alert(
    "Para garantir que o cancelamento seja sincronizado com o painel, solicite o cancelamento pelo atendimento da barbearia."
  );
});


/* =========================================
   24. LISTA DE AGENDAMENTOS LOCAIS
========================================= */

function renderizarAgendamentos() {
  if (!listaAgendamentos) return;

  const reservas = carregarDados(CHAVE_RESERVAS);

  const ativas = reservas.filter(
    item => item.status !== "cancelado"
  );

  if (ativas.length === 0) {
    listaAgendamentos.innerHTML =
      "<p>Você ainda não possui agendamentos neste dispositivo.</p>";

    return;
  }

  listaAgendamentos.innerHTML = ativas.map(reserva => `
    <article class="agendamento-cliente">
      <p><strong>Barbeiro:</strong> ${escaparHTML(reserva.barbeiro)}</p>
      <p><strong>Serviço:</strong> ${escaparHTML(reserva.servico)}</p>
      <p><strong>Data:</strong> ${formatarData(reserva.data)}</p>
      <p><strong>Horário:</strong> ${escaparHTML(reserva.horario)}</p>
      <p><strong>Status:</strong> ${escaparHTML(reserva.status)}</p>
    </article>
  `).join("");
}


/* =========================================
   25. FEEDBACK
========================================= */

function renderizarFeedbacks() {
  if (!listaFeedbacks) return;

  const feedbacks = carregarDados(CHAVE_FEEDBACKS);

  if (semFeedback) {
    semFeedback.hidden = feedbacks.length > 0;
  }

  listaFeedbacks.innerHTML = feedbacks.map(item => `
    <article class="feedback-item">
      <strong>${escaparHTML(item.nome)}</strong>
      <p>${"★".repeat(Number(item.nota) || 0)}</p>
      <p>${escaparHTML(item.comentario)}</p>
    </article>
  `).join("");
}

formFeedback?.addEventListener("submit", evento => {
  evento.preventDefault();

  if (erroFeedback) {
    erroFeedback.textContent = "";
  }

  const nome = nomeFeedback?.value.trim();
  const nota = Number(notaFeedback?.value);
  const comentario = comentarioFeedback?.value.trim();

  if (!nome || !nota || !comentario) {
    if (erroFeedback) {
      erroFeedback.textContent =
        "Preencha todos os campos do feedback.";
    }

    return;
  }

  if (nota < 1 || nota > 5) {
    if (erroFeedback) {
      erroFeedback.textContent =
        "Escolha uma nota entre 1 e 5.";
    }

    return;
  }

  const feedbacks = carregarDados(CHAVE_FEEDBACKS);

  feedbacks.unshift({
    nome,
    nota,
    comentario,
    data: new Date().toISOString()
  });

  salvarDados(CHAVE_FEEDBACKS, feedbacks);

  formFeedback.reset();

  renderizarFeedbacks();

  alert("Obrigado por compartilhar sua experiência!");
});


/* =========================================
   26. ACESSIBILIDADE
========================================= */

const abrirAcessibilidade = $("#abrirAcessibilidade");
const painelAcessibilidade = $("#painelAcessibilidade");
const fecharAcessibilidade = $("#fecharAcessibilidade");

abrirAcessibilidade?.addEventListener("click", () => {
  if (painelAcessibilidade) {
    painelAcessibilidade.hidden = false;
  }
});

fecharAcessibilidade?.addEventListener("click", () => {
  if (painelAcessibilidade) {
    painelAcessibilidade.hidden = true;
  }
});


/* =========================================
   27. INICIALIZAÇÃO
========================================= */

renderizarAgendamentos();
renderizarFeedbacks();

if (horasSelect) {
  atualizarHorarios();
}

console.log("Club da Barba: sistema iniciado.");

