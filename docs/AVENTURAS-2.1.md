# Mundo dos Amigos 2.1.0

## Conteúdo e duração

A aventura principal tem 150 fases de seis desafios, totalizando 900. O botão Vamos brincar inicia ou retoma esse percurso. Os 16 jogos anteriores continuam disponíveis nos mundos; comparação de quantidades e histórias matemáticas elevam o conjunto a 18 atividades. O desafio clássico de 30 perguntas foi preservado.

A progressão começa com quantidades pequenas, introduz adição/subtração e depois grupos/divisão, sequências e desafios maiores. Cada fase respeita seu limite; o responsável pode fixar a dificuldade. A seleção evita a mesma atividade em fases consecutivas e a mesma pergunta consecutiva. Semente, alternativas, cartas, peças, contagem, repartição e pergunta atual ficam salvas. Uma resposta já premiada não recebe estrelas novamente ao reabrir.

900 resoluções a quatro a oito segundos correspondem a **60–120 minutos de matemática**, sem contar falas, transições ou recreação. É uma estimativa de conteúdo, não uma medição com crianças nem promessa de uma hora para todo usuário. O contador registra tempo ativo de resolução; pausa, aba oculta e narração da pergunta ficam fora. Não há obrigação de permanecer uma hora; sair e retomar é parte da experiência.

Após cada quatro fases completas, há um intervalo recreativo de 60 segundos, configurável. São 37 intervalos no percurso completo. Pintura, bolhas, instrumentos, animais, montagem, trem, balões e esconderijos se alternam. Avisos de início, dez segundos finais e retorno acompanham o relógio. Pausa e aba oculta interrompem a contagem; há extensão de 30 segundos e retorno antecipado.

## Brincadeiras originais

O Ateliê das Cores preenche regiões SVG de dez desenhos originais: carro, dinossauro, foguete, trem, coelho, castelo, maçã, balões, número e floresta. Dez cores têm nome falado e rótulo textual. Há desfazer, troca de desenho, persistência e botões equivalentes para cada região, utilizáveis por teclado/leitor de tela. Não exige arrastar.

A **Vila dos Amigos** possui entrada própria, vinte terrenos, oito peças, construção e exploração sem pontuação, desfazer, dia/noite e passeio musical do trem. Sua composição é preservada. Os desenhos, código e sons são originais; não há anúncios, compras ou cadastro.

## Áudio e privacidade

450 falas neurais brasileiras locais: 353 preservadas byte a byte e 97 novas. Quatorze músicas originais para contextos diferentes e 24 efeitos novos complementam os recursos anteriores. Há redução da música durante a voz, limites de simultaneidade, erro suave e opções de volumes, intensidade, movimento e estímulos. O avanço espera fala e efeito terminarem, anuncia a próxima descoberta e usa um único temporizador cancelável.

A frequência inicial do nome é alta, com opções moderada e desligada. O nome predefinido João dispõe de MP3 gerados localmente. Outros nomes só usam síntese marcada como local pelo dispositivo; sem voz local disponível, o jogo usa incentivo genérico. Nenhum nome é enviado a serviço de síntese. Modos leitor de tela e manual evitam narração automática concorrente.

## Referências consultadas em 13/12/2026

- [Math Kids](https://apps.apple.com/us/app/math-kids-add-subtract-count/id1272098657): imagem oficial inspecionada; pergunta matemática grande, agrupamento visual e poucas respostas orientaram a hierarquia da atividade.
- [Baby Games](https://apps.apple.com/us/app/baby-games-piano-baby-phone/id1455967837): imagem oficial inspecionada; botões grandes, cores diferenciadas e respostas musicais orientaram as recreações. O produto descrito é para crianças menores, portanto não prova adequação específica de 6–8 anos.
- [Toca Boca World](https://apps.apple.com/us/app/toca-boca-world-game-play/id1208138685): construção, decoração e exploração aberta inspiraram a escolha da vila. A loja indicava grande alcance geral e classificação 4+, mas não fornece popularidade exclusiva entre crianças de seis, sete e oito anos. Não foram reproduzidos seus recursos comerciais.
- [MindCraft](https://github.com/kinncj/MindCraft): projeto de construção em voxels consultado, sem incorporar código. A vila 2D com botões nativos manteve a arquitetura simples e acessível.

Essas referências não constituem recomendação de compras. A experiência usa preferências individuais, sem presumir que todas as crianças autistas desejam a mesma quantidade de estímulos.

## Verificação e limites

Resultados detalhados ficam nas suítes em `test/` e em [TESTES.md](TESTES.md). Capturas reais de navegador foram efetivamente vistas, incluindo os dez desenhos e os estados de erro, acerto, pausa, pintura e vila. Houve comparação antes/depois, correção dos balões em paisagem e compactação no telefone pequeno.

As simulações usam Chromium e WebKit em Windows, com viewports de iPhone SE, 13 Mini, 15 Pro Max e SE paisagem. Elas não reproduzem integralmente Safari, áreas seguras, teclado, instalação PWA ou áudio de um iPhone físico. Não houve sessão real com VoiceOver, NVDA, JAWS ou TalkBack. Semântica, teclado e axe-core oferecem evidências parciais, não certificação WCAG ou homologação desses leitores.

Os MP3 foram verificados tecnicamente e as transições executadas com áudio real. Não houve escuta subjetiva nem avaliação de conforto com a criança. Use os ajustes individuais e os [passos de validação física](VALIDACAO-IPHONE.md).

## Publicação

Versão 2.1.0 em pasta própria; releases anteriores permanecem intactas. Inventário de 521 recursos, hashes SHA-256 com texto normalizado para LF e atualização por service worker, preservando a chave `mundoAmigos.v2`. O download completo inclui novas vozes, desenhos e músicas para uso offline. Nenhum modelo de voz ou ferramenta de geração integra o download do jogo.
