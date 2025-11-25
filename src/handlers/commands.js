const fs = require('fs');
const path = require('path');
const { PermissionsBitField } = require('discord.js');
const { Routes } = require('discord-api-types/v9');
const { REST } = require('@discordjs/rest');

const rest = new REST({ version: '9' }).setToken(process.env.BOT_TOKEN);

module.exports = (client) => {
    const commands = [];

    // Caminho correto para a pasta commands
    const commandsPath = path.join(__dirname, '../commands');

    // Lê todas as pastas dentro de /commands
    fs.readdirSync(commandsPath).forEach(dir => {
        const dirPath = path.join(commandsPath, dir);

        const cmdFiles = fs.readdirSync(dirPath).filter(f => f.endsWith('.js'));

        for (const file of cmdFiles) {
            const filePath = path.join(dirPath, file);
            const cmd = require(filePath);

            const commandData = {
                name: cmd.name,
                description: cmd.description,
                type: cmd.type,
                options: cmd.options || null,
                default_permission: cmd.default_permission || null,
                default_member_permissions: cmd.default_member_permissions
                    ? PermissionsBitField.resolve(cmd.default_member_permissions).toString()
                    : null
            };

            commands.push(commandData);

            if (cmd.name) {
                client.commands.set(cmd.name, cmd);
                console.log(`Client - Command loaded: ${cmd.name} from ${dir}/${file}`);
            } else {
                console.log(`Client - Failed to load ${file}`);
            }
        }
    });

    // Registra comandos
    (async () => {
        try {
            const route = process.env.GUILD_ID
                ? Routes.applicationGuildCommands(process.env.BOT_ID, process.env.GUILD_ID)
                : Routes.applicationCommands(process.env.BOT_ID);

            await rest.put(route, { body: commands });

            console.log(`Client - Application (/) commands registered successfully!`);
            console.log(`Client - Total commands: ${commands.length}`);
            console.log(`Client - Commands: ${commands.map(c => c.name).join(', ')}`);
        } catch (e) {
            console.log(`Client - Failed to register application (/) commands`, e);
        }
    })();
};
