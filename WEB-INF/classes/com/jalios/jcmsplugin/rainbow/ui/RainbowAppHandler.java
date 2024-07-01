package com.jalios.jcmsplugin.rainbow.ui;


import com.jalios.jcms.Channel;
import com.jalios.jcms.context.JcmsContext;
import com.jalios.jcms.Member;

import java.io.IOException;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;



public class RainbowAppHandler {
    private HttpServletRequest request;
    private HttpServletResponse response;
    private Channel channel;
    private Member loggedMember;

    public void setRequest(HttpServletRequest request) {
        this.request = request;
    }

    public void setResponse(HttpServletResponse response) {
        this.response = response;
    }

    public void setPageContext(JcmsContext jcmsContext) {
        this.channel = Channel.getChannel();
        this.loggedMember = channel.getCurrentLoggedMember();
    }

    public boolean validate() {
        if (loggedMember == null) {
            try {
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "User not logged in");
            } catch (IOException e) {
                e.printStackTrace();
            }
            return false;
        }
        return true;
    }
}
