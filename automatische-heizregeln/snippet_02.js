Group:Switch:COUNT(ON)		igCalHeatingWohnzimmer							"Heizprofil Wohnzimmer"				(sgLivingRoom)["WebService"]
Switch				KalenderHeizprofilWohnzimmer_CurrentEventPresence		"Current Event Presence"			(igCalHeatingWohnzimmer)											{ channel="icalendar:calendar:Wohnzimmer:current_presence" }
Number:Temperature	KalenderHeizprofilWohnzimmer_CurrentEventTitle			"Current Event Title [%.1f °C]"		(igCalHeatingWohnzimmer,tgHeatingEvents)["Setpoint","Temperature"]	{ channel="icalendar:calendar:Wohnzimmer:current_title" }
DateTime			KalenderHeizprofilWohnzimmer_CurrentEventStart			"Current Event Start"				(igCalHeatingWohnzimmer,tgHeatingEvents)["Status","Timestamp"]		{ channel="icalendar:calendar:Wohnzimmer:current_start" }
DateTime			KalenderHeizprofilWohnzimmer_CurrentEventEnd			"Current Event End"					(igCalHeatingWohnzimmer)											{ channel="icalendar:calendar:Wohnzimmer:current_end" }

Group:Switch:COUNT(ON)		igCalHeatingBedroom								"Heizprofil Schlafzimmer"			(sgBedroom)["WebService"]
Switch				KalenderHeizprofilSchlafzimmer_CurrentEventPresence		"Current Event Presence"			(igCalHeatingBedroom)												{ channel="icalendar:calendar:Schlafzimmer:current_presence" }
Number:Temperature	KalenderHeizprofilSchlafzimmer_CurrentEventTitle		"Current Event Title [%.1f °C]"		(igCalHeatingBedroom,tgHeatingEvents)["Setpoint","Temperature"]		{ channel="icalendar:calendar:Schlafzimmer:current_title" }
DateTime			KalenderHeizprofilSchlafzimmer_CurrentEventStart		"Current Event Start"				(igCalHeatingBedroom,tgHeatingEvents)["Status","Timestamp"]			{ channel="icalendar:calendar:Schlafzimmer:current_start" }
DateTime			KalenderHeizprofilSchlafzimmer_CurrentEventEnd			"Current Event End"					(igCalHeatingBedroom)												{ channel="icalendar:calendar:Schlafzimmer:current_end" }

// ... eventually more calendars like these ...
