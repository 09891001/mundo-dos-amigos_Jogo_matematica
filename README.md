# Mundo dos Amigos — Matemática 2.1

Jogo educativo infantil acessível, gratuito, sem anúncios, sem cadastro e sem APIs externas durante o uso.

**Jogar:** https://09891001.github.io/mundo-dos-amigos_Jogo_matematica/

Veja [a versão 2.1.0, evidências e limites](docs/AVENTURAS-2.1.md). A aventura principal oferece 150 fases, 900 desafios e intervalos recreativos a cada quatro fases. O ateliê tem dez desenhos para pintar; a Vila dos Amigos permite construir e explorar livremente.

## Aventuras

Quatro operações e 18 atividades, incluindo comparação de quantidades e histórias matemáticas, além de: balões, bolhas, contagem de frutas, alimentar animais, cesta da subtração, jardim da adição, grupos iguais, divisão de doces, trem, sequências, pescaria, quebra-cabeça, memória, números escondidos, corrida sem cronômetro e desafio clássico de 30 fases.

Números expressivos, personagens, efeitos e música originais. Biblioteca de 450 falas brasileiras geradas localmente com Kokoro `pf_dora`, incluindo perguntas completas da faixa inicial. Elas são **síntese neural**, não gravações de uma pessoa. Perguntas maiores combinam os arquivos locais; nomes personalizados usam somente vozes declaradas locais pelo dispositivo. Não há pagamento nem chamada de IA durante o jogo.

## Acessibilidade e responsáveis

Todas as interações usam HTML semântico e botões reais. Há navegação por teclado, alternativa a arrastar, movimento reduzido, controle da narração, volumes separados e opção de não avançar automaticamente. Os modos de fala são explícitos: não se tenta detectar leitores de tela.

O objetivo de conformidade é WCAG 2.2 AA. Testes automatizados não equivalem a homologação com NVDA, JAWS, TalkBack ou VoiceOver, nem com Safari em iPhone físico. Veja [validação manual](docs/VALIDACAO-IPHONE.md).

## Dados e compatibilidade

Nome, foto, progresso, estrelas e conquistas ficam no navegador. A importação inicial preserva as chaves da versão anterior. Fotos são redimensionadas localmente e nunca são enviadas. A exportação JSON contém dados do perfil; guarde-a como arquivo privado. Não a adicione ao Git.

O serviço de hospedagem recebe as requisições normais do site. Não há analytics no novo jogo. Os arquivos legados de Firebase foram preservados, mas não são importados pela nova aplicação.

Safari e aplicativos da tela inicial podem descartar armazenamento sob pressão de espaço. Use a exportação para manter uma cópia do progresso.

## PWA e versões

No Safari: Compartilhar → Adicionar à Tela de Início. Na área dos responsáveis, escolha **Baixar todas as aventuras e vozes** e aguarde a conclusão. O download é opcional; o jogo também funciona online.

Cada versão utiliza uma pasta imutável em `releases/`. O HTML aponta para os arquivos da mesma versão. O service worker prepara os arquivos essenciais antes de disponibilizar uma atualização. **Verificar atualizações** consulta novas versões; a ativação disponível preserva os dados locais. Não limpe os dados do Safari para atualizar.

Em novas publicações, crie outra pasta de versão e atualize a referência no service worker e no gerador. Não altere uma pasta que já foi publicada como imutável.

## Desenvolvimento

O jogo não precisa de build nem de Node no dispositivo da criança. Para desenvolver, sirva a raiz por HTTP local. Os caminhos funcionam sob `/mundo-dos-amigos_Jogo_matematica/`.

Ferramentas de desenvolvimento, não necessárias para jogar:

```text
npm install
npm test
npx playwright install chromium webkit
npm run test:e2e
```

O teste de navegador serve o jogo no subdiretório real, percorre as atividades, reproduz áudio, verifica persistência, offline e axe-core. No Windows desta implementação, os navegadores foram instalados em `%LOCALAPPDATA%/ms-playwright`; ajuste `PLAYWRIGHT_BROWSERS_PATH` se necessário.

`node tools/build-release.mjs` monta os pontos de entrada e o inventário SHA-256. Execute após finalizar os recursos. A biblioteca de voz pode ser reproduzida com `tools/voice-catalog.mjs` e `tools/generate-voices.py`, seguindo [a documentação de áudio](docs/AUDIO.md).

## Publicação e recuperação

O GitHub Pages utiliza o repositório existente e o endereço acima. Não publique `node_modules`, modelos de voz, ambientes Python, backups de perfil ou resultados temporários de teste.

Antes da atualização foi preservado um checkpoint do trabalho local. O código legado permanece no repositório; as novas páginas usam o motor modular. Para reverter, reverta o commit de publicação ou publique outra versão a partir de um commit estável. Não use `reset --hard` nem force push. Preserve a nova chave `mundoAmigos.v2` e as chaves legadas durante a recuperação.

## Recursos e licenças

Veja [ATTRIBUTION.md](ATTRIBUTION.md). As referências comerciais inspiram somente a experiência. Não foram copiados seus personagens, gravações ou marcas. O código de GameSpace não foi incorporado. O README anterior está preservado em `docs/README-ANTERIOR.md`.
