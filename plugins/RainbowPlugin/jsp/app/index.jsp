<%@ include file='/jcore/doInitPage.jspf' %>
<%@ include file="/front/app/doAppCommon.jspf" %>
<%@ page import="com.jalios.jcmsplugin.rainbow.RainbowAuthenticator" %>
<%@ page import="com.jalios.jcmsplugin.rainbow.Account" %>
<%@ page import="com.jalios.jcms.*" %>
<%@ page import="com.jalios.jcms.plugin.*" %>
<%@ page import="com.jalios.jcms.context.*" %>
<%@ page import="com.jalios.util.*" %>
<%@ page import="com.jalios.jcms.Member" %>
<%@ page import="com.jalios.jcms.Channel" %>
<%@ page import="com.jalios.jcmsplugin.rainbow.*" %>
<%@ page import="com.jalios.jcmsplugin.rainbow.model.*" %>


<%
// Ajouter un bloc try-catch pour capturer et afficher les erreurs
try {
%>
    <%@include file='/jcore/doHeader.jspf'%> 
<%
} catch (Exception e) {
    out.println("Erreur lors de l'inclusion de doHeader.jspf: " + e.getMessage());
    e.printStackTrace();
}
%>

<!-- Ensure jQuery is loaded correctly -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/angular.js/1.7.5/angular.min.js"></script>
<script src="plugins/RainbowPlugin/js/vendors-sdk.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/jwt-decode/build/jwt-decode.min.js"></script>
<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="plugins/RainbowPlugin/js/rainbow-sdk.min.js"></script>

<%


request.setAttribute("member", RainbowAuthenticator.getCurrentLoggedInMember(request));
String applicationID = RainbowAuthenticator.getApplicationID();
String secretKey = RainbowAuthenticator.getSecretKey();
System.out.println("applicationID: " + applicationID);


    // Initialiser le contexte JCMS
    jcmsContext.setPageTitle("Rainbow");
    jcmsContext.addCSSHeader("/plugins/RainbowPlugin/css/plugin.css");
    jcmsContext.addJavaScript("/plugins/RainbowPlugin/js/index.js");
    
 
    Channel channel = Channel.getChannel();
    Member member = channel.getCurrentLoggedMember();

    if (member == null) {
        out.println("No logged member found.");
        return;
    }

 // Récupérer le token stocké pour le membre connecté
    String token = RainbowAuthenticator.getTokenRainbow(member);
    if (token != null && !token.isEmpty()) {
        session.setAttribute("accessToken", token);
        System.out.println("Token stored in session: " + token);
    }
    
    // Vérifier et stocker le token
    String accessToken = request.getParameter("accessToken");
    if (accessToken != null && !accessToken.isEmpty()) {
        RainbowAuthenticator.setTokenRainbow(member, accessToken);
        out.println("Token stored successfully");
        token = accessToken; // Mettre à jour le token
    }

    // Récupérer le token stocké pour le membre connecté
   
    Account account = null;

    if (token != null) {
        try {
            account = RainbowAuthenticator.getAccountDataFromToken(token);
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    String memberData = (account != null) ? account.getUserData().getLoginEmail() : "No data available";
%>




<style> 
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
/* Global styles */
*, ::before, ::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font: inherit;
}


body {
    font-family: 'Inter', sans-serif;
    color: #334155; /* slate-700 */
     overflow: hidden;
}

.chat-container {
    display: flex;
    max-width: 1360px;
    width:100%;
    height: 100vh; /*720px;*/
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.1);
    background-color: #ffffff; /* white */
    position: relative;
    <%--overflow: auto;--%>
}

/* Sidebar */
.chat-sidebar {
    width: 64px;
    background-color: #f1f5f9; /* slate-100 */
    height: 100%;
    display: flex;
    flex-direction: column;
    <%--position: absolute;
    position: fixed;--%>
    position: relative;
    left: 0; /* Déplace la barre latérale vers la gauche */
    top: 0;
    bottom: 0;
    z-index: 1000;
    flex-shrink: 0;
    
  
}

.chat-sidebar-logo {
    font-size: 28px;
    color: #10b981; /* emerald-600 */
    display: block;
    text-align: center;
    padding: 12px 8px;
    text-decoration: none;
}

.chat-sidebar-menu {
    list-style-type: none;
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 16px 0;
    margin: 0; /* Added this to ensure no default margin */
}

.chat-sidebar-menu > * {
    margin: 0; /* Ensure no margin for list items */
}

.chat-sidebar-menu > * > a {
    display: block;
    text-align: center;
    padding: 12px 8px;
    font-size: 24px;
    text-decoration: none;
    color: #94a3b8; /* slate-400 */
    position: relative;
    transition: color 0.15s ease-in-out;
}

