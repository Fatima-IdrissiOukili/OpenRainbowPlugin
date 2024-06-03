import rainbowSDK from "./rainbow-sdk.min.js";
import "./jquery-2.1.3.min.js";
const $ = jQuery;

// Extend jQuery to support custom events
$.fn.dispatchEvent = function(eventName, detail) {
    var event;
    if (typeof Event === 'function') {
        event = new CustomEvent(eventName, { detail: detail });
    } else {
        event = document.createEvent('CustomEvent');
        event.initCustomEvent(eventName, true, true, detail);
    }
    this.each(function() {
        this.dispatchEvent(event);
    });
    return this;
};

// Function to send a message to a specified conversation
async function sendMessage(conversationId, messageContent) {
    try {
        const sentMessage = await rainbowSDK.im.sendMessageToConversation(conversationId, messageContent);
        console.log("Message sent:", sentMessage);
        appendMessageToConversation(sentMessage, true);
    } catch (err) {
        console.error("Error sending message:", err);
    }
}

// Function to append a message to the conversation dynamically
function appendMessageToConversation(message, isCurrentUser) {
    const conversationWrapper = document.querySelector('.conversation-wrapper');
    const messageElement = document.createElement('li');
    messageElement.classList.add('conversation-item');
    if (isCurrentUser) {
        messageElement.classList.add('me');
    } else {
        messageElement.classList.add('other');
    }

    const messageContent = `
        <div class="conversation-item-side">
            ${!isCurrentUser ? `<img class="conversation-item-image" src="${message.from.avatarSrc}" alt="Profile image">` : ''}
        </div>
        <div class="conversation-item-content">
            <div class="conversation-item-wrapper">
                <div class="conversation-item-box" data-message-id="${message.id}">
                    <div class="conversation-item-text">
                        <p>${message.data}</p>
                        <div class="conversation-item-time">${new Date(message.date).toLocaleTimeString()}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    messageElement.innerHTML = messageContent;
    conversationWrapper.appendChild(messageElement);
    conversationWrapper.scrollTop = conversationWrapper.scrollHeight; // Scroll to the bottom
}

// Event listener for the send button
document.querySelector('.conversation-form-submit').addEventListener('click', async () => {
    const messageInput = document.querySelector('.conversation-form-input');
    const messageContent = messageInput.value.trim();
    if (messageContent === "") {
        return;
    }

    const activeConversation = document.querySelector('#conversation');
    const conversationId = activeConversation.getAttribute('data-conversation-id');
    if (conversationId) {
        await sendMessage(conversationId, messageContent);
        messageInput.value = ""; // Clear the input field
    }
});

// Optionally, you can add an event listener to send a message when pressing Enter
document.querySelector('.conversation-form-input').addEventListener('keypress', async (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const messageContent = e.target.value.trim();
        if (messageContent === "") {
            return;
        }

        const activeConversation = document.querySelector('#conversation');
        const conversationId = activeConversation.getAttribute('data-conversation-id');
        if (conversationId) {
            await sendMessage(conversationId, messageContent);
            e.target.value = ""; // Clear the input field
        }
    }
});

// Function to search for a user by ID
async function searchById(id) {
    try {
        const entityFound = await rainbowSDK.contacts.searchById(id);
        if (entityFound && entityFound.id) {
            console.log('Name: ' + entityFound.displayName + ' - ID: ' + entityFound.dbId + ' - JID: ' + entityFound.id + ' - Email: ' + entityFound.emailPro);

            const conversation = await rainbowSDK.conversations.openConversationForContact(entityFound);
            console.log('Conversation:', conversation);

            const messages = await rainbowSDK.im.getMessagesFromConversation(conversation.id, 30);
            console.log('Previous messages:', messages);

            let messageContent = prompt("Enter your message:");
            if (messageContent === null) {
                console.log("Message sending canceled.");
                return;
            }

            await sendMessage(conversation.id, messageContent);
        } else {
            console.log('No users found.');
        }
    } catch (err) {
        console.error('Error searching for user by ID or opening conversation:', err);
    }
}

// Function to search for users by name
async function searchByName(searchQuery) {
    try {
        const usersFound = await rainbowSDK.contacts.searchByName(searchQuery, 10);
        if (usersFound.length > 0) {
            console.log(`${usersFound.length} users found.`);
            usersFound.forEach(user => {
                console.log(`User Found: ${user.displayName} - Email: ${user.loginEmail} - user ID : ${user.dbId} `);
            });
        } else {
            console.log('No users found.');
        }
    } catch (err) {
        console.error('Error searching users:', err);
    }
}

// Function to get all conversations
async function getAllConversations() {
    if (rainbowSDK.conversations.getAllConversations) {
        try {
            let conversations = await rainbowSDK.conversations.getAllConversations();
            await displayConversations(conversations);
        } catch (error) {
            console.error('Error getting all conversations:', error);
        }
    } else {
        console.log("The method getAllConversations does not exist.");
    }
}

// Function to update the view of the selected conversation
async function displayConversationDetails(conversationId) {
    try {
        const conversation = await rainbowSDK.conversations.getConversationById(conversationId);
        const contact = conversation.contact;

        const userNameElement = document.querySelector('.conversation-user-name');
        const userStatusElement = document.querySelector('.conversation-user-status');
        const userImageElement = document.querySelector('.conversation-user-image');
        const userStatusIconElement = document.querySelector('.conversation-user-status-icon');

        userNameElement.innerText = contact.displayName;
        userStatusElement.innerText = getStatusText(contact.imStatus);
        userImageElement.src = contact.avatar || 'https://via.placeholder.com/40';
        userStatusIconElement.style.backgroundColor = getPresenceColor(contact.imStatus);

        console.log("displayConversationDetails - contact.status:", contact.imStatus);
        console.log("displayConversationDetails - userStatusElement.innerText:", userStatusElement.innerText);
    } catch (error) {
        console.error('Error displaying conversation details:', error);
    }
}

async function displayConversations(conversations) {
    const conversationListElement = document.querySelector('.content-messages-list');
    conversationListElement.innerHTML = ''; // Clear the existing list

    const promises = conversations.map(async (conversation) => {
        let name = conversation.name && typeof conversation.name === 'object' ? conversation.name.value : conversation.name || '[Name not available]';
        let avatar = conversation.avatar || 'https://via.placeholder.com/40'; // Use a placeholder if the avatar is not available

        let lastMessageText = 'No messages';
        let lastMessageTime = '';
        let missedCounter = conversation.missedCounter || 0;
        let presenceStatus = 'unknown';

        try {
            const messagesResponse = await rainbowSDK.im.getMessagesFromConversation(conversation.id, 1);
            const messages = Array.isArray(messagesResponse) ? messagesResponse : messagesResponse.messages;
            if (messages && messages.length > 0) {
                const lastMessage = messages[0];
                lastMessageText = lastMessage.data;
                const messageDate = new Date(lastMessage.date);
                lastMessageTime = messageDate.toLocaleTimeString();
            }
            if (conversation.contact && conversation.contact.imStatus) {
                presenceStatus = conversation.contact.imStatus;
                console.log("status", conversation.contact.imStatus);
            }
        } catch (error) {
            console.error('Error getting last message for conversation:', conversation.id, error);
        }

        console.log(`Conversation: ${name}`);
        console.log(`Missed Counter: ${missedCounter}`);
        console.log(`Last Message Text: ${lastMessageText}`);
        console.log(`Last Message Time: ${lastMessageTime}`);
        console.log(`Presence Status: ${presenceStatus}`);

        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#" data-conversation="${conversation.id}" data-contact-id="${conversation.contact.dbId}">
                <div class="content-message-avatar">
                    <img class="content-message-image" src="${avatar}" alt="Profile image">
                    <span class="content-message-status-icon" style="background-color: ${getPresenceColor(presenceStatus)};"></span>
                </div>
                <span class="content-message-info">
                    <span class="content-message-name">${name}</span>
                    <span class="content-message-text">${lastMessageText}</span>
                </span>
                <span class="content-message-more">
                    ${missedCounter > 0 ? `<span class="content-message-unread">${missedCounter}</span>` : ''}
                    <span class="content-message-time">${lastMessageTime}</span>
                </span>
            </a>
        `;
        conversationListElement.appendChild(li);
    });

    await Promise.all(promises);

    attachConversationClickEvents();
}

