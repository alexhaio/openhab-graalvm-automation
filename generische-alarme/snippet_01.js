//Beispiel anhand von Wetterdaten
Number:Temperature		OpenWeatherMapWetterinformationen_Current_Aussentemperatur							"Aussentemperatur"				(fgPersist,igOWMCurrentHEF,tgWarnOnLimit,tgCalc)["Measurement","Temperature"]	{ channel="openweathermap:weather-and-forecast:api:hef:current#temperature" }
Number:Pressure			OpenWeatherMapWetterinformationen_Current_Luftdruck									"Luftdruck"						(fgPersist,igOWMCurrentHEF,tgWarnOnLimit)["Measurement","Pressure"]			{ channel="openweathermap:weather-and-forecast:api:hef:current#pressure" }
Number:Dimensionless	OpenWeatherMapWetterinformationen_Current_Luftfeuchtigkeit							"Luftfeuchtigkeit"				(fgPersist,igOWMCurrentHEF,tgWarnOnLimit,tgCalc)["Measurement","Humidity"]		{ channel="openweathermap:weather-and-forecast:api:hef:current#humidity" }
Number:Speed			OpenWeatherMapWetterinformationen_Current_Windgeschwindigkeit						"Windgeschwindigkeit"			(fgPersist,igOWMCurrentHEF,tgWarnOnLimit)["Measurement","Wind"]				{ channel="openweathermap:weather-and-forecast:api:hef:current#wind-speed" }
Number:Length			OpenWeatherMapWetterinformationen_Current_Regen										"Regen"							(fgPersist,igOWMCurrentHEF,tgWarnOnLimit)["Measurement","Rain"]				{ channel="openweathermap:weather-and-forecast:api:hef:current#rain" }
Number:Temperature		OpenWeatherMapWetterinformationen_Current_Taupunkt									"Taupunkt [%.2f °C]"			(fgPersist,igOWMCurrentHEF,tgWarnOnLimit)["Calculation","Dewpoint"]			//complex transformaion via rule

//Beispiel anhand von eigenen Messwerten
Number:Dimensionless	Arduino52_MQ2_CO		"CO [%.2f ppm]" 					<smoke>			(fgPersist,igArduino52,tgWarnOnLimit)["Measurement","CO"]									//complex transformation via rule
Number:Temperature		Arduino52_Temp			"Temperatur (52) [%.2f °C]" 		<temperature>	(fgPersist,igArduino52,igThermostatBueroAlex,sgOfficeAlex,tgWarnOnLimit)["Measurement","Temperature"]	{ alexa="CurrentTemperature", channel="mqtt:topic:myMosquitto:Arduino_52:temperature_C" }
Number:Temperature		Arduino52_DewPoint		"Taupukt [%.2f °C]"					<rain>			(fgPersist,igArduino52,sgOfficeAlex,tgWarnOnLimit)["Measurement","Dewpoint"]				{ channel="mqtt:topic:myMosquitto:Arduino_52:dew_point" }
Number:Pressure			Arduino52_Druck_hPa		"Luftdruck (52) [%.2f hPa]" 		<pressure>		(fgPersist,igArduino52,tgWarnOnLimit)["Measurement","Pressure"]							{ channel="mqtt:topic:myMosquitto:Arduino_52:air_pressure_hPa" }
Number:Dimensionless	Arduino52_LFeuch		"Luftfeuchte [%.2f %%]" 			<humidity>		(fgPersist,igArduino52,tgWarnOnLimit,sgOfficeAlex)["Measurement","Humidity"]{ alexa="RangeValue" [capabilityNames="Luftfeuchte,@Setting.Humidity", supportedRange="0:100:1", nonControllable=true], channel="mqtt:topic:myMosquitto:Arduino_52:humidity" }
Number:RadiationDoseEffective	Arduino52_Rad_mmSvph	"Rad [%.8f μSv]"			 				(fgPersist,igArduino52,tgWarnOnLimit)["Measurement","Radiation","mmSvph"]	{ channel="mqtt:topic:myMosquitto:Arduino_52:rad_mmSvph" }
Number:RadiationDoseEffective	Arduino52_Rad_mSvpy_Y	"Rad (calc) [%.3f mSv]"			 			(fgPersist,igArduino52,tgWarnOnLimit)["Measurement","Radiation","mSvpa"]
Number:RadiationDoseEffective	Arduino52_Rad_mSvpy_m	"Rad (calc) [%.3f mSv]"			 			(fgPersist,igArduino52,tgWarnOnLimit)["Measurement","Radiation","mSvpm"]
