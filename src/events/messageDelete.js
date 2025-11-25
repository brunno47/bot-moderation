const { logMessageDelete } = require('../utils/logger');

module.exports = (client) => {
    client.on('messageDelete', async (message) => {
        // Ignora bots e DMs
        if (message.author?.bot || !message.guild) return;
        
        // Tenta buscar quem deletou a mensagem nos audit logs
        let executor = null;
        try {
            const auditLogs = await message.guild.fetchAuditLogs({
                limit: 1,
                type: 72 // MESSAGE_DELETE
            });

            const deleteLog = auditLogs.entries.first();
            
            // Verifica se o log corresponde à mensagem e é recente (últimos 5 segundos)
            if (deleteLog && 
                deleteLog.target.id === message.author.id &&
                Date.now() - deleteLog.createdTimestamp < 5000) {
                executor = deleteLog.executor;
            }
        } catch (error) {
            // Ignora erros de audit logs
        }
        
        await logMessageDelete(client, message, executor);
    });
};

