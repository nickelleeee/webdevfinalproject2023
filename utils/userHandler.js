let users = [];

function joinUser (id, username) {
    let user = { id, username };
    users.push(user);
    return user;
}

function getCurrentUser(id) {
    return users.find( user => user.id === id);
}

function userLeaves(id) {
    let index = users.findIndex(user => user.id === id);
    if (index !== -1) {
        return users.splice(index, 1)[0];
    }
}

function getUsers() {
    return users;
}

module.exports = {
    joinUser,
    getCurrentUser,
    userLeaves,
    getUsers
};