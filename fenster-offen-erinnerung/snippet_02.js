Group:Number:COUNT(OPEN)	igWindowSensor_OfficeAlex			"Fenster Büro Alex [%s]"	<Window>		(sgOfficeAlex)["Window"]
Contact						WindowSensor_OfficeAlex_contact		"Kontakt [%s]" 								(fgPersist,igWindowSensor_OfficeAlex,fgIntrusion,tgWindow)["OpenState","Opening"]	{ channel="mqtt:topic:myMosquitto:WindowSensor_OfficeAlex:contact" }
Number:Dimensionless		WindowSensor_OfficeAlex_battery		"Batterie [%.1f %%]" 		<Battery>		(igWindowSensor_OfficeAlex)["Battery","Measurement","Energy"]						{ channel="mqtt:topic:myMosquitto:WindowSensor_OfficeAlex:battery" }
