Group                   igNoah              "Batterie Noah 2000"        (sgEnvironment)["SolarBattery"]

Number:Power            Noah_output_w       "Output [%.0f W]"           <energy>      (fgPersist,igNoah,siPowerUsed)["Measurement","Power"]                  { channel="mqtt:topic:myMosquitto:Noah2000:out_power" }
Number:Power            Noah_solar_w        "Input [%.0f W]"            <energy>      (fgPersist,igNoah,siSolarPower,fgStopDetection)["Measurement","Power"] { channel="mqtt:topic:myMosquitto:Noah2000:pv_tot_power" }
Number:Power            Noah_charge_w       "Laden [%.0f W]"            <energy>      (igNoah)                                                               { channel="mqtt:topic:myMosquitto:Noah2000:charging_discharging" }
Number                  Noah_soc            "Ladestand [%.0f %%]"       <battery>     (igNoah,siBattery)["Measurement","ChargingLevel"]                      { channel="mqtt:topic:myMosquitto:Noah2000:tot_bat_soc_pct" }
Number                  Noah_soc_min        "Ladest. Min. [%.0f %%]"    <battery>     (igNoah)["Measurement","ChargingLevelMin"]                             { channel="mqtt:topic:myMosquitto:Noah2000:discharge_limit" }
Number                  Noah_soc_max        "Ladest. Max. [%.0f %%]"    <battery>     (igNoah)["Measurement","ChargingLevelMax"]                             { channel="mqtt:topic:myMosquitto:Noah2000:charge_limit" }

Number:Temperature      Noah_BAT1_temp      "Temp. Bat1 [%.1f °C]"      <Temperature> (igNoah)                                                               { channel="mqtt:topic:myMosquitto:Noah2000:bat1_temp" }
Number:Temperature      Noah_BAT2_temp      "Temp. Bat2 [%.1f °C]"      <Temperature> (igNoah)                                                               { channel="mqtt:topic:myMosquitto:Noah2000:bat2_temp" }