// Function to attach click events to conversation items
async function attachConversationClickEvents() {
    document.querySelectorAll('.content-messages-list a[data-conversation]').forEach(element => {
        console.log('Attaching click event to:', element);
        element.addEventListener('click', async function(e) {
            e.preventDefault();
            const conversationId = this.getAttribute('data-conversation');
            const contactId = this.getAttribute('data-contact-id');
            console.log('Clicked on conversation:', conversationId);

            if (!conversationId || !contactId) {
                console.warn('Invalid conversation or contact ID:', conversationId, contactId);
                return;
            }

            const activeConversation = document.querySelector('#conversation');
            activeConversation.setAttribute('data-conversation-id', conversationId);
            await displayMessages(conversationId);
            await markAllMessagesAsRead(conversationId);

            const userName = this.querySelector('.content-message-name').innerText;
            const userImage = this.querySelector('.content-message-image').src;
            const contact = await rainbowSDK.contacts.getContactById(contactId);

            document.querySelector('.conversation-user-name').innerText = userName;
            document.querySelector('.conversation-user-status').innerText = getStatusText(contact.imStatus);
            document.querySelector('.conversation-user-image').src = userImage;
            document.querySelector('.conversation-user-status-icon').style.backgroundColor = getPresenceColor(contact.imStatus);

            console.log("attachConversationClickEvents - contact.status:", contact.imStatus);
            console.log("attachConversationClickEvents - userStatus:", document.querySelector('.conversation-user-status').innerText);

            document.querySelectorAll('.conversation').forEach(function(i) {
                i.classList.remove('active');
            });
            document.querySelector('#conversation').classList.add('active');

            let unreadMessagesElement = this.querySelector('.content-message-unread');
            if (unreadMessagesElement) {
                unreadMessagesElement.textContent = '0';
                unreadMessagesElement.style.display = 'none';
            }
        });
    });
}

