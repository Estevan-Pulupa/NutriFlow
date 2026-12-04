// ===== Resumo do agendamento =====
function atualizarResumo() {
  salvarCarrinho();

  $("resumo").innerHTML = carrinho.length === 0
    ? `<p>Seu resumo está vazio. <a href="servicos.html">Escolha um serviço</a>.</p>`
    : carrinho.map((i) => {
        const s = servicos.find((item) => item.id === i.id);
        return `
          <div class="item">
            <div><strong>${s.titulo}</strong><small>${s.modalidade} • ${moeda(s.valor)} cada</small></div>
            <div class="quantidade">
              <button data-acao="menos" data-id="${s.id}" aria-label="Diminuir quantidade de ${s.titulo}">−</button>
              <span>${i.qtd}</span>
              <button data-acao="mais" data-id="${s.id}" aria-label="Aumentar quantidade de ${s.titulo}">+</button>
            </div>
            <strong>${moeda(s.valor * i.qtd)}</strong>
            <button class="remover" data-acao="remover" data-id="${s.id}">Remover</button>
          </div>`;
      }).join("");

  $("total").textContent = moeda(calcularTotal());
  $("erroResumo").textContent = "";
  if (carrinho.length === 0) $("formulario").hidden = true;
  atualizarParcelas();
}

$("resumo").addEventListener("click", (e) => {
  const botao = e.target.closest("button");
  if (!botao) return;
  const id = Number(botao.dataset.id);
  const item = carrinho.find((i) => i.id === id);
  if (botao.dataset.acao === "mais") item.qtd++;
  if (botao.dataset.acao === "menos") item.qtd = Math.max(1, item.qtd - 1);
  if (botao.dataset.acao === "remover") carrinho = carrinho.filter((i) => i.id !== id);
  atualizarResumo();
});

// ===== Finalização e pagamento =====
$("botaoFinalizar").addEventListener("click", () => {
  if (carrinho.length === 0) return ($("erroResumo").textContent = "Adicione pelo menos um serviço.");
  if (!horaEscolhida) {
    return ($("erroResumo").innerHTML = 'Escolha a data e o horário na <a href="agenda.html">Agenda</a>.');
  }
  $("erroResumo").textContent = "";
  $("formulario").hidden = false;
  $("formulario").scrollIntoView();
});

// Máscaras: formatam o texto enquanto o usuário digita
const numeros = (v) => v.replace(/\D/g, "");
$("cpf").addEventListener("input", (e) => {
  e.target.value = numeros(e.target.value).slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
});
$("whatsapp").addEventListener("input", (e) => {
  e.target.value = numeros(e.target.value).slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
});
$("cartao").addEventListener("input", (e) => {
  e.target.value = numeros(e.target.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
});
$("validade").addEventListener("input", (e) => {
  e.target.value = numeros(e.target.value).slice(0, 4).replace(/(\d{2})(\d)/, "$1/$2");
});
$("cvv").addEventListener("input", (e) => { e.target.value = numeros(e.target.value); });

const formaPagamento = () => document.querySelector('input[name="pagamento"]:checked')?.value;

function atualizarParcelas() {
  const total = calcularTotal();
  const atual = $("parcelas").value || "1";
  $("parcelas").innerHTML = [1, 2, 3, 4, 5, 6]
    .map((n) => `<option value="${n}">${n}x de ${moeda(total / n)} sem juros</option>`).join("");
  $("parcelas").value = atual;
}

document.querySelectorAll('input[name="pagamento"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const forma = formaPagamento();
    $("areaCartao").hidden = forma === "pix";
    $("areaParcelas").hidden = forma !== "credito";
    $("areaPix").hidden = forma !== "pix";
  });
});

$("copiarPix").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("codigoPix").textContent);
    aviso("Código copiado.");
  } catch {
    aviso("Selecione o código e copie manualmente.");
  }
});

