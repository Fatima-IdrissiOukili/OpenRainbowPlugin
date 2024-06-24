package com.jcmsplugin.rainbow.component;

import com.jalios.jcms.Channel;
import com.jalios.jcms.shortcut.AbstractShortcut;
import com.jalios.jcms.shortcut.BasicShortcutPolicyFilter;

public class RainbowShortcutPolicyFilter extends BasicShortcutPolicyFilter {
    @Override
    public String getShortcutInfoAsync(AbstractShortcut shortcut) {
        if (shortcut != Channel.getChannel().getData("$id.shortcut.jcmsplugin.rainbow")) {
            return null;
        }
        return "plugins/RainbowPlugin/jsp/app/rainbowShortcutInfo.jsp";
    }
}
