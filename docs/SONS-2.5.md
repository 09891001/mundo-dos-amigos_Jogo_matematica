# Sons por objeto — versão 2.5.0

Cada um dos nove desenhos, suas 49 partes pintáveis, as oito peças da Casinha e 14 objetos/animais do cenário possui um efeito original próprio: 80 arquivos distintos. São efeitos estilizados, incluindo água, gorjeios e sons musicais; não são gravações reais de animais. A biblioteca contém 559 falas em português, incluindo os nomes de todas as partes e objetos interativos.

Toque no próprio desenho para pintar e ouvir. A alternativa “Pintar partes” oferece a mesma ação por teclado e leitor de tela. No cenário, sol, lua, árvores, casa, bichinho, poça, estrela, bola, comida, água e cama têm áreas de toque e nomes acessíveis. Tocar nesses objetos não gasta uma fase nem altera o progresso. Os efeitos mantêm o limite de simultaneidade já existente para evitar sobreposição excessiva.

Correções encontradas pelos testes: remover regiões interativas das miniaturas decorativas do menu; separar bola e poça para que uma área não cubra a outra; desbloquear áudio também ao tocar em regiões SVG; falar o nome da parte antes da frase do personagem.

Verificação reproduzível: `npm test`, `npm run test:e2e`, `node test/object-audio.mjs`, `node test/object-touch.mjs`, `node test/object-scenes.mjs`, `node test/object-music.mjs`, `node test/simple-home-final.mjs`, `node test/simple-home-break.mjs`, `node test/simple-home-update.mjs` e `python tools/audit-object-audio.py` no ambiente Python já utilizado pelo projeto.

O teste de áudio reproduz os 80 efeitos até o evento real de término, toca em todas as 49 partes e exige o término da gravação do nome. A análise de sinal decodifica todos os MP3, verifica duração, amplitude e ausência de silêncio. O Chromium também decodifica os arquivos no navegador e mede o sinal do barramento de efeitos. O WebKit no Windows usa HTMLMedia, pois essa distribuição não fornece AudioContext. Não substituímos play, decodificação ou eventos de término por simulações.

Os testes usam emulação de viewport/toque de iPhone SE em Chromium e WebKit, além de paisagem, teclado e axe. Não foi utilizado o iOS Simulator da Apple, um iPhone físico, VoiceOver real ou avaliação com uma criança. Não se pode garantir ausência universal de falhas fora das condições verificadas.

O som permanece ativo no jogo e começa com um toque de interação. Autoplay e retomada podem depender do navegador. Referências técnicas: [Web Audio — boas práticas](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) e [estado interrompido no Safari](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state). O jogo não altera volume, chave silenciosa ou saída de áudio do aparelho.
