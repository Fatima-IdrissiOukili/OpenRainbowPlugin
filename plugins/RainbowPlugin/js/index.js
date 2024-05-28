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

// Fonction pour envoyer un message à une conversation spécifiée
async function sendMessage(conversationId, messageContent) {
    try {
        const sentMessage = await rainbowSDK.im.sendMessageToConversation(conversationId, messageContent);
        console.log("Message sent:", sentMessage);
    } catch (err) {
        console.error("Error sending message:", err);
    }
}

// Fonction pour rechercher un utilisateur par ID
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

// Fonction pour rechercher des utilisateurs par nom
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

/*/async function getAllConversations() {
    if (rainbowSDK.conversations.getAllConversations) {
        try {
            let conversations = await rainbowSDK.conversations.getAllConversations();
            conversations.forEach(conversation => {
                console.log(`Conversation ID: ${conversation.id}`);
                if (conversation.name) {
                    if (typeof conversation.name === 'object') {
                        // Si le nom est un objet, affichez toutes ses propriétés
                        console.log('Name properties:', conversation.name);
                    } else {
                        console.log(`Name: ${conversation.name}`);
                    }
                } else {
                    console.log('Name: [Name not available]');
                }
                console.log('Conversation details:', conversation);
            });
        } catch (error) {
            console.error('Error getting all conversations:', error);
        }
    } else {
        console.log("La méthode getAllConversations n'existe pas.");
    }
}

// Exemple d'utilisation de getAllConversations
//document.getElementById('getAllConversationsBtn').addEventListener('click', getAllConversations);
*/

// Nouvelle fonction pour obtenir toutes les conversations
async function getAllConversations() {
    if (rainbowSDK.conversations.getAllConversations) {
        try {
            let conversations = await rainbowSDK.conversations.getAllConversations();
            displayConversations(conversations);
        } catch (error) {
            console.error('Error getting all conversations:', error);
        }
    } else {
        console.log("La méthode getAllConversations n'existe pas.");
    }
}

// Fonction pour afficher les conversations dans le DOM
function displayConversations(conversations) {
    const conversationListElement = document.querySelector('.content-messages-list');
    conversationListElement.innerHTML = ''; // Clear the existing list

    conversations.forEach(conversation => {
        let name = conversation.name && typeof conversation.name === 'object' ? conversation.name.value : conversation.name || '[Name not available]';
        let avatar = conversation.avatar || 'https://via.placeholder.com/40'; // Utiliser un placeholder si l'avatar n'est pas disponible

        const li = document.createElement('li');
        li.innerHTML = `
            <a href="#" data-conversation="${conversation.id}">
                <img class="content-message-image" src="${avatar}" alt="Profile image">
                <span class="content-message-info">
                    <span class="content-message-name">${name}</span>
                    <span class="content-message-text">Last message preview...</span>
                </span>
                <span class="content-message-more">
                    <span class="content-message-unread">0</span>
                    <span class="content-message-time">12:30</span>
                </span>
            </a>
        `;
        conversationListElement.appendChild(li);

        console.log(`Conversation ID: ${conversation.id}`);
        console.log('Conversation details:', conversation);
    });
}


let onReady = function onReady() {
    console.log('[Hello World] :: On SDK Ready!');
    
  //  var tokenElement = document.getElementById('accessToken');
  //  var token = tokenElement ? tokenElement.innerText : null;
    
    console.log("Token récupéré depuis la variable globale:", token);

    if (token && token !== 'null') {
        rainbowSDK.connection.signinWithToken(token)
            .then(function(account) {
                console.log("Connecté avec succès comme", account);
                 return Promise.all([
                searchById("662f8c4d721c43cd4797dc94"),
                searchByName("Meryem Idrissi"),
                getAllConversations(),
                
                 ]);
            })
            .then(function() {
                sendMessage("2ed0ea998e004f73abd6d654ab68b0c5", "Bonjour c'est pour test l'envoie de msg");
                console.log("User search completed.");
            })
            .catch(function(err) {
                console.error("Erreur lors de la recherche ou de l'ajout au réseau :", err);
                if (err.message.includes("Unauthorized") || err.message.includes("invalid_token")) {
                    // Gérer le cas où le token est invalide ou non autorisé
                    console.error("Token invalide ou non autorisé");
                }
            });
    } else {
        console.error("Token manquant, redirigez l'utilisateur vers la page de connexion.");
    }
};

let onStarted = async function onStarted() {
    console.log('[Hello World] :: On SDK Started!');
};

let onLoaded = function onLoaded() {
    console.log('[Hello World] :: On SDK Loaded!');

   // var applicationID = '<%= applicationID %>';
   // var secretKey = '<%= secretKey %>';

    console.log("Application ID:", applicationID);
    console.log("Secret Key:", secretKey);

    if (applicationID && secretKey) {
        rainbowSDK.initialize(applicationID, secretKey)
            .then(() => {
                console.log('[Hello World] :: Rainbow SDK is initialized!');
            })
            .catch(function(err) {
                console.error("Erreur lors de l'initialisation du SDK :", err);
            });
    } else {
        console.error("Les identifiants de l'application sont manquants.");
    }
};

const onConnectionStateChangeEvent = function(event) {
    const status = event.detail.status;

    switch (status) {
        case rainbowSDK.connection.RAINBOW_CONNECTIONCONNECTED:
            console.log("Connecté à Rainbow");
            break;
        case rainbowSDK.connection.RAINBOW_CONNECTIONINPROGRESS:
            console.log("Connexion en cours...");
            break;
        case rainbowSDK.connection.RAINBOW_CONNECTIONDISCONNECTED:
            console.log("Déconnecté de Rainbow");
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

let onNewMessageReceiptReceived = function(event) {
    let message = event.detail.message;
    let conversation = event.detail.conversation;
    let type = event.detail.type;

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

let onNewMessageReceived = function(event) {
    let message = event.detail.message;
    let conversation = event.detail.conversation;
    console.log("New message:", message);
    rainbowSDK.im.markMessageFromConversationAsRead(conversation.id, message.id);
};

document.addEventListener(rainbowSDK.im.RAINBOW_ONNEWIMMESSAGERECEIVED, onNewMessageReceived);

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

async function testOnContactSelected() {
    await searchById("662f8c4d721c43cd4797dc94");
    await searchByName("Meryem Idrissi");
}

testOnContactSelected();
// Event listener for the search form submission
document.querySelector('.content-sidebar-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const searchInput = document.getElementById('searchInput').value;
    if (searchInput) {
        searchByName(searchInput);
    }
});