.chat-sidebar-menu > * > a:hover {
    color: #475569; /* slate-600 */
}

.chat-sidebar-menu > .active > a {
    box-shadow: inset 4px 0 0 0 #10b981; /* emerald-500 */
    color: #10b981; /* emerald-600 */
    background-color: #d1fae5; /* emerald-100 */
}

.chat-sidebar-menu > * > a::before {
    content: attr(data-title);
    position: absolute;
    top: 50%;
    left: calc(100% - 16px);
    border-radius: 4px;
    transform: translateY(-50%);
    font-size: 13px;
    padding: 6px 12px;
    background-color: rgba(0, 0, 0, 0.6);
    color: #ffffff; /* white */
    opacity: 0;
    visibility: hidden;
    transition: all 0.15s ease-in-out;
}

.chat-sidebar-menu > * > a:hover::before {
    left: calc(100% - 8px);
    opacity: 1;
    visibility: visible;
}

///
.chat-sidebar-bottom-menu {
    list-style-type: none;
    display: flex;
    flex-direction: column;
    padding: 16px 0;
    margin: 0;
    position: absolute;
    bottom: 20px;
    width: 100%;
}

.chat-sidebar-bottom-menu > * {
    margin-bottom: 16px; /* Add bottom margin to ensure spacing */
}

.chat-sidebar-bottom-menu > * > a {
    display: block;
    text-align: center;
    padding: 12px 8px;
    font-size: 24px;
    text-decoration: none;
    color: #94a3b8; /* slate-400 */
    position: relative;
    transition: color 0.15s ease-in-out;
}

.chat-sidebar-bottom-menu > * > a:hover {
    color: #475569; /* slate-600 */
}

.chat-sidebar-bottom-menu > * > a::before {
    content: attr(data-title);
    position: absolute;
    top: 50%;
    left: calc(100% + 10px);
    border-radius: 4px;
    transform: translateY(-50%);
    font-size: 13px;
    padding: 6px 12px;
    background-color: rgba(0, 0, 0, 0.6);
    color: #ffffff; /* white */
    opacity: 0;
    visibility: hidden;
    white-space: nowrap; /* Ensure that text does not wrap */
    transition: all 0.15s ease-in-out;
}

.chat-sidebar-bottom-menu > * > a:hover::before {
    left: calc(100% + 16px);
    opacity: 1;
    visibility: visible;
}
///

.chat-sidebar-profile {
    margin-top: auto;
    position: relative;
   
}

.chat-sidebar-profile-toggle {
    background-color: transparent;
    border: none;
    outline: transparent;
    width: 40px;
    height: 40px;
    margin: 0 auto;
    display: block;
    cursor: pointer;
    margin-top: 20px; /* Adjust this value to move the avatar down */
    
}

.chat-sidebar-profile-toggle > img {
    object-fit: cover;
    width: 100%;
    height: 100%;
    border-radius: 50%;
}

.chat-sidebar-profile-dropdown {
    position: absolute;
    bottom: 100%;
    left: 16px;
    background-color: #ffffff; /* white */
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    list-style-type: none;
    border-radius: 4px;
    padding: 4px 0;
    opacity: 0;
    visibility: hidden;
    transform: scale(0.9);
    transform-origin: left bottom;
    transition: all 0.15s ease-in-out;
    
}

.chat-sidebar-profile.active .chat-sidebar-profile-dropdown {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
    
}

.chat-sidebar-profile-dropdown a {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    text-decoration: none;
    color: #94a3b8; /* slate-400 */
    font-size: 14px;
}

.chat-sidebar-profile-dropdown a:hover {
    background-color: #f1f5f9; /* slate-100 */
    color: #475569; /* slate-600 */
}

.chat-sidebar-profile-dropdown a:active {
    background-color: #e2e8f0; /* slate-200 */
}

.chat-sidebar-profile-dropdown a i {
    margin-right: 12px;
    font-size: 17px;
}

/* Content side */


/* Container for icons above the search bar */
.content-sidebar-icons {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 16px;
    margin-top: 20px; /* Adjust the top margin as needed */
}

.sound-icon-wrapper, .notification-button, .toggle-container {
    display: flex;
    align-items: center;
    cursor: pointer;
    color: #94a3b8; /* slate-400 */
    font-size: 20px;
    transition: color 0.15s ease-in-out;
}

.sound-icon-wrapper:hover, .notification-button:hover, .toggle-container:hover {
    color: #475569; /* slate-600 */
}

.notification-button {
    position: relative;
}

