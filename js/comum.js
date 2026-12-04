// Código usado em todas as páginas

// ===== Dados dos serviços (edite aqui para mudar textos e valores) =====
const servicos = [
  { id: 1, icone: "🩺", titulo: "Consulta Avulsa", categoria: "Consultas", modalidade: "Presencial", valor: 180,
    descricao: "Avaliação completa e orientação alimentar individual.",
    inclui: ["Duração de 60 minutos", "Análise de hábitos e histórico", "Plano alimentar inicial"] },
  { id: 2, icone: "💻", titulo: "Consulta Online", categoria: "Consultas", modalidade: "Online", valor: 150,
    descricao: "Atendimento por videochamada, de onde você estiver.",
    inclui: ["Duração de 50 minutos", "Plano alimentar em PDF", "Link enviado antes da consulta"] },
  { id: 3, icone: "📅", titulo: "Acompanhamento Trimestral", categoria: "Planos", modalidade: "Online", valor: 480,
    descricao: "Três meses de acompanhamento com retornos mensais.",
    inclui: ["3 consultas (uma por mês)", "Ajustes no plano alimentar", "Suporte por mensagem"] },
  { id: 4, icone: "🌱", titulo: "Reeducação Alimentar", categoria: "Planos", modalidade: "Presencial", valor: 620,
    descricao: "Programa para criar hábitos que duram.",
    inclui: ["4 encontros quinzenais", "Material educativo e receitas", "Metas graduais"] },
  { id: 5, icone: "🏃", titulo: "Nutrição Esportiva", categoria: "Esportiva", modalidade: "Presencial", valor: 220,
    descricao: "Estratégias para desempenho, recuperação e ganho de massa.",
    inclui: ["Duração de 60 minutos", "Plano para dias de treino e descanso", "Orientação sobre suplementação"] },
  { id: 6, icone: "⚖️", titulo: "Bioimpedância", categoria: "Avaliações", modalidade: "Presencial", valor: 90,
    descricao: "Análise da composição corporal: massa magra, gordura e água.",
    inclui: ["Duração de 20 minutos", "Relatório impresso e digital", "Explicação dos resultados"] }
];

const HORARIOS = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

// ===== Funções auxiliares =====
const $ = (id) => document.getElementById(id);
const moeda = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const doisDigitos = (n) => String(n).padStart(2, "0");
const chaveData = (d) => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
const dataExtenso = (d) => d.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });

// localStorage guarda o resumo e os horários já reservados neste navegador
function ler(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; } catch { return padrao; }
}
function salvar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* segue sem salvar */ }
}

let carrinho = ler("nf_carrinho", []);   // [{ id, qtd }]
let reservados = ler("nf_reservados", []); // ["2026-01-10 09:00"]

function aviso(texto) {
  const toast = $("toast");
  toast.textContent = texto;
  toast.classList.add("visivel");
  clearTimeout(aviso.tempo);
  aviso.tempo = setTimeout(() => toast.classList.remove("visivel"), 2500);
}

// ===== Menu no celular =====
function alternarMenu(abrir) {
  $("menu").classList.toggle("aberto", abrir);
  $("botaoMenu").setAttribute("aria-expanded", abrir);
}
$("botaoMenu").addEventListener("click", () => alternarMenu(!$("menu").classList.contains("aberto")));
$("menu").addEventListener("click", (e) => { if (e.target.closest("a")) alternarMenu(false); });

// ===== Carrinho (compartilhado entre as páginas) =====
// ignora dados antigos ou inválidos salvos no navegador
carrinho = carrinho.filter((i) => servicos.some((s) => s.id === i.id) && i.qtd > 0);

const calcularTotal = () => carrinho.reduce((soma, i) => soma + servicos.find((s) => s.id === i.id).valor * i.qtd, 0);

function salvarCarrinho() {
  salvar("nf_carrinho", carrinho);
  $("contador").textContent = carrinho.reduce((soma, i) => soma + i.qtd, 0);
}

// ===== Datas e horários =====
// Próximos 14 dias de atendimento (sem domingos)
function proximosDias() {
  const dias = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (dias.length < 14) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) dias.push(new Date(d));
  }
  return dias;
}

// Simulação: alguns horários já aparecem ocupados, de acordo com o dia
function estaOcupado(data, hora) {
  const indice = HORARIOS.indexOf(hora);
  const simulado = (data.getDate() * 3 + indice * 7) % 10 < 3;
  return simulado || reservados.includes(`${chaveData(data)} ${hora}`);
}

// Recupera o horário escolhido na página Agenda (se ainda estiver livre)
let dataEscolhida = null;
let horaEscolhida = null;
const horarioSalvo = ler("nf_horario", null);
if (horarioSalvo) {
  const dia = proximosDias().find((d) => chaveData(d) === horarioSalvo.data);
  if (dia && HORARIOS.includes(horarioSalvo.hora) && !estaOcupado(dia, horarioSalvo.hora)) {
    dataEscolhida = dia;
    horaEscolhida = horarioSalvo.hora;
  }
}

salvarCarrinho();
