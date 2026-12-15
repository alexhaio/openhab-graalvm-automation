import org.openhab.core.model.script.ScriptServiceUtil
import java.util.List
import java.util.Random
import java.util.Map

var Map<String, HSBType> colors = newHashMap
var Map<String, String> mode = newHashMap

val getSpeedFactorFromDimmer = [ DimmerItem speedItem |
	//logInfo("Test", "speedItem: {}", speedItem)
	if( speedItem.state != NULL ){
		//	x10	...	x1	...	x0.1
		//	0	...	50	...	100
		10 * Math.exp( -0.04605 * (speedItem.state as Number).intValue )
	} else {
		1.0
	}
]

rule "Lightshow"
when
	Member of tgLightshow changed
then
	var double speed = 1.0
	val Random rand = new Random()
	
	//Get the Bulb-Group of the trigger
	val String bulbGroupName = triggeringItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("ig") ]
	val GroupItem bulbGroup = ScriptServiceUtil.getItemRegistry.getItem(bulbGroupName) as GroupItem
	
	//detect specific of the group
	//val ColorItem colorItem = bulbGroup.members.findFirst[ a | a.tags.contains("Control") && a.tags.contains("Light")]
	//val DimmerItem colorTemperatureItem = bulbGroup.members.findFirst[ a | a.tags.contains("Control") && a.tags.contains("ColorTemperature")]
	val StringItem interfaceItem = bulbGroup.members.findFirst[ a | a.tags.contains("Control") && a.tags.contains("Interface")]
	val DimmerItem speedItem = bulbGroup.members.findFirst[ a | a.tags.contains("Control") && a.tags.contains("DynamicSpeed")]
	
	//break conditions
	mode.put(bulbGroupName,triggeringItem.state.toString()) //um bei neuem Kommando nicht mit altem Thread weiterzumachen
		
	//Lampen in Gruppe ansteuern
	if(mode.get(bulbGroupName) == "Gewitter") {
		createTimer(now, [ |
			var String lightCmdStandby = '{"brightness_percent":40,"transition":0}' // Grundhelligkeit 0 - 254: 40
			
			interfaceItem.sendCommand(lightCmdStandby)
			while(mode.get(bulbGroupName) == "Gewitter" && triggeringItem.state.toString() == mode.get(bulbGroupName)) {
				speed = getSpeedFactorFromDimmer.apply(speedItem)
				var sleep = (1000 * speed).intValue // Schleifen-Durchlaufzeit
			
				var float randomnumber = rand.nextFloat() // 0.0 - 1.0
				
				if(randomnumber > 0.95){
					var B = 100 // Helligkeit
					
					interfaceItem.sendCommand('{"brightness_percent":' + B + ',"transition":0}')
					Thread::sleep(10)
					interfaceItem.sendCommand(lightCmdStandby)
				}
				else if(randomnumber > 0.9){
					var B = 60 // Helligkeit
					
					interfaceItem.sendCommand('{"brightness_percent":' + B + ',"transition":0}')
					Thread::sleep(10)
					interfaceItem.sendCommand(lightCmdStandby)
					
					Thread::sleep(100)
					
					interfaceItem.sendCommand('{"brightness_percent":' + B + ',"transition":0}')
					Thread::sleep(10)
					interfaceItem.sendCommand(lightCmdStandby)
				}
				
				//to break the loop immediately while waiting for the nex iteration too
				for (var i = 0; triggeringItem.state.toString() == mode.get(bulbGroupName) && i < sleep; i = i + 100){
					Thread::sleep(100)
					//sometimes the commands are not received in the correct order, so:
					interfaceItem.sendCommand(lightCmdStandby)
				}
			}
		])
	}
	
	else if(mode.get(bulbGroupName) == "Alarm") {
		createTimer(now, [ |
			var sleep = 1400
			while(mode.get(bulbGroupName) == "Alarm" && triggeringItem.state.toString() == mode.get(bulbGroupName)){
				//logInfo("Test", "triggeringItem1: {}", mode.get(bulbGroupName))
				
				interfaceItem.sendCommand('{"color":{"hsb":"18,100,100"},"transition":1}') //red
				
				for (var i = 0; triggeringItem.state.toString() == mode.get(bulbGroupName) && i < sleep; i = i + 100){
					Thread::sleep(100)
				}
				
				if(triggeringItem.state.toString() == mode.get(bulbGroupName)){
					interfaceItem.sendCommand('{"color":{"hsb":"18,100,30"},"transition":1}')
				}
				
				for (var i = 0; triggeringItem.state.toString() == mode.get(bulbGroupName) && i < sleep; i = i + 100){
					Thread::sleep(100)
				}
			}
			interfaceItem.sendCommand('{"brightness_percent":100}')
		])
	}
	
	else if(mode.get(bulbGroupName) == "TV-Simulation") {
		createTimer(now, [ |
			while(mode.get(bulbGroupName) == "TV-Simulation" && triggeringItem.state.toString() == mode.get(bulbGroupName)) {
				
				var led_bright = "255"
				var led_half = "128"
				var led_min = "60"
				
				var List<String> transtions = newArrayList("0.0","0.0","0.0","0.0","0.0","0.0","0.4","0.4","1.0","2.0")
				
				var List<String> pictures = newArrayList(
					led_half + "," + led_half + "," + led_half,
					led_min + "," + led_min + "," + led_min,
					
					led_bright + "," + led_bright + "," + led_half,
					led_bright + "," + led_half + "," + led_bright,
					led_half + "," + led_bright + "," + led_bright,
					
					led_bright + "," + led_half + "," + led_min,
					led_half + "," + led_min + "," + led_bright,
					led_min + "," + led_half + "," + led_bright,
					led_half + "," + led_bright + "," + led_min,
					led_bright + "," + led_min + "," + led_half,
					led_min + "," + led_bright + "," + led_half,
					  
					led_half + "," + led_half + "," + led_bright,
					led_half + "," + led_bright + "," + led_half,
					led_bright + "," + led_half + "," + led_half,
					
					led_half + "," + led_half + "," + led_min,
					led_half + "," + led_min + "," + led_half,
					led_min + "," + led_half + "," + led_half,

					led_half + "," + led_min + "," + led_min,
					led_min + "," + led_half + "," + led_min,
					led_min + "," + led_min + "," + led_half
				)
				
				speed = getSpeedFactorFromDimmer.apply(speedItem)
				var sleep = ((500 + Math::random * 5000.0) * speed).intValue // Wechselzeit: 500 - 5500ms
				interfaceItem.sendCommand( '{"color":{"rgb":"' + pictures.get(rand.nextInt(pictures.size())) + '"},"brightness_percent":' + rand.nextInt(100).toString + ',"transition":' + transtions.get(rand.nextInt(transtions.size())) + '}' )
					
				//to break the loop immediately while waiting for the nex iteration too
				for (var i = 0; triggeringItem.state.toString() == mode.get(bulbGroupName) && i < sleep; i = i + 100){
					Thread::sleep(100)
				}
			}
		])
	}
	
	//Lampen einzeln ansteuern
	else{
		bulbGroup.members.forEach[ StringItem entityInterfaceItem |
			if(entityInterfaceItem.tags.contains("Lightbulb") && entityInterfaceItem.tags.contains("Entity")){
			
				createTimer(now, [ |
					while(mode.get(bulbGroupName) == "Kerzenlicht" && triggeringItem.state.toString() == mode.get(bulbGroupName)) {
						var H = 18 + (Math::random * 20.0).intValue // Color: 18 - 38
						var B = 50 + (Math::random * 50.0).intValue // Helligkeit: 50 - 100
						speed = getSpeedFactorFromDimmer.apply(speedItem)
						var sleep = ((750 + Math::random * 1250.0) * speed).intValue // Wechselzeit: 750 - 2000
						
						entityInterfaceItem.sendCommand('{"color":{"hsb":"' + H.toString + ',100,' + B.toString + '"},"transition":0.1}')
						
						//to break the loop immediately while waiting for the nex iteration too
						for (var i = 0; triggeringItem.state.toString() == mode.get(bulbGroupName) && i < sleep; i = i + 100){
							Thread::sleep(100)
						}
					}
					
					if(mode.get(bulbGroupName) == "Polarlicht"){
						colors.put(bulbGroupName,new HSBType("210,100,100"))
					}
					while(mode.get(bulbGroupName) == "Polarlicht" && triggeringItem.state.toString() == mode.get(bulbGroupName)) {
						var H = (colors.get(bulbGroupName).getHue().intValue() +310) % 360 + (Math::random * 100.0).intValue // Color: 160 - 260
						var B = 60 + (Math::random * 40.0).intValue // Helligkeit: 60 - 100
						speed = getSpeedFactorFromDimmer.apply(speedItem)
						var sleep = ((1000.0 + Math::random * 5000.0) * speed).intValue // Wechselzeit: 1000 - 6000
						
						entityInterfaceItem.sendCommand('{"color":{"hsb":"' + H.toString + ',100,' + B.toString + '"},"transition":' + (sleep/1000.0).floatValue + '}')
						
						//to break the loop immediately while waiting for the nex iteration too
						for (var i = 0; triggeringItem.state.toString() == mode.get(bulbGroupName) && i < (sleep + 500); i = i + 100){
							Thread::sleep(100)
						}
					}
					
					while(mode.get(bulbGroupName) == "Zufallsfarben" && triggeringItem.state.toString() == mode.get(bulbGroupName)) {
						var H = (Math::random * 360.0).intValue + 1 // Color: +5
						speed = getSpeedFactorFromDimmer.apply(speedItem)
						var sleep = ((750 + Math::random * 1250.0) * speed).intValue // Wechselzeit: 750 - 2000
						
						entityInterfaceItem.sendCommand('{"color":{"hue":' + H.toString + ',"saturation":100},"transition":' + (sleep/1000.0).floatValue + '}')
						
						//to break the loop immediately while waiting for the nex iteration too
						for (var i = 0; triggeringItem.state.toString() == mode.get(bulbGroupName) && i < sleep; i = i + 100){
							Thread::sleep(100)
						}
					}
				])
				Thread::sleep(100)
			}
		]
		
	}
