const { rules, triggers, items, cache } = require('openhab');

const CACHE_PREFIX = 'auto_cmd_';
const OVERRIDE_PREFIX = 'override_';

/**
 * Helper function to send commands automatically without triggering the manual override.
 * It places a timestamp in the shared cache for the specific item.
 */
function sendAutoCommand(item, cmd) {
    cache.shared.put(CACHE_PREFIX + item.name, Date.now());
    // Clear any existing manual override since automation is taking control back
    cache.shared.put(OVERRIDE_PREFIX + item.name, false);
    item.sendCommand(cmd);
}

/**
 * Dynamic Heat Protection
 * Reacts to current weather updates. Aborts if a shutter has an active manual override.
 */
rules.JSRule({
    name: "Dynamischer Hitzeschutz",
    triggers: [
        triggers.ItemStateUpdateTrigger('siWeatherCondition')
    ],
    execute: () => {
        const iDaytime = items.getItem('siDaytime', true);
        const iMaxTemp = items.getItem('siFC_MAX_Temp', true);
        const iCondition = items.getItem('siWeatherCondition', true);
        const fgShutterGroup = items.getItem('fgShutter', true); 

        // Safety check to prevent errors after a system reboot or if items are absent
        if (!iDaytime || !iMaxTemp || !iCondition || !fgShutterGroup || iDaytime.isUninitialized || iMaxTemp.isUninitialized || iCondition.isUninitialized) {
            return;
        }

        // Abort if it is not daytime
        if (iDaytime.state.toString() !== 'ON') return;

        const maxTemp = iMaxTemp.quantityState;
        const currentConditionId = iCondition.state.toString();
        
        const clearSkyIds = ['800', '801', '802', '803'];
        const isHotDay = maxTemp.greaterThanOrEqual('26 °C');
        const isCurrentlySunny = clearSkyIds.includes(currentConditionId);

        // Iterate through all individual shutters in the group
        fgShutterGroup.members.forEach(shutter => {
            // Check if user took manual control via cache flag
            const isManualOverride = cache.shared.get(OVERRIDE_PREFIX + shutter.name) === true;
            if (isManualOverride) {
                return; 
            }

            const shutterState = shutter.state.toString();

            // Engage heat protection
            if (isHotDay && isCurrentlySunny) {
                if (shutterState !== '65') {
                    console.log(`Dynamic heat protection: Closing ${shutter.name} to 65% due to current sun.`);
                    sendAutoCommand(shutter, '65');
                }
            } 
            // Revert heat protection if the sun is gone
            else {
                if (shutterState === '65') {
                    console.log(`Dynamic heat protection: Opening ${shutter.name} back to 0% as sun is gone.`);
                    sendAutoCommand(shutter, '0');
                }
            }
        });
    }
});

/**
 * Manual Override Tracker
 * Detects manual changes regardless of the shutter position.
 * If triggered manually -> sets the override flag in cache.
 * If triggered by an automation script -> clears the override flag.
 */
rules.JSRule({
    name: "Shutter Manual Override Tracker",
    triggers: [
        triggers.GroupStateChangeTrigger('fgShutter')
    ],
    execute: (event) => {
        const newState = event.newState.toString();

        // Check if an automation triggered this recently (within 5 seconds)
        const lastAutoTime = cache.shared.get(CACHE_PREFIX + event.itemName) || 0;
        const isAutoCommand = (Date.now() - lastAutoTime) < 5000;

        if (!isAutoCommand) {
            // No recent script activity = Manual intervention. Set the override flag in cache!
            const isManualOverride = cache.shared.get(OVERRIDE_PREFIX + event.itemName) === true;
            if (!isManualOverride) {
                console.log(`Manual override detected for ${event.itemName} (Moved to ${newState}%). Setting block flag.`);
                cache.shared.put(OVERRIDE_PREFIX + event.itemName, true);
            }
        } else {
            // A script moved the shutter. We can safely remove the override flag 
            // so the automation takes full control again.
            const isManualOverride = cache.shared.get(OVERRIDE_PREFIX + event.itemName) === true;
            if (isManualOverride) {
                console.log(`Automation took control of ${event.itemName}. Removing block flag.`);
                cache.shared.put(OVERRIDE_PREFIX + event.itemName, false);
            }
        }
    }
});
