import java.util.Map
import org.openhab.core.model.script.ScriptServiceUtil

var Map<String, Timer> timers = newHashMap

rule "Fenster/Tür zu lange offen"
when
	Member of tgWindow changed to OPEN
then {
	if(!timers.containsKey(triggeringItem.name)){
		timers.put(triggeringItem.name, createTimer(now.plusMinutes(30), [ |
			
			if(triggeringItem.state == OPEN){
				//detect itemGroup (ig) of the item
				val String igName = triggeringItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("ig") ]
				val GroupItem igItem = ScriptServiceUtil.getItemRegistry.getItem(igName) as GroupItem
		
				//detect semanticGroup of the itemGroup
				val String sgName = igItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("sg") ]
				val roomItem = ScriptServiceUtil.getItemRegistry.getItem(sgName) as GroupItem
			
				//val NumberItem temperatureItem = roomItem.allMembers.findFirst[ item | item.hasTag("Measurement") && item.hasTag("Temperature") ]
				//val float temperature = (temperatureItem.state as Number).floatValue
				
				//Environment
				val float temperatureEnvironment = (OpenWeatherMapWetterinformationen_Current_Aussentemperatur.state as Number).floatValue()
			
				if(
					(temperatureEnvironment < 18) //draussen ist es zu kalt
					|| (temperatureEnvironment > 25) //draussen ist es zu warm
				){
					getActions("telegram","telegram:telegramBot:home_Bot").sendTelegram(-000000000L,"noch offen: %s in %s", igItem.label, roomItem.label)
				}
				
				timers.get(triggeringItem.name).reschedule(now.plusMinutes(30))
			}
		]))
	}
	else {
		timers.get(triggeringItem.name).reschedule(now.plusMinutes(30))
	}
}
end
