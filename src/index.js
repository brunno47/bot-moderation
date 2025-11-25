require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { Client, IntentsBitField, Partials, Collection } = require('discord.js');

// Validação de variáveis de ambiente obrigatórias
const requiredEnvVars = ['BOT_TOKEN', 'BOT_ID', 'MONGODB'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
    console.error('❌ Erro: As seguintes variáveis de ambiente são obrigatórias e não foram encontradas:');
    missingVars.forEach(varName => console.error(`   - ${varName}`));
    console.error('\nPor favor, preencha o arquivo .env com todas as variáveis necessárias.');
    process.exit(1);
}

const client = new Client({
    intents: [
        IntentsBitField.Flags.Guilds,
        IntentsBitField.Flags.GuildMembers,
        IntentsBitField.Flags.GuildMessages,
        IntentsBitField.Flags.MessageContent,
        IntentsBitField.Flags.GuildVoiceStates,
    ],
    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.GuildMember,
    ],
});

// Conecta ao MongoDB com tratamento de erro
mongoose.connect(process.env.MONGODB).catch(err => {
    console.error('❌ Erro ao conectar ao MongoDB:', err.message);
    console.error('Verifique se a string de conexão MONGODB está correta no arquivo .env');
    process.exit(1);
});

client.commands = new Collection();
client.approvalEmbedConfig = new Map();

// Função helper para verificar se um usuário é owner
client.isOwner = function(userId) {
    if (process.env.OWNER_IDS) {
        const owners = process.env.OWNER_IDS.split(',').map(id => id.trim());
        return owners.includes(userId);
    }
    return process.env.OWNER_ID === userId;
};

module.exports = client;

const handlersPath = path.join(__dirname, 'handlers');
fs.readdirSync(handlersPath).forEach((handler) => {
    require(path.join(handlersPath, handler))(client);
});

client.login(process.env.BOT_TOKEN);