// Constantes
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000; // 14 dias em milissegundos
const BULK_DELETE_LIMIT = 100;

/**
 * Valida se uma string é uma cor hexadecimal válida
 * @param {string} color - Cor em formato hex
 * @returns {boolean}
 */
function isValidHexColor(color) {
    return /^#[0-9A-F]{6}$/i.test(color);
}

/**
 * Processa e atualiza dados de embed baseado na opção e valor
 * @param {Object} embedData - Dados da embed
 * @param {string} opcao - Opção a ser atualizada
 * @param {string} valor - Novo valor
 * @param {Object} defaults - Valores padrão para fallback
 * @returns {Object} - Objeto com sucesso e mensagem de erro (se houver)
 */
function processEmbedUpdate(embedData, opcao, valor, defaults = {}) {
    switch (opcao) {
        case "title":
            embedData.title = valor || defaults.title || "";
            break;
        case "description":
            embedData.description = valor || defaults.description || "";
            break;
        case "color":
            if (!isValidHexColor(valor)) {
                return { success: false, error: "❌ Cor inválida! Use formato hex (ex: #ff0000)" };
            }
            embedData.color = valor;
            break;
        case "thumbnail":
            embedData.thumbnail = valor || defaults.thumbnail || null;
            break;
        case "image":
            embedData.image = valor || defaults.image || null;
            break;
        case "footer":
            embedData.footer = valor || defaults.footer || null;
            break;
        default:
            return { success: false, error: "❌ Opção inválida." };
    }
    return { success: true };
}

/**
 * Deleta mensagens de um usuário em um canal
 * @param {TextChannel} channel - Canal onde deletar
 * @param {string} userId - ID do usuário
 * @param {number} maxMessages - Número máximo de mensagens para buscar (padrão: ilimitado)
 * @returns {Promise<number>} - Número de mensagens deletadas
 */
async function deleteUserMessages(channel, userId, maxMessages = Infinity) {
    let totalDeletadas = 0;
    let lastMessageId = null;
    let hasMore = true;

    while (hasMore && totalDeletadas < maxMessages) {
        const options = { limit: BULK_DELETE_LIMIT };
        if (lastMessageId) options.before = lastMessageId;

        const messages = await channel.messages.fetch(options);
        const userMessages = messages.filter(msg => msg.author.id === userId);

        if (userMessages.size === 0) {
            hasMore = false;
            break;
        }

        // Separa mensagens recentes e antigas
        const mensagensRecentes = [];
        const mensagensAntigas = [];
        const now = Date.now();

        for (const msg of userMessages.values()) {
            if (totalDeletadas >= maxMessages) break;
            const age = now - msg.createdTimestamp;
            if (age <= FOURTEEN_DAYS_MS) {
                mensagensRecentes.push(msg);
            } else {
                mensagensAntigas.push(msg);
            }
        }

        // Deleta mensagens recentes em bulk
        if (mensagensRecentes.length > 0) {
            const toDelete = mensagensRecentes.slice(0, maxMessages - totalDeletadas);
            if (toDelete.length === 1) {
                try {
                    await toDelete[0].delete();
                    totalDeletadas++;
                } catch (error) {
                    // Ignora erros
                }
            } else {
                try {
                    const deletadas = await channel.bulkDelete(toDelete);
                    totalDeletadas += deletadas.size;
                } catch (error) {
                    // Se bulkDelete falhar, tenta individualmente
                    for (const msg of toDelete) {
                        try {
                            await msg.delete();
                            totalDeletadas++;
                        } catch (err) {
                            // Ignora erros
                        }
                    }
                }
            }
        }

        // Deleta mensagens antigas em paralelo (limitado a 10 por vez para não sobrecarregar)
        const remaining = maxMessages - totalDeletadas;
        const antigasToDelete = mensagensAntigas.slice(0, remaining);
        const deletePromises = antigasToDelete.map(msg => 
            msg.delete().catch(() => {})
        );
        
        const results = await Promise.allSettled(deletePromises);
        totalDeletadas += results.filter(r => r.status === 'fulfilled').length;

        // Verifica se há mais mensagens
        if (messages.size < BULK_DELETE_LIMIT) {
            hasMore = false;
        } else {
            lastMessageId = messages.last().id;
        }
    }

    return totalDeletadas;
}

/**
 * Deleta mensagens de um canal (geral ou de um usuário específico)
 * @param {TextChannel} channel - Canal onde deletar
 * @param {number} quantidade - Quantidade de mensagens para deletar
 * @param {string} userId - ID do usuário (opcional)
 * @returns {Promise<number>} - Número de mensagens deletadas
 */
async function deleteMessages(channel, quantidade, userId = null) {
    if (userId) {
        return deleteUserMessages(channel, userId, quantidade);
    }

    // Deleta mensagens gerais
    if (quantidade === 1) {
        const messages = await channel.messages.fetch({ limit: 1 });
        const ultimaMensagem = messages.first();
        if (ultimaMensagem) {
            try {
                await ultimaMensagem.delete();
                return 1;
            } catch (error) {
                return 0;
            }
        }
        return 0;
    }

    try {
        const deletadas = await channel.bulkDelete(quantidade, true);
        return deletadas.size;
    } catch (error) {
        return 0;
    }
}

module.exports = {
    isValidHexColor,
    processEmbedUpdate,
    deleteUserMessages,
    deleteMessages,
    FOURTEEN_DAYS_MS,
    BULK_DELETE_LIMIT
};

