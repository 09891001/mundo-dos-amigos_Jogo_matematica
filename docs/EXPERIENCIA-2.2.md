# Personagens, blocos e pintura falante — 2.2.1

Esta atualização substitui a aventura baseada em tarefas numéricas abstratas, conforme a preferência expressa para a criança. Trem de ordenação, sequências, corrida numérica, encaixe de numerais e contagem de cenouras do coelho deixam os menus e o percurso atual. São preservados apenas como código histórico nas releases anteriores, sem entrada na experiência atual. Sessões salvas dessas modalidades migram para uma brincadeira compatível, preservando perfil, foto, saldo, conquistas e posição no percurso.

## Brincadeiras principais

- **Oficina dos blocos:** peças originais de encaixe, coloridas, com pinos; qualquer escolha é válida. Quatro toques constroem o cenário do personagem. Sem ordenar números, arrastar ou encaixar em um destino exato. Inspirado na ideia de brinquedos de montar; não usa marca, imagens ou peças digitais comerciais de LEGO.
- **Meu bichinho:** cachorro, gato, passarinho ou ursinho; escolha persistente, cenário de casa/jardim, comida, banho com espuma, bola e caminha. Um botão faz o cuidado mostrado, com resposta animada e fala. Os cuidados são brincadeiras positivas, sem fome punitiva, perda de progresso ou obrigação de retornar em horário determinado.
- **Memória dos bichos:** seis cartas, três pares de figuras iguais. Não exige relacionar numeral e quantidade. Figuras diferentes se fecham automaticamente; pares encontrados continuam visíveis. Leitores de tela recebem os nomes das figuras abertas e o estado de cada carta.
- **Parque dos amigos:** personagem pula uma poça, pega uma estrela e leva a bola ao amigo, com cenário e ações visíveis. Sem reflexo obrigatório, cronômetro de derrota ou resposta incorreta. Um botão por ação e passagem automática para outra tela.

A aventura oferece 150 fases de seis telas e continua com intervalos de aproximadamente um minuto a cada quatro fases. O tempo em personagens não é contado como matemática. A antiga estimativa de 60–120 minutos exclusivamente matemáticos da versão 2.1 não descreve esse novo percurso. As quatro operações continuam como opção separada nos balões, bolhas e desafio clássico.

## Ateliê falante

Seleção direta de casa, papagaio e outros sete desenhos originais. Escolher o desenho anuncia seu nome; escolher uma cor anuncia a cor. Ao pintar, o desenho reage e fala. Casa e papagaio têm falas próprias; o botão de alto-falante permite ouvi-los novamente. Regiões têm botões equivalentes para teclado/leitor, além do toque direto. Desfazer e pinturas anteriores permanecem guardados. Não aparecem trem, número ou coelho na seleção atual de pintura.

492 falas brasileiras locais, incluindo 42 novas, usam o mesmo modelo Kokoro e a voz pf_dora já documentados. As 450 falas anteriores permanecem disponíveis. Nome e perfil não são enviados para geração de áudio. A troca de tela espera a fala do cuidado, depois a comemoração e o anúncio da próxima descoberta. Efeitos e músicas originais anteriores são reutilizados, com volumes e movimento configuráveis.

## Regra para mudanças futuras

Não reintroduzir trem de ordenação, sequências abstratas, memória de numerais/quantidades ou alimentação por contagem do coelho. Priorizar personagem, ação simples, construção livre, memória de figuras, cuidados, cenário e resposta audiovisual. Evitar passos cognitivos extras e botões obrigatórios para fechar uma tentativa. A escolha atual do responsável prevalece sobre o planejamento antigo de matemática intensiva. `test/experience.test.mjs` protege essa seleção.

## Validação e limites

Percurso simulado completo: 900 telas, quatro brincadeiras e 37 intervalos, sem erros de página. Chromium e WebKit verificam retomada de cada modalidade, pausa, avanço automático, migração e preservação do perfil. Atualização real do service worker 2.1 para 2.2 e reabertura sem rede aprovadas, incluindo pintura e retomada da construção.

Capturas de telefone pequeno em retrato/paisagem foram efetivamente inspecionadas, incluindo bichinho, blocos, cartas, parque, casa e papagaio. Axe e teclado verificam parte da acessibilidade. Reprodução real dos MP3 confirmou término das falas da casa, papagaio, cor e cuidado antes do avanço.

Emulação não equivale a Safari/PWA em iPhone físico. Não houve sessão real com VoiceOver, NVDA, JAWS ou TalkBack, nem avaliação subjetiva do conforto da criança. O checklist físico permanece em VALIDACAO-IPHONE.md. Não se declara certificação WCAG a partir de testes automáticos.

A correção 2.2.1 separa o desempenho das brincadeiras com personagens da dificuldade matemática: brincar não sobe ou desce o nível das contas. O histórico matemático anterior é preservado.

## Preferência posterior — som sempre ativo (2.3.0)

Por solicitação explícita, os controles de mudo, volumes, modos de fala e botões de repetição foram retirados. A pintura fala ao escolher e pintar, sem botão de alto-falante. Preferências antigas de silêncio são substituídas por volumes fixos positivos e narração automática. Essa escolha substitui as opções sonoras descritas nas versões anteriores. O áudio continua suspenso durante pausa/segundo plano; a política de reprodução automática do navegador e o volume do sistema operacional permanecem sob controle do navegador/usuário.
