const express = require('express');
const router = express.Router();
const axios = require('axios');

const TopGGWebhook = require('../middlewares/TopGgWebhooks.js');
const { getMember } = require('../functions.js');

const config = require('../config.json');

router.post('/botExample', async (req, res) => {
    try {
        if (!TopGGWebhook.verify(req, process.env.TOP_GG_EXAMPLE)) {
            console.error('Invalid Top.gg webhook signature (Example).');
            return res.sendStatus(401);
        }

        const payload = req.body;

        if (payload.type === 'webhook.test') {
            return res.sendStatus(204);
        }

        if (payload.type !== 'vote.create') {
            return res.sendStatus(204);
        }

        const vote = payload.data;
        const user = vote.user;
        const bot = vote.project;

        const userId = user.platform_id;
        const botId = bot.platform_id;

        const discordBot = await getMember(botId);

        console.log(`${user?.name} (${userId}) has just voted for ${discordBot?.username}!`);

        const value = {
            embeds: [{
                author: {
                    name: `Vote ${discordBot?.username}`,
                    icon_url: `https://cdn.discordapp.com/avatars/${discordBot?.id}/${discordBot?.avatar}.png`
                },
                color: 8388736,
                description: `**${user?.name}** (\`${userId}\`) has just voted for ${discordBot?.username}!`,
                thumbnail: {
                    url: user.avatar_url
                }
            }]
        };

        await axios.post(config.discordWebhook, value, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        return res.sendStatus(204);
    } catch (error) {
        console.error('An error occurred while processing the Top.gg vote:', error);

        if (!res.headersSent) {
            return res.sendStatus(500);
        }
    }
});

module.exports = router;