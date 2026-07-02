// getting query selecters
let chatBox = document.getElementById('chat-box');
console.log(chatBox);
let messageForm = $('#message-form');
let userList = $('user-list');

// getting query string from uri to get username
let queryString = window.location.search;
let urlParams = new URLSearchParams(queryString);
let user = urlParams.get('user');
console.log(user);

//opening socket for client
const socket = io();

//On document ready tell server this user joins
$(document).ready(socket.emit('joinChat', user));

//When message received from server, output to client
socket.on('message', function(message) {
    console.log(message);
    output(message);
    
    //Scroll chat to bottom for user as message after message is printed
    chatBox.scrollTop = chatBox.scrollHeight;
});

//When user submits form prevents it from reloading and emits to server
messageForm.on('submit', function(e) {
    e.preventDefault();
    console.log(e.target.elements.messageInput);

    let message = e.target.elements.messageInput.value;

    socket.emit('message', message);

    e.target.elements.messageInput.value = "";
    e.target.elements.messageInput.focus();
});

//displaying message into chatbox for client
function output(message) {
    let outputArticle = document.createElement('article');
    //adding classes for bulma to style
    outputArticle.classList.add('message');
    outputArticle.classList.add('is-info');
    outputArticle.classList.add('is-small');

    let msgHeader = document.createElement('div');
    msgHeader.classList.add('message-header');

    let msgBody = document.createElement('div');
    msgBody.classList.add('message-body');

    outputArticle.appendChild(msgHeader);
    outputArticle.appendChild(msgBody);

    let pHead = document.createElement('h1');
    pHead.innerHTML = message.username;
    let pBody = document.createElement('p');
    pBody.innerHTML = message.message;

    msgHeader.appendChild(pHead);
    msgBody.appendChild(pBody);
    chatBox.append(outputArticle);
}

const app = Vue.createApp({

}).mount('#app');