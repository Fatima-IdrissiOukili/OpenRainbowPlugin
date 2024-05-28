import { rainbowSDK } from 'rainbow-web-sdk';

// Function to get the access token from the URL fragment
function getTokenFromUrl() {
    const hash = window.location.hash.substr(1);
    const result = hash.split('&').reduce(function (res, item) {
        const parts = item.split('=');
        res[parts[0]] = decodeURIComponent(parts[1]);
        return res;
    }, {});
    return result.access_token || null;
}

// Function to store the token in sessionStorage
function storeToken(token) {
    sessionStorage.setItem("rainbowToken", token);
}

// Function to get the token from sessionStorage
function getSessionToken() {
    return sessionStorage.getItem("rainbowToken");
}

// Function to sign in with a token
function signInWithToken(token) {
    rainbowSDK.connection.signinWithToken(token).then(function(account) {
        console.log("Connexion réussie", account);
        // Here, handle the successful connection, e.g., load the user interface
    }).catch(function(err) {
        console.error("Échec de la connexion", err);
        // Handle the connection failure, e.g., redirect to login page
        redirectToLogin();
    });
}

// Function to redirect user to login page if no token is found or on failure
function redirectToLogin() {
    const clientId = applicationId; // Ensure this variable is correctly set up to fetch your client ID
    const redirectUri = encodeURIComponent("http://127.0.0.1:8080");
    const scope = "all";
    const authUrl = `https://sandbox.openrainbow.com/api/rainbow/authentication/v1.0/oauth/authorize?response_type=token&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`;
    window.location.href = authUrl;
}

// Main function to manage the authentication flow
function manageAuthentication() {
    const storedToken = getSessionToken();
    if (storedToken) {
        signInWithToken(storedToken);
    } else {
        const urlToken = getTokenFromUrl();
        if (urlToken) {
            storeToken(urlToken);
            signInWithToken(urlToken);
        } else {
            redirectToLogin();
        }
    }
}

// Start managing the authentication when the script loads
manageAuthentication();
