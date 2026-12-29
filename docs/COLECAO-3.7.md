# Coleção 3.7 — revisão de jogabilidade

A versão de cache 3.7.0 contém 16 jogos acessíveis diretamente pela tela inicial. Foram mantidos os 11 jogos diretos e refeitas cinco atividades da lista antiga. Os quatro atalhos de operações passaram a ter jogos próprios. A página clássica permanece disponível no histórico e por endereço direto, sem ligação na tela principal. Não houve remoção de progresso.

## Alterações e evidências por jogo

| Jogo | Mudança principal | Partida automatizada por motor |
|---|---|---|
| Trilha dos Cristais | Pista, luz, cauda e cache de progresso. Rótulos dos portais separados. | Oito portais, retorno no quarto após recarga e verificação de sobreposição. |
| Ilhas do Vento | Passos da Lumi, ilhas com vegetação, salto com pequena tolerância na borda e antes de pousar. | Três percursos com saltos comandados na borda, pausa e retomada. |
| Parque das Nuvens | Continuidade da pista, céu, movimento e resposta ao primeiro toque. | Três percursos, mudança de faixa, salto, pausa e retomada. |
| Céu de Balões | Céu ilustrado, partículas e gesto contínuo. | Três fases. Gesto atravessando três alvos e retomada após recarga. |
| Jardim dos Mosaicos | Blocos com relevo e encaixe na fileira pelo espaço livre. | Três fases e arraste até a segunda célula de uma lacuna. |
| Oficina das Formas | Bancada ilustrada, encaixe e mudança de critério no terceiro nível. | Três fases e arraste da peça até o cesto. |
| Meu Pequeno Mundo | Peças ilustradas, terreno, salvamento individual do jardim por fase. | Três jardins, construção por toque e arraste, recuperação após recarga. |
| Bosque da Memória | Cartas com personagens e cenário de floresta. | Três fases e formação de um par por toque. |
| Lago dos Peixinhos | Ilustrações distintas, pistas de cor e forma, animação e partículas. | Três fases, totalizando 21 capturas. |
| Ilha das Estrelas | Portais acionáveis, ilha tropical e deslocamento animado. | Doze etapas com recarga após a sexta. Teste adicional de toque no portal. |
| Pomar da Lumi | Identificação, colheita e comparação na mesma aventura. | Três fases com cinco rodadas cada, incluindo arraste e tentativas incorretas. |
| Fazenda da Soma | Juntar maçãs às que já estão no cesto. | Nove rodadas em três fases. |
| Piratas da Subtração | Guardar moedas e ver quantas restam na praia. | Nove rodadas em três fases. |
| Fábrica da Multiplicação | Montar grupos de robôs nas caixas. | Nove rodadas em três fases. |
| Pizzaria da Divisão | Repartir fatias entre os pratos. | Nove rodadas em três fases. |
| Trem das Sequências | Completar o trem com o próximo vagão. | Nove rodadas em três fases, com uma tentativa incorreta antes do acerto. |

## Execução

- Código avaliado em d62948c. Testes Node em test/*.test.mjs com 27 de 27 aprovados.
- Os scripts phase-release, missions-release, routes-release e motion-release em test/ percorreram os 16 jogos em Chromium e WebKit no Windows. São 62 etapas por motor incluindo cada portal da Trilha e cada etapa da Ilha. As rodadas internas são parte dessas etapas. A suíte usa comandos programados e, em parte, o estado da simulação para resolver as fases.
- gestures-release verificou os dois motores e 14 atividades internas também em paisagem de 568 × 320. mobile-release fez 118 verificações de apresentação e navegação em duas configurações, incluindo páginas antigas que não estão mais na lista pública. As capturas ficam em test-results, fora do repositório. A revisão visual por amostragem incluiu a tela inicial, as partidas e os estados intermediários.
- update-release verificou a migração local desde dd26f47. O Chromium reabriu offline com o progresso salvo. A execução das 21 fases de phase-release em Chromium foi offline. Em WebKit essa suíte rodou online.
- audio-release decodificou os 690 recursos esperados no Chromium, com 689 sinais audíveis em potencial e um WAV silencioso de desbloqueio. Foram verificadas as estatísticas de 12 efeitos e a inicialização das três trilhas. O WebKit para Windows utilizado não oferece AudioContext.
- As imagens lumi-toys e lumi-pieces são ilustrações originais geradas para o projeto. Os recursos antigos continuam no repositório para compatibilidade.

## Limites

Os resultados não demonstram equivalência comercial com outros produtos. Continuam pendentes avaliação do público infantil, escuta em dispositivo, Safari em iPhone físico, leitores de tela, desempenho em uso prolongado e cobertura de todas as combinações de controles e interrupções. Nenhum teste automatizado é apresentado como partida humana.
