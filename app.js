/* =====================================================================
   THE DISAPPEARING PLAYOFF ENFORCER
   NHL playoff fights, 2021-22 through 2025-26.

   Sections
     1. DATA            real data, generated from the project spreadsheets
     2. HELPERS         formatting, tooltip, trading card reveal, shared team filter
     3. VIEWS           one builder per chart (D3)
     4. SCROLL ENGINE   IntersectionObserver that swaps views as steps scroll
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. DATA
   seasons : fights listed by HockeyFights.com vs fights itemized here
   fights  : one record per fight (per = period, sec = seconds elapsed)
   skaters : every skater with 5+ playoff games in the window
             (gp, toi = minutes per game, pim, pts, f = fights, teams)
   enforcers: the four players named in the "mirage" step
   --------------------------------------------------------------------- */
const DATA = {"seasons":[{"s":"2021-22","listed":9,"itemized":9},{"s":"2022-23","listed":13,"itemized":13},{"s":"2023-24","listed":4,"itemized":4},{"s":"2024-25","listed":2,"itemized":2},{"s":"2025-26","listed":4,"itemized":4}],"fights":[{"id":"n265400","s":"2021-22","date":"2022-05-02","per":3,"t":"10:09","sec":609,"p1":"Jan Rutta","t1":"TBL","p2":"Morgan Rielly","t2":"TOR","w":"Morgan Rielly","pct":0.78,"rt":4.46,"v":35,"url":"https://www.hockeyfights.com/fights/n265400","c1":"2021-22_TBL_Jan-Rutta","c2":"2021-22_TOR_Morgan-Rielly","home":"TOR","away":"TBL","zone":"defensive","ins":"Jan Rutta","dur":10,"rnd":"Round 1","gm":"Game 1","poss":"TBL","brawl":true,"gw":"TOR"},{"id":"n265403","s":"2021-22","date":"2022-05-03","per":1,"t":"20:00","sec":1200,"p1":"Michael Raffl","t1":"DAL","p2":"Matthew Tkachuk","t2":"CGY","w":"Michael Raffl","pct":0.97,"rt":6.09,"v":68,"url":"https://www.hockeyfights.com/fights/n265403","c1":"2021-22_DAL_Michael-Raffl","c2":"2021-22_CGY_Matthew-Tkachuk","home":"CGY","away":"DAL","zone":"neutral","ins":"Matthew Tkachuck","dur":15,"rnd":"Round 1","gm":"Game 1","poss":"CGY","brawl":true,"gw":"CGY"},{"id":"n265404","s":"2021-22","date":"2022-05-03","per":1,"t":"20:00","sec":1200,"p1":"John Klingberg","t1":"DAL","p2":"Rasmus Andersson","t2":"CGY","w":"Rasmus Andersson","pct":0.89,"rt":3.91,"v":34,"url":"https://www.hockeyfights.com/fights/n265404","c1":"2021-22_DAL_John-Klingberg","c2":"2021-22_CGY_Rasmus-Andersson","home":"CGY","away":"DAL","zone":"neutral","ins":"John Klingberg","dur":26,"rnd":"Round 1","gm":"Game 1","poss":"CGY","brawl":true,"gw":"CGY"},{"id":"n265410","s":"2021-22","date":"2022-05-07","per":1,"t":"1:22","sec":82,"p1":"Matthew Tkachuk","t1":"CGY","p2":"John Klingberg","t2":"DAL","w":"Matthew Tkachuk","pct":0.66,"rt":3.09,"v":29,"url":"https://www.hockeyfights.com/fights/n265410","c1":"2021-22_CGY_Matthew-Tkachuk","c2":"2021-22_DAL_John-Klingberg","home":"DAL","away":"CGY","zone":"defensive","ins":"John Klingberg","dur":12,"rnd":"Round 1","gm":"Game 3","poss":"CGY","brawl":false,"gw":"DAL"},{"id":"n265416","s":"2021-22","date":"2022-05-11","per":3,"t":"19:46","sec":1186,"p1":"Anthony Mantha","t1":"WSH","p2":"Aaron Ekblad","t2":"FLA","w":"Anthony Mantha","pct":0.88,"rt":4.09,"v":31,"url":"https://www.hockeyfights.com/fights/n265416","c1":"2021-22_WSH_Anthony-Mantha","c2":"2021-22_FLA_Aaron-Ekblad","home":"FLA","away":"WSH","zone":"defensive","ins":"Aaron Ekblad","dur":15,"rnd":"Round 1","gm":"Game 5","poss":"WSH","brawl":false,"gw":"FLA"},{"id":"n265426","s":"2021-22","date":"2022-05-24","per":1,"t":"11:38","sec":698,"p1":"Steven Lorentz","t1":"CAR","p2":"Jacob Trouba","t2":"NYR","w":"Jacob Trouba","pct":0.87,"rt":4.32,"v":37,"url":"https://www.hockeyfights.com/fights/n265426","c1":"2021-22_CAR_Steven-Lorentz","c2":"2021-22_NYR_Jacob-Trouba","home":"NYR","away":"CAR","zone":"neutral","ins":"Steven Lorentz","dur":19,"rnd":"Round 2","gm":"Game 4","poss":"NYR","brawl":false,"gw":"NYR"},{"id":"n265432","s":"2021-22","date":"2022-06-07","per":2,"t":"11:23","sec":683,"p1":"Frank Vatrano","t1":"NYR","p2":"Brandon Hagel","t2":"TBL","w":"Brandon Hagel","pct":0.48,"rt":5.33,"v":58,"url":"https://www.hockeyfights.com/fights/n265432","c1":"2021-22_NYR_Frank-Vatrano","c2":"2021-22_TBL_Brandon-Hagel","home":"TBL","away":"NYR","zone":"defensive","ins":"Brandon Hagel","dur":19,"rnd":"Conference Finals","gm":"Game 4","poss":"NYR","brawl":false,"gw":"TBL"},{"id":"n265434","s":"2021-22","date":"2022-06-09","per":3,"t":"20:00","sec":1200,"p1":"Steven Stamkos","t1":"TBL","p2":"Alexis Lafrenière","t2":"NYR","w":"Steven Stamkos","pct":0.81,"rt":4.9,"v":44,"url":"https://www.hockeyfights.com/fights/n265434","c1":"2021-22_TBL_Steven-Stamkos","c2":"2021-22_NYR_Alexis-Lafreniere","home":"NYR","away":"TBL","zone":"defensive","ins":"Alexis Lafrenière","dur":45,"rnd":"Conference Finals","gm":"Game 5","poss":"TBL","brawl":true,"gw":"Col","gwx":"TBL"},{"id":"n265438","s":"2021-22","date":"2022-06-20","per":3,"t":"17:48","sec":1068,"p1":"Logan O'Connor","t1":"COL","p2":"Ross Colton","t2":"TBL","w":"Logan O'Connor","pct":0.62,"rt":6.22,"v":54,"url":"https://www.hockeyfights.com/fights/n265438","c1":"2021-22_COL_Logan-O-Connor","c2":"2021-22_TBL_Ross-Colton","home":"TBL","away":"COL","zone":"offensive","ins":"Logan O'Connor","dur":30,"rnd":"Final","gm":"Game 3","poss":"TBL","brawl":true,"gw":"COL"},{"id":"n267505","s":"2022-23","date":"2023-04-20","per":1,"t":"3:02","sec":182,"p1":"Zach Bogosian","t1":"TBL","p2":"Mark Giordano","t2":"TOR","w":"Mark Giordano","pct":0.82,"rt":4.43,"v":73,"url":"https://www.hockeyfights.com/fights/n267505","c1":"2022-23_TBL_Zach-Bogosian","c2":"2022-23_TOR_Mark-Giordano","home":"TOR","away":"TBL","zone":"defensive","ins":"Zach Bogosian","dur":12,"rnd":"Round 1","gm":"Game 2","poss":"TBL","brawl":true,"gw":"TOR"},{"id":"n267506","s":"2022-23","date":"2023-04-20","per":3,"t":"8:43","sec":523,"p1":"Tanner Jeannot","t1":"TBL","p2":"Luke Schenn","t2":"TOR","w":"Tanner Jeannot","pct":0.42,"rt":7.64,"v":196,"url":"https://www.hockeyfights.com/fights/n267506","c1":"2022-23_TBL_Tanner-Jeannot","c2":"2022-23_TOR_Luke-Schenn","home":"TOR","away":"TBL","zone":"defensive","ins":"Tanner Jeannot","dur":30,"rnd":"Round 1","gm":"Game 2","poss":"TBL","brawl":false,"gw":"TOR"},{"id":"n267507","s":"2022-23","date":"2023-04-20","per":3,"t":"13:03","sec":783,"p1":"Corey Perry","t1":"TBL","p2":"Justin Holl","t2":"TOR","w":"Corey Perry","pct":0.85,"rt":3.48,"v":50,"url":"https://www.hockeyfights.com/fights/n267507","c1":"2022-23_TBL_Corey-Perry","c2":"2022-23_TOR_Justin-Holl","home":"TOR","away":"TBL","zone":"offensive","ins":"Justin Holl","dur":12,"rnd":"Round 1","gm":"Game 2","poss":"TBL","brawl":true,"gw":"TOR"},{"id":"n267508","s":"2022-23","date":"2023-04-20","per":3,"t":"13:20","sec":800,"p1":"Braden Schneider","t1":"NYR","p2":"Michael McLeod","t2":"NJD","w":"Braden Schneider","pct":0.66,"rt":6.47,"v":78,"url":"https://www.hockeyfights.com/fights/n267508","c1":"2022-23_NYR_Braden-Schneider","c2":"2022-23_NJD_Michael-McLeod","home":"NJD","away":"NYR","zone":"offensive","ins":"Michael McLeod","dur":34,"rnd":"Round 1","gm":"Game 2","poss":"NJD","brawl":false,"gw":"NYR"},{"id":"n267511","s":"2022-23","date":"2023-04-22","per":3,"t":"5:04","sec":304,"p1":"Ryan O'Reilly","t1":"TOR","p2":"Nikita Kucherov","t2":"TBL","w":"Nikita Kucherov","pct":0.47,"rt":3.69,"v":21,"url":"https://www.hockeyfights.com/fights/n267511","c1":"2022-23_TOR_Ryan-O-Reilly","c2":"2022-23_TBL_Nikita-Kucherov","home":"TBL","away":"TOR","zone":"offensive","ins":"Ryan O’Reilly","dur":15,"rnd":"Round 1","gm":"Game 3","poss":"TBL","brawl":true,"gw":"TOR"},{"id":"n267510","s":"2022-23","date":"2023-04-22","per":3,"t":"5:04","sec":304,"p1":"Auston Matthews","t1":"TOR","p2":"Steven Stamkos","t2":"TBL","w":"Steven Stamkos","pct":0.75,"rt":4.02,"v":79,"url":"https://www.hockeyfights.com/fights/n267510","c1":"2022-23_TOR_Auston-Matthews","c2":"2022-23_TBL_Steven-Stamkos","home":"TBL","away":"TOR","zone":"offensive","ins":"Steven Stamkos","dur":10,"rnd":"Round 1","gm":"Game 3","poss":"TBL","brawl":true,"gw":"TOR"},{"id":"n267509","s":"2022-23","date":"2023-04-22","per":1,"t":"0:49","sec":49,"p1":"Keegan Kolesar","t1":"VGK","p2":"Brenden Dillon","t2":"WPG","w":"Brenden Dillon","pct":0.57,"rt":5.7,"v":31,"url":"https://www.hockeyfights.com/fights/n267509","c1":"2022-23_VGK_Keegan-Kolesar","c2":"2022-23_WPG_Brenden-Dillon","home":"WPG","away":"VGK","zone":"defensive","ins":"Brenden Dillon","dur":31,"rnd":"Round 1","gm":"Game 3","poss":"VGK","brawl":false,"gw":"VGK"},{"id":"n267512","s":"2022-23","date":"2023-04-23","per":3,"t":"16:49","sec":1009,"p1":"Derek Forbort","t1":"BOS","p2":"Brandon Montour","t2":"FLA","w":"Derek Forbort","pct":0.38,"rt":3.05,"v":22,"url":"https://www.hockeyfights.com/fights/n267512","c1":"2022-23_BOS_Derek-Forbort","c2":"2022-23_FLA_Brandon-Montour","home":"FLA","away":"BOS","zone":"offensive","ins":"Brandon Montour","dur":15,"rnd":"Round 1","gm":"Game 4","poss":"FLA","brawl":true,"gw":"BOS"},{"id":"n267513","s":"2022-23","date":"2023-04-27","per":2,"t":"12:04","sec":724,"p1":"Barclay Goodrow","t1":"NYR","p2":"Kevin Bahl","t2":"NJD","w":"Kevin Bahl","pct":0.44,"rt":4.02,"v":34,"url":"https://www.hockeyfights.com/fights/n267513","c1":"2022-23_NYR_Barclay-Goodrow","c2":"2022-23_NJD_Kevin-Bahl","home":"NJD","away":"NYR","zone":"defensive","ins":"Kevin Bahl","dur":30,"rnd":"Round 1","gm":"Game 5","poss":"NJD","brawl":false,"gw":"NJD"},{"id":"n267523","s":"2022-23","date":"2023-05-06","per":3,"t":"19:36","sec":1176,"p1":"Klim Kostin","t1":"EDM","p2":"Zach Whitecloud","t2":"VGK","w":"Klim Kostin","pct":0.59,"rt":3.09,"v":15,"url":"https://www.hockeyfights.com/fights/n267523","c1":"2022-23_EDM_Klim-Kostin","c2":"2022-23_VGK_Zach-Whitecloud","home":"VGK","away":"EDM","zone":"defensive","ins":"Klim Kostin","dur":26,"rnd":"Round 2","gm":"Game 2","poss":"EDM","brawl":true,"gw":"EDM"},{"id":"n267522","s":"2022-23","date":"2023-05-06","per":3,"t":"17:42","sec":1062,"p1":"Brett Kulak","t1":"EDM","p2":"Brett Howden","t2":"VGK","w":"Brett Kulak","pct":0.31,"rt":2.38,"v":13,"url":"https://www.hockeyfights.com/fights/n267522","c1":"2022-23_EDM_Brett-Kulak","c2":"2022-23_VGK_Brett-Howden","home":"VGK","away":"EDM","zone":"neutral","ins":"Brett Howden","dur":11,"rnd":"Round 2","gm":"Game 2","poss":"EDM","brawl":false,"gw":"EDM"},{"id":"n267524","s":"2022-23","date":"2023-05-07","per":3,"t":"7:13","sec":433,"p1":"Stefan Noesen","t1":"CAR","p2":"Erik Haula","t2":"NJD","w":"Stefan Noesen","pct":0.85,"rt":5.08,"v":57,"url":"https://www.hockeyfights.com/fights/n267524","c1":"2022-23_CAR_Stefan-Noesen","c2":"2022-23_NJD_Erik-Haula","home":"NJD","away":"CAR","zone":"offensive","ins":"Erik Haula","dur":26,"rnd":"Round 2","gm":"Game 3","poss":"NJD","brawl":false,"gw":"NJD"},{"id":"n267560","s":"2022-23","date":"2023-05-10","per":3,"t":"19:10","sec":1150,"p1":"Nicolas Hague","t1":"VGK","p2":"Darnell Nurse","t2":"EDM","w":"Nicolas Hague","pct":0.45,"rt":7.36,"v":126,"url":"https://www.hockeyfights.com/fights/n267560","c1":"2022-23_VGK_Nicolas-Hague","c2":"2022-23_EDM_Darnell-Nurse","home":"EDM","away":"VGK","zone":"offensive","ins":"Darnell Nurse","dur":35,"rnd":"Round 2","gm":"Game 3","poss":"EDM","brawl":false,"gw":"VGK"},{"id":"n269559","s":"2023-24","date":"2024-04-22","per":1,"t":"13:23","sec":803,"p1":"Kyle MacLean","t1":"NYI","p2":"Stefan Noesen","t2":"CAR","w":"Stefan Noesen","pct":0.62,"rt":5.15,"v":26,"url":"https://www.hockeyfights.com/fights/n269559","c1":"2023-24_NYI_Kyle-MacLean","c2":"2023-24_CAR_Stefan-Noesen","home":"CAR","away":"NYI","zone":"defensive","ins":"Stefan Noesen","dur":30,"rnd":"Round 1","gm":"Game 2","poss":"CAR","brawl":false,"gw":"CAR"},{"id":"n269561","s":"2023-24","date":"2024-04-26","per":3,"t":"5:19","sec":319,"p1":"Evander Kane","t1":"EDM","p2":"Andreas Englund","t2":"LAK","w":"Evander Kane","pct":0.76,"rt":4.24,"v":35,"url":"https://www.hockeyfights.com/fights/n269561","c1":"2023-24_EDM_Evander-Kane","c2":"2023-24_LAK_Andreas-Englund","home":"LAK","away":"EDM","zone":"neutral","ins":"Andreas Englund","dur":35,"rnd":"Round 1","gm":"Game 2","poss":"EDM","brawl":true,"gw":"LAK"},{"id":"n269570","s":"2023-24","date":"2024-04-26","per":3,"t":"19:33","sec":1173,"p1":"Adam Lowry","t1":"WPG","p2":"Miles Wood","t2":"COL","w":"Adam Lowry","pct":0.33,"rt":1.92,"v":5,"url":"https://www.hockeyfights.com/fights/n269570","c1":"2023-24_WPG_Adam-Lowry","c2":"2023-24_COL_Miles-Wood","home":"COL","away":"WPG","zone":"defensive","ins":"Adam Lowry","dur":20,"rnd":"Round 1","gm":"Game 3","poss":"WPG","brawl":true,"gw":"COL"},{"id":"n269572","s":"2023-24","date":"2024-05-08","per":3,"t":"12:42","sec":762,"p1":"David Pastrnak","t1":"BOS","p2":"Matthew Tkachuk","t2":"FLA","w":"Matthew Tkachuk","pct":0.78,"rt":4.97,"v":59,"url":"https://www.hockeyfights.com/fights/n269572","c1":"2023-24_BOS_David-Pastrnak","c2":"2023-24_FLA_Matthew-Tkachuk","home":"FLA","away":"BOS","zone":"neutral","ins":"Matthew Tkachuk","dur":10,"rnd":"Round 2","gm":"Game 4","poss":"BOS","brawl":false,"gw":"FLA"},{"id":"n271733","s":"2024-25","date":"2025-05-12","per":1,"t":"4:36","sec":276,"p1":"Nicolas Hague","t1":"VGK","p2":"Trent Frederic","t2":"EDM","w":"Nicolas Hague","pct":0.72,"rt":6.8,"v":70,"url":"https://www.hockeyfights.com/fights/n271733","c1":"2024-25_VGK_Nicolas-Hague","c2":"2024-25_EDM_Trent-Frederic","home":"EDM","away":"VGK","zone":"offensive","ins":"Nicolas Hague","dur":50,"rnd":"Round 2","gm":"Game 4","poss":"EDM","brawl":true,"gw":"EDM"},{"id":"n271744","s":"2024-25","date":"2025-06-09","per":3,"t":"10:29","sec":629,"p1":"Darnell Nurse","t1":"EDM","p2":"Jonah Gadjovich","t2":"FLA","w":"Jonah Gadjovich","pct":0.77,"rt":6.73,"v":71,"url":"https://www.hockeyfights.com/fights/n271744","c1":"2024-25_EDM_Darnell-Nurse","c2":"2024-25_FLA_Jonah-Gadjovich","home":"FLA","away":"EDM","zone":"neutral","ins":"Jonah Gadjovich","dur":90,"rnd":"Final","gm":"Game 3","poss":"EDM","brawl":true,"gw":"FLA"},{"id":"n273544","s":"2025-26","date":"2026-04-18","per":1,"t":"0:03","sec":3,"p1":"Brady Tkachuk","t1":"OTT","p2":"Jordan Staal","t2":"CAR","w":"Jordan Staal","pct":0.75,"rt":5.36,"v":104,"url":"https://www.hockeyfights.com/fights/n273544","c1":"2025-26_OTT_Brady-Tkachuk","c2":"2025-26_CAR_Jordan-Staal","home":"CAR","away":"OTT","zone":"neutral","ins":"Brady Tkachuk","dur":9,"rnd":"Round 1","gm":"Game 1","poss":"CAR","brawl":false,"gw":"CAR"},{"id":"n273551","s":"2025-26","date":"2026-04-21","per":3,"t":"2:26","sec":146,"p1":"Mark Kastelic","t1":"BOS","p2":"Logan Stanley","t2":"BUF","w":"Mark Kastelic","pct":0.44,"rt":4.32,"v":62,"url":"https://www.hockeyfights.com/fights/n273551","c1":"2025-26_BOS_Mark-Kastelic","c2":"2025-26_BUF_Logan-Stanley","home":"BUF","away":"BOS","zone":"defensive","ins":"Logan Stanley","dur":15,"rnd":"Round 1","gm":"Game 1","poss":"BUF","brawl":true,"gw":"BOS"},{"id":"n273550","s":"2025-26","date":"2026-04-21","per":2,"t":"5:14","sec":314,"p1":"Juraj Slafkovský","t1":"MTL","p2":"Brandon Hagel","t2":"TBL","w":"Brandon Hagel","pct":0.89,"rt":6.03,"v":95,"url":"https://www.hockeyfights.com/fights/n273550","c1":"2025-26_MTL_Juraj-Slafkovsky","c2":"2025-26_TBL_Brandon-Hagel","home":"TBL","away":"MTL","zone":"offensive","ins":"Brandon Hagel","dur":14,"rnd":"Round 1","gm":"Game 2","poss":"TBL","brawl":false,"gw":"TBL"},{"id":"n273553","s":"2025-26","date":"2026-04-24","per":3,"t":"19:35","sec":1175,"p1":"Vasily Podkolzin","t1":"EDM","p2":"Jeff Viel","t2":"ANA","w":"Vasily Podkolzin","pct":0.61,"rt":4.0,"v":36,"url":"https://www.hockeyfights.com/fights/n273553","c1":"2025-26_EDM_Vasily-Podkolzin","c2":"2025-26_ANA_Jeff-Viel","home":"ANA","away":"EDM","zone":"neutral","ins":"V. Podkolzin","dur":13,"rnd":"Round 1","gm":"Game 3","poss":"EDM","brawl":false,"gw":"ANA"}],"skaters":[{"n":"Aaron Ekblad","pos":"D","gp":73,"toi":23.48,"pim":85,"pts":32,"f":1,"teams":["FLA"]},{"n":"Adam Fox","pos":"D","gp":43,"toi":25.07,"pim":26,"pts":39,"f":0,"teams":[]},{"n":"Adam Gaudette","pos":"R","gp":6,"toi":9.28,"pim":4,"pts":3,"f":0,"teams":[]},{"n":"Adam Henrique","pos":"C","gp":40,"toi":14.15,"pim":6,"pts":14,"f":0,"teams":[]},{"n":"Adam Larsson","pos":"D","gp":14,"toi":25.18,"pim":8,"pts":4,"f":0,"teams":[]},{"n":"Adam Lowry","pos":"C","gp":23,"toi":16.92,"pim":25,"pts":11,"f":1,"teams":["WPG"]},{"n":"Adam Pelech","pos":"D","gp":11,"toi":23.12,"pim":6,"pts":4,"f":0,"teams":[]},{"n":"Adrian Kempe","pos":"R","gp":28,"toi":20.53,"pim":14,"pts":31,"f":0,"teams":[]},{"n":"Alec Martinez","pos":"D","gp":28,"toi":18.92,"pim":4,"pts":7,"f":0,"teams":[]},{"n":"Aleksander Barkov","pos":"C","gp":78,"toi":21.32,"pim":26,"pts":67,"f":0,"teams":[]},{"n":"Alex Bump","pos":"L","gp":6,"toi":13.93,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Alex Iafallo","pos":"L","gp":31,"toi":16.12,"pim":20,"pts":11,"f":0,"teams":[]},{"n":"Alex Killorn","pos":"L","gp":41,"toi":19.23,"pim":20,"pts":18,"f":0,"teams":[]},{"n":"Alex Laferriere","pos":"R","gp":15,"toi":17.67,"pim":2,"pts":9,"f":0,"teams":[]},{"n":"Alex Newhook","pos":"C","gp":43,"toi":13.92,"pim":28,"pts":17,"f":0,"teams":[]},{"n":"Alex Ovechkin","pos":"L","gp":20,"toi":18.0,"pim":6,"pts":12,"f":0,"teams":[]},{"n":"Alex Pietrangelo","pos":"D","gp":38,"toi":23.3,"pim":33,"pts":17,"f":0,"teams":[]},{"n":"Alex Tuch","pos":"R","gp":13,"toi":20.55,"pim":8,"pts":7,"f":0,"teams":[]},{"n":"Alexander Alexeyev","pos":"D","gp":14,"toi":12.93,"pim":8,"pts":1,"f":0,"teams":[]},{"n":"Alexander Edler","pos":"D","gp":11,"toi":15.92,"pim":18,"pts":2,"f":0,"teams":[]},{"n":"Alexander Kerfoot","pos":"C","gp":24,"toi":15.27,"pim":14,"pts":5,"f":0,"teams":[]},{"n":"Alexander Nikishin","pos":"D","gp":21,"toi":15.05,"pim":8,"pts":2,"f":0,"teams":[]},{"n":"Alexander Petrovic","pos":"D","gp":25,"toi":12.52,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Alexander Romanov","pos":"D","gp":9,"toi":20.45,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Alexander Wennberg","pos":"C","gp":30,"toi":17.77,"pim":6,"pts":9,"f":0,"teams":[]},{"n":"Alexandre Carrier","pos":"D","gp":34,"toi":21.58,"pim":28,"pts":15,"f":0,"teams":[]},{"n":"Alexandre Texier","pos":"L","gp":22,"toi":12.75,"pim":4,"pts":9,"f":0,"teams":[]},{"n":"Alexey Toropchenko","pos":"R","gp":19,"toi":10.77,"pim":12,"pts":6,"f":0,"teams":[]},{"n":"Alexis Lafrenière","pos":"L","gp":43,"toi":15.07,"pim":17,"pts":23,"f":1,"teams":["NYR"]},{"n":"Aliaksei Protas","pos":"L","gp":10,"toi":16.55,"pim":0,"pts":4,"f":0,"teams":[]},{"n":"Anders Lee","pos":"L","gp":11,"toi":16.68,"pim":18,"pts":5,"f":0,"teams":[]},{"n":"Andre Burakovsky","pos":"L","gp":12,"toi":12.42,"pim":2,"pts":8,"f":0,"teams":[]},{"n":"Andreas Athanasiou","pos":"C","gp":6,"toi":14.35,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Andreas Englund","pos":"D","gp":5,"toi":13.08,"pim":9,"pts":1,"f":1,"teams":["LAK"]},{"n":"Andrei Kuzmenko","pos":"L","gp":7,"toi":17.15,"pim":4,"pts":6,"f":0,"teams":[]},{"n":"Andrei Svechnikov","pos":"R","gp":59,"toi":17.65,"pim":76,"pts":39,"f":0,"teams":[]},{"n":"Andrew Cogliano","pos":"C","gp":31,"toi":9.3,"pim":18,"pts":11,"f":0,"teams":[]},{"n":"Andrew Copp","pos":"C","gp":20,"toi":19.82,"pim":2,"pts":14,"f":0,"teams":[]},{"n":"Andrew Mangiapane","pos":"L","gp":22,"toi":13.6,"pim":24,"pts":8,"f":0,"teams":[]},{"n":"Andrew Peeke","pos":"D","gp":12,"toi":17.25,"pim":16,"pts":1,"f":0,"teams":[]},{"n":"Anthony Beauvillier","pos":"R","gp":16,"toi":13.03,"pim":4,"pts":8,"f":0,"teams":[]},{"n":"Anthony Cirelli","pos":"C","gp":46,"toi":18.75,"pim":32,"pts":19,"f":0,"teams":[]},{"n":"Anthony Duclair","pos":"L","gp":33,"toi":14.4,"pim":20,"pts":16,"f":0,"teams":[]},{"n":"Anthony Mantha","pos":"R","gp":15,"toi":15.05,"pim":35,"pts":5,"f":1,"teams":["WSH"]},{"n":"Anthony-John (AJ) Greer","pos":"L","gp":16,"toi":7.63,"pim":22,"pts":3,"f":0,"teams":[]},{"n":"Anton Lundell","pos":"C","gp":77,"toi":16.15,"pim":30,"pts":46,"f":0,"teams":[]},{"n":"Anze Kopitar","pos":"C","gp":28,"toi":21.23,"pim":6,"pts":23,"f":0,"teams":[]},{"n":"Arber Xhekaj","pos":"D","gp":16,"toi":8.63,"pim":32,"pts":2,"f":0,"teams":[]},{"n":"Artem Zub","pos":"D","gp":7,"toi":20.48,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Artemi Panarin","pos":"L","gp":47,"toi":20.42,"pim":14,"pts":36,"f":0,"teams":[]},{"n":"Arthur Kaliyev","pos":"R","gp":9,"toi":11.97,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Artturi Lehkonen","pos":"L","gp":56,"toi":18.85,"pim":36,"pts":41,"f":0,"teams":[]},{"n":"Auston Matthews","pos":"C","gp":36,"toi":21.55,"pim":11,"pts":35,"f":1,"teams":["TOR"]},{"n":"Barclay Goodrow","pos":"C","gp":32,"toi":13.5,"pim":47,"pts":10,"f":1,"teams":["NYR"]},{"n":"Beck Malenstyn","pos":"L","gp":17,"toi":10.85,"pim":10,"pts":3,"f":0,"teams":[]},{"n":"Beckett Sennecke","pos":"R","gp":12,"toi":16.97,"pim":4,"pts":6,"f":0,"teams":[]},{"n":"Ben Chiarot","pos":"D","gp":10,"toi":17.28,"pim":8,"pts":1,"f":0,"teams":[]},{"n":"Ben Hutton","pos":"D","gp":10,"toi":13.37,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Ben Kindel","pos":"C","gp":6,"toi":13.12,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Ben Meyers","pos":"C","gp":6,"toi":5.5,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Blake Coleman","pos":"L","gp":12,"toi":14.8,"pim":12,"pts":5,"f":0,"teams":[]},{"n":"Blake Lizotte","pos":"C","gp":21,"toi":12.57,"pim":22,"pts":4,"f":0,"teams":[]},{"n":"Blake Wheeler","pos":"R","gp":6,"toi":16.55,"pim":2,"pts":6,"f":0,"teams":[]},{"n":"Bo Horvat","pos":"C","gp":11,"toi":20.82,"pim":0,"pts":5,"f":0,"teams":[]},{"n":"Bobby McMann","pos":"C","gp":13,"toi":12.6,"pim":16,"pts":3,"f":0,"teams":[]},{"n":"Bowen Byram","pos":"D","gp":40,"toi":20.8,"pim":22,"pts":19,"f":0,"teams":[]},{"n":"Brad Marchand","pos":"L","gp":48,"toi":18.12,"pim":76,"pts":51,"f":0,"teams":[]},{"n":"Braden Schneider","pos":"D","gp":43,"toi":14.15,"pim":31,"pts":6,"f":1,"teams":["NYR"]},{"n":"Brady Skjei","pos":"D","gp":40,"toi":22.25,"pim":26,"pts":16,"f":0,"teams":[]},{"n":"Brady Tkachuk","pos":"L","gp":10,"toi":19.58,"pim":19,"pts":7,"f":1,"teams":["OTT"]},{"n":"Brandon Carlo","pos":"D","gp":40,"toi":19.37,"pim":24,"pts":9,"f":0,"teams":[]},{"n":"Brandon Duhaime","pos":"L","gp":33,"toi":10.23,"pim":30,"pts":5,"f":0,"teams":[]},{"n":"Brandon Hagel","pos":"L","gp":44,"toi":17.98,"pim":45,"pts":24,"f":2,"teams":["TBL"]},{"n":"Brandon Montour","pos":"D","gp":55,"toi":23.07,"pim":57,"pts":27,"f":1,"teams":["FLA"]},{"n":"Brandon Saad","pos":"L","gp":25,"toi":14.3,"pim":6,"pts":9,"f":0,"teams":[]},{"n":"Brandon Tanev","pos":"L","gp":33,"toi":11.57,"pim":26,"pts":4,"f":0,"teams":[]},{"n":"Brandt Clarke","pos":"D","gp":10,"toi":15.58,"pim":0,"pts":3,"f":0,"teams":[]},{"n":"Brayden McNabb","pos":"D","gp":60,"toi":20.37,"pim":39,"pts":23,"f":0,"teams":[]},{"n":"Brayden Point","pos":"C","gp":32,"toi":19.88,"pim":14,"pts":17,"f":0,"teams":[]},{"n":"Brayden Schenn","pos":"C","gp":19,"toi":18.12,"pim":44,"pts":11,"f":0,"teams":[]},{"n":"Brendan Gallagher","pos":"R","gp":8,"toi":12.17,"pim":0,"pts":3,"f":0,"teams":[]},{"n":"Brendan Lemieux","pos":"L","gp":7,"toi":8.35,"pim":18,"pts":1,"f":0,"teams":[]},{"n":"Brendan Smith","pos":"D","gp":17,"toi":12.27,"pim":24,"pts":5,"f":0,"teams":[]},{"n":"Brenden Dillon","pos":"D","gp":9,"toi":20.55,"pim":13,"pts":4,"f":1,"teams":["WPG"]},{"n":"Brent Burns","pos":"D","gp":54,"toi":22.6,"pim":38,"pts":22,"f":0,"teams":[]},{"n":"Brett Howden","pos":"C","gp":62,"toi":14.78,"pim":41,"pts":33,"f":1,"teams":["VGK"]},{"n":"Brett Kulak","pos":"D","gp":88,"toi":18.93,"pim":49,"pts":25,"f":1,"teams":["EDM"]},{"n":"Brett Pesce","pos":"D","gp":36,"toi":22.93,"pim":22,"pts":13,"f":0,"teams":[]},{"n":"Brett Ritchie","pos":"R","gp":7,"toi":8.67,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Brian Boyle","pos":"C","gp":6,"toi":10.25,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Brian Dumoulin","pos":"D","gp":10,"toi":24.92,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Brock Boeser","pos":"R","gp":12,"toi":20.3,"pim":8,"pts":12,"f":0,"teams":[]},{"n":"Brock Faber","pos":"D","gp":23,"toi":25.08,"pim":12,"pts":10,"f":0,"teams":[]},{"n":"Brock McGinn","pos":"L","gp":7,"toi":17.25,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Brock Nelson","pos":"C","gp":31,"toi":18.05,"pim":26,"pts":16,"f":0,"teams":[]},{"n":"Bryan Rust","pos":"R","gp":13,"toi":21.73,"pim":8,"pts":10,"f":0,"teams":[]},{"n":"Cal Clutterbuck","pos":"R","gp":11,"toi":10.83,"pim":26,"pts":1,"f":0,"teams":[]},{"n":"Cal Foote","pos":"D","gp":13,"toi":11.48,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Cale Makar","pos":"D","gp":55,"toi":26.53,"pim":22,"pts":59,"f":0,"teams":[]},{"n":"Calle Jarnkrok","pos":"C","gp":42,"toi":13.87,"pim":2,"pts":8,"f":0,"teams":[]},{"n":"Calle Rosen","pos":"D","gp":9,"toi":14.47,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Cam Fowler","pos":"D","gp":7,"toi":23.28,"pim":0,"pts":10,"f":0,"teams":[]},{"n":"Cam York","pos":"D","gp":10,"toi":23.37,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Carl Grundstrom","pos":"R","gp":20,"toi":10.7,"pim":6,"pts":6,"f":0,"teams":[]},{"n":"Carson Soucy","pos":"D","gp":26,"toi":15.68,"pim":18,"pts":7,"f":0,"teams":[]},{"n":"Carter Verhaeghe","pos":"C","gp":78,"toi":19.05,"pim":38,"pts":73,"f":0,"teams":[]},{"n":"Casey Cizikas","pos":"C","gp":11,"toi":15.0,"pim":30,"pts":5,"f":0,"teams":[]},{"n":"Casey Mittelstadt","pos":"C","gp":17,"toi":16.55,"pim":2,"pts":11,"f":0,"teams":[]},{"n":"Chad Ruhwedel","pos":"D","gp":7,"toi":14.93,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Chandler Stephenson","pos":"C","gp":29,"toi":18.2,"pim":38,"pts":21,"f":0,"teams":[]},{"n":"Charlie Coyle","pos":"C","gp":34,"toi":16.87,"pim":20,"pts":14,"f":0,"teams":[]},{"n":"Charlie McAvoy","pos":"D","gp":32,"toi":25.43,"pim":51,"pts":18,"f":0,"teams":[]},{"n":"Chris Kreider","pos":"L","gp":55,"toi":18.47,"pim":20,"pts":44,"f":0,"teams":[]},{"n":"Chris Tanev","pos":"D","gp":40,"toi":20.85,"pim":10,"pts":6,"f":0,"teams":[]},{"n":"Chris Wagner","pos":"R","gp":5,"toi":9.72,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Christian Dvorak","pos":"C","gp":15,"toi":17.52,"pim":12,"pts":6,"f":0,"teams":[]},{"n":"Claude Giroux","pos":"R","gp":20,"toi":18.32,"pim":0,"pts":13,"f":0,"teams":[]},{"n":"Clayton Keller","pos":"R","gp":6,"toi":21.48,"pim":0,"pts":5,"f":0,"teams":[]},{"n":"Cody Ceci","pos":"D","gp":74,"toi":19.88,"pim":16,"pts":16,"f":0,"teams":[]},{"n":"Cody Glass","pos":"C","gp":7,"toi":12.87,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Cole Caufield","pos":"R","gp":24,"toi":18.63,"pim":0,"pts":17,"f":0,"teams":[]},{"n":"Cole Perfetti","pos":"C","gp":14,"toi":15.9,"pim":2,"pts":6,"f":0,"teams":[]},{"n":"Cole Smith","pos":"R","gp":27,"toi":12.08,"pim":24,"pts":6,"f":0,"teams":[]},{"n":"Colin Blackwell","pos":"C","gp":24,"toi":10.13,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Colin Miller","pos":"D","gp":15,"toi":15.92,"pim":8,"pts":4,"f":0,"teams":[]},{"n":"Colin White","pos":"C","gp":21,"toi":7.42,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Colton Dach","pos":"C","gp":5,"toi":8.45,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Colton Parayko","pos":"D","gp":19,"toi":24.88,"pim":12,"pts":11,"f":0,"teams":[]},{"n":"Colton Sissons","pos":"C","gp":32,"toi":14.7,"pim":12,"pts":11,"f":0,"teams":[]},{"n":"Connor Brown","pos":"R","gp":39,"toi":13.85,"pim":8,"pts":15,"f":0,"teams":[]},{"n":"Connor Clifton","pos":"D","gp":13,"toi":15.33,"pim":10,"pts":2,"f":0,"teams":[]},{"n":"Connor Dewar","pos":"C","gp":19,"toi":12.05,"pim":2,"pts":3,"f":0,"teams":[]},{"n":"Connor McDavid","pos":"C","gp":81,"toi":23.55,"pim":26,"pts":134,"f":0,"teams":[]},{"n":"Connor McMichael","pos":"L","gp":18,"toi":14.4,"pim":4,"pts":8,"f":0,"teams":[]},{"n":"Connor Murphy","pos":"D","gp":6,"toi":21.28,"pim":0,"pts":3,"f":0,"teams":[]},{"n":"Conor Garland","pos":"R","gp":13,"toi":15.08,"pim":2,"pts":5,"f":0,"teams":[]},{"n":"Conor Geekie","pos":"C","gp":6,"toi":10.45,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Conor Sheary","pos":"L","gp":6,"toi":17.07,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Conor Timmins","pos":"D","gp":13,"toi":16.8,"pim":8,"pts":2,"f":0,"teams":[]},{"n":"Corey Perry","pos":"R","gp":77,"toi":12.5,"pim":61,"pts":33,"f":0,"teams":[]},{"n":"Craig Smith","pos":"C","gp":21,"toi":11.43,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Curtis Lazar","pos":"C","gp":18,"toi":9.85,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Cutter Gauthier","pos":"L","gp":12,"toi":16.25,"pim":4,"pts":12,"f":0,"teams":[]},{"n":"Daemon Hunt","pos":"D","gp":5,"toi":13.07,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Dakota Joshua","pos":"C","gp":14,"toi":15.32,"pim":10,"pts":8,"f":0,"teams":[]},{"n":"Damon Severson","pos":"D","gp":12,"toi":18.55,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Daniel Sprong","pos":"R","gp":11,"toi":8.78,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Danila Yurov","pos":"R","gp":9,"toi":12.12,"pim":8,"pts":3,"f":0,"teams":[]},{"n":"Dante Fabbro","pos":"D","gp":7,"toi":16.98,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Danton Heinen","pos":"L","gp":15,"toi":15.4,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Darnell Nurse","pos":"D","gp":79,"toi":21.42,"pim":94,"pts":24,"f":2,"teams":["EDM"]},{"n":"Darren Helm","pos":"C","gp":21,"toi":11.42,"pim":12,"pts":5,"f":0,"teams":[]},{"n":"Darren Raddysh","pos":"D","gp":20,"toi":22.07,"pim":8,"pts":4,"f":0,"teams":[]},{"n":"David Gustafsson","pos":"C","gp":11,"toi":7.85,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"David Kampf","pos":"C","gp":26,"toi":14.73,"pim":10,"pts":6,"f":0,"teams":[]},{"n":"David Pastrnak","pos":"R","gp":33,"toi":20.03,"pim":37,"pts":26,"f":1,"teams":["BOS"]},{"n":"David Perron","pos":"L","gp":18,"toi":17.73,"pim":14,"pts":16,"f":0,"teams":[]},{"n":"David Savard","pos":"D","gp":5,"toi":11.65,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Dawson Mercer","pos":"C","gp":17,"toi":17.93,"pim":10,"pts":9,"f":0,"teams":[]},{"n":"Denis Gurianov","pos":"R","gp":5,"toi":11.33,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Denis Malgin","pos":"C","gp":7,"toi":7.65,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Denver Barkey","pos":"C","gp":10,"toi":13.02,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Derek Forbort","pos":"D","gp":17,"toi":17.07,"pim":31,"pts":2,"f":1,"teams":["BOS"]},{"n":"Derek Ryan","pos":"C","gp":45,"toi":10.22,"pim":12,"pts":7,"f":0,"teams":[]},{"n":"Derek Stepan","pos":"C","gp":14,"toi":11.25,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Devon Toews","pos":"D","gp":57,"toi":25.28,"pim":14,"pts":45,"f":0,"teams":[]},{"n":"Dillon Dube","pos":"C","gp":12,"toi":14.32,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Dmitry Kulikov","pos":"D","gp":49,"toi":15.25,"pim":32,"pts":8,"f":0,"teams":[]},{"n":"Dmitry Orlov","pos":"D","gp":39,"toi":21.78,"pim":28,"pts":19,"f":0,"teams":[]},{"n":"Dominic James","pos":"C","gp":7,"toi":12.1,"pim":0,"pts":3,"f":0,"teams":[]},{"n":"Dougie Hamilton","pos":"D","gp":17,"toi":22.08,"pim":8,"pts":6,"f":0,"teams":[]},{"n":"Drake Batherson","pos":"R","gp":10,"toi":18.98,"pim":14,"pts":6,"f":0,"teams":[]},{"n":"Drew Doughty","pos":"D","gp":21,"toi":27.15,"pim":24,"pts":10,"f":0,"teams":[]},{"n":"Drew Helleson","pos":"D","gp":8,"toi":9.22,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Duncan Keith","pos":"D","gp":16,"toi":19.67,"pim":4,"pts":5,"f":0,"teams":[]},{"n":"Dustin Brown","pos":"R","gp":7,"toi":12.65,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Dylan Coghlan","pos":"D","gp":13,"toi":14.23,"pim":4,"pts":3,"f":0,"teams":[]},{"n":"Dylan Cozens","pos":"C","gp":10,"toi":17.97,"pim":12,"pts":4,"f":0,"teams":[]},{"n":"Dylan DeMelo","pos":"D","gp":22,"toi":22.67,"pim":18,"pts":7,"f":0,"teams":[]},{"n":"Dylan Guenther","pos":"R","gp":6,"toi":20.78,"pim":2,"pts":5,"f":0,"teams":[]},{"n":"Dylan Holloway","pos":"L","gp":26,"toi":11.2,"pim":8,"pts":7,"f":0,"teams":[]},{"n":"Dylan Samberg","pos":"D","gp":23,"toi":20.42,"pim":10,"pts":3,"f":0,"teams":[]},{"n":"Dylan Strome","pos":"C","gp":14,"toi":18.25,"pim":2,"pts":13,"f":0,"teams":[]},{"n":"Eeli Tolvanen","pos":"R","gp":17,"toi":15.4,"pim":8,"pts":9,"f":0,"teams":[]},{"n":"Eetu Luostarinen","pos":"C","gp":73,"toi":15.33,"pim":53,"pts":34,"f":0,"teams":[]},{"n":"Egor Chinakhov","pos":"R","gp":6,"toi":14.42,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Elias Lindholm","pos":"C","gp":31,"toi":19.87,"pim":12,"pts":21,"f":0,"teams":[]},{"n":"Elias Pettersson","pos":"C","gp":13,"toi":19.13,"pim":2,"pts":6,"f":0,"teams":[]},{"n":"Elmer Soderblom","pos":"L","gp":5,"toi":10.75,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Emil Heineman","pos":"L","gp":5,"toi":9.07,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Emil Lilleberg","pos":"D","gp":17,"toi":15.53,"pim":10,"pts":1,"f":0,"teams":[]},{"n":"Eric Robinson","pos":"L","gp":34,"toi":11.07,"pim":18,"pts":11,"f":0,"teams":[]},{"n":"Eric Staal","pos":"C","gp":21,"toi":11.63,"pim":12,"pts":5,"f":0,"teams":[]},{"n":"Erik Cernak","pos":"D","gp":41,"toi":19.1,"pim":22,"pts":5,"f":0,"teams":[]},{"n":"Erik Gudbranson","pos":"D","gp":12,"toi":18.03,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Erik Gustafsson","pos":"D","gp":18,"toi":17.25,"pim":8,"pts":4,"f":0,"teams":[]},{"n":"Erik Haula","pos":"L","gp":24,"toi":16.73,"pim":25,"pts":10,"f":1,"teams":["NJD"]},{"n":"Erik Johnson","pos":"D","gp":29,"toi":16.17,"pim":4,"pts":6,"f":0,"teams":[]},{"n":"Erik Karlsson","pos":"D","gp":6,"toi":28.62,"pim":10,"pts":3,"f":0,"teams":[]},{"n":"Esa Lindell","pos":"D","gp":69,"toi":23.25,"pim":22,"pts":13,"f":0,"teams":[]},{"n":"Evan Bouchard","pos":"D","gp":81,"toi":23.67,"pim":38,"pts":88,"f":0,"teams":[]},{"n":"Evan Rodrigues","pos":"C","gp":59,"toi":15.93,"pim":20,"pts":40,"f":0,"teams":[]},{"n":"Evander Kane","pos":"L","gp":68,"toi":17.3,"pim":164,"pts":42,"f":1,"teams":["EDM"]},{"n":"Evgeni Malkin","pos":"C","gp":13,"toi":19.4,"pim":12,"pts":9,"f":0,"teams":[]},{"n":"Evgenii Dadonov","pos":"L","gp":51,"toi":13.32,"pim":6,"pts":21,"f":0,"teams":[]},{"n":"Evgeny Kuznetsov","pos":"C","gp":16,"toi":14.35,"pim":6,"pts":11,"f":0,"teams":[]},{"n":"Fabian Zetterlund","pos":"L","gp":10,"toi":12.58,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Filip Chytil","pos":"C","gp":33,"toi":13.65,"pim":6,"pts":13,"f":0,"teams":[]},{"n":"Filip Forsberg","pos":"L","gp":10,"toi":20.3,"pim":8,"pts":7,"f":0,"teams":[]},{"n":"Filip Hronek","pos":"D","gp":13,"toi":21.03,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Frank Vatrano","pos":"R","gp":20,"toi":15.12,"pim":13,"pts":13,"f":1,"teams":["NYR"]},{"n":"Fraser Minten","pos":"C","gp":6,"toi":15.88,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Freddy Gaudreau","pos":"C","gp":18,"toi":15.95,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Gabriel Landeskog","pos":"L","gp":38,"toi":19.9,"pim":20,"pts":37,"f":0,"teams":[]},{"n":"Gabriel Vilardi","pos":"C","gp":21,"toi":17.27,"pim":10,"pts":12,"f":0,"teams":[]},{"n":"Gage Goncalves","pos":"C","gp":12,"toi":15.48,"pim":2,"pts":7,"f":0,"teams":[]},{"n":"Garnet Hathaway","pos":"R","gp":21,"toi":11.27,"pim":40,"pts":5,"f":0,"teams":[]},{"n":"Gustav Forsling","pos":"D","gp":78,"toi":23.88,"pim":34,"pts":29,"f":0,"teams":[]},{"n":"Gustav Nyquist","pos":"R","gp":18,"toi":15.75,"pim":4,"pts":9,"f":0,"teams":[]},{"n":"Hampus Lindholm","pos":"D","gp":30,"toi":22.17,"pim":20,"pts":6,"f":0,"teams":[]},{"n":"Haydn Fleury","pos":"D","gp":9,"toi":15.32,"pim":8,"pts":2,"f":0,"teams":[]},{"n":"Hudson Fasching","pos":"R","gp":10,"toi":12.5,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Ian Cole","pos":"D","gp":39,"toi":16.65,"pim":24,"pts":9,"f":0,"teams":[]},{"n":"Ian Moore","pos":"D","gp":10,"toi":10.1,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Ilya Lyubushkin","pos":"D","gp":30,"toi":15.95,"pim":24,"pts":8,"f":0,"teams":[]},{"n":"Ilya Mikheyev","pos":"R","gp":18,"toi":13.92,"pim":6,"pts":4,"f":0,"teams":[]},{"n":"Ivan Barbashev","pos":"L","gp":74,"toi":15.9,"pim":36,"pts":40,"f":0,"teams":[]},{"n":"Ivan Demidov","pos":"R","gp":24,"toi":16.52,"pim":6,"pts":11,"f":0,"teams":[]},{"n":"J.J. Moser","pos":"D","gp":12,"toi":20.12,"pim":2,"pts":3,"f":0,"teams":[]},{"n":"J.T. Compher","pos":"L","gp":27,"toi":16.0,"pim":10,"pts":10,"f":0,"teams":[]},{"n":"J.T. Miller","pos":"C","gp":13,"toi":21.45,"pim":8,"pts":12,"f":0,"teams":[]},{"n":"JJ Peterka","pos":"R","gp":6,"toi":13.63,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Jaccob Slavin","pos":"D","gp":74,"toi":23.23,"pim":10,"pts":26,"f":0,"teams":[]},{"n":"Jack Drury","pos":"C","gp":44,"toi":12.57,"pim":20,"pts":15,"f":0,"teams":[]},{"n":"Jack Eichel","pos":"C","gp":62,"toi":21.22,"pim":30,"pts":65,"f":0,"teams":[]},{"n":"Jack Hughes","pos":"C","gp":12,"toi":19.73,"pim":2,"pts":11,"f":0,"teams":[]},{"n":"Jack Johnson","pos":"D","gp":27,"toi":12.57,"pim":14,"pts":0,"f":0,"teams":[]},{"n":"Jack Quinn","pos":"R","gp":13,"toi":16.43,"pim":0,"pts":7,"f":0,"teams":[]},{"n":"Jack Roslovic","pos":"C","gp":31,"toi":13.67,"pim":8,"pts":13,"f":0,"teams":[]},{"n":"Jackson Blake","pos":"R","gp":34,"toi":17.45,"pim":40,"pts":26,"f":0,"teams":[]},{"n":"Jackson LaCombe","pos":"D","gp":12,"toi":26.88,"pim":4,"pts":10,"f":0,"teams":[]},{"n":"Jacob Middleton","pos":"D","gp":29,"toi":18.55,"pim":14,"pts":6,"f":0,"teams":[]},{"n":"Jacob Trouba","pos":"D","gp":55,"toi":23.22,"pim":57,"pts":13,"f":1,"teams":["NYR"]},{"n":"Jaden Schwartz","pos":"L","gp":14,"toi":18.25,"pim":2,"pts":10,"f":0,"teams":[]},{"n":"Jake DeBrusk","pos":"L","gp":27,"toi":17.2,"pim":14,"pts":21,"f":0,"teams":[]},{"n":"Jake Evans","pos":"C","gp":24,"toi":16.63,"pim":24,"pts":11,"f":0,"teams":[]},{"n":"Jake Guentzel","pos":"C","gp":30,"toi":21.5,"pim":32,"pts":33,"f":0,"teams":[]},{"n":"Jake McCabe","pos":"D","gp":31,"toi":21.48,"pim":16,"pts":7,"f":0,"teams":[]},{"n":"Jake Muzzin","pos":"D","gp":7,"toi":22.18,"pim":2,"pts":3,"f":0,"teams":[]},{"n":"Jake Neighbours","pos":"L","gp":7,"toi":17.85,"pim":16,"pts":6,"f":0,"teams":[]},{"n":"Jake Sanderson","pos":"D","gp":9,"toi":26.85,"pim":4,"pts":5,"f":0,"teams":[]},{"n":"Jake Walman","pos":"D","gp":28,"toi":19.47,"pim":20,"pts":14,"f":0,"teams":[]},{"n":"Jakob Chychrun","pos":"D","gp":10,"toi":23.88,"pim":6,"pts":5,"f":0,"teams":[]},{"n":"Jakub Lauko","pos":"C","gp":8,"toi":8.27,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Jalen Chatfield","pos":"D","gp":54,"toi":19.73,"pim":44,"pts":15,"f":0,"teams":[]},{"n":"James van Riemsdyk","pos":"L","gp":11,"toi":11.77,"pim":0,"pts":5,"f":0,"teams":[]},{"n":"Jamie Benn","pos":"L","gp":67,"toi":15.57,"pim":97,"pts":31,"f":0,"teams":[]},{"n":"Jamie Drysdale","pos":"D","gp":10,"toi":22.18,"pim":10,"pts":4,"f":0,"teams":[]},{"n":"Jamie Oleksiak","pos":"D","gp":14,"toi":21.1,"pim":8,"pts":3,"f":0,"teams":[]},{"n":"Jan Rutta","pos":"D","gp":17,"toi":13.15,"pim":17,"pts":5,"f":1,"teams":["TBL"]},{"n":"Jani Hakanpää","pos":"D","gp":22,"toi":19.82,"pim":20,"pts":4,"f":0,"teams":[]},{"n":"Jared McCann","pos":"L","gp":8,"toi":14.53,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Jared Spurgeon","pos":"D","gp":29,"toi":21.95,"pim":12,"pts":7,"f":0,"teams":[]},{"n":"Jaret Anderson-Dolan","pos":"C","gp":9,"toi":7.95,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Jason Robertson","pos":"L","gp":62,"toi":19.02,"pim":6,"pts":52,"f":0,"teams":[]},{"n":"Jason Spezza","pos":"C","gp":5,"toi":8.07,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Jason Zucker","pos":"L","gp":24,"toi":14.32,"pim":8,"pts":9,"f":0,"teams":[]},{"n":"Jayden Struble","pos":"D","gp":14,"toi":11.77,"pim":14,"pts":0,"f":0,"teams":[]},{"n":"Jean-Gabriel Pageau","pos":"C","gp":10,"toi":17.23,"pim":0,"pts":3,"f":0,"teams":[]},{"n":"Jeff Carter","pos":"C","gp":7,"toi":17.43,"pim":6,"pts":5,"f":0,"teams":[]},{"n":"Jeff Malott","pos":"L","gp":10,"toi":5.75,"pim":14,"pts":0,"f":0,"teams":[]},{"n":"Jeff Skinner","pos":"L","gp":5,"toi":12.22,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Jeff Viel","pos":"L","gp":12,"toi":12.17,"pim":17,"pts":4,"f":1,"teams":["ANA"]},{"n":"Jeremy Lauzon","pos":"D","gp":21,"toi":17.22,"pim":12,"pts":1,"f":0,"teams":[]},{"n":"Jesper Boqvist","pos":"C","gp":27,"toi":9.77,"pim":0,"pts":6,"f":0,"teams":[]},{"n":"Jesper Bratt","pos":"L","gp":17,"toi":19.65,"pim":4,"pts":9,"f":0,"teams":[]},{"n":"Jesper Fast","pos":"R","gp":29,"toi":16.13,"pim":2,"pts":10,"f":0,"teams":[]},{"n":"Jesperi Kotkaniemi","pos":"C","gp":54,"toi":13.47,"pim":28,"pts":14,"f":0,"teams":[]},{"n":"Jesse Puljujarvi","pos":"R","gp":23,"toi":10.48,"pim":2,"pts":4,"f":0,"teams":[]},{"n":"Jimmy Snuggerud","pos":"R","gp":7,"toi":17.08,"pim":0,"pts":4,"f":0,"teams":[]},{"n":"Jimmy Vesey","pos":"L","gp":19,"toi":10.6,"pim":12,"pts":4,"f":0,"teams":[]},{"n":"Joe Pavelski","pos":"C","gp":40,"toi":18.13,"pim":6,"pts":24,"f":0,"teams":[]},{"n":"Joel Armia","pos":"R","gp":8,"toi":12.52,"pim":8,"pts":2,"f":0,"teams":[]},{"n":"Joel Edmundson","pos":"D","gp":17,"toi":20.07,"pim":8,"pts":3,"f":0,"teams":[]},{"n":"Joel Eriksson Ek","pos":"C","gp":19,"toi":20.18,"pim":18,"pts":13,"f":0,"teams":[]},{"n":"Joel Hanley","pos":"D","gp":20,"toi":12.58,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Joel Kiviranta","pos":"L","gp":42,"toi":11.17,"pim":12,"pts":8,"f":0,"teams":[]},{"n":"Johan Larsson","pos":"L","gp":6,"toi":10.37,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"John Beecher","pos":"C","gp":12,"toi":10.72,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"John Carlson","pos":"D","gp":32,"toi":24.85,"pim":10,"pts":16,"f":0,"teams":[]},{"n":"John Klingberg","pos":"D","gp":30,"toi":18.78,"pim":28,"pts":9,"f":2,"teams":["DAL"]},{"n":"John Marino","pos":"D","gp":25,"toi":22.8,"pim":2,"pts":6,"f":0,"teams":[]},{"n":"John Tavares","pos":"C","gp":38,"toi":18.7,"pim":18,"pts":23,"f":0,"teams":[]},{"n":"Johnny Gaudreau","pos":"L","gp":12,"toi":19.57,"pim":2,"pts":14,"f":0,"teams":[]},{"n":"Jon Merrill","pos":"D","gp":10,"toi":15.6,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Jonah Gadjovich","pos":"L","gp":16,"toi":7.62,"pim":33,"pts":3,"f":1,"teams":["FLA"]},{"n":"Jonas Brodin","pos":"D","gp":23,"toi":23.45,"pim":6,"pts":5,"f":0,"teams":[]},{"n":"Jonas Siegenthaler","pos":"D","gp":14,"toi":22.02,"pim":14,"pts":3,"f":0,"teams":[]},{"n":"Jonathan Aspirot","pos":"D","gp":6,"toi":16.32,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Jonathan Drouin","pos":"L","gp":10,"toi":17.52,"pim":2,"pts":6,"f":0,"teams":[]},{"n":"Jonathan Huberdeau","pos":"L","gp":10,"toi":20.78,"pim":4,"pts":5,"f":0,"teams":[]},{"n":"Jonathan Marchessault","pos":"R","gp":29,"toi":17.73,"pim":16,"pts":29,"f":0,"teams":[]},{"n":"Jordan Eberle","pos":"R","gp":14,"toi":18.12,"pim":6,"pts":11,"f":0,"teams":[]},{"n":"Jordan Greenway","pos":"L","gp":19,"toi":11.92,"pim":12,"pts":5,"f":0,"teams":[]},{"n":"Jordan Kyrou","pos":"R","gp":19,"toi":16.43,"pim":4,"pts":12,"f":0,"teams":[]},{"n":"Jordan Martinook","pos":"L","gp":66,"toi":16.02,"pim":40,"pts":28,"f":0,"teams":[]},{"n":"Jordan Spence","pos":"D","gp":17,"toi":15.88,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Jordan Staal","pos":"C","gp":74,"toi":17.22,"pim":33,"pts":31,"f":1,"teams":["CAR"]},{"n":"Joseph Veleno","pos":"C","gp":9,"toi":8.78,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Josh Anderson","pos":"R","gp":24,"toi":15.07,"pim":50,"pts":8,"f":0,"teams":[]},{"n":"Josh Archibald","pos":"R","gp":13,"toi":9.45,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Josh Doan","pos":"R","gp":13,"toi":16.32,"pim":8,"pts":10,"f":0,"teams":[]},{"n":"Josh Mahura","pos":"D","gp":21,"toi":13.07,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Josh Manson","pos":"D","gp":52,"toi":17.25,"pim":50,"pts":21,"f":0,"teams":[]},{"n":"Josh Morrissey","pos":"D","gp":20,"toi":21.32,"pim":10,"pts":11,"f":0,"teams":[]},{"n":"Josh Norris","pos":"C","gp":10,"toi":16.88,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Josh Samanski","pos":"C","gp":5,"toi":8.98,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Juraj Slafkovský","pos":"L","gp":24,"toi":19.92,"pim":13,"pts":14,"f":1,"teams":["MTL"]},{"n":"Justin Braun","pos":"D","gp":19,"toi":12.68,"pim":6,"pts":1,"f":0,"teams":[]},{"n":"Justin Brazeau","pos":"R","gp":16,"toi":10.22,"pim":12,"pts":4,"f":0,"teams":[]},{"n":"Justin Dowling","pos":"C","gp":5,"toi":11.25,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Justin Faulk","pos":"D","gp":19,"toi":25.13,"pim":18,"pts":11,"f":0,"teams":[]},{"n":"Justin Holl","pos":"D","gp":13,"toi":18.63,"pim":17,"pts":2,"f":0,"teams":[]},{"n":"Justin Hryckowian","pos":"C","gp":6,"toi":16.13,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Justin Schultz","pos":"D","gp":20,"toi":15.67,"pim":8,"pts":13,"f":0,"teams":[]},{"n":"K'Andre Miller","pos":"D","gp":62,"toi":23.33,"pim":32,"pts":21,"f":0,"teams":[]},{"n":"Kaapo Kakko","pos":"R","gp":41,"toi":12.3,"pim":2,"pts":9,"f":0,"teams":[]},{"n":"Kaedan Korczak","pos":"D","gp":14,"toi":12.15,"pim":0,"pts":3,"f":0,"teams":[]},{"n":"Kaiden Guhle","pos":"D","gp":24,"toi":20.75,"pim":50,"pts":8,"f":0,"teams":[]},{"n":"Kailer Yamamoto","pos":"R","gp":32,"toi":15.32,"pim":30,"pts":16,"f":0,"teams":[]},{"n":"Kasperi Kapanen","pos":"R","gp":25,"toi":15.2,"pim":20,"pts":15,"f":0,"teams":[]},{"n":"Keegan Kolesar","pos":"R","gp":60,"toi":10.38,"pim":64,"pts":7,"f":1,"teams":["VGK"]},{"n":"Kevin Bahl","pos":"D","gp":11,"toi":13.52,"pim":31,"pts":1,"f":1,"teams":["NJD"]},{"n":"Kevin Fiala","pos":"L","gp":20,"toi":19.27,"pim":26,"pts":18,"f":0,"teams":[]},{"n":"Kevin Rooney","pos":"C","gp":15,"toi":11.93,"pim":10,"pts":2,"f":0,"teams":[]},{"n":"Kevin Shattenkirk","pos":"D","gp":6,"toi":12.95,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Kevin Stenlund","pos":"C","gp":35,"toi":12.22,"pim":12,"pts":3,"f":0,"teams":[]},{"n":"Kiefer Sherwood","pos":"L","gp":6,"toi":11.97,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Kirby Dach","pos":"C","gp":19,"toi":10.47,"pim":20,"pts":5,"f":0,"teams":[]},{"n":"Kirill Kaprizov","pos":"L","gp":29,"toi":22.62,"pim":20,"pts":33,"f":0,"teams":[]},{"n":"Klim Kostin","pos":"C","gp":12,"toi":7.73,"pim":9,"pts":5,"f":1,"teams":["EDM"]},{"n":"Kris Letang","pos":"D","gp":13,"toi":27.07,"pim":20,"pts":6,"f":0,"teams":[]},{"n":"Kris Russell","pos":"D","gp":6,"toi":9.62,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Kyle Connor","pos":"L","gp":23,"toi":21.97,"pim":4,"pts":26,"f":0,"teams":[]},{"n":"Kyle MacLean","pos":"C","gp":5,"toi":11.92,"pim":5,"pts":1,"f":1,"teams":["NYI"]},{"n":"Kyle Okposo","pos":"R","gp":17,"toi":8.55,"pim":10,"pts":2,"f":0,"teams":[]},{"n":"Kyle Palmieri","pos":"C","gp":11,"toi":17.8,"pim":16,"pts":8,"f":0,"teams":[]},{"n":"Lane Hutson","pos":"D","gp":24,"toi":25.33,"pim":12,"pts":21,"f":0,"teams":[]},{"n":"Lars Eller","pos":"C","gp":26,"toi":12.52,"pim":2,"pts":4,"f":0,"teams":[]},{"n":"Lawson Crouse","pos":"L","gp":6,"toi":21.55,"pim":2,"pts":5,"f":0,"teams":[]},{"n":"Leo Carlsson","pos":"C","gp":12,"toi":18.15,"pim":0,"pts":11,"f":0,"teams":[]},{"n":"Leon Draisaitl","pos":"C","gp":81,"toi":22.13,"pim":38,"pts":124,"f":0,"teams":[]},{"n":"Lian Bichsel","pos":"D","gp":24,"toi":13.07,"pim":32,"pts":1,"f":0,"teams":[]},{"n":"Logan Cooley","pos":"C","gp":6,"toi":22.35,"pim":10,"pts":3,"f":0,"teams":[]},{"n":"Logan O'Connor","pos":"R","gp":44,"toi":11.72,"pim":31,"pts":12,"f":1,"teams":["COL"]},{"n":"Logan Stankoven","pos":"C","gp":53,"toi":16.32,"pim":12,"pts":32,"f":0,"teams":[]},{"n":"Logan Stanley","pos":"D","gp":17,"toi":11.87,"pim":67,"pts":1,"f":1,"teams":["BUF"]},{"n":"Luke Evangelista","pos":"R","gp":6,"toi":13.38,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Luke Glendening","pos":"C","gp":43,"toi":11.57,"pim":10,"pts":6,"f":0,"teams":[]},{"n":"Luke Schenn","pos":"D","gp":29,"toi":15.93,"pim":43,"pts":2,"f":0,"teams":[]},{"n":"MacKenzie Weegar","pos":"D","gp":16,"toi":21.63,"pim":12,"pts":6,"f":0,"teams":[]},{"n":"Mackenzie MacEachern","pos":"L","gp":8,"toi":11.87,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Marat Khusnutdinov","pos":"C","gp":6,"toi":15.47,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Marc Staal","pos":"D","gp":21,"toi":20.93,"pim":10,"pts":0,"f":0,"teams":[]},{"n":"Marco Rossi","pos":"C","gp":6,"toi":11.13,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Marcus Foligno","pos":"L","gp":29,"toi":13.92,"pim":63,"pts":10,"f":0,"teams":[]},{"n":"Marcus Johansson","pos":"L","gp":28,"toi":16.0,"pim":2,"pts":10,"f":0,"teams":[]},{"n":"Marcus Pettersson","pos":"D","gp":7,"toi":21.27,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Mark Friedman","pos":"D","gp":6,"toi":10.92,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Mark Giordano","pos":"D","gp":18,"toi":16.92,"pim":13,"pts":4,"f":0,"teams":[]},{"n":"Mark Jankowski","pos":"L","gp":32,"toi":11.32,"pim":18,"pts":8,"f":0,"teams":[]},{"n":"Mark Kastelic","pos":"C","gp":6,"toi":11.42,"pim":11,"pts":1,"f":1,"teams":["BOS"]},{"n":"Mark Scheifele","pos":"C","gp":20,"toi":19.4,"pim":20,"pts":18,"f":0,"teams":[]},{"n":"Mark Stone","pos":"R","gp":56,"toi":19.4,"pim":20,"pts":47,"f":0,"teams":[]},{"n":"Martin Fehervary","pos":"D","gp":10,"toi":20.53,"pim":10,"pts":3,"f":0,"teams":[]},{"n":"Martin Necas","pos":"C","gp":60,"toi":18.52,"pim":8,"pts":39,"f":0,"teams":[]},{"n":"Mason Appleton","pos":"C","gp":23,"toi":15.38,"pim":20,"pts":9,"f":0,"teams":[]},{"n":"Mason Lohrei","pos":"D","gp":14,"toi":16.57,"pim":10,"pts":4,"f":0,"teams":[]},{"n":"Mason Marchment","pos":"L","gp":53,"toi":15.1,"pim":52,"pts":17,"f":0,"teams":[]},{"n":"Mason McTavish","pos":"C","gp":10,"toi":12.42,"pim":2,"pts":6,"f":0,"teams":[]},{"n":"Mathew Barzal","pos":"C","gp":11,"toi":18.95,"pim":6,"pts":7,"f":0,"teams":[]},{"n":"Mathew Dumba","pos":"D","gp":17,"toi":20.27,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Mathieu Joseph","pos":"R","gp":5,"toi":11.47,"pim":12,"pts":1,"f":0,"teams":[]},{"n":"Mats Zuccarello","pos":"R","gp":26,"toi":19.37,"pim":8,"pts":21,"f":0,"teams":[]},{"n":"Matt Boldy","pos":"L","gp":29,"toi":21.2,"pim":14,"pts":24,"f":0,"teams":[]},{"n":"Matt Duchene","pos":"C","gp":47,"toi":17.73,"pim":16,"pts":25,"f":0,"teams":[]},{"n":"Matt Martin","pos":"L","gp":9,"toi":10.12,"pim":32,"pts":1,"f":0,"teams":[]},{"n":"Matt Nieto","pos":"L","gp":7,"toi":11.68,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Matt Rempe","pos":"C","gp":11,"toi":6.12,"pim":10,"pts":1,"f":0,"teams":[]},{"n":"Matt Roy","pos":"D","gp":28,"toi":21.87,"pim":4,"pts":8,"f":0,"teams":[]},{"n":"Matt Savoie","pos":"C","gp":6,"toi":14.28,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Matthew Grzelcyk","pos":"D","gp":12,"toi":16.43,"pim":8,"pts":0,"f":0,"teams":[]},{"n":"Matthew Knies","pos":"L","gp":27,"toi":16.85,"pim":12,"pts":14,"f":0,"teams":[]},{"n":"Matthew Tkachuk","pos":"L","gp":79,"toi":18.88,"pim":158,"pts":79,"f":3,"teams":["CGY","FLA"]},{"n":"Mattias Ekholm","pos":"D","gp":54,"toi":21.68,"pim":28,"pts":27,"f":0,"teams":[]},{"n":"Mattias Janmark","pos":"C","gp":52,"toi":11.75,"pim":28,"pts":13,"f":0,"teams":[]},{"n":"Mattias Samuelsson","pos":"D","gp":13,"toi":22.37,"pim":2,"pts":7,"f":0,"teams":[]},{"n":"Matty Beniers","pos":"C","gp":14,"toi":17.8,"pim":4,"pts":7,"f":0,"teams":[]},{"n":"Matvei Michkov","pos":"R","gp":8,"toi":11.83,"pim":6,"pts":1,"f":0,"teams":[]},{"n":"Mavrik Bourque","pos":"C","gp":10,"toi":14.03,"pim":6,"pts":1,"f":0,"teams":[]},{"n":"Max Crozier","pos":"D","gp":5,"toi":14.47,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Max Domi","pos":"C","gp":53,"toi":13.55,"pim":95,"pts":30,"f":0,"teams":[]},{"n":"Max Pacioretty","pos":"L","gp":15,"toi":13.3,"pim":6,"pts":9,"f":0,"teams":[]},{"n":"Michael Amadio","pos":"R","gp":30,"toi":13.52,"pim":8,"pts":13,"f":0,"teams":[]},{"n":"Michael Bunting","pos":"L","gp":14,"toi":14.42,"pim":19,"pts":6,"f":0,"teams":[]},{"n":"Michael Carcone","pos":"L","gp":6,"toi":13.92,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Michael Eyssimont","pos":"C","gp":10,"toi":11.87,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Michael McCarron","pos":"C","gp":19,"toi":14.02,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Michael McLeod","pos":"C","gp":12,"toi":14.78,"pim":15,"pts":6,"f":1,"teams":["NJD"]},{"n":"Michael Raffl","pos":"L","gp":7,"toi":16.0,"pim":19,"pts":3,"f":1,"teams":["DAL"]},{"n":"Michael Stone","pos":"D","gp":9,"toi":13.03,"pim":4,"pts":5,"f":0,"teams":[]},{"n":"Mika Zibanejad","pos":"C","gp":43,"toi":20.78,"pim":12,"pts":44,"f":0,"teams":[]},{"n":"Mikael Backlund","pos":"C","gp":12,"toi":19.55,"pim":8,"pts":8,"f":0,"teams":[]},{"n":"Mikael Granlund","pos":"C","gp":34,"toi":18.58,"pim":12,"pts":23,"f":0,"teams":[]},{"n":"Mike Matheson","pos":"D","gp":31,"toi":24.93,"pim":28,"pts":11,"f":0,"teams":[]},{"n":"Mike Reilly","pos":"D","gp":12,"toi":16.62,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Mikey Anderson","pos":"D","gp":28,"toi":21.83,"pim":12,"pts":6,"f":0,"teams":[]},{"n":"Mikhail Sergachev","pos":"D","gp":37,"toi":23.62,"pim":38,"pts":19,"f":0,"teams":[]},{"n":"Mikko Rantanen","pos":"R","gp":62,"toi":21.43,"pim":36,"pts":78,"f":0,"teams":[]},{"n":"Milan Lucic","pos":"L","gp":12,"toi":9.38,"pim":33,"pts":1,"f":0,"teams":[]},{"n":"Miles Wood","pos":"L","gp":20,"toi":12.63,"pim":27,"pts":5,"f":1,"teams":["COL"]},{"n":"Miro Heiskanen","pos":"D","gp":59,"toi":27.12,"pim":22,"pts":41,"f":0,"teams":[]},{"n":"Mitch Marner","pos":"R","gp":60,"toi":22.37,"pim":14,"pts":67,"f":0,"teams":[]},{"n":"Mitchell Chaffee","pos":"R","gp":9,"toi":11.67,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Morgan Barron","pos":"C","gp":18,"toi":12.3,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Morgan Geekie","pos":"C","gp":32,"toi":14.77,"pim":24,"pts":13,"f":0,"teams":[]},{"n":"Morgan Rielly","pos":"D","gp":38,"toi":23.15,"pim":27,"pts":28,"f":1,"teams":["TOR"]},{"n":"Nate Schmidt","pos":"D","gp":37,"toi":17.75,"pim":6,"pts":16,"f":0,"teams":[]},{"n":"Nathan Bastian","pos":"R","gp":17,"toi":11.37,"pim":16,"pts":2,"f":0,"teams":[]},{"n":"Nathan MacKinnon","pos":"C","gp":58,"toi":22.43,"pim":24,"pts":71,"f":0,"teams":[]},{"n":"Nathan Walker","pos":"L","gp":11,"toi":12.32,"pim":24,"pts":4,"f":0,"teams":[]},{"n":"Nazem Kadri","pos":"C","gp":29,"toi":17.08,"pim":12,"pts":24,"f":0,"teams":[]},{"n":"Neal Pionk","pos":"D","gp":23,"toi":24.5,"pim":18,"pts":15,"f":0,"teams":[]},{"n":"Nic Dowd","pos":"C","gp":42,"toi":13.73,"pim":26,"pts":7,"f":0,"teams":[]},{"n":"Nick Bjugstad","pos":"C","gp":12,"toi":13.57,"pim":16,"pts":3,"f":0,"teams":[]},{"n":"Nick Blankenburg","pos":"D","gp":5,"toi":9.42,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Nick Cousins","pos":"C","gp":45,"toi":11.83,"pim":38,"pts":9,"f":0,"teams":[]},{"n":"Nick Foligno","pos":"L","gp":24,"toi":11.32,"pim":28,"pts":7,"f":0,"teams":[]},{"n":"Nick Jensen","pos":"D","gp":13,"toi":20.63,"pim":8,"pts":0,"f":0,"teams":[]},{"n":"Nick Leddy","pos":"D","gp":16,"toi":18.32,"pim":4,"pts":6,"f":0,"teams":[]},{"n":"Nick Paul","pos":"L","gp":45,"toi":16.83,"pim":20,"pts":14,"f":0,"teams":[]},{"n":"Nick Perbix","pos":"D","gp":13,"toi":16.37,"pim":6,"pts":4,"f":0,"teams":[]},{"n":"Nick Robertson","pos":"L","gp":9,"toi":9.85,"pim":6,"pts":2,"f":0,"teams":[]},{"n":"Nick Schmaltz","pos":"C","gp":6,"toi":23.13,"pim":2,"pts":4,"f":0,"teams":[]},{"n":"Nick Seeler","pos":"D","gp":10,"toi":15.1,"pim":28,"pts":1,"f":0,"teams":[]},{"n":"Nick Suzuki","pos":"C","gp":24,"toi":22.27,"pim":8,"pts":18,"f":0,"teams":[]},{"n":"Nicklas Backstrom","pos":"C","gp":6,"toi":18.0,"pim":4,"pts":6,"f":0,"teams":[]},{"n":"Nico Hischier","pos":"C","gp":17,"toi":21.1,"pim":2,"pts":11,"f":0,"teams":[]},{"n":"Nico Sturm","pos":"C","gp":29,"toi":9.13,"pim":2,"pts":7,"f":0,"teams":[]},{"n":"Nicolas Aube-Kubel","pos":"R","gp":17,"toi":10.2,"pim":6,"pts":0,"f":0,"teams":[]},{"n":"Nicolas Deslauriers","pos":"L","gp":6,"toi":7.37,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Nicolas Hague","pos":"D","gp":34,"toi":17.72,"pim":46,"pts":8,"f":2,"teams":["VGK"]},{"n":"Nicolas Roy","pos":"C","gp":53,"toi":13.95,"pim":49,"pts":21,"f":0,"teams":[]},{"n":"Nikita Kucherov","pos":"R","gp":46,"toi":21.08,"pim":39,"pts":50,"f":1,"teams":["TBL"]},{"n":"Nikita Zadorov","pos":"D","gp":31,"toi":19.27,"pim":87,"pts":12,"f":0,"teams":[]},{"n":"Niko Mikkola","pos":"D","gp":65,"toi":18.17,"pim":79,"pts":13,"f":0,"teams":[]},{"n":"Nikolaj Ehlers","pos":"L","gp":32,"toi":18.08,"pim":10,"pts":27,"f":0,"teams":[]},{"n":"Nikolas Matinpalo","pos":"D","gp":10,"toi":16.2,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Nils Aman","pos":"C","gp":5,"toi":9.45,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Nils Hoglander","pos":"L","gp":11,"toi":10.0,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Nils Lundkvist","pos":"D","gp":16,"toi":7.53,"pim":4,"pts":3,"f":0,"teams":[]},{"n":"Nino Niederreiter","pos":"R","gp":37,"toi":15.82,"pim":26,"pts":17,"f":0,"teams":[]},{"n":"Noah Cates","pos":"L","gp":8,"toi":16.33,"pim":0,"pts":4,"f":0,"teams":[]},{"n":"Noah Dobson","pos":"D","gp":24,"toi":22.02,"pim":10,"pts":4,"f":0,"teams":[]},{"n":"Noah Hanifin","pos":"D","gp":52,"toi":23.15,"pim":8,"pts":20,"f":0,"teams":[]},{"n":"Noah Juulsen","pos":"D","gp":7,"toi":11.43,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Noel Acciari","pos":"C","gp":26,"toi":12.98,"pim":14,"pts":3,"f":0,"teams":[]},{"n":"Oliver Bjorkstrand","pos":"R","gp":18,"toi":16.32,"pim":0,"pts":8,"f":0,"teams":[]},{"n":"Oliver Ekman-Larsson","pos":"D","gp":37,"toi":16.72,"pim":32,"pts":10,"f":0,"teams":[]},{"n":"Oliver Kapanen","pos":"C","gp":10,"toi":7.92,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Oliver Kylington","pos":"D","gp":12,"toi":16.25,"pim":8,"pts":3,"f":0,"teams":[]},{"n":"Olli Maatta","pos":"D","gp":7,"toi":16.92,"pim":0,"pts":0,"f":0,"teams":[]},{"n":"Ondrej Kase","pos":"R","gp":7,"toi":10.37,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Ondrej Palat","pos":"L","gp":40,"toi":17.03,"pim":18,"pts":30,"f":0,"teams":[]},{"n":"Oskar Bäck","pos":"C","gp":17,"toi":12.03,"pim":2,"pts":3,"f":0,"teams":[]},{"n":"Oskar Sundqvist","pos":"C","gp":8,"toi":14.97,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Owen Power","pos":"D","gp":13,"toi":21.47,"pim":0,"pts":6,"f":0,"teams":[]},{"n":"Owen Tippett","pos":"R","gp":6,"toi":17.23,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Parker Kelly","pos":"C","gp":20,"toi":11.7,"pim":26,"pts":5,"f":0,"teams":[]},{"n":"Parker Wotherspoon","pos":"D","gp":16,"toi":19.27,"pim":18,"pts":3,"f":0,"teams":[]},{"n":"Patric Hornqvist","pos":"R","gp":10,"toi":10.8,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Patrice Bergeron","pos":"C","gp":10,"toi":18.58,"pim":4,"pts":8,"f":0,"teams":[]},{"n":"Patrick Kane","pos":"R","gp":7,"toi":17.37,"pim":6,"pts":6,"f":0,"teams":[]},{"n":"Patrick Maroon","pos":"L","gp":42,"toi":9.37,"pim":66,"pts":9,"f":0,"teams":[]},{"n":"Patrik Nemeth","pos":"D","gp":5,"toi":15.8,"pim":8,"pts":0,"f":0,"teams":[]},{"n":"Paul Cotter","pos":"L","gp":5,"toi":14.42,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Paul Stastny","pos":"C","gp":15,"toi":12.3,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Pavel Buchnevich","pos":"L","gp":19,"toi":19.53,"pim":20,"pts":19,"f":0,"teams":[]},{"n":"Pavel Dorofeyev","pos":"R","gp":31,"toi":16.85,"pim":2,"pts":18,"f":0,"teams":[]},{"n":"Pavel Mintyukov","pos":"D","gp":12,"toi":19.43,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Pavel Zacha","pos":"C","gp":26,"toi":17.93,"pim":8,"pts":15,"f":0,"teams":[]},{"n":"Peyton Krebs","pos":"C","gp":13,"toi":14.58,"pim":22,"pts":6,"f":0,"teams":[]},{"n":"Philip Broberg","pos":"D","gp":27,"toi":14.0,"pim":6,"pts":5,"f":0,"teams":[]},{"n":"Phillip Danault","pos":"C","gp":43,"toi":18.15,"pim":26,"pts":29,"f":0,"teams":[]},{"n":"Phillip Di Giuseppe","pos":"L","gp":11,"toi":10.38,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Pierre Engvall","pos":"L","gp":18,"toi":15.52,"pim":14,"pts":7,"f":0,"teams":[]},{"n":"Pierre-Edouard Bellemare","pos":"L","gp":29,"toi":10.83,"pim":6,"pts":5,"f":0,"teams":[]},{"n":"Pierre-Luc Dubois","pos":"C","gp":20,"toi":17.48,"pim":40,"pts":8,"f":0,"teams":[]},{"n":"Pius Suter","pos":"C","gp":13,"toi":14.37,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Pontus Holmberg","pos":"R","gp":19,"toi":12.33,"pim":6,"pts":1,"f":0,"teams":[]},{"n":"Porter Martone","pos":"R","gp":10,"toi":16.8,"pim":6,"pts":5,"f":0,"teams":[]},{"n":"Quinn Hughes","pos":"D","gp":24,"toi":27.42,"pim":10,"pts":25,"f":0,"teams":[]},{"n":"Quinton Byfield","pos":"R","gp":23,"toi":17.77,"pim":18,"pts":14,"f":0,"teams":[]},{"n":"Radek Faksa","pos":"C","gp":47,"toi":13.55,"pim":22,"pts":11,"f":0,"teams":[]},{"n":"Radko Gudas","pos":"D","gp":32,"toi":16.03,"pim":40,"pts":5,"f":0,"teams":[]},{"n":"Rasmus Andersson","pos":"D","gp":34,"toi":22.9,"pim":41,"pts":12,"f":1,"teams":["CGY"]},{"n":"Rasmus Dahlin","pos":"D","gp":13,"toi":23.97,"pim":20,"pts":14,"f":0,"teams":[]},{"n":"Rasmus Kupari","pos":"C","gp":11,"toi":7.78,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Rasmus Ristolainen","pos":"D","gp":10,"toi":25.0,"pim":20,"pts":5,"f":0,"teams":[]},{"n":"Rasmus Sandin","pos":"D","gp":11,"toi":21.25,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Reilly Smith","pos":"R","gp":40,"toi":15.7,"pim":20,"pts":20,"f":0,"teams":[]},{"n":"Rickard Rakell","pos":"R","gp":8,"toi":17.67,"pim":0,"pts":4,"f":0,"teams":[]},{"n":"Ridly Greig","pos":"C","gp":10,"toi":18.28,"pim":10,"pts":2,"f":0,"teams":[]},{"n":"Riley Nash","pos":"C","gp":8,"toi":7.48,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Robert Bortuzzo","pos":"D","gp":15,"toi":11.6,"pim":20,"pts":1,"f":0,"teams":[]},{"n":"Robert Thomas","pos":"C","gp":19,"toi":19.58,"pim":14,"pts":14,"f":0,"teams":[]},{"n":"Roman Josi","pos":"D","gp":10,"toi":25.87,"pim":2,"pts":5,"f":0,"teams":[]},{"n":"Roope Hintz","pos":"C","gp":57,"toi":17.83,"pim":26,"pts":48,"f":0,"teams":[]},{"n":"Ross Colton","pos":"C","gp":52,"toi":12.3,"pim":35,"pts":22,"f":1,"teams":["TBL"]},{"n":"Ross Johnston","pos":"L","gp":5,"toi":10.58,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Ryan Donato","pos":"C","gp":14,"toi":9.08,"pim":12,"pts":2,"f":0,"teams":[]},{"n":"Ryan Graves","pos":"D","gp":10,"toi":19.8,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Ryan Hartman","pos":"R","gp":28,"toi":18.43,"pim":38,"pts":23,"f":0,"teams":[]},{"n":"Ryan Leonard","pos":"R","gp":8,"toi":10.15,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Ryan Lindgren","pos":"D","gp":47,"toi":20.5,"pim":30,"pts":13,"f":0,"teams":[]},{"n":"Ryan Lomberg","pos":"L","gp":26,"toi":9.83,"pim":34,"pts":2,"f":0,"teams":[]},{"n":"Ryan McDonagh","pos":"D","gp":41,"toi":21.75,"pim":26,"pts":10,"f":0,"teams":[]},{"n":"Ryan McLeod","pos":"C","gp":65,"toi":14.55,"pim":28,"pts":18,"f":0,"teams":[]},{"n":"Ryan Nugent-Hopkins","pos":"C","gp":81,"toi":19.92,"pim":34,"pts":72,"f":0,"teams":[]},{"n":"Ryan O'Reilly","pos":"C","gp":29,"toi":21.03,"pim":7,"pts":23,"f":1,"teams":["TOR"]},{"n":"Ryan Poehling","pos":"C","gp":11,"toi":12.77,"pim":4,"pts":5,"f":0,"teams":[]},{"n":"Ryan Pulock","pos":"D","gp":11,"toi":23.98,"pim":6,"pts":7,"f":0,"teams":[]},{"n":"Ryan Reaves","pos":"R","gp":29,"toi":8.97,"pim":28,"pts":1,"f":0,"teams":[]},{"n":"Ryan Shea","pos":"D","gp":6,"toi":16.83,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Ryan Strome","pos":"C","gp":19,"toi":18.3,"pim":10,"pts":9,"f":0,"teams":[]},{"n":"Ryan Suter","pos":"D","gp":50,"toi":20.65,"pim":36,"pts":14,"f":0,"teams":[]},{"n":"Saku Maenalanen","pos":"R","gp":5,"toi":8.52,"pim":12,"pts":1,"f":0,"teams":[]},{"n":"Sam Bennett","pos":"C","gp":72,"toi":17.97,"pim":132,"pts":54,"f":0,"teams":[]},{"n":"Sam Carrick","pos":"C","gp":11,"toi":8.97,"pim":14,"pts":1,"f":0,"teams":[]},{"n":"Sam Lafferty","pos":"C","gp":20,"toi":9.53,"pim":4,"pts":3,"f":0,"teams":[]},{"n":"Sam Malinski","pos":"D","gp":16,"toi":17.4,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Sam Reinhart","pos":"C","gp":76,"toi":21.4,"pim":32,"pts":56,"f":0,"teams":[]},{"n":"Sam Steel","pos":"C","gp":48,"toi":14.17,"pim":24,"pts":14,"f":0,"teams":[]},{"n":"Samuel Girard","pos":"D","gp":36,"toi":20.07,"pim":6,"pts":11,"f":0,"teams":[]},{"n":"Samuel Helenius","pos":"C","gp":10,"toi":5.5,"pim":14,"pts":1,"f":0,"teams":[]},{"n":"Scott Laughton","pos":"C","gp":17,"toi":14.47,"pim":8,"pts":2,"f":0,"teams":[]},{"n":"Scott Mayfield","pos":"D","gp":6,"toi":21.45,"pim":2,"pts":3,"f":0,"teams":[]},{"n":"Scott Morrow","pos":"D","gp":5,"toi":10.48,"pim":2,"pts":0,"f":0,"teams":[]},{"n":"Scott Perunovich","pos":"D","gp":7,"toi":10.82,"pim":0,"pts":4,"f":0,"teams":[]},{"n":"Sean Couturier","pos":"C","gp":10,"toi":17.47,"pim":8,"pts":4,"f":0,"teams":[]},{"n":"Sean Durzi","pos":"D","gp":19,"toi":18.3,"pim":12,"pts":6,"f":0,"teams":[]},{"n":"Sean Kuraly","pos":"C","gp":6,"toi":12.65,"pim":2,"pts":2,"f":0,"teams":[]},{"n":"Sean Monahan","pos":"C","gp":5,"toi":18.35,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Sean Walker","pos":"D","gp":44,"toi":19.93,"pim":24,"pts":6,"f":0,"teams":[]},{"n":"Sebastian Aho","pos":"D","gp":6,"toi":15.8,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Sebastian Aho","pos":"C","gp":74,"toi":20.6,"pim":44,"pts":62,"f":0,"teams":[]},{"n":"Seth Jarvis","pos":"R","gp":74,"toi":19.17,"pim":14,"pts":54,"f":0,"teams":[]},{"n":"Seth Jones","pos":"D","gp":23,"toi":25.5,"pim":10,"pts":9,"f":0,"teams":[]},{"n":"Shane Pinto","pos":"C","gp":10,"toi":20.58,"pim":4,"pts":2,"f":0,"teams":[]},{"n":"Shayne Gostisbehere","pos":"D","gp":49,"toi":18.23,"pim":24,"pts":24,"f":0,"teams":[]},{"n":"Shea Theodore","pos":"D","gp":61,"toi":23.0,"pim":20,"pts":36,"f":0,"teams":[]},{"n":"Sidney Crosby","pos":"C","gp":12,"toi":20.68,"pim":8,"pts":15,"f":0,"teams":[]},{"n":"Simon Benoit","pos":"D","gp":20,"toi":17.92,"pim":14,"pts":2,"f":0,"teams":[]},{"n":"Stefan Noesen","pos":"R","gp":31,"toi":14.23,"pim":42,"pts":14,"f":2,"teams":["CAR"]},{"n":"Steven Lorentz","pos":"C","gp":34,"toi":9.13,"pim":21,"pts":5,"f":1,"teams":["CAR"]},{"n":"Steven Stamkos","pos":"C","gp":34,"toi":19.13,"pim":36,"pts":29,"f":2,"teams":["TBL"]},{"n":"T.J. Oshie","pos":"R","gp":10,"toi":19.47,"pim":4,"pts":8,"f":0,"teams":[]},{"n":"TJ Brodie","pos":"D","gp":19,"toi":22.82,"pim":18,"pts":5,"f":0,"teams":[]},{"n":"Tage Thompson","pos":"C","gp":13,"toi":19.97,"pim":22,"pts":15,"f":0,"teams":[]},{"n":"Tanner Jeannot","pos":"L","gp":17,"toi":12.47,"pim":13,"pts":3,"f":0,"teams":[]},{"n":"Tanner Pearson","pos":"L","gp":8,"toi":8.82,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Taylor Hall","pos":"L","gp":48,"toi":15.57,"pim":26,"pts":37,"f":0,"teams":[]},{"n":"Taylor Raddysh","pos":"R","gp":7,"toi":11.18,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Teddy Blueger","pos":"C","gp":26,"toi":12.85,"pim":8,"pts":5,"f":0,"teams":[]},{"n":"Teuvo Teravainen","pos":"C","gp":31,"toi":17.7,"pim":4,"pts":18,"f":0,"teams":[]},{"n":"Thomas Chabot","pos":"D","gp":10,"toi":27.42,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Thomas Harley","pos":"D","gp":62,"toi":22.15,"pim":26,"pts":27,"f":0,"teams":[]},{"n":"Tim Stützle","pos":"C","gp":10,"toi":22.22,"pim":2,"pts":6,"f":0,"teams":[]},{"n":"Tim Washe","pos":"C","gp":12,"toi":13.72,"pim":4,"pts":1,"f":0,"teams":[]},{"n":"Timo Meier","pos":"R","gp":16,"toi":18.42,"pim":28,"pts":8,"f":0,"teams":[]},{"n":"Timothy Liljegren","pos":"D","gp":13,"toi":17.12,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Tom Wilson","pos":"R","gp":15,"toi":18.52,"pim":30,"pts":11,"f":0,"teams":[]},{"n":"Tomas Hertl","pos":"C","gp":40,"toi":15.75,"pim":8,"pts":20,"f":0,"teams":[]},{"n":"Tomas Nosek","pos":"L","gp":30,"toi":11.67,"pim":4,"pts":7,"f":0,"teams":[]},{"n":"Tomas Tatar","pos":"L","gp":16,"toi":13.37,"pim":6,"pts":1,"f":0,"teams":[]},{"n":"Tommy Novak","pos":"C","gp":12,"toi":12.25,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Tony DeAngelo","pos":"D","gp":23,"toi":19.77,"pim":18,"pts":12,"f":0,"teams":[]},{"n":"Travis Konecny","pos":"R","gp":10,"toi":18.3,"pim":26,"pts":5,"f":0,"teams":[]},{"n":"Travis Sanheim","pos":"D","gp":10,"toi":26.47,"pim":6,"pts":3,"f":0,"teams":[]},{"n":"Trent Frederic","pos":"C","gp":48,"toi":11.42,"pim":71,"pts":9,"f":1,"teams":["EDM"]},{"n":"Trevor Lewis","pos":"C","gp":19,"toi":11.07,"pim":14,"pts":5,"f":0,"teams":[]},{"n":"Trevor Moore","pos":"L","gp":28,"toi":18.77,"pim":20,"pts":15,"f":0,"teams":[]},{"n":"Trevor Zegras","pos":"C","gp":10,"toi":18.08,"pim":26,"pts":6,"f":0,"teams":[]},{"n":"Trevor van Riemsdyk","pos":"D","gp":19,"toi":15.73,"pim":4,"pts":4,"f":0,"teams":[]},{"n":"Troy Stecher","pos":"D","gp":12,"toi":15.12,"pim":2,"pts":4,"f":0,"teams":[]},{"n":"Troy Terry","pos":"R","gp":12,"toi":17.93,"pim":0,"pts":11,"f":0,"teams":[]},{"n":"Ty Dellandrea","pos":"C","gp":22,"toi":14.25,"pim":24,"pts":4,"f":0,"teams":[]},{"n":"Ty Emberson","pos":"D","gp":15,"toi":10.57,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Tye Kartye","pos":"L","gp":10,"toi":12.35,"pim":2,"pts":5,"f":0,"teams":[]},{"n":"Tyler Bertuzzi","pos":"L","gp":14,"toi":18.25,"pim":32,"pts":14,"f":0,"teams":[]},{"n":"Tyler Bozak","pos":"C","gp":12,"toi":9.68,"pim":0,"pts":2,"f":0,"teams":[]},{"n":"Tyler Kleven","pos":"D","gp":8,"toi":16.57,"pim":8,"pts":2,"f":0,"teams":[]},{"n":"Tyler Motte","pos":"C","gp":27,"toi":11.5,"pim":18,"pts":3,"f":0,"teams":[]},{"n":"Tyler Myers","pos":"D","gp":17,"toi":19.55,"pim":10,"pts":1,"f":0,"teams":[]},{"n":"Tyler Seguin","pos":"C","gp":63,"toi":16.6,"pim":20,"pts":34,"f":0,"teams":[]},{"n":"Tyler Toffoli","pos":"C","gp":17,"toi":15.72,"pim":6,"pts":7,"f":0,"teams":[]},{"n":"Tyson Barrie","pos":"D","gp":17,"toi":18.27,"pim":10,"pts":6,"f":0,"teams":[]},{"n":"Tyson Foerster","pos":"R","gp":10,"toi":18.42,"pim":6,"pts":1,"f":0,"teams":[]},{"n":"Tyson Hinds","pos":"D","gp":9,"toi":11.02,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Tyson Jost","pos":"C","gp":6,"toi":11.6,"pim":4,"pts":0,"f":0,"teams":[]},{"n":"Tyson Kozak","pos":"C","gp":6,"toi":11.42,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Uvis Balinskis","pos":"D","gp":5,"toi":12.58,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Valeri Nichushkin","pos":"R","gp":49,"toi":19.38,"pim":10,"pts":34,"f":0,"teams":[]},{"n":"Vasily Podkolzin","pos":"R","gp":30,"toi":11.92,"pim":35,"pts":16,"f":1,"teams":["EDM"]},{"n":"Victor Hedman","pos":"D","gp":38,"toi":24.65,"pim":12,"pts":32,"f":0,"teams":[]},{"n":"Victor Olofsson","pos":"L","gp":9,"toi":14.37,"pim":0,"pts":4,"f":0,"teams":[]},{"n":"Viktor Arvidsson","pos":"L","gp":30,"toi":14.38,"pim":8,"pts":19,"f":0,"teams":[]},{"n":"Vince Dunn","pos":"D","gp":14,"toi":23.17,"pim":22,"pts":7,"f":0,"teams":[]},{"n":"Vincent Desharnais","pos":"D","gp":28,"toi":15.68,"pim":30,"pts":3,"f":0,"teams":[]},{"n":"Vincent Trocheck","pos":"C","gp":37,"toi":20.32,"pim":34,"pts":31,"f":0,"teams":[]},{"n":"Vladimir Tarasenko","pos":"R","gp":54,"toi":14.58,"pim":6,"pts":27,"f":0,"teams":[]},{"n":"Vladislav Gavrikov","pos":"D","gp":17,"toi":20.87,"pim":4,"pts":5,"f":0,"teams":[]},{"n":"Vladislav Namestnikov","pos":"C","gp":29,"toi":15.3,"pim":36,"pts":11,"f":0,"teams":[]},{"n":"Warren Foegele","pos":"L","gp":57,"toi":12.22,"pim":43,"pts":15,"f":0,"teams":[]},{"n":"Will Cuylle","pos":"L","gp":16,"toi":11.28,"pim":8,"pts":2,"f":0,"teams":[]},{"n":"William Borgen","pos":"D","gp":14,"toi":17.68,"pim":8,"pts":3,"f":0,"teams":[]},{"n":"William Carrier","pos":"L","gp":59,"toi":10.5,"pim":40,"pts":11,"f":0,"teams":[]},{"n":"William Karlsson","pos":"C","gp":55,"toi":17.38,"pim":6,"pts":34,"f":0,"teams":[]},{"n":"William Nylander","pos":"R","gp":35,"toi":19.12,"pim":14,"pts":35,"f":0,"teams":[]},{"n":"Wyatt Johnston","pos":"C","gp":62,"toi":19.45,"pim":14,"pts":38,"f":0,"teams":[]},{"n":"Yakov Trenin","pos":"C","gp":29,"toi":11.15,"pim":14,"pts":8,"f":0,"teams":[]},{"n":"Yanni Gourde","pos":"C","gp":26,"toi":17.57,"pim":24,"pts":15,"f":0,"teams":[]},{"n":"Zac Dalpe","pos":"C","gp":13,"toi":6.1,"pim":2,"pts":1,"f":0,"teams":[]},{"n":"Zach Benson","pos":"L","gp":13,"toi":17.1,"pim":64,"pts":9,"f":0,"teams":[]},{"n":"Zach Bogosian","pos":"D","gp":42,"toi":12.7,"pim":15,"pts":5,"f":0,"teams":[]},{"n":"Zach Hyman","pos":"L","gp":74,"toi":19.85,"pim":40,"pts":62,"f":0,"teams":[]},{"n":"Zach Parise","pos":"L","gp":17,"toi":14.72,"pim":2,"pts":3,"f":0,"teams":[]},{"n":"Zach Whitecloud","pos":"D","gp":39,"toi":17.85,"pim":31,"pts":10,"f":1,"teams":["VGK"]},{"n":"Zachary Aston-Reese","pos":"L","gp":6,"toi":8.88,"pim":0,"pts":1,"f":0,"teams":[]},{"n":"Zachary Bolduc","pos":"R","gp":26,"toi":11.9,"pim":38,"pts":8,"f":0,"teams":[]},{"n":"Zack Kassian","pos":"R","gp":16,"toi":8.12,"pim":12,"pts":4,"f":0,"teams":[]},{"n":"Zemgus Girgensons","pos":"C","gp":12,"toi":11.37,"pim":4,"pts":0,"f":0,"teams":[]}],"enforcers":[{"n":"Mathieu Olivier","pos":"R","gp":3,"pim":12},{"n":"Ryan Reaves","pos":"R","gp":29,"pim":28},{"n":"Nicolas Deslauriers","pos":"L","gp":6,"pim":4},{"n":"Arber Xhekaj","pos":"D","gp":16,"pim":32}],"cards":{"2021-22_CAR_Steven-Lorentz":{"name":"Steven Lorentz","team":"CAR","pos":"C","pim":21,"num":"78","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_CAR_Steven-Lorentz.png","alt":"Steven Lorentz"},"2021-22_CGY_Matthew-Tkachuk":{"name":"Matthew Tkachuk","team":"CGY","pos":"L","pim":158,"num":"19","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_CGY_Matthew-Tkachuk.png","alt":"Matthew Tkachuk"},"2021-22_CGY_Rasmus-Andersson":{"name":"Rasmus Andersson","team":"CGY","pos":"D","pim":41,"num":"4","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_CGY_Rasmus-Andersson.png","alt":"Rasmus Andersson"},"2021-22_COL_Logan-O-Connor":{"name":"Logan O'Connor","team":"COL","pos":"R","pim":31,"num":"25","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_COL_Logan-O-Connor.png","alt":"Logan O'Connor"},"2021-22_DAL_John-Klingberg":{"name":"John Klingberg","team":"DAL","pos":"D","pim":28,"num":"3","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_DAL_John-Klingberg.png","alt":"John Klingberg"},"2021-22_DAL_Michael-Raffl":{"name":"Michael Raffl","team":"DAL","pos":"L","pim":19,"num":"18","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_DAL_Michael-Raffl.png","alt":"Michael Raffl"},"2021-22_FLA_Aaron-Ekblad":{"name":"Aaron Ekblad","team":"FLA","pos":"D","pim":85,"num":"5","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_FLA_Aaron-Ekblad.png","alt":"Aaron Ekblad"},"2021-22_NYR_Alexis-Lafreniere":{"name":"Alexis Lafrenière","team":"NYR","pos":"L","pim":17,"num":"13","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_NYR_Alexis-Lafreniere.png","alt":"Alexis Lafrenière"},"2021-22_NYR_Frank-Vatrano":{"name":"Frank Vatrano","team":"NYR","pos":"R","pim":13,"num":"77","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_NYR_Frank-Vatrano.png","alt":"Frank Vatrano"},"2021-22_NYR_Jacob-Trouba":{"name":"Jacob Trouba","team":"NYR","pos":"D","pim":57,"num":"8","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_NYR_Jacob-Trouba.png","alt":"Jacob Trouba"},"2021-22_TBL_Brandon-Hagel":{"name":"Brandon Hagel","team":"TBL","pos":"L","pim":45,"num":"38","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_TBL_Brandon-Hagel.png","alt":"Brandon Hagel"},"2021-22_TBL_Jan-Rutta":{"name":"Jan Rutta","team":"TBL","pos":"D","pim":17,"num":"44","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_TBL_Jan-Rutta.png","alt":"Jan Rutta"},"2021-22_TBL_Ross-Colton":{"name":"Ross Colton","team":"TBL","pos":"C","pim":35,"num":"79","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_TBL_Ross-Colton.png","alt":"Ross Colton"},"2021-22_TBL_Steven-Stamkos":{"name":"Steven Stamkos","team":"TBL","pos":"C","pim":36,"num":"91","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_TBL_Steven-Stamkos.png","alt":"Steven Stamkos"},"2021-22_TOR_Morgan-Rielly":{"name":"Morgan Rielly","team":"TOR","pos":"D","pim":27,"num":"44","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_TOR_Morgan-Rielly.png","alt":"Morgan Rielly"},"2021-22_WSH_Anthony-Mantha":{"name":"Anthony Mantha","team":"WSH","pos":"R","pim":35,"num":"39","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2021-22_WSH_Anthony-Mantha.png","alt":"Anthony Mantha"},"2022-23_BOS_Derek-Forbort":{"name":"Derek Forbort","team":"BOS","pos":"D","pim":31,"num":"28","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_BOS_Derek-Forbort.png","alt":"Derek Forbort"},"2022-23_CAR_Stefan-Noesen":{"name":"Stefan Noesen","team":"CAR","pos":"R","pim":42,"num":"23","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_CAR_Stefan-Noesen.png","alt":"Stefan Noesen"},"2022-23_EDM_Brett-Kulak":{"name":"Brett Kulak","team":"EDM","pos":"D","pim":49,"num":"27","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_EDM_Brett-Kulak.png","alt":"Brett Kulak"},"2022-23_EDM_Darnell-Nurse":{"name":"Darnell Nurse","team":"EDM","pos":"D","pim":94,"num":"25","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_EDM_Darnell-Nurse.png","alt":"Darnell Nurse"},"2022-23_EDM_Klim-Kostin":{"name":"Klim Kostin","team":"EDM","pos":"C","pim":9,"num":"21","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_EDM_Klim-Kostin.png","alt":"Klim Kostin"},"2022-23_FLA_Brandon-Montour":{"name":"Brandon Montour","team":"FLA","pos":"D","pim":57,"num":"62","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_FLA_Brandon-Montour.png","alt":"Brandon Montour"},"2022-23_NJD_Erik-Haula":{"name":"Erik Haula","team":"NJD","pos":"L","pim":25,"num":"56","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_NJD_Erik-Haula.png","alt":"Erik Haula"},"2022-23_NJD_Kevin-Bahl":{"name":"Kevin Bahl","team":"NJD","pos":"D","pim":31,"num":"88","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_NJD_Kevin-Bahl.png","alt":"Kevin Bahl"},"2022-23_NJD_Michael-McLeod":{"name":"Michael McLeod","team":"NJD","pos":"C","pim":15,"num":"20","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_NJD_Michael-McLeod.png","alt":"Michael McLeod"},"2022-23_NYR_Barclay-Goodrow":{"name":"Barclay Goodrow","team":"NYR","pos":"C","pim":47,"num":"21","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_NYR_Barclay-Goodrow.png","alt":"Barclay Goodrow"},"2022-23_NYR_Braden-Schneider":{"name":"Braden Schneider","team":"NYR","pos":"D","pim":31,"num":"4","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_NYR_Braden-Schneider.png","alt":"Braden Schneider"},"2022-23_TBL_Nikita-Kucherov":{"name":"Nikita Kucherov","team":"TBL","pos":"R","pim":39,"num":"86","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TBL_Nikita-Kucherov.png","alt":"Nikita Kucherov"},"2022-23_TBL_Steven-Stamkos":{"name":"Steven Stamkos","team":"TBL","pos":"C","pim":36,"num":"91","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TBL_Steven-Stamkos.png","alt":"Steven Stamkos"},"2022-23_TOR_Auston-Matthews":{"name":"Auston Matthews","team":"TOR","pos":"C","pim":11,"num":"34","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TOR_Auston-Matthews.png","alt":"Auston Matthews"},"2022-23_TOR_Ryan-O-Reilly":{"name":"Ryan O'Reilly","team":"TOR","pos":"C","pim":7,"num":"90","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TOR_Ryan-O-Reilly.png","alt":"Ryan O'Reilly"},"2022-23_VGK_Brett-Howden":{"name":"Brett Howden","team":"VGK","pos":"C","pim":41,"num":"21","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_VGK_Brett-Howden.png","alt":"Brett Howden"},"2022-23_VGK_Keegan-Kolesar":{"name":"Keegan Kolesar","team":"VGK","pos":"R","pim":64,"num":"55","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_VGK_Keegan-Kolesar.png","alt":"Keegan Kolesar"},"2022-23_VGK_Nicolas-Hague":{"name":"Nicolas Hague","team":"VGK","pos":"D","pim":46,"num":"14","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_VGK_Nicolas-Hague.png","alt":"Nicolas Hague"},"2022-23_VGK_Zach-Whitecloud":{"name":"Zach Whitecloud","team":"VGK","pos":"D","pim":31,"num":"2","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_VGK_Zach-Whitecloud.png","alt":"Zach Whitecloud"},"2022-23_WPG_Brenden-Dillon":{"name":"Brenden Dillon","team":"WPG","pos":"D","pim":13,"num":"5","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_WPG_Brenden-Dillon.png","alt":"Brenden Dillon"},"2023-24_BOS_David-Pastrnak":{"name":"David Pastrnak","team":"BOS","pos":"R","pim":37,"num":"88","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_BOS_David-Pastrnak.png","alt":"David Pastrnak"},"2023-24_CAR_Stefan-Noesen":{"name":"Stefan Noesen","team":"CAR","pos":"R","pim":42,"num":"23","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_CAR_Stefan-Noesen.png","alt":"Stefan Noesen"},"2023-24_COL_Miles-Wood":{"name":"Miles Wood","team":"COL","pos":"L","pim":27,"num":"28","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_COL_Miles-Wood.png","alt":"Miles Wood"},"2023-24_EDM_Evander-Kane":{"name":"Evander Kane","team":"EDM","pos":"L","pim":164,"num":"91","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_EDM_Evander-Kane.png","alt":"Evander Kane"},"2023-24_FLA_Matthew-Tkachuk":{"name":"Matthew Tkachuk","team":"FLA","pos":"L","pim":158,"num":"19","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_FLA_Matthew-Tkachuk.png","alt":"Matthew Tkachuk"},"2023-24_LAK_Andreas-Englund":{"name":"Andreas Englund","team":"LAK","pos":"D","pim":9,"num":"28","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_LAK_Andreas-Englund.png","alt":"Andreas Englund"},"2023-24_NYI_Kyle-MacLean":{"name":"Kyle MacLean","team":"NYI","pos":"C","pim":5,"num":"32","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_NYI_Kyle-MacLean.png","alt":"Kyle MacLean"},"2023-24_WPG_Adam-Lowry":{"name":"Adam Lowry","team":"WPG","pos":"C","pim":25,"num":"17","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2023-24_WPG_Adam-Lowry.png","alt":"Adam Lowry"},"2024-25_EDM_Darnell-Nurse":{"name":"Darnell Nurse","team":"EDM","pos":"D","pim":94,"num":"25","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2024-25_EDM_Darnell-Nurse.png","alt":"Darnell Nurse"},"2024-25_EDM_Trent-Frederic":{"name":"Trent Frederic","team":"EDM","pos":"C","pim":71,"num":"25","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2024-25_EDM_Trent-Frederic.png","alt":"Trent Frederic"},"2024-25_FLA_Jonah-Gadjovich":{"name":"Jonah Gadjovich","team":"FLA","pos":"L","pim":33,"num":"12","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2024-25_FLA_Jonah-Gadjovich.png","alt":"Jonah Gadjovich"},"2024-25_VGK_Nicolas-Hague":{"name":"Nicolas Hague","team":"VGK","pos":"D","pim":46,"num":"14","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2024-25_VGK_Nicolas-Hague.png","alt":"Nicolas Hague"},"2025-26_ANA_Jeff-Viel":{"name":"Jeff Viel","team":"ANA","pos":"L","pim":17,"num":"28","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_ANA_Jeff-Viel.png","alt":"Jeff Viel"},"2025-26_BOS_Mark-Kastelic":{"name":"Mark Kastelic","team":"BOS","pos":"C","pim":11,"num":"47","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_BOS_Mark-Kastelic.png","alt":"Mark Kastelic"},"2025-26_BUF_Logan-Stanley":{"name":"Logan Stanley","team":"BUF","pos":"D","pim":67,"num":"64","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_BUF_Logan-Stanley.png","alt":"Logan Stanley"},"2025-26_CAR_Jordan-Staal":{"name":"Jordan Staal","team":"CAR","pos":"C","pim":33,"num":"11","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_CAR_Jordan-Staal.png","alt":"Jordan Staal"},"2025-26_EDM_Vasily-Podkolzin":{"name":"Vasily Podkolzin","team":"EDM","pos":"R","pim":35,"num":"92","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_EDM_Vasily-Podkolzin.png","alt":"Vasily Podkolzin"},"2025-26_MTL_Juraj-Slafkovsky":{"name":"Juraj Slafkovský","team":"MTL","pos":"L","pim":13,"num":"21","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_MTL_Juraj-Slafkovsky.png","alt":"Juraj Slafkovský"},"2025-26_OTT_Brady-Tkachuk":{"name":"Brady Tkachuk","team":"OTT","pos":"L","pim":19,"num":"7","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_OTT_Brady-Tkachuk.png","alt":"Brady Tkachuk"},"2025-26_TBL_Brandon-Hagel":{"name":"Brandon Hagel","team":"TBL","pos":"L","pim":45,"num":"38","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2025-26_TBL_Brandon-Hagel.png","alt":"Brandon Hagel"},"2022-23_TBL_Corey-Perry":{"name":"Corey Perry","team":"TBL","pos":"R","pim":61,"num":"24","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TBL_Corey-Perry.png","alt":"Corey Perry"},"2022-23_TBL_Tanner-Jeannot":{"name":"Tanner Jeannot","team":"TBL","pos":"L","pim":13,"num":"84","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TBL_Tanner-Jeannot.png","alt":"Tanner Jeannot"},"2022-23_TBL_Zach-Bogosian":{"name":"Zach Bogosian","team":"TBL","pos":"D","pim":15,"num":"24","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TBL_Zach-Bogosian.png","alt":"Zach Bogosian"},"2022-23_TOR_Justin-Holl":{"name":"Justin Holl","team":"TOR","pos":"D","pim":17,"num":"3","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TOR_Justin-Holl.png","alt":"Justin Holl"},"2022-23_TOR_Luke-Schenn":{"name":"Luke Schenn","team":"TOR","pos":"D","pim":43,"num":"2","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TOR_Luke-Schenn.png","alt":"Luke Schenn"},"2022-23_TOR_Mark-Giordano":{"name":"Mark Giordano","team":"TOR","pos":"D","pim":13,"num":"55","img":"https://raw.githubusercontent.com/savvyln/nhl-enforcer-story/main/images/2022-23_TOR_Mark-Giordano.png","alt":"Mark Giordano"}}};

