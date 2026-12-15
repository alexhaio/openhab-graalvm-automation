/**
 * Generic Wake-up Light Automation (Sunrise Simulation)
 *
 * Driven purely by tags & groups (portable across all sites, 0 errors if unused):
 * - Calendar Equipment Group in a room (sg*): tags ["WebService", "WakeupProfile"]
 *     Optional metadata on this group: wakeup=""[duration=30, max=60, step=2]
 * - Presence Switch inside the WakeupProfile group:
 *     groups (ig..., tgWakeupEvents), tags ["Status", "Presence"]
 * - Event Start DateTime inside the WakeupProfile group:
 *     groups (ig...), tags ["Status", "Timestamp"]
 * - Target Dimmer light(s) in the same room (sg*):
 *     tag ["WakeupLight"] (fallback if none tagged: Dimmer with ["Control", "Brightness"])
 */
const { rules, triggers, items, time } = require("openhab");

const DEFAULT_STEP_TIME = 2;     // Minutes (Tolerance window for manual intervention)
const DEFAULT_SUNRISE_TIME = 30; // Minutes (Total duration of the fade-in process)
const DEFAULT_MAX_VALUE = 60;    // % (Maximum brightness target)

const getPositiveMetaNumber = (metaConfig, key, fallback) => {
  if (!metaConfig || metaConfig[key] === undefined || metaConfig[key] === null) {
    return fallback;
  }
  const parsed = parseFloat(metaConfig[key]);
  return (!isNaN(parsed) && parsed > 0) ? parsed : fallback;
};

const resolveRoomGroup = (profileGroup) => {
  if (!profileGroup) return null;
  const sgName = profileGroup.groupNames.find(g => g.startsWith("sg"));
  return sgName ? items.getItem(sgName, true) : null;
};

const findWakeupLightsInRoom = (roomGroup) => {
  if (!roomGroup) return [];
  const byName = new Map();
  for (const member of roomGroup.members) {
    byName.set(member.name, member);
  }
  for (const member of roomGroup.allMembers) {
    byName.set(member.name, member);
  }
  const allItems = Array.from(byName.values());

  const explicitLights = allItems.filter(i => i.tags.includes("WakeupLight"));
  if (explicitLights.length > 0) {
    return explicitLights;
  }
  return allItems.filter(
    i => i.type === "Dimmer" && i.tags.includes("Control") && i.tags.includes("Brightness")
  );
};

rules.JSRule({
  name: "Generic Wakeup Light Sunrise",
  description: "Calculates sunrise brightness for all tagged WakeupProfile calendar groups",
  triggers: [triggers.GenericCronTrigger("0 0/2 * * * ?")],
  execute: () => {
    const profiles = items.getItemsByTag("WakeupProfile").filter(i => i.type === "Group");
    if (profiles.length === 0) {
      return;
    }

    const now = time.toZDT();

    for (const profileGroup of profiles) {
      const members = profileGroup.members;
      const presenceItem = members.find(i => i.tags.includes("Status") && i.tags.includes("Presence"));
      if (presenceItem && presenceItem.state !== "ON") {
        continue;
      }

      const startItem = members.find(i => i.tags.includes("Status") && i.tags.includes("Timestamp"));
      if (!startItem || startItem.state === "NULL" || startItem.state === "UNDEF") {
        continue;
      }

      let eventStarted;
      try {
        eventStarted = time.toZDT(startItem.state);
      } catch (err) {
        console.warn(`[WakeupLight] Konnte Startzeit von ${startItem.name} (${startItem.state}) nicht parsen: ${err.message}`);
        continue;
      }

      const diffMin = (now.toInstant().toEpochMilli() - eventStarted.toInstant().toEpochMilli()) / 60000.0;
      if (diffMin < 0) {
        continue;
      }

      const metaConfig = profileGroup.getMetadata("wakeup")?.configuration;
      const stepTime = getPositiveMetaNumber(metaConfig, "step", DEFAULT_STEP_TIME);
      const sunriseTime = getPositiveMetaNumber(metaConfig, "duration", DEFAULT_SUNRISE_TIME);
      const maxValue = getPositiveMetaNumber(metaConfig, "max", DEFAULT_MAX_VALUE);

      const stepPerMin = maxValue / sunriseTime;
      let setpoint = diffMin * stepPerMin;
      if (setpoint > maxValue) {
        setpoint = maxValue;
      }

      let setpointLow = (diffMin - stepTime) * stepPerMin;
      if (setpointLow < 0) {
        setpointLow = 0;
      }

      const roomGroup = resolveRoomGroup(profileGroup);
      if (!roomGroup) {
        console.warn(`[WakeupLight] Kein Raum (sg*) fuer Profilgruppe ${profileGroup.name} gefunden.`);
        continue;
      }

      const lightItems = findWakeupLightsInRoom(roomGroup);
      if (lightItems.length === 0) {
        continue;
      }

      for (const lightItem of lightItems) {
        let actualValue = parseFloat(lightItem.state);
        if (isNaN(actualValue)) {
          actualValue = 0;
        }

        if (actualValue >= setpointLow && actualValue < setpoint) {
          lightItem.sendCommand(Math.round(setpoint).toString());
        }
      }
    }
  }
});

rules.JSRule({
  name: "Generic Wakeup Light Off",
  description: "Turns off room wakeup lights when a tgWakeupEvents presence item changes to OFF",
  triggers: [triggers.GroupStateChangeTrigger("tgWakeupEvents")],
  execute: (event) => {
    if (String(event.newState) !== "OFF") {
      return;
    }

    const triggerItem = items.getItem(event.itemName, true);
    if (!triggerItem) {
      return;
    }

    let profileGroup = null;
    for (const gName of triggerItem.groupNames) {
      const candidate = items.getItem(gName, true);
      if (candidate && candidate.tags.includes("WakeupProfile")) {
        profileGroup = candidate;
        break;
      }
    }
    if (!profileGroup) {
      const igName = triggerItem.groupNames.find(g => g.startsWith("ig"));
      profileGroup = igName ? items.getItem(igName, true) : null;
    }

    const roomGroup = resolveRoomGroup(profileGroup);
    if (!roomGroup) {
      console.warn(`[WakeupLight] Kein Raum (sg*) fuer Trigger-Item ${triggerItem.name} gefunden.`);
      return;
    }

    const lightItems = findWakeupLightsInRoom(roomGroup);
    for (const lightItem of lightItems) {
      lightItem.sendCommand("0");
    }
  }
});
