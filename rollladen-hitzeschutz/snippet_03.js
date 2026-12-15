const { rules, triggers, items, Quantity, cache } = require('openhab');

const CACHE_PREFIX = 'auto_cmd_';

/**
 * Helper function to send a command to a group while updating the cache 
 * for all its members to prevent triggering the manual override.
 */
function sendAutoCommandToGroup(groupItemName, cmd) {
    const groupItem = items.getItem(groupItemName, true);
    if (!groupItem) return;
    
    // Flag all members in the cache so the tracker knows this was automatic
    groupItem.members.forEach(member => {
        cache.shared.put(CACHE_PREFIX + member.name, Date.now());
    });
    
    // Send command to the group item for synchronized movement
    groupItem.sendCommand(cmd); 
}

/** 
 * Sonnenaufgang-Automation
 * Rollläden hoch (oder Hitzeschutz) und Nachtlichter aus
 */
rules.JSRule({
    name: "Sonnenaufgang-Automation",
    triggers: [triggers.ItemStateChangeTrigger('siDaytime', 'OFF', 'ON')],
    execute: () => {
        const maxTempItem = items.getItem('siFC_MAX_Temp', true);
        const maxTemp = (maxTempItem && !maxTempItem.isUninitialized) ? maxTempItem.quantityState : null;
        const condItem = items.getItem('siWeatherConditionFC', true) || items.getItem('siWeatherCondition', true);
        const conditionId = (condItem && !condItem.isUninitialized) ? condItem.state.toString() : '';
        
        // Hitzeschutz-Logik: Wenn Temp >= 26°C und Himmel klar
        const clearSkyIds = ['800', '801', '802', '803'];
        
        if (maxTemp && maxTemp.greaterThanOrEqual('26 °C') && clearSkyIds.includes(conditionId)) {
            sendAutoCommandToGroup('fgShutter', '65'); // Rollo auf 65% (Schatten)
        } else {
            sendAutoCommandToGroup('fgShutter', '0');  // Rollo ganz hoch
        }

        // Nachtlichter immer aus
        items.getItem('fgNLight', true)?.sendCommand('OFF');
        items.getItem('fgNLightGuest', true)?.sendCommand('OFF');
    }
});

/**
 * Sonnenuntergang-Automation
 * Rollläden auf Nachtposition und Nachtlichter an
 */
rules.JSRule({
    name: "Sonnenuntergang-Automation",
    triggers: [triggers.ItemStateChangeTrigger('siDaytime', 'ON', 'OFF')],
    execute: () => {
        // Sets 65% automatically. The Override-Tracker will remove any existing tags.
        sendAutoCommandToGroup('fgShutter', '65'); 
        
        items.getItem('fgNLight', true)?.sendCommand('ON');
        
        if (items.getItem('siCurrentGuests', true)?.state.toString() === 'ON') {
            items.getItem('fgNLightGuest', true)?.sendCommand('ON');
        }
    }
});
