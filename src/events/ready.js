const { ActivityType } = require('discord.js');
const client = require('..');

client.once('ready', () => {
    const activityList = [
        { name: 'Brunno & Jaz47', type: ActivityType.Watching }
    ];

    let i = 0;
    setInterval(() => {
        client.user.setActivity(activityList[i]);
        i = (i + 1) % activityList.length;
    }, 10000);

    console.log(`Client - Logged in as ${client.user.tag}`);
});