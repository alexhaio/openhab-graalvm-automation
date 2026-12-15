Bridge mqtt:broker:myMosquitto "Mosquitto" [ host="XXXX", port=1883, secure=false, clientID="XXXX", username="XXXX", password="XXXX" ] {
}

	Thing mqtt:topic:myMosquitto:HueBulbOfficeAlex					"Büro Alex Licht"	(mqtt:broker:myMosquitto)	@ "Büro Alex"	{
		Channels:
			Type switch : switch				[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", transformationPattern="REGEX:(.*state.*(ON|OFF).*)∩JSONPATH:$.state", transformationPatternOut="JS:switch2zigbee2mqtt.js"]
			Type dimmer : brightness			[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", min=0, max=100, step=1, transformationPatternOut="JS:openhabDimmer2zigbeebridge.js", transformationPattern="JS:hueWhiteDimmer2openhab.js" ]
			Type dimmer : color_temperature		[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", min=0, max=100, step=1, transformationPatternOut="JS:openhabColorTemperature2zigbeebridge.js", transformationPattern="JS:hueWhiteAndColorTemperature2openhab.js" ]
			Type color  : color					[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", transformationPatternOut="JS:openhabColor2zigbeebridge.js", transformationPattern="JS:hueWhiteAndColorColor2openhab.js" ]
			Type string : interface				[ commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", transformationPatternOut="JS:openhabJSON2zigbeebridgeHueInterface.js" ]
    }
	
Thing mqtt:topic:myMosquitto:0x00178801XXXXXXXX					"Büro Alex Licht 1"	(mqtt:broker:myMosquitto)	@ "Büro Alex"	{
	Channels:
		Type string : interface				[ commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/Hue/WC/E27/0x0017880XXXXXXXX/set", transformationPatternOut="JS:openhabJSON2zigbeebridgeHueInterface.js" ]
}

Thing mqtt:topic:myMosquitto:0x0017880XXXXXXXX					"Büro Alex Licht 2"	(mqtt:broker:myMosquitto)	@ "Büro Alex"	{
	Channels:
		Type string : interface				[ commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/Hue/WC/E27/0x0017880XXXXXXXX/set", transformationPatternOut="JS:openhabJSON2zigbeebridgeHueInterface.js" ]
}

Thing mqtt:topic:myMosquitto:0x0017880XXXXXXXX					"Büro Alex Licht 3"	(mqtt:broker:myMosquitto)	@ "Büro Alex"	{
	Channels:
		Type string : interface				[ commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/Hue/WC/E27/0x0017880XXXXXXXX/set", transformationPatternOut="JS:openhabJSON2zigbeebridgeHueInterface.js" ]
}
