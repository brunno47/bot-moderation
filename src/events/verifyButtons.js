const {
    EmbedBuilder
} = require("discord.js");

require("dotenv").config();

module.exports = (client) => {

    client.on("interactionCreate", async (interaction) => {

        if (!interaction.isButton()) return;

        const [action, userId, chosenId] = interaction.customId.split("_");

        if (action !== "aprovar" && action !== "negar") return;

        const guild = interaction.guild;
        const member = await guild.members.fetch(userId).catch(() => null);
        const role = process.env.VERIFIED_ROLE ? guild.roles.cache.get(process.env.VERIFIED_ROLE) : null;
        const logChannel = process.env.APPROVAL_CHANNEL ? guild.channels.cache.get(process.env.APPROVAL_CHANNEL) : null;
        const verifyChannel = process.env.VERIFY_CHANNEL ? guild.channels.cache.get(process.env.VERIFY_CHANNEL) : null;

        if (!member) {
            return interaction.reply({ content: "❌ Usuário não encontrado.", ephemeral: true });
        }

        if (!role) {
            return interaction.reply({ content: "❌ Cargo de verificação não configurado. Verifique a variável VERIFIED_ROLE no .env", ephemeral: true });
        }

        if (action === "negar") {
            // Deleta a mensagem da ficha após 5 segundos
            setTimeout(() => {
                interaction.message.delete().catch(() => {});
            }, 5000);

            return interaction.reply({
                content: `❌ Verificação negada para ${member}.`,
                ephemeral: true
            });
        }

        try {
            await member.roles.add(role);
        } catch (error) {
            console.error("Erro ao adicionar cargo:", error);
            return interaction.reply({
                content: "❌ Erro ao adicionar o cargo de verificação. Verifique se o bot tem permissões adequadas.",
                ephemeral: true
            });
        }

        const embed = new EmbedBuilder()
            .setTitle("✔ VERIFICAÇÃO APROVADA")
            .setColor("#00ff00")
            .setDescription(`
👮 **Aprovado por:** ${interaction.user}
🙍 **Usuário:** ${member}
        `)
            .setTimestamp();

        if (logChannel) {
            logChannel.send({ embeds: [embed] }).catch(() => {});
        }

        if (verifyChannel) {
            try {
                const { deleteUserMessages } = require('../utils/helpers');
                await deleteUserMessages(verifyChannel, member.id);
            } catch (error) {
                console.error("Erro ao deletar mensagens de verificação:", error);
            }
        }

        // Deleta a mensagem da ficha após 5 segundos
        setTimeout(() => {
            interaction.message.delete().catch(() => {});
        }, 5000);

        return interaction.reply({
            content: `✔ ${member} foi verificado com sucesso!`,
            ephemeral: true
        });
    });
};
