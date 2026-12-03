# Localize

Sistema de localização e controle de ativos para consulta de itens, cadastro de materiais, leitura de etiquetas e acompanhamento de movimentações.

## Tecnologias

- React 19
- Vite
- CSS responsivo
- Supabase para banco de dados, autenticação e perfis
- `localStorage` e `sessionStorage` como respaldo local e persistência de sessão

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

O build de produção inclui o manifesto e o service worker da PWA. Publique o conteúdo de `dist/` em um servidor HTTPS para permitir a instalação pelo navegador. A interface carregada anteriormente fica disponível offline; autenticação e sincronização com o Supabase precisam de conexão.

## Perfis de demonstração

| Usuário | Senha | Perfil |
| --- | --- | --- |
| `gerente` | `localize2026` | Gerente |
| `almoxarife` | `localize2026` | Almoxarife |
| `funcionario` | `localize2026` | Funcionário |

O perfil de funcionário consulta ativos e registra retiradas, mas não pode cadastrar itens. Quando o Supabase está configurado, os dados são persistidos no banco remoto; sem a configuração, o sistema continua disponível com dados locais no navegador.

## Conectar ao Supabase

1. Copie `.env.example` para `.env.local`.
2. Informe a URL e a chave publicável do projeto em `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Execute a migration `supabase/migrations/20261201163000_create_localize_schema.sql` no SQL Editor do projeto.
4. Reinicie o servidor Vite.

O cliente usa apenas a chave publicável do Supabase. Nunca coloque chaves `service_role` ou outros segredos em arquivos `VITE_*`.
