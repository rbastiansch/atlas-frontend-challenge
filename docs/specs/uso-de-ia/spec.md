# Documentação do processo de desenvolvimento com IA

## Objetivo

Descrever no README como a IA apoiou o desenvolvimento do projeto, da criação da interface à revisão do código. A documentação deve explicar o papel do Codex, como as specs orientaram os subagentes e quais verificações fizeram parte do fluxo. [Uso de IA no README](../../../README.md#uso-de-ia)

## Processo a documentar

1. **Criação da interface.** Usar o Codex com prompts e referências visuais para gerar a UI inicial. Iterar sobre o resultado considerando layout, responsividade e acessibilidade.
2. **Planejamento com specs.** Definir o problema, o escopo e os critérios de aceite antes da implementação. Usar essas especificações para orientar a delegação e a validação.
3. **Implementação com TDD e subagentes.** Orquestrar subagentes Luna com responsabilidades definidas pelas specs. Escrever os testes do comportamento esperado, implementar até que passem, refatorar com os testes passando e executar as verificações novamente.
4. **Revisão independente por IA.** Após a implementação, encaminhar as mudanças a um agente Sol que não tenha participado do desenvolvimento. Conferir o resultado contra as specs, corrigir os problemas encontrados e repetir as verificações afetadas.

## Aceite

- A seção “Uso de IA” descreve o fluxo geral, desde a geração da interface até a revisão independente, e identifica as ferramentas usadas.
- A documentação explica como os critérios das specs orientam os testes e como a refatoração é validada após os testes passarem.
- A etapa de revisão identifica o papel do agente independente e explica como seus apontamentos viram correções e novas verificações.
