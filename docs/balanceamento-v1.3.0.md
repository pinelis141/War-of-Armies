# Balanceamento de campanha — v1.3.0

## Diagnóstico
Na v1.2, o jogador podia encerrar a escolha após uma carta, enquanto a IA recebia sempre três. A IA também começava com a mesma força do jogador e tinha preferência por cartas fortes. A campanha era severa desde o primeiro nível.

## Simulação
40 partidas por cenário inicial, usando o loop de combate da v1.2 (inalterado na v1.3), regras de cartas, posições das tropas, escolhas pseudoaleatórias reproduzíveis e representação simplificada de objetos 3D. Não é teste em celular nem previsão garantida de taxa de vitória humana. A comparação do número de cartas pressupõe escolha aleatória; a estratégia pode alterar os resultados.

| Nível | v1.2 (3 escolhas) | v1.3 proposta (3 escolhas) |
|---|---:|---:|
| 1 | 21/40 | 40/40 |
| 2 | 15/40 | 39/40 |
| 3 | 19/40 | 34/40 |
| 5 | 15/40 | 40/40 |
| 10 | 16/40 | 31/40 |

Nível 1 antigo: 0/40 com uma escolha, 2/40 com duas escolhas, 32/40 escolhendo sempre o maior valor estimado. Simular com `node tools/simulate-balance.cjs . quick 40`. O sorteio da simulação usa sementes fixas, e simplifica a dinâmica de animação; não representa telemetria real.

## Mudanças
- Níveis 1 e 2 de treinamento: um cavaleiro adicional para o jogador.
- Nível 1: adversário começa com apenas um cavaleiro.
- Três escolhas obrigatórias por rodada; a batalha começa automaticamente após a terceira.
- IA: 1 carta no nível 1, 1–2 no nível 2, 2 nos níveis 3–5, 2–3 nos níveis 6–20, 3 a partir do nível 21. Preferência estratégica aumenta progressivamente.
- Ajuda por fase: após 2 derrotas, +1 cavaleiro, menor preferência estratégica da IA, uma carta a menos para a IA quando possível e remoção da chance de carta extra; após 4, +2 gansos e redução adicional da preferência estratégica da IA. Ajuda persistida localmente, limpa na vitória, nunca pula fase.
- Preservadas as 50 fases, o desbloqueio do Dragão Bebê no nível 5, do Gigante no nível 30, atributos das unidades e ícone.
- O nível 5 apresenta um pico de facilidade devido à apresentação do Dragão Bebê.
