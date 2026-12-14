# Interface infantil simplificada — 2.4.0

A mudança segue as preferências concretas do responsável para esta criança: menos leitura, figuras que mostrem a brincadeira, nomes curtos e nenhuma tela de documentação no caminho. Não se presume que todas as crianças autistas tenham as mesmas necessidades, nem se declara validação clínica da interface.

## O que mudou

Seis cartões estáveis: Blocos, Bichinho, Memória, Pintar, Parque e Casinha. Os desenhos diferenciam a ação: peças com pinos, animal com potinho, duas cartas iguais, papagaio com pincel, personagem com estrela e casa. Um toque entra na atividade. A área Números tem quatro entradas diretas: Somar, Tirar, Multiplicar e Dividir. Saiu a camada intermediária de mundos e de escolha de jogo matemático na navegação principal.

Uma única ação Brincar/Continuar mostra a imagem da atividade a retomar. Selecionar um personagem pode iniciar o percurso de 150 fases ou continuar sua posição; trocar a brincadeira preserva as descobertas acumuladas. Cartas, peças, pinturas, perfil, fotos, estrelas e conquistas continuam salvos. Operações matemáticas não são afetadas pelos acertos em personagens.

Foram retirados Como brincar, Como jogar, tutoriais, botões de dica e as longas introduções da home. Dentro da atividade ficam o nome do jogo, a ação visual, Menu e Pausa. A pausa mostra o personagem e duas escolhas: Continuar ou Menu. As frases automáticas são curtas e faladas. Não há controles de mudo ou repetição de áudio.

Pintar começa com desenhos grandes e nome curto: Casa, Papagaio, Carro, Dino, Foguete, Castelo, Maçã, Balões e Árvore. Escolher abre a pintura; cores e partes reagem e falam. Desenhos volta à galeria. Pintar partes conserva a alternativa nativa de teclado/leitor de tela, sem explicação técnica sobre acessibilidade no fluxo infantil.

Recordes, importação/exportação, instalação e informações técnicas ficam na área Adultos. A coleção continua acessível pela estrela. A Casinha usa cachorro e carrinho no lugar das peças antigas de coelho e trem, migrando as posições existentes.

## Referências de organização, sem cópia de recursos

- [GCompris — interface oficial](https://gcompris.net/docbook/stable6/en/user-interface.html): catálogo de atividades por ícones e acesso por clique. A imagem oficial do menu foi efetivamente inspecionada; aproveitou-se a ideia de representar a ação pela figura, reduzindo as opções em relação à referência.
- [RV AppStudios — catálogo oficial](https://www.rvappstudios.com/presskit.pdf): referência de gêneros clássicos como pares, cores e quebra-cabeças. As imagens de Math Kids e Baby Games consultadas na etapa anterior também orientaram a hierarquia visual.

Os SVG, personagens e código desta interface são originais. Não foi copiado código AGPL de GCompris nem arte comercial da RV AppStudios. A referência não comprova preferência ou usabilidade para toda criança de sete anos.

## Evidências e limites

Testes em Chromium e WebKit com SE 320x568, paisagem 568x320 e viewport grande 430x932. Os seis jogos principais ficam na primeira viewport do SE emulado. Capturas de home, personagens, cartas, galeria, editor e Casinha foram efetivamente vistas e ajustadas. Há verificação axe, navegação nativa por teclado, reflow a 200%, retomada, atualização/offline e retorno do intervalo. Falas e músicas continuam automáticas após o primeiro gesto permitido pelo navegador.

Não houve teste em iPhone físico, sessão real com leitores de tela nem observação de uso pela criança. Os resultados automatizados não equivalem a certificação WCAG ou validação de compreensão. A versão anterior e o armazenamento do perfil não foram apagados.
