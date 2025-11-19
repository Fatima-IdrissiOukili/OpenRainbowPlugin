import rainbowSDK from "./rainbow-sdk.min.js";
import "./jquery-2.1.3.min.js";
const $ = jQuery;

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

 

// Function to update sidebar with conversation details
function updateSidebar(conversation) {
    const userSidebar = document.getElementById('user-info-sidebar');
    const roomSidebar = document.getElementById('room-info-sidebar');

    if (conversation.room) {
        userSidebar.style.display = 'none';
        roomSidebar.style.display = 'block';

        const room = conversation.room;
        document.getElementById('room-profile-picture').src = room.avatar || 'https://via.placeholder.com/150';
       
        // Update organizer info
        const organizerInfo = document.getElementById('organizer-info');
        organizerInfo.innerHTML = '';
        room.organizers.forEach(organizer => {
            const organizerItem = document.createElement('div');
            organizerItem.classList.add('organizer-item');
            organizerItem.innerHTML = `
                <img class="organizer-avatar" src="${organizer.contact.avatarSrc || organizer.contact.defaultAvatar.currentSrc || 'https://via.placeholder.com/40'}" alt="Organizer profile picture">
                <div class="organizer-details">
                    <span class="organizer-name">${organizer.contact.name.value}</span>
                    <span class="organizer-company">${organizer.contact.company.name}</span>
                </div>
            `;
            organizerInfo.appendChild(organizerItem);
        });

        if (!room.members || !Array.isArray(room.members)) {
            console.error("Room members array is not defined or not an array.");
            room.members = [];
        }

        const membersCount = room.members.length;
        document.getElementById('members-count').innerText = membersCount;

        const membersList = document.getElementById('room-members-list');
        membersList.innerHTML = '';
        room.members.forEach(member => {
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <img class="member-avatar" src="${member.contact.avatarSrc || member.contact.defaultAvatar.currentSrc || 'https://via.placeholder.com/40'}" alt="Member profile picture">
                <div class="member-info">
                    <span class="member-name">${member.contact.name.value}</span>
                    <span class="member-company">${member.contact.company.name}</span>
                </div>
            `;
            membersList.appendChild(listItem);
        });

    } else if (conversation.contact) {
        roomSidebar.style.display = 'none';
        userSidebar.style.display = 'block';

        const contact = conversation.contact;
        const profilePicture = document.getElementById('user-profile-picture');
        const avatarUrl = contact.avatarSrc || contact.defaultAvatar.currentSrc || contact.avatar || 'https://via.placeholder.com/150';

        profilePicture.onload = () => {
            console.log("Avatar loaded successfully.");
        };

        profilePicture.onerror = () => {
            console.log("Failed to load avatar.");
            profilePicture.src = 'https://via.placeholder.com/150';
        };

        profilePicture.src = avatarUrl;
        document.getElementById('user-name').innerText = contact.displayName || '';
        document.getElementById('user-type').innerText = contact.jobTitle || '';
        document.getElementById('user-department').innerText = contact.department || '';
        document.getElementById('user-email').innerText = contact.email || '';
        document.getElementById('user-company').innerText = contact.company.name || '';

        updateContactInfo('user-title', 'ri-user-line', 'Titre :', contact.title);
        updateContactInfo('user-emailPro', 'ri-mail-line', 'E-mail professionnel:', contact.emailPro || contact.loginEmail);
        updateContactInfo('user-country', 'ri-map-pin-line', 'Pays :', contact.country);

        document.querySelector('.user-contact-info h3').innerText = `Informations du contact`;
    } else {
        userSidebar.style.display = 'none';
        roomSidebar.style.display = 'none';
    }
}

function updateContactInfo(elementId, iconClass, title, value) {
    const element = document.getElementById(elementId).parentElement.parentElement;
    if (value) {
        element.style.display = 'flex';
        element.querySelector('.contact-title').innerText = title;
        element.querySelector('.contact-detail').innerText = value;
    } else {
        element.style.display = 'none';
    }
}


/////////////////////////////////
async function updateUserProfileImage() {
    try {
        const connectedUser = rainbowSDK.contacts.getConnectedUser();
        if (connectedUser) {
            const userProfileImageElement = document.getElementById('user-profile-image');
            const userStatusIconElement = document.getElementById('user-status-icon');

            if (userProfileImageElement && userStatusIconElement) {
                // Condition pour vérifier et afficher l'avatar de l'utilisateur
                if (connectedUser.avatarSrc) {
                    userProfileImageElement.src = connectedUser.avatarSrc;
                } else if (connectedUser.defaultAvatar && connectedUser.defaultAvatar.currentSrc) {
                    userProfileImageElement.src = connectedUser.defaultAvatar.currentSrc;
                } else {
                    console.error("Connected user avatar not found.");
                }

                // Always set the status icon to 'online' for the connected user
                const statusIcon = getPresenceColor('online');
                userStatusIconElement.src = statusIcon;
            } else {
                console.error("User profile image or status icon element not found.");
            }
        }
    } catch (err) {
        console.error("Error updating user profile image:", err);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM entièrement chargé et analysé');

    const userProfileToggleElement = document.querySelector('.chat-sidebar-profile-toggle');
    if (userProfileToggleElement) {
        userProfileToggleElement.addEventListener('click', function(e) {
            e.preventDefault();
            this.parentElement.classList.toggle('active');
        });
    } else {
        console.error("Élément de profil utilisateur non trouvé.");
    }

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.chat-sidebar-profile')) {
            const profileElement = document.querySelector('.chat-sidebar-profile');
            if (profileElement) {
                profileElement.classList.remove('active');
            }
        }
    });

});


//\\\\\\\\\\\\\\\\\\\\\\\\send AudioMessage///\\\\\\\\\\\\\\\\\\\\\\\

let mediaRecorder;
let audioChunks = [];

document.querySelector('.conversation-form-record').addEventListener('click', async function(e) {
    const isRecording = this.classList.contains('recording');

    if (isRecording) {
        mediaRecorder.stop();
        this.classList.remove('recording');
        this.innerHTML = '<i class="ri-mic-line"></i>';
    } else {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            mediaRecorder.ondataavailable = event => {
                audioChunks.push(event.data);
            };
            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/mp4' });
                audioChunks = [];
                await sendAudioMessage(audioBlob);
            };
            mediaRecorder.start();
            this.classList.add('recording');
            this.innerHTML = '<i class="ri-stop-circle-line"></i>';
        } catch (error) {
            console.error('Error accessing media devices:', error);
        }
    }
});

async function sendAudioMessage(audioBlob) {
    const activeConversation = document.querySelector('#conversation');
    const conversationId = activeConversation.getAttribute('data-conversation-id');
    console.log('Active conversation ID:', conversationId);

    if (conversationId) {
        try {
            const conversation = await rainbowSDK.conversations.getConversationById(conversationId);
            if (!conversation) {
                console.error('Conversation not found for ID:', conversationId);
                return;
            }
            const audioFile = new File([audioBlob], 'audio_message.mp4', { type: 'audio/mp4' });
            await sendFileMessage(conversation, audioFile, "Audio message");
            console.log('Audio message sent successfully.');
            appendAudioMessageToConversation(audioFile, true);
        } catch (error) {
            console.error('Error sending audio message:', error);
        }
    } else {
        console.error('No active conversation found.');
    }
}

async function sendFileMessage(conversation, file, messageText) {
    try {
        const sentMessage = await rainbowSDK.im.sendMessageToConversation(conversation, messageText, {
            type: 'file',
            file: file,
            lang: 'en'
        });
        console.log('File message sent successfully:', sentMessage);
    } catch (error) {
        console.error('Error sending file message:', error);
    }
}

function appendAudioMessageToConversation(audioFile, isCurrentUser, messageId = '') {
    const conversationWrapper = document.querySelector('.conversation-wrapper');
    const messageElement = document.createElement('li');
    messageElement.classList.add('conversation-item');
    if (isCurrentUser) {
        messageElement.classList.add('me');
    } else {
        messageElement.classList.add('other');
    }

    const audioUrl = URL.createObjectURL(audioFile);

    const messageContent = `
        <div class="conversation-item-side">
            ${!isCurrentUser ? `<img class="conversation-item-image" src="" alt="Profile image">` : ''}
        </div>
        <div class="conversation-item-content">
            <div class="conversation-item-wrapper">
                <div class="conversation-item-box" data-message-id="${messageId}">
                    <div class="conversation-item-text">
                        <audio controls>
                            <source src="${audioUrl}" type="audio/mp4">
                            Your browser does not support the audio element.
                        </audio>
                        <div class="conversation-item-time">
                            ${new Date().toLocaleTimeString()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    messageElement.innerHTML = messageContent;
    conversationWrapper.appendChild(messageElement);
    scrollToBottom();
}


/////////////////////////////////////////////////////////////////////

///////////////send texte message//////////////////////////////////////
async function sendMessage(conversationId, messageContent) {
    try {
        const sentMessage = await rainbowSDK.im.sendMessageToConversation(conversationId, messageContent);
        console.log("Message sent:", sentMessage);
        appendMessageToConversation(sentMessage, true);
        appendAudioMessageToConversation(sentMessage, true);
    } catch (err) {
        console.error("Error sending message:", err);
    }
}


function scrollToBottom() {
    const conversationMain = document.querySelector('.conversation-main');
    conversationMain.scrollTop = conversationMain.scrollHeight;
}

function appendMessageToConversation(message, isCurrentUser) {
    const conversationWrapper = document.querySelector('.conversation-wrapper');
    const messageElement = document.createElement('li');
    messageElement.classList.add('conversation-item');
    if (isCurrentUser) {
        messageElement.classList.add('me');
    } else {
        messageElement.classList.add('other');
    }

    const messageStatusIcon = isCurrentUser 
        ? (message.receiptStatus === 5 ? '<i class="fas fa-check-double read"></i>' : message.receiptStatus >= 2 ? '<i class="fas fa-check received"></i>' : '')
        : '';

    const messageContent = `
        <div class="conversation-item-side">
            ${!isCurrentUser ? `<img class="conversation-item-image" src="${message.from.avatarSrc}" alt="Profile image">` : ''}
        </div>
        <div class="conversation-item-content">
            <div class="conversation-item-wrapper">
                <div class="conversation-item-box" data-message-id="${message.id}">
                    <div class="conversation-item-text">
                        <p>${message.data}</p>
                        <div class="conversation-item-time">
                            ${new Date(message.date).toLocaleTimeString()}
                            ${messageStatusIcon}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    messageElement.innerHTML = messageContent;
    conversationWrapper.appendChild(messageElement);
        // Scroll to the bottom after adding the new message
    scrollToBottom();
}

// Function to send message on button click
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
        scrollToBottom(); // Ensure the scroll is at the bottom
    }
});

// Function to send message on Enter key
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
            scrollToBottom(); // Ensure the scroll is at the bottom
        }
    }
});

///////////////////////////////////////////////////////////////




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




let allConversations = [];

async function getAllConversations() {
   if (rainbowSDK.conversations.getAllConversations) {
        try {
            let conversations = await rainbowSDK.conversations.getAllConversations();
             console.log('All Conversations:', conversations); 
             allConversations = conversations; // Stocker les conversations globalement
            await displayConversations(conversations);
        } catch (error) {
            console.error('Error getting all conversations:', error);
        }
    } else {
        console.log("The method getAllConversations does not exist.");
    }
}


// Fonction de recherche par nom
async function getConversationByName(name) {
    if (name.trim() === "") {
        // Si le champ de recherche est vide, afficher toutes les conversations
        await displayConversations(allConversations);
        return;
    }

    try {
        const usersFound = await rainbowSDK.contacts.searchByName(name, 10);
        const filteredConversations = allConversations.filter(conversation => {
            const contactName = conversation.contact ? conversation.contact.displayName : '';
            const roomName = conversation.room ? conversation.room.name : '';
            return contactName.includes(name) || roomName.includes(name);
        });

        if (filteredConversations.length > 0) {
            console.log(`${filteredConversations.length} conversations found.`);
            await displayConversations(filteredConversations);
        } else if (usersFound.length > 0) {
            console.log(`${usersFound.length} users found.`);
            const user = usersFound[0];
            const conversation = await rainbowSDK.conversations.openConversationForContact(user);
            console.log('Found conversation:', conversation);
            await displaySingleConversation(conversation);
        } else {
            console.log('No users or conversations found.');
            await displayConversations([]); // Afficher aucune conversation si aucun utilisateur trouvé
        }
    } catch (err) {
        console.error('Error searching users or getting conversation:', err);
    }
}


document.getElementById('searchInput').addEventListener('input', function() {
    const searchQuery = this.value.trim();
    getConversationByName(searchQuery); // Appeler la fonction getConversationByName lors de la saisie dans le champ de recherche
});

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM entièrement chargé et analysé');

    const searchButton = document.querySelector('.content-sidebar-submit');
    if (searchButton) {
        searchButton.addEventListener('click', function(e) {
            e.preventDefault();
            const searchQuery = document.getElementById('searchInput').value;
            getConversationByName(searchQuery); // Appeler la fonction getConversationByName lors du clic sur le bouton de recherche
        });
    }

    getAllConversations(); // Assurez-vous d'appeler cette fonction pour initialiser les conversations
});



async function displayConversationDetails(conversationId) {
    try {
        const conversation = await rainbowSDK.conversations.getConversationById(conversationId);
        const contact = conversation.contact;

        const userNameElement = document.querySelector('.conversation-user-name');
        const userStatusElement = document.querySelector('.conversation-user-status');
        const userImageElement = document.querySelector('.conversation-user-image');
        const userStatusIconElement = document.querySelector('.conversation-user-status-icon');
        
           
        if (conversation.room) {
            // Afficher les détails de la room
            if (userNameElement) {
                userNameElement.innerText = conversation.room.name;
            } else {
                console.error("User name element not found.");
            }

            if (userImageElement) {
                userImageElement.src = conversation.room.avatar || 'https://via.placeholder.com/40';
            } else {
                console.error("User image element not found.");
            }

            if (userStatusElement) {
                userStatusElement.innerText = '';
            }

            if (userStatusIconElement) {
                userStatusIconElement.style.display = 'none'; // Cacher l'icône de statut pour les rooms
            }
            
        } else if (conversation.contact) {
           
            // Afficher les détails du contact
            const contact = conversation.contact;
            if (userNameElement) {
                userNameElement.innerText = contact.displayName;
            } else {
                console.error("User name element not found.");
            }

            if (userImageElement) {
                userImageElement.src = contact.avatar || 'https://via.placeholder.com/40';
            } else {
                console.error("User image element not found.");
            }

            if (userStatusElement) {
                userStatusElement.innerText = getStatusText(contact.imStatus);
            } else {
                console.error("User status element not found.");
            }

            if (userStatusIconElement) {
                userStatusIconElement.src = getPresenceColor(contact.imStatus);
            } else {
                console.error("User status icon element not found.");
            }
        }
        updateSidebar(conversation);
        updatePresenceStatus(contact.id, contact.imStatus);
    } catch (error) {
        console.error('Error displaying conversation details:', error);
    }
}



async function displaySingleConversation(conversation) {
    const conversationListElement = document.querySelector('.content-messages-list');
    conversationListElement.innerHTML = ''; // Clear the list

    let name;
    let avatar;
    let presenceStatus = 'unknown';

    if (conversation.room) {
        name = conversation.room.name || '[Room Name not available]';
        avatar = conversation.room.avatar || 'https://via.placeholder.com/40';
    } else {
        name = conversation.contact.displayName || '[Name not available]';
        avatar = conversation.avatar || 'https://via.placeholder.com/40';
        if (conversation.contact && conversation.contact.imStatus) {
            presenceStatus = conversation.contact.imStatus;
        }
    }

    let lastMessageText = 'No messages';
    let lastMessageTime = '';
    let missedCounter = conversation.missedCounter || 0;

    try {
        const messagesResponse = await rainbowSDK.im.getMessagesFromConversation(conversation.id, 1);
        const messages = Array.isArray(messagesResponse) ? messagesResponse : messagesResponse.messages;
        if (messages && messages.length > 0) {
            const lastMessage = messages[0];
            lastMessageText = lastMessage.data;
            const messageDate = new Date(lastMessage.date);
            lastMessageTime = messageDate.toLocaleTimeString();
        }
    } catch (error) {
        console.error('Error getting last message for conversation:', conversation.id, error);
    }

    const li = document.createElement('li');
    li.innerHTML = `
        <a href="#" data-conversation="${conversation.id}" data-contact-id="${conversation.contact ? conversation.contact.dbId : ''}">
            <div class="content-message-avatar">
                <img class="content-message-image" src="${avatar}" alt="Profile image">
                ${conversation.room ? '' : `<img class="content-message-status-icon" src="${getPresenceColor(presenceStatus)}" alt="Status icon">`}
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

    attachConversationClickEvents(); // Re-attach the click events
}




async function displayConversations(conversations) {
    const conversationListElement = document.querySelector('.content-messages-list');
    conversationListElement.innerHTML = '';

    const promises = conversations.map(async (conversation) => {
        console.log('Processing conversation:', conversation);

        let name;
        let avatar;
        let presenceStatus = 'unknown';

        if (conversation.room) {
            name = conversation.room.name || '[Room Name not available]';
            avatar = conversation.room.avatar || 'https://via.placeholder.com/40';
        } else {
            name = conversation.contact.displayName || '[Name not available]';
            avatar = conversation.avatar || 'https://via.placeholder.com/40';
            if (conversation.contact && conversation.contact.imStatus) {
                presenceStatus = conversation.contact.imStatus;
            }
        }

        let lastMessageText = 'No messages';
        let lastMessageTime = '';
        let missedCounter = conversation.missedCounter || 0;

        try {
            const messagesResponse = await rainbowSDK.im.getMessagesFromConversation(conversation.id, 30); // Fetch last 30 messages
            const messages = Array.isArray(messagesResponse) ? messagesResponse : messagesResponse.messages;
            if (messages && messages.length > 0) {
                const lastMessage = messages[messages.length - 1]; // Get the last message
                lastMessageText = lastMessage.data;
                const messageDate = new Date(lastMessage.date);
                lastMessageTime = messageDate.toLocaleTimeString();
            }
        } catch (error) {
            console.error('Error getting last message for conversation:', conversation.id, error);
        }

        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#" data-conversation="${conversation.id}" data-contact-id="${conversation.contact ? conversation.contact.dbId : ''}">
                <div class="content-message-avatar">
                    <img class="content-message-image" src="${avatar}" alt="Profile image">
                    ${conversation.room ? '' : `<img class="content-message-status-icon" src="${getPresenceColor(presenceStatus)}" alt="Status icon">`}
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



// Fonction pour attacher les événements de clic aux éléments de conversation
async function attachConversationClickEvents() {
    document.querySelectorAll('.content-messages-list a[data-conversation]').forEach(element => {
        element.addEventListener('click', async function(e) {
            e.preventDefault();
            const conversationId = this.getAttribute('data-conversation');
            const contactId = this.getAttribute('data-contact-id');
            console.log(`Clicked conversationId: ${conversationId}, contactId: ${contactId}`);

            if (!conversationId) {
                console.warn('Invalid conversation ID:', conversationId);
                return;
            }

            // Retirer la classe active des autres éléments
            document.querySelectorAll('.content-messages-list > .active-conversation').forEach(function(item) {
                item.classList.remove('active-conversation');
            });

            // Ajouter la classe active à l'élément cliqué
            this.parentElement.classList.add('active-conversation');

            const activeConversation = document.querySelector('#conversation');
            activeConversation.setAttribute('data-conversation-id', conversationId);
            console.log('Displaying messages for conversationId:', conversationId); // Log to verify
            await displayMessages(conversationId);
            await markAllMessagesAsRead(conversationId);

            const conversation = await rainbowSDK.conversations.getConversationById(conversationId);
            if (conversation) {
                updateSidebar(conversation);
            }

            if (conversation.room) {
                const userName = conversation.room.name || '[Room Name not available]';
                const userImage = conversation.room.avatar || 'https://via.placeholder.com/40';

                document.querySelector('.conversation-user-name').innerText = userName;
                document.querySelector('.conversation-user-status').innerText = ''; // Remove status text for room
                document.querySelector('.conversation-user-image').src = userImage;
                document.querySelector('.conversation-user-status-icon').style.display = 'none'; // Hide status icon for room

            } else if (contactId) {
                const userName = this.querySelector('.content-message-name').innerText;
                const userImage = this.querySelector('.content-message-image').src;
                const contact = await rainbowSDK.contacts.getContactById(contactId);

                document.querySelector('.conversation-user-name').innerText = userName;
                document.querySelector('.conversation-user-status').innerText = getStatusText(contact.imStatus);
                document.querySelector('.conversation-user-image').src = userImage;
                document.querySelector('.conversation-user-status-icon').src = getPresenceColor(contact.imStatus);
                document.querySelector('.conversation-user-status-icon').style.display = 'block'; // Show status icon for contact

                // Update presence status for contact
                updatePresenceStatus(contact.id, contact.imStatus);
            }

            document.querySelectorAll('.conversation').forEach(function(i) {
                i.classList.remove('active');
            });
            document.querySelector('#conversation').classList.add('active');

            let unreadMessagesElement = this.querySelector('.content-message-unread');
            if (unreadMessagesElement) {
                unreadMessagesElement.textContent = '0';
                unreadMessagesElement.style.display = 'none';
            }

            // Clear the search input
            document.getElementById('searchInput').value = '';

            // Ensure the conversations list is displayed without reordering
            displayConversations(allConversations);
        });
    });
}



document.addEventListener(rainbowSDK.im.RAINBOW_ONNEWIMMESSAGERECEIVED, async function(event) {
    let message = event.detail.message;
    let conversation = event.detail.conversation;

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
        unreadMessagesElement.style.display = 'inline';
    }

    await displayMessages(conversation.id);

    let activeConversation = document.querySelector('#conversation');
    const activeConversationId = activeConversation.getAttribute('data-conversation-id');
    if (activeConversationId === conversation.id) {
        await markAllMessagesAsRead(conversation.id);
    }
   
});

    
    
function updatePresenceStatus(contactId, status) {
    console.log(`Updating presence status for contactId: ${contactId}, status: ${status}`);

    const conversationItem = document.querySelector(`[data-contact-id="${contactId}"]`);
    if (conversationItem) {
        const presenceIcon = conversationItem.querySelector('.content-message-status-icon');
        if (presenceIcon) {
            presenceIcon.src = getPresenceColor(status);
            console.log(`Updated presence icon in conversation list for contactId: ${contactId}`);
        } else {
            console.error("Presence icon in conversation list not found.");
        }
    } else {
        //console.error(`Conversation item not found for contactId: ${contactId}`);
    }

    const connectedUser = rainbowSDK.contacts.getConnectedUser();
    if (connectedUser && connectedUser.id === contactId) {
        const userStatusIcon = document.getElementById('user-status-icon');
        if (userStatusIcon) {
            userStatusIcon.src = getPresenceColor('online');
            console.log(`Updated user status icon for connected user`);
        } else {
            console.error("User status icon element not found.");
        }
    }

    const activeConversation = document.querySelector('#conversation');
    const activeContactId = activeConversation ? activeConversation.getAttribute('data-contact-id') : null;
    if (activeContactId === contactId) {
        const topConversationIcon = document.querySelector('.conversation-user-status-icon');
        if (topConversationIcon) {
            topConversationIcon.src = getPresenceColor(status);
            console.log(`Updated top conversation icon for contactId: ${contactId}`);
        } else {
            console.error("Top conversation icon element not found.");
        }

        const topConversationStatusText = document.querySelector('.conversation-user-status');
        if (topConversationStatusText) {
            topConversationStatusText.innerText = getStatusText(status);
            console.log(`Updated top conversation status text for contactId: ${contactId}`);
        } else {
            console.error("Top conversation status text element not found.");
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    if (rainbowSDK && rainbowSDK.RAINBOW_ONREADY) {
        document.addEventListener(rainbowSDK.RAINBOW_ONREADY, function() {
            console.log('Rainbow SDK est prêt');
            updateUserProfileImage();
            const connectedUser = rainbowSDK.contacts.getConnectedUser();
            if (connectedUser) {
                updatePresenceStatus(connectedUser.id, connectedUser.imStatus || 'online');
            }
        });
    } else {
        console.error('Rainbow SDK non disponible ou non prêt.');
    }
});


document.addEventListener(rainbowSDK.presence.RAINBOW_ONCONTACTPRESENCECHANGED, (event) => {
    const { contactId, presence } = event.detail;
    if (contactId && presence) {
        updatePresenceStatus(contactId, presence);
    }
});

async function displayMessages(conversationId) {
    try {
        const conversation = await rainbowSDK.conversations.getConversationById(conversationId);
        const messagesResponse = await rainbowSDK.im.getMessagesFromConversation(conversationId, 30);
        const messages = Array.isArray(messagesResponse) ? messagesResponse : messagesResponse.messages;

        if (!Array.isArray(messages)) {
            throw new Error('Invalid messages format received');
        }

        const conversationWrapper = document.querySelector('.conversation-wrapper');
        conversationWrapper.innerHTML = '';

        const today = new Date();
        const todayString = today.toDateString();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);
        const yesterdayString = yesterday.toDateString();

        let lastDateDisplayed = '';

        const connectedUser = rainbowSDK.contacts.getConnectedUser();

        for (const message of messages) {
            if (!message.data || !message.from) {
                continue;
            }

            const isCurrentUser = message.from.id === connectedUser.id;

            let fromContact;
            if (!isCurrentUser) {
                try {
                    fromContact = await rainbowSDK.contacts.getContactById(message.from.dbId);
                } catch (error) {
                    continue;
                }
            }

            let avatarUrl = fromContact && fromContact.avatarSrc ? fromContact.avatarSrc : null;
            if (!avatarUrl && fromContact && fromContact.defaultAvatar && fromContact.defaultAvatar.currentSrc) {
                avatarUrl = fromContact.defaultAvatar.currentSrc;
            }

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

            const messageStatusIcon = isCurrentUser && !conversation.room 
                ? (message.receiptStatus === 5 ? '<i class="fas fa-check-double read"></i>' : message.receiptStatus >= 2 ? '<i class="fas fa-check received"></i>' : '')
                : '';

        
            const messageHtml = `
                <div class="conversation-item-side">
                    ${!isCurrentUser ? `<img class="conversation-item-image" src="${avatarUrl}" alt="Profile image" onerror="this.onerror=null;this.style.display='none';">` : ''}
                </div>
                <div class="conversation-item-content">
                    <div class="conversation-item-wrapper">
                        <div class="conversation-item-box" data-message-id="${message.id}">
                            <div class="conversation-item-text">
                               ${message.data}
                                <div class="conversation-item-time">
                                    ${messageDate.toLocaleTimeString()}
                                    ${messageStatusIcon}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            messageElement.innerHTML = messageHtml;
            conversationWrapper.appendChild(messageElement);
        }
    } catch (error) {
        console.error('Error getting messages for conversation:', error);
    }
    scrollToBottom();
}




async function markAllMessagesAsRead(conversationId) {
    try {
        await rainbowSDK.im.markAllMessagesFromConversationAsRead(conversationId);
        console.log(`All messages from conversation ${conversationId} marked as read.`);

        const conversationItem = document.querySelector(`[data-conversation="${conversationId}"]`);
        if (conversationItem) {
            let unreadMessagesElement = conversationItem.querySelector('.content-message-unread');
            if (unreadMessagesElement) {
                unreadMessagesElement.textContent = '0';
                unreadMessagesElement.style.display = 'none';
            }
        }
    } catch (error) {
        console.error('Error marking messages as read:', error);
    }
}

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

////////////////////////////////////////////////////appel///////////////////////////////

// Variables globales pour la gestion des appels
let currentCallingContact;
let newMoreInfos;
let currentCall;

// Fonction pour obtenir l'ID de la conversation en cours
function getCurrentConversationId() {
    const activeConversation = document.querySelector('#conversation');
    return activeConversation ? activeConversation.getAttribute('data-conversation-id') : null;
}

// Fonction pour initialiser les appels
function Call() {
    const moreInfos = document.querySelector('.more-infos');
    let oldMoreInfos;
    const callButton = document.getElementById('voice-call-button');
    const videoCallButton = document.getElementById('video-call-button');
    let endCallButton;
    const userAvatar = document.querySelector('.calling-interface .user-avatar');
    let waveAnimation;
    let phoneIcon;
    let callTimer;
    let Videos;
    let avatarContainer;
    let callDuration = 0;
    let callInterval;
    let contactId;

    // Démarrer le minuteur d'appel
    function startCallTimer() {
        callInterval = setInterval(() => {
            callDuration++;
            const minutes = Math.floor(callDuration / 60);
            const seconds = callDuration % 60;
            callTimer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    // Arrêter le minuteur d'appel
    function stopCallTimer() {
        clearInterval(callInterval);
    }

    // Réinitialiser le minuteur d'appel
    function resetCallTimer() {
        callDuration = 0;
        callTimer.textContent = '00:00';
    }

    // Afficher l'interface d'appel
    function showCallingInterface() {
        const currentConversationId = getCurrentConversationId();
        if (currentConversationId) {
            let conversation = rainbowSDK.conversations.getConversationById(currentConversationId);
            moreInfos.innerHTML = "";
            moreInfos.style.width = "70%";
            moreInfos.innerHTML = `<div class="calling-interface">
                <video id="globalVideoTag" autoplay style="display:none;"></video>
                <audio id="globalAudioTag" autoplay style="display:none;"></audio>
                <div class="call-timer" id="callTimer">00:00</div>
                <div class="avatar-container">
                    <div class="wave-animation"></div>
                    <img class="user-avatar" id="userAvatar" src="${conversation.avatar}" alt="User Avatar">
                    <i class="ri-phone-fill phone-icon"></i>
                </div>
                <div class="videos">
                    <div class="item_video"><video id="largevideo" autoplay></video></div>
                    <div class="item_video"><video id="minivideo" class="minivideo" autoplay muted></video></div>
                </div>
                <button class="end-call-button">Hang Up</button>
                </div>`;
            endCallButton = moreInfos.querySelector('.end-call-button');
            waveAnimation = moreInfos.querySelector('.wave-animation');
            phoneIcon = moreInfos.querySelector('.phone-icon');
            Videos = moreInfos.querySelector('.videos');
            callTimer = moreInfos.querySelector('.call-timer');
            avatarContainer = moreInfos.querySelector('.avatar-container');
        }
    }

    // Attacher le flux vidéo aux éléments vidéo
    function attachStreamToVideoElements() {
        rainbowSDK.webRTC.showLocalVideo();
    }

    // Cacher l'interface d'appel
    function hideCallingInterface() {
        moreInfos.innerHTML = "";
        moreInfos.style.width = "280px";
        moreInfos.innerHTML += oldMoreInfos;
        stopCallTimer();
        resetCallTimer();
    }

    // Vérifier et demander l'accès aux périphériques
    async function checkDeviceAccess() {
        try {
            // Demander l'accès au microphone
            await navigator.mediaDevices.getUserMedia({ audio: true });
            console.log("Microphone access granted.");

            // Demander l'accès à la caméra
            await navigator.mediaDevices.getUserMedia({ video: true });
            console.log("Camera access granted.");

            return true;
        } catch (error) {
            console.error("Error accessing devices:", error);
            showPopup("Please allow access to your microphone and camera.");
            return false;
        }
    }

    // Vérifier les données pour l'appel
    async function checkData() {
        const currentConversationId = getCurrentConversationId();
        if (currentConversationId) {
            contactId = rainbowSDK.conversations.getConversationById(currentConversationId).contact.id;
        } else {
            console.error('currentConversationId is not set');
        }

        if (!await checkDeviceAccess()) {
            return false;
        }

        return true;
    }

    // Fonction pour initier un appel audio
    async function callInAudio() {
        if (!await checkData()) return;

        const currentConversationId = getCurrentConversationId();
        startCall(currentConversationId);
        rainbowSDK.webRTC.callInAudio(contactId).then(res => {
            if (res.label === "OK") {
                console.log("Audio call initiated successfully.");
                currentCallingContact = currentConversationId;
                oldMoreInfos = moreInfos.innerHTML;
                showCallingInterface();
                showPopup('audioCallPopup');
                waveAnimation.style.display = 'none';
                phoneIcon.style.display = 'block';
                Videos.style.display = 'none';
                if (endCallButton) {
                    endCallButton.style.marginTop = '60%';
                    endCallButton.addEventListener('click', function() {
                        rainbowSDK.webRTC.release(currentCall.id).then(() => {
                            hideCallingInterface();
                            console.log("Call ended successfully.");
                        }).catch(err => {
                            console.error("Error ending call:", err);
                        });
                    });
                } else {
                    console.error('endCallButton not found in the DOM');
                }
                newMoreInfos = moreInfos.innerHTML;
            } else {
                console.error("Failed to initiate audio call:", res);
            }
        }).catch(err => {
            console.error("Error initiating audio call:", err);
            if (err.message.includes("getUserMedia failure")) {
                showPopup("Rainbow can't access your camera or microphone.");
            }
        });
    }

    // Fonction pour initier un appel vidéo
    async function callInVideo() {
        if (!await checkData()) return;

        const currentConversationId = getCurrentConversationId();
        startCall(currentConversationId);
        rainbowSDK.webRTC.callInVideo(contactId).then(res => {
            if (res.label === "OK") {
                currentCallingContact = currentConversationId;
                showCallingInterface();
                showPopup('videoCallPopup');

                waveAnimation.style.display = 'none';
                phoneIcon.style.display = 'block';
                Videos.style.display = 'none';
                if (endCallButton) {
                    endCallButton.style.marginTop = '60%';
                    endCallButton.addEventListener('click', function() {
                        rainbowSDK.webRTC.release(currentCall.id).then(() => {
                            hideCallingInterface();
                            console.log("Call ended successfully.");
                        }).catch(err => {
                            console.error("Error ending call:", err);
                        });
                    });
                } else {
                    console.error('endCallButton not found in the DOM');
                }
                newMoreInfos = moreInfos.innerHTML;
            } else {
                console.error("Failed to initiate video call:", res);
            }
        }).catch(err => {
            console.error("Error initiating video call:", err);
            if (err.message.includes("getUserMedia failure")) {
                showPopup("Rainbow can't access your camera or microphone.");
            }
        });
    }

    if (callButton) {
        callButton.addEventListener('click', function() {
            console.log("Call button clicked");
            oldMoreInfos = moreInfos.innerHTML;
            callInAudio();
        });
    } else {
        console.error('callButton not found in the DOM');
    }

    if (videoCallButton) {
        videoCallButton.addEventListener('click', function() {
            console.log("Video call button clicked");
            oldMoreInfos = moreInfos.innerHTML;
            callInVideo();
        });
    } else {
        console.error('videoCallButton not found in the DOM');
    }
}

function showPopup(popupId) {
    const popup = document.getElementById(popupId);
    if (popup) {
        popup.style.display = 'block';
    } else {
        console.error(`Popup with ID ${popupId} not found`);
    }
}

function hidePopup(popupId) {
    const popup = document.getElementById(popupId);
    if (popup) {
        popup.style.display = 'none';
    } else {
        console.error(`Popup with ID ${popupId} not found`);
    }
}

// Fonction pour charger et afficher les popups JSP
function loadPopup(url) {
    fetch(url)
        .then(response => response.text())
        .then(data => {
            console.log('Popup data loaded:', data); // Add this line for debugging
            const popupContainer = document.createElement('div');
            popupContainer.innerHTML = data;
            document.body.appendChild(popupContainer);
        })
        .catch(error => console.error('Error loading popup:', error));
}

Call();

/////////////////////////////////////////////////appel//////////////////////////////////////////


document.addEventListener('DOMContentLoaded', () => {
    applyBackgroundImage();
    createLoader()
        .then(() => {
            console.log('Loader and background image loaded successfully.');
        })
        .catch((error) => {
            console.error(error);
        });

    onReady();
});

function applyBackgroundImage() {
    const bgImage = new Image();
    bgImage.src = '/jcms/plugins/RainbowPlugin/images/mountain__bg.jpg';

    bgImage.onload = () => {
        document.body.style.backgroundImage = `url('${bgImage.src}')`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundPosition = 'center';
        document.body.style.height = '100vh';
        document.body.style.margin = '0';
    };

    bgImage.onerror = () => {
        console.error('Background image failed to load.');
    };
}

function createLoader() {
    return new Promise((resolve, reject) => {
        const loader = document.createElement('div');
        loader.setAttribute('id', 'loader');

        const loaderStyle = {
            position: 'fixed',
            top: '0',
            left: '0',
            height: '5px',
            backgroundColor: 'blue',
            width: '0',
            transition: 'width 2s'
        };

        for (const [key, value] of Object.entries(loaderStyle)) {
            loader.style[key] = value;
        }

        document.body.appendChild(loader);

        window.addEventListener('load', () => {
            loader.style.width = '100%';
        });

        loader.addEventListener('transitionend', () => {
            setTimeout(() => {
                loader.style.display = 'none';
            }, 4000);
        });

        resolve();
    });
}

let connectedUser = null;

let onReady = function onReady() {
    console.log('[Hello World] :: On SDK Ready!');
    console.log(`Rainbow Web SDK version :: ${window.sdkversion}`);
    console.log("Token retrieved from global variable:", token);

    if (token && token !== 'null') {
        console.log("Attempting to sign in with token:", token);
        rainbowSDK.connection.signinWithToken(token)
            .then(function(account) {
                console.log("Successfully connected as", account);
                getAllConversations();
                updateSidebar(conversation);
                Call();


                connectedUser = rainbowSDK.contacts.getConnectedUser(); 
                if (connectedUser && connectedUser.id) {
                    console.log("Connected User:", connectedUser);
                    console.log("Connected User ID:", connectedUser.id);
                    updateUserProfileImage();
                    updatePresenceStatus(connectedUser.id, connectedUser.imStatus || 'online');
                   
                    startStatusUpdateInterval();
                } else {
                    console.error("Error: connectedUser or connectedUser.id is undefined.");
                    return;
                }

                return Promise.all([
                    searchByName("Meryem Idrissi"),
                    //getAllConversations(),
                    Call(),
                ]);
            })
            .then(function() {
                setTimeout(function() {
                   // Reload the page after successful authentication
                    window.location.reload();
                }, 1000);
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

document.addEventListener(rainbowSDK.RAINBOW_ONREADY, getAllConversations);
document.addEventListener(rainbowSDK.RAINBOW_ONLOADED, () => {
    console.log('[Hello World] :: On SDK Loaded!');
    rainbowSDK.start();
});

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
        unreadMessagesElement.style.display = 'inline';
        console.log(`Unread messages for conversation ${conversation.id}: ${missedCounter}`);
    }

    await displayMessages(conversation.id);

    let activeConversation = document.querySelector('#conversation');
    const activeConversationId = activeConversation.getAttribute('data-conversation-id');
    if (activeConversationId === conversation.id) {
        await markAllMessagesAsRead(conversation.id);
    }
});

let onNewMessageReceiptReceived = function(event) {
    let message = event.detail.message;
    let type = event.detail.type;

    let messageElement = document.querySelector(`.conversation-item-box[data-message-id="${message.id}"]`);
    if (messageElement) {
        let messageStatusElement = messageElement.querySelector('.conversation-item-time .fas');
        if (!messageStatusElement) {
            messageStatusElement = document.createElement('i');
            messageStatusElement.classList.add('fas');
            messageElement.querySelector('.conversation-item-time').appendChild(messageStatusElement);
        }

        switch (type) {
            case "received":
                messageStatusElement.classList.add('fa-check', 'received');
                messageStatusElement.classList.remove('fa-check-double', 'read');
                messageStatusElement.style.color = '#6b7280';
                break;
            case "read":
                messageStatusElement.classList.add('fa-check-double', 'read');
                messageStatusElement.classList.remove('fa-check', 'received');
                messageStatusElement.style.color = '#4caf50';
                break;
            default:
                break;
        }
    } else {
        console.warn('Message status element not found for message ID:', message.id);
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

function getPresenceColor(status) {
   switch (status) {
        case 'online':
            return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='rgba(53,186,101,1)'%3E%3Cpath d='M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z'%3E%3C/path%3E%3C/svg%3E"; 
        case 'offline':
            return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='rgba(242,183,45,1)'%3E%3Cpath d='M11.3807 2.01886C9.91573 3.38768 9 5.3369 9 7.49999C9 11.6421 12.3579 15 16.5 15C18.6631 15 20.6123 14.0843 21.9811 12.6193C21.6613 17.8537 17.3149 22 12 22C6.47715 22 2 17.5228 2 12C2 6.68514 6.14629 2.33869 11.3807 2.01886Z'%3E%3C/path%3E%3C/svg%3E"; 
        case 'away':
            return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='rgba(242,183,45,1)'%3E%3Cpath d='M11.3807 2.01886C9.91573 3.38768 9 5.3369 9 7.49999C9 11.6421 12.3579 15 16.5 15C18.6631 15 20.6123 14.0843 21.9811 12.6193C21.6613 17.8537 17.3149 22 12 22C6.47715 22 2 17.5228 2 12C2 6.68514 6.14629 2.33869 11.3807 2.01886Z'%3E%3C/path%3E%3C/svg%3E";
        case 'donotdisturb':
            return 'https://raw.githubusercontent.com/tailwindlabs/heroicons/main/optimized/solid/ban.svg';
        case 'invisible':
            return 'https://raw.githubusercontent.com/tailwindlabs/heroicons/main/optimized/solid/eye-off.svg';
        default:
            return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='rgba(242,183,45,1)'%3E%3Cpath d='M11.3807 2.01886C9.91573 3.38768 9 5.3369 9 7.49999C9 11.6421 12.3579 15 16.5 15C18.6631 15 20.6123 14.0843 21.9811 12.6193C21.6613 17.8537 17.3149 22 12 22C6.47715 22 2 17.5228 2 12C2 6.68514 6.14629 2.33869 11.3807 2.01886Z'%3E%3C/path%3E%3C/svg%3E";
    }
}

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
        case 'invisible':
            return 'Invisible';
        default:
            return 'Unknown';
    }
}

async function testOnContactSelected() {
    await searchById("662f8c4d721c43cd4797dc94");
    await searchByName("Meryem Idrissi");
}

testOnContactSelected();

function startStatusUpdateInterval() {
    setInterval(async () => {
        const activeConversation = document.querySelector('#conversation');
        const conversationId = activeConversation.getAttribute('data-conversation-id');
        if (conversationId) {
            const messagesResponse = await rainbowSDK.im.getMessagesFromConversation(conversationId, 30);
            const messages = Array.isArray(messagesResponse) ? messagesResponse : messagesResponse.messages;
            const connectedUser = rainbowSDK.contacts.getConnectedUser();

            for (const message of messages) {
                const isCurrentUser = message.from.id === connectedUser.id;
                if (isCurrentUser) {
                    const messageElement = document.querySelector(`.conversation-item-box[data-message-id="${message.id}"]`);
                    if (messageElement) {
                        let messageStatusElement = messageElement.querySelector('.conversation-item-time .fas');
                        if (!messageStatusElement) {
                            messageStatusElement = document.createElement('i');
                            messageStatusElement.classList.add('fas');
                            messageElement.querySelector('.conversation-item-time').appendChild(messageStatusElement);
                        }

                        if (message.receiptStatus === 5) {
                            messageStatusElement.classList.add('fa-check-double', 'read');
                            messageStatusElement.classList.remove('fa-check', 'received');
                            messageStatusElement.style.color = '#4caf50';
                        } else if (message.receiptStatus >= 2) {
                            messageStatusElement.classList.add('fa-check', 'received');
                            messageStatusElement.classList.remove('fa-check-double', 'read');
                            messageStatusElement.style.color = '#6b7280';
                        }
                    }
                }
            }
        }
    }, 5000);
}

startStatusUpdateInterval();



