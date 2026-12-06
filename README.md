# SaaSMapper — START

Kit inicial EXTUTIL. Codinome imutável: `SaaSMapper`. Produto: catálogo visual para benchmarking de interfaces de SaaS a partir de capturas autorizadas, revisadas pelo operador.

## Iniciar no Codex

1. Descompacte em uma pasta dedicada e abra-a no Codex.
2. Instale Node.js 22+ e Git. Execute `npm test`.
3. Execute `git init -b main`, `git add .` e `git commit -m "chore: bootstrap SaaSMapper"`.
4. Crie um repositório GitHub **privado**, confirme a conta e o nome, associe o remote e faça push da base. Não publique capturas, contas ou sessões.
5. Cole integralmente `START_PROMPT.md` no Codex. Autorize o trabalho de implementação local e testes. O agente deverá iniciar pelo GitHub Spec Kit, preservando o kit.

## MVP já executável

Sem dependências externas. Capture imagens pelo navegador ou ferramenta do sistema durante navegação manual autorizada em uma conta de demonstração. Revise e oculte dados pessoais/segredos antes de importar.

```bash
npm test
node src/cli.mjs import --profile wassenger --image ./screen.png --title "Dashboard" --section "Overview" --approved
node src/cli.mjs build --profile wassenger
```

Abra `workspace/wassenger/index.html`. O resultado é local, com inventário JSON e imagens identificadas por SHA-256. `--approved` declara que o operador verificou permissão e conteúdo da imagem. Não é um mecanismo de obtenção de permissão.

## Próximas etapas

- P0: bootstrap, segurança, Spec Kit, testes e catálogo local.
- P1: interface local para importar, etiquetar e revisar capturas.
- P2: captura sob comando explícito usando navegador interativo; operador navega e aprova cada imagem. Não automatizar navegação em sites de terceiros.
- P3: comparação visual, exportação e cobertura de checklist manual.
- P4: validar primeiro Wassenger, depois Respond.io e WATI.io, separadamente.

Perfis iniciais são placeholders, não inventários verificados de funcionalidades.

## Local catalog console

From the implementation checkout, use Node.js 22.2+:

```bash
npm test
npm run ui
```

Open the loopback address printed in the terminal (default
`http://127.0.0.1:4317`). Use `SAASMAPPER_BRAND` to set the display name
and `SAASMAPPER_PORT` to select a different port.

Choose or create a profile. Import a reviewed PNG/JPEG, paste a screenshot,
or explicitly open the capture picker from the console and select a tab.
Review the preview, apply local black masks if needed, then approve storage.
Screen source selection depends on the browser and desktop. A system screenshot
can be pasted or imported in environments without a compatible picker.

Use profile coverage to record checklist status and reasons. From Compare,
select two screenshots for visual review or download the portable report.
Extract the ZIP and open its `index.html` locally. Default storage is the ignored
`workspace/` directory. The ZIP is limited to 128 MiB of files and 10,000 entries.

The optional browser regression uses Playwright, Chromium and `unzip`.
With Playwright installed separately and browser binaries available, run
`SAASMAPPER_PLAYWRIGHT=/path/to/playwright/index.mjs node scripts/browser-check.mjs`.
See [validation](VALIDATION.md) and the [Wassenger pilot checklist](docs/OPERATOR.md).
