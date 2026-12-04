🔗 Acesse o aplicativo: https://localize-equipe.vercel.app

Localize — Sistema de Gestão de Ativos e Inventário

O Localize é uma aplicação web progressiva (PWA) desenvolvida para o controle, rastreamento e gestão de patrimônio, ferramentas e insumos em tempo real. Projetado para almoxarifados, oficinas, indústrias e operações logísticas, o sistema elimina a perda de tempo na busca por itens (substituindo controles manuais e planilhas) e garante rastreabilidade total de retiradas, devoluções e manutenções.

O que dá para fazer no app

Painel Geral (Início): Visualizar indicadores em tempo real de ativos disponíveis, em uso e em manutenção.

Pesquisar Ativos: Localizar instantaneamente itens por nome, código de patrimônio (PAT), categoria, setor ou status operacional (Disponível, Em Uso, Em Manutenção).

Cadastrar Materiais: Registrar novos equipamentos e materiais com código de etiqueta, categoria, setor e localização exata (prateleira/armário), disponível para perfis autorizados.

Leitor de QR Code e Código de Barras: Identificar itens via câmera do dispositivo ou digitação rápida para registrar retiradas, devoluções ou envio para manutenção na hora.

Histórico de Movimentações: Acompanhar o registro auditável completo de quem retirou ou devolveu cada ativo, com data, hora, estado de devolução e observações.

Sincronização em Nuvem e Suporte PWA: Dados salvos em tempo real no Supabase e possibilidade de instalar o sistema diretamente no celular ou desktop como aplicativo nativo.

Como usar

Acesse o link do sistema na Vercel no topo desta página e entre com um dos perfis de demonstração (ex.: usuário gerente / senha localize2026).

Na aba Pesquisar, localize o equipamento desejado pelo nome ou filtre pelo status Disponível para ver o setor e a prateleira exata.

Para retirar ou devolver um item, acesse Leitura de Código, escaneie ou digite o código patrimonial (ex.: PAT-2201), informe o responsável e confirme a operação.

Confira o histórico atualizado imediatamente na aba Histórico.

(Nota: salve um print da tela do site rodando na Vercel como public/print-sistema.png para que a imagem seja exibida aqui).

Como instalar no celular (PWA)

Android (Google Chrome):

Abra o link do Localize no navegador Google Chrome.

Toque no menu de três pontos (⋮) no canto superior direito.

Selecione Adicionar à tela inicial ou Instalar aplicativo e confirme.

iPhone / iOS (Safari):

Abra o link do Localize no Safari.

Toque no ícone de Compartilhar (quadrado com seta para cima na barra inferior).

Role as opções, toque em Adicionar à Tela de Início e confirme em Adicionar.

Tecnologias Utilizadas

Front-end: React 19 + Vite, HTML5 e CSS3 responsivo

PWA: vite-plugin-pwa (Manifesto Web, ícones e Service Worker para instalação mobile/desktop)

Back-end & Banco de Dados: Supabase (PostgreSQL, API REST e controle de perfis)

Hospedagem & Versionamento: Vercel e GitHub

Equipe e Divisão de Tarefas

Yuri Honorato: Arquitetura e integração com o Supabase (modelagem SQL das tabelas assets, movements e profiles, camada de repositório de dados), lógica de movimentação de ativos e versionamento no GitHub.

Filipe Rodrigues: Desenvolvimento da interface front-end em React, estilização responsiva, identidade visual e configurações de PWA, além da documentação de uso.

Estrutura do Projeto e Execução Local

localize/
├── public/                                      # Imagens, ícones PWA e manual de utilização
├── src/
│   ├── lib/
│   │   ├── inventoryRepository.js               # Camada de comunicação com o banco de dados
│   │   └── supabase.js                          # Inicialização do cliente Supabase
│   ├── App.jsx                                  # Interface principal e fluxos da aplicação
│   └── main.jsx                                 # Ponto de entrada React
├── supabase/
│   └── migrations/
│       └── 20261201163000_create_localize_schema.sql  # Migração inicial do banco
├── .env.example                                 # Modelo de variáveis de ambiente
├── index.html                                   # Estrutura HTML base
├── package.json                                 # Dependências e scripts do projeto
├── script.sql                                   # Script SQL para criação das tabelas
├── style.css                                    # Folha de estilos principal
└── vite.config.js                               # Configuração do bundler Vite e PWA



Como rodar localmente

Clone o repositório e instale as dependências:

git clone https://github.com/YhPereira/Vale.git
cd Vale
npm install


Configure o arquivo .env a partir do .env.example com suas credenciais do Supabase (VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY).

Execute o script script.sql no SQL Editor do Supabase e inicie o servidor local com npm run dev.