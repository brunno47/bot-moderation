const { EmbedBuilder } = require('discord.js');
require('dotenv').config();

// IDs dos canais de log (configurados via variáveis de ambiente)
const LOG_CHANNELS = {
    VOICE_LEAVE: process.env.LOG_VOICE_LEAVE,
    VOICE_JOIN: process.env.LOG_VOICE_JOIN,
    MESSAGE_DELETE: process.env.LOG_MESSAGE_DELETE,
    MEMBER_JOIN_LEAVE: process.env.LOG_MEMBER_JOIN_LEAVE,
    BAN: process.env.LOG_BAN,
    KICK: process.env.LOG_KICK,
    TIMEOUT: process.env.LOG_TIMEOUT,
};

/**
 * Envia uma mensagem de log para um canal específico
 * @param {Client} client - Cliente do Discord
 * @param {string} channelId - ID do canal de log
 * @param {EmbedBuilder|string} content - Conteúdo a ser enviado (embed ou string)
 */
async function sendLog(client, channelId, content) {
    // Se não houver canal configurado, não tenta enviar
    if (!channelId) {
        return;
    }

    try {
        const channel = await client.channels.fetch(channelId);
        if (!channel) {
            console.error(`Canal de log não encontrado: ${channelId}`);
            return;
        }

        if (content instanceof EmbedBuilder) {
            await channel.send({ embeds: [content] });
        } else {
            await channel.send({ content });
        }
    } catch (error) {
        console.error(`Erro ao enviar log para o canal ${channelId}:`, error);
    }
}

/**
 * Log de saída de canal de voz
 */
async function logVoiceLeave(client, member, channel) {
    const timestamp = Math.floor(Date.now() / 1000);
    const embed = new EmbedBuilder()
        .setTitle('🔴 Saída de Canal de Voz')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** <@${member.user.id}> (${member.user.tag})\n` +
            `**Ação realizada por:** <@${member.user.id}> (próprio usuário)\n` +
            `**Canal:** <#${channel.id}>\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    await sendLog(client, LOG_CHANNELS.VOICE_LEAVE, embed);
}

/**
 * Log de entrada em canal de voz
 */
async function logVoiceJoin(client, member, channel) {
    const timestamp = Math.floor(Date.now() / 1000);
    const embed = new EmbedBuilder()
        .setTitle('🟢 Entrada em Canal de Voz')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** <@${member.user.id}> (${member.user.tag})\n` +
            `**Ação realizada por:** <@${member.user.id}> (próprio usuário)\n` +
            `**Canal:** <#${channel.id}>\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    await sendLog(client, LOG_CHANNELS.VOICE_JOIN, embed);
}

/**
 * Log de mensagem apagada
 */
async function logMessageDelete(client, message, executor = null) {
    const timestamp = Math.floor(Date.now() / 1000);
    const channelId = message.channel?.id || message.channelId;
    const channelMention = channelId ? `<#${channelId}>` : 'Canal desconhecido';
    
    let userAffected = 'Desconhecido';
    let executorInfo = 'Sistema';
    
    if (message.author) {
        userAffected = `<@${message.author.id}> (${message.author.tag})`;
    }
    
    if (executor) {
        executorInfo = `<@${executor.id}> (${executor.tag})`;
    } else if (message.author) {
        executorInfo = `<@${message.author.id}> (próprio autor)`;
    }
    
    const embed = new EmbedBuilder()
        .setTitle('🗑️ Mensagem Apagada')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** ${userAffected}\n` +
            `**Ação realizada por:** ${executorInfo}\n` +
            `**Canal:** ${channelMention}\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setTimestamp();

    if (message.author) {
        embed.setThumbnail(message.author.displayAvatarURL({ dynamic: true }));
    }

    if (message.content) {
        embed.addFields({
            name: 'Conteúdo',
            value: message.content.length > 1024 
                ? message.content.substring(0, 1021) + '...' 
                : message.content,
            inline: false
        });
    }

    if (message.attachments && message.attachments.size > 0) {
        const attachments = Array.from(message.attachments.values()).map(att => att.url).join('\n');
        embed.addFields({
            name: 'Anexos',
            value: attachments.length > 1024 
                ? attachments.substring(0, 1021) + '...' 
                : attachments,
            inline: false
        });
    }

    await sendLog(client, LOG_CHANNELS.MESSAGE_DELETE, embed);
}

