Group:Number:COUNT(OPEN)	igWindowSensor_LivingRoom			"Fenster Wohnzimmer [%s]"	<Window>		(sgLivingRoom)["Window"]
Contact						WindowSensor_LivingRoom_contact		"Kontakt [%s]" 								(fgPersist,igWindowSensor_LivingRoom,fgIntrusion,tgWindow)["OpenState","Opening"]	{ channel="mqtt:topic:myMosquitto:WindowSensor_LivingRoom:contact" }
Number:Dimensionless		WindowSensor_LivingRoom_battery		"Batterie [%.1f %%]" 		<Battery>		(igWindowSensor_LivingRoom)["Battery","Measurement","Energy"]						{ channel="mqtt:topic:myMosquitto:WindowSensor_LivingRoom:battery" }

// ... eventually more sensors like these ...
