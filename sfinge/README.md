# Sfinge | Mobilidade Elétrica

Vitrine responsiva com Next.js, React e TypeScript. Os textos, as especificações e os valores iniciais estão em `lib/products.json` e `lib/prices.json`. Cada preço é um inteiro em centavos. Um banco libSQL (SQLite) guarda preços, campanhas, banners, contato, imagens, acessos e histórico. No computador ele é o arquivo `data/sfinge.db`; na Vercel, um banco Turso. O site consulta o catálogo ao receber foco e a cada 15 segundos.

## Operação

- Abra `/admin` e clique em **Entrar com Google**. A sessão dura 8 horas e pode ser encerrada pelo botão Sair do painel.
- O controle **Exibir preços na loja** vale para o catálogo inteiro. Desative-o e salve para substituir os preços e as parcelas por atendimento no WhatsApp. Para voltar a exibir os valores armazenados, reative e salve.
- Em **Preços e promoções**, selecione o modelo e revise preço, parcelamento e desconto no Pix. Os valores de parcela são os do catálogo, inclusive quando os totais diferem por centavos. Um campo de parcela vazio oculta a opção.
- Para criar uma campanha, informe um valor menor e datas opcionais no horário de Brasília. O fim inclui o dia todo. A promoção substitui as condições de pagamento normais enquanto estiver ativa. O destaque de catálogo permite reproduzir o selo original sem informar um preço anterior.
- Em **Banners**, selecione até três modelos para os três espaços e envie imagens horizontais sem texto ou veículo. A imagem original da V29 Pro é uma ilustração de campanha gerada com base na foto do produto. Ao trocar o fundo, a loja passa a usar a foto recortada do catálogo. Confira a prévia e clique em **Salvar alterações**. Em **Loja e contato**, use o formato 55 + DDD + número.
- A confirmação de compra acontece pelo WhatsApp. Não há cobrança online. O Instagram vem do catálogo.

## Acesso ao painel

Há dois níveis:

- **Donos**: os e-mails de `ADMIN_EMAILS`. Entram sempre e são os únicos que autorizam ou removem pessoas.
- **Autorizados**: adicionados por um dono na aba **Segurança**. Editam a loja e veem apenas as próprias sessões. Ao remover alguém, o acesso cai na hora.

Proteções ativas:

- Login do Google com state, nonce, PKCE e conferência da assinatura. O site não guarda senhas.
- Cada e-mail fica preso à primeira conta Google que entrou com ele. Se a pessoa recriar a conta, remova e autorize de novo. Para um dono, apague a linha dele na tabela `identities`.
- Sessão e lista de autorizados conferidas no banco a cada pedido. O cookie é HttpOnly e SameSite=Strict.
- Limite de 20 tentativas de login por endereço a cada 10 minutos.
- Histórico das últimas 200 versões do catálogo, com autor, mudanças e restauração. Os acessos ficam registrados por 180 dias.
- Política de conteúdo (CSP) com nonce por visita, em `proxy.ts`.

O site não consegue verificar se a pessoa usa verificação em duas etapas. Ative com ela em https://myaccount.google.com/security na entrega.

## Credencial do Google

1. Em https://console.cloud.google.com crie um projeto e abra **Google Auth Platform**.
2. Configure o app como **Externo**, com o nome Sfinge e seu e-mail de suporte. Em **Público-alvo**, deixe o status **Testando** e adicione em **Usuários de teste** o e-mail de cada pessoa que vai entrar no painel. Quem não estiver nessa lista é bloqueado pelo Google, mesmo que esteja autorizado na aba **Segurança**.
3. Em **Clientes**, crie um cliente do tipo **Aplicativo da Web** com estes URIs de redirecionamento autorizados:
   - `http://localhost:5173/api/acesso/google/retorno`
   - `https://SEU-PROJETO.vercel.app/api/acesso/google/retorno`
4. Copie o ID e a chave secreta para `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`. Nunca coloque a chave no Git.

## Desenvolvimento local

Use Node.js 22.13 ou superior. O instalador da pasta superior faz estes passos:

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

As tabelas são criadas no primeiro acesso. Antes de publicar, rode `npm.cmd run typecheck` e `npm.cmd run build`.

## Publicar na Vercel

1. Importe o repositório e defina **Root Directory** como `sfinge`.
2. Em **Storage**, crie um banco Turso e conecte ao projeto. Isso preenche `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN`.
3. Em **Environment Variables**, adicione `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `ADMIN_EMAILS`.
4. Publique de novo para as variáveis valerem. O painel funciona só no endereço principal do projeto, não nos endereços de prévia.

Endereços `vercel.app` pedem aos buscadores que não indexem o site. Com domínio próprio, defina também `APP_URL`.

## Mudar de hospedagem

O servidor precisa rodar Node.js 22.13 ou superior (VPS ou plano com Node), atrás de um proxy HTTPS que preencha `X-Forwarded-For`. Hospedagem só com PHP não serve.

1. Defina `APP_URL` com o domínio final e cadastre `https://DOMINIO/api/acesso/google/retorno` na credencial do Google. Para dispensar a lista de usuários de teste, publique o app em **Público-alvo**. O botão só libera com a página **Marca** completa, que costuma pedir o link de uma política de privacidade. O site ainda não tem essa página.
2. Mantenha as variáveis do Turso para continuar com o mesmo banco. Sem elas, o site usa o arquivo `data/sfinge.db`, que precisa de backup.
3. Rode `npm ci`, `npm run build` e `npm start`.

## Dados e identidade

O catálogo forneceu as imagens, condições comerciais e o X16. Quando as autonomias divergem, prevalecem as fichas para o site. O cadastro relaciona X18 a X18 Pro e Triciclo a Triciclo T3. Confirme essas correspondências com a loja antes da abertura ao público.

A marca usa preto, branco e #FF3131. O site carrega Poppins localmente e procura Pattanakarn Condensed no dispositivo. Usa Barlow Condensed ExtraBold na ausência da fonte principal. Ao receber a versão licenciada para web, inclua o WOFF2 em `public/fonts` e defina a família Pattanakarn Condensed com peso 800 via @font-face em `app/globals.css`. Revise os títulos no celular e no desktop.

## Página inicial e fichas

Em **Banners e destaques**, altere as seis posições da vitrine. Selecionar um modelo já exibido troca as duas posições. Em **Fotos e textos**, edite cada descrição e adicione até seis fotos. A galeria também exibe ampliações da foto do catálogo. A seção de novidades usa as promoções ativas e a revisão gratuita.

Em **Loja e contato**, configure o endereço completo para ativar o mapa, os e-mails, o horário e os textos institucionais. Os textos de missão, visão e valores são sugestões para aprovação da Sfinge. Confirme as informações de entrega e de assistência antes da publicação. Cadastre a capa e o link do vídeo no YouTube. Sem link, aparece uma prévia estática. O test ride começa em modo de consulta. Ative o recebimento de pedidos para permitir que o cliente sugira uma data pelo WhatsApp. A confirmação é manual. Os dados da Delka não são utilizados.

As rotas /modelos, /promocoes, /produtos/v29-pro, /institucional, /duvidas, /suporte, /regulamentacao, /test-ride e /loja funcionam sem login. Para voltar à apresentação inicial, use /#iniciofala. Para ir aos destaques, use /#destaques. O controle de preços vale para a página inicial, o catálogo e cada ficha individual.
