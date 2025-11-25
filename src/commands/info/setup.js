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
    name: "setup",
    description: "Configura o menu de verificação",
    type: ApplicationCommandType.ChatInput,

    run: async (client, interaction) => {

        if (!client.isOwner(interaction.user.id)) {
            return interaction.reply({
                content: "❌ Apenas o dono pode usar este comando.",
                ephemeral: true
            });
        }

        if (!process.env.VERIFY_CHANNEL) {
            return interaction.reply({
                content: "❌ Canal de verificação não configurado. Verifique a variável VERIFY_CHANNEL no arquivo .env",
                ephemeral: true
            });
        }

        const channel = await client.channels.fetch(process.env.VERIFY_CHANNEL).catch(() => null);
        
        if (!channel) {
            return interaction.reply({
                content: "❌ Canal de verificação não encontrado. Verifique se o ID está correto no arquivo .env",
                ephemeral: true
            });
        }

        const members = await interaction.guild.members.fetch();
        const allMembers = members.filter(m => !m.user.bot);

        const memberOptions = allMembers.map(m => ({
            label: m.user.username.slice(0, 100),
            value: m.id
        }));

        // Dados padrão da embed
        const embedData = {
            title: "VERIFICAÇÃO",
            color: "#1fdb61",
            description: "Escolha abaixo **quem você conhece** dentro do servidor.",
            thumbnail: null,
            image: null,
            footer: null
        };

        // Função para criar a embed
        const criarEmbed = (data) => {
            const embed = new EmbedBuilder()
                .setTitle(data.title)
                .setColor(data.color)
                .setDescription(data.description);
            
            if (data.thumbnail) embed.setThumbnail(data.thumbnail);
            if (data.image) embed.setImage(data.image);
            if (data.footer) embed.setFooter({ text: data.footer });
            
            return embed;
        };

        // Select menu para personalização
        const selectMenu = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId(`setup_customize_${interaction.user.id}`)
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
                        label: "🖼️ Adicionar Thumbnail",
                        value: "thumbnail",
                        description: "Adicionar uma imagem pequena (URL)"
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
                .setCustomId(`setup_confirm_${interaction.user.id}`)
                .setLabel("✅ Confirmar e Enviar")
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`setup_cancel_${interaction.user.id}`)
                .setLabel("❌ Cancelar")
                .setStyle(ButtonStyle.Danger)
        );

        // Armazena dados temporariamente no client
        if (!client.setupCustomize) client.setupCustomize = new Map();
        client.setupCustomize.set(interaction.user.id, {
            embedData,
            selectMenu,
            actionButtons,
            criarEmbed
        });

        // Envia mensagem inicial com menu de personalização
        const mensagem = await interaction.reply({
            embeds: [criarEmbed(embedData)],
            components: [selectMenu, actionButtons],
            ephemeral: false,
            fetchReply: true
        });

        // Atualiza o Map com a mensagem
        client.setupCustomize.set(interaction.user.id, {
            embedData,
            mensagem,
            selectMenu,
            actionButtons,
            criarEmbed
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
                    embedData.title = "VERIFICAÇÃO";
                    embedData.color = "#1fdb61";
                    embedData.description = "Escolha abaixo **quem você conhece** dentro do servidor.";
                    embedData.thumbnail = null;
                    embedData.footer = null;
                    embedData.image = null;

                    // Atualiza o Map
                    if (client.setupCustomize && client.setupCustomize.has(interaction.user.id)) {
                        const dados = client.setupCustomize.get(interaction.user.id);
                        dados.embedData = embedData;
                        client.setupCustomize.set(interaction.user.id, dados);
                    }

                    await i.update({
                        embeds: [criarEmbed(embedData)],
                        components: [selectMenu, actionButtons]
                    });
                    return;
                }

                // Cria modal baseado na opção
                const modal = new ModalBuilder()
                    .setCustomId(`setup_modal_${opcao}_${interaction.user.id}`)
                    .setTitle(`Editar ${opcao.charAt(0).toUpperCase() + opcao.slice(1)}`);

                const input = new TextInputBuilder()
                    .setCustomId("valor")
                    .setLabel(opcao === "color" ? "Cor (hex, ex: #1fdb61)" : opcao === "thumbnail" || opcao === "image" ? "URL da Imagem" : "Valor")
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
                    input.setPlaceholder("#1fdb61");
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
                if (i.customId === `setup_confirm_${interaction.user.id}`) {
                    // Busca dados atualizados do Map (caso tenham sido modificados via modal)
                    let dadosAtualizados = embedData;
                    if (client.setupCustomize && client.setupCustomize.has(interaction.user.id)) {
                        dadosAtualizados = client.setupCustomize.get(interaction.user.id).embedData;
                    }

                    // Cria os menus de seleção de membros
                    const menus = [];
                    let chunk = [];

                    for (let j = 0; j < memberOptions.length; j++) {
                        chunk.push(memberOptions[j]);

                        if (chunk.length === 25 || j === memberOptions.length - 1) {
                            menus.push(
                                new ActionRowBuilder().addComponents(
                                    new StringSelectMenuBuilder()
                                        .setCustomId(`verify_menu_${menus.length}`)
                                        .setPlaceholder(`Selecione quem você conhece`)
                                        .addOptions(chunk)
                                )
                            );
                            chunk = [];
                        }
                    }

                    // Envia a mensagem no canal
                    try {
                        await channel.send({
                            embeds: [criarEmbed(dadosAtualizados)],
                            components: menus
                        });

                        await i.update({
                            content: "✅ Menu de verificação enviado com sucesso!",
                            embeds: [],
                            components: []
                        });

                        // Limpa os dados do Map
                        if (client.setupCustomize) {
                            client.setupCustomize.delete(interaction.user.id);
                        }
                        collector.stop();
                    } catch (error) {
                        console.error("Erro ao enviar mensagem:", error);
                        await i.reply({
                            content: "❌ Erro ao enviar a mensagem no canal. Verifique as permissões.",
                            ephemeral: true
                        });
                    }
                } else if (i.customId === `setup_cancel_${interaction.user.id}`) {
                    await i.update({
                        content: "❌ Operação cancelada.",
                        embeds: [],
                        components: []
                    });
                    // Limpa os dados do Map
                    if (client.setupCustomize) {
                        client.setupCustomize.delete(interaction.user.id);
                    }
                    collector.stop();
                }
            }
        });

        collector.on("end", () => {
            // Remove componentes quando o collector termina
            mensagem.edit({ components: [] }).catch(() => {});
            // Limpa os dados do Map
            if (client.setupCustomize) {
                client.setupCustomize.delete(interaction.user.id);
            }
        });
    }
};
