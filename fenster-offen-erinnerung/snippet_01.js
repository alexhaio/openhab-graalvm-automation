Thing mqtt:topic:myMosquitto:WindowSensor_OfficeAlex		"Fenster Alex"	(mqtt:broker:myMosquitto) @ "Büro Alex"	{
	Channels:
		Type contact	: contact		[ stateTopic="+/+/+/+/doorWindowSensor/+/+/0x00124b002513eb6a" , transformationPattern="REGEX:(.*contact.*)∩JSONPATH:$.contact", on="false", off="true" ]
		Type number		: battery		[ stateTopic="+/+/+/+/doorWindowSensor/+/+/0x00124b002513eb6a" , transformationPattern="REGEX:(.*battery[^_].*)∩JSONPATH:$.battery" ]
}
