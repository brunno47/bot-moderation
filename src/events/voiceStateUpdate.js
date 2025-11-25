const { logVoiceJoin, logVoiceLeave } = require('../utils/logger');

module.exports = (client) => {
    client.on('voiceStateUpdate', async (oldState, newState) => {
        // Ignora bots
        if (newState.member?.user.bot || oldState.member?.user.bot) return;

        // Usuário saiu de um canal de voz
        if (oldState.channel && !newState.channel) {
            await logVoiceLeave(client, oldState.member, oldState.channel);
        }
        
        // Usuário entrou em um canal de voz
        if (!oldState.channel && newState.channel) {
            await logVoiceJoin(client, newState.member, newState.channel);
        }
        
        // Usuário mudou de canal de voz
        if (oldState.channel && newState.channel && oldState.channel.id !== newState.channel.id) {
            await logVoiceLeave(client, oldState.member, oldState.channel);
            await logVoiceJoin(client, newState.member, newState.channel);
        }
    });
};

