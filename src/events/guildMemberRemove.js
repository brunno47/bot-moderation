const { logMemberLeave, logKick } = require('../utils/logger');

module.exports = (client) => {
    client.on('guildMemberRemove', async (member) => {
        // Ignora bots
        if (member.user.bot) return;

        // Tenta verificar se foi um kick através dos audit logs
        try {
            const auditLogs = await member.guild.fetchAuditLogs({
                limit: 1,
                type: 20 // MEMBER_KICK
            });

            const kickLog = auditLogs.entries.first();
            
            // Se encontrou um log de kick recente (últimos 5 segundos) e o usuário corresponde
            if (kickLog && 
                kickLog.target.id === member.user.id &&
                Date.now() - kickLog.createdTimestamp < 5000) {
                // Foi um kick
                await logKick(
                    client, 
                    member, 
                    kickLog.executor, 
                    kickLog.reason
                );
            } else {
                // Foi uma saída voluntária
                await logMemberLeave(client, member);
            }
        } catch (error) {
            // Em caso de erro, assume que foi saída voluntária
            console.error('Erro ao verificar audit logs:', error);
            await logMemberLeave(client, member);
        }
    });
};