end

rule "Lightshow Change"
when
	Member of tgLSchange received command
then
	val String bulbGroupName = triggeringItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("ig") ]
	if(receivedCommand == OFF || receivedCommand == ON){
		colors.put(bulbGroupName, HSBType::WHITE )
	} else {
		colors.put(bulbGroupName, (receivedCommand as HSBType) )
	}
	//logInfo("Test", "receivedCommand: {}", receivedCommand)
end

rule "Lightshow Interrupt"
when
	Member of tgLSinterrupt received command
then
	val String bulbGroupName = triggeringItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("ig") ]
	val GroupItem bulbGroup = ScriptServiceUtil.getItemRegistry.getItem(bulbGroupName) as GroupItem
	val StringItem lightshowItem = bulbGroup.members.findFirst[ a | a.tags.contains("Control") && a.tags.contains("DynamicScene")]
	lightshowItem.sendCommand("Normal")
end

rule "Set default values"
when
	Time cron "0 0 * * * ?"
	or Time cron "0 * * * * ?"
	or System started
then {
	var items = ScriptServiceUtil.getItemRegistry.getItemsByTag("DynamicScene")
	items.forEach[ GenericItem item |
		if(item.state == NULL || item.state == UNDEF){
			item.sendCommand("Normal")
		}
	]
	
	items = ScriptServiceUtil.getItemRegistry.getItemsByTag("DynamicSpeed")
	items.forEach[ GenericItem item |
		if(item.state == NULL || item.state == UNDEF){
			item.sendCommand(50)
		}
	]
}
end
