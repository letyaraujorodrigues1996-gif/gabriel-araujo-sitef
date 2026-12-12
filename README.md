# Gabriel Araujo — Site profissional

Site de **Gabriel Araujo** (fisioterapeuta, CREFITO 464695) — Vitalité Fisioterapia
e Pilates, Viana-MA. Astro + Tailwind CSS, página única, curta e direta:
hero, serviços/condições, Pilates com valores, sobre/formação e contato
(WhatsApp + agendamento online).

## Rodar localmente

Requer Node.js 18.17+.

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:4321
npm run build    # gera a versão final em dist/
npm run preview  # prévia da versão final
```

## Estrutura

```
src/pages/index.astro     # página única (todas as seções)
src/styles/global.css     # Tailwind + cores Vitalité (navy/teal/verde) + animações
public/images/            # foto do Gabriel (fundo vermelho)
public/favicon.svg
astro.config.mjs          # trocar `site` pelo domínio final
```

## Publicar (deploy)

### Vercel (deploy automático a cada push na `main`)
Repositório: `letyaraujorodrigues1996-gif/gabriel-araujo-sitef`.
O `vercel.json` já define framework Astro, build `npm run build` e saída `dist`.

1. Conecte a Vercel ao Muse pelo link de conexão enviado no chat
   (ou entre em [vercel.com](https://vercel.com) com a conta GitHub).
2. **Add New → Project** e importe `gabriel-araujo-sitef`.
3. Confirme Astro / `npm run build` / `dist` e clique em **Deploy**.
4. A partir daí, todo push na branch `main` publica automaticamente.
   Domínio próprio é opcional, depois, em **Settings → Domains**; ao
   conectar, atualize o campo `site` em `astro.config.mjs`.

### GitHub Pages
1. No repositório: **Settings → Pages → Source: GitHub Actions**.
2. Use o workflow oficial do Astro (`withastro/action`) — ou publique a pasta
   `dist/` gerada por `npm run build`.
3. Se o endereço for `usuario.github.io/gabriel-araujo-site`, defina em
   `astro.config.mjs`: `base: '/gabriel-araujo-site'` e
   `site: 'https://usuario.github.io'`. Com domínio próprio, `base` não é
   necessário.

## Regras de conteúdo (não alterar sem o Gabriel)
- Nome profissional: **Gabriel Araujo** (sem acento) · Instagram **@dr.garaujo**
- Só a foto sentado com fundo vermelho.
- Só valores de Pilates no site (R$ 170 / R$ 200 / R$ 360) — valores de
  consulta/avaliação/sessões **não** aparecem (curiosidade → WhatsApp).
- Não divulgar quantidade de alunos ativos. "Turmas pequenas" pode ficar.
- Não inventar depoimentos, resultados ou credenciais.
- WhatsApp: https://wa.me/5598988273260 · Agendamento:
  https://calendly.com/sr-gabriel-ara/avaliacao-de-fisioterapia
- Endereço: R. Dois de Novembro, 195, Viana-MA · Seg–sex 6:30–20h, sáb 8–12h.
