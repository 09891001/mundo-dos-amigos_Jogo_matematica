# Validação das versões 2.0.0 e 2.0.1

Data: 13 de dezembro de 2026. Todos os perfis, nomes e arquivos usados nos testes são fictícios ou recursos do próprio jogo.

## Resultados locais

- Núcleo: 7 grupos aprovados. Incluem 16.000 questões produzidas pelos geradores reais, quatro operações, limites, alternativas, migração idempotente, quota, corrupção, recompensas, adaptação e cancelamentos tardios da voz.
- Chromium: 22 grupos aprovados na suíte principal.
- WebKit: 22 grupos aprovados na suíte principal.
- Testes adicionais: 4 grupos aprovados por navegador, 8 no total.
- Ferramentas: Playwright 1.66.0, Chromium 160, WebKit 27.2, axe-core 4.14.1.

Os 44 grupos principais cobrem as 16 atividades em cada navegador, narração das quatro operações com início e fim reais de reprodução, perguntas consecutivas, download completo, reabertura offline, preservação das conquistas antigas, orientação horizontal, ausência de falhas bloqueadoras e de respostas HTTP de erro, além de axe-core na tela inicial.

Os 8 grupos adicionais cobrem nome e foto local, exportação e importação reais, teclado com Enter e Espaço, erro/acerto, animações e pausa no foco, preservação do foco, encerramento de uma aventura completa, 30 fases clássicas, recordes, certificado, axe-core em configurações/atividade/coleção e atualização de service worker com entrada nova e preservação de nome, foto, estrelas e conquistas.

A compilação WebKit para Windows não expõe Web Audio. Por isso foi implementado e exercitado o caminho alternativo de áudio HTML nativo. O teste independente confirmou reprodução MP3 e avanço do tempo do reprodutor. No Chromium foi utilizado Web Audio.

Foi corrigida uma corrida em que a última mensagem de progresso do download substituía a confirmação final. Também foram corrigidos o anúncio de atualização na primeira instalação e callbacks de reprodução nativa cancelada.

## Limites da validação

Não houve homologação física de iPhone/Safari, VoiceOver, NVDA, JAWS ou TalkBack. WebKit automatizado não substitui Safari no aparelho. A avaliação subjetiva da interpretação da voz e do volume percebido continua dependente de escuta pelo responsável. Não se declara que um teste de início/fim de áudio comprova naturalidade de voz.

O roteiro está em [VALIDACAO-IPHONE.md](VALIDACAO-IPHONE.md). Os resultados de navegador são produzidos em `test-results/`, ignorado pelo Git. Para reproduzir, consulte o README.

## Atualização 2.0.1

A conferência pública da 2.0.0 confirmou que os arquivos servidos correspondem ao commit Git. Três hashes do inventário tinham sido calculados antes da normalização CRLF → LF feita pelo Git. A 2.0.1 corrige a geração do inventário para calcular os hashes dos bytes publicados. A pasta 2.0.0 foi preservada; não há mudança nas regras matemáticas nem nos dados de progresso.
