# Pesquisa ANAER — Planos de Saúde · Como colocar no ar

**Arquitetura:** site estático na **Vercel** → envia as respostas para um **Google Apps Script** → que grava numa **Planilha Google**.
(É o mesmo esquema do convite. Funciona bem aqui: é grátis, a pesquisa é anônima, e o volume, alguns milhares de respostas, fica bem abaixo dos limites do Google.)

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página da pesquisa (perguntas, visual, lógica dos saltos) |
| `logo.svg` / `logo.png` | Logo da ANAER |
| `og-image.png` | Imagem que aparece quando o link é compartilhado no WhatsApp |
| `apple-touch-icon.png` | Ícone quando salvam o site na tela do celular |
| `apps-script.gs` | Código que vai na planilha (não sobe para a Vercel) |

---

## 1. Criar a planilha (≈5 min)

> Crie a planilha **na conta Google da ANAER**, não numa conta pessoal, para que os dados fiquem com a associação.

1. Abra o Google Sheets e crie uma planilha nova, por exemplo **"Pesquisa ANAER – Planos de Saúde (respostas)"**.
2. Vá em **Extensões → Apps Script**.
3. Apague o que estiver lá, cole todo o conteúdo de `apps-script.gs` e salve (💾).
4. No seletor de funções lá em cima, escolha **`setup`** e clique em **Executar**. Autorize quando o Google pedir (*Avançado → Acessar projeto*). Isso cria a aba **Respostas** com o cabeçalho e ajusta o fuso para horário de Brasília.
5. Clique em **Implantar → Nova implantação**:
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
6. Copie a **URL do app da Web** (termina em `/exec`).

✅ Teste: abra essa URL no navegador. Deve aparecer `{"ok":true,"status":"Pesquisa ANAER no ar"}`.

## 2. Ligar o site à planilha

No `index.html`, procure esta linha (perto do começo do `<script>`):

```js
const SCRIPT_URL = "COLE_AQUI_A_URL_DO_APPS_SCRIPT";
```

e cole a URL do passo 1.6 entre as aspas.

> Enquanto a URL não estiver colada, a página funciona em **modo de teste**: mostra uma faixa dourada avisando e não envia nada.

## 3. Publicar na Vercel

1. Suba a pasta para um repositório no GitHub (ou arraste a pasta em **vercel.com → Add New → Project**).
2. Framework: **Other**. Não precisa de comando de build.
3. Deploy.

**Domínio (recomendado):** use um subdomínio da ANAER, por exemplo `pesquisa.anaer.org`
(Vercel → Project → Settings → Domains, depois criar o CNAME no DNS do anaer.org).
Como a pesquisa fala de plano de saúde e valores, um endereço oficial passa mais confiança do que `algumacoisa.vercel.app`.

**Depois de ter o endereço final**, troque `https://SEU-DOMINIO` no `index.html` (linha do `og:image`) pelo endereço real, para a imagem aparecer no WhatsApp.

## 4. Teste final

Responda uma vez pelo celular e confira se a linha apareceu na aba **Respostas**. Depois apague essa linha de teste.

---

## Como a página funciona

- **5 etapas** (Perfil → Plano atual → Plano desejado → Telemedicina → Final) com barra de progresso.
- **Saltos:** "Não possuo" na 7 esconde as perguntas 8 a 12. "Não" na 17 esconde a 18. As perguntas puladas ficam em branco na planilha.
- **Obrigatórias:** todas, exceto 1, 6 e 19 (marcadas como opcionais no documento).
- **"Outra/Outro":** abre um campo para escrever. Na planilha fica como `Outra: POA`.
- **Rascunho automático:** se a pessoa fechar a aba no meio, ao voltar continua de onde parou.
- **Envio duplo:** cada resposta tem um ID. Se tocarem em "Enviar" duas vezes, só uma linha é gravada.
- **Depois de enviar**, o aparelho mostra a tela de agradecimento. Tem um link discreto "Outra pessoa vai responder neste aparelho" (para casais/colegas que dividem o celular).
- **Anônima:** não pede nome, e-mail, CPF nem telefone, e não registra IP.
- **Origem do link (opcional):** se divulgar com `?origem=whatsapp`, `?origem=instagram` ou `?origem=email` no fim do link, a coluna "Origem do link" mostra de onde a pessoa veio.

## Se precisar mudar o código da planilha depois

Edite o Apps Script e vá em **Implantar → Gerenciar implantações → ✏️ Editar → Versão: Nova versão → Implantar**.
Assim a URL continua a mesma e não precisa mexer no site. (Se criar uma *nova implantação*, a URL muda.)

## Compartilhar os resultados com a operadora

Compartilhe a planilha como **Leitor**, ou baixe em **Arquivo → Fazer download → .xlsx/.csv**.
