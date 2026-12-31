# My Life Fitness

![My Life Fitness: treino, dieta, água, sono e hábitos em um só lugar](docs/capa.png)

App de vida fitness em português. Você responde um perfil rápido e recebe o treino da semana, a meta de calorias, o cardápio e a água do dia. Funciona no navegador, sem cadastro e sem instalar nada.

### [Abrir o app](https://llarasouzan.github.io/my-life-fitness/)

## O dia em uma barra

Treino, água, refeições e hábitos são anilhas. Cada registro enche uma delas, e a barra mostra quanto do dia já foi feito.

![Animação da barra enchendo de 0% a 100% conforme os registros do dia](docs/barra.gif)

## O que dá para fazer

### Treinar

São 8 programas, de casa sem equipamento até academia avançada, e 50 exercícios explicados. Dá para trocar o treino de qualquer dia ou montar o seu. Durante o treino, você anota as cargas e o cronômetro de descanso começa sozinho.

![Calendário de treinos da semana, com os exercícios do dia ao lado](docs/treinos.png)

### Comer

O cardápio semanal é calculado para a sua meta e gera a lista de compras. Há cinco tipos: como de tudo, vegetariana, vegana, sem leite e sem glúten. O diário tem 74 alimentos, e você pode cadastrar outros.

![Cardápio do dia com porções em gramas e modo de preparo](docs/cardapio.png)

### Acompanhar

Peso, medidas e carga de cada exercício viram gráficos. O histórico guarda todos os treinos, e os recordes de carga aparecem em uma lista.

![Gráfico de peso e registro de medidas](docs/progresso.png)

## No celular

| Hoje | Treino | Diário | Cargas |
|:---:|:---:|:---:|:---:|
| ![Tela Hoje](docs/celular-hoje.png) | ![Treino com cronômetro de descanso](docs/celular-treino.png) | ![Diário alimentar](docs/celular-diario.png) | ![Evolução das cargas](docs/celular-cargas.png) |

Para usar como aplicativo, abra o [link do app](https://llarasouzan.github.io/my-life-fitness/) no celular e, no menu do navegador, toque em **Adicionar à tela inicial**. Depois da primeira visita, ele também abre sem internet.

<details>
<summary><b>Ver o tema escuro</b></summary>

O app acompanha o tema do aparelho.

![Tela Hoje no tema escuro](docs/tema-escuro.png)

</details>

## Seus dados

Tudo fica salvo só no navegador do seu aparelho, e limpar os dados do navegador apaga o histórico. Para guardar uma cópia ou mudar de aparelho, use **Perfil > Copiar backup** e depois **Restaurar backup**.

## Rodar no computador

Baixe o repositório e abra o `index.html` no navegador.

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página |
| `app.js` | Telas, registros e gráficos |
| `data.js` | Exercícios, programas, alimentos, refeições e cálculo das metas |
| `style.css` | Visual, com temas claro e escuro |
| `sw.js` e `manifest.json` | Instalação no celular e uso sem internet |

Feito com HTML, CSS e JavaScript puros, sem dependências.

## Aviso

As metas usam a fórmula de Mifflin-St Jeor e são estimativas. O app não substitui médico, nutricionista ou profissional de educação física.

As telas mostram dados fictícios.
