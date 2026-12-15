const { rules, triggers, items } = require('openhab');

rules.JSRule({
    name: "Nachtlicht bei Sonnenaufgang aus",
    triggers: [triggers.ItemStateChangeTrigger('siDaytime', 'OFF', 'ON')],
    execute: () => {
        items.getItem('fgNLight', true)?.sendCommand('OFF');
        items.getItem('fgNLightGuest', true)?.sendCommand('OFF');
    }
});

rules.JSRule({
    name: "Nachtlicht bei Sonnenuntergang an",
    triggers: [triggers.ItemStateChangeTrigger('siDaytime', 'ON', 'OFF')],
    execute: () => {
        items.getItem('fgNLight', true)?.sendCommand('ON');
        if (items.getItem('siCurrentGuests', true)?.state.toString() === 'ON') {
            items.getItem('fgNLightGuest', true)?.sendCommand('ON');
        }
    }
});

/**
 * Recover Nightlight
 * Stellt sicher, dass Nachtlichter nachts nicht ausgeschaltet bleiben
 * (Option 1A: Hardware-Rejoin/Boot + Option 2A: Re-Trigger bei Ausschalten)
 */
const NIGHTLIGHT_GROUPS = ['fgNLight', 'fgNLightGuest'];
const recoverTimers = {};

function isNightlightActive(nlItem) {
    if (!nlItem) return false;
    if (items.getItem('siDaytime', true)?.state?.toString() !== 'OFF') return false;
    if (nlItem.groupNames.includes('fgNLight')) return true;
    if (nlItem.groupNames.includes('fgNLightGuest')) {
        return items.getItem('siCurrentGuests', true)?.state?.toString() === 'ON';
    }
    return false;
}

function isOffState(item, stateStr) {
    if (!stateStr) return false;
    const s = stateStr.toString().trim();
    if (s === 'OFF' || s === '0') return true;
    if (item && item.type === 'Color') {
        const parts = s.split(',');
        return parts.length === 3 && parseFloat(parts[2]) === 0;
    }
    const num = Number(s);
    return Number.isFinite(num) && num === 0;
}

function scheduleNightlightRecover(nlItem, delayMs, reason) {
    if (!nlItem || !isNightlightActive(nlItem)) return;
    if (recoverTimers[nlItem.name]) {
        clearTimeout(recoverTimers[nlItem.name]);
    }
    recoverTimers[nlItem.name] = setTimeout(() => {
        delete recoverTimers[nlItem.name];
        if (isNightlightActive(nlItem)) {
            console.info(`[Nightlight Recover] (${reason}) -> ${nlItem.name} ON`);
            nlItem.sendCommand('ON');
        }
    }, delayMs);
}

(() => {
    const nlItemsByName = {};
    NIGHTLIGHT_GROUPS.forEach(groupName => {
        const grp = items.getItem(groupName, true);
        if (!grp) return;
        grp.members.forEach(m => {
            nlItemsByName[m.name] = m;
        });
    });

    const nlItems = Object.values(nlItemsByName);
    if (nlItems.length === 0) return;

    const igToNlMap = {};
    const retriggerTargets = {}; // itemName -> nlItem
    const statusTargets = {};    // itemName -> nlItem

    nlItems.forEach(nlItem => {
        retriggerTargets[nlItem.name] = nlItem;
        const igName = nlItem.groupNames.find(g => g.startsWith('ig'));
        if (!igName) return;
        igToNlMap[igName] = nlItem;

        const igGroup = items.getItem(igName, true);
        if (!igGroup) return;
        igGroup.members.forEach(sibling => {
            if (sibling.name === nlItem.name) return;
            if (sibling.tags.includes('Brightness') || sibling.tags.includes('Light')) {
                retriggerTargets[sibling.name] = nlItem;
            }
            if (sibling.tags.includes('Status') || sibling.name.endsWith('_Status')) {
                statusTargets[sibling.name] = nlItem;
            }
        });
    });

    // Option 2A: Re-Trigger bei Ausschalten (Brightness/Light -> 0/OFF oder *_NL -> OFF)
    const retriggerNames = Object.keys(retriggerTargets);
    if (retriggerNames.length > 0) {
        rules.JSRule({
            name: "Recover Nightlight on Off",
            triggers: retriggerNames.map(name => triggers.ItemStateChangeTrigger(name)),
            execute: (event) => {
                const triggerItem = items.getItem(event.itemName, true);
                if (!triggerItem || !isOffState(triggerItem, event.newState)) return;
                const nlItem = retriggerTargets[event.itemName];
                scheduleNightlightRecover(nlItem, 500, `${event.itemName}=${event.newState}`);
            }
        });
    }

    // Option 1A (ESP32): Re-Trigger bei Status-Wechsel OFF -> ON (Boot/Reconnect)
    const statusNames = Object.keys(statusTargets);
    if (statusNames.length > 0) {
        rules.JSRule({
            name: "Recover Nightlight on ESP32 Online",
            triggers: statusNames.map(name => triggers.ItemStateChangeTrigger(name, 'OFF', 'ON')),
            execute: (event) => {
                const nlItem = statusTargets[event.itemName];
                scheduleNightlightRecover(nlItem, 1500, `${event.itemName}=ON`);
            }
        });
    }

    // Option 1A (Zigbee): Re-Trigger bei zigbee2mqtt_DeviceAnnounce
    if (items.getItem('zigbee2mqtt_DeviceAnnounce', true)) {
        rules.JSRule({
            name: "Recover Nightlight on Zigbee Announce",
            triggers: [triggers.ItemStateChangeTrigger('zigbee2mqtt_DeviceAnnounce')],
            execute: (event) => {
                const ieee = event.newState ? event.newState.toString().trim() : '';
                if (!ieee.startsWith('0x')) return;
                const ifaceItem = items.getItem(`x${ieee.slice(2)}_Interface`, true);
                if (!ifaceItem) return;
                const igName = ifaceItem.groupNames.find(g => igToNlMap[g]);
                if (!igName) return;
                scheduleNightlightRecover(igToNlMap[igName], 500, `announce:${ieee}`);
            }
        });
    }
})();