.notification-counter {
    position: absolute;
    top: -5px;
    right: -5px;
    background-color: #ef4444; /* red-500 */
    color: white;
    border-radius: 50%;
    padding: 2px 6px;
    font-size: 12px;
}
/* Container for icons above the search bar */
.chat-content {
    height: 100%;
    padding: 0 0 0 5px;
    position: relative;
    flex: 1; /* Make chat-content take the remaining space */
    margin-bottom:10px;
    display: flex; /* Ajouté pour permettre le flex-grow des enfants */
    flex-direction: column;
    
        <%-- 
         padding-left: 64px; /* Garder la distance de la barre latérale */
         overflow-y: auto; /* Permettre le défilement vertical */
         
         <%--margin-right: 280px; /* Prendre en compte la largeur de la barre latérale droite */--%>
    
    
}

.content-sidebar {
    width: 280px;
    background-color: #ffffff; /* white */
    display: flex;
    flex-direction: column;
    height: 100% ; /* Adjusted to leave some space at the top */
    position: absolute;
    top:0px; /* Moved down from the top */
    left:0; /* Positioned right next to the chat-sidebar */
    justify-content: flex-start; /* Commencer en haut */
    
    padding: 0 16px;
    flex-shrink: 0; /* Ensure the sidebar does not shrink */
   
}


.content-sidebar-form {
    position: relative;
    padding: 0 16px;
    display: flex; 
    margin-top: 40px; /* Ajuster l'espacement en haut de la barre de recherche */
    margin-left: -10px; /* Déplacer vers la gauche */
    width: 266px;
    bottom:30px;
}

.content-sidebar-input {
    padding: 8px 16px;
    background-color: #f1f5f9; /* slate-100 */
    border: 1px solid #e2e8f0; /* slate-300 */
    outline: none;
     width: 100% ; 
    padding-right: 40px;
    border-radius: 4px;
    font-size: 14px;
    left:0;
     
}

.content-sidebar-input:focus {
    border-color: #94a3b8; /* slate-400 */
}

.content-sidebar-submit {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    padding: 0; /* Enlever le padding */
    right: 16px; /* Align button inside the input */
    color: #94a3b8; /* slate-400 */
    background-color: transparent;
    outline: transparent;
    border: none;
    cursor: pointer;
    transition: color 0.15s ease-in-out;
        <%--right: 32px;--%>  
}

.content-sidebar-submit:hover {
    color: #475569; /* slate-600 */
}

.content-messages {
    overflow-y: auto;
    height: 100%;
    margin-top:0px;  /*16px;*/
    margin-left: -10px; /* Déplacer vers la gauche */
     padding-top: 0px; /* Add some padding if needed */
}

.content-messages-list {
    list-style-type: none;
    padding:0;/* 8px 0;*/
   
}

.content-messages-list > * > a {
    display: flex;
    align-items: center;
    text-decoration: none;
    color: #334155; /* slate-700 */
    padding: 6px 16px;
}

.content-messages-list > * > a:hover {
    background-color: #f8fafc; /* slate-50 */
}

.content-messages-list > .active > a {
    background-color: #f1f5f9; /* slate-100 */
     color: #004d40; /* Changez cette couleur selon vos besoins //*/
}


.content-messages-list > .active-conversation > a {
    background-color: #e2e8f0; /* Couleur de fond pour la conversation active */
    color: #004d40; /* Couleur de texte pour la conversation active */
}

.content-message-title {
    margin-left: 16px;
    margin-right: 16px;
    color: #94a3b8; /* slate-400 */
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 2px;
    position: relative;
    
}

.content-message-title > * {
    position: relative;
    z-index: 1;
    padding: 0 4px 0 0;
    background-color: #ffffff; /* white */
}

.content-message-title::before {
    content: '';
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    left: 0;
    width: 100%;
    height: 0;
    border-bottom: 1px solid #e2e8f0; /* slate-300 */
    z-index: 0;
}
.content-message-avatar {
    display: inline-block;
    position: relative; /* Ajouter pour positionner l'icône de statut */
    align-items: center;
     <%--display: flex;--%>
}

.content-message-image {
    height: 40px; /* Augmenter la taille de l'avatar */
    width: 40px;/* Augmenter la taille de l'avatar */
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    margin-right: 12px;
}

.content-message-info {
    display: grid;
    margin-right: 12px;
    width: 100%;
}

.content-message-name {
    display: block;
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 2px;
}

.content-message-text {
    font-size: 13px;
    color: #94a3b8; /* slate-400 */
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
}

.content-message-more {
    text-align: right;
}

.content-message-unread {
    font-size: 12px;
    font-weight: 500;
    color: #ffffff; /* white */
    background-color: #10b981; /* emerald-500 */
    padding: 2px 4px;
    border-radius: 4px;
}

.content-message-time {
    font-size: 12px;
    color: #94a3b8; /* slate-400 */
    font-weight: 500;
}

/* Conversation */
.conversation {
    background-color: #f1f5f9; /* slate-100 */
    height: 100vh;
    padding-left: 256px;
    display: none;
    flex-direction: column;
}

