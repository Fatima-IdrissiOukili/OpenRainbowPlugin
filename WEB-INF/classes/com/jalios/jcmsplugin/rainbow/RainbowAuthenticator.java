package com.jalios.jcmsplugin.rainbow;

import com.jalios.jcms.property.PropertyManager;
import com.jalios.util.LangProperties;

import java.io.IOException;
import java.util.List;

import org.apache.http.client.methods.CloseableHttpResponse;
import org.apache.http.client.methods.HttpGet;
import org.apache.http.client.methods.HttpPost;
import org.apache.http.entity.StringEntity;
import org.apache.http.impl.client.CloseableHttpClient;
import org.apache.http.impl.client.HttpClients;
import org.apache.http.util.EntityUtils;
import org.json.JSONException;
import org.json.JSONObject;
import com.jalios.jcms.Channel;
import com.jalios.jcms.Member;
import com.jalios.jcms.context.JcmsContext;

public class RainbowAuthenticator {
	
	private static final String PROP_PREFIX = "jcmsplugin.rainbowplugin";   
	private static final String API_URL = "https://api.openrainbow.com/api/rainbow/enduser/v1.0/users/me";
    private static final String TOKEN_KEY = "extra.Member.jcmsplugin.rainbowplugin.Token";	
    private static final String BUBBLES_API_URL = "https://api.openrainbow.com/api/rainbow/enduser/v1.0/bubbles";
	
	
 // Method to retrieve email from properties
	public static String getApplicationID() {
	    PropertyManager propertyManager = PropertyManager.getInstance();
	    LangProperties properties = propertyManager.getProperties(PROP_PREFIX);
	    String applicationID = properties.getProperty("jcmsplugin.rainbowplugin.applicationID");
	    System.out.println("Retrieved Application ID: " + applicationID); // Debugging
	    return applicationID;
	}

	public static String getSecretKey() {
	    PropertyManager propertyManager = PropertyManager.getInstance();
	    LangProperties properties = propertyManager.getProperties(PROP_PREFIX);
	    String secretKey = properties.getProperty("jcmsplugin.rainbowplugin.secretkey");
	    System.out.println("Retrieved Secret Key: " + secretKey); // Debugging
	    return secretKey;
	}


    public static Member getCurrentLoggedInMember(javax.servlet.http.HttpServletRequest request) {
        JcmsContext ctx = (JcmsContext) request.getAttribute("jcmsContext");
        Member member = ctx.getLoggedMember();

        return member;
    }

    
    public static String getTokenRainbow(Member member) {
		//return (String) member.getExtraData("extra.Member.jcmsplugin.rainbowplugin.Token");
    	  if (member == null) {
              System.out.println("No member provided to get token.");
              return null;
          }
          String token = (String) member.getExtraData(TOKEN_KEY);
          System.out.println("Retrieved Token for member " + member.getLogin() + ": " + token); // Debugging
          return token;
    }
    
    public static  void setTokenRainbow(Member member,String accessToken) {
        //member.setExtraData("extra.Member.jcmsplugin.rainbowplugin.Token", accessToken);
    	if (member == null) {
            System.out.println("No member provided to set token.");
            return;
        }
        member.setExtraData(TOKEN_KEY, accessToken);
        System.out.println("Token set for member " + member.getLogin() + ": " + accessToken); // Debugging
    }
    
    
    // Méthode pour récupérer les données utilisateur
    public static Account getAccountDataFromToken(String token) throws IOException {
        CloseableHttpClient httpClient = HttpClients.createDefault();
        HttpGet request = new HttpGet(API_URL);
        request.addHeader("Authorization", "Bearer " + token);
        CloseableHttpResponse response = httpClient.execute(request);

        try {
           if (response.getStatusLine().getStatusCode() == 200) {
                String jsonResponse = EntityUtils.toString(response.getEntity());
               // Parsez jsonResponse pour créer un objet Account
               return parseAccountData(jsonResponse);
           }
        } finally {
           response.close();
        }
        return null;
   }

    
    
    // Méthode pour parser les données de l'utilisateur
    private static Account parseAccountData(String jsonResponse) {

        // Parse the jsonResponse and create an Account object
        return new Account("token", new Account.UserData("userId", "companyId", "loginEmail", List.of("role1", "role2")));
    }
    
    public static JSONObject createBubble(String name, String description, String accessToken) throws IOException {
        try (CloseableHttpClient httpClient = HttpClients.createDefault()) {
            HttpPost httpPost = new HttpPost(BUBBLES_API_URL);
            JSONObject json = new JSONObject();
            try {
				json.put("name", name);
			} catch (JSONException e) {
				// TODO Auto-generated catch block
				e.printStackTrace();
			}
            try {
				json.put("description", description);
			} catch (JSONException e) {
				// TODO Auto-generated catch block
				e.printStackTrace();
			}

            StringEntity entity = new StringEntity(json.toString());
            httpPost.setEntity(entity);
            httpPost.setHeader("Content-type", "application/json");
            httpPost.setHeader("Authorization", "Bearer " + accessToken);

            try (CloseableHttpResponse response = httpClient.execute(httpPost)) {
                String responseString = EntityUtils.toString(response.getEntity());
                try {
					return new JSONObject(responseString);
				} catch (JSONException e) {
					// TODO Auto-generated catch block
					e.printStackTrace();
				}
            }
        }
		return null;
    }

    public static void inviteUserToBubble(String bubbleId, String userId, String accessToken) throws IOException {
        try (CloseableHttpClient httpClient = HttpClients.createDefault()) {
            HttpPost httpPost = new HttpPost(BUBBLES_API_URL + "/" + bubbleId + "/users");
            JSONObject json = new JSONObject();
            try {
				json.put("userId", userId);
			} catch (JSONException e) {
				// TODO Auto-generated catch block
				e.printStackTrace();
			}

            StringEntity entity = new StringEntity(json.toString());
            httpPost.setEntity(entity);
            httpPost.setHeader("Content-type", "application/json");
            httpPost.setHeader("Authorization", "Bearer " + accessToken);

            try (CloseableHttpResponse response = httpClient.execute(httpPost)) {
                System.out.println(EntityUtils.toString(response.getEntity()));
            }
        }
    }

    public static JSONObject getUserByEmail(String email, String accessToken) throws IOException {
        try (CloseableHttpClient httpClient = HttpClients.createDefault()) {
            HttpGet httpGet = new HttpGet(API_URL + "users?email=" + email);
            httpGet.setHeader("Authorization", "Bearer " + accessToken);

            try (CloseableHttpResponse response = httpClient.execute(httpGet)) {
                String responseString = EntityUtils.toString(response.getEntity());
                try {
					return new JSONObject(responseString);
				} catch (JSONException e) {
					// TODO Auto-generated catch block
					e.printStackTrace();
				}
            }
        }
		return null;
    }
}