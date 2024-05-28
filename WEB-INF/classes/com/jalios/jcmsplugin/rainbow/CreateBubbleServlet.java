package com.jalios.jcmsplugin.rainbow;

import org.json.JSONObject;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

@WebServlet("/createBubble")
public class CreateBubbleServlet extends HttpServlet {

    /**
	 * 
	 */
	private static final long serialVersionUID = 1L;


	    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
	        String name = request.getParameter("bubbleName");
	        String description = request.getParameter("bubbleDesc");
	        String contactEmail = request.getParameter("contactEmail");

	        String accessToken = (String) request.getSession().getAttribute("accessToken");
	        System.out.println("Access Token in Servlet: " + accessToken); // Log for debugging

	        if (accessToken != null && !accessToken.isEmpty()) {
	            try {
	                // Créer une bubble
	                JSONObject bubble = RainbowAuthenticator.createBubble(name, description, accessToken);
	                System.out.println("Bubble response: " + bubble.toString()); // Log the bubble response

	                if (bubble != null && bubble.has("id")) {
	                    String bubbleId = bubble.getString("id");

	                    // Rechercher l'utilisateur par email
	                    JSONObject user = RainbowAuthenticator.getUserByEmail(contactEmail, accessToken);
	                    String userId = user.getJSONArray("data").getJSONObject(0).getString("id");

	                    // Inviter l'utilisateur à la bubble
	                    RainbowAuthenticator.inviteUserToBubble(bubbleId, userId, accessToken);

	                    response.getWriter().write("Bubble created and user invited successfully!");
	                } else {
	                    response.getWriter().write("Error: Bubble creation failed or 'id' not found.");
	                }
	            } catch (Exception e) {
	                e.printStackTrace();
	                response.getWriter().write("Error: " + e.getMessage());
	            }
	        } else {
	            response.getWriter().write("Access token is missing or invalid.");
	        }
	    }
}
