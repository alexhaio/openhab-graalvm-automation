rule "Taupunkt Luefter Steuerung"
when
    Time cron "0 */5 * * * ?"
then
    if (WetterstationDewPoint.state != NULL && Keller_DewPoint.state != NULL) {
        val Number dewOut = (WetterstationDewPoint.state as Number).floatValue
        val Number dewIn  = (Keller_DewPoint.state as Number).floatValue
        val Number diff   = dewIn - dewOut

        if (diff >= 2.0 && Keller_Luefter_Switch.state != ON) {
            Keller_Luefter_Switch.sendCommand(ON)
        } else if (diff <= 0.8 && Keller_Luefter_Switch.state == ON) {
            Keller_Luefter_Switch.sendCommand(OFF)
        }
    }
end