.conversation.active {
    display: flex;
    flex-direction: column;
}

.conversation-top {
    padding: 8px 16px;
    background-color: #ffffff; /* white */
    display: flex;
    align-items: center;
    
    position: sticky;
    top: 0;
    z-index: 1;
   
}

.conversation-back {
    background-color: transparent;
    border: none;
    outline: none;
    width: 32px;
    height: 32px;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    cursor: pointer;
    color: #94a3b8; /* slate-400 */
    margin-right: 12px;
    display: none;
}

.conversation-back:hover {
    background-color: #f1f5f9; /* slate-100 */
    border-radius: 50%;
    color: #475569; /* slate-600 */
}

.conversation-back:active {
    background-color: #e2e8f0; /* slate-200 */
}

.conversation-user {
    display: flex;
    align-items: center;
}

.conversation-user-image {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    margin-right: 8px;
    position: relative; /* Ajouter pour positionner l'icône de statut */
}

.conversation-user-name {
    font-weight: 500;
    font-size: 17px;
}

.conversation-user-status {
    color: #94a3b8; /* slate-400 */
    font-size: 13px;
}
.conversation-user-avatar {
    position: relative;
    display: inline-block;
}

.conversation-user-status-icon {
    
    position: absolute;
    bottom: 0;
    right: 0;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 2px solid white; /* Pour ajouter une bordure blanche autour de l'icône de statut */
    display: inline-block;
    margin-left:5px;
}

.content-message-status-icon {
    pointer-events: none; /* Désactiver les clics */
    position: absolute;
    bottom: -2px; /* Ajustez selon la position souhaitée */
    left: 26px; /* Ajustez cette valeur pour positionner horizontalement */
    width: 12px;/* Ajuster la taille de l'icône de statut */
    height: 12px;/* Ajuster la taille de l'icône de statut */
    border-radius: 50%;
    border: 2px solid white; /* Pour ajouter une bordure blanche autour de l'icône de statut */
    background-size: cover; /* Assurez-vous que l'icône est bien contenue */
    background-repeat: no-repeat; /* Assurez-vous que l'icône ne se répète pas */
    background-position: center; /* Positionnement au centre */
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.25); /* Ombre grise */
    background-color: #fff; /* Fond blanc pour améliorer la visibilité */
}

//
.message-status {
    display: inline-block;
    margin-left: 5px;
    font-size: 12px;
    color: #94a3b8; /* slate-400 */
}

.message-status.received {
    color: #4caf50; /* vert */
}

.message-status.read {
    color: #1e88e5; /* bleu */
}//

/*.conversation-user-status::before {
    content: '';
    width: 10px;
    height: 10px;
    background-color: #e2e8f0; /* slate-300 /
    border-radius: 50%;
    vertical-align: middle;
    display: inline-block;
    margin-right: 4px;
}*/

.conversation-user-status::before {
    background-color: #10b981; /* emerald-500 */
}

.conversation-buttons {
    display: flex;
    align-items: center;
    margin-left: auto;
}

.conversation-buttons > * {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    font-size: 20px;
    background-color: transparent;
    border: none;
    outline: transparent;
    cursor: pointer;
    color: #475569; /* slate-600 */
    margin-left: 4px;
}

.conversation-buttons > *:hover {
    background-color: #f1f5f9; /* slate-100 */
    color: #334155; /* slate-700 */
}

.conversation-buttons > *:active {
    background-color: #e2e8f0; /* slate-200 */
}

.conversation-main {
    overflow-y: auto;
    <%--height: 100%;--%>
    padding: 16px;
     padding-bottom: 150px; /* Augmentez la marge inférieure pour laisser de la place pour la zone de saisie */
       flex-grow: 1;
}

.conversation-wrapper {
    list-style-type: none;
    padding: 0;
    margin: 0;
}

.conversation-item {
    display: flex;
    align-items: flex-end;
    margin-bottom: 16px;
}

.conversation-item.me {
    justify-content: flex-end;
    text-align: right;
}

.conversation-item.other {
    justify-content: flex-start;
    text-align: left;
}

.conversation-item-side {
    margin-left: 8px;
}

.conversation-item.me .conversation-item-side {
    margin-right: 8px;
    margin-left: 0;
}

.conversation-item-image {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    object-fit: cover;
    display: block;
}

.conversation-item-initials {
    display: flex;
    width: 40px;
    height: 40px;
    background-color: #10b981; /* emerald-500 */
    color: white;
    border-radius: 50%;
    display: none;
    align-items: center;
    justify-content: center;
    font-weight: bold;
}
.conversation-item-content {
    display: flex;
    flex-direction: column;
    max-width: 70%;
}

.conversation-item-wrapper {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
}

