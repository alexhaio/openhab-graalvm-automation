const { rules, triggers, items, time } = require('openhab');

rules.JSRule({
    name: "Noah 2000: Daily Limit Optimization via InfluxDB",
    description: "Dynamically checks and sets charging/discharging limits for all SolarBattery groups once a day at 3 AM using persistence history.",
    triggers: [
        triggers.GenericCronTrigger("0 0 3 * * ?") // Runs every day at 03:00 AM
    ],
    execute: (event) => {
        const now = time.ZonedDateTime.now();
        const currentMonth = now.monthValue(); // 1 = Jan, 12 = Dec

        // --- 1. DETERMINE SEASONAL BASE LOWER LIMIT ---
        const targetLower = (currentMonth >= 3 && currentMonth <= 10) ? 10 : 20;

        // --- 2. FIND ALL BATTERY GROUPS BY TAG ---
        const batteryGroups = items.getItemsByTag("SolarBattery").filter(item => item.type === "Group");

        if (batteryGroups.length === 0) {
            console.info("Noah 2000: No groups found with tag 'SolarBattery'.");
            return;
        }

        // --- 3. PROCESS EACH BATTERY GROUP ---
        for (const batteryGroup of batteryGroups) {
            console.info(`Noah 2000: Processing battery group '${batteryGroup.name}'...`);

            // Find items dynamically by semantic tags
            const members = batteryGroup.members;
            const socItem   = members.find(item => item.tags.includes("ChargingLevel"));
            const lowerItem = members.find(item => item.tags.includes("ChargingLevelMin"));
            const upperItem = members.find(item => item.tags.includes("ChargingLevelMax"));

            if (!socItem || !lowerItem || !upperItem) {
                console.warn(`Noah 2000 [${batteryGroup.name}]: Missing required items. Required tags: 'ChargingLevel', 'ChargingLevelMin', 'ChargingLevelMax'.`);
                continue;
            }

            // Default target is ALWAYS 90% for maximum LiFePO4 lifespan
            let targetUpper = 90;

            // --- 4. CHECK BALANCING OVERRIDE (InfluxDB) ---
            let daysSinceLast100 = 999;
            let historicItems = null;

            try {
                historicItems = socItem.persistence.getAllStatesBetween(now.minusDays(30), now, "influxdb");
            } catch (error) {
                console.error(`Noah 2000 [${batteryGroup.name}]: InfluxDB query failed. Falling back to default limits. Error: ${error}`);
            }

            let last100Zdt = null;
            if (historicItems !== null && historicItems.length > 0) {
                for (let i = historicItems.length - 1; i >= 0; i--) {
                    if (parseInt(historicItems[i].state) === 100) {
                        last100Zdt = time.toZDT(historicItems[i].timestamp);
                        break;
                    }
                }
            }

            if (last100Zdt !== null) {
                daysSinceLast100 = time.Duration.between(last100Zdt, now).toDays();
            } else if (historicItems !== null) {
                console.warn(`Noah 2000 [${batteryGroup.name}]: No 100% SOC entry found in InfluxDB within the last 30 days!`);
            }

            if (daysSinceLast100 >= 7) {
                console.warn(`Noah 2000 [${batteryGroup.name}]: Cell balancing required (last 100% was ${daysSinceLast100} days ago). Overriding upper limit to 100%.`);
                targetUpper = 100;
            } else {
                console.info(`Noah 2000 [${batteryGroup.name}]: Battery is well balanced (last 100% was ${daysSinceLast100} days ago). Keeping upper limit at 90%.`);
            }

            // --- 5. VALIDATE CURRENT STATES ---
            const currentUpper = upperItem.isUninitialized ? null : upperItem.numericState;
            const currentLower = lowerItem.isUninitialized ? null : lowerItem.numericState;

            let commandSent = false;

            // --- 6. APPLY CHANGES VIA ITEM COMMANDS ---
            if (currentUpper !== targetUpper) {
                console.info(`Noah 2000 [${batteryGroup.name}]: Sending command to ${upperItem.name}: ${targetUpper}% (current: ${currentUpper}%).`);
                upperItem.sendCommand(targetUpper);
                commandSent = true;
            }

            if (currentLower !== targetLower) {
                console.info(`Noah 2000 [${batteryGroup.name}]: Sending command to ${lowerItem.name}: ${targetLower}% (current: ${currentLower}%).`);
                lowerItem.sendCommand(targetLower);
                commandSent = true;
            }

            if (!commandSent) {
                console.info(`Noah 2000 [${batteryGroup.name}]: Current limits are already optimal (${targetUpper}% / ${targetLower}%). No action needed.`);
            }
        }
    }
});
