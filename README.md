# FluxoLab

Ferramenta web para criar e resolver atividades educacionais de algoritmos com fluxogramas.

## Versão atual

Versão atual: `FluxoLab-Educador_09-11-2026_00-01`, publicada com autorização do usuário em 04/12/2026, com biblioteca ilimitada por categoria no Educador e Delete para devolver peças à biblioteca do Aluno no modo Desafio. Inclui vidas, conferência de etapas e regras de conexões das versões anteriores.

Abra `index.html` ou `FluxoLab-Educador_09-11-2026_00-01/FluxoLab-Educador_09-11-2026_00-01.html` em um navegador moderno para usar o Educador. Não há instalação ou compilação. Monte a atividade e use **Gerar arquivo do aluno** para escolher o modo Simples ou Desafio e produzir um HTML com os dados da atividade.

- `index.html` e `student-template.html`: Educador e modelo do Aluno da versão atual.
- `FluxoLab-Educador_09-11-2026_00-01/`: cópias versionadas dos dois HTML. O modelo do Aluno contém um marcador de dados e não deve ser aberto como atividade pronta.
- `FluxoLab-Educador_08-11-2026_21-19/`: versão anterior preservada.
- `CONTEXTO_FLUXOLAB.md`: origem, fluxo de trabalho, verificações e pendências para continuidade do desenvolvimento.

## Recursos

Editor de blocos e conexões, importação/exportação JSON, rascunho local, desfazer/refazer, modos Simples e Desafio, biblioteca com ordenação alfanumérica e índices fixos, cinco vidas e conferência parcial de etapas.

## Estado de validação

Sintaxe verificada e modelo do Aluno sincronizado com a cópia embutida no Educador. Passaram 24 testes de conexões, 13 de etapas e 12 testes DOM com o aplicativo completo. Os comandos e dependências de teste estão no contexto do projeto. Validação visual no navegador ainda pendente. As conferências comparam origem e destino das conexões, sem comparar os rótulos Verdadeiro/Falso.

Para executar os testes com Node.js:

```sh
npm install --prefix tests/tooling
node tests/stage-feedback.cjs 09-11-2026_00-01
node tests/terminal-connections.cjs 09-11-2026_00-01
node tests/library-dom.cjs 09-11-2026_00-01
```

As pastas de versões intermediárias são mantidas para reproduzir alterações e comparar comportamentos nos testes.

## Versionamento

Cada atualização usa pasta `FluxoLab-Educador_dd-MM-aaaa_hh-mm` com os HTML Educador e Aluno no mesmo timestamp, no fuso America/Sao_Paulo. Publicações no GitHub dependem de confirmação do usuário. O histórico Git preserva as versões anteriores dos arquivos da raiz.
