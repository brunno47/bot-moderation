# 🤖 Discord Bot - Verificação por Indicação

Um bot completo de verificação por indicação para Discord desenvolvido em JavaScript usando Discord.js v14. Permite que novos membros sejam verificados através de indicação de membros já verificados, com sistema de aprovação por staff e logs completos de eventos.

## 📋 Funcionalidades

- ✅ **Sistema de Verificação por Indicação**: Membros verificam novos usuários através de um menu interativo
- 🎨 **Personalização Completa de Embeds**: Customize todas as embeds do bot (verificação, aprovação, banimento)
- 📝 **Sistema de Aprovação de Fichas**: Staff aprova ou nega verificações através de botões
- 📊 **Logs Completos de Eventos**: Sistema de logs para todos os eventos importantes do servidor
  - Entrada/saída de membros
  - Mensagens deletadas
  - Banimentos e expulsões
  - Castigos (timeouts)
  - Entrada/saída de canais de voz
- 🔧 **Comandos de Moderação**: Comandos úteis para gerenciar o servidor
- 🗑️ **Auto-Delete Configurável**: Sistema opcional de auto-delete de mensagens por cargo

## 🚀 Pré-requisitos

Antes de começar, certifique-se de ter:

- **Node.js** 16.9.0 ou superior ([Download](https://nodejs.org/))
- **MongoDB** (local ou [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **Bot do Discord** criado no [Discord Developer Portal](https://discord.com/developers/applications)
- **Git** (opcional, para clonar o repositório)

## 📦 Instalação

### 1. Clone ou Baixe o Repositório

```bash
git clone https://github.com/seu-usuario/discord-bot-verificacao.git
cd discord-bot-verificacao
```

Ou baixe o arquivo ZIP e extraia em uma pasta.

### 2. Instale as Dependências

```bash
npm install
```

### 3. Configure as Variáveis de Ambiente

1. Crie um arquivo `.env` na raiz do projeto
2. Copie o conteúdo do arquivo `ENV_EXAMPLE.md` ou use o exemplo abaixo:

```env
# ============================================
# CONFIGURAÇÕES OBRIGATÓRIAS
# ============================================

BOT_TOKEN=seu_token_aqui
BOT_ID=seu_bot_id_aqui
GUILD_ID=seu_guild_id_aqui
VERIFY_CHANNEL=id_do_canal_de_verificacao
APPROVAL_CHANNEL=id_do_canal_de_aprovacao
VERIFIED_ROLE=id_do_cargo_verificado
OWNER_ID=seu_user_id_aqui
MONGODB=sua_string_de_conexao_mongodb

# ============================================
# CONFIGURAÇÕES OPCIONAIS - LOGS
# ============================================

LOG_VOICE_LEAVE=
LOG_VOICE_JOIN=
LOG_MESSAGE_DELETE=
LOG_MEMBER_JOIN_LEAVE=
LOG_BAN=
LOG_KICK=
LOG_TIMEOUT=

# ============================================
# CONFIGURAÇÕES OPCIONAIS - AUTO DELETE
# ============================================

AUTO_DELETE_ROLE_ID=
AUTO_DELETE_TRIGGER_WORD=arbaby
```

### 4. Execute o Bot

```bash
npm start
```

Ou use o arquivo `start.bat` (Windows):

```bash
src/start.bat
```

## ⚙️ Configuração Detalhada

### Variáveis de Ambiente Obrigatórias

| Variável | Descrição | Como Obter |
|----------|-----------|------------|
| `BOT_TOKEN` | Token de autenticação do bot | [Discord Developer Portal](https://discord.com/developers/applications) > Bot > Token |
| `BOT_ID` | ID único do bot | Developer Portal ou clique com botão direito no bot (Modo Desenvolvedor) |
| `GUILD_ID` | ID do servidor Discord | Clique com botão direito no servidor > Copiar ID (Modo Desenvolvedor) |
| `VERIFY_CHANNEL` | Canal onde o menu de verificação será enviado | Clique com botão direito no canal > Copiar ID |
| `APPROVAL_CHANNEL` | Canal onde as fichas serão enviadas para aprovação | Clique com botão direito no canal > Copiar ID |
| `VERIFIED_ROLE` | Cargo dado aos membros verificados | Clique com botão direito no cargo > Copiar ID |
| `OWNER_ID` | ID do dono do bot | Clique com botão direito no seu perfil > Copiar ID |
| `MONGODB` | String de conexão do MongoDB | Veja exemplos abaixo |

**Nota**: Para usar múltiplos owners, use `OWNER_IDS` separado por vírgula:
```env
OWNER_IDS=123456789,987654321,111222333
```

### Configuração do MongoDB

#### MongoDB Local:
```env
MONGODB=mongodb://localhost:27017/nome_do_banco
```

#### MongoDB Atlas (Recomendado):
```env
MONGODB=mongodb+srv://usuario:senha@cluster.mongodb.net/nome_do_banco?retryWrites=true&w=majority
```

### Variáveis Opcionais

#### Logs
Configure os IDs dos canais onde você deseja receber logs de eventos específicos. Deixe em branco se não quiser usar determinado log.

#### Auto-Delete
- `AUTO_DELETE_ROLE_ID`: ID do cargo que terá mensagens auto-deletadas
- `AUTO_DELETE_TRIGGER_WORD`: Palavra que ativa o auto-delete (padrão: "arbaby")

## 📝 Comandos Disponíveis

### Comandos de Configuração (Apenas Owners)

| Comando | Descrição |
|---------|-----------|
| `/setup` | Configura o menu de verificação no canal especificado. Permite personalizar a embed antes de enviar. |
| `/config-approval` | Configura a embed de aprovação de fichas. Personalize como as fichas aparecem no canal de aprovação. |

### Comandos de Moderação

| Comando | Descrição | Permissões |
|---------|-----------|------------|
| `/ban` | Bane um usuário do servidor com motivo personalizado. Permite personalizar a embed de banimento. | Banir Membros |
| `/clear` | Deleta mensagens de um canal (1-100). Pode filtrar por usuário específico. | Gerenciar Mensagens |

## 🎯 Como Usar

### 1. Configurar o Menu de Verificação

1. Execute o comando `/setup` no servidor
2. Personalize a embed usando o menu de seleção
3. Clique em "✅ Confirmar e Enviar"
4. O menu será enviado no canal configurado em `VERIFY_CHANNEL`

### 2. Processo de Verificação

1. Um novo membro clica no menu de verificação
2. Seleciona um membro que já conhece no servidor
3. Uma ficha é enviada no canal de aprovação (`APPROVAL_CHANNEL`)
4. Um staff aprova ou nega a verificação
5. Se aprovado, o membro recebe o cargo de verificado

### 3. Personalização de Embeds

Todos os comandos que geram embeds (`/setup`, `/config-approval`, `/ban`) permitem personalização completa:
- Título
- Descrição
- Cor (formato hex)
- Thumbnail (imagem pequena)
- Imagem (imagem grande)
- Footer (rodapé)

## 📁 Estrutura do Projeto

```
Bot verificação/
├── src/
│   ├── commands/          # Comandos do bot
│   │   ├── info/          # Comandos de informação/configuração
│   │   └── mod/            # Comandos de moderação
│   ├── events/            # Eventos do Discord
│   ├── handlers/          # Handlers de comandos e eventos
│   ├── models/            # Modelos do MongoDB
│   ├── utils/             # Funções utilitárias
│   ├── index.js           # Arquivo principal
│   └── start.bat          # Script de inicialização (Windows)
├── .env                   # Variáveis de ambiente (criar você mesmo)
├── .gitignore
├── package.json
├── README.md
└── ENV_EXAMPLE.md         # Exemplo de variáveis de ambiente
```

## 🔧 Troubleshooting

### O bot não inicia

- ✅ Verifique se todas as variáveis obrigatórias estão preenchidas no `.env`
- ✅ Certifique-se de que o `BOT_TOKEN` está correto
- ✅ Verifique se o MongoDB está rodando e a string de conexão está correta
- ✅ Confirme que o Node.js está na versão 16.9.0 ou superior

### Comandos não aparecem

- ✅ Verifique se o `BOT_ID` está correto
- ✅ Confirme que o bot tem as permissões necessárias no servidor
- ✅ Aguarde alguns minutos após iniciar o bot (comandos podem levar até 1 hora para aparecer)

### Erro ao adicionar cargo

- ✅ Verifique se o `VERIFIED_ROLE` está correto
- ✅ Confirme que o bot tem permissão para gerenciar cargos
- ✅ O cargo do bot deve estar acima do cargo de verificado na hierarquia

### Logs não funcionam

- ✅ Verifique se os IDs dos canais de log estão corretos
- ✅ Confirme que o bot tem permissão para enviar mensagens nos canais de log
- ✅ Variáveis de log são opcionais - deixe em branco se não quiser usar

## 🛡️ Permissões Necessárias

O bot precisa das seguintes permissões no servidor:

- ✅ Ver Canais
- ✅ Enviar Mensagens
- ✅ Gerenciar Mensagens
- ✅ Ler Histórico de Mensagens
- ✅ Embed Links
- ✅ Anexar Arquivos
- ✅ Gerenciar Cargos
- ✅ Banir Membros
- ✅ Ver Logs de Auditoria

**Link de convite com permissões**: [Gerar Link](https://discord.com/api/oauth2/authorize?client_id=SEU_BOT_ID&permissions=8&scope=bot%20applications.commands)

## 📚 Tecnologias Utilizadas

- **Discord.js** v14.14.1 - Biblioteca para interagir com a API do Discord
- **Mongoose** v8.1.1 - ODM para MongoDB
- **dotenv** v16.4.1 - Gerenciamento de variáveis de ambiente
- **Node.js** - Runtime JavaScript

## 👥 Autores

- **Brunno & Jaz47**

## 📄 Licença

Este projeto está sob a licença ISC.

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

## 📞 Suporte

Se você encontrar algum problema ou tiver dúvidas:

1. Verifique a seção [Troubleshooting](#-troubleshooting)
2. Abra uma [issue](https://github.com/seu-usuario/discord-bot-verificacao/issues) no GitHub
3. Verifique a documentação do [Discord.js](https://discord.js.org/)

---

⭐ Se este projeto foi útil para você, considere dar uma estrela no repositório!
