# Sfinge | Mobilidade Elétrica

Vitrine responsiva com Vinext, React, TypeScript e Cloudflare Workers. Os textos, as especificações e os valores iniciais estão em `lib/products.json` e `lib/prices.json`. Cada preço é um inteiro em centavos. D1 persiste preços, campanhas, configuração dos banners, contato e contas administrativas. R2 guarda imagens. O site consulta o catálogo ao receber foco e a cada 15 segundos.

## Operação

- Abra http://localhost:5173/admin e informe a chave de Acesso-Sfinge.txt, que fica fora da pasta sfinge. A sessão dura 8 horas e pode ser encerrada pelo botão Sair do painel. Não compartilhe a chave publicamente.
- O controle **Exibir preços na loja** vale para o catálogo inteiro. Desative-o e salve para substituir os preços e as parcelas por atendimento no WhatsApp. Para voltar a exibir os valores armazenados, reative e salve.
- Em **Preços e promoções**, selecione o modelo e revise preço, parcelamento e desconto no Pix. Os valores de parcela são os do catálogo, inclusive quando os totais diferem por centavos. Um campo de parcela vazio oculta a opção.
- Para criar uma campanha, informe um valor menor e datas opcionais no horário de Brasília. O fim inclui o dia todo. A promoção substitui as condições de pagamento normais enquanto estiver ativa. O destaque de catálogo permite reproduzir o selo original sem informar um preço anterior.
- Em **Banners**, selecione até três modelos para os três espaços e envie imagens horizontais sem texto ou veículo. A imagem original da V29 Pro é uma ilustração de campanha gerada com base na foto do produto. Ao trocar o fundo, a loja passa a usar a foto recortada do catálogo. Confira a prévia e clique em **Salvar alterações**. Em **Loja e contato**, use o formato 55 + DDD + número.
- A confirmação de compra acontece pelo WhatsApp. Não há cobrança online. O Instagram vem do catálogo.

## Desenvolvimento local

Use Node.js 22.13 ou superior. No Windows, na pasta do projeto, execute `npm.cmd run install:ci` se as dependências estiverem ausentes. Use primeiro o instalador na pasta superior para criar sua chave. Para uma configuração manual do banco, execute `npm.cmd run build` e aplique cada migração pendente de `drizzle` uma vez, em ordem.

```powershell
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_worried_omega_red.sql
npm.cmd run dev -- --hostname localhost --port 5173
```

Ao executar o instalador, a migração é aplicada automaticamente. O painel usa chave própria, sessão de oito horas e cookie HttpOnly. O banco e os uploads são locais. Mantenha o servidor de desenvolvimento restrito à máquina.

## Dados e identidade

O catálogo forneceu as imagens, condições comerciais e o X16. Quando as autonomias divergem, prevalecem as fichas para o site. O cadastro relaciona X18 a X18 Pro e Triciclo a Triciclo T3. Confirme essas correspondências com a loja antes da abertura ao público.

A marca usa preto, branco e #FF3131. O site carrega Poppins localmente e procura Pattanakarn Condensed no dispositivo. Usa Barlow Condensed ExtraBold na ausência da fonte principal. Ao receber a versão licenciada para web, inclua o WOFF2 em `public/fonts` e defina a família Pattanakarn Condensed com peso 800 via @font-face em `app/globals.css`. Revise os títulos no celular e no desktop.

## Página inicial e fichas

Em **Banners e destaques**, altere as seis posições da vitrine. Selecionar um modelo já exibido troca as duas posições. Em **Fotos e textos**, edite cada descrição e adicione até seis fotos. A galeria também exibe ampliações da foto do catálogo. A seção de novidades usa as promoções ativas e a revisão gratuita.

Em **Loja e contato**, configure o endereço completo para ativar o mapa, os e-mails, o horário e os textos institucionais. Os textos de missão, visão e valores são sugestões para aprovação da Sfinge. Confirme as informações de entrega e de assistência antes da publicação. Cadastre a capa e o link do vídeo no YouTube. Sem link, aparece uma prévia estática. O test ride começa em modo de consulta. Ative o recebimento de pedidos para permitir que o cliente sugira uma data pelo WhatsApp. A confirmação é manual. Os dados da Delka não são utilizados.

As rotas /modelos, /promocoes, /produtos/v29-pro, /institucional, /duvidas, /suporte, /regulamentacao, /test-ride e /loja funcionam em localhost. Para voltar à apresentação inicial, use /#iniciofala. Para ir aos destaques, use /#destaques. O controle de preços vale para a página inicial, o catálogo e cada ficha individual.
