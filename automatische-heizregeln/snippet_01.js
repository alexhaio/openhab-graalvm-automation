//functional Groups
Group 						fgPersist							// for Items to preserve their history
Group:Number:COUNT(OPEN)	fgIntrusion		"Intrusion [%s]"	// All window- and doorsensors

Group						fgRadiatorBoost						// Radiator Boost
Group:DateTime:EARLIEST		fgFaultDetection					// Fault or disturbance detection for wireless connections (as "last seen")

//trigger groups
Group		tgHeatingEvents			// events, that will change temperature to a custom setpoint like a calendar evenent
Group		tgWindow				// Window- or door contact sensors
Group		tgMotionDetection		// PIR Sensors
Group		tgHausAus				// a special button to tell my home, that I will go to sleep now
Group		tgWatchdogEvents		// alarm system events
Group		tgLightshow				// dynamic scene picker
Group		tgLSchange				// dynamic scene influencer
Group		tgLSinterrupt			// dynamic scene interruptor
Group		tgWarnOnLimit			// Gas- and Rad-Sensors for warning
Group		tgCalc					// Item triggers a calculations for another Item (like Temperature or Humidity for Dewpoint)



// Semantic Groups
Group sgWacholderweg "Zuhause" 													["Location"]
	Group sgIndoor "Indoor" 															["Indoor"]
		Group sgHouse "Haus" 						<group> 		(sgIndoor) 			["House"] 		{ alexa="Other" }
			Group sgGroundFloor "EG" 				<groundfloor> 	(sgHouse) 			["GroundFloor"]
				Group sgBedroom "Schlafzimmer" 		<bedroom> 		(sgGroundFloor) 	["Bedroom"] 	{ alexa="Other" }
				Group sgCorridorEG "Flur"	 		<corridor> 		(sgGroundFloor) 	["Corridor"]	{ alexa="Other" }
				Group sgKitchen "Küche" 			<kitchen> 		(sgGroundFloor) 	["Kitchen"] 	{ alexa="Other" }
				Group sgBathroom "Bad" 				<bath> 			(sgGroundFloor) 	["Bathroom"] 	{ alexa="Other" }
				Group sgLivingRoom "Wohnzimmer" 					(sgGroundFloor) 	["LivingRoom"] 	{ alexa="Other" }
			Group sgCellar "Keller" 				<cellar> 		(sgHouse) 			["Cellar"] 		{ alexa="Other" }
				Group sgCorridorCellar "Flur Keller" <corridor> 	(sgCellar) 			["Corridor"]
				Group sgGarage "Garage" 			<garagedoor> 	(sgCellar) 			["Garage"] 		
	Group sgOutdoor "Outdoor" ["Outdoor"]
				Group sgEnvironment "Draussen" 		<flow> 			(sgOutdoor) 		["Garden"] 		{ alexa="Other" }
				Group sgGarden "Garten" 			<garden> 		(sgOutdoor) 		["Garden"]
				Group sgTerrace "Terrasse" 			<terrace> 		(sgOutdoor) 		["Terrace"] 	{ alexa="Other" }
