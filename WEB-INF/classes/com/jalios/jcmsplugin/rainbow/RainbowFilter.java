package com.jalios.jcmsplugin.rainbow;


import java.io.IOException;
import javax.servlet.Filter;
import javax.servlet.FilterChain;
import javax.servlet.FilterConfig;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import javax.servlet.http.HttpServletRequest;
import com.jalios.jcms.context.JcmsContext;
import com.jalios.jcms.Member;


public class RainbowFilter implements Filter {
    
    public void init(FilterConfig filterConfig) throws ServletException {
        // Initialization code, if needed
    }
    
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        JcmsContext ctx = (JcmsContext) httpRequest.getAttribute("jcmsContext");
        Member loggedMember = ctx.getLoggedMember();
        httpRequest.setAttribute("loggedMember", loggedMember);

        chain.doFilter(request, response); // Continue with the next filter or servlet
    }
    
    public void destroy() {
        // Cleanup code, if needed
    }
}