.conversation-item.me .conversation-item-wrapper {
    align-items: flex-start; /* Alignement à gauche pour les messages de l'utilisateur connecté */
}

.conversation-item-box {
    padding: 12px;
    border-radius: 10px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    background-color: #ffffff; /* white */
    max-width: 100%;
    min-width: 200px;
    word-wrap: break-word; /* Ensures long words break properly */
    position: relative;
    text-align: left; /* Alignement du texte à gauche */
}

.conversation-item.me .conversation-item-box {
    background-color: #10b981; /* emerald-500 */
    color: white;
    text-align: left; /* Alignement du texte à gauche */
}

.conversation-item-text {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    text-align: left; /* Align the text to the left */
}

.conversation-item-time {
    font-size: 10px;
    color: #94a3b8; /* slate-400 */
    text-align: right;
    margin-top: 4px;
    bottom: -16px;/* Move the time outside the box */
    position: absolute;
    right: 0;
    
}

.conversation-item-time .fas {
    margin-left: 5px;
    font-size: 12px;
    color: #94a3b8; /* slate-400 */
}

.conversation-item-time .fas.received {
    color: #6b7280; /* gray */
}

.conversation-item-time .fas.read {
    color: #4caf50; /* green */
}

.conversation-item.me .conversation-item-time {
    <%--color: rgba(255, 255, 255, 0.7);--%>
    color: #94a3b8; /* slate-400 */
    right: 0;
    text-align: left; /* Align the time to the left for 'me' messages */
}

.conversation-item-dropdown {
    position: absolute;
    top: 0;
    left: 0;
    opacity: 0;
    visibility: hidden;
    transition: all 0.15s ease-in-out;
}

.conversation-item.me .conversation-item-dropdown {
    left: unset;
    right: 0;
}

.conversation-item-wrapper:hover .conversation-item-dropdown {
    opacity: 1;
    visibility: visible;
}

.conversation-item-dropdown-toggle {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    background-color: #ffffff; /* white */
    outline: transparent;
    border: 1px solid #e2e8f0; /* slate-200 */
    cursor: pointer;
    transition: all 0.15s ease-in-out;
}

.conversation-item-dropdown-toggle:hover {
    background-color: #10b981; /* emerald-500 */
    color: #ffffff; /* white */
    box-shadow: 0 2px 12px -2px #10b981; /* emerald-500 */
}

.conversation-item-dropdown-toggle:active {
    background-color: #0d9488; /* emerald-600 */
}

.conversation-item-dropdown-list {
    position: absolute;
    top: 100%;
    left: 0;
    background-color: #ffffff; /* white */
    z-index: 10;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    border-radius: 4px;
    padding: 4px 0;
    list-style-type: none;
    opacity: 0;
    visibility: hidden;
    transform: scale(0.9);
    transform-origin: left top;
    transition: all 0.15s ease-in-out;
}

.conversation-item.me .conversation-item-dropdown-list {
    left: unset;
    right: 0;
}

.conversation-item-dropdown.active .conversation-item-dropdown-list {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
}

.conversation-item-dropdown-list a {
    display: flex;
    align-items: center;
    text-decoration: none;
    color: #94a3b8; /* slate-400 */
    font-size: 13px;
    padding: 6px 12px;
}

.conversation-item-dropdown-list a:hover {
    background-color: #f1f5f9; /* slate-100 */
    color: #475569; /* slate-600 */
}

.conversation-item-dropdown-list a:active {
    background-color: #e2e8f0; /* slate-200 */
}

.conversation-item-dropdown-list a i {
    font-size: 16px;
    margin-right: 8px;
}

.coversation-divider {
    text-align: center;
    font-size: 13px;
    color: #94a3b8; /* slate-400 */
    margin-bottom: 16px;
    position: relative;
}

.coversation-divider::before {
    content: '';
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    left: 0;
    width: 100%;
    height: 0;
    border-bottom: 1px solid #e2e8f0; /* slate-300 */
}

.coversation-divider span {
    display: inline-block;
    padding: 0 8px;
    background-color: #f1f5f9; /* slate-100 */
    position: relative;
    z-index: 1;
}

.conversation-form {
    padding: 8px 16px;
    background-color: #ffffff; /* white */
    display: flex;
    align-items: center;
    ///
   z-index: 1;
    bottom: 0;
    position: fixed;
    width: 952px; /* Ajustez en fonction de votre layout */
    
   
}

.conversation-form-group {
    width: 100%;
    position: relative;
    margin-left: 16px;
    margin-right: 16px;
      
}

.conversation-form-input {
    background-color: #f1f5f9; /* slate-100 */
    border: 1px solid #e2e8f0; /* slate-300 */
    border-radius: 4px;
    outline: transparent;
    padding: 10px 32px 10px 16px;
    font: inherit;
    font-size: 14px;
    resize: none;
    width: 100%;
    display: block;
    line-height: 1.5;
    max-height: calc(20px + ((14px * 2) * 6));
}

