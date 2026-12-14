# Autoria, referências e recursos

## Novos recursos da versão 2.0

- Código em `releases/2.0.0/`, interfaces, animações, personagens numéricos, melodias e efeitos procedurais: produzidos originalmente para Mundo dos Amigos. Código novo distribuído sob MIT; ver `releases/2.0.0/LICENSE.txt`.
- Emojis: caracteres Unicode renderizados pelas fontes do sistema. Nenhum pacote de imagens de terceiros foi copiado.
- Narração em `releases/2.0.0/audio/`: síntese neural local Kokoro-82M v1.0, voz brasileira predefinida `pf_dora`, velocidade 0,96; textos originais no catálogo. Não houve clonagem solicitada de pessoa real nem envio de dados de crianças. Não são gravações humanas.
- Modelo e vozes Kokoro: https://huggingface.co/hexgrad/Kokoro-82M — licença declarada Apache 2.0. Conversão ONNX: https://github.com/thewh1teagle/kokoro-onnx. Documentação e hashes em `licenses/voice-provenance.json`. O modelo e os executáveis de geração não são distribuídos com o jogo. A licença dos pesos não deve ser confundida com a licença de ferramentas ou datasets.
- Bibliotecas de geração usadas somente na máquina de desenvolvimento: kokoro-onnx, ONNX Runtime, NumPy, soundfile, phonemizer e espeak-ng. Não são dependências do navegador. Componentes GPL usados na geração não foram incorporados ao código do jogo.

## Arquivos anteriores

Imagens, arquivos de áudio em `sons/`, scripts em `js/` e estilos anteriores foram preservados como parte do projeto existente. A nova interface não carrega os antigos MP3 nem scripts de Firebase. Sua presença no histórico não é uma declaração de nova autoria ou de licença adicional. O README anterior está em `docs/README-ANTERIOR.md`.

## Referências de experiência, sem cópia de recursos

- Math Kids e Baby Games, RV AppStudios: https://www.rvappstudios.com/
- GameSpace, Sonatrix: https://github.com/Sonatrix/gamespace
- Math Treasure Quest: https://github.com/AllesSuper/math-treasure-quest
- GCompris: https://gcompris.net/

Não foram incorporados código ou arquivos desses jogos. A implementação utiliza soluções originais para manter a integração com o progresso, a acessibilidade e o áudio existentes.

## Recursos originais 2.1.0

Código, dez desenhos SVG, peças da vila, 14 novas músicas e 24 efeitos: autoria original para este projeto, sob a licença MIT da release. As 97 novas falas usam o mesmo modelo/voz local documentado acima; 353 falas anteriores permanecem inalteradas. Nenhum recurso dos aplicativos comerciais ou código de MindCraft foi incorporado. Referências e limites etários em [AVENTURAS-2.1.md](docs/AVENTURAS-2.1.md).

## Recursos originais 2.2.0

Cenários, bichinhos vetoriais, blocos com pinos, casa e papagaio: desenhos e código originais, sob MIT da release. Não foram usados marca ou recursos de LEGO. As 42 novas falas seguem a mesma proveniência Kokoro/pf_dora documentada; nenhuma voz humana clonada ou dado de perfil enviado para síntese. Preferências e retirada dos jogos anteriores em docs/EXPERIENCIA-2.2.md.

## Menu e interface 2.4.0

Ícones de blocos, pares, cuidados, pintura, parque, casinha e operações: SVG e composição originais, sob MIT da release. GCompris e RV AppStudios foram referências de organização visual, sem incorporação de código, marcas ou desenhos. Fontes e decisões em docs/HOME-2.4.md. Quatro novas falas curtas foram geradas com o mesmo modelo/voz local já documentados; as 492 anteriores foram preservadas.