const TEAMS = {
  ANA: "Anaheim Ducks", BOS: "Boston Bruins", BUF: "Buffalo Sabres", CAR: "Carolina Hurricanes",
  CGY: "Calgary Flames", COL: "Colorado Avalanche", DAL: "Dallas Stars", EDM: "Edmonton Oilers",
  FLA: "Florida Panthers", LAK: "Los Angeles Kings", MTL: "Montreal Canadiens", NJD: "New Jersey Devils",
  NYI: "New York Islanders", NYR: "New York Rangers", OTT: "Ottawa Senators", TBL: "Tampa Bay Lightning",
  TOR: "Toronto Maple Leafs", VGK: "Vegas Golden Knights", WPG: "Winnipeg Jets", WSH: "Washington Capitals"
};
// Logos load from the NHL's public asset host. If one fails, the button shows the team code instead.
const LOGO_URL = abbr => `https://assets.nhle.com/logos/nhl/svg/${abbr}_light.svg`;
const POS = { L: "Left wing", R: "Right wing", C: "Center", D: "Defense" };

/* ---------------------------------------------------------------------
   2. HELPERS
   --------------------------------------------------------------------- */
const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SEASONS = DATA.seasons.map(d => d.s);
const state = { team: null, season: null, step: -1, fighter: null, returnY: 0, logView: "list" };   // logView: "list" or "grid" (the fight log's List / Cards toggle)

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ord = n => ["", "1st", "2nd", "3rd"][n];
const fmtDate = iso => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const shortDate = iso => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const fightHasTeam = (f, t) => !t || f.t1 === t || f.t2 === t;
const initials = n => n.split(" ").filter(Boolean).map(p => p[0]).slice(0, 2).join("");
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const share = (a, fn) => a.filter(fn).length / a.length;

