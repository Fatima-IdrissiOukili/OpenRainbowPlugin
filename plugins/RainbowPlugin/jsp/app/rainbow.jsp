<%@ include file='/jcore/doInitPage.jspf' %>
<%@ include file="/front/app/doAppCommon.jspf" %>

<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="com.jalios.jcmsplugin.rainbow.RainbowAuthenticator" %>
<%@ page import="com.jalios.jcmsplugin.rainbow.RainbowFilter" %>
<%@ page import="javax.servlet.http.HttpServletRequest" %>
<%@ page import="javax.servlet.http.HttpServletResponse" %>
<%@ page import="com.jalios.jcms.context.JcmsContext" %>
<%@ page import="com.jalios.jcms.Channel" %>
<%@ page import="com.jalios.jcms.Member" %>

<!--<script src="https://cdnjs.cloudflare.com/ajax/libs/angular.js/1.7.5/angular.min.js"></script>-->
<script src="https://code.jquery.com/jquery-2.1.3.min.js"></script>
<script src="https//cdnjs.cloudflare.com/ajax/libs/es5-shim/4.5.9/es5-shim.min.js"></script>
<script src="https//cdnjs.cloudflare.com/ajax/libs/es6-promise/4.0.5/es6-promise.min.js"></script>
<script src="https//cdn.jsdelivr.net/momentjs/2.15.1/moment-with-locales.min.js"></script>
<script src="plugins/RainbowPlugin/js/vendors-sdk.min.js"></script>
<script src="plugins/RainbowPlugin/js/rainbow-sdk.min.js"></script>

<%
    request.setAttribute("loggedMember", RainbowAuthenticator.getCurrentLoggedInMember(request));
    String token = RainbowAuthenticator.getTokenRainbow(loggedMember);
    String applicationID = RainbowAuthenticator.getApplicationID();
    String secretKey = RainbowAuthenticator.getSecretKey();
    System.out.println("applicationID: " + applicationID);
%>

<script>
  var token = '<%= token %>';
  var applicationID = '<%= applicationID %>';
  var secretKey = '<%= secretKey %>';

  console.log('applicationID:', applicationID);
  console.log('Secret Key:', secretKey);
  console.log('Token:', token);

  if (!token || token === 'null') {
	  window.location.replace('https://sandbox.openrainbow.com/api/rainbow/authentication/v1.0/oauth/authorize?response_type=token&client_id=' + applicationID + '&redirect_uri=' + encodeURIComponent("http://localhost:8009/jcms/plugins/RainbowPlugin/jsp/app/index.jsp") + '&scope=all');

  } else {
	  
      window.location.href = '/jcms/plugins/RainbowPlugin/jsp/app/index.jsp';
  }
</script>
<script type='module' src='plugins/RainbowPlugin/js/index.js'></script>