.conversation-form-input:focus {
    border-color: #94a3b8; /* slate-400 */
}

.conversation-form-record {
    position: absolute;
    bottom: 8px;
    right: 16px;
    font-size: 20px;
    color: #94a3b8; /* slate-400 */
    background-color: transparent;
    border: none;
    outline: transparent;
    cursor: pointer;
}

.conversation-form-record:hover {
    color: #475569; /* slate-600 */
}

.conversation-form-button {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    border: none;
    background-color: transparent;
    outline: transparent;
    font-size: 20px;
    color: #94a3b8; /* slate-400 */
    cursor: pointer;
    flex-shrink: 0;
}

.conversation-form-button:hover {
    background-color: #f1f5f9; /* slate-100 */
    color: #475569; /* slate-600 */
}

.conversation-form-button:active {
    background-color: #e2e8f0; /* slate-200 */
    color: #475569; /* slate-600 */
}

.conversation-form-submit {
    background-color: #10b981; /* emerald-500 */
    box-shadow: 0 2px 8px -2px #10b981; /* emerald-500 */
    color: #ffffff; /* white */
}

.conversation-form-submit:hover {
    background-color: #0d9488; /* emerald-600 */
    color: #ffffff; /* white */
}

.conversation-form-submit:active {
    background-color: #047857; /* emerald-700 */
    color: #ffffff; /* white */
}

.conversation-default {
    align-items: center;
    justify-content: center;
    padding: 16px;
    padding-left: calc(256px + 16px);
    color: #94a3b8; /* slate-400 */
}

.conversation-default i {
    font-size: 32px;
}

.conversation-default p {
    margin-top: 16px;
}

/* Breakpoints */
@media screen and (max-width: 1600px) {
    .chat-container {
        max-width: unset;
        height: 100vh;
    }
}

@media screen and (max-width: 767px) {
    .chat-sidebar {
       <%-- top: unset;
        bottom: 0;
        width: 100%;
        height: 48px;--%>
	    width: 100%;
	    background-color: #f1f5f9; /* slate-100 */
	    height: 48px;
	    display: flex;
	    flex-direction: row;
	    <%-- flex-shrink: 0;--%>
	    position: relative;
    }
    
    .chat-sidebar-logo {
        display: none;
    }
    .chat-sidebar-menu {
        flex-direction: row;
        padding: 0;
    }
    .chat-sidebar-menu > *,
    .chat-sidebar-menu > * > a {
        width: 100%;
        height: 100%;
    }
    .chat-sidebar-menu > * > a {
        padding: 8px;
    }
    .chat-sidebar-menu > .active > a {
        box-shadow: inset 0 4px 0 0 #10b981; /* emerald-500 */
    }
    .chat-sidebar-profile {
        margin-top: 0;
        display: flex;
        align-items: center;
    }
    .chat-sidebar-profile-toggle {
        width: 32px;
        height: 32px;
    }
    .chat-sidebar-profile-dropdown {
        left: unset;
        right: 16px;
    }
.chat-sidebar-profile.active .chat-sidebar-profile-dropdown {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
    border: 1px solid red; /* Temporary for debugging */
}

    .conversation,
    .chat-content {
        padding-left: unset;
    }
    .content-sidebar {
        left: unset;
        z-index: 10;
        width: 100%;
    }
    .chat-sidebar-menu > * > a::before {
        left: 50%;
        transform: translateX(-50%);
        bottom: 100%;
        top: unset;
    }
    .chat-sidebar-menu > * > a:hover::before {
        bottom: calc(100% + 8px);
        left: 50%;
    }

    .chat-content {
        position: relative;
        height: calc(100% - 48px);
    }
    .conversation.active {
        position: relative;
        z-index: 20;
    }
    .conversation-back {
        display: flex;
    }
    .conversation-default.active {
        display: none;
        padding: 16px;
    }
}

.date-separator {
    text-align: center;
    color: #888;
    margin: 20px 0;
    font-weight: bold;
}

/* Style pour l'icône de statut de l'utilisateur */
#user-profile-image {
    position: relative;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
}

#user-status-icon {
    position: absolute;
    bottom: -2px;
    right: 12px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid white;
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center;
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.25);
}
/* Remove list markers */
.chat-sidebar li {
    list-style: none;
    margin: 0;
    padding: 0;
}
/*rignt side bar */

/* Assurez-vous que la section principale prend en compte la nouvelle disposition */
.chat-main {
    display: flex;
    flex-grow: 1;
    height: 100%;
    overflow: hidden; /* Assurer que le contenu ne déborde pas */
    position: relative; /* Pour le positionnement de la barre latérale droite */
}


