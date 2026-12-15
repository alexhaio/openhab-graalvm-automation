Group  		igBueroAlexLight        			"Büro Alex"   		             					(sgOfficeAlex)["Lightbulb", "Group"]								
Color		BueroAlex_Farbe						"Farbe"						<ColorLight>			(igBueroAlexLight,sgOfficeAlex,tgLSchange)["Control", "Light"]						{ autoupdate="false", channel="mqtt:topic:myMosquitto:HueBulbOfficeAlex:color", alexa="Color" }
Dimmer		BueroAlex_Farbtemperatur			"Farbtemperatur"			<ColorLight>			(igBueroAlexLight,tgLSinterrupt,sgOfficeAlex)["Control", "ColorTemperature"]		{ autoupdate="false", channel="mqtt:topic:myMosquitto:HueBulbOfficeAlex:color_temperature", alexa="ColorTemperature" }
Dimmer		BueroAlex_Helligkeit				"Licht"						<DimmableLight>			(igBueroAlexLight,tgLSinterrupt,sgOfficeAlex)["Control", "Brightness"]				{ autoupdate="false", channel="mqtt:topic:myMosquitto:HueBulbOfficeAlex:brightness", alexa="Brightness,PowerState" }
String		BueroAlex_Lightshow					"Lightshow"											(igBueroAlexLight,tgLightshow,sgOfficeAlex)["Control", "DynamicScene"]				{ alexa="Mode" [capabilityNames="@Setting.Mode",supportedModes="Normal,Kerzenlicht,Polarlicht,Farbwechsel,Zufallsfarben,Gewitter,TV-Simulation"] }
Dimmer		BueroAlex_LightshowSpeed			"Geschwindigkeit"									(igBueroAlexLight,sgOfficeAlex)["Control", "DynamicSpeed"]							{ alexa="RangeValue" [capabilityNames="Geschwindigkeit,Speed", supportedRange="0:100:10", presets="10=@Value.Low:@Value.Minimum,50=@Value.Medium:Normal,100=@Value.High:@Value.Maximum"] }
String		BueroAlex_Interface					"Interface"											(igBueroAlexLight)["Control", "Interface"]											{ channel="mqtt:topic:myMosquitto:HueBulbOfficeAlex:interface" }

String		x001788010b9b7b15_Interface		(igBueroAlexLight)["Lightbulb", "Entity"]							{ channel="mqtt:topic:myMosquitto:0x001788010b9b7b15:interface" }
String		x001788010b9b7c33_Interface		(igBueroAlexLight)["Lightbulb", "Entity"]							{ channel="mqtt:topic:myMosquitto:0x001788010b9b7c33:interface" }
String		x0017880104370a3d_Interface		(igBueroAlexLight)["Lightbulb", "Entity"]							{ channel="mqtt:topic:myMosquitto:0x0017880104370a3d:interface" }