// Retorna a primeira mensagem de erro, ou "" se estiver tudo certo
function validar(d) {
  if (d.nome.split(/\s+/).length < 2) return "Informe o nome completo.";
  if (numeros(d.cpf).length !== 11) return "Informe um CPF com 11 números.";
  if (!d.whatsapp && !d.email) return "Informe um WhatsApp ou um e-mail.";
  if (d.whatsapp && numeros(d.whatsapp).length < 10) return "WhatsApp incompleto.";
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return "E-mail inválido.";
  if (!d.objetivo) return "Selecione o objetivo principal.";
  const forma = formaPagamento();
  if (!forma) return "Escolha a forma de pagamento.";
  if (forma !== "pix") {
    if (numeros($("cartao").value).length !== 16) return "O número do cartão deve ter 16 dígitos.";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test($("validade").value)) return "Validade inválida (use MM/AA).";
    const [mes, ano] = $("validade").value.split("/").map(Number);
    if (new Date(2000 + ano, mes, 1) <= new Date()) return "Cartão vencido.";
    if ($("cvv").value.length !== 3) return "O CVV deve ter 3 dígitos.";
  }
  return "";
}

$("formulario").addEventListener("submit", (e) => {
  e.preventDefault();
  const dados = {};
  ["nome", "cpf", "whatsapp", "email", "objetivo"].forEach((campo) => (dados[campo] = $(campo).value.trim()));

  let erro = validar(dados);
  if (!horaEscolhida) erro = "Escolha a data e o horário na Agenda.";
  $("erroForm").textContent = erro;
  if (erro) return;

  confirmar(dados);
});

function confirmar(dados) {
  const total = calcularTotal();
  const n = Number($("parcelas").value);
  const pagamentos = {
    debito: "Cartão de Débito",
    credito: `Cartão de Crédito em ${n}x de ${moeda(total / n)}`,
    pix: "PIX"
  };
  const linhas = [
    ["Data", dataExtenso(dataEscolhida)],
    ["Horário", horaEscolhida],
    ["Serviço(s)", carrinho.map((i) => {
      const s = servicos.find((item) => item.id === i.id);
      return `${i.qtd}x ${s.titulo} (${s.modalidade})`;
    }).join(", ")],
    ["Paciente", dados.nome],
    ["CPF", dados.cpf],
    ["Contato", [dados.whatsapp, dados.email].filter(Boolean).join(" • ")],
    ["Objetivo", dados.objetivo],
    ["Pagamento", pagamentos[formaPagamento()]],
    ["Total", moeda(total)]
  ];

  const caixa = $("comprovante");
  caixa.innerHTML = `
    <div class="check" aria-hidden="true">✓</div>
    <h3>Agendamento Confirmado com Sucesso!</h3>
    <p>Comprovante de demonstração: nenhuma cobrança foi feita.</p>
    <dl></dl>
    <button type="button" class="botao" id="imprimir">Imprimir comprovante</button>`;

  // textContent evita que o texto digitado seja interpretado como HTML
  linhas.forEach(([rotulo, valor]) => {
    const linha = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = rotulo;
    dd.textContent = valor;
    linha.append(dt, dd);
    caixa.querySelector("dl").appendChild(linha);
  });
  $("imprimir").addEventListener("click", () => window.print());

  // Bloqueia o horário reservado e limpa o processo
  reservados.push(`${chaveData(dataEscolhida)} ${horaEscolhida}`);
  salvar("nf_reservados", reservados);
  salvar("nf_horario", null);
  carrinho = [];
  horaEscolhida = null;
  $("formulario").reset();
  ["areaCartao", "areaParcelas", "areaPix"].forEach((id) => ($(id).hidden = true));
  atualizarResumo();
  mostrarHorario();

  caixa.hidden = false;
  caixa.focus({ preventScroll: true });
  caixa.scrollIntoView();
}

// ===== Início da página =====
function mostrarHorario() {
  $("resumoData").innerHTML = horaEscolhida
    ? `Primeira sessão: ${dataExtenso(dataEscolhida)}, às ${horaEscolhida}. <a href="agenda.html">Alterar</a>`
    : 'Data e horário ainda não escolhidos. <a href="agenda.html">Abrir agenda</a>';
}

mostrarHorario();
atualizarResumo();