/* Sidebar droite */
.user-info-sidebar {
    width: 330px;
    background-color: #F9FAFB; /* Jaune pour vérification */
    height: 100%;
    display: flex;
    flex-direction: column;
    border-left: 1px solid #e2e8f0; /* slate-200 */
    box-shadow: -2px 0 5px rgba(0, 0, 0, 0.1); /* ombre pour la barre latérale droite */
    position: relative;
    z-index: 1; /* Assure que la sidebar est au-dessus d'autres éléments */
    flex-shrink: 0; /* Empêche la barre latérale de se rétrécir */
    
    }
    


.user-profile-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    margin-bottom: 16px;
}

.user-profile-picture {
    width: 100%; /* Full width */
    height: 200px; /* Maintain aspect ratio */
    object-fit: cover;
    margin-bottom: 0;
}

.user-profile-tabs {
    display: flex;
    justify-content: space-between;
    width: 100%; /* Full width */
    margin-bottom: 0px; /* Remove bottom margin */
}

.tab {
    flex: 1; /* Share available space equally */
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background-color: #f1f5f9; /* slate-100 */
    border-radius: 0; /* Square shape */
    cursor: pointer;
    color: #475569; /* slate-600 */
    height: 50px; /* Ensure consistent height */
    border-left: 1px solid #e2e8f0; /* Border between tabs */
}

.tab:first-child {
    border-left: none; /* Remove left border for the first tab */
}

.tab.active {
    background-color: #10b981; /* emerald-500 */
    color: #ffffff; /* white */
}
/////
.user-profile-info {
    text-align: center;
    margin-bottom: 16px;
    display: flex;
    flex-direction: column;
    align-items: center; /* Centre le texte */
    justify-content: center; /* Centre le texte verticalement */
    width: 100%;
    
}


.user-profile-info h2 {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 6px;
    text-align: center;
    
}   

.user-profile-info p {
    font-size: 14px;
    color: #6b7280; /* gray-500 */
    margin-bottom: 4px;
    text-align: center;
    
}


.user-contact-info {
    padding: 0 16px;
    margin-right: 8px;
}

.user-contact-info h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 8px;
    margin-right: 8px;
}

.user-contact-info ul {
    list-style-type: none;
    padding: 0;
     margin-right: 8px; 
}

.user-contact-info li {
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 8px; /* Ajout d'un espacement supplémentaire entre les éléments */
    display: flex;
    align-items: flex-start; /* Aligne les éléments verticalement au début */
    margin-right: 8px;
}

.user-contact-info li i {
    display: inline-block;
    margin-right: 8px; /* Espacement entre l'icône et le texte */
    flex-shrink: 0; /* Empêche l'icône de rétrécir */
    font-size: 20px; /* Augmente la taille des icônes */
     
}

.user-contact-info li .contact-info-wrapper {
    display: block; /* Assurez-vous que le conteneur est un bloc */
}

.user-contact-info li .contact-title {
    display: block; /* Affiche le titre en bloc */
    font-weight: 600; /* Met le titre en gras pour le différencier */
    margin-right: 4px;
}

.user-contact-info li .contact-detail {
    display: block; /* Affiche le détail en bloc */
    font-weight: normal; /* Assurez-vous que le détail est en poids normal */
}

.user-profile-info2 {
    text-align: left; /* Align text to the left */
    padding-left: 16px; /* Add padding for better alignment */
    margin-bottom: 16px;
}

.user-profile-info2 h2 {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 6px;
}

.user-profile-info2 p {
    font-size: 14px;
    color: #6b7280; /* gray-500 */
    margin-bottom: 4px;
}

.user-contact-info2 {
    padding: 0 16px;
}

.user-contact-info2 h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 8px;
}

.user-contact-info2 ul {
    list-style-type: none;
    padding: 0;
}

.user-contact-info2 li {
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
}

.user-contact-info2 li i {
    margin-right: 8px;
}

#room-members-list li,
.organizer-item {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
}

#room-members-list img,
.organizer-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
    margin-right: 8px;
}

.organizer-avatar {
    margin-right: 12px;
}

#room-members-list span,
.organizer-details span {
    margin-right: 5px;
    display: inline-block;
}

#room-members-list .member-details,
.organizer-details {
    display: flex;
    flex-direction: column;
    line-height: 1.2;
    flex-grow: 1;
}

.member-name,
.organizer-name {
    font-weight: bold;
    margin-bottom: 2px;
}

.member-company,
.organizer-company {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: block;
    font-size: 12px;
    font-weight: bold;
}

#organizer-info {
    margin-bottom: 20px;
}

#loader {
    position: fixed;
    top: 0;
    left: 0;
    height: 5px;
    background-color: blue;
    width: 0;
    transition: width 2s;
}

