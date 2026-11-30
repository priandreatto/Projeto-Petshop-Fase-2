/**
 * Script Principal - Petshop Fucinhos Felizes (Fase 2)
 * Responsável por:
 * 1. Funções temporais (relógio em tempo real e status de funcionamento da loja)
 * 2. Recursos de acessibilidade (alto contraste e ajuste de tamanho da fonte)
 * 3. Máscaras e validação interativa do formulário de cadastro/agendamento
 */

document.addEventListener("DOMContentLoaded", function () {
    iniciarRelogioEStatus();
    configurarAcessibilidade();
    configurarFormularioAgendamento();
});

/* ==========================================================================
   1. FUNÇÕES TEMPORAIS (Relógio ao vivo + Status Aberto/Fechado)
   ========================================================================== */
function iniciarRelogioEStatus() {
    const elementoDataHora = document.getElementById("data-hora-atual");
    const elementoStatus = document.getElementById("status-funcionamento");

    function atualizarTempo() {
        const agora = new Date();

        // Formata data e hora no padrão brasileiro
        const opcoesData = {
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        };
        const dataFormatada = agora.toLocaleDateString("pt-BR", opcoesData);
        const horaFormatada = agora.toLocaleTimeString("pt-BR");

        if (elementoDataHora) {
            elementoDataHora.textContent = `${dataFormatada} | ${horaFormatada}`;
        }

        // Verifica horário comercial: Segunda a Sábado, das 08h às 19h
        if (elementoStatus) {
            const diaSemana = agora.getDay(); // 0 = Domingo, 6 = Sábado
            const hora = agora.getHours();
            const estaAberto = diaSemana >= 1 && diaSemana <= 6 && hora >= 8 && hora < 19;

            if (estaAberto) {
                elementoStatus.textContent = "🟢 Loja Aberta agora (08h às 19h)";
                elementoStatus.className = "badge bg-success";
            } else {
                elementoStatus.textContent = "🔴 Loja Fechada no momento (Agende online!)";
                elementoStatus.className = "badge bg-warning text-dark";
            }
        }
    }

    // Executa imediatamente e atualiza a cada 1 segundo (função temporal)
    atualizarTempo();
    setInterval(atualizarTempo, 1000);
}

/* ==========================================================================
   2. ACESSIBILIDADE (Alto Contraste e Tamanho da Fonte)
   ========================================================================== */
function configurarAcessibilidade() {
    const btnContraste = document.getElementById("btn-alto-contraste");
    const btnAumentarFonte = document.getElementById("btn-aumentar-fonte");
    const btnResetarFonte = document.getElementById("btn-resetar-fonte");

    let tamanhoFonteAtual = 100; // Percentual base

    // Restaura preferência de alto contraste salva no navegador
    if (localStorage.getItem("altoContraste") === "true") {
        document.body.classList.add("alto-contraste");
    }

    if (btnContraste) {
        btnContraste.addEventListener("click", function () {
            document.body.classList.toggle("alto-contraste");
            const ativo = document.body.classList.contains("alto-contraste");
            localStorage.setItem("altoContraste", ativo);
        });
    }

    if (btnAumentarFonte) {
        btnAumentarFonte.addEventListener("click", function () {
            if (tamanhoFonteAtual < 130) {
                tamanhoFonteAtual += 10;
                document.documentElement.style.fontSize = tamanhoFonteAtual + "%";
            }
        });
    }

    if (btnResetarFonte) {
        btnResetarFonte.addEventListener("click", function () {
            tamanhoFonteAtual = 100;
            document.documentElement.style.fontSize = "100%";
        });
    }
}

/* ==========================================================================
   3. FORMULÁRIO DE CADASTRO E AGENDAMENTO (Máscaras + Validação + Resumo)
   ========================================================================== */
function configurarFormularioAgendamento() {
    const form = document.getElementById("formAgendamento");
    if (!form) return;

    const inputCpf = document.getElementById("cpf");
    const inputTel = document.getElementById("tel");
    const inputDataHora = document.getElementById("dataHora");
    const caixaResumo = document.getElementById("resumoAgendamento");
    const textoResumo = document.getElementById("conteudoResumo");

    // Define data/hora mínima como o momento atual para evitar agendamentos no passado
    if (inputDataHora) {
        const agora = new Date();
        agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset());
        inputDataHora.min = agora.toISOString().slice(0, 16);
    }

    // Máscara automática para CPF (000.000.000-00)
    if (inputCpf) {
        inputCpf.addEventListener("input", function (e) {
            let valor = e.target.value.replace(/\D/g, "");
            valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
            valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
            valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
            e.target.value = valor;
        });
    }

    // Máscara automática para Telefone ((00) 00000-0000)
    if (inputTel) {
        inputTel.addEventListener("input", function (e) {
            let valor = e.target.value.replace(/\D/g, "");
            valor = valor.replace(/^(\d{2})(\d)/g, "($1) $2");
            valor = valor.replace(/(\d)(\d{4})$/, "$1-$2");
            e.target.value = valor;
        });
    }

    // Intercepta o envio do formulário para validar serviços e exibir confirmação
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        // Verifica se pelo menos 1 serviço (Banho ou Tosa) foi marcado
        const servicosMarcados = Array.from(
            document.querySelectorAll('input[name="servicos"]:checked')
        ).map((cb) => cb.nextElementSibling.textContent.trim());

        if (servicosMarcados.length === 0) {
            alert("Por favor, selecione pelo menos um serviço (Banho ou Tosa) antes de finalizar.");
            return;
        }

        // Coleta os dados preenchidos para exibir o comprovante na tela
        const nomeCliente = document.getElementById("nomeCliente").value;
        const nomePet = document.getElementById("nomePet").value;
        const raca = document.getElementById("raca").value;
        const metodo = document.querySelector('input[name="metodo"]:checked').nextElementSibling.textContent.trim();
        const dataHoraValor = inputDataHora.value;
        const dataFormatada = new Date(dataHoraValor).toLocaleString("pt-BR");

        if (caixaResumo && textoResumo) {
            textoResumo.innerHTML = `
                <p class="mb-1"><strong>Tutor(a):</strong> ${nomeCliente}</p>
                <p class="mb-1"><strong>Pet:</strong> ${nomePet} (${raca})</p>
                <p class="mb-1"><strong>Serviço(s):</strong> ${servicosMarcados.join(", ")}</p>
                <p class="mb-1"><strong>Modalidade:</strong> ${metodo}</p>
                <p class="mb-0"><strong>Data e Horário Agendados:</strong> ${dataFormatada}</p>
            `;
            caixaResumo.classList.remove("d-none");
            caixaResumo.scrollIntoView({ behavior: "smooth" });
        }
    });
}
