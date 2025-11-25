const { deleteUserMessages } = require('../utils/helpers');
require('dotenv').config();

// Configurações opcionais para auto-deletar mensagens de usuários com cargo específico
const ROLE_ID = process.env.AUTO_DELETE_ROLE_ID;
const TRIGGER_WORD = process.env.AUTO_DELETE_TRIGGER_WORD || "arbaby";

module.exports = (client) => {
    client.on("messageCreate", async (message) => {
        // Early returns para otimizar performance
        if (message.author.bot || !message.guild) return;
        
        // Se não estiver configurado, não executa
        if (!ROLE_ID || !TRIGGER_WORD) return;
        
        if (!message.content.toLowerCase().includes(TRIGGER_WORD)) return;

        try {
            // Busca o membro no servidor (com cache quando possível)
            const member = message.member || await message.guild.members.fetch(message.author.id);
            
            // Verifica se o membro tem o cargo específico
            if (!member.roles.cache.has(ROLE_ID)) return;

            // Deleta todas as mensagens do usuário no canal
            await deleteUserMessages(message.channel, message.author.id);

        } catch (error) {
            console.error("Erro ao processar auto-delete:", error);
        }
    });
};

