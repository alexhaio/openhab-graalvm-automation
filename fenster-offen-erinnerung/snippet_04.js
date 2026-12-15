const { rules, triggers, items, actions } = require("openhab");

// Use cache.private to store timers across script executions
const CACHE = cache.private;
if (!CACHE.get("windowTimers")) CACHE.put("windowTimers", {});

rules.JSRule({
  name: "Fenster/Tür zu lange offen",
  description: "Warns if a window/door is open for too long depending on outside temperature",
  triggers: [
    // Equivalent to "Member of tgWindow changed to OPEN"
    triggers.GroupStateChangeTrigger("tgWindow", undefined, "OPEN")
  ],
  execute: (event) => {
    const triggeringItemName = event.itemName;
    const triggeringItem = items.getItem(triggeringItemName);
    const timers = CACHE.get("windowTimers");

    // Define the logic that runs when the timer expires
    const checkAndNotify = () => {
      // Refresh the item state to ensure we have the most current value
      const currentItemState = items.getItem(triggeringItemName).state;

      if (currentItemState === "OPEN") {
        // Detect itemGroup (ig) of the item
        const igName = triggeringItem.groupNames.find(g => g.startsWith("ig"));
        const igItem = items.getItem(igName);

        // Detect semanticGroup (sg) of the itemGroup
        const sgName = igItem.groupNames.find(g => g.startsWith("sg"));
        const roomItem = items.getItem(sgName);

        // Environment temperature
        const tempItem = items.getItem("OpenWeatherMapWetterinformationen_Current_Aussentemperatur");
        const temperatureEnvironment = parseFloat(tempItem.state);

        // Check if it is too cold (< 18) or too warm (> 25) outside
        if (temperatureEnvironment < 18 || temperatureEnvironment > 25) {
          const telegramAction = actions.get("telegram", "telegram:telegramBot:home_Bot");
          if (telegramAction) {
            telegramAction.sendTelegram(-000000000, `noch offen: ${igItem.label} in ${roomItem.label}`);
          } else {
            console.warn("Telegram bot action not found.");
          }
        }

        // Reschedule the timer for another 30 minutes
        timers[triggeringItemName] = setTimeout(checkAndNotify, 30 * 60 * 1000);
      } else {
        // Clean up the timer reference if the window is no longer OPEN
        delete timers[triggeringItemName];
      }
    };

    // If a timer already exists for this item, clear it to reset the clock (simulates reschedule)
    if (timers[triggeringItemName]) {
      clearTimeout(timers[triggeringItemName]);
    }

    // Create the initial 30-minute timer
    timers[triggeringItemName] = setTimeout(checkAndNotify, 30 * 60 * 1000);
  }
});
