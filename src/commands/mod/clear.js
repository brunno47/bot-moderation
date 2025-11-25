const {
    ApplicationCommandType,
    PermissionFlagsBits
} = require("discord.js");
const { deleteMessages } = require('../utils/helpers');

module.exports = {
    name: "clear",
    description: "Deleta mensagens de um canal",
    type: ApplicationCommandType.ChatInput,
    default_member_permissions: PermissionFlagsBits.ManageMessages,
    
    options: [
        {
            name: "quantidade",
            description: "Número de mensagens para deletar (1-100)",
            type: 4, // INTEGER
            required: true,
            min_value: 1,
            max_value: 100
        },
        {
            name: "usuario",
            description: "Deletar apenas mensagens de um usuário específico",
            type: 6, // USER
            required: false
        }
    ],

    run: async (client, interaction) => {
        // Verifica se o usuário tem permissão
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return interaction.reply({
                content: "❌ Você não tem permissão para usar este comando.",
                ephemeral: true
            });
        }

        const quantidade = interaction.options.getInteger("quantidade");
        const usuario = interaction.options.getUser("usuario");

        if (quantidade < 1 || quantidade > 100) {
            return interaction.reply({
                content: "❌ A quantidade deve ser entre 1 e 100 mensagens.",
                ephemeral: true
            });
        }

        try {
            const mensagensDeletadas = await deleteMessages(
                interaction.channel,
                quantidade,
                usuario?.id || null
            );

            if (mensagensDeletadas === 0) {
                return interaction.reply({
                    content: usuario 
                        ? `❌ Nenhuma mensagem encontrada do usuário ${usuario.tag} nas últimas 100 mensagens.`
                        : "❌ Nenhuma mensagem foi deletada.",
                    ephemeral: true
                });
            }

            const resposta = usuario 
                ? `✔ ${mensagensDeletadas} mensagem(ns) de ${usuario.tag} foram deletadas.`
                : `✔ ${mensagensDeletadas} mensagem(ns) foram deletadas.`;

            const reply = await interaction.reply({
                content: resposta,
                ephemeral: true
            });

            // Deleta a mensagem de confirmação após 5 segundos
            setTimeout(async () => {
                try {
                    await interaction.deleteReply();
                } catch (error) {
                    // Ignora erros
                }
            }, 5000);

        } catch (error) {
            console.error("Erro ao deletar mensagens:", error);
            await interaction.reply({
                content: "❌ Ocorreu um erro ao deletar as mensagens. Verifique se tenho permissão para gerenciar mensagens.",
                ephemeral: true
            });
        }
    }
};