///Marquage des messages comme lus dès réception
document.addEventListener(rainbowSDK.im.RAINBOW_ONNEWIMMESSAGERECEIVED, async function(event) {
    let message = event.detail.message;
    let conversation = event.detail.conversation;
    console.log("New message:", message);

    let conversationItem = document.querySelector(`[data-conversation="${conversation.id}"]`);
    if (conversationItem) {
        let unreadMessagesElement = conversationItem.querySelector('.content-message-unread');
        if (!unreadMessagesElement) {
            unreadMessagesElement = document.createElement('span');
            unreadMessagesElement.className = 'content-message-unread';
            conversationItem.querySelector('.content-message-more').appendChild(unreadMessagesElement);
        }
        let missedCounter = parseInt(unreadMessagesElement.textContent) || 0;
        missedCounter += 1;
        unreadMessagesElement.textContent = missedCounter;
        unreadMessagesElement.style.display = 'inline'; // Afficher le compteur
        console.log(`Unread messages for conversation ${conversation.id}: ${missedCounter}`); // Debugging unread counter
    }

    await displayMessages(conversation.id);

    let activeConversation = document.querySelector('#conversation');
    const activeConversationId = activeConversation.getAttribute('data-conversation-id');
    if (activeConversationId === conversation.id) {
        await markAllMessagesAsRead(conversation.id);
    }
});

///

// Function to update presence status in the conversation list
function updatePresenceStatus(contactId, status) {
    const conversationItem = document.querySelector(`[data-contact-id="${contactId}"]`);
    if (conversationItem) {
        const presenceIcon = conversationItem.querySelector('.content-message-status-icon');
        if (presenceIcon) {
            presenceIcon.style.backgroundColor = getPresenceColor(status);
            console.log(`Updated presence for contactId: ${contactId} to status: ${status}`);
        }
    } else {
        console.warn(`No conversation item found for contactId: ${contactId}`);
    }
}

// Listener for presence status changes
document.addEventListener(rainbowSDK.presence.RAINBOW_ONCONTACTPRESENCECHANGED, (event) => {
    const { contactId, presence } = event.detail;

    console.log(`RAINBOW_ONCONTACTPRESENCECHANGED - presence: ${presence} - contactId: ${contactId}`);

    if (contactId && presence) {
        updatePresenceStatus(contactId, presence);
    } else {
        console.warn('Presence or contactId is undefined');
    }
});