/**
 * Log de entrada no servidor
 */
async function logMemberJoin(client, member) {
    const timestamp = Math.floor(Date.now() / 1000);
    const embed = new EmbedBuilder()
        .setTitle('🟢 Usuário Entrou no Servidor')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** <@${member.user.id}> (${member.user.tag})\n` +
            `**Ação realizada por:** <@${member.user.id}> (próprio usuário)\n` +
            `**Conta criada em:** <t:${Math.floor(member.user.createdTimestamp / 1000)}:F>\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    await sendLog(client, LOG_CHANNELS.MEMBER_JOIN_LEAVE, embed);
}

/**
 * Log de saída do servidor
 */
async function logMemberLeave(client, member) {
    const timestamp = Math.floor(Date.now() / 1000);
    const embed = new EmbedBuilder()
        .setTitle('🔴 Usuário Saiu do Servidor')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** <@${member.user.id}> (${member.user.tag})\n` +
            `**Ação realizada por:** <@${member.user.id}> (próprio usuário)\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    await sendLog(client, LOG_CHANNELS.MEMBER_JOIN_LEAVE, embed);
}

/**
 * Log de banimento
 */
async function logBan(client, ban, executor = null) {
    const timestamp = Math.floor(Date.now() / 1000);
    const executorInfo = executor 
        ? `<@${executor.id}> (${executor.tag})` 
        : 'Sistema';
    
    const embed = new EmbedBuilder()
        .setTitle('🔨 Usuário Banido')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** <@${ban.user.id}> (${ban.user.tag})\n` +
            `**Ação realizada por:** ${executorInfo}\n` +
            `**Motivo:** ${ban.reason || 'Sem motivo especificado'}\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setThumbnail(ban.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    await sendLog(client, LOG_CHANNELS.BAN, embed);
}

/**
 * Log de expulsão (kick)
 */
async function logKick(client, member, executor, reason) {
    const timestamp = Math.floor(Date.now() / 1000);
    const executorInfo = executor 
        ? `<@${executor.id}> (${executor.tag})` 
        : 'Sistema';
    
    const embed = new EmbedBuilder()
        .setTitle('👢 Usuário Expulso')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** <@${member.user.id}> (${member.user.tag})\n` +
            `**Ação realizada por:** ${executorInfo}\n` +
            `**Motivo:** ${reason || 'Sem motivo especificado'}\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    await sendLog(client, LOG_CHANNELS.KICK, embed);
}

/**
 * Log de castigo (timeout)
 */
async function logTimeout(client, member, executor, reason, until) {
    const timestamp = Math.floor(Date.now() / 1000);
    const executorInfo = executor 
        ? `<@${executor.id}> (${executor.tag})` 
        : 'Sistema';
    
    const embed = new EmbedBuilder()
        .setTitle('⏰ Castigo Aplicado')
        .setColor('#000000')
        .setDescription(
            `**Usuário Afetado:** <@${member.user.id}> (${member.user.tag})\n` +
            `**Ação realizada por:** ${executorInfo}\n` +
            `**Motivo:** ${reason || 'Sem motivo especificado'}\n` +
            `**Válido até:** <t:${Math.floor(until.getTime() / 1000)}:F>\n` +
            `**Data e Hora:** <t:${timestamp}:F> (<t:${timestamp}:R>)`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

    await sendLog(client, LOG_CHANNELS.TIMEOUT, embed);
}

module.exports = {
    logVoiceLeave,
    logVoiceJoin,
    logMessageDelete,
    logMemberJoin,
    logMemberLeave,
    logBan,
    logKick,
    logTimeout,
};

