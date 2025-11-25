const { logBan } = require('../utils/logger');

module.exports = (client) => {
    client.on('guildBanAdd', async (ban) => {
        // Busca quem baniu o usuário nos audit logs
        let executor = null;
        try {
            const auditLogs = await ban.guild.fetchAuditLogs({
                limit: 1,
                type: 22 // MEMBER_BAN_ADD
            });

            const banLog = auditLogs.entries.first();
            
            // Verifica se o log corresponde ao banimento e é recente (últimos 5 segundos)
            if (banLog && 
                banLog.target.id === ban.user.id &&
                Date.now() - banLog.createdTimestamp < 5000) {
                executor = banLog.executor;
            }
        } catch (error) {
            console.error('Erro ao verificar audit logs para banimento:', error);
        }
        
        await logBan(client, ban, executor);
    });
};

