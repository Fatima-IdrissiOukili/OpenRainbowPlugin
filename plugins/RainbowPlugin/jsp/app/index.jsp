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
}

.chat-container {
    max-width: 1360px;
    width: 100%;
    height: 720px;
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.1);
    background-color: #ffffff; /* white */
    position: relative;
}

/* Sidebar */
.chat-sidebar {
    width: 64px;
    background-color: #f1f5f9; /* slate-100 */
    height: 100%;
    display: flex;
    flex-direction: column;
    position: absolute;
    left: 0;
    top: 0;
    z-index: 50;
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
.chat-content {
    padding-left: 64px;
    height: 100%;
    position: relative;
    
}

.content-sidebar {
    width: 280px;
    background-color: #ffffff; /* white */
    display: flex;
    flex-direction: column;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    justify-content: flex-start; /* Commencer en haut */
   
}


.content-sidebar-form {
    position: relative;
    padding: 0 16px;
    display: flex;
    
}

.content-sidebar-input {
    padding: 8px 16px;
    background-color: #f1f5f9; /* slate-100 */
    border: 1px solid #e2e8f0; /* slate-300 */
    outline: none;
    width:100% ;
    border-radius: 4px;
    padding-right: 32px;
    font-size: 14px;
}

.content-sidebar-input:focus {
    border-color: #94a3b8; /* slate-400 */
}

.content-sidebar-submit {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    right: 32px;
    color: #94a3b8; /* slate-400 */
    background-color: transparent;
    outline: transparent;
    border: none;
    cursor: pointer;
    transition: color 0.15s ease-in-out;
}

.content-sidebar-submit:hover {
    color: #475569; /* slate-600 */
}

.content-messages {
    overflow-y: auto;
    height: 100%;
    margin-top:16px;
}

.content-messages-list {
    list-style-type: none;
    padding: 8px 0;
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
    <%--display: flex;--%>
    align-items: center;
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
    height: 100%;
    padding-left: 256px;
    display: none;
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
    bottom: 0;
    right: 0;
    width: 12px;/* Ajuster la taille de l'icône de statut */
    height: 12px;/* Ajuster la taille de l'icône de statut */
    border-radius: 50%;
    border: 2px solid white; /* Pour ajouter une bordure blanche autour de l'icône de statut */
}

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
}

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
    overflow-x: hidden;
    height: 100%;
    padding: 16px;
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
    align-items: flex-end;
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
        top: unset;
        bottom: 0;
        width: 100%;
        height: 48px;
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
    
        
         <section class="chat-section">
            <div class="chat-container">
            <aside class="chat-sidebar">
             <%@ include file='/plugins/RainbowPlugin/jsp/app/chat-sidebar.jspf' %>
            </aside>
            <div class="chat-content">
              <%@ include file='/plugins/RainbowPlugin/jsp/app/chat-content.jspf' %>
            </div>
            </div>
         </section> 

 
 