// Summary numbers used in captions and story copy, computed from DATA so text can never drift from the charts.
const STATS = (() => {
  const all = DATA.skaters, fi = all.filter(d => d.f > 0), F = DATA.fights;
  const lateThird = F.filter(f => f.per === 3 && f.sec >= 16 * 60).length;
  return {
    total: F.length,
    listedTotal: DATA.seasons.reduce((a, s) => a + s.listed, 0),
    pending: DATA.seasons.reduce((a, s) => a + (s.listed - s.itemized), 0),
    nF: fi.length, nAll: all.length,
    fToi: median(fi.map(d => d.toi)), bToi: median(all.map(d => d.toi)),
    fUnder: fi.filter(d => d.toi < 12).length,
    fUnderPct: share(fi, d => d.toi < 12), bUnderPct: share(all, d => d.toi < 12),
    fPim: median(fi.map(d => d.pim / d.gp)), bPim: median(all.filter(d => !d.f).map(d => d.pim / d.gp)),
    fStars: fi.filter(d => d.pts / d.gp >= 0.8).length,
    fD: share(fi, d => d.pos === "D"), bD: share(all, d => d.pos === "D"),
    first: F.filter(f => f.per === 1).length, second: F.filter(f => f.per === 2).length,
    third: F.filter(f => f.per === 3).length, late: lateThird
  };
})();

