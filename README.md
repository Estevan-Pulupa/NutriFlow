# NutriFlow

Plataforma de atendimento e agendamento (projeto da disciplina de Criação de Sites).
HTML5, CSS3 e JavaScript puro, sem bibliotecas.

## Como abrir no VS Code
1. Extraia o .zip.
2. No VS Code: Arquivo > Abrir Pasta > `nutriflow`.
3. Instale a extensão **Live Server**, clique com o botão direito em `index.html` (recomendado, pois as páginas compartilham dados) e escolha **Open with Live Server**.
   (Também funciona com duplo clique no `index.html`.)

## Páginas
- `index.html` – Início
- `sobre.html` – Sobre a nutricionista
- `servicos.html` – Serviços e planos (com modal de detalhes)
- `agenda.html` – Escolha de data e horário
- `agendamento.html` – Resumo, dados, pagamento e comprovante

## Arquivos de apoio
- `css/style.css` – estilos de todas as páginas
- `js/comum.js` – dados dos serviços, menu e funções compartilhadas
- `js/servicos.js`, `js/agenda.js`, `js/agendamento.js` – código de cada página
- `img/` – logo e ilustrações

As escolhas passam de uma página para outra pelo `localStorage` do navegador.

## Como personalizar
- Nome e CRN: o topo e o rodapé se repetem em cada `.html` (no VS Code, use Ctrl+Shift+H para trocar em todos)
- Serviços e valores: lista `servicos` no início de `js/comum.js`
- Cores: bloco `:root` no início de `css/style.css`
- Foto: coloque em `img/` e troque `img/nutricionista.svg` no `sobre.html`

## O que é simulado
- Pagamento e código PIX não são reais. Use só dados fictícios.
- Os horários ocupados são gerados pelo código; reservas ficam salvas apenas no navegador.
- O CPF é conferido só pela quantidade de números.
- A data e o horário escolhidos valem para a primeira sessão.
- Para zerar as reservas, limpe os dados do site no navegador.
