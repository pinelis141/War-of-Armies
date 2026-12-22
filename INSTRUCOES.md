# War of Armies: transformar em APK

## Tarefa para o ChatGPT
O jogo já está pronto. Gere um APK instalável no Android usando o GitHub.

1. Coloque TODOS os arquivos deste pacote na raiz do repositório, mantendo as pastas (inclusive a pasta oculta `.github`), na branch `main`.
2. NÃO reescreva, resuma nem "melhore" `www/index.html` e `www/three.min.js`. Copie exatamente como estão. Não mude regras, visual ou sons.
3. O workflow `.github/workflows/apk.yml` gera o APK sozinho (Capacitor 6, Node 20, Java 17).
4. Acompanhe a aba Actions. Se der erro, corrija só a configuração de build e rode de novo.
5. Se você não conseguir enviar arquivos ao repositório, diga isso claramente e explique à Maria, passo a passo, como enviar pelo site do GitHub.
6. No fim, explique como baixar: Actions > última execução verde > Artifacts > WarOfArmies-APK.

## Depois de baixar
Extraia o .zip, toque em `app-debug.apk` e permita "instalar apps desconhecidos".
É uma versão de teste: antes de instalar uma versão nova, desinstale a antiga (o progresso é apagado).
