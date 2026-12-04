// ===== Cards, filtros e modal =====
function mostrarCards(categoria) {
  $("cards").innerHTML = servicos
    .filter((s) => categoria === "Todos" || s.categoria === categoria)
    .map((s) => `
      <article class="card">
        <div class="icone" aria-hidden="true">${s.icone}</div>
        <span class="etiqueta">${s.categoria} • ${s.modalidade}</span>
        <h3>${s.titulo}</h3>
        <p>${s.descricao}</p>
        <span class="preco">${moeda(s.valor)}</span>
        <div class="card-botoes">
          <button class="botao botao-contorno" data-detalhes="${s.id}">Detalhes</button>
          <button class="botao" data-adicionar="${s.id}">Adicionar</button>
        </div>
      </article>`).join("");
}

function montarFiltros() {
  const categorias = ["Todos", ...new Set(servicos.map((s) => s.categoria))];
  $("filtros").innerHTML = categorias
    .map((c, i) => `<button class="${i === 0 ? "ativo" : ""}" data-categoria="${c}">${c}</button>`).join("");
}

$("filtros").addEventListener("click", (e) => {
  const botao = e.target.closest("button");
  if (!botao) return;
  document.querySelectorAll("#filtros button").forEach((b) => b.classList.toggle("ativo", b === botao));
  mostrarCards(botao.dataset.categoria);
});

$("cards").addEventListener("click", (e) => {
  const botao = e.target.closest("button");
  if (!botao) return;
  if (botao.dataset.adicionar) adicionar(Number(botao.dataset.adicionar));
  if (botao.dataset.detalhes) abrirModal(Number(botao.dataset.detalhes));
});

function abrirModal(id) {
  const s = servicos.find((item) => item.id === id);
  $("modalConteudo").innerHTML = `
    <div class="icone" aria-hidden="true">${s.icone}</div>
    <h2 id="modalTitulo">${s.titulo}</h2>
    <span class="etiqueta">${s.categoria} • ${s.modalidade}</span>
    <p>${s.descricao}</p>
    <ul>${s.inclui.map((i) => `<li>${i}</li>`).join("")}</ul>
    <p class="preco">${moeda(s.valor)}</p>
    <button class="botao botao-cheio" id="adicionarModal">Adicionar ao agendamento</button>`;
  $("adicionarModal").addEventListener("click", () => { adicionar(id); $("modal").close(); });
  $("modal").showModal();
}
$("fecharModal").addEventListener("click", () => $("modal").close());
$("modal").addEventListener("click", (e) => { if (e.target === $("modal")) $("modal").close(); });

// ===== Adicionar ao agendamento =====
function adicionar(id) {
  const item = carrinho.find((i) => i.id === id);
  if (item) item.qtd++;
  else carrinho.push({ id, qtd: 1 });
  salvarCarrinho();
  aviso("Serviço adicionado ao seu agendamento.");
}

montarFiltros();
mostrarCards("Todos");