function fillStats() {
  $$("[data-stat]").forEach(el => {
    const v = STATS[el.dataset.stat], fmt = el.dataset.fmt;
    el.textContent = fmt === "1" ? v.toFixed(1) : fmt === "2" ? v.toFixed(2) : fmt === "pct" ? Math.round(v * 100) + "%" : v;
  });
}

/* ---- tooltip -------------------------------------------------------- */
const tip = $("#tooltip");
function placeTip(x, y) {
  const pad = 14, r = tip.getBoundingClientRect();
  let left = x + pad, top = y + pad;
  if (left + r.width > innerWidth - 8) left = x - r.width - pad;
  if (top + r.height > innerHeight - 8) top = y - r.height - pad;
  tip.style.left = Math.max(8, left) + "px";
  tip.style.top = Math.max(8, top) + "px";
}
function showTip(html, x, y) { tip.innerHTML = html; tip.hidden = false; placeTip(x, y); }
function hideTip() { tip.hidden = true; }
// Wire hover + keyboard focus + touch to any D3 selection.
function bindTip(selection, htmlFn) {
  selection
    .on("mouseenter mousemove", (e, d) => showTip(htmlFn(d), e.clientX, e.clientY))
    .on("mouseleave blur", hideTip)
    .on("focus", (e, d) => { const b = e.currentTarget.getBoundingClientRect(); showTip(htmlFn(d), b.x + b.width / 2, b.y); });
}

/* ---- trading card reveal (opens when a fight is clicked) ----------- */
// Approximate primary and secondary team colors, used for placeholder cards.
const TEAM_COLORS = {
  ANA: ["#F47A38", "#111111"], BOS: ["#FFB81C", "#111111"], BUF: ["#002654", "#FCB514"], CAR: ["#CC0000", "#111111"],
  CGY: ["#D2001C", "#FAAF19"], COL: ["#6F263D", "#236192"], DAL: ["#006847", "#111111"], EDM: ["#041E42", "#FF4C00"],
  FLA: ["#C8102E", "#041E42"], LAK: ["#111111", "#A2AAAD"], MTL: ["#AF1E2D", "#192168"], NJD: ["#CE1126", "#111111"],
  NYI: ["#00539B", "#F47D30"], NYR: ["#0038A8", "#CE1126"], OTT: ["#C52032", "#111111"], TBL: ["#002868", "#FFFFFF"],
  TOR: ["#00205B", "#FFFFFF"], VGK: ["#B4975A", "#333F42"], WPG: ["#041E42", "#004C97"], WSH: ["#C8102E", "#041E42"]
};
const PIM_NOTE = "*PIM is the player's total playoff penalty minutes across the five postseasons, 2021-22 to 2025-26. It is not the minutes from this fight.";
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const cardModal = $("#card-modal");
// A fight's card for one side. A player with no card yet (the six added with the full 32-fight file)
// still gets a placeholder, named from the fight itself.
const cardFor = (f, side) => {
  const id = side === 1 ? f.c1 : f.c2;
  return { id, name: side === 1 ? f.p1 : f.p2, team: side === 1 ? f.t1 : f.t2, ...(DATA.cards[id] || {}) };
};

// Black or white text, whichever reads better on a team color.
function readableOn(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#111111" : "#ffffff";
}

// PLACEHOLDER CARD: this image stands in for every card that has no art of its own yet
// (no link for it in cards.json), in both the pop-up and the card deck. Save the file at this
// path, or change the path. A small "Card art coming" tag is laid over it so it reads as a
// stand-in. If the file can't be loaded, the drawn card below is used instead.
const PLACEHOLDER_CARD = "images/2021-22_CGY_Matthew-Tkachuk.png";

function placeholderCard(c) {
  const who = `${c.name || "this player"}${c.team ? ", " + (TEAMS[c.team] || c.team) : ""}`;
  return `<div class="tcard-art tcard-art-ph">
    <img class="ph-img" src="${esc(PLACEHOLDER_CARD)}" alt="Placeholder trading card. Card art for ${esc(who)} is coming." draggable="false" data-card-id="${esc(c.id || "")}">
    <span class="ph-soon" aria-hidden="true">Card art coming</span>
  </div>`;
}
// Image errors do not bubble, so listen in the capture phase for a placeholder that fails to load.
document.addEventListener("error", e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains("ph-img")) return;
  const art = img.closest(".tcard-art");
  if (art) art.outerHTML = drawnPlaceholder({ id: img.dataset.cardId, ...(DATA.cards[img.dataset.cardId] || {}) });
}, true);

// Backup stand-in, drawn in the team's colors, used only if the placeholder image is missing.
function drawnPlaceholder(c) {
  const [c1, c2] = TEAM_COLORS[c.team] || ["#001f33", "#99e2e0"];
  c = { ...c, name: c.name || "Player" };
  const last = c.name.split(" ").slice(1).join(" ") || c.name;
  return `<div class="tcard-art tcard-ph" role="img" aria-label="Placeholder card for ${esc(c.name)}, ${esc(TEAMS[c.team] || c.team)}" style="--tc:${c1};--tc2:${c2};--tcfg:${readableOn(c1)}">
    <span class="ph-code" aria-hidden="true">${c.team}</span>
    <span class="ph-oval" aria-hidden="true"><b>${esc(initials(c.name))}</b></span>
    <span class="ph-plate" aria-hidden="true">${esc(last)}</span>
    <span class="ph-soon" aria-hidden="true">Card art coming</span>
  </div>`;
}
// Alt text for a card image. The alt text in the card sheet is used exactly as written, unless it is only the
// player's name (which says nothing about what the image is), in which case a fuller description is built.
const cardAlt = (c, season) => {
  const team = TEAMS[c.team] || c.team;
  const full = `Trading card: ${c.name}, ${team}${season ? ", " + season : ""}${c.num ? ", number " + c.num : ""}`;
  return c.alt && norm(c.alt) !== norm(c.name) ? c.alt : full;
};

// A trading card you can click: wraps the card art in a button that opens that player's fighter file.
// data-f and data-side say which fight and which side of it the card came from.
const cardLink = (artHTML, f, side, name) =>
  `<button type="button" class="card-link" data-f="${f.id}" data-side="${side}" aria-label="${esc(`See every fight for ${name}`)}" title="See every fight for ${esc(name)}">${artHTML}</button>`;

function tcardHTML(c, f, side) {
  const art0 = c.img
    ? `<div class="tcard-art"><img class="tcard-img" src="${esc(c.img)}" alt="${esc(cardAlt(c, f.s))}"></div>`
    : placeholderCard(c);
  const art = cardLink(art0, f, side, c.name);
  const win = norm(c.name) === norm(f.w);
  return `<article class="tcard">
    ${win ? `<span class="tcard-win">Fan-vote winner</span>` : ""}
    ${art}
    <dl class="tcard-info">
      <div><dt>Name</dt><dd class="nm">${esc(c.name)}</dd></div>
      <div><dt>Team</dt><dd>${esc(TEAMS[c.team] || c.team)}</dd></div>
      <div><dt>Position</dt><dd>${esc(POS[c.pos] || c.pos || "Not listed")}</dd></div>
      <div><dt>Number</dt><dd>${c.num ? "#" + esc(c.num) : "Not yet added"}</dd></div>
      <div><dt>PIM*</dt><dd>${c.pim ?? "Not listed"}</dd></div>
    </dl>
  </article>`;
}
function openFightCard(f) {
  $("#card-modal-title").textContent = `${f.p1} vs. ${f.p2}`;
  $("#card-modal-sub").textContent = `${fmtDate(f.date)}, ${ord(f.per)} period, ${f.t} elapsed`;
  $("#card-pair").innerHTML = tcardHTML(cardFor(f, 1), f, 1) + tcardHTML(cardFor(f, 2), f, 2);
  // If a linked image fails to load, swap in the placeholder card instead of a broken image.
  $$("#card-pair .tcard").forEach((el, i) => {
    const img = $("img.tcard-img", el);
    if (img) img.addEventListener("error", () => { img.closest(".tcard-art").outerHTML = placeholderCard(cardFor(f, i + 1)); });
  });
  const pct = Math.round(f.pct * 100);
  $("#card-vote").textContent = `${pct}% of fan voters picked ${f.w}${pct < 50 ? ", with many calling it even" : ""}. Fight rating ${f.rt.toFixed(1)} from ${f.v} votes.`;
  $("#card-video").href = f.url;
  $("#pim-note").textContent = PIM_NOTE;
  hideTip();
  if (typeof cardModal.showModal === "function") cardModal.showModal(); else cardModal.setAttribute("open", "");
  $(".modal-body", cardModal).scrollTop = 0;
}
// Close on the X button or a click on the backdrop. Escape is handled by the dialog itself.
cardModal.addEventListener("click", e => { if (e.target === cardModal || e.target.closest(".modal-close")) cardModal.close(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") hideTip(); });

// cards.json (made from Player_Card_Images.xlsx) adds jersey numbers and card image links.
function loadCardOverrides() {
  return fetch("cards.json", { cache: "no-cache" })
    .then(r => (r.ok ? r.json() : {}))
    .then(o => Object.entries(o).forEach(([id, v]) => { if (DATA.cards[id]) Object.assign(DATA.cards[id], v); }))
    .catch(() => {});
}

/* ---- shared team filter (the rink logos drive it) ------------------ */
const refreshers = [];
const EAST = ["BOS", "BUF", "CAR", "FLA", "MTL", "NJD", "NYI", "NYR", "OTT", "TBL", "TOR", "WSH"];
const teamFights = t => DATA.fights.filter(f => fightHasTeam(f, t));

// East vs. West numbers for the "Who dropped the mitts?" copy, counted from the fight log so the
// text can never drift from the rink. A team's "spots" are its appearances in the log (each fight has two).
(() => {
  const spots = {};
  DATA.fights.forEach(f => [f.t1, f.t2].forEach(t => (spots[t] = (spots[t] || 0) + 1)));
  const teams = Object.keys(spots), sum = l => l.reduce((a, t) => a + spots[t], 0);
  const east = teams.filter(t => EAST.includes(t)), west = teams.filter(t => !EAST.includes(t));
  const westTop = [...west].sort((a, b) => spots[b] - spots[a] || a.localeCompare(b)).slice(0, 2);
  const eastTop = [...east].sort((a, b) => spots[b] - spots[a] || a.localeCompare(b)).slice(0, 2);
  Object.assign(STATS, {
    eastTeams: east.length, westTeams: west.length,
    westTopNames: westTop.map(t => TEAMS[t] || t).join(" and the "),
    westTopShare: sum(westTop) / sum(west), eastTopShare: sum(eastTop) / sum(east)
  });
})();

function setTeam(team) {
  state.team = team;
  $$(".rink-team").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.team === team)));
  $("#rink-teams").classList.toggle("has-pick", !!team);
  // the team pills under every chart
  const bar = $("#team-bar");
  if (bar) {
    bar.classList.toggle("has-pick", !!team);
    $$(".team-pill", bar).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.team === team)));
    // on small screens the pills are one sideways-scrolling row: bring the picked one into view
    const on = team && $(`.team-pill[data-team="${team}"]`, bar);
    if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
  }
  $("#clear-team").hidden = !team;
  const n = team ? teamFights(team).length : 0;
  $("#filter-status").textContent = team
    ? `Highlighting ${TEAMS[team] || team} (${n} fight${n === 1 ? "" : "s"}) in every chart`
    : "No team selected. Pick a team to highlight its fights in every chart.";
  renderRinkDetail();
  const sel = $("#nav-team"); if (sel) sel.value = team || "";
  refreshers.forEach(fn => fn());
}
// TEAM FILTER BAR: the row of team pills under every chart (in the sticky panel's footer).
// One pill per team, most fights first, each with its logo and fight count. Clicking a pill is the same
// as clicking that team on the rink: it calls setTeam(), so every chart, the rink and the nav menu stay in step.
// Click the picked pill again (or "Clear team") to go back to all teams.
function buildTeamBar() {
  const bar = $("#team-bar");
  if (!bar) return;
  const teams = [...new Set(DATA.fights.flatMap(f => [f.t1, f.t2]))]
    .map(t => ({ t, n: teamFights(t).length }))
    .sort((a, b) => b.n - a.n || a.t.localeCompare(b.t));
  bar.innerHTML = teams.map(({ t, n }) => {
    const name = TEAMS[t] || t, label = `${name}, ${n} fight${n === 1 ? "" : "s"}`;
    return `<button type="button" class="team-pill" data-team="${t}" aria-pressed="false" aria-label="${esc(label)}. Show only their fights in every chart." title="${esc(label)}"><img src="${LOGO_URL(t)}" alt="" width="30" height="30" loading="lazy"><b aria-hidden="true">${t}</b><span>${n}</span></button>`;
  }).join("");
  // If a logo fails to load, the pill shows the team code instead.
  $$("img", bar).forEach(img => {
    const fail = () => img.closest(".team-pill").classList.add("nologo");
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });
  bar.addEventListener("click", e => {
    const b = e.target.closest(".team-pill");
    if (b) setTeam(state.team === b.dataset.team ? null : b.dataset.team);
  });
}

function buildNav() {
  const sel = $("#nav-team");
  [...new Set(DATA.fights.flatMap(f => [f.t1, f.t2]))].sort().forEach(t => sel.add(new Option(TEAMS[t] || t, t)));
  sel.addEventListener("change", () => setTeam(sel.value || null));
}

/* ---------------------------------------------------------------------
   3. VIEWS
   --------------------------------------------------------------------- */

/* ---- View: rink (team logos on an NHL rink; click to flip) --------- */
// Rink geometry is in feet, from the NHL rulebook: 200 x 85 ft, 28 ft corner radius,
// goal lines 11 ft from the end boards, blue lines 75 ft from the end boards,
// faceoff circles 15 ft in radius. Line widths are slightly exaggerated so they read on screen.
const RINK_VB = { x: -2, y: -2, w: 204, h: 89 };

function drawRink(svg) {
  const defs = svg.append("defs");
  defs.append("clipPath").attr("id", "rink-clip").append("rect").attr("x", 0).attr("y", 0).attr("width", 200).attr("height", 85).attr("rx", 28);
  svg.append("rect").attr("class", "rink-ice").attr("x", 0).attr("y", 0).attr("width", 200).attr("height", 85).attr("rx", 28);

  const g = svg.append("g").attr("clip-path", "url(#rink-clip)");
  g.append("rect").attr("class", "rink-red").attr("x", 99.5).attr("y", 0).attr("width", 1).attr("height", 85);          // center red line
  [75, 124].forEach(x => g.append("rect").attr("class", "rink-blue").attr("x", x).attr("y", 0).attr("width", 1).attr("height", 85)); // blue lines
  [10.9, 188.9].forEach(x => g.append("rect").attr("class", "rink-red").attr("x", x).attr("y", 0).attr("width", 0.25).attr("height", 85)); // goal lines

  svg.append("circle").attr("class", "rink-ring-blue").attr("cx", 100).attr("cy", 42.5).attr("r", 15);
  svg.append("circle").attr("class", "rink-dot-blue").attr("cx", 100).attr("cy", 42.5).attr("r", 0.8);
  [[31, 20.5], [31, 64.5], [169, 20.5], [169, 64.5]].forEach(([x, y]) => {
    svg.append("circle").attr("class", "rink-ring-red").attr("cx", x).attr("cy", y).attr("r", 15);
    svg.append("circle").attr("class", "rink-dot-red").attr("cx", x).attr("cy", y).attr("r", 1);
  });
  [[80, 20.5], [80, 64.5], [120, 20.5], [120, 64.5]].forEach(([x, y]) => svg.append("circle").attr("class", "rink-dot-red").attr("cx", x).attr("cy", y).attr("r", 1));

  // Goal creases (6 ft radius) and nets (6 ft wide, 4 ft deep)
  svg.append("path").attr("class", "rink-crease").attr("d", "M11,36.5 A6,6 0 0 1 11,48.5 Z");
  svg.append("path").attr("class", "rink-crease").attr("d", "M189,48.5 A6,6 0 0 1 189,36.5 Z");
  svg.append("rect").attr("class", "rink-net").attr("x", 7).attr("y", 39.5).attr("width", 4).attr("height", 6);
  svg.append("rect").attr("class", "rink-net").attr("x", 189).attr("y", 39.5).attr("width", 4).attr("height", 6);

  svg.append("rect").attr("class", "rink-boards").attr("x", 0).attr("y", 0).attr("width", 200).attr("height", 85).attr("rx", 28);
  svg.append("text").attr("class", "rink-conf").attr("x", 50).attr("y", 7).attr("text-anchor", "middle").text(`Eastern Conference \u00b7 ${STATS.eastTeams} teams`);
  svg.append("text").attr("class", "rink-conf").attr("x", 150).attr("y", 7).attr("text-anchor", "middle").text(`Western Conference \u00b7 ${STATS.westTeams} teams`);
}

function buildRink() {
  const svg = d3.select("#svg-rink").attr("viewBox", `${RINK_VB.x} ${RINK_VB.y} ${RINK_VB.w} ${RINK_VB.h}`);
  drawRink(svg);

  // Teams are placed by conference, not by where fights happened: East left of center ice, West right.
  const teams = [...new Set(DATA.fights.flatMap(f => [f.t1, f.t2]))].sort();
  const place = (list, xs) => {
    const rows = Math.ceil(list.length / xs.length);
    return list.map((t, i) => ({ t, x: xs[i % xs.length], y: 42.5 + (Math.floor(i / xs.length) - (rows - 1) / 2) * 20 }));
  };
  const spots = place(teams.filter(t => EAST.includes(t)), [24, 44, 64, 84])
    .concat(place(teams.filter(t => !EAST.includes(t)), [116, 136, 156, 176]));

  $("#rink-teams").innerHTML = spots.map(({ t, x, y }) => {
    const n = teamFights(t).length, name = TEAMS[t] || t;
    const w = Math.min(9, 4.6 + 1.5 * Math.sqrt(n));          // logo width, % of the rink
    return `<button type="button" class="rink-team" data-team="${t}" aria-pressed="false"
        aria-label="${esc(name)}, ${n} fight${n === 1 ? "" : "s"}" title="${esc(name)}: ${n} fight${n === 1 ? "" : "s"}"
        style="left:${((x - RINK_VB.x) / RINK_VB.w * 100).toFixed(2)}%;top:${((y - RINK_VB.y) / RINK_VB.h * 100).toFixed(2)}%;width:${w.toFixed(2)}%">
      <span class="flip">
        <span class="face front"><img src="${LOGO_URL(t)}" alt="" loading="lazy"><span class="logo-fallback" aria-hidden="true">${t}</span></span>
        <span class="face back" aria-hidden="true"><b>${n}</b><i>fight${n === 1 ? "" : "s"}</i></span>
      </span>
    </button>`;
  }).join("");

  $$("#rink-teams img").forEach(img => {
    const fail = () => img.closest(".front").classList.add("nologo");
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });
  $("#rink-teams").addEventListener("click", e => {
    const b = e.target.closest(".rink-team");
    if (b) setTeam(state.team === b.dataset.team ? null : b.dataset.team);
  });
  $("#clear-team").addEventListener("click", () => setTeam(null));
  $("#rink-detail").addEventListener("click", e => {
    const b = e.target.closest(".mini-fight");
    if (b) openFightCard(DATA.fights.find(f => f.id === b.dataset.id));
  });
}

// Who dropped the mitts: players from the selected team, then that team's fights.
function renderRinkDetail() {
  const el = $("#rink-detail"), t = state.team;
  if (!t) { el.innerHTML = `<p class="rink-prompt">Click a team logo to flip it and see who dropped the mitts.</p>`; return; }
  const fs = teamFights(t).sort((a, b) => (a.date < b.date ? 1 : -1));
  const players = {};
  fs.forEach(f => [[f.p1, f.t1], [f.p2, f.t2]].forEach(([p, tt]) => { if (tt === t) players[p] = (players[p] || 0) + 1; }));
  const names = Object.entries(players).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  el.scrollTop = 0;   // a new team starts at the top of its list
  el.innerHTML = `
    <h4>${esc(TEAMS[t] || t)}: ${fs.length} fight${fs.length === 1 ? "" : "s"}</h4>
    <p class="roster">${names.map(([n, c]) => `<span class="player-chip">${esc(n)}${c > 1 ? ` <b>\u00d7${c}</b>` : ""}</span>`).join("")}</p>
    <ul class="mini-log">${fs.map(f => {
      const mine = f.t1 === t ? f.p1 : f.p2, opp = f.t1 === t ? [f.p2, f.t2] : [f.p1, f.t1];
      return `<li><button type="button" class="mini-fight" data-id="${f.id}">${shortDate(f.date)}: ${esc(mine)} vs. ${esc(opp[0])} (${opp[1]})</button></li>`;
    }).join("")}</ul>`;
}

/* ---- View: decline (unit chart, one dot per fight) ------------------ */
let declineDots, declineAnimated = false;
function buildDecline() {
  const svg = d3.select("#svg-decline");
  const W = 760, H = 430, m = { t: 30, r: 20, b: 52, l: 20 };
  const R = 10, STEP = 24, base = H - m.b;
  svg.attr("viewBox", `0 0 ${W} ${H}`);
  const x = d3.scaleBand().domain(SEASONS).range([m.l, W - m.r]).padding(0.3);

  svg.append("line").attr("class", "baseline").attr("x1", m.l).attr("x2", W - m.r).attr("y1", base + 4).attr("y2", base + 4);

  const dots = [];
  DATA.seasons.forEach((s, si) => {
    const fs = DATA.fights.filter(f => f.s === s.s).sort((a, b) => (a.date < b.date ? -1 : 1));
    for (let i = 0; i < s.listed; i++) dots.push({ s: s.s, i, si, f: fs[i] || null });
    const cx = x(s.s) + x.bandwidth() / 2;
    svg.append("text").attr("class", "col-count").attr("x", cx).attr("text-anchor", "middle")
      .attr("y", base - 2 * R - (s.listed - 1) * STEP - 8).text(s.listed);
    svg.append("text").attr("class", "col-label").attr("x", cx).attr("text-anchor", "middle").attr("y", base + 30).text(s.s);
  });

  declineDots = svg.selectAll("g.fight-dot").data(dots).join("g")
    .attr("class", d => "fight-dot" + (d.f ? "" : " pending"))
    .attr("transform", d => `translate(${x(d.s) + x.bandwidth() / 2},${base - R - d.i * STEP})`)
    .attr("tabindex", 0)
    .attr("role", d => (d.f ? "button" : "img"))
    .attr("aria-label", d => d.f ? `${d.f.p1} versus ${d.f.p2}, ${shortDate(d.f.date)}. Open trading cards.` : `Fight listed by HockeyFights.com, details not yet collected, ${d.s}`)
    .on("click", (e, d) => { if (d.f) openFightCard(d.f); })
    .on("keydown", (e, d) => { if (d.f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openFightCard(d.f); } });
  // Wyman-style badge: a solid disc with a ring inside it. Uncollected fights are an empty dashed disc.
  declineDots.append("circle").attr("class", "disc").attr("r", R);
  declineDots.filter(d => d.f).append("circle").attr("class", "ring").attr("r", R * 0.5);

  bindTip(declineDots, d => d.f
    ? `<strong>${esc(d.f.p1)} vs. ${esc(d.f.p2)}</strong><br>${shortDate(d.f.date)}, ${ord(d.f.per)} period<br><em>Click to see the trading cards</em>`
    : `<strong>Not itemized yet</strong><br>HockeyFights.com lists this fight, but it is not in this dataset.`);

  refreshers.push(() => {
    declineDots
      .classed("hit", d => !!(state.team && d.f && fightHasTeam(d.f, state.team)))
      .classed("dim", d => !!(state.team && !(d.f && fightHasTeam(d.f, state.team))));
  });
}
function enterDecline() {
  if (declineAnimated) return;
  declineAnimated = true;
  if (REDUCE) return;
  // One orchestrated moment: dots drop in season by season.
  declineDots.attr("opacity", 0).transition().delay(d => d.si * 260 + d.i * 40).duration(280).attr("opacity", 1);
}

/* ---- View: mirage (guess, then reveal) ------------------------------ */
const fightsFor = name => DATA.fights.filter(f => f.p1 === name || f.p2 === name).length;
function buildMirage() {
  const wrap = $("#enforcer-cards");
  wrap.innerHTML = DATA.enforcers.map(p => `
    <div class="enf-card">
      <div class="monogram" aria-hidden="true">${esc(initials(p.n))}</div>
      <div>
        <strong>${esc(p.n)}</strong>
        <span class="enf-meta">${POS[p.pos] || p.pos}, ${p.gp} playoff games, ${p.pim} PIM*</span>
        <span class="enf-fights" data-n="${fightsFor(p.n)}">Fights in the log: ?</span>
      </div>
    </div>`).join("");

  const slider = $("#guess"), out = $("#guess-out"), lock = $("#lock-guess"), reset = $("#reset-guess"), result = $("#guess-result");
  slider.addEventListener("input", () => { out.textContent = slider.value; });

  lock.addEventListener("click", () => {
    const total = DATA.enforcers.reduce((a, p) => a + fightsFor(p.n), 0);
    const games = DATA.enforcers.reduce((a, p) => a + p.gp, 0);
    const g = +slider.value;
    $$(".enf-fights", wrap).forEach(el => { el.textContent = `Fights in the log: ${el.dataset.n}`; });
    $$(".enf-card", wrap).forEach(el => el.classList.add("revealed"));
    result.textContent = `You guessed ${g}. The log shows ${total}. Together, these four played ${games} playoff games over five seasons.`;
    slider.disabled = true; lock.hidden = true; reset.hidden = false; reset.focus();
  });
  reset.addEventListener("click", () => {
    $$(".enf-fights", wrap).forEach(el => { el.textContent = "Fights in the log: ?"; });
    $$(".enf-card", wrap).forEach(el => el.classList.remove("revealed"));
    result.textContent = "";
    slider.disabled = false; lock.hidden = false; reset.hidden = true; lock.focus();
  });
}

/* ---- View: regulars (ice time vs penalty minutes) ------------------- */
let regDots;
function buildRegulars() {
  const svg = d3.select("#svg-regulars");
  const W = 760, H = 430, m = { t: 24, r: 24, b: 56, l: 60 }, YMAX = 3;
  svg.attr("viewBox", `0 0 ${W} ${H}`);
  const sk = DATA.skaters.map(d => ({ ...d, y: d.pim / d.gp }));
  const x = d3.scaleLinear().domain(d3.extent(sk, d => d.toi)).nice().range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, YMAX]).range([H - m.b, m.t]);
  const cy = d => y(Math.min(d.y, YMAX));

  // Shaded "enforcer zone": the minutes range where the classic tough guy plays.
  svg.append("rect").attr("class", "zone").attr("x", x(x.domain()[0])).attr("y", m.t)
    .attr("width", x(12) - x(x.domain()[0])).attr("height", H - m.b - m.t);
  svg.append("text").attr("class", "zone-label").attr("x", x(x.domain()[0]) + 8).attr("y", m.t + 16).text("Under 12 min a night");

  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickSizeOuter(0));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickSizeOuter(0));
  svg.append("text").attr("class", "axis-title").attr("x", (m.l + W - m.r) / 2).attr("y", H - 14).attr("text-anchor", "middle").text("Average minutes on ice per game");
  svg.append("text").attr("class", "axis-title").attr("transform", "rotate(-90)").attr("x", -(m.t + H - m.b) / 2).attr("y", 16).attr("text-anchor", "middle").text("Penalty minutes per game");

  const others = sk.filter(d => !d.f), fighters = sk.filter(d => d.f);
  svg.selectAll("circle.dot-other").data(others).join("circle").attr("class", "dot-other")
    .attr("cx", d => x(d.toi)).attr("cy", cy).attr("r", 3.2);
  regDots = svg.selectAll("circle.dot-fighter").data(fighters).join("circle").attr("class", "dot-fighter")
    .attr("cx", d => x(d.toi)).attr("cy", cy).attr("r", 5.5).attr("tabindex", 0)
    .attr("aria-label", d => `${d.n}, ${d.f} fight${d.f > 1 ? "s" : ""}`);
  bindTip(regDots, d => `<strong>${esc(d.n)}</strong><br>${POS[d.pos] || d.pos}, ${d.gp} playoff games<br>${d.toi.toFixed(1)} min/game, ${d.y.toFixed(2)} PIM/game<br>${d.f} fight${d.f > 1 ? "s" : ""} in the log`);

  // Label the three most-penalized fighters so there is something to hold on to.
  svg.selectAll("text.dot-label").data([...fighters].sort((a, b) => b.y - a.y).slice(0, 3)).join("text")
    .attr("class", "dot-label").attr("x", d => x(d.toi) + 9).attr("y", d => cy(d) + 4).text(d => d.n);

  const clamped = sk.filter(d => d.y > YMAX).length;
  $("#regulars-note").textContent = clamped
    ? `Penalty minutes per game = total playoff PIM* divided by playoff games played. ${clamped} skaters above ${YMAX} per game are drawn at the top edge. Skaters with fewer than 5 playoff games are left out.`
    : "Penalty minutes per game = total playoff PIM* divided by playoff games played. Skaters with fewer than 5 playoff games are left out.";

  refreshers.push(() => {
    regDots
      .classed("hit", d => !!(state.team && d.teams.includes(state.team)))
      .classed("dim", d => !!(state.team && !d.teams.includes(state.team)));
  });
}

/* ---- View: clock (when in the game fights happen) ------------------- */
let clockDots;
function buildClock() {
  const svg = d3.select("#svg-clock");
  const W = 760, H = 440, m = { t: 16, r: 24, b: 48, l: 88 };
  const laneH = (H - m.t - m.b) / 3, R = 8;
  svg.attr("viewBox", `0 0 ${W} ${H}`);
  const x = d3.scaleLinear().domain([0, 20]).range([m.l, W - m.r]);
  const laneTop = i => m.t + i * laneH, laneBase = i => laneTop(i) + laneH - 14;
  // Periods read like a y axis: 1st period on the bottom row, 3rd period on top.
  const laneOf = per => 3 - per;

  [0, 1, 2].forEach(i => {
    svg.append("rect").attr("class", "lane-bg").attr("x", m.l).attr("y", laneTop(i) + 2).attr("width", W - m.l - m.r).attr("height", laneH - 4);
    svg.append("text").attr("class", "lane-label").attr("x", m.l - 10).attr("y", laneBase(i) - 4).attr("text-anchor", "end").text(`${ord(3 - i)} period`);
    svg.append("line").attr("class", "lane-line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", laneBase(i)).attr("y2", laneBase(i));
  });
  // Final four minutes of regulation.
  svg.append("rect").attr("class", "final-band").attr("x", x(16)).attr("y", laneTop(laneOf(3)) + 2).attr("width", x(20) - x(16)).attr("height", laneH - 4);
  svg.append("text").attr("class", "band-label").attr("x", x(16) + 6).attr("y", laneTop(laneOf(3)) + 18).text("Last 4 minutes");

  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${H - m.b + 4})`)
    .call(d3.axisBottom(x).tickValues([0, 5, 10, 15, 20]).tickSizeOuter(0));
  svg.append("text").attr("class", "axis-title").attr("x", (m.l + W - m.r) / 2).attr("y", H - 8).attr("text-anchor", "middle").text("Minutes elapsed in the period");

  // Stack dots that would overlap so every fight stays visible.
  const placed = [];
  [...DATA.fights].sort((a, b) => a.sec - b.sec).forEach(f => {
    const lane = laneOf(f.per), px = x(f.sec / 60);
    let level = 0;
    while (placed.some(p => p.lane === lane && p.level === level && Math.abs(p.px - px) < 2 * R + 2)) level++;
    placed.push({ f, lane, px, level, py: laneBase(lane) - R - level * (2 * R + 2) });
  });
  clockDots = svg.selectAll("g.fight-dot").data(placed).join("g")
    .attr("class", "fight-dot").attr("transform", d => `translate(${d.px},${d.py})`)
    .attr("tabindex", 0).attr("role", "button")
    .attr("aria-label", d => `${d.f.p1} versus ${d.f.p2}, ${ord(d.f.per)} period at ${d.f.t}. Open trading cards.`)
    .on("click", (e, d) => openFightCard(d.f))
    .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFightCard(d.f); } });
  clockDots.append("circle").attr("class", "disc").attr("r", R);
  clockDots.append("circle").attr("class", "ring").attr("r", R * 0.5);
  bindTip(clockDots, d => `<strong>${esc(d.f.p1)} vs. ${esc(d.f.p2)}</strong><br>${shortDate(d.f.date)}<br>${ord(d.f.per)} period, ${esc(d.f.t)} elapsed<br><em>Click to see the trading cards</em>`);

  refreshers.push(() => {
    clockDots
      .classed("hit", d => !!(state.team && fightHasTeam(d.f, state.team)))
      .classed("dim", d => !!(state.team && !fightHasTeam(d.f, state.team)));
  });
}

/* ---- View: log (filterable list of every fight) --------------------- */
function buildLog() {
  const chips = $("#season-chips");
  chips.innerHTML = [`<button type="button" class="chip" data-season="" aria-pressed="true">All seasons</button>`]
    .concat(SEASONS.map(s => `<button type="button" class="chip" data-season="${s}" aria-pressed="false">${s}</button>`)).join("");
  chips.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    state.season = b.dataset.season || null;
    $$(".chip", chips).forEach(c => c.setAttribute("aria-pressed", String(c === b)));
    renderLog();
  });
  // List / Cards toggle: same fights, two ways of showing them.
  const toggle = $("#log-view-toggle");
  if (toggle) toggle.addEventListener("click", e => {
    const b = e.target.closest(".view-btn"); if (!b || b.dataset.view === state.logView) return;
    state.logView = b.dataset.view;
    $$(".view-btn", toggle).forEach(v => v.setAttribute("aria-pressed", String(v === b)));
    renderLog();
    $("#view-log").scrollTop = 0;
  });
  $("#log-list").addEventListener("click", e => {
    // Cards view: a pair of cards opens the same pop-up as "View trading cards" (both cards, fan vote, video link).
    const tile = e.target.closest(".log-card");
    if (tile) { openFightCard(DATA.fights.find(f => f.id === tile.dataset.id)); return; }
    const vc = e.target.closest(".view-cards");
    if (vc) { openFightCard(DATA.fights.find(f => f.id === vc.dataset.id)); return; }
    const row = e.target.closest(".log-row"); if (!row) return;
    const detail = row.nextElementSibling, open = row.getAttribute("aria-expanded") === "true";
    row.setAttribute("aria-expanded", String(!open));
    detail.hidden = open;
  });
  refreshers.push(renderLog);
  renderLog();
}
function renderLog() {
  const list = $("#log-list");
  const rows = DATA.fights
    .filter(f => fightHasTeam(f, state.team) && (!state.season || f.s === state.season))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const grid = state.logView === "grid";
  list.classList.toggle("is-grid", grid);
  $("#log-count").textContent = `Showing ${rows.length} of ${DATA.fights.length} fights${grid ? ". Click a pair of cards for the details." : ""}`;
  if (!rows.length) {
    list.innerHTML = `<li class="log-empty">No fights match these filters. Clear the team filter or pick another season.</li>`;
    return;
  }
  // CARDS VIEW: one tile per fight, with both fighters' trading cards (the same cards used in the deck, the season
  // chapters and the pop-up). The whole tile is one button that opens the fight's pop-up.
  if (grid) {
    const art = (f, side) => {
      const c = cardFor(f, side);
      return c.img ? `<div class="tcard-art"><img class="tcard-img" src="${esc(c.img)}" alt="" loading="lazy" decoding="async" draggable="false"></div>`
        : placeholderCard(c).replace(/alt="[^"]*"/, 'alt=""');
    };
    list.innerHTML = rows.map(f => {
      const won = norm(f.w) === norm(f.p1) ? 1 : 2;
      const who = side => `<span class="lc-name${won === side ? " is-win" : ""}">${esc(side === 1 ? f.p1 : f.p2)} <i>${side === 1 ? f.t1 : f.t2}</i></span>`;
      return `<li class="log-card-item">
        <button type="button" class="log-card" data-id="${f.id}" aria-haspopup="dialog"
          aria-label="${esc(`${f.p1}, ${TEAMS[f.t1] || f.t1}, versus ${f.p2}, ${TEAMS[f.t2] || f.t2}. ${fmtDate(f.date)}${f.rnd ? ", " + f.rnd : ""}. Fan vote: ${f.w}. Open the fight details.`)}">
          <span class="lc-pair" aria-hidden="true">${art(f, 1)}${art(f, 2)}<b class="lc-vs">vs</b></span>
          <span class="lc-text" aria-hidden="true">
            <span class="lc-date">${shortDate(f.date)}${f.rnd ? " \u00b7 " + esc(f.rnd) : ""}</span>
            ${who(1)}${who(2)}
          </span>
        </button>
      </li>`;
    }).join("");
    // If a linked image fails to load, swap in the placeholder card instead of a broken image.
    $$(".log-card", list).forEach(tile => {
      const f = DATA.fights.find(x => x.id === tile.dataset.id);
      $$(".lc-pair > .tcard-art", tile).forEach((el, k) => {
        const img = $("img.tcard-img", el);
        if (img) img.addEventListener("error", () => { el.outerHTML = placeholderCard(cardFor(f, k + 1)).replace(/alt="[^"]*"/, 'alt=""'); });
      });
    });
    return;
  }
  list.innerHTML = rows.map(f => {
    const pct = Math.round(f.pct * 100);
    return `<li class="log-item">
      <button type="button" class="log-row" aria-expanded="false">
        <span class="log-date">${shortDate(f.date)}</span>
        <span class="log-match">${esc(f.p1)} <span class="vs">vs.</span> ${esc(f.p2)}</span>
        <span class="log-tags"><span class="tag">${f.t1}</span><span class="tag">${f.t2}</span></span>
      </button>
      <div class="log-detail" hidden>
        <p>${ord(f.per)} period, ${esc(f.t)} elapsed.</p>
        <div class="vote" role="img" aria-label="${pct}% of voters picked ${esc(f.w)}"><span style="width:${pct}%"></span></div>
        <p>${pct}% of fan voters picked ${esc(f.w)}. Rating ${f.rt.toFixed(1)}, ${f.v} votes.</p>
        <p><button type="button" class="btn btn-small view-cards" data-id="${f.id}">View trading cards</button>
        <a href="${f.url}" target="_blank" rel="noopener">Watch the video on HockeyFights.com</a></p>
      </div>
    </li>`;
  }).join("");
}

/* ---------------------------------------------------------------------
   4. SCROLL ENGINE
   Each .step in the HTML has data-step. When one crosses a thin band of
   the viewport, its matching view fades in on the sticky panel.
   --------------------------------------------------------------------- */
const VIEWS = [
  { id: "decline",  title: "Playoff fights per season", enter: enterDecline },
  { id: "rink",     title: "Every team that fought, on the ice" },
  { id: "mirage",   title: "Four well-known fighters, five playoff runs" },
  { id: "regulars", title: "Who fights: ice time against penalty minutes" },
  { id: "clock",    title: "When in the game fights break out" },
  { id: "answer",   title: "Wins and losses in games with a fight, by team" },
  { id: "fighter",  title: "Every fight for one fighter", enter: () => { $("#panel-title").textContent = fighterTitle(); } },
  { id: "log",      title: "Every fight in the dataset" },
  { id: "log",      title: "Every fight in the dataset" }
];

// Each step gets its own background (see SECTION THEMES in styles.css).
// The palette is cream, navy and red. "light" is the base cream palette; "dark" (navy) and
// "red" swap ink and surface colors so text reads cream. Keep in step with SECTION THEMES in styles.css.
const TONES = ["light", "dark", "red", "light", "dark", "red", "light", "red", "light"];

function setStep(i) {
  if (i === state.step) return;
  state.step = i;
  document.body.dataset.step = String(i + 1);
  document.body.dataset.tone = TONES[i] || "light";
  $$(".step").forEach((s, k) => s.classList.toggle("active", k === i));
  const v = VIEWS[i];
  $$(".viz-view").forEach(el => el.classList.toggle("active", el.id === "view-" + v.id));
  $("#panel-title").textContent = v.title;
  hideTip();
  if (v.enter) v.enter();
}

function setupObserver() {
  const steps = $$(".step");
  const mobile = window.matchMedia("(max-width: 900px)").matches;
  // Desktop: watch a band 30-50% down the screen. Mobile: the sticky chart covers the top, so watch the lower band.
  const margin = mobile ? "-62% 0px -8% 0px" : "-30% 0px -50% 0px";
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) setStep(steps.indexOf(en.target)); });
  }, { rootMargin: margin, threshold: 0 });
  steps.forEach(s => io.observe(s));
}

/* ---------------------------------------------------------------------
   INTRO (the puck drop)
   The motion is CSS keyframes in styles.css (see HERO). This file only:
   1. builds the puck's thickness (a stack of discs) and the snow spray particles,
   2. starts the animation by adding .play to the intro, and
   3. feeds the mouse position (--mx, --my, each -1 to 1) and the scroll position (--sy, 0 to 1)
      to the intro, which the layers use to move at different speeds (the parallax).
   --------------------------------------------------------------------- */
function initIntro() {
  const intro = $(".intro");
  if (!intro) return;

  // 1a. The puck's thickness: 27 dark discs stacked between the back face and the front face.
  //     Each disc gets --k, its place in the stack (-13 to 13); styles.css turns that into depth.
  const body = $("#drop-body"), front = $(".drop-face-front", body || document);
  if (body && front) for (let k = -13; k <= 13; k++) {
    const disc = document.createElement("i");
    disc.style.setProperty("--k", k);
    body.insertBefore(disc, front);
  }

  // 1b. Snow spray: 20 flecks thrown up from the landing spot. Each gets how far sideways it goes (--dx) and how
  //     high (--up), both as a share of the puck's width, plus a size (--s) and a duration (--t).
  //     The numbers come from a seeded generator, so the spray is the same every visit.
  const spray = $("#drop-spray");
  if (spray) {
    const rnd = seeded("puck-drop");
    spray.innerHTML = Array.from({ length: 20 }, (_, i) => {
      const side = i % 2 ? 1 : -1, dx = side * (0.5 + rnd() * 2.2), up = 0.35 + rnd() * 1.4, s = 0.4 + rnd() * 0.9, t = 0.5 + rnd() * 0.4;
      return `<i style="--dx:calc(var(--pw) * ${dx.toFixed(2)});--up:calc(var(--pw) * ${up.toFixed(2)});--s:${s.toFixed(2)}svh;--t:${t.toFixed(2)}s"></i>`;
    }).join("");
  }

  // 2. Start on the next frame, once the discs above are in the page.
  requestAnimationFrame(() => intro.classList.add("play"));

  // 2b. Shoot the puck: click it and it slides up the ice into the far net. The net ripples, GOAL! flashes,
  //     then the puck resets so it can be shot again. Works with reduced motion too (the slide is just instant).
  const hit = $("#puck-hit"), puckEl = $(".drop-puck", intro), shadow = $(".drop-shadow", intro), netEl = $(".bd-net", intro), flash = $("#goal-flash");
  if (hit && puckEl && shadow && netEl && body) {
    let goals = 0;
    hit.addEventListener("click", () => {
      const p = puckEl.getBoundingClientRect(), n = netEl.getBoundingClientRect();
      const dx = n.left + n.width / 2 - (p.left + p.width / 2), dy = n.top + n.height * 0.6 - (p.top + p.height / 2);
      const sc = Math.max(0.08, (n.width * 0.35) / p.width), ms = REDUCE ? 1 : 750;
      hit.disabled = true; intro.classList.add("shot");
      const fly = el => el.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: 1, offset: 0.9 },
        { transform: `translate(${dx}px,${dy}px) scale(${sc * 0.8})`, opacity: 0 }
      ], { duration: ms, easing: "cubic-bezier(0.3, 0.1, 0.5, 1)", fill: "forwards" });
      const anims = [fly(puckEl), fly(shadow), body.animate([{ rotate: "0deg" }, { rotate: "900deg" }], { duration: ms, easing: "ease-out", fill: "forwards" })];
      anims[0].onfinish = () => {
        goals++; flash.textContent = goals > 1 ? `Goal! x${goals}` : "Goal!";
        flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on");
        if (!REDUCE) $$(".bd-net, .bd-mesh, .bd-frame", intro).forEach(el => el.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.1, 0.92)" }, { transform: "scale(0.97, 1.04)" }, { transform: "scale(1)" }], 550));
        setTimeout(() => {
          anims.forEach(a => a.cancel());
          [puckEl, shadow].forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], 400));
          hit.disabled = false;
        }, 1300);
      };
    });
  }

  // 3. Parallax. Skipped for visitors who ask for reduced motion.
  if (REDUCE) return;
  let mx = 0, my = 0, queued = false;
  const apply = () => {
    queued = false;
    intro.style.setProperty("--mx", mx.toFixed(3));
    intro.style.setProperty("--my", my.toFixed(3));
    intro.style.setProperty("--sy", Math.max(0, Math.min(1, scrollY / Math.max(1, intro.offsetHeight))).toFixed(3));
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
  intro.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    const r = intro.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width) * 2 - 1;
    my = ((e.clientY - r.top) / r.height) * 2 - 1;
    queue();
  });
  intro.addEventListener("pointerleave", () => { mx = 0; my = 0; queue(); });
  addEventListener("scroll", () => { if (scrollY < intro.offsetHeight * 1.2) queue(); }, { passive: true });
}

/* ---------------------------------------------------------------------
   EASTER EGG: FIGHT SLANG
   The puck button in the corner of the intro opens a pop-up glossary of hockey fight slang.
   To add, remove or reword a term, edit SLANG. The pop-up always lists the terms in alphabetical order,
   so a new term can go anywhere in the list. "tape" picks the strip color (see .slang-list in styles.css):
   navy, aqua, cream, red, deep or paper.
   --------------------------------------------------------------------- */
const SLANG = [
  { term: "Dance", tape: "navy", def: "A fight, usually a willing one. Asking someone to dance is inviting them to fight, and the two fighters are dance partners." },
  { term: "Donnybrook", tape: "aqua", def: "A wild brawl, often with more than two players in it. The word comes from Donnybrook Fair in Dublin, which was known for its brawling." },
  { term: "Drop the mitts", tape: "cream", def: "To throw your gloves to the ice and fight. Mitts are gloves. Also said as drop the gloves." },
  { term: "Enforcer", tape: "red", def: "A player whose main job is to fight and protect teammates. Also called a heavyweight, tough guy, goon or policeman." },
  { term: "Fight", tape: "paper", def: "The plain word. Two players drop their gloves and throw punches, and each one sits for a five-minute major penalty." },
  { term: "Fisticuffs", tape: "navy", def: "An old-fashioned word for a fist fight that hockey broadcasters still love." },
  { term: "Have a go", tape: "aqua", def: "To fight. \u201cWanna go?\u201d is the standard invitation." },
  { term: "Instigator", tape: "cream", def: "The player who starts a fight. In this story it means who started it as seen on HockeyFights.com, not the official instigator penalty." },
  { term: "Line brawl", tape: "red", def: "Every skater on the ice pairs off at the same time. This story flags those fights as a full line brawl." },
  { term: "Puttin\u2019 on the foil", tape: "paper", def: "Getting ready to fight. It comes from the 1977 movie Slap Shot, where the Hanson brothers wrap their knuckles in tinfoil before a game." },
  { term: "Scrap", tape: "navy", def: "A short, scrappy fight." },
  { term: "Snarl", tape: "aqua", def: "A knot of shoving, jawing players after the whistle. Not every snarl turns into a fight." },
  { term: "Tilt", tape: "cream", def: "A fight, most often a good, evenly matched one." },
  { term: "Trading blows", tape: "red", def: "Both fighters landing punches back and forth, not just wrestling for a grip." }
];
function initSlang() {
  const btn = $("#slang-egg"), modal = $("#slang-modal"), list = $("#slang-list");
  if (!btn || !modal || !list) return;
  // alphabetical, ignoring capitals and accents
  const sorted = [...SLANG].sort((x, y) => x.term.localeCompare(y.term, "en", { sensitivity: "base" }));
  list.innerHTML = sorted.map(s => `<div class="slang-item"><dt><span class="slang-tape slang-${s.tape}">${esc(s.term)}</span></dt><dd>${esc(s.def)}</dd></div>`).join("");
  btn.addEventListener("click", () => {
    hideTip();
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    $(".modal-body", modal).scrollTop = 0;
  });
  // Close on the X button, the "Back to the ice" button, or a click on the backdrop. Escape is handled by the dialog itself.
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".modal-close, .slang-done")) modal.close(); });
}

/* ---------------------------------------------------------------------
   FIGHTER FILE
   Any trading card can be clicked: the front card in the deck, a card in a season chapter, or a card in
   the pop-up. That calls openFighter(card). It fills in the "Fighter file" step (hidden until now),
   reveals it just above "Every fight, logged", and goes there. The step shows the card; the sticky panel
   lists every fight that player was in, in the same style as the log. A fight row opens the pop-up with
   both players' cards side by side.
   --------------------------------------------------------------------- */
const fighterTitle = () => (state.fighter ? `Every fight for ${state.fighter.name}` : "Pick a card to see their fights");
const playerFights = name => {
  const k = norm(name);
  return DATA.fights.filter(f => norm(f.p1) === k || norm(f.p2) === k).sort((a, b) => (a.date < b.date ? 1 : -1));
};
const FIGHTER_STEP = 6;   // its place in VIEWS and TONES

function renderFighter() {
  const c = state.fighter;
  if (!c) return;
  const fights = playerFights(c.name), n = fights.length, team = TEAMS[c.team] || c.team;
  const season = c.id ? c.id.split("_")[0] : "";
  const art = c.img
    ? `<div class="tcard-art"><img class="tcard-img" src="${esc(c.img)}" alt="${esc(cardAlt(c, season))}"></div>`
    : placeholderCard(c);
  $("#fighter-card").innerHTML = `${art}
    <dl class="tcard-info">
      <div><dt>Name</dt><dd class="nm">${esc(c.name)}</dd></div>
      <div><dt>Team</dt><dd>${esc(team)}</dd></div>
      <div><dt>Position</dt><dd>${esc(POS[c.pos] || c.pos || "Not listed")}</dd></div>
      <div><dt>Number</dt><dd>${c.num ? "#" + esc(c.num) : "Not yet added"}</dd></div>
      <div><dt>PIM*</dt><dd>${c.pim ?? "Not listed"}</dd></div>
    </dl>`;
  const img = $("img.tcard-img", $("#fighter-card"));
  if (img) img.addEventListener("error", () => { img.closest(".tcard-art").outerHTML = placeholderCard(c); });

  $("#fighter-blurb").textContent = n
    ? `${c.name} was in ${n} fight${n === 1 ? "" : "s"} in this dataset. Pick one from the list to see both players' cards side by side.`
    : `${c.name} has no fights in the log.`;
  $("#fighter-count").textContent = `${n} fight${n === 1 ? "" : "s"} involving ${c.name}`;
  $("#fighter-list").innerHTML = n ? fights.map(f => {
    const opp = norm(f.p1) === norm(c.name) ? f.p2 : f.p1;
    const won = norm(f.w) === norm(c.name);
    return `<li class="log-item">
      <button type="button" class="log-row fighter-row" data-id="${f.id}" aria-haspopup="dialog">
        <span class="log-date">${shortDate(f.date)}</span>
        <span class="log-match"><span class="vs">vs.</span> ${esc(opp)} <span class="vs">&middot; ${esc(f.rnd || f.s)} &middot; fan vote: ${won ? "won" : "lost"}</span></span>
        <span class="log-tags"><span class="tag">${f.t1}</span><span class="tag">${f.t2}</span></span>
      </button>
    </li>`;
  }).join("") : `<li class="log-empty">No fights to show.</li>`;
  if (state.step === FIGHTER_STEP) $("#panel-title").textContent = fighterTitle();
}

