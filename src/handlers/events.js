const fs = require('fs');
const path = require('path');

module.exports = (client) => {
    // Caminho correto para a pasta events
    const eventsPath = path.join(__dirname, '../events');

    fs.readdirSync(eventsPath)
        .filter(file => file.endsWith('.js'))
        .forEach(file => {
            const eventFile = require(path.join(eventsPath, file));

            // Se o evento exporta uma função, executamos com o client
            if (typeof eventFile === "function") {
                eventFile(client);
            }
        });

    console.log('Client - Events loaded');
};
