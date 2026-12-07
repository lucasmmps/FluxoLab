# FluxoLab — base atual de desenvolvimento

Contexto de publicação atualizado em 04/12/2026. Código da versão gerado em 09/11/2026 às 00:01 (America/Sao_Paulo), preservado sem alterações funcionais nesta publicação.

## Fluxo de trabalho acordado

1. Cada atualização deve ser entregue em uma pasta `FluxoLab-Educador_dd-MM-aaaa_hh-mm`, contendo `FluxoLab-Educador_dd-MM-aaaa_hh-mm.html` e `FluxoLab-Aluno_dd-MM-aaaa_hh-mm.html`. Usar a data e hora reais da atualização no fuso America/Sao_Paulo, com o mesmo timestamp na pasta e nos dois arquivos. Preservar versões anteriores; não sobrescrever silenciosamente uma pasta existente.
2. Em cada resposta de entrega após uma atualização local, perguntar ao usuário se deseja fazer o commit e atualizar o repositório GitHub `lucasmmps/FluxoLab`. Somente realizar essas alterações no GitHub após confirmação explícita para a atualização em questão. A aprovação de uma atualização não autoriza automaticamente publicações futuras.
3. Atualizar este contexto sempre que necessário ou solicitado, registrando a versão vigente, alterações, verificações, pendências e estado de publicação, para permitir migração entre ferramentas de IA.
4. Manter o modelo do aluno separado e sua cópia embutida no Educador sincronizados.

## Versão local vigente

Pasta: `FluxoLab-Educador_09-11-2026_00-01/`.

- Educador: `FluxoLab-Educador_09-11-2026_00-01.html`.
- Aluno: `FluxoLab-Aluno_09-11-2026_00-01.html`.

A versão 00:01 acrescenta a biblioteca ilimitada do Educador e Delete para peças no Desafio do Aluno. O usuário autorizou explicitamente sua publicação no GitHub em 04/12/2026. Esta entrega atualiza a branch `main` de `lucasmmps/FluxoLab`, a pasta versionada e os arquivos de entrada `index.html` e `student-template.html`, mantendo o mesmo código aprovado. Inclui testes, scripts de reprodução e as versões intermediárias necessárias a esses scripts e às comparações dos testes. Dependências instaladas e cenários de teste gerados ficam fora do commit.

Os 49 testes foram executados novamente e passaram antes da publicação. O histórico remoto e todas as pastas de versões anteriores foram preservados. A publicação foi feita pela integração GitHub; a configuração de um repositório Git local continua pendente conforme preferência do usuário. Atualizações futuras exigem nova confirmação.

## Alterações da versão 09/11 às 00:01

- Os botões de adicionar peças do Educador foram substituídos por uma biblioteca com seis protótipos permanentes: Início, Processo, Entrada de Dados, Saída de Dados, Decisão e Fim. Esses nomes são os textos iniciais dos blocos criados pela biblioteca.
- Cada inclusão gera um ID próprio; protótipos nunca são consumidos e não recebem índice numérico. É possível repetir qualquer categoria, inclusive Início e Fim.
- Biblioteca inclui atalhos de rolagem por categoria e criação com Enter/Espaço. Inclusão por arraste usa o fantasma, ajuste de escala e transição de chegada do modelo do Aluno.
- Arrastar um bloco do Educador para a biblioteca exclui o bloco e suas conexões; mantém as seis categorias. Usa o fantasma, X e destaque vermelho da biblioteca. A operação pode ser desfeita/refeita, restaurando também a posição anterior ao arraste. Cancelamento e Escape limpam os fantasmas.
- Delete do Educador, edição por duplo clique e menus de contexto por botão direito/toque prolongado foram preservados. O HTML e o código dos menus foram comparados com a versão anterior e permanecem iguais.
- No Aluno, a alteração é seleção persistente de peça para Delete no modo Desafio. Delete devolve a peça à biblioteca usando a remoção original, removendo conexões incidentes e preservando a categoria, ordenação alfanumérica e índice fixo. As peças continuam únicas. Delete não remove peças no modo Simples, em campos de texto ou com diálogo de fim de vidas aberto.
- Estilos e funções de renderização/inclusão da biblioteca do Aluno foram comparados textualmente com a versão anterior e permanecem idênticos. Modelo embutido no Educador sincronizado com o HTML separado do Aluno.

## Validação da versão 09/11 às 00:01

- 13 testes de etapas e vidas passaram: `node tests/stage-feedback.cjs 09-11-2026_00-01`.
- 24 testes de conexões passaram: `node tests/terminal-connections.cjs 09-11-2026_00-01`.
- 12 testes com o script completo e DOM LinkeDOM passaram: `node tests/library-dom.cjs 09-11-2026_00-01`. Incluem inicialização, seis categorias, criação ilimitada, fantasmas, cancelamento, Delete, undo/redo, menus, toque prolongado e ordenação/índices do Aluno. As dimensões da tela são simuladas; esses testes não substituem avaliação visual real.
- LinkeDOM é uma dependência exclusiva dos testes em `tests/tooling/`, instalada com autorização. Não é necessário instalar nada para usar os HTML. Para preparar os testes DOM: `npm install --prefix tests/tooling`.
- Controle do navegador Windows voltou a interromper a avaliação por não identificar a URL atual com segurança. Inspeção visual e gestos em dispositivos reais permanecem pendentes.
- `scripts/build-teacher-library.cjs` reproduz a alteração a partir da versão 23:16 e exige um novo timestamp, recusando sobrescrever a pasta existente.

