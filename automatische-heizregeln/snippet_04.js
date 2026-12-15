Group					igSmartButton1				"Haus-Aus-Knopf"								(sgBedroom)["RemoteControl"]
String					SmartButton1_DimmerSwitch													(igSmartButton1,tgHausAus)["Status"]				{ channel="mqtt:topic:myMosquitto:SmartButton1:action" } //on, off, skip_backward, skip_forward, press, hold, release
Number:Dimensionless	SmartButton1_Battery		"Batterie [%.1f %%]"	<Battery>				(igSmartButton1)["Battery","Measurement","Energy"]	{ channel="mqtt:topic:myMosquitto:SmartButton1:battery" }
Switch					SmartButton1_manual			"Haus"											(igSmartButton1,tgHausAus)["Switch"]				{ expire="2s,state=ON", alexa="Switch" }
