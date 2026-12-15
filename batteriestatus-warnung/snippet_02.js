import org.openhab.core.model.script.ScriptServiceUtil

// --- Batterien: Thermostate, Tür-/Fensterkontakte ---
rule "Send telegram on radiator battery low"
when
	Time cron "0 0 17 * * ?"
then {
	
	val batteries = ScriptServiceUtil.getItemRegistry.getItemsByTag("Battery")

	batteries.forEach[ NumberItem item |
		if(item.state != NULL){
			if((item.state as Number).intValue <= 20){
				var groupLabels = ""
				item.groupNames.forEach[ String groupName |
					var groupLabel = ScriptServiceUtil.getItemRegistry.getItem(groupName).label
					groupLabels = groupLabels + " " + groupLabel
				]
				getActions("telegram","telegram:telegramBot:home_Bot").sendTelegram(-000000000L,
					"Batterie fast leer: %s - %s",
					groupLabels,
					item.label
				)
			}
		}
	]
}
end
