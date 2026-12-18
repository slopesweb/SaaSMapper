![SaaSMapper — EXTUTIL](docs/assets/banner.png)

# SaaSMapper em português

[**Abrir demonstração**](https://slopesweb.github.io/SaaSMapper/) · [English](README.md) · [Licença MIT](LICENSE) · [Versões](https://github.com/slopesweb/SaaSMapper/releases)

Compare a mesma tarefa em diferentes produtos SaaS. Organize capturas, oculte dados sensíveis e registre o que você conseguiu verificar. Os relatórios podem ser consultados offline.

## Instalação

Com Git e Node.js LTS 22.2 ou superior, execute no terminal os comandos abaixo. A aplicação não exige pacotes npm adicionais em tempo de execução.

```sh
git clone https://github.com/slopesweb/SaaSMapper.git
cd SaaSMapper
npm run ui
```

Abra o endereço indicado, normalmente **http://127.0.0.1:4317**. O título padrão é **Visual Catalog**. Em **Language**, escolha **Português (Brasil)**. Encerre com Ctrl+C.

## Primeira comparação

1. Crie um projeto e cadastre um perfil por produto. Use os mesmos nomes nos itens da lista de verificação para alinhar a matriz.
2. Navegue manualmente em um ambiente autorizado. Importe um PNG ou JPEG, cole uma imagem ou escolha uma janela.
3. Cubra dados sensíveis com tarjas antes de incluir anotações. Revise e aprove cada imagem antes de salvar.
4. Carregue as duas capturas na área de comparação. Registre o que verificou e justifique os itens ignorados ou indisponíveis.
5. Exporte o ZIP, extraia os arquivos e abra index.html. Para recuperar um projeto, use o backup JSON.

![Demonstração ilustrada com dados fictícios](docs/assets/walkthrough.gif)

No exemplo de [Opal](docs/assets/opal.png), falta conferir a exportação. Em [Cove](docs/assets/cove.png), ela ficou fora do escopo. Esses registros descrevem a pesquisa e não permitem concluir que os produtos carecem desse recurso.

## Privacidade

Os dados ficam na pasta local `workspace/`. Defina `SAASMAPPER_STORAGE` para escolher outro local. Confira o conteúdo de relatórios e backups antes de compartilhá-los. Nunca publique informações de clientes em issues.

## Contato da EXTUTIL

Para suporte ou dúvidas sobre o produto, fale conosco no Brasil.

[extutil.com](https://extutil.com/) · [slopesweb@gmail.com](mailto:slopesweb@gmail.com) · [+55 (77) 99944-8117](tel:+5577999448117) · [WhatsApp](https://wa.me/5577999448117)

[Relate uma vulnerabilidade em privado pelo GitHub](https://github.com/slopesweb/SaaSMapper/security/advisories/new). Evite divulgar detalhes em issues públicas ou pelo WhatsApp. A [política de segurança](SECURITY.md) explica como entrar em contato por e-mail.

[Guia de uso em inglês](docs/USER_GUIDE.md) · [Segurança](SECURITY.md) · [Contribuições](CONTRIBUTING.md)