function openFighter(card) {
  const step = $("#fighter-step");
  if (!step || !card || !card.name) return;
  state.fighter = card;
  // Remember where the reader came from, unless they are already looking at the fighter file
  // (opening another player from inside it should not lose the way back).
  const r0 = step.getBoundingClientRect();
  const here = !step.hidden && r0.top < innerHeight && r0.bottom > 0;
  if (!here) state.returnY = window.scrollY;
  renderFighter();
  step.hidden = false;
  // The step sits far down the page, so a long trip is a jump, not a ride through every section.
  const far = Math.abs(step.getBoundingClientRect().top) > innerHeight * 2.5 || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  step.scrollIntoView({ behavior: far ? "instant" : "smooth", block: "start" });
  $("h2", step).focus({ preventScroll: true });
}
$("#fighter-back").addEventListener("click", () => {
  const far = Math.abs(window.scrollY - state.returnY) > innerHeight * 2.5 || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: state.returnY, behavior: far ? "instant" : "smooth" });
});
document.addEventListener("click", e => {
  // a fight row in the fighter file opens the side-by-side pop-up
  const row = e.target.closest(".fighter-row");
  if (row) { const f = DATA.fights.find(x => x.id === row.dataset.id); if (f) openFightCard(f); return; }
  // a clicked trading card (in a chapter or the pop-up) opens that player's file
  const link = e.target.closest(".card-link");
  if (link) {
    const f = DATA.fights.find(x => x.id === link.dataset.f);
    if (!f) return;
    if (link.closest("#card-modal")) cardModal.close();
    openFighter(cardFor(f, +link.dataset.side));
  }
});

/* ---------------------------------------------------------------------
   SEASON CHAPTERS (between the rink guide and the first scrolly step)
   One chapter per season. A pinned rink shows each fight as a dot in the zone where it happened;
   scrolling moves through the season's fights in date order. The newest dot is red, earlier ones
   turn gray, and the two fighters' cards slide in beside the fight's details.
   To turn on more seasons, add them to CHAPTER_SEASONS. Everything else is read from DATA.fights.
   --------------------------------------------------------------------- */
const CHAPTER_SEASONS = ["2021-22", "2022-23", "2023-24", "2024-25", "2025-26"];   // remove a season here to hide its chapter
const CUP = { "2021-22": "COL", "2022-23": "VGK", "2023-24": "FLA", "2024-25": "FLA", "2025-26": "CAR" };

/* ---- View: verdict (do teams that fight more win more?) -------------
   Games are de-duplicated (several fights can share a game). A game's winner is f.gwx when the data
   flags one, else f.gw. Only games with a logged fight are counted. */
const ANS = (() => {
  const games = {}, rec = {};
  const R = t => rec[t] || (rec[t] = { t, n: 0, w: 0, l: 0 });
  DATA.fights.forEach(f => { R(f.t1).n++; R(f.t2).n++; games[f.date + f.home + f.away] = { h: f.home, a: f.away, w: String(f.gwx || f.gw).toUpperCase() }; });
  Object.values(games).forEach(g => [g.h, g.a].forEach(t => R(t)[t === g.w ? "w" : "l"]++));
  const rows = Object.values(rec).sort((a, b) => b.n - a.n || a.t.localeCompare(b.t));
  const sum = l => l.reduce((a, r) => ({ w: a.w + r.w, l: a.l + r.l }), { w: 0, l: 0 });
  const big = sum(rows.filter(r => r.n >= 3)), small = sum(rows.filter(r => r.n < 3));
  const cf = Object.entries(CUP).map(([s, c]) => {
    const cnt = {}; DATA.fights.filter(f => f.s === s).forEach(f => [f.t1, f.t2].forEach(t => (cnt[t] = (cnt[t] || 0) + 1)));
    return { mine: cnt[c] || 0, top: Math.max(0, ...Object.entries(cnt).filter(([t]) => t !== c).map(e => e[1])) };
  });
  Object.assign(STATS, {
    fightGames: Object.keys(games).length, bigRec: `${big.w}-${big.l}`, smallRec: `${small.w}-${small.l}`,
    bigPct: big.w / (big.w + big.l), smallPct: small.w / (small.w + small.l),
    cupMax: Math.max(...cf.map(x => x.mine)), cupLed: cf.filter(x => x.mine > x.top).length
  });
  return { rows };
})();

let ansRows;
function buildAnswer() {
  const svg = d3.select("#svg-answer"), rows = ANS.rows, rh = 21, W = 760, H = rows.length * rh + 36, l = 52, r = 150;
  svg.attr("viewBox", `0 0 ${W} ${H}`);
  const x = d3.scaleLinear().domain([0, d3.max(rows, d => d.w + d.l)]).range([0, W - l - r]);
  svg.append("text").attr("class", "axis-title").attr("x", l).attr("y", 14).text("Teams, most fights first");
  ansRows = svg.selectAll("g.ans-row").data(rows).join("g").attr("class", "ans-row")
    .attr("transform", (d, i) => `translate(0,${26 + i * rh})`).attr("tabindex", 0).attr("role", "button").style("cursor", "pointer")
    .attr("aria-label", d => `${TEAMS[d.t] || d.t}: ${d.n} fights, ${d.w} wins and ${d.l} losses in games with a fight. Select to filter every chart.`)
    .on("click", (e, d) => setTeam(state.team === d.t ? null : d.t))
    .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setTeam(state.team === d.t ? null : d.t); } });
  ansRows.append("text").attr("class", "col-label").attr("x", l - 8).attr("y", 14).attr("text-anchor", "end").text(d => d.t);
  ansRows.append("rect").attr("x", l).attr("y", 2).attr("height", rh - 6).attr("width", d => x(d.w)).style("fill", "var(--navy)");
  ansRows.append("rect").attr("x", d => l + x(d.w)).attr("y", 2).attr("height", rh - 6).attr("width", d => x(d.l)).attr("class", "ans-loss");   // losses: navy (see .ans-loss in styles.css)
  ansRows.append("text").attr("class", "col-label").attr("x", d => l + x(d.w + d.l) + 8).attr("y", 14).text(d => `${d.n} fight${d.n === 1 ? "" : "s"} \u00b7 ${d.w}-${d.l}`);
  refreshers.push(() => ansRows.style("opacity", d => (state.team && d.t !== state.team ? 0.25 : 1)));
}