async function displayMessages(conversationId) {
    try {
        const messagesResponse = await rainbowSDK.im.getMessagesFromConversation(conversationId, 30);
        console.log('Messages retrieved:', messagesResponse);

        const messages = Array.isArray(messagesResponse) ? messagesResponse : messagesResponse.messages;
        if (!Array.isArray(messages)) {
            throw new Error('Invalid messages format received');
        }

        const conversationWrapper = document.querySelector('.conversation-wrapper');
        conversationWrapper.innerHTML = ''; // Clear existing messages

        const today = new Date();
        const todayString = today.toDateString();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        const yesterdayString = yesterday.toDateString();

        let lastDateDisplayed = '';

        const connectedUser = rainbowSDK.contacts.getConnectedUser();

        for (const message of messages) {
            console.log('Processing message:', message);

            if (!message.data || !message.from) {
                console.warn('Message without content or from:', message);
                continue;
            }

            const isCurrentUser = message.from.id === connectedUser.id;
            console.log(`Message from ${message.from.id} (isCurrentUser: ${isCurrentUser})`);

            let fromContact;
            if (!isCurrentUser) {
                try {
                    fromContact = await rainbowSDK.contacts.getContactById(message.from.dbId);
                } catch (error) {
                    console.warn('Could not retrieve contact for message:', message, error);
                    continue;
                }
            }

            const avatarUrl = fromContact && fromContact.avatarSrc ? fromContact.avatarSrc : null;
            const initials = fromContact && fromContact.initials ? fromContact.initials : '';

            const messageElement = document.createElement('li');
            messageElement.classList.add('conversation-item');
            if (isCurrentUser) {
                messageElement.classList.add('me');
            } else {
                messageElement.classList.add('other');
            }

            const messageDate = new Date(message.date);
            let displayDate;
            if (messageDate.toDateString() === todayString) {
                displayDate = 'Aujourd\'hui';
            } else if (messageDate.toDateString() === yesterdayString) {
                displayDate = 'Hier';
            } else {
                displayDate = messageDate.toLocaleDateString();
            }

            if (displayDate !== lastDateDisplayed) {
                const dateSeparator = document.createElement('div');
                dateSeparator.classList.add('date-separator');
                dateSeparator.innerHTML = `<span>${displayDate}</span>`;
                conversationWrapper.appendChild(dateSeparator);
                lastDateDisplayed = displayDate;
            }

            const messageStatus = message.isRead ? 'read' : message.isReceived ? 'received' : '';

            const messageContent = `
                <div class="conversation-item-side">
                    ${!isCurrentUser ? `<img class="conversation-item-image" src="${avatarUrl}" alt="Profile image" onerror="this.onerror=null;this.style.display='none'; this.nextElementSibling.style.display='flex';"><span class="conversation-item-initials">${initials}</span>` : ''}
                </div>
                <div class="conversation-item-content">
                    <div class="conversation-item-wrapper">
                        <div class="conversation-item-box" data-message-id="${message.id}">
                            <div class="conversation-item-text">
                                <p>${message.data}</p>
                                <div class="conversation-item-time">
                                    ${messageDate.toLocaleTimeString()}
                                    ${messageStatus ? `<span class="message-status ${messageStatus}">${message.isRead ? '✓✓' : '✓'}</span>` : ''}
                                </div>
                            </div>
                            <div class="conversation-item-dropdown">
                                <button type="button" class="conversation-item-dropdown-toggle"><i class="ri-more-2-line"></i></button>
                                <ul class="conversation-item-dropdown-list">
                                    <li><a href="#"><i class="ri-share-forward-line"></i> Forward</a></li>
                                    <li><a href="#"><i class="ri-delete-bin-line"></i> Delete</a></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            messageElement.innerHTML = messageContent;
            conversationWrapper.appendChild(messageElement);
            console.log('Message element added to DOM:', messageElement);
        }
    } catch (error) {
        console.error('Error getting messages for conversation:', error);
    }
}



async function markAllMessagesAsRead(conversationId) {
    try {
        const messagesResponse = await rainbowSDK.im.getMessagesFromConversation(conversationId, 30);
        const messages = Array.isArray(messagesResponse) ? messagesResponse : messagesResponse.messages;

        for (const message of messages) {
            if (!message.isRead) {
                await rainbowSDK.im.markMessageFromConversationAsRead(conversationId, message.id);
                console.log(`Message ID: ${message.id} marked as read.`); // Debugging read status
            }
        }

        // Update the unread messages counter
        const conversationItem = document.querySelector(`[data-conversation="${conversationId}"]`);
        if (conversationItem) {
            let unreadMessagesElement = conversationItem.querySelector('.content-message-unread');
            if (unreadMessagesElement) {
                unreadMessagesElement.textContent = '0';
                unreadMessagesElement.style.display = 'none'; // Hide the counter if all messages are read
                console.log(`Unread messages for conversation ${conversationId} set to 0.`); // Debugging unread counter reset
            }
        }
    } catch (error) {
        console.error('Error marking messages as read:', error);
    }
}


// Sidebar event handling
document.querySelector('.chat-sidebar-profile-toggle').addEventListener('click', function(e) {
    e.preventDefault();
    this.parentElement.classList.toggle('active');
});

document.addEventListener('click', function(e) {
    if (!e.target.matches('.chat-sidebar-profile, .chat-sidebar-profile *')) {
        document.querySelector('.chat-sidebar-profile').classList.remove('active');
    }
});

// Conversation event handling
document.querySelectorAll('.conversation-item-dropdown-toggle').forEach(function(item) {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        if (this.parentElement.classList.contains('active')) {
            this.parentElement.classList.remove('active');
        } else {
            document.querySelectorAll('.conversation-item-dropdown').forEach(function(i) {
                i.classList.remove('active');
            });
            this.parentElement.classList.add('active');
        }
    });
});

document.addEventListener('click', function(e) {
    if (!e.target.matches('.conversation-item-dropdown, .conversation-item-dropdown *')) {
        document.querySelectorAll('.conversation-item-dropdown').forEach(function(i) {
            i.classList.remove('active');
        });
    }
});

document.querySelectorAll('.conversation-form-input').forEach(function(item) {
    item.addEventListener('input', function() {
        this.rows = this.value.split('\n').length;
    });
});

document.querySelectorAll('[data-conversation]').forEach(function(item) {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.conversation').forEach(function(i) {
            i.classList.remove('active');
        });
        document.querySelector(this.dataset.conversation).classList.add('active');
    });
});

// Global variables
let connectedUser = null;

// Function to be called when SDK is ready
let onReady = function onReady() {
    console.log('[Hello World] :: On SDK Ready!');
    console.log("Token retrieved from global variable:", token);

    if (token && token !== 'null') {
        rainbowSDK.connection.signinWithToken(token)
            .then(function(account) {
                console.log("Successfully connected as", account);

                connectedUser = rainbowSDK.contacts.getConnectedUser(); 
                if (connectedUser && connectedUser.id) {
                    console.log("Connected User:", connectedUser);
                    console.log("Connected User ID:", connectedUser.id);
                } else {
                    console.error("Error: connectedUser or connectedUser.id is undefined.");
                    return;
                }

                return Promise.all([
                    searchByName("Meryem Idrissi"),
                    getAllConversations(),
                ]);
            })
            .catch(function(err) {
                console.error("Error during search or network addition:", err);
                if (err.message.includes("Unauthorized") || err.message.includes("invalid_token")) {
                    console.error("Invalid or unauthorized token");
                }
            });
    } else {
        console.error("Missing token, redirect the user to the login page.");
    }
};

let onStarted = async function onStarted() {
    console.log('[Hello World] :: On SDK Started!');
};

let onLoaded = function onLoaded() {
    console.log('[Hello World] :: On SDK Loaded!');
    console.log("Application ID:", applicationID);
    console.log("Secret Key:", secretKey);

    if (applicationID && secretKey) {
        rainbowSDK.initialize(applicationID, secretKey)
            .then(() => {
                console.log('[Hello World] :: Rainbow SDK is initialized!');
            })
            .catch(function(err) {
                console.error("Error during SDK initialization:", err);
            });
    } else {
        console.error("Application identifiers are missing.");
    }
};

const onConnectionStateChangeEvent = function(event) {
    const status = event.detail.status;

    switch (status) {
        case rainbowSDK.connection.RAINBOW_CONNECTIONCONNECTED:
            console.log("Connected to Rainbow");
            break;
        case rainbowSDK.connection.RAINBOW_CONNECTIONINPROGRESS:
            console.log("Connecting...");
            break;
        case rainbowSDK.connection.RAINBOW_CONNECTIONDISCONNECTED:
            console.log("Disconnected from Rainbow");
            break;
        default:
            break;
    }
};

document.addEventListener(rainbowSDK.connection.RAINBOW_ONCONNECTIONSTATECHANGED, onConnectionStateChangeEvent);
document.addEventListener(rainbowSDK.RAINBOW_ONREADY, onReady);
document.addEventListener(rainbowSDK.RAINBOW_ONLOADED, onLoaded);

rainbowSDK.start();
rainbowSDK.load();


// Function to handle new messages received
async function onNewMessageReceived(event) {
    let message = event.detail.message;
    let conversation = event.detail.conversation;
    console.log("New message:", message);

    let conversationItem = document.querySelector(`[data-conversation="${conversation.id}"]`);
    if (conversationItem) {
        let unreadMessagesElement = conversationItem.querySelector('.content-message-unread');
        if (!unreadMessagesElement) {
            unreadMessagesElement = document.createElement('span');
            unreadMessagesElement.className = 'content-message-unread';
            conversationItem.querySelector('.content-message-more').appendChild(unreadMessagesElement);
        }
        let missedCounter = parseInt(unreadMessagesElement.textContent) || 0;
        missedCounter += 1;
        unreadMessagesElement.textContent = missedCounter;
        unreadMessagesElement.style.display = 'inline'; // Display the counter
        console.log(`Unread messages for conversation ${conversation.id}: ${missedCounter}`); // Debugging unread counter
    }

    await displayMessages(conversation.id);

    let activeConversation = document.querySelector('#conversation');
    const activeConversationId = activeConversation.getAttribute('data-conversation-id');
    if (activeConversationId === conversation.id) {
        await markAllMessagesAsRead(conversation.id);
    }
}

// Function to update the DOM when a new message receipt is received
let onNewMessageReceiptReceived = function(event) {
    let message = event.detail.message;
    let conversation = event.detail.conversation;
    let type = event.detail.type;

    let messageElement = document.querySelector(`.conversation-item[data-message-id="${message.id}"]`);
    if (messageElement) {
        let messageStatusElement = messageElement.querySelector('.conversation-item-time');
        if (messageStatusElement) {
            switch (type) {
                case "server":
                    messageStatusElement.innerHTML += ' ✓';
                    break;
                case "received":
                    messageStatusElement.innerHTML += ' ✓';
                    break;
                case "read":
                    messageStatusElement.innerHTML += ' ✓✓';
                    break;
                default:
                    break;
            }
        }
    }

    switch (type) {
        case "server":
            console.log("Message received by Rainbow");
            break;
        case "received":
            console.log("Message received by recipient application");
            break;
        case "read":
            console.log("Message read by recipient");
            break;
        default:
            break;
    }
};

document.addEventListener(rainbowSDK.im.RAINBOW_ONNEWIMRECEIPTRECEIVED, onNewMessageReceiptReceived);

async function deleteMessageInConversation(conversationId, messageId) {
    try {
        let conversation = await rainbowSDK.conversations.getConversationById(conversationId);
        await rainbowSDK.im.deleteMessage(conversation, messageId);
        console.log("Message deleted successfully");
    } catch (error) {
        console.error("Error deleting message:", error);
    }
}

async function removeAllMessagesFromConversation(conversationId) {
    try {
        await rainbowSDK.im.removeAllMessagesFromConversation(conversationId);
        console.log("All messages removed from the conversation");
    } catch (error) {
        console.error("Error removing messages from conversation:", error);
    }
}

// Function to get presence icon color
function getPresenceColor(status) {
    switch (status) {
        case 'online':
            return 'green'; // Color for online
        case 'offline':
            return 'gray'; // Color for offline
        case 'away':
            return 'yellow'; // Color for away
        case 'donotdisturb':
            return 'red'; // Color for do not disturb
        default:
            return 'gray'; // Default color for unknown
    }
}

// Function to get status text
function getStatusText(status) {
    switch (status) {
        case 'online':
            return 'Online';
        case 'offline':
            return 'Offline';
        case 'away':
            return 'Away';
        case 'donotdisturb':
            return 'Do not disturb';
        default:
            return 'Unknown';
    }
}

// Test function for selecting a contact
async function testOnContactSelected() {
    await searchById("662f8c4d721c43cd4797dc94");
    await searchByName("Meryem Idrissi");
}

testOnContactSelected();
