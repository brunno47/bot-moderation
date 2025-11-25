const {
    ApplicationCommandType,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle
} = require("discord.js");

require("dotenv").config();

module.exports = {
    name: "config-approval",
    description: "Configura a embed de aprovação de fichas",
    type: ApplicationCommandType.ChatInput,

    run: async (client, interaction) => {
        if (!client.isOwner(interaction.user.id)) {
            return interaction.reply({
                content: "❌ Apenas o dono pode usar este comando.",
                ephemeral: true
            });
        }

        // Inicializa o Map se não existir
        if (!client.approvalEmbedConfig) {
            client.approvalEmbedConfig = new Map();
        }

        // Dados padrão da embed
        const embedData = client.approvalEmbedConfig.get(interaction.guild.id) || {
            title: "📄 NOVA FICHA DE VERIFICAÇÃO",
            color: "#2b90ff",
            description: "👤 **Usuário:** {user}\n🧑‍🤝‍🧑 **Conhece:** {chosenMember}\n📅 **Data:** {date}",
            thumbnail: null,
            image: null,
            footer: "Aguarde um staff aprovar ou negar."
        };

        // Função para criar a embed (com valores de exemplo)
        const criarEmbed = (data) => {
            const embed = new EmbedBuilder()
                .setTitle(data.title)
                .setColor(data.color)
                .setDescription(
                    data.description
                        .replace(/{user}/g, interaction.user.toString())
                        .replace(/{chosenMember}/g, interaction.user.toString())
                        .replace(/{date}/g, `<t:${Math.floor(Date.now() / 1000)}:f>`)
                );
            
            if (data.thumbnail) {
                const thumbUrl = data.thumbnail.replace(/{userAvatar}/g, interaction.user.displayAvatarURL({ dynamic: true }));
                embed.setThumbnail(thumbUrl);
            }
            if (data.image) {
                const imgUrl = data.image.replace(/{userAvatar}/g, interaction.user.displayAvatarURL({ dynamic: true }));
                embed.setImage(imgUrl);
            }
            if (data.footer) {
                embed.setFooter({ text: data.footer });
            }
            
            return embed;
        };

        // Select menu para personalização
        const selectMenu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId(`approval_customize_${interaction.user.id}`)
                .setPlaceholder("🎨 Personalizar Embed de Aprovação")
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
                        description: "Alterar a imagem do thumbnail (URL ou {userAvatar})"
                    },
                    {
                        label: "📷 Adicionar Imagem",
                        value: "image",
                        description: "Adicionar uma imagem grande (URL ou {userAvatar})"
                    },
                    {
                        label: "👣 Editar Footer",
                        value: "footer",
                        description: "Alterar texto no rodapé"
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
                .setCustomId(`approval_save_${interaction.user.id}`)
                .setLabel("✅ Salvar Configuração")
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`approval_cancel_${interaction.user.id}`)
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

        // Salva os dados no Map
        client.approvalEmbedConfig.set(interaction.guild.id, embedData);
        client.approvalCustomize = client.approvalCustomize || new Map();
        client.approvalCustomize.set(interaction.user.id, {
            embedData,
            mensagem,
            criarEmbed,
            selectMenu,
            actionButtons
        });

        // Collector para interações
        const collector = mensagem.createMessageComponentCollector({
            filter: (i) => i.user.id === interaction.user.id,
            time: 300000 // 5 minutos
        });

        collector.on("collect", async (i) => {
            if (i.isStringSelectMenu()) {
                const opcao = i.values[0];
                const dados = client.approvalCustomize.get(interaction.user.id);

                if (opcao === "reset") {
                    embedData.title = "📄 NOVA FICHA DE VERIFICAÇÃO";
                    embedData.color = "#2b90ff";
                    embedData.description = "👤 **Usuário:** {user}\n🧑‍🤝‍🧑 **Conhece:** {chosenMember}\n📅 **Data:** {date}";
                    embedData.thumbnail = null;
                    embedData.footer = "Aguarde um staff aprovar ou negar.";
                    embedData.image = null;

                    dados.embedData = embedData;
                    client.approvalCustomize.set(interaction.user.id, dados);
                    client.approvalEmbedConfig.set(interaction.guild.id, embedData);

                    await i.update({
                        embeds: [criarEmbed(embedData)],
                        components: [selectMenu, actionButtons]
                    });
                    return;
                }

                // Cria modal baseado na opção
                const modal = new ModalBuilder()
                    .setCustomId(`approval_modal_${opcao}_${interaction.user.id}`)
                    .setTitle(`Editar ${opcao.charAt(0).toUpperCase() + opcao.slice(1)}`);

                const input = new TextInputBuilder()
                    .setCustomId("valor")
                    .setLabel(opcao === "color" ? "Cor (hex, ex: #2b90ff)" : opcao === "thumbnail" || opcao === "image" ? "URL da Imagem ou {userAvatar}" : "Valor")
                    .setStyle(opcao === "description" ? TextInputStyle.Paragraph : TextInputStyle.Short)
                    .setRequired(true);

                if (opcao === "title") {
                    input.setPlaceholder("Digite o novo título");
                    input.setValue(embedData.title);
                    input.setMaxLength(256);
                } else if (opcao === "description") {
                    input.setPlaceholder("Use {user}, {chosenMember}, {date} como variáveis");
                    input.setValue(embedData.description);
                    input.setMaxLength(4096);
                } else if (opcao === "color") {
                    input.setPlaceholder("#2b90ff");
                    input.setValue(embedData.color);
                    input.setMaxLength(7);
                } else if (opcao === "thumbnail") {
                    input.setPlaceholder("URL ou {userAvatar}");
                    input.setValue(embedData.thumbnail || "");
                } else if (opcao === "image") {
                    input.setPlaceholder("URL ou {userAvatar}");
                    input.setValue(embedData.image || "");
                } else if (opcao === "footer") {
                    input.setPlaceholder("Digite o texto do rodapé");
                    input.setValue(embedData.footer || "");
                    input.setMaxLength(2048);
                }

                modal.addComponents(new ActionRowBuilder().addComponents(input));
                await i.showModal(modal);
            } else if (i.customId === `approval_save_${interaction.user.id}`) {
                const dados = client.approvalCustomize.get(interaction.user.id);
                client.approvalEmbedConfig.set(interaction.guild.id, dados.embedData);

                await i.update({
                    content: "✅ Configuração da embed de aprovação salva com sucesso!",
                    embeds: [],
                    components: []
                });

                // Limpa os dados do Map
                client.approvalCustomize.delete(interaction.user.id);
                collector.stop();
            } else if (i.customId === `approval_cancel_${interaction.user.id}`) {
                await i.update({
                    content: "❌ Operação cancelada.",
                    embeds: [],
                    components: []
                });
                // Limpa os dados do Map
                client.approvalCustomize.delete(interaction.user.id);
                collector.stop();
            }
        });

        collector.on("end", () => {
            if (client.approvalCustomize) {
                client.approvalCustomize.delete(interaction.user.id);
            }
        });
    }
};

