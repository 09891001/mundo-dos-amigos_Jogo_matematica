# Mundo dos Amigos — Personagens e Matemática 2.5

**Jogar:** https://09891001.github.io/mundo-dos-amigos_Jogo_matematica/

Brincadeiras gratuitas, sem anúncios, cadastro ou compras. A home agora usa seis cartões ilustrados, nomes curtos e entrada direta: Blocos, Bichinho, Memória, Pintar, Parque e Casinha. Não há tutoriais, Como brincar ou botões de dica na interface infantil. Agora o início oferece blocos de encaixe, memória com figuras, bicho virtual e parque de personagens, com passagem automática entre telas. Trem de ordenação e tarefas numéricas abstratas semelhantes foram retirados da experiência atual.

O ateliê permite escolher casa, papagaio e outros desenhos: a voz anuncia a escolha e as cores, e o personagem reage e fala ao receber a pintura. Há desfazer e alternativas por teclado.

A aventura tem 150 fases e 900 telas de brincadeiras; não representa mais uma hora exclusivamente matemática. As quatro operações permanecem disponíveis separadamente nos balões. Perfil, fotos, estrelas, conquistas e progresso são preservados, com migração das sessões antigas.

Biblioteca de 559 falas brasileiras geradas localmente, músicas e efeitos originais. Cada desenho, parte pintável e objeto interativo tem seu efeito próprio: 80 novos sons distintos. Veja [sons por objeto e limites dos testes no iPhone](docs/SONS-2.5.md). As 450 falas anteriores foram preservadas. Veja [a interface simplificada, referências e testes](docs/HOME-2.4.md) e [as preferências permanentes](docs/EXPERIENCIA-2.2.md).

## Som automático

Na versão 2.3.0, música, voz e efeitos permanecem ativos. Não há controles de mudo, volume, repetição de áudio ou modo de fala no jogo. Preferências antigas de silêncio são migradas automaticamente, sem apagar o perfil. O navegador pode exigir o primeiro toque normal em Vamos brincar para liberar o áudio; o jogo não altera o volume ou o mudo do sistema operacional. Pausar a aventura ou colocar a aba em segundo plano continua suspendendo a reprodução.

## Acessibilidade e responsáveis

Todas as interações usam HTML semântico e botões reais. Há navegação por teclado, alternativa a arrastar, movimento reduzido, narração automática e opção de não avançar automaticamente. A preferência atual do responsável mantém a narração do jogo automática; não se tenta detectar leitores de tela.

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
