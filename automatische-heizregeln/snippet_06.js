import org.openhab.core.model.script.ScriptServiceUtil
import java.util.List
import java.util.Map

var Map<String, QuantityType<Temperature>> setpoints = newHashMap

//it is possible, that the signal gets lost. So try it again, till the not commanded item reacts to a change
//yes, i could set the "noautoupdate"-option. But alexa then will answer wrong temperature, when i ask... so: duplicate item
val setRadiator = [ NumberItem radiator, QuantityType<Temperature> setpoint, Map<String, Timer> setpoints |
	//when setpoint is changed, send it multiple times because sometimes the zigbee-signal gets lost
	val String igName = radiator.getGroupNames.findFirst[ String groupName | groupName.startsWith("ig") ]
	val GroupItem igItem = ScriptServiceUtil.getItemRegistry.getItem(igName) as GroupItem
	
	val NumberItem setpointROitem = igItem.members.findFirst[ item | item.hasTag("Measurement") && item.hasTag("SetpointRO") ]
	
	setpoints.put(radiator.name,setpoint)
	
	//2s, 4s, 8s, 16s ... make the timespan bigger between the tryouts
	createTimer(now, [ |
		var long sleep = 2000
		for(var i=0; i<10 && (setpointROitem.state == NULL || (setpointROitem.state as QuantityType<Temperature>) != setpoints.get(radiator.name)); i++) {
			radiator.sendCommand(setpoint)
			sleep *= 2
			Thread::sleep(sleep)
		}
	])
	
]

rule "heating"
when
	Member of tgHeatingEvents changed
	or Member of tgWindow changed
	or Member of tgHausAus changed
	or Member of tgWatchdogEvents changed
then {

	//find the affected rooms
	var List<String> roomList = newArrayList()
	
	//which rooms shall be affected due to the trigger?
	if(triggeringItem.name == "SmartButton1_DimmerSwitch" || triggeringItem.name == "SmartButton1_manual"){
		//which rooms shall be shut down, when I go to sleep and press my home-off-button
		roomList = newArrayList("sgOfficeJulia","sgKitchen","sgLivingRoom","sgOfficeAlex")
	}
	else if(triggeringItem.name == "WatchdogManual"){
		//which rooms shall be shut down, when I activate the alarm system manually?
		roomList = newArrayList("sgBedroom","sgOfficeJulia","sgKitchen","sgLivingRoom","sgOfficeAlex")
	}
	else{
		//which room is affected due to the triggering item room?
		
		//detect itemGroup (ig) of the item
		val igName = triggeringItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("ig") ]
		val GroupItem igItem = ScriptServiceUtil.getItemRegistry.getItem(igName) as GroupItem
		
		//detect semanticGroup of the itemGroup
		val sgName = igItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("sg") ]
		roomList = newArrayList(sgName)
	}
	
	
	//do something with the rooms:
	roomList.forEach[ String sgName |
		val GroupItem room = ScriptServiceUtil.getItemRegistry.getItem(sgName) as GroupItem
	
		//what states has the room?
		
		//window open?
		var window = CLOSED
		room.members.forEach[ NumberItem thing |
			if( thing.tags.contains("Window") || thing.tags.contains("FrontDoor") || thing.tags.contains("BackDoor") ){
				if(thing.state != NULL){
					if( (thing.state as Number).intValue > 0){
						window = OPEN
					}
				}
			}
		]
		
		//holiday or manual alarm is on?
		var watchdog = if(WatchdogManual.state == ON) true else false
		
		//home-off-button?
		var hausAusKnopf = if(triggeringItem.name == "SmartButton1_DimmerSwitch" || triggeringItem.name == "SmartButton1_manual") true else false
		
		//is there a heating event in the calendar for that room?
		var QuantityType<Temperature> calendarSetpoint = 0|°C
		room.members.forEach[ GroupItem gItem |
			if(gItem.tags.contains("WebService")){
				gItem.members.forEach[ NumberItem item |
					if( item.tags.contains("Setpoint") && item.tags.contains("Temperature") ){
						calendarSetpoint = if(item.state != UNDEF && item.state >= 6|°C) (item.state as QuantityType<Temperature>) else 17|°C
					}
				]
			}
		]
		
		
		//set the temperature
		room.members.forEach[ GroupItem gItem |
			if(gItem.tags.contains("RadiatorControl")){
				gItem.members.forEach[ NumberItem radiator |
					
					if( radiator.tags.contains("Setpoint") && radiator.tags.contains("Temperature") ){
						
						if(window == OPEN){
							setRadiator.apply(radiator,6|°C,setpoints)
							//logInfo("Test", "Set window OPEN: {}", triggeringItem)
						}
						else if(watchdog){
							setRadiator.apply(radiator,6|°C,setpoints)
							//logInfo("Test", "Set watchdog: {}", triggeringItem)
						}
						else if(hausAusKnopf && 17|°C < (radiator.state as QuantityType<Temperature>)){
							setRadiator.apply(radiator,17|°C,setpoints)
							//logInfo("Test", "Set Haus-Aus: {}", triggeringItem)
						}
						else if(calendarSetpoint > 0|°C){
							setRadiator.apply(radiator,calendarSetpoint,setpoints)
							//logInfo("Test", "Set calendar: {}", triggeringItem)
						}
						else if(17|°C < (radiator.state as QuantityType<Temperature>)){
							setRadiator.apply(radiator,17|°C,setpoints)
							//logInfo("Test", "Set default: {}", triggeringItem)
						}
						
					}
				]
			}
		]
	]
	
}
end
