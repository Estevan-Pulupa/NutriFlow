// ===== Agenda interativa =====
function montarDatas() {
  $("datas").innerHTML = "";
  proximosDias().forEach((dia) => {
    const botao = document.createElement("button");
    const marcado = dataEscolhida && chaveData(dia) === chaveData(dataEscolhida);
    botao.className = marcado ? "marcado" : "";
    botao.setAttribute("aria-pressed", Boolean(marcado));
    botao.innerHTML = `${dia.toLocaleDateString("pt-BR", { weekday: "short" })}<strong>${doisDigitos(dia.getDate())}/${doisDigitos(dia.getMonth() + 1)}</strong>`;
    botao.addEventListener("click", () => {
      dataEscolhida = dia;
      horaEscolhida = null;
      salvar("nf_horario", null);
      montarDatas();
      montarHorarios();
    });
    $("datas").appendChild(botao);
  });
}

function montarHorarios() {
  $("horarios").innerHTML = dataEscolhida ? "" : "<p>Selecione um dia para ver os horários.</p>";
  if (dataEscolhida) {
    HORARIOS.forEach((hora) => {
      const botao = document.createElement("button");
      botao.textContent = hora;
      botao.disabled = estaOcupado(dataEscolhida, hora);
      if (botao.disabled) botao.title = "Horário ocupado";
      if (hora === horaEscolhida) botao.className = "marcado";
      botao.setAttribute("aria-pressed", hora === horaEscolhida);
      botao.addEventListener("click", () => {
        horaEscolhida = hora;
        salvar("nf_horario", { data: chaveData(dataEscolhida), hora });
        montarHorarios();
      });
      $("horarios").appendChild(botao);
    });
  }
  const texto = horaEscolhida ? `${dataExtenso(dataEscolhida)}, às ${horaEscolhida}` : "";
  $("escolha").innerHTML = texto
    ? `Selecionado: ${texto}. <a href="agendamento.html">Ir para o resumo →</a>`
    : "Nenhum horário selecionado.";
}

montarDatas();
montarHorarios();