## Alterações e validação da versão 23:16

- Uma única conexão recebida por bloco. Uma nova seta chegando a um destino ocupado substitui a anterior e informa “Conexão reconectada”.
- Início não recebe conexões. Fim não inicia conexões e não tem botão de conector.
- Regras compartilhadas por criação e reconexão por clique ou arraste, no Educador e no Aluno. Mantidas as saídas únicas por origem e por opção V/F. Como a entrada é única, V e F não podem compartilhar um mesmo destino; a última ligação prevalece.
- Validação acontece antes de qualquer exclusão. Cancelar ou soltar em destino inválido preserva as conexões anteriores. No Educador, a substituição inteira registra uma única operação de desfazer.
- Dados antigos importados/restaurados no Educador e mudanças de tipo são normalizados: saídas de Fim e entradas de Início são descartadas; entre conexões conflitantes, prevalece a última válida na lista. O gabarito de uma importação passa a refletir as conexões normalizadas.
- `node tests/terminal-connections.cjs 08-11-2026_23-16`: 24 verificações aprovadas, incluindo handlers reais de clique/soltura, cancelamento e renderização sem conector em Fim, com DOM simulado.
- `node tests/stage-feedback.cjs 08-11-2026_23-16`: 13 verificações aprovadas; sintaxe e sincronização do modelo embutido verificadas.
- Nenhum teste visual no navegador foi realizado nesta atualização. A avaliação visual anterior continua registrada abaixo.
- `scripts/build-terminal-connections.cjs` reproduz esta alteração a partir da versão 22:48; exige timestamp e recusa sobrescrever pasta existente.

A versão anterior, `FluxoLab-Educador_08-11-2026_21-19/`, foi preservada. Ela é uma cópia byte a byte do ZIP original e foi publicada na branch `main` de `lucasmmps/FluxoLab`, commit `d9ef026f577df3cdefe634570eb8035ab86209c4`. Os arquivos `index.html` e `student-template.html` da entrega atual correspondem à versão 09/11/2026 às 00:01.

## Alterações da versão 22:00

- Ao perder a quinta vida, abre um diálogo modal com “Suas vidas acabaram e a atividade será reiniciada” e botão “Tentar novamente”. O reinício ocorre ao clicar nesse botão, restaurando cinco vidas e o estado inicial do modo. Escape não fecha o diálogo sem reiniciar.
- O primeiro bloco incorreto recebe borda e palavra “Errado” vermelhas, com a mesma animação. Os blocos conectados já validados recebem borda e palavra “Certo” verdes. As mensagens ficam externas, acima do canto superior esquerdo de cada peça, inclusive entrada, saída e decisão.
- A animação respeita a preferência do sistema por movimento reduzido, mantendo os rótulos e cores estáticos nesse caso.
- No Desafio, os descendentes do primeiro erro voltam à biblioteca e suas conexões são removidas. O bloco errado e a seta que chega a ele permanecem para correção. A biblioteca reaproveita a ordenação por categoria/alfanumérica e os índices fixos originais, sem duplicar peças.
- No Simples, só as setas que saem do erro ou de seus descendentes são removidas. Nenhuma peça muda de posição.
- “Posteriores” significa alcançáveis pelas setas que saem do bloco errado, não pela posição física ou ordem de inserção. A busca não atravessa blocos já validados, protegendo o prefixo correto de ciclos. Ramos independentes são preservados.
- A conferência percorre em largura desde Início, usando a ordem das conexões existentes em empates entre ramificações; para no primeiro erro. Peças conectadas sem percurso desde Início também são rejeitadas. Peças completamente soltas continuam ignoradas pela conferência parcial.
- O botão Conferir Resposta mantém o comportamento anterior.

## Validação da versão 22:00

- `node tests/stage-feedback.cjs`: 13 verificações passaram, incluindo os dois modos, reinício na quinta tentativa, identificador zero, ciclos, ramificações, resposta parcial correta e correção posterior.
- Sintaxe dos dois HTML validada; cópia do Aluno embutida no Educador idêntica ao HTML separado.
- `scripts/build-stage-feedback.cjs`: script de reprodução desta alteração a partir da versão 21:19. Exige timestamp e recusa sobrescrever pastas existentes. Não é um gerador genérico para futuras alterações.
- `tests/fixtures/`: cenários gerados exclusivamente para teste, com uma tentativa já montada. Não são os arquivos finais de distribuição.
- Validação visual no navegador não concluída: navegador interno não acessou o servidor local e a ferramenta Windows interrompeu o controle por não conseguir identificar a URL atual com segurança. Posição visual dos rótulos, animação e modal ainda precisam de avaliação em navegador pelo usuário.

## Fonte de verdade

