const { logTimeout } = require('../utils/logger');

module.exports = (client) => {
    client.on('guildMemberUpdate', async (oldMember, newMember) => {
        // Ignora bots
        if (newMember.user.bot) return;

        // Verifica se um timeout foi aplicado
        if (!oldMember.communicationDisabledUntil && newMember.communicationDisabledUntil) {
            // Timeout foi aplicado
            try {
                // Busca nos audit logs quem aplicou o timeout
                const auditLogs = await newMember.guild.fetchAuditLogs({
                    limit: 1,
                    type: 24 // MEMBER_UPDATE (timeout)
                });

                const timeoutLog = auditLogs.entries.first();
                
                // Verifica se o log corresponde ao membro e é recente (últimos 5 segundos)
                if (timeoutLog && 
                    timeoutLog.target.id === newMember.user.id &&
                    Date.now() - timeoutLog.createdTimestamp < 5000) {
                    await logTimeout(
                        client,
                        newMember,
                        timeoutLog.executor,
                        timeoutLog.reason,
                        newMember.communicationDisabledUntil
                    );
                } else {
                    // Se não encontrou o log, registra sem executor
                    await logTimeout(
                        client,
                        newMember,
                        null,
                        'Sem motivo especificado',
                        newMember.communicationDisabledUntil
                    );
                }
            } catch (error) {
                console.error('Erro ao verificar audit logs para timeout:', error);
                // Registra sem executor em caso de erro
                await logTimeout(
                    client,
                    newMember,
                    null,
                    'Sem motivo especificado',
                    newMember.communicationDisabledUntil
                );
            }
        }
    });
};

