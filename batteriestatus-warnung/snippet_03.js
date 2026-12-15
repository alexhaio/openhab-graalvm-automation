/**
 * Tägliche Batterie- und Status-Alarme
 */
rules.JSRule({
    name: "Send alarms once a day",
    triggers: [triggers.GenericCronTrigger("0 0 17 * * ?")],
    execute: () => {
        // Battery Check
        items.getItemsByTag("Battery").forEach(item => {
            if (item.state !== 'NULL' && item.numerictate <= 20) {
                const igName = item.groupNames.find(g => g.startsWith("ig"));
                const sgName = items.getItem(igName).groupNames.find(g => g.startsWith("sg"));
                telegramAction.sendTelegram(TELEGRAM_CHAT_ID, 
                    `Batterie fast leer: ${items.getItem(igName).label} in ${items.getItem(sgName).label} (${item.state})`);
            }
        });

        // Inactivity check (24h)
        items.getItem('fgStopDetection').members.forEach(item => {
			const igName = item.groupNames.find(g => g.startsWith("ig"));
			const sgName = items.getItem(igName).groupNames.find(g => g.startsWith("sg"));
            if (!item.persistence.changedSince(time.ZonedDateTime.now().minusHours(24))) {
                telegramAction.sendTelegram(TELEGRAM_CHAT_ID, `Info: ${item.name} hat sich seit 24h nicht verändert ${sgName}.`);
            }
        });
    }
});
