# Verificação 2.4.0 — home e jogos sem tutoriais

simple-home.mjs aprovou dez grupos em Chromium/WebKit: seis acessos diretos, quatro operações sem submenu, ausência de tutoriais/dicas/controles de áudio, retomada de cartas após reload, voz e avanço do cuidado, pintura, vila, pausa, axe e reflow 200%. Capturas de SE retrato/paisagem e viewport grande foram vistas. Os seis cartões principais terminam até y=543 em 320x568 CSS. Testes puros: 15 aprovados, incluindo 16 mil questões e preservação de recursos anteriores. simple-home-update.mjs confirma atualização 2.3→2.4 e reabertura offline com progresso preservado. simple-home-break.mjs confirma retorno automático do intervalo e migração de peças antigas.

---

# Verificação 2.3.0 — som automático

Testes de núcleo atualizados para a migração de mudo para som ativo; os demais dados continuam preservados. always-sound.mjs verifica música, efeitos, duas telas narradas sem botão de repetição, reabertura e pintura falante em Chromium/WebKit, partindo de perfis com mudo, volumes zero e fala manual/leitor. Os controles de som foram removidos do cabeçalho, fases, tutoriais, coleção, responsáveis e pintura. O teste de atualização/offline usa a versão atual.

Os testes antigos que usavam áudio silenciado e relógio congelado são históricos. A política atual não contém um modo oculto de silenciar o som para testes.

---

# Verificação 2.2.0

Suítes atuais: core/adventure/experience (geradores das quatro operações, perfil, migração e seleção permanente de jogos); characters.mjs (quatro jogos, retomada, pausa, avanço, pintura, axe e capturas em Chromium/WebKit); characters-journey.mjs (900 telas e 37 intervalos aprovados); characters-offline.mjs (worker 2.1 para 2.2, migração do trem, download completo e reabertura sem rede); characters-audio.mjs (reprodução real de casa, papagaio, cor e cuidado do pet em dois motores).

Resultados antigos abaixo são históricos e não significam que os jogos retirados continuem no menu. Veja os limites de homologação em [EXPERIENCIA-2.2.md](EXPERIENCIA-2.2.md).

---

# Verificação 2.1.0

Percurso completo: 900 desafios e 37 intervalos aprovados em Chromium com relógio simulado, sem repetição imediata. Contador de matemática: 3.726.521 ms, cerca de 62 minutos, com quatro segundos simulados de resolução por desafio; não mede o tempo de uma criança. Verificação adicional em WebKit: pintura sem violações axe e texto ampliado em 200% após correção da paleta responsiva.

13/12/2026. Núcleo e fluxo: 13 grupos aprovados; 16 mil questões aritméticas e preservação byte a byte das 353 vozes anteriores. Suíte principal: 44 grupos Chromium/WebKit. Extensão: oito grupos, incluindo perfil/foto, importação/exportação e atualização do worker. Aventura: 40 grupos, incluindo retomada de onze modalidades, oito intervalos com pausa/extensão/retorno e pintura/vila por teclado. Áudio real: dois navegadores esperaram fala e efeito antes do avanço.

Capturas: oito combinações de modelo/orientação/motor, sem rolagem horizontal; galeria de dez desenhos e estados efetivamente inspecionados. Auditoria técnica: 136 arquivos de áudio (97 falas, 14 músicas novas, uma música anterior e 24 efeitos), pico máximo -1,92 dBFS, sem silêncio integral ou saturação. Não equivale a avaliação auditiva subjetiva.

Comandos adicionais: `node --test test/adventure.test.mjs`, `node test/adventure-browser.mjs`, `node test/audio-transition.mjs`, `node test/visual.mjs`, `node test/long-journey.mjs`. Relatórios temporários e capturas são ignorados no Git. Limites de emulação/leitores em [AVENTURAS-2.1.md](AVENTURAS-2.1.md).

---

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
