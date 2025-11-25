const {
    ApplicationCommandType,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require("discord.js");

module.exports = {
    name: "ban",
    description: "Bane um usuário do servidor",
    type: ApplicationCommandType.ChatInput,
    
    options: [
        {
            name: "usuario",
            description: "Usuário que será banido",
            type: 6, // USER
            required: true
        },
        {
            name: "motivo",
            description: "Motivo do banimento",
            type: 3, // STRING
            required: false
        },
        {
            name: "deletar_mensagens",
            description: "Número de dias de mensagens para deletar (0-7)",
            type: 4, // INTEGER
            required: false,
            min_value: 0,
            max_value: 7
        }
    ],

    run: async (client, interaction) => {
        // Verifica se o usuário tem permissão
        if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
            return interaction.reply({
                content: "❌ Você não tem permissão para usar este comando.",
                ephemeral: true
            });
        }

        const usuario = interaction.options.getUser("usuario");
        const motivo = interaction.options.getString("motivo") || "Sem motivo especificado";
        const deletarMensagens = interaction.options.getInteger("deletar_mensagens") || 0;

        // Verifica se o usuário a ser banido é o próprio executor
        if (usuario.id === interaction.user.id) {
            return interaction.reply({
                content: "❌ Você não pode banir a si mesmo.",
                ephemeral: true
            });
        }

        // Verifica se o usuário a ser banido é o dono do servidor
        if (usuario.id === interaction.guild.ownerId) {
            return interaction.reply({
                content: "❌ Você não pode banir o dono do servidor.",
                ephemeral: true
            });
        }

        // Verifica se o bot tem permissão para banir
        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
            return interaction.reply({
                content: "❌ Eu não tenho permissão para banir membros.",
                ephemeral: true
            });
        }

        try {
            // Tenta buscar o membro no servidor
            const membro = await interaction.guild.members.fetch(usuario.id).catch(() => null);

            // Verifica hierarquia de roles (se o membro estiver no servidor)
            if (membro) {
                // Verifica se o membro a ser banido tem um cargo mais alto que o executor
                if (membro.roles.highest.position >= interaction.member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId) {
                    return interaction.reply({
                        content: "❌ Você não pode banir alguém com um cargo igual ou superior ao seu.",
                        ephemeral: true
                    });
                }

                // Verifica se o membro a ser banido tem um cargo mais alto que o bot
                if (membro.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
                    return interaction.reply({
                        content: "❌ Eu não posso banir alguém com um cargo igual ou superior ao meu.",
                        ephemeral: true
                    });
                }
            }

            // Dados padrão da embed
            const embedData = {
                title: "🔨 USUÁRIO BANIDO",
                color: "#ff0000",
                description: `👤 **Usuário:** ${usuario.tag} (${usuario.id})\n👮 **Banido por:** ${interaction.user.tag}\n📝 **Motivo:** ${motivo}\n🗑️ **Mensagens deletadas:** ${deletarMensagens} dia(s)\n⏰ **Data:** <t:${Math.floor(Date.now() / 1000)}:f>`,
                thumbnail: usuario.displayAvatarURL({ dynamic: true }),
                footer: null,
                image: null
            };

            // Função para criar a embed
            const criarEmbed = (data) => {
                const embed = new EmbedBuilder()
                    .setTitle(data.title)
                    .setColor(data.color)
                    .setDescription(data.description)
                    .setThumbnail(data.thumbnail)
                    .setTimestamp();
                
                if (data.footer) embed.setFooter({ text: data.footer });
                if (data.image) embed.setImage(data.image);
                
                return embed;
            };

            // Select menu para personalização
            const selectMenu = new ActionRowBuilder().addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId(`ban_customize_${interaction.user.id}`)
                    .setPlaceholder("🎨 Personalizar Embed")
                    .addOptions([
                        {
                            label: "📝 Editar Título",
                            value: "title",
                            description: "Alterar o título da embed"
                        },
                        {
                            label: "📄 Editar Descrição",
                            value: "description",
                            description: "Alterar a descrição da embed"
                        },
                        {
                            label: "🎨 Editar Cor",
                            value: "color",
                            description: "Alterar a cor da embed (hex)"
                        },
                        {
                            label: "🖼️ Editar Thumbnail",
                            value: "thumbnail",
                            description: "Alterar a imagem do thumbnail (URL)"
                        },
                        {
                            label: "📷 Adicionar Imagem",
                            value: "image",
                            description: "Adicionar uma imagem grande (URL)"
                        },
                        {
                            label: "👣 Adicionar Footer",
                            value: "footer",
                            description: "Adicionar texto no rodapé"
                        },
                        {
                            label: "🔄 Resetar para Padrão",
                            value: "reset",
                            description: "Voltar para os valores padrão"
                        }
                    ])
            );

            // Botões de ação
            const actionButtons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`ban_confirm_${interaction.user.id}`)
                    .setLabel("✅ Confirmar Banimento")
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId(`ban_cancel_${interaction.user.id}`)
                    .setLabel("❌ Cancelar")
                    .setStyle(ButtonStyle.Danger)
            );

            // Envia mensagem inicial com menu
            const mensagem = await interaction.reply({
                embeds: [criarEmbed(embedData)],
                components: [selectMenu, actionButtons],
                ephemeral: false,
                fetchReply: true
            });

            // Collector para interações
            const collector = mensagem.createMessageComponentCollector({
                filter: (i) => i.user.id === interaction.user.id,
                time: 300000 // 5 minutos
            });

            collector.on("collect", async (i) => {
                if (i.isStringSelectMenu()) {
                    const opcao = i.values[0];

                    if (opcao === "reset") {
                        embedData.title = "🔨 USUÁRIO BANIDO";
                        embedData.color = "#ff0000";
                        embedData.description = `👤 **Usuário:** ${usuario.tag} (${usuario.id})\n👮 **Banido por:** ${interaction.user.tag}\n📝 **Motivo:** ${motivo}\n🗑️ **Mensagens deletadas:** ${deletarMensagens} dia(s)\n⏰ **Data:** <t:${Math.floor(Date.now() / 1000)}:f>`;
                        embedData.thumbnail = usuario.displayAvatarURL({ dynamic: true });
                        embedData.footer = null;
                        embedData.image = null;

                        await i.update({
                            embeds: [criarEmbed(embedData)],
                            components: [selectMenu, actionButtons]
                        });
                        return;
                    }

                    // Cria modal baseado na opção
                    const modal = new ModalBuilder()
                        .setCustomId(`ban_modal_${opcao}_${interaction.user.id}`)
                        .setTitle(`Editar ${opcao.charAt(0).toUpperCase() + opcao.slice(1)}`);

                    const input = new TextInputBuilder()
                        .setCustomId("valor")
                        .setLabel(opcao === "color" ? "Cor (hex, ex: #ff0000)" : opcao === "thumbnail" || opcao === "image" ? "URL da Imagem" : "Valor")
                        .setStyle(opcao === "description" ? TextInputStyle.Paragraph : TextInputStyle.Short)
                        .setRequired(true);

                    if (opcao === "title") {
                        input.setPlaceholder("Digite o novo título");
                        input.setValue(embedData.title);
                        input.setMaxLength(256);
                    } else if (opcao === "description") {
                        input.setPlaceholder("Digite a nova descrição");
                        input.setValue(embedData.description);
                        input.setMaxLength(4096);
                    } else if (opcao === "color") {
                        input.setPlaceholder("#ff0000");
                        input.setValue(embedData.color);
                        input.setMaxLength(7);
                    } else if (opcao === "thumbnail") {
                        input.setPlaceholder("https://exemplo.com/imagem.png");
                        input.setValue(embedData.thumbnail || "");
                    } else if (opcao === "image") {
                        input.setPlaceholder("https://exemplo.com/imagem.png");
                        input.setValue(embedData.image || "");
                    } else if (opcao === "footer") {
                        input.setPlaceholder("Digite o texto do rodapé");
                        input.setValue(embedData.footer || "");
                        input.setMaxLength(2048);
                    }

                    modal.addComponents(
                        new ActionRowBuilder().addComponents(input)
                    );

                    await i.showModal(modal);
                }

                if (i.isButton()) {
                    if (i.customId === `ban_confirm_${interaction.user.id}`) {
                        // Confirma e bane o usuário
                        try {
                            // Busca dados atualizados do Map (caso tenham sido modificados via modal)
                            let dadosAtualizados = embedData;
                            if (client.banCustomize && client.banCustomize.has(interaction.user.id)) {
                                dadosAtualizados = client.banCustomize.get(interaction.user.id).embedData;
                            }

                            await interaction.guild.members.ban(usuario.id, {
                                reason: `Banido por ${interaction.user.tag} | Motivo: ${motivo}`,
                                deleteMessageDays: deletarMensagens
                            });

                            await i.update({
                                embeds: [criarEmbed(dadosAtualizados)],
                                components: []
                            });

                            // Limpa os dados do Map
                            if (client.banCustomize) {
                                client.banCustomize.delete(interaction.user.id);
                            }
                            collector.stop();
                        } catch (error) {
                            await i.reply({
                                content: "❌ Erro ao banir o usuário. Tente novamente.",
                                ephemeral: true
                            });
                        }
                    } else if (i.customId === `ban_cancel_${interaction.user.id}`) {
                        await i.update({
                            content: "❌ Banimento cancelado.",
                            embeds: [],
                            components: []
                        });
                        // Limpa os dados do Map
                        if (client.banCustomize) {
                            client.banCustomize.delete(interaction.user.id);
                        }
                        collector.stop();
                    }
                }
            });

            // Armazena dados temporariamente no client
            if (!client.banCustomize) client.banCustomize = new Map();
            client.banCustomize.set(interaction.user.id, {
                embedData,
                mensagem,
                selectMenu,
                actionButtons,
                criarEmbed,
                usuario,
                motivo,
                deletarMensagens
            });

            collector.on("end", () => {
                // Remove componentes quando o collector termina
                mensagem.edit({ components: [] }).catch(() => {});
                // Limpa os dados do Map
                if (client.banCustomize) {
                    client.banCustomize.delete(interaction.user.id);
                }
            });

        } catch (error) {
            console.error("Erro ao banir usuário:", error);
            
            let mensagemErro = "❌ Ocorreu um erro ao banir o usuário.";
            
            if (error.code === 50013) {
                mensagemErro = "❌ Eu não tenho permissão para banir este usuário.";
            } else if (error.code === 50035) {
                mensagemErro = "❌ O motivo do banimento é muito longo (máximo 512 caracteres).";
            }

            await interaction.reply({
                content: mensagemErro,
                ephemeral: true
            });
        }
    }
};

