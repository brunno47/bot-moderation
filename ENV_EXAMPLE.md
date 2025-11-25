Edite o .env criado na raiz do projeto para fazer o bot funcionar.


//Token do bot Discord (obtenha em https://discord.com/developers/applications)
BOT_TOKEN=seu_token_aqui

//id do bot
BOT_ID=seu_bot_id_aqui

//id do serv
GUILD_ID=seu_guild_id_aqui

//canal do menu de verificação
VERIFY_CHANNEL=id_do_canal_de_verificacao

//canal onde as fichas serão aprovadas
APPROVAL_CHANNEL=id_do_canal_de_aprovacao

//cargo pros verificados
VERIFIED_ROLE=id_do_cargo_verificado

//id do dono (use OWNER_IDS para múltiplos owners separados por vírgula)
OWNER_ID=seu_user_id_aqui
//(exemplo: OWNER_IDS=123456789,987654321)
//OWNER_IDS=id1,id2,id3


//logs

# ID do canal de log para saída de canais de voz
LOG_VOICE_LEAVE=

# ID do canal de log para entrada em canais de voz
LOG_VOICE_JOIN=

# ID do canal de log para mensagens deletadas
LOG_MESSAGE_DELETE=

# ID do canal de log para entrada/saída de membros
LOG_MEMBER_JOIN_LEAVE=

# ID do canal de log para banimentos
LOG_BAN=

# ID do canal de log para expulsões (kicks)
LOG_KICK=

# ID do canal de log para castigos (timeouts)
LOG_TIMEOUT=

//auto-delete

# ID do cargo que terá mensagens auto-deletadas quando mencionarem a palavra definida
AUTO_DELETE_ROLE_ID=

# Palavra que ativa o auto-delete (padrão: "tomalerda")
AUTO_DELETE_TRIGGER_WORD=arbaby
```

## Como obter os IDs necessários

1. **BOT_TOKEN**: Obtenha no [Discord Developer Portal](https://discord.com/developers/applications) na seção "Bot"
2. **BOT_ID**: ID do bot (mesmo lugar, ou ative o "Modo Desenvolvedor" no Discord e clique com botão direito no bot)
3. **GUILD_ID**: ID do servidor (Modo Desenvolvedor ativado, clique com botão direito no servidor > Copiar ID)
4. **IDs de Canais e Cargos**: Com Modo Desenvolvedor ativado, clique com botão direito e selecione "Copiar ID"
5. **OWNER_ID**: Seu ID de usuário (Modo Desenvolvedor ativado, clique com botão direito no seu perfil > Copiar ID)

