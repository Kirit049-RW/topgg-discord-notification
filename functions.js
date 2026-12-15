const axios = require('axios');

/**
 * Get the member from the API
 * @param {String} userId The ID of the member
 * @returns {Promise<unknown | void>}
 */
async function getMember(userId) {
    const data = {
        url: `https://discord.com/api/users/${userId}`,
        method: 'get',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bot ${process.env.BOT_TOKEN}`
        }
    };

    return axios(data)
        .then(req => req.data)
        .catch(e => console.log('An error occurred while retrieving the member:' + e.message))
}

module.exports = { getMember };