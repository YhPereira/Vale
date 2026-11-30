# Vale Localiza

Sistema de localização e controle de ativos para consulta de itens, cadastro de materiais, leitura de etiquetas e acompanhamento de movimentações.

## Tecnologias

- React 19
- Vite
- CSS responsivo
- `localStorage` e `sessionStorage` para dados locais e sessão de demonstração

As imagens utilizadas pela interface ficam na pasta `public/`.

## Executar localmente

1. Instale o [Node.js](https://nodejs.org/).
2. Na pasta do projeto, instale as dependências:

   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

4. Abra no navegador o endereço informado pelo Vite.

Para gerar e pré-visualizar a versão de produção:

```bash
npm run build
npm run preview
```

## Perfis de demonstração

| Usuário | Senha | Perfil |
| --- | --- | --- |
| `gerente` | `vale2026` | Gerente |
| `almoxarife` | `vale2026` | Almoxarife |
| `funcionario` | `vale2026` | Funcionário |

O perfil de funcionário consulta ativos e registra retiradas, mas não pode cadastrar itens. Os dados do inventário e das movimentações são salvos no navegador.
