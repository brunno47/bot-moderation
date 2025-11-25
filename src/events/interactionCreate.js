const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");
const { isValidHexColor, processEmbedUpdate } = require('../utils/helpers');

require("dotenv").config();

module.exports = (client) => {

    client.on("interactionCreate", async (interaction) => {
        // Processa comandos slash
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);

            if (!command) {
                return interaction.reply({
                    content: "❌ Comando não encontrado.",
                    ephemeral: true
                });
            }

            try {
                await command.run(client, interaction);
            } catch (error) {
                console.error(`Erro ao executar comando ${interaction.commandName}:`, error);
                await interaction.reply({
                    content: "❌ Ocorreu um erro ao executar este comando.",
                    ephemeral: true
                }).catch(() => {});
            }
            return;
        }

        // Processa Modais de personalização do ban
        if (interaction.isModalSubmit() && interaction.customId.startsWith("ban_modal_")) {
            const [, , opcao, userId] = interaction.customId.split("_");
            
            if (!client.banCustomize?.has(userId)) {
                return interaction.reply({
                    content: "❌ Sessão expirada. Execute o comando novamente.",
                    ephemeral: true
                });
            }

            const dados = client.banCustomize.get(userId);
            const valor = interaction.fields.getTextInputValue("valor");

            try {
                const defaults = {
                    title: "🔨 USUÁRIO BANIDO",
                    thumbnail: dados.usuario?.displayAvatarURL({ dynamic: true })
                };
                
                const result = processEmbedUpdate(dados.embedData, opcao, valor, defaults);
                
                if (!result.success) {
                    return interaction.reply({
                        content: result.error,
                        ephemeral: true
                    });
                }

                await interaction.reply({
                    content: "✅ Alteração aplicada!",
                    ephemeral: true
                });

                await dados.mensagem.edit({
                    embeds: [dados.criarEmbed(dados.embedData)],
                    components: [dados.selectMenu, dados.actionButtons]
                });

                client.banCustomize.set(userId, dados);
            } catch (error) {
                console.error("Erro ao processar modal de ban:", error);
                await interaction.reply({
                    content: "❌ Erro ao aplicar alteração. Verifique os valores inseridos.",
                    ephemeral: true
                });
            }
            return;
        }

        // Processa Modais de personalização do setup
        if (interaction.isModalSubmit() && interaction.customId.startsWith("setup_modal_")) {
            const [, , opcao, userId] = interaction.customId.split("_");
            
            if (!client.setupCustomize?.has(userId)) {
                return interaction.reply({
                    content: "❌ Sessão expirada. Execute o comando novamente.",
                    ephemeral: true
                });
            }

            const dados = client.setupCustomize.get(userId);
            const valor = interaction.fields.getTextInputValue("valor");

            try {
                const defaults = { title: "VERIFICAÇÃO" };
                const result = processEmbedUpdate(dados.embedData, opcao, valor, defaults);
                
                if (!result.success) {
                    return interaction.reply({
                        content: result.error,
                        ephemeral: true
                    });
                }

                await interaction.reply({
                    content: "✅ Alteração aplicada!",
                    ephemeral: true
                });

                await dados.mensagem.edit({
                    embeds: [dados.criarEmbed(dados.embedData)],
                    components: [dados.selectMenu, dados.actionButtons]
                });

                client.setupCustomize.set(userId, dados);
            } catch (error) {
                console.error("Erro ao processar modal de setup:", error);
                await interaction.reply({
                    content: "❌ Erro ao aplicar alteração. Verifique os valores inseridos.",
                    ephemeral: true
                });
            }
            return;
        }

        // Processa Modais de personalização da embed de aprovação
        if (interaction.isModalSubmit() && interaction.customId.startsWith("approval_modal_")) {
            const [, , opcao, userId] = interaction.customId.split("_");
            
            if (!client.approvalCustomize?.has(userId)) {
                return interaction.reply({
                    content: "❌ Sessão expirada. Execute o comando novamente.",
                    ephemeral: true
                });
            }

            const dados = client.approvalCustomize.get(userId);
            const valor = interaction.fields.getTextInputValue("valor");

            try {
                const defaults = { title: "📄 NOVA FICHA DE VERIFICAÇÃO" };
                const result = processEmbedUpdate(dados.embedData, opcao, valor, defaults);
                
                if (!result.success) {
                    return interaction.reply({
                        content: result.error,
                        ephemeral: true
                    });
                }

                await interaction.reply({
                    content: "✅ Alteração aplicada!",
                    ephemeral: true
                });

                await dados.mensagem.edit({
                    embeds: [dados.criarEmbed(dados.embedData)],
                    components: [dados.selectMenu, dados.actionButtons]
                });

                client.approvalCustomize.set(userId, dados);
            } catch (error) {
                console.error("Erro ao processar modal de approval:", error);
                await interaction.reply({
                    content: "❌ Erro ao aplicar alteração. Verifique os valores inseridos.",
                    ephemeral: true
                });
            }
            return;
        }

        // Processa StringSelectMenu
        if (!interaction.isStringSelectMenu()) return;

        if (!interaction.customId.startsWith("verify_menu_")) return;

        const chosenId = interaction.values[0];
        
        if (!process.env.APPROVAL_CHANNEL) {
            return interaction.reply({
                content: "❌ Canal de aprovação não configurado. Contate um administrador.",
                ephemeral: true
            });
        }

        const [chosenMember, approvalChannel] = await Promise.all([
            interaction.guild.members.fetch(chosenId).catch(() => null),
            client.channels.fetch(process.env.APPROVAL_CHANNEL).catch(() => null)
        ]);

        if (!chosenMember) {
            return interaction.reply({
                content: "❌ Membro selecionado não encontrado.",
                ephemeral: true
            });
        }

        if (!approvalChannel) {
            return interaction.reply({
                content: "❌ Canal de aprovação não encontrado. Verifique a configuração.",
                ephemeral: true
            });
        }

        // Busca configuração personalizada ou usa padrão
        const embedConfig = client.approvalEmbedConfig?.get(interaction.guild.id) || {
            title: "📄 NOVA FICHA DE VERIFICAÇÃO",
            color: "#2b90ff",
            description: "👤 **Usuário:** {user}\n🧑‍🤝‍🧑 **Conhece:** {chosenMember}\n📅 **Data:** {date}",
            thumbnail: null,
            image: null,
            footer: "Aguarde um staff aprovar ou negar."
        };

        // Cria a embed com as configurações personalizadas
        const embed = new EmbedBuilder()
            .setTitle(embedConfig.title)
            .setColor(embedConfig.color)
            .setDescription(
                embedConfig.description
                    .replace(/{user}/g, interaction.user.toString())
                    .replace(/{chosenMember}/g, chosenMember.toString())
                    .replace(/{date}/g, `<t:${Math.floor(Date.now() / 1000)}:f>`)
            );

        // Adiciona thumbnail se configurado
        if (embedConfig.thumbnail) {
            const thumbUrl = embedConfig.thumbnail.replace(/{userAvatar}/g, interaction.user.displayAvatarURL({ dynamic: true }));
            embed.setThumbnail(thumbUrl);
        }

        // Adiciona imagem se configurado
        if (embedConfig.image) {
            const imgUrl = embedConfig.image.replace(/{userAvatar}/g, interaction.user.displayAvatarURL({ dynamic: true }));
            embed.setImage(imgUrl);
        }

        // Adiciona footer se configurado
        if (embedConfig.footer) {
            embed.setFooter({ text: embedConfig.footer });
        }

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`aprovar_${interaction.user.id}_${chosenMember.id}`)
                .setLabel("Aprovar ✔")
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`negar_${interaction.user.id}_${chosenMember.id}`)
                .setLabel("Negar ✖")
                .setStyle(ButtonStyle.Danger)
        );

        await approvalChannel.send({
            embeds: [embed],
            components: [row]
        });

        await interaction.reply({
            content: "📨 Sua ficha foi enviada para análise!",
            ephemeral: true
        });
    });
};
