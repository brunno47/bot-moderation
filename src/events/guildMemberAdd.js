const { logMemberJoin } = require('../utils/logger');

module.exports = (client) => {
    client.on('guildMemberAdd', async (member) => {
        // Ignora bots
        if (member.user.bot) return;
        
        await logMemberJoin(client, member);
    });
};

