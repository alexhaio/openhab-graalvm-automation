Thing mqtt:topic:myMosquitto:HueBulbOfficeAlex					"Büro Alex Licht"	(mqtt:broker:myMosquitto)	@ "Büro Alex"	{
		Channels:
			Type switch : switch				[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", transformationPattern="REGEX:(.*state.*(ON|OFF).*)∩JSONPATH:$.state", transformationPatternOut="SCRIPT:js:switch2zigbee2mqtt.script"]
			Type dimmer : brightness			[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", min=0, max=100, step=1, transformationPatternOut="SCRIPT:js:openhabDimmer2zigbeebridge.script", transformationPattern="SCRIPT:js:hueWhiteDimmer2openhab.script" ]
			Type dimmer : color_temperature		[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", min=0, max=100, step=1, transformationPatternOut="SCRIPT:js:openhabColorTemperature2zigbeebridge.script", transformationPattern="SCRIPT:js:hueWhiteAndColorTemperature2openhab.script" ]
			Type color  : color					[ stateTopic="+/+/officeAlex/+/lightBulb/group", commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", transformationPatternOut="SCRIPT:js:openhabColor2zigbeebridge.script", transformationPattern="SCRIPT:js:hueWhiteAndColorColor2openhab.script" ]
			Type string : interface				[ commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/group/set", transformationPatternOut="SCRIPT:js:openhabJSON2zigbeebridgeHueInterface.script" ]
    }

Thing mqtt:topic:myMosquitto:0x0017880XXXXXXXX					"Büro Alex Licht 1"	(mqtt:broker:myMosquitto)	@ "Büro Alex"	{
	Channels:
		Type string : interface				[ commandTopic="zigbee2mqtt/ug/officeAlex/undef/lightBulb/Hue/WC/E27/0x0017880XXXXXXXX/set", transformationPatternOut="SCRIPT:js:openhabJSON2zigbeebridgeHueInterface.script" ]
}