O usuário forneceu o arquivo `FluxoLab_Vidas_Conferir_Etapas.zip`, produzido na última resposta da conversa ChatGPT “Ferramenta para fluxogramas puzzle” (6ab32e76-f11c-83e9-bff0-1c4a1b5c9e28). Esta entrega substitui a versão de 21/10/2026 do GitHub como base para continuar o desenvolvimento.

Origem: `C:/Users/lucas/TI/Associação Arcanjo Rafael/FluxoLab/FluxoLab_Vidas_Conferir_Etapas.zip`.

Os HTML foram extraídos sem modificações para `FluxoLab_Vidas_Conferir_Etapas/`:

- `FluxoLab_Educador_Vidas_Conferir_Etapas.html`: editor e gerador de atividades; arquivo a abrir para usar o projeto.
- `FluxoLab_Aluno_Vidas_Conferir_Etapas.html`: modelo do aluno, com marcador `__FLUXOLAB_DATA__`; precisa receber dados via geração pelo Educador, não é uma atividade autônoma preenchida.

## Recursos confirmados no código

- Editor de fluxogramas com início, processo, entrada, saída, decisão e fim; conexões, edição, desfazer/refazer, importação/exportação JSON e rascunho local.
- Geração de HTML para aluno em modo Simples (peças no quadro) ou Desafio (peças na biblioteca).
- Biblioteca ordenada por categoria: Início, Processo, Entrada, Saída, Decisão, Fim; ordenação alfanumérica pt-BR dentro de cada categoria.
- Índices fixos e exclusivos, calculados a partir da ordenação inicial, em círculos externos aos blocos da biblioteca. Não aparecem nos blocos do quadro; peças devolvidas mantêm o índice.
- Cinco vidas, corações e botão Conferir Etapas; erro destaca um bloco e consome uma vida; ao chegar a zero abre o diálogo de reinício.
- Conferir Resposta continua separado da conferência parcial.

## Comportamento da conferência parcial

O código percorre as conexões a partir dos blocos de Início, procura conexões ausentes no gabarito e verifica componentes conectados que não foram alcançados pelo percurso. Peças soltas sem conexões não são consideradas erros nessa etapa. Portanto, a implementação é mais específica do que a descrição resumida da resposta anterior do ChatGPT.

As duas conferências comparam origem e destino; os rótulos Verdadeiro/Falso não participam da comparação. Isso é uma limitação existente, ainda não corrigida.

## Verificação da importação original (21:19)

- Sintaxe dos scripts dos dois HTML validada com Node.js (`vm.Script`, sem executar o aplicativo).
- Modelo do aluno embutido em Base64 no Educador é textualmente idêntico ao HTML do Aluno fornecido.
- Nenhuma mudança funcional nesta entrega; publicação da versão importada autorizada pelo usuário após a conferência local.
- Testes visuais e funcionais no navegador ainda pendentes, especialmente decisões, ramificações e reinício das vidas.

SHA-256 dos arquivos originais extraídos:

- Aluno: `E7DD86F3FB886FA47822C4DBB0EA569E346DA1C9E53E633B6B332C947DC34BB0`
- Educador: `8F1056C45A0FECA8F7E66839BB1FA39FC939D222A9F86B78218E785EDFD24B55`

Ao alterar a interface do aluno, manter o HTML separado e sua cópia embutida no Educador sincronizados. Preservar esta referência de origem; mudanças futuras devem ser identificadas como novas versões.

## Versão 22:48 — conexões

Uma saída por origem; decisões possuem uma saída independente para Verdadeiro e outra para Falso. Arrastar novamente a saída existente usa a prévia de reconexão sem alterar a seta original até confirmar um destino; soltar fora de uma peça preserva a anterior. Conexão por clique pergunta V/F nas decisões. A seta selecionada mantém a cor azul e exibe botão × à direita da ponta para exclusão. Alterações aplicadas ao Educador e ao Aluno, com template embutido sincronizado. Sintaxe, substituição por origem e independência V/F verificadas; 13 testes de regressão de etapas passaram. Visual ainda não validado no navegador. Versão intermediária preservada como referência na entrega de 04/12/2026.


## Etapa 1 — feature/conexoes (07/12/2026)
Branch experimental, sem integração à main. Conectores ocupados são omitidos na renderização, independentemente por saída V/F, usando connectionSlot existente. A exclusão libera a saída na próxima renderização. Reconexão existente e regras de entrada preservadas. Modelo do aluno embutido sincronizado. Novos tokens e validação avançada ainda não implementados. Testes de navegador e regressão pendentes; verificação textual das substituições e sincronização realizada.


## Etapa 2 — feature/setas-animadas (07/12/2026)
Renderização visual de setas com 8 px, listras de 8 px, velocidade 10 unidades do grid/s, ponta com gradiente repetido animado, seleção com contorno azul e ampliação do X por proximidade. Paleta de repetição e conclusão azul-claro e desenho quadriculado preparados para futuros contextos (flowKind/enclosingLoop); ainda não há tokens nem análise de aninhamento. Geometria aproximada por amostragem Bézier. Testes de navegador, desempenho e regressão pendentes. Modelo embutido sincronizado.