#logo-container {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
}

#logo {
    width: 200px;
    height: auto;
}

/* Container pour le bouton et le sélecteur d'emoji */
.emoji-container {
    position: relative;
    display: inline-block;
    margin-right: 5px; /* Espace entre le bouton emoji et la zone de saisie */
}

/* Picker d'emoji */
#emoji-picker {
    display: none;
    position: absolute; /* Position absolue pour ne pas affecter la mise en page */
    bottom: 50px; /* Ajustez selon votre mise en page */
    left: 0px; /* Ajustez selon votre mise en page */
    background: #fff;
    border: 1px solid #ddd;
    box-shadow: 0 0 5px rgba(0, 0, 0, 0.2);
    padding: 10px;
    z-index: 1000; /* Assurez-vous que le picker est au-dessus des autres éléments */
     border-radius: 25px;
    
}

#emoji-picker.active {
    display: block; /* Affiche quand la classe "active" est présente */
}



/* Liste des emojis */
.emoji-list {
    list-style-type: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    width: 300px;
    height: 300px;
    overflow-y: auto; /* Ajoute un scroll vertical si la liste est trop longue */
    overflow-x: hidden; /* Cache tout débordement horizontal */
    
}

ul.emoji-list {
  background-color: white;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: flex-start;
  align-items: flex-start;
  padding: 0 1rem 1rem;
  border-radius: 0;
}

ul.emoji-list li {
  height: 35px;
  width: 35px;
  border-radius: 0.25rem;
  font-size: 1.5rem;
}

.input-container input {
  border-radius: 25px;
  border: 1px solid #eee;
  width: 80%;
  padding: 0.5rem 1rem;
  outline: none;
  
  
}

</style>



<div id="accessToken" style="display:none;"></div> 

  <script type="text/javascript">
 // document.addEventListener("DOMContentLoaded", function () {
	$(document).ready(function() {
    // Function to extract access token from URL fragment
    function extractAccessTokenFromFragment() {
      const url = window.location.href;
      const fragmentIndex = url.indexOf('#');
      if (fragmentIndex !== -1) {
        const fragment = url.substring(fragmentIndex + 1);
        const fragmentParams = new URLSearchParams(fragment);
        const accessToken = fragmentParams.get('access_token');
        return accessToken;
      }
      return null;
    }

    // Main function to handle token extraction and sending to server
    function handleToken() {
      const accessToken = extractAccessTokenFromFragment();
      if (accessToken) {
        console.log('Access token:', accessToken);
        // Call the SetToken.jsp to set the token
        setTokenRainbow(accessToken);
        document.getElementById('accessToken').innerText = accessToken;
      } else {
        console.error('Access token not found in URL fragment');
      }
    }

    // Function to call SetToken.jsp to set the token
    function setTokenRainbow(accessToken) {
      // Use AJAX to call the JSP file
      var $j = jQuery.noConflict();
      $j.ajax({
        type: 'POST',
        url: '/jcms/plugins/RainbowPlugin/jsp/app/SetToken.jsp',
        data: { accessToken: accessToken },
        success: function(response) {
          console.log(response);
          // Rafraîchissez la page après avoir stocké le token
           //window.location.href = window.location.pathname; // Recharge la page sans le fragment
        },
        error: function(xhr, status, error) {
          console.error('Error setting token:', error);
        }
      });
    }

    // Call the main function when the page loads
    handleToken();
  });
	
</script>

<script>
console.log('token afterLog', '<%= token %>');

var token = '<%= token %>';
var applicationID = '<%= applicationID %>';
var secretKey = '<%= secretKey %>';

console.log('applicationID:', applicationID);
console.log('Secret Key:', secretKey);
console.log('Token:', token);
</script>

    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <script type="module" src="plugins/RainbowPlugin/js/index.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/remixicon@3.2.0/fonts/remixicon.css" rel="stylesheet"> 
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/emojionearea/3.4.2/emojionearea.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/emojionearea/3.4.2/emojionearea.js"></script>


 
         <section class="chat-section">
            <div class="chat-container">
            
            <aside class="chat-sidebar">
             <%@ include file='/plugins/RainbowPlugin/jsp/app/chat-sidebar.jspf' %>
            </aside>
           
            <!-- Contenu principal du chat avec la barre latérale droite incluse -->
           
            <div class="chat-content">
              <%@ include file='/plugins/RainbowPlugin/jsp/app/chat-content.jspf' %>
            </div>
           
             <!-- Nouvelle barre latérale droite pour les informations de l'utilisateur -->
              <aside class="user-info-sidebar">
              <%@ include file='/plugins/RainbowPlugin/jsp/app/doRainbowRightSidebar.jspf' %>
              </aside>
         
            </div>
         </section> 

  
 