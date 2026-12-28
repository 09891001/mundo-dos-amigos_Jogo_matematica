# Mundo dos Amigos — prévia 3.6

O número 3.6 identifica o cache desta prévia. A base do catálogo ainda é 2.5.0. A integração inclui main dd26f47 e os 12 commits de preview-aventura-3d até a96c4af. O link público com utm_source=chatgpt.com abriu com 11 cartões. Um toque no Céu de Balões alterou o contador de 0 para 1 de 6. Essa verificação foi na produção anterior.

## Evidências locais

- node --test test/*.test.mjs — 19 de 19 aprovados. Inclui os testes de mundos, geração matemática e divisão.
- node test/mobile-release.mjs — 108 de 108 verificações de tela sem transbordamento horizontal ou exceção observada. 54 por motor, Chromium 320 × 568 e WebKit 390 × 844 em Windows. Inclui 36 cartões clássicos, quatro operações, menus, aventuras, retorno de foco, retomada dos balões, ativação e desmarcação de objetos e acerto inicial nas três novas cenas clássicas. As capturas ficam em test-results. Foram revisados mosaicos de capturas e detalhes das telas alteradas.
- node test/phase-release.mjs — 21 de 21 fases com rede desligada em Chromium. Teste orientado pelo estado interno em Mosaicos, Formas, Memória, Meu Pequeno Mundo, Peixinhos, Balões e Pomar. No Pomar, 15 rodadas com correspondência, coleta por arraste e toque, e comparação. Verifica foco no fim de cada aventura.
- node test/motion-release.mjs — 12 de 12 fases da Ilha das Estrelas em cada motor, com recarga na metade. Ilhas do Vento e Parque das Nuvens passaram em deslocamento por ponteiro, entrada de salto, pausa e retomada em ambos. Na última execução o intervalo entre quadros no percentil 95 das amostras de cinco segundos ficou abaixo de 20 ms. O relógio do navegador headless não mede a taxa entregue por uma tela de celular.
- node test/update-release.mjs — atualização de dd26f47 para o novo cache aprovada em Chromium com progresso pré-carregado, URL de campanha, música na lista de instalação e catálogo acessível sem rede. Requer histórico Git com o commit antigo.
- node test/audio-release.mjs — 690 de 690 recursos decodificados em Chromium. 686 MP3, três trilhas incorporadas e unlock.wav com 60 ms de silêncio. Nenhum pico acima de 1. Foram verificados também os níveis calculados de 12 efeitos. O navegador iniciou as três trilhas. O WebKit deste computador não disponibilizou AudioContext.
- Os scripts antigos de interface que pressupõem seis cartões na página inicial da versão 2.4 não cobrem o menu atual. Não foram contabilizados como aprovados.

## Revisão e próximos critérios de aprovação

- Trilha dos Cristais recebeu música e controles da prévia. Início e pausa exercitados. Pendem os oito portais e a calibração da câmera em aparelhos reais.
- Ilhas do Vento e Parque das Nuvens têm controles compactos e suporte a gestos. As malhas simples de Lumi, o contato dos pés com o solo e a iluminação ainda precisam de direção de arte. Faltam percursos integrais e sessões prolongadas.
- Céu de Balões tem leitura clara dos alvos e avanço automático. Verificar sobreposição durante o movimento em paisagem. Jardim dos Mosaicos e Oficina das Formas precisam de avaliação infantil de descoberta do arraste. Meu Pequeno Mundo ainda tem terrenos visualmente repetitivos. Bosque da Memória pede mais variedade de cartas.
- Lago dos Peixinhos ganhou cenário submarino. Pomar da Lumi tem três mecânicas e progressão direta. Validar distinção dos alvos e ritmo da coleta com crianças. A Ilha das Estrelas mantém respostas por portais e botões, com avanço automático.
- Catálogo de matemática. Pizzaria tem divisão manipulável. Fazenda, Piratas e Fábrica têm maçãs, moedas e robôs interativos. Tabuada, Mercado, Frações, Horas, Geometria, Problemas, Sequências e Laboratório ainda dependem de respostas por botão. Conferir cada missão, intervalo e recompensa antes de aprovar.
- Corrida da Serra, Salto da Lumi, Rali do Sol, Órbita Lunar, Recife Azul e Mapa do Tesouro passaram na abertura. As pistas compartilham muitos elementos e precisam de mais identidade e validação de colisões.
- Blocos 3D, Pintar, Desenho livre, Oficina de carros, Minha casa e Meu personagem precisam de sessões completas de criação e restauração. Meu cachorro, Fazendinha, Minha cidade, Cozinha, Parque e Hospital dos bichos precisam de validação da sequência de cuidados e variedade de animações.
- Memória, Quebra-cabeça, Mosaico mágico, Labirinto, Pares de cores e Balões abriram nos dois motores. Conferir todos os níveis, manipulação por toque e repetição sem perda de progresso.

As fontes públicas orientaram a comparação de mecânicas. Não houve sessão prática nos doze produtos. A manipulação de quantidades segue o princípio ilustrado por [DragonBox Numbers](https://www.dragonbox.com/products/numbers) e [Math Kids](https://www.rvappstudios.com/math-kids-47.html). Para aprendizagem e progressão foram consultados [MathTango](https://apps.apple.com/us/app/mathtango-math-games-for-kids/id6475483877), [Prodigy Math](https://www.prodigygame.com/main-en/prodigy-math) e [Khan Academy Kids](https://www.khanacademy.org/kids/math). As referências de criação livre foram [LEGO DUPLO World](https://duploworld.storytoys.com/apps/lego-duplo-world/), [Toca Boca World](https://play.google.com/store/apps/details?id=com.tocaboca.tocalifeworld) e [Crayola Create and Play](https://www.crayolacreateandplay.com/). Para toque, encaixe e corrida foram consultados [Balloon Pop](https://apps.apple.com/us/app/balloon-pop-baby-toddler-game/id6450674890), [Block Blast](https://apps.apple.com/us/app/block-blast/id1617391485), [Subway Surfers](https://apps.apple.com/us/story/id1453245869) e [Sonic Dash](https://apps.apple.com/us/app/sonic-dash-run/id582654048).

## Pendências de homologação

Faltam Safari em iPhone físico, escuta crítica da mixagem e sincronismo, validação com leitores de tela e crianças, medições prolongadas, todas as fases e botões, comparação determinística de recursos assistivos e verificação da nova versão no endereço oficial. Não há aprovação comercial ou autorização técnica de lançamento neste relatório.