// FIGHT LOCATIONS
// The rink has FIXED sides: the home team's end is always the LEFT side and the away team's end is
// always the RIGHT side, for the whole game. Real teams switch ends every period; this drawing does not,
// so a dot on the left is always at the home team's end. Rink drawn at 200 x 85.
//
// ZONE_POV says whose point of view the spreadsheet's "Fight Location Zone" column is read from:
//   "home"        defensive = the home team's end (left), offensive = the away team's end (right)
//   "possession"  defensive / offensive are relative to the "Team in Possession" column, so a
//                 "defensive" fight with the AWAY team in possession lands at the away end (right)
// Change this one word to switch every chapter rink, label and screen-reader description.
const ZONE_POV = "home";
const zoneSide = f => {
  if (f.zone === "neutral") return "neutral";
  const pov = ZONE_POV === "possession" && f.poss ? f.poss : f.home;      // whose defensive / offensive zone it is
  const own = pov === f.home ? "left" : "right";                          // that team's own end
  return f.zone === "defensive" ? own : own === "left" ? "right" : "left";
};
const ZONE_X = { left: [17, 67], neutral: [83, 117], right: [133, 183] };   // where a dot may land
const ZONE_BAND = { left: [0, 75], neutral: [75, 125], right: [125, 200] }; // the zone highlighted
// Plain-language location: which end of the rink, then whose defensive zone that is.
const zoneText = f => {
  const side = zoneSide(f);
  return side === "left" ? `Home end (left side): ${f.home}'s defensive zone`
    : side === "right" ? `Away end (right side): ${f.away}'s defensive zone`
    : "Neutral zone (middle), between the blue lines";
};
const fmtLen = s => (s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} min${s % 60 ? " " + (s % 60) + " sec" : ""}`);

function editDistance(a, b) {
  a = norm(a); b = norm(b);
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
}
// Which of the two fighters is the instigator? The name in the data is matched to the closest fighter,
// so a short or slightly different spelling still finds the right player. The data itself is not changed.
const instigatorSide = f => (editDistance(f.ins, f.p1) <= editDistance(f.ins, f.p2) ? 1 : 2);

// Steady pseudo-random numbers from the fight id, so a dot always lands in the same spot.
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
// The data gives a zone, not exact coordinates, so each dot is spread inside its zone and kept clear of the others.
function placeDots(fights) {
  const placed = [];
  return fights.map(f => {
    const rnd = seeded(f.id), [x0, x1] = ZONE_X[zoneSide(f)];
    let best = null;
    for (let k = 0; k < 40; k++) {
      const x = x0 + rnd() * (x1 - x0), y = 14 + rnd() * 57;
      const d = Math.min(99, ...placed.map(p => Math.hypot(p.x - x, p.y - y)));
      if (!best || d > best.d) best = { x, y, d };
      if (d >= 11) break;
    }
    placed.push(best);
    return best;
  });
}

function chapterRinkSVG(uid, extra = "") {
  const ring = (cx, cy, red) => `<circle class="ch-ring${red ? " ch-ring-red" : ""}" cx="${cx}" cy="${cy}" r="15"/><circle class="ch-fo${red ? " ch-fo-red" : ""}" cx="${cx}" cy="${cy}" r="1.4"/>`;
  return `<svg class="ch-rink" viewBox="-3 -3 206 91" role="group" aria-label="Hockey rink. The home team's end is always on the left and the away team's end is always on the right, in every period.">
    <defs><clipPath id="${uid}-clip"><rect x="0" y="0" width="200" height="85" rx="26"/></clipPath></defs>
    <rect class="ch-ice" x="0" y="0" width="200" height="85" rx="26"/>
    <g clip-path="url(#${uid}-clip)">
      <rect class="ch-zone-hl" id="${uid}-hl" x="0" y="0" width="75" height="85"/>
      <rect class="ch-line-red" x="99.4" y="0" width="1.2" height="85"/>
      <rect class="ch-line-blue" x="74.3" y="0" width="1.5" height="85"/>
      <rect class="ch-line-blue" x="124.2" y="0" width="1.5" height="85"/>
      <line class="ch-goal" x1="11" y1="0" x2="11" y2="85"/><line class="ch-goal" x1="189" y1="0" x2="189" y2="85"/>
      ${ring(100, 42.5, false)}${ring(31, 20.5, true)}${ring(31, 64.5, true)}${ring(169, 20.5, true)}${ring(169, 64.5, true)}
    </g>
    <path class="ch-crease" d="M11 36.5 A6 6 0 0 1 11 48.5 Z"/><path class="ch-crease" d="M189 48.5 A6 6 0 0 1 189 36.5 Z"/>
    <rect class="ch-net" x="7.4" y="39.5" width="3.6" height="6"/><rect class="ch-net" x="189" y="39.5" width="3.6" height="6"/>
    <rect class="ch-board" x="0" y="0" width="200" height="85" rx="26"/>
    <g class="ch-endlogo" id="${uid}-home-g"><circle cx="31" cy="42.5" r="12"/><image id="${uid}-home" x="21.5" y="33" width="19" height="19" href=""/></g>
    <g class="ch-endlogo" id="${uid}-away-g"><circle cx="169" cy="42.5" r="12"/><image id="${uid}-away" x="159.5" y="33" width="19" height="19" href=""/></g>
    ${extra}
    <g id="${uid}-dots"></g>
  </svg>`;
}

// RINK GUIDE: a short introduction to the rink chart, shown once above the first season chapter.
// It labels the three zones and says the one thing readers get wrong: the sides do not change at intermission.
function rinkGuideHTML() {
  const art = `<g clip-path="url(#chguide-clip)">
      <rect class="gd-band gd-band-home" x="0" y="0" width="75" height="85"/>
      <rect class="gd-band gd-band-away" x="125" y="0" width="75" height="85"/>
    </g>
    <g class="gd-label"><text x="37.5" y="40">HOME END</text><text class="gd-sub" x="37.5" y="47.5">always the left side</text></g>
    <g class="gd-label"><text x="100" y="40">NEUTRAL</text><text class="gd-sub" x="100" y="47.5">between the blue lines</text></g>
    <g class="gd-label"><text x="162.5" y="40">AWAY END</text><text class="gd-sub" x="162.5" y="47.5">always the right side</text></g>
    <g class="ch-dot is-active" transform="translate(150 66)" aria-hidden="true"><g class="ch-dot-in"><circle class="ch-dot-ring" r="5.6"/><circle class="ch-dot-disc" r="3.7"/><circle class="ch-dot-core" r="1.5"/></g></g>`;
  return `<section class="ch-guide" id="rink-guide" aria-labelledby="rink-guide-title">
  <div class="ch-guide-copy">
    <p class="ch-kicker">Before the puck drops</p>
    <h2 class="ch-guide-title" id="rink-guide-title">How to read the rink</h2>
    <p>Each season below plays out on a rink like this one. Every fight is a dot, dropped into the zone where the gloves came off.</p>
    <ul class="ch-guide-key">
      <li><b>Left side: home end.</b> The home team's logo sits here. This is the net the home team defends, so it is the home team's defensive zone.</li>
      <li><b>Middle: neutral zone.</b> The ice between the two blue lines.</li>
      <li><b>Right side: away end.</b> The away team's logo sits here. This is the away team's defensive zone.</li>
    </ul>
    <p class="ch-guide-note"><strong>The sides never change.</strong> In a real game the teams switch ends at every intermission. On this rink they don't. The home team stays on the left and the away team stays on the right for all three periods, so a dot on the left is always at the home team's end, no matter when the fight broke out.</p>
    <p class="ch-guide-fine">We logged a zone for each fight, not an exact spot, so where a dot sits inside its zone is approximate.</p>
  </div>
  <figure class="ch-guide-fig">
    ${chapterRinkSVG("chguide", art).replace('role="group"', 'role="img"').replace(/aria-label="[^"]*"/, `aria-label="Diagram of the rink used in each season chapter. The left third is labeled home end, the middle is the neutral zone, and the right third is the away end. A red dot in the away end stands for one fight."`)}
    <figcaption><span class="gd-key-dot" aria-hidden="true"></span> One dot = one fight. The red dot is the fight you are reading about.</figcaption>
  </figure>
</section>`;
}

function buildChapters() {
  const host = $("#chapters");
  if (!host) return;
  host.innerHTML = rinkGuideHTML() + CHAPTER_SEASONS.map(s => chapterHTML(s)).join("");
  CHAPTER_SEASONS.forEach(wireChapter);
}

// STANLEY CUP LOGO in each season's recap.
// Save one PNG per season in the images folder, named:
//   images/<season>_Stanley-Cup.png   e.g. images/2021-22_Stanley-Cup.png
// (same season prefix as the trading cards). Until a season's file loads,
// a drawn placeholder cup shows.
const CUP_IMG = season => `images/${season}_Stanley-Cup.png`;

const CUP_PLACEHOLDER = `<svg class="ch-cup-ph" viewBox="0 0 120 170" aria-hidden="true" focusable="false">
    <path class="cup-bowl" d="M20 14 H100 Q100 46 72 52 L72 60 H48 L48 52 Q20 46 20 14 Z"/>
    <rect class="cup-band" x="44" y="60" width="32" height="10" rx="2"/>
    <rect class="cup-band" x="38" y="70" width="44" height="14" rx="2"/>
    <rect class="cup-band" x="32" y="84" width="56" height="18" rx="2"/>
    <rect class="cup-band" x="26" y="102" width="68" height="22" rx="2"/>
    <rect class="cup-band" x="20" y="124" width="80" height="30" rx="3"/>
    <path class="cup-line" d="M26 136 H94 M26 146 H94 M32 92 H88 M38 112 H82"/>
    <ellipse class="cup-rim" cx="60" cy="14" rx="40" ry="6"/>
  </svg>`;

function cupFigure(season) {
  const cup = CUP[season];
  return `<figure class="ch-cup">
      ${CUP_PLACEHOLDER}
      <img class="ch-cup-img" src="${CUP_IMG(season)}"
        alt="${season} Stanley Cup logo. ${esc(TEAMS[cup] || cup)} won the Cup."
        onload="this.closest('.ch-cup').classList.add('has-logo')"
        onerror="this.remove()">
    </figure>`;
}

// JUMP TO SEASON: a row of season buttons in each season's pinned screen, above the team filter, for readers
// who know how the story works and want to move fast. The season you are in is filled in. "Skip to the
// analysis" goes past the seasons to the first chart section ("The Icebreaker").
function jumpHTML(season) {
  const seasons = CHAPTER_SEASONS.filter(s => DATA.fights.some(f => f.s === s));
  const uid = "ch" + season.slice(2, 4) + season.slice(5);
  return `<nav class="ch-jump" aria-labelledby="${uid}-jump-label">
        <p class="ch-filter-label" id="${uid}-jump-label">Jump to season:</p>
        <div class="ch-jump-row">${seasons.map(s => `<a class="ch-jump-btn" href="#chapter-${s}"${s === season ? ' aria-current="true"' : ""}>${s}</a>`).join("")}<a class="ch-jump-btn ch-jump-skip" href="#s1">Skip to the analysis</a></div>
      </nav>`;
}
// Long trips jump; short ones glide (and nothing glides for readers who ask for less motion).
document.addEventListener("click", e => {
  const a = e.target.closest(".ch-jump a"); if (!a) return;
  const target = $(a.getAttribute("href")); if (!target) return;
  e.preventDefault();
  const top = target.getBoundingClientRect().top + scrollY - ($("#site-nav")?.offsetHeight || 0);
  const far = Math.abs(top - scrollY) > innerHeight * 2.5 || REDUCE;
  window.scrollTo({ top, behavior: far ? "instant" : "smooth" });
});

function chapterHTML(season) {
  const fights = DATA.fights.filter(f => f.s === season);
  if (!fights.length) return "";
  const uid = "ch" + season.slice(2, 4) + season.slice(5);
  const nth = DATA.seasons.findIndex(s => s.s === season) + 1;
  const counts = {};
  fights.forEach(f => { counts[f.t1] = (counts[f.t1] || 0) + 1; counts[f.t2] = (counts[f.t2] || 0) + 1; });
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const cup = CUP[season], cupFights = counts[cup] || 0, most = ranked[0][1];
  const leaders = ranked.filter(r => r[1] === most).map(r => r[0]);
  const bars = (counts[cup] === undefined ? [...ranked, [cup, 0]] : ranked).map(([t, c]) => `
      <li class="${t === cup ? "is-cup" : ""}"><span class="ch-bar-team"><img src="${LOGO_URL(t)}" alt="" width="22" height="22" loading="lazy">${t}</span>
        <span class="ch-bar"><span style="width:${(c / most) * 100}%"></span></span><span class="ch-bar-n">${c}</span></li>`).join("");
  const logos = ranked.map(([t, c]) => `<button type="button" class="ch-logo" data-team="${t}" aria-pressed="false" aria-label="${esc(TEAMS[t] || t)}, ${c} fight${c === 1 ? "" : "s"}. Show only their fights."><img src="${LOGO_URL(t)}" alt="" width="30" height="30" loading="lazy"><span>${c}</span></button>`).join("");
  // THE PINNED STAGE (one screen, laid out in four areas plus the timeline, see SEASON STAGE LAYOUT in styles.css):
  //   top left: the season's opening paragraph        top right: the team filter
  //   bottom left: the two cards and the details      bottom right: the rink
  //   far right edge: the timeline
  return `<section class="chapter" id="chapter-${season}" data-season="${season}" aria-labelledby="${uid}-title" style="--n:${fights.length}">
  <div class="ch-body">
    <div class="ch-stage">
      <header class="ch-head">
        <p class="ch-kicker">Season ${nth} of ${DATA.seasons.length}</p>
        <h2 class="ch-title" id="${uid}-title">${season}</h2>
        <p class="ch-lede">${fights.length} fight${fights.length === 1 ? "" : "s"}. Scroll to walk through them one at a time, or jump to a date on the timeline. Click any card to see every fight that player was in.</p>
        <p class="ch-lede ch-lede-rink">On the rink, the home team's end is always on the left and the away team's end is always on the right. The sides stay put even though the teams switch ends at each intermission. <a href="#rink-guide">How to read the rink</a></p>
      </header>
      <div class="ch-filter">
        ${jumpHTML(season)}
        <p class="ch-filter-label" id="${uid}-filter-label">Filter fights by team:</p>
        <div class="ch-logos" role="group" aria-labelledby="${uid}-filter-label">${logos}</div>
      </div>
      <div class="ch-fight" id="${uid}-fight"></div>
      <div class="ch-rink-wrap">
        ${chapterRinkSVG(uid)}
        <p class="ch-zones" id="${uid}-zones" aria-hidden="true"><span><b>&larr; Home end</b><small>Home team defends this net</small></span><span><b>Neutral zone</b><small>Sides stay fixed all game</small></span><span><b>Away end &rarr;</b><small>Away team defends this net</small></span></p>
      </div>
      <nav class="ch-rail" id="${uid}-rail" aria-label="Fights this season, by date"></nav>
      <p class="sr-only" id="${uid}-status" aria-live="polite"></p>
    </div>
    <ol class="ch-beats">${fights.map((f, i) => `<li class="ch-beat" data-i="${i}"><span class="sr-only">Fight ${i + 1} of ${fights.length}: ${esc(f.p1)} vs. ${esc(f.p2)}, ${fmtDate(f.date)}</span></li>`).join("")}</ol>
  </div>
  <footer class="ch-end">
    <div class="ch-end-text">
      <p class="ch-kicker">End of ${season}</p>
      <h3 class="ch-end-title">${esc(TEAMS[cup] || cup)} won the Cup</h3>
      <dl class="ch-end-stats">
        <div><dt>Cup winner's fights</dt><dd>${cupFights}</dd></div>
        <div><dt>Most fights by one team</dt><dd>${most} <small>${leaders.join(", ")}</small></dd></div>
        <div><dt>Fights this season</dt><dd>${fights.length}</dd></div>
      </dl>
      <ul class="ch-bars" aria-label="Fights by team, ${season}">${bars}</ul>
    </div>
    ${cupFigure(season)}
  </footer>
</section>`;
}

function wireChapter(season) {
  const root = $(`#chapter-${season}`);
  if (!root) return;
  const uid = "ch" + season.slice(2, 4) + season.slice(5);
  const fights = DATA.fights.filter(f => f.s === season), n = fights.length;
  const beats = $$(".ch-beat", root), dotsG = $(`#${uid}-dots`), fightEl = $(`#${uid}-fight`), rail = $(`#${uid}-rail`);
  const hl = $(`#${uid}-hl`), homeImg = $(`#${uid}-home`), awayImg = $(`#${uid}-away`);
  const homeG = $(`#${uid}-home-g`), awayG = $(`#${uid}-away-g`), status = $(`#${uid}-status`);
  const zoneSubs = $$(`#${uid}-zones small`);   // the second line of each label under the rink
  const setZoneLabels = f => {
    zoneSubs[0].textContent = f ? `${f.home} (home) defends this net` : "Home team defends this net";
    zoneSubs[2].textContent = f ? `${f.away} (away) defends this net` : "Away team defends this net";
    $$(`#${uid}-zones span`).forEach((sp, k) => sp.classList.toggle("is-on", !!f && ["left", "neutral", "right"][k] === zoneSide(f)));
  };
  const involves = (f, t) => f.t1 === t || f.t2 === t;
  let active = -1, team = null, shown = -2;

  // dots
  const NS = "http://www.w3.org/2000/svg";
  const pos = placeDots(fights);
  const tipHTML = f => `<strong>${esc(f.p1)} vs. ${esc(f.p2)}</strong><br>${fmtDate(f.date)}<br><em>Click to see both trading cards</em>`;
  const dots = fights.map((f, i) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "ch-dot is-hidden");
    g.setAttribute("transform", `translate(${pos[i].x.toFixed(1)} ${pos[i].y.toFixed(1)})`);
    g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
    g.setAttribute("aria-label", `${f.p1} versus ${f.p2}, ${fmtDate(f.date)}, ${zoneText(f)}. Open trading cards.`);
    g.innerHTML = `<g class="ch-dot-in"><circle class="ch-dot-ring" r="5.6"/><circle class="ch-dot-disc" r="3.7"/><circle class="ch-dot-core" r="1.5"/></g>`;
    g.addEventListener("click", () => openFightCard(f));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFightCard(f); } });
    g.addEventListener("mouseenter", e => showTip(tipHTML(f), e.clientX, e.clientY));
    g.addEventListener("mousemove", e => showTip(tipHTML(f), e.clientX, e.clientY));
    g.addEventListener("mouseleave", hideTip); g.addEventListener("blur", hideTip);
    g.addEventListener("focus", e => { const b = g.getBoundingClientRect(); showTip(tipHTML(f), b.x + b.width / 2, b.y); });
    dotsG.appendChild(g);
    return g;
  });

  // timeline rail: one tick per fight, spaced by date (ticks on the same day are nudged apart)
  const t0 = new Date(fights[0].date), t1 = new Date(fights[n - 1].date), span = Math.max(1, t1 - t0);
  const at = [];
  fights.forEach((f, i) => { let p = 6 + ((new Date(f.date) - t0) / span) * 88; if (i && p < at[i - 1] + 5) p = at[i - 1] + 5; at.push(p); });
  const over = Math.max(0, at[n - 1] - 96); if (over) at.forEach((p, i) => (at[i] = p - over * (i / Math.max(1, n - 1))));
  rail.innerHTML = fights.map((f, i) => `<button type="button" class="ch-tick" data-i="${i}" style="--p:${at[i].toFixed(1)}%" aria-label="${esc(fmtDate(f.date))}: ${esc(f.p1)} vs. ${esc(f.p2)}"><span class="ch-tick-d">${shortDate(f.date).replace(/, \d{4}$/, "")}</span></button>`).join("");
  const ticks = $$(".ch-tick", rail);
  const jump = i => beats[i].scrollIntoView({ block: "center" });
  ticks.forEach(t => t.addEventListener("click", () => jump(+t.dataset.i)));

  // team filter
  $$(".ch-logo", root).forEach(b => b.addEventListener("click", () => {
    team = team === b.dataset.team ? null : b.dataset.team;
    $$(".ch-logo", root).forEach(x => x.setAttribute("aria-pressed", String(x.dataset.team === team)));
    update();
    if (team) { const first = fights.findIndex(f => involves(f, team)); if (first >= 0 && !(active >= 0 && involves(fights[active], team))) jump(first); }
  }));

  // Safety net: if the cards and details are bigger than the room left for them, shrink them to fit.
  function fitFight() {
    const inner = $(".ch-fight-layer:last-child .ch-fight-inner", fightEl);
    if (!inner) return;
    inner.style.transform = "";
    const k = Math.min(1, fightEl.clientHeight / inner.offsetHeight || 1, fightEl.clientWidth / inner.offsetWidth || 1);
    if (k < 1) inner.style.transform = `scale(${k.toFixed(3)})`;
  }

  function cardArt(f, side) {
    const c = cardFor(f, side);
    return c.img ? `<div class="tcard-art"><img class="tcard-img" src="${esc(c.img)}" alt="${esc(cardAlt(c, f.s))}" decoding="async"></div>` : placeholderCard(c);
  }
  function fightHTML(i) {
    if (i < 0) return `<p class="ch-intro">Scroll to begin. Each fight appears on the rink in the zone where it happened.<span>Home end on the left, away end on the right, in every period.</span></p>`;
    const f = fights[i], ins = instigatorSide(f), win = norm(f.w) === norm(f.p1) ? 1 : 2;
    const cardCol = side => {
      const c = cardFor(f, side), bits = [TEAMS[c.team] || c.team, POS[c.pos] || c.pos, c.num ? "#" + c.num : ""].filter(Boolean).join(" \u00b7 ");
      return `<article class="ch-card ch-card-${side === 1 ? "a" : "b"}">
        <div class="ch-art">${cardLink(cardArt(f, side), f, side, c.name)}</div>
        <p class="ch-pname">${esc(c.name)}</p><p class="ch-pmeta">${esc(bits)}</p>
        <p class="ch-badges">${ins === side ? `<span>Instigator</span>` : ""}${win === side ? `<span>Fan-vote winner</span>` : ""}</p>
      </article>`;
    };
    const gameWinner = f.gw && !f.gwx ? `<div><dt>Game winner</dt><dd>${esc(TEAMS[String(f.gw).toUpperCase()] || f.gw)}</dd></div>` : "";
    return `<div class="ch-fight-inner">
      ${cardCol(1)}
      <div class="ch-info">
        ${f.brawl ? `<p class="ch-flag">Full line brawl</p>` : ""}
        <p class="ch-meta"><span>${esc(fmtDate(f.date))}</span> <i>|</i> <span>${esc(f.rnd)}</span> <i>|</i> <span>${esc(f.gm)}</span></p>
        <dl class="ch-facts">
          <div><dt>Fight time</dt><dd>${ord(f.per)} period, ${f.t}</dd></div>
          <div><dt>Fight length</dt><dd>${fmtLen(f.dur)}</dd></div>
          <div><dt>Location</dt><dd>${esc(zoneText(f))}</dd></div>
          <div><dt>Instigator</dt><dd>${esc(f.ins)}</dd></div>
          <div><dt>Fan vote</dt><dd>${esc(f.w)}, ${Math.round(f.pct * 100)}%</dd></div>
          ${gameWinner}
        </dl>
        <button type="button" class="btn btn-small ch-open">See both cards side by side</button>
      </div>
      ${cardCol(2)}
    </div>`;
  }
  // SMOOTH SWAPS. The old fight is no longer wiped out and redrawn in one go (that was the flicker). Instead:
  //  1. the new fight is built off screen and its card pictures are decoded first (up to a quarter second),
  //     so a card never shows blank and then pops in;
  //  2. the new fight fades in over the old one while the old one fades out (a crossfade), and
  //  3. when the reader scrolls quickly past several fights, only the one they stop on is drawn.
  let token = 0, drawn = -2, timer = 0;
  function showFight(i) {
    const my = ++token, dir = i >= drawn ? 1 : -1;
    drawn = i;
    const layer = document.createElement("div");
    layer.className = "ch-fight-layer";
    layer.style.setProperty("--dir", dir);
    layer.innerHTML = fightHTML(i);
    const f = fights[i];
    if (f) {
      $(".ch-open", layer).addEventListener("click", () => openFightCard(f));
      $$(".ch-card", layer).forEach((el, k) => {
        const img = $("img.tcard-img", el);
        if (img) img.addEventListener("error", () => { img.closest(".tcard-art").outerHTML = placeholderCard(cardFor(f, k + 1)); });
      });
    }
    const imgs = $$("img", layer);
    const ready = imgs.length
      ? Promise.race([Promise.all(imgs.map(im => (im.decode ? im.decode().catch(() => {}) : null))), new Promise(r => setTimeout(r, 250))])
      : Promise.resolve();
    ready.then(() => {
      if (my !== token) return;                    // a newer fight was asked for in the meantime
      $$(".ch-fight-layer", fightEl).forEach(old => {
        old.classList.remove("is-entering");
        old.classList.add("is-leaving");
        old.style.setProperty("--dir", dir);
        old.setAttribute("aria-hidden", "true"); old.inert = true;
        setTimeout(() => old.remove(), REDUCE ? 0 : 450);   // a little after the fade-out (--swap-out) ends
      });
      if (!REDUCE) layer.classList.add("is-entering");
      fightEl.appendChild(layer);
      fitFight();
    });
  }
  function renderFight(i) {
    clearTimeout(timer);
    // the first draw is immediate; later ones wait a moment for the scrolling to settle
    timer = setTimeout(() => showFight(i), drawn === -2 ? 0 : 140);
  }

  function update() {
    dots.forEach((g, i) => {
      const show = team ? involves(fights[i], team) : i <= active;
      g.classList.toggle("is-hidden", !show);
      g.classList.toggle("is-active", i === active);
      g.classList.toggle("is-past", show && !team && i < active);
      g.classList.toggle("is-team", show && !!team && i !== active);
      g.setAttribute("tabindex", show ? "0" : "-1");
    });
    ticks.forEach((t, i) => {
      t.classList.toggle("is-active", i === active);
      t.classList.toggle("is-passed", i < active);
      t.classList.toggle("is-dim", !!team && !involves(fights[i], team));
    });
    if (active !== shown) {
      shown = active;
      renderFight(active);
      const f = fights[active];
      if (f) {
        const band = ZONE_BAND[zoneSide(f)], [x, w] = [band[0], band[1] - band[0]];
        hl.setAttribute("x", x); hl.setAttribute("width", w); hl.classList.add("on");
        homeImg.setAttribute("href", LOGO_URL(f.home)); awayImg.setAttribute("href", LOGO_URL(f.away));
        homeG.classList.add("on"); awayG.classList.add("on");
        setZoneLabels(f);
        status.textContent = `Fight ${active + 1} of ${n}: ${f.p1} vs. ${f.p2}, ${fmtDate(f.date)}. ${zoneText(f)}.`;
      } else {
        hl.classList.remove("on"); homeG.classList.remove("on"); awayG.classList.remove("on"); status.textContent = ""; setZoneLabels(null);
      }
    }
  }

  // Which fight is active follows the scroll: the last beat whose top has passed the middle of the screen.
  let queued = false;
  const onScroll = () => {
    queued = false;
    const mid = innerHeight * 0.5; let a = -1;
    beats.forEach((b, i) => { if (b.getBoundingClientRect().top <= mid) a = i; });
    if (a !== active) { active = a; update(); }
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", () => { onScroll(); fitFight(); });
  update(); onScroll();
}

/* ---------------------------------------------------------------------
   CARD DECK ("Meet the fighters", the last section before the footer)
   Two views, switched by the Row / Deck toggle (mode). The page opens in the Row view.
     "row"   every card side by side in one sideways-scrolling row; the picked card is raised
     "deck"  the stacked, fanned cards described below
   In both, state.a is the picked card: the front of the deck, or the raised card in the row. The slider,
   arrow buttons, keyboard and Shuffle all move state.a, so the two views always agree on who is picked.
   In the deck, for every card, d = its index minus state.a:
     d = 0          the front card (draggable)
     d = 1 to 4     fanned behind it, up and to the left, each a little more tilted
     d > 4          tucked under the fan, invisible
     d < 0          already thrown: flung off to the left or right, invisible
   CSS does the motion; this code only sets each card's --dx, --dy, --rot and --sc.
   --------------------------------------------------------------------- */
// [dx, dy, tilt in degrees, scale]. dx and dy are in card widths; negative dy is up.
const DECK_FAN = [
  [0, 0, 3, 1],
  [-0.2, -0.05, -4, 0.97],
  [-0.4, -0.1, 6, 0.94],
  [-0.58, -0.17, -7, 0.91],
  [-0.74, -0.25, 10, 0.88]
];

function buildDeck() {
  const stage = $("#deck-stage"), list = $("#deck-cards");
  if (!stage || !list) return;

  // Story order: cards appear in the order their fights happen, then any card not in a fight.
  const ids = [], seen = new Set();
  DATA.fights.forEach(f => [f.c1, f.c2].forEach(id => {
    if (id && DATA.cards[id] && !seen.has(id)) { seen.add(id); ids.push(id); }
  }));
  Object.keys(DATA.cards).forEach(id => { if (!seen.has(id)) ids.push(id); });
  const n = ids.length;
  if (!n) { $("#deck").hidden = true; return; }

  const seasonOf = id => id.split("_")[0];
  list.innerHTML = ids.map((id, i) => {
    const c = { id, ...DATA.cards[id] };
    const alt = cardAlt(c, seasonOf(id));
    const art = c.img
      ? `<div class="tcard-art"><img class="tcard-img" src="${esc(c.img)}" alt="${esc(alt)}" draggable="false" decoding="async"${i < 6 ? "" : ' loading="lazy"'}></div>`
      : placeholderCard(c);
    return `<li class="deck-card" data-i="${i}">${art}</li>`;
  }).join("");
  const cards = $$(".deck-card", list);
  // If a linked image fails to load, swap in the drawn placeholder instead of a broken image.
  cards.forEach((el, i) => {
    const img = $("img.tcard-img", el);
    if (img) img.addEventListener("error", () => { img.closest(".tcard-art").outerHTML = placeholderCard({ id: ids[i], ...DATA.cards[ids[i]] }); });
  });

  const range = $("#deck-range"), prev = $("#deck-prev"), next = $("#deck-next");
  const count = $("#deck-count"), nameEl = $("#deck-name"), metaEl = $("#deck-meta");
  const section = $("#deck"), toggle = $("#deck-toggle"), shuffleBtn = $("#deck-shuffle"), hintText = $("#deck-hint-text");
  range.max = String(n - 1);
  const state = { a: 0, dir: {} };   // dir[i] is the side (-1 left, +1 right) card i was thrown to
  let mode = section.classList.contains("is-row") ? "row" : "deck";   // the page opens in the Row view (class="deck is-row" in index.html)
  const HINT = {
    deck: "Drag a card off the stack, click one in the fan, or use the slider. Click the top card to see all their fights.",
    row: "Scroll the row, click a card to pick it, or use the slider. Click the picked card to see all their fights."
  };
  const LABEL = {
    deck: "Trading cards, stacked. Drag a card away, use the left and right arrow keys, or use the slider below.",
    row: "Trading cards in a row. Use the left and right arrow keys or the slider below to pick a card."
  };

  function render() {
    const a = state.a;
    cards.forEach((el, i) => {
      if (mode === "row") {          // row: every card is shown; the picked one is raised (CSS does the rest)
        el.style.opacity = ""; el.style.zIndex = "";
        el.classList.toggle("is-front", i === a);
        el.classList.remove("is-out");
        el.setAttribute("aria-hidden", String(i !== a));
        return;
      }
      const d = i - a;
      let f, op, z;
      if (d >= 0) {
        f = DECK_FAN[Math.min(d, DECK_FAN.length - 1)];
        op = d < DECK_FAN.length ? 1 : 0;
        z = 100 - d;
      } else {
        const dir = state.dir[i] ?? (i % 2 ? 1 : -1);
        f = [dir * 1.9, 0.1, dir * 24, 1];
        op = 0;
        z = 200 + i;
      }
      el.style.setProperty("--dx", f[0]);
      el.style.setProperty("--dy", f[1]);
      el.style.setProperty("--rot", f[2] + "deg");
      el.style.setProperty("--sc", f[3]);
      el.style.opacity = op;
      el.style.zIndex = z;
      el.classList.toggle("is-front", d === 0);
      el.classList.toggle("is-out", op === 0);
      el.setAttribute("aria-hidden", String(d !== 0));
    });
    range.value = String(a);
    prev.disabled = a === 0;
    next.disabled = a === n - 1;
    count.textContent = `Card ${a + 1} of ${n}`;
    const c = DATA.cards[ids[a]];
    nameEl.textContent = c.name;
    metaEl.textContent = [TEAMS[c.team] || c.team, seasonOf(ids[a]), POS[c.pos] || c.pos].filter(Boolean).join(" \u00b7 ");
  }
  // In the row, keep the picked card in the middle of the visible stretch.
  function centerPicked(smooth) {
    const el = cards[state.a];
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2, behavior: smooth && !REDUCE ? "smooth" : "auto" });
  }
  const go = (i, smooth = true) => {
    state.a = Math.max(0, Math.min(n - 1, i));
    render();
    if (mode === "row") centerPicked(smooth);
  };

  // DECK / ROW toggle
  function setMode(m) {
    if (m === mode) return;
    mode = m;
    section.classList.toggle("is-row", m === "row");
    $$("button", toggle).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    hintText.textContent = HINT[m];
    stage.setAttribute("aria-label", LABEL[m]);
    render();
    if (m === "row") centerPicked(false);
  }
  toggle.addEventListener("click", e => { const b = e.target.closest("button[data-mode]"); if (b) setMode(b.dataset.mode); });

  // SHUFFLE: pick any other card at random, bring it up, and give it a little pop so the change is easy to see.
  shuffleBtn.addEventListener("click", () => {
    if (n < 2) return;
    let i = Math.floor(Math.random() * (n - 1));
    if (i >= state.a) i++;                                   // never the card already picked
    go(i);
    shuffleBtn.classList.remove("is-spinning"); void shuffleBtn.offsetWidth; shuffleBtn.classList.add("is-spinning");
    const el = cards[i];
    el.classList.remove("is-shuffled"); void el.offsetWidth; el.classList.add("is-shuffled");
    setTimeout(() => el.classList.remove("is-shuffled"), 900);
  });

  // Row view: click a card to pick it; click the picked card to open that player's fights.
  list.addEventListener("click", e => {
    if (mode !== "row") return;
    const li = e.target.closest(".deck-card"); if (!li) return;
    const i = +li.dataset.i;
    if (i === state.a) openFighter({ id: ids[i], ...DATA.cards[ids[i]] });
    else go(i);
  });

  // Dragging. Pull the front card away: past 30% of its width, or a quick flick, throws it.
  let drag = null;
  stage.addEventListener("pointerdown", e => {
    if (mode !== "deck") return;     // the row scrolls instead of dragging
    const li = e.target.closest(".deck-card");
    if (!li || (e.pointerType === "mouse" && e.button !== 0)) return;
    const i = +li.dataset.i, d = i - state.a;
    if (d < 0 || d >= DECK_FAN.length) return;
    drag = { i, d, li, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), dx: 0, moved: false };
    if (d === 0) li.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    drag.dx = dx;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
      if (drag.d === 0) drag.li.classList.add("dragging");
    }
    if (drag.moved && drag.d === 0) {
      drag.li.style.setProperty("--px", dx + "px");
      drag.li.style.setProperty("--py", dy * 0.5 + "px");
      drag.li.style.setProperty("--pr", dx / 18 + "deg");
    }
  });
  function endDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const { li, d, i, dx, moved, t0 } = drag;
    drag = null;
    li.classList.remove("dragging");
    ["--px", "--py", "--pr"].forEach(p => li.style.removeProperty(p));
    if (cancelled) return;
    if (d === 0) {
      const speed = Math.abs(dx) / Math.max(1, performance.now() - t0);
      if (moved && (Math.abs(dx) > li.offsetWidth * 0.3 || speed > 0.7)) {
        if (state.a < n - 1) { state.dir[state.a] = dx >= 0 ? 1 : -1; go(state.a + 1); }
      } else if (!moved) {
        openFighter({ id: ids[state.a], ...DATA.cards[ids[state.a]] });   // a plain click on the front card opens that player's fights
      }
    } else if (!moved) {
      go(i);                                       // clicking a card in the fan brings it forward
    }
  }
  stage.addEventListener("pointerup", e => endDrag(e, false));
  stage.addEventListener("pointercancel", e => endDrag(e, true));

  // Slider, buttons and keyboard
  range.addEventListener("input", () => go(+range.value));
  prev.addEventListener("click", () => go(state.a - 1));
  $("#deck-open").addEventListener("click", () => openFighter({ id: ids[state.a], ...DATA.cards[ids[state.a]] }));
  next.addEventListener("click", () => go(state.a + 1));
  stage.addEventListener("keydown", e => {
    const k = e.key;
    if (k === "ArrowRight") go(state.a + 1);
    else if (k === "ArrowLeft") go(state.a - 1);
    else if (k === "Home") go(0);
    else if (k === "End") go(n - 1);
    else if (k === "Enter" || k === " ") openFighter({ id: ids[state.a], ...DATA.cards[ids[state.a]] });
    else return;
    e.preventDefault();
  });

  render();
}

/* ---------------------------------------------------------------------
   INIT
   --------------------------------------------------------------------- */
function init() {
  initIntro();
  initSlang();
  // The deck needs only the card data, not d3. Wait for cards.json (image links) so the
  // cards open with their images; if it is missing, the drawn placeholders are used.
  loadCardOverrides().then(() => { buildDeck(); buildChapters(); });
  if (typeof d3 === "undefined") {
    $("#panel-title").textContent = "The chart library did not load. Check your connection and reload.";
    return;
  }
  fillStats();
  buildRink();
  buildDecline();
  buildMirage();
  buildRegulars();
  buildClock();
  buildAnswer();
  buildLog();
  buildNav();
  buildTeamBar();
  setTeam(null);
  setupObserver();
  setStep(0);
}
document.addEventListener("DOMContentLoaded", init);
