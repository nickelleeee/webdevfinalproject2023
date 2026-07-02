let moment = require('moment');

function handleMessage(username, message) {
    return {
        username,
        message,
        time: moment().format('h:mm a')
    }
}
module.exports = handleMessage;