// Sample café data for the prototype (made-up cafés from the Figma file).
window.CAFES = {
  bluedoor:{id:'bluedoor',name:'Blue Door Coffee',short:'Blue Door',area:'Greenpoint',walk:4,icon:'cup',hours:"Open 'til 5pm",
    desc:'Big windows, quiet back room, outlets.',resultLine:'Back room stays quiet till 1pm.',
    pill:{t:'Quiet now',i:'moon'},status:'Quiet',quiet:true,loved:88,price:'$$ · latte $5',seats:'Roomy · 50 seats',
    addr:'112 Franklin St',sub:'Greenpoint · G at Greenpoint Av',good:{wifi:1,outlet:1,moon:1,sun:0,heart:1},
    booth:true,food:false,patio:false,map:{x:210,y:430}},
  paper:{id:'paper',name:'Paper Lantern',short:'Paper Lantern',area:'Flatiron',walk:6,icon:'book',hours:"Open 'til 7pm",
    desc:'Long tables and fast wifi.',resultLine:'Outlets at every table, phone booth.',
    pill:{t:'Call booth',i:'phone'},status:'',quiet:true,loved:82,price:'$$ · latte $6',seats:'Cozy · 40 seats',
    addr:'23 W 24th St',sub:'Flatiron · F/M at 23 St',good:{wifi:1,outlet:1,moon:1,sun:0,heart:1},
    booth:true,map:{x:50,y:270}},
  fern:{id:'fern',name:'Little Fern',short:'Little Fern',area:'Williamsburg',walk:9,icon:'phone',hours:"Open 'til 6pm",
    desc:'Soups & sandwiches, quiet till 4.',resultLine:'Real food and a calm corner.',
    pill:{t:'Quiet now',i:'moon'},status:'',quiet:true,loved:85,price:'$$ · latte $5.5',seats:'Small · 22 seats',
    addr:'301 Grand St',sub:'Williamsburg · L at Lorimer St',good:{wifi:1,outlet:0,moon:1,sun:1,heart:0},food:true,map:{x:250,y:225}},
  moss:{id:'moss',name:'Moss & Co',short:'Moss & Co',area:'Williamsburg',walk:5,icon:'laptop',hours:"Open 'til 8pm",
    desc:'Plant-filled studio with big shared desks.',resultLine:'Desk-height tables, steady wifi.',
    pill:{t:'Fast wifi',i:'wifi'},status:'',quiet:true,loved:79,price:'$$ · latte $5',seats:'Airy · 36 seats',
    addr:'88 N 6th St',sub:'Williamsburg · L at Bedford Av',good:{wifi:1,outlet:1,moon:0,sun:1,heart:1},map:{x:236,y:330}},
  bean:{id:'bean',name:'Bean Counter',short:'Bean Counter',area:'Union Sq',walk:7,icon:'cup',hours:"Open 'til 9pm",
    desc:'Quick counter, good drip, a few stools.',resultLine:'Grab-and-go, open late.',
    pill:{t:'Open late',i:'clock'},status:'',quiet:false,loved:74,price:'$ · drip $3',seats:'Tiny · 10 seats',
    addr:'14 E 17th St',sub:'Union Sq · 4/5/6 at 14 St',good:{wifi:0,outlet:0,moon:0,sun:0,heart:1},map:{x:40,y:600}},
  owl:{id:'owl',name:'Night Owl',short:'Night Owl',area:'East Village',walk:3,icon:'moon',hours:"Open 'til 11pm",
    desc:'Board games on the shelf, open till 11.',resultLine:'Lively and open late.',
    pill:{t:'Lively',i:'people'},status:'Lively',quiet:false,loved:86,price:'$$ · latte $5',seats:'Big · 60 seats',
    addr:'52 Avenue A',sub:'East Village · F at 2 Av',good:{wifi:1,outlet:0,moon:0,sun:0,heart:1},map:{x:520,y:390}},
  kiln:{id:'kiln',name:'Kettle & Kiln',short:'Kettle & Kiln',area:'Bushwick',walk:12,icon:'star',hours:"Open 'til 4pm",
    desc:'Rotating single origins, roasted weekly.',resultLine:'Sells Ethiopian beans, grinds to order.',
    pill:{t:'Beans to go',i:'cup'},status:'',quiet:false,loved:93,price:'$$ · pour-over $7',seats:'Small · 18 seats',
    addr:'19 Wyckoff Ave',sub:'Bushwick · L at Jefferson St',good:{wifi:0,outlet:0,moon:1,sun:0,heart:0},map:{x:590,y:690}},
  okami:{id:'okami',name:'Okami Espresso',short:'Okami Espresso',area:'Williamsburg',walk:6,icon:'star',hours:"Open 'til 3pm",
    desc:'Dialed-in espresso at a tiny standing bar.',resultLine:'Standing bar, superb cortado.',
    pill:{t:'Great espresso',i:'star'},status:'',quiet:false,loved:90,price:'$$ · cortado $5',seats:'Standing bar',
    addr:'240 Kent Ave',sub:'Williamsburg · L at Bedford Av',good:{wifi:0,outlet:0,moon:0,sun:0,heart:0},map:{x:320,y:820}},
  copper:{id:'copper',name:'Copper Kettle',short:'Copper Kettle',area:'Bushwick',walk:10,icon:'people',hours:"Open 'til 10pm",
    desc:'Hosts weekend meetups for app regulars.',resultLine:'Long communal tables.',
    pill:{t:'Busy',i:'people'},status:'',quiet:false,loved:81,price:'$$ · latte $5',seats:'Big · 70 seats',
    addr:'420 Troutman St',sub:'Bushwick · L at Jefferson St',good:{wifi:1,outlet:1,moon:0,sun:0,heart:1},map:{x:640,y:1010}},
  sunny:{id:'sunny',name:'Sunny Side',short:'Sunny Side',area:'Williamsburg',walk:8,icon:'sun',hours:"Open 'til 10pm",
    desc:'Big back patio, open till 10.',resultLine:'Patio with string lights.',
    pill:{t:'Patio',i:'sun'},status:'Patio',quiet:false,loved:84,price:'$$ · latte $5.5',seats:'Patio · 45 seats',
    addr:'150 N 12th St',sub:'Williamsburg · L at Bedford Av',good:{wifi:1,outlet:0,moon:0,sun:1,heart:1},patio:true,map:{x:110,y:980}},
  garden:{id:'garden',name:'Garden Café',short:'Garden Café',area:'Williamsburg',walk:10,icon:'fern',hours:"Open 'til 10pm",
    desc:'Leafy courtyard and a small kitchen.',resultLine:'Courtyard patio and food.',
    pill:{t:'Patio',i:'sun'},status:'Patio',quiet:false,loved:83,price:'$$ · latte $5',seats:'Garden · 40 seats',
    addr:'33 Berry St',sub:'Williamsburg · L at Bedford Av',good:{wifi:1,outlet:0,moon:1,sun:1,heart:1},patio:true,food:true,map:{x:230,y:1150}},
};

window.MODES = {
  work:{title:'Best for work',note:'Ranked by wifi consistency, outlets and laptop rules',chips:['Steady wifi','Outlets','No time limit'],count:'8 spots near you',
    cards:[{id:'bluedoor',stats:[['wifi','WIFI','98% steady'],['outlet','OUTLETS','Every table'],['laptop','LAPTOPS','No limit']],tip:'Back room is library-quiet till 1pm.'},
           {id:'paper',stats:[['wifi','WIFI','94% steady'],['outlet','OUTLETS','Every table'],['laptop','LAPTOPS','2 hrs on wknd']],tip:'Phone booth for calls.'}]},
  meet:{title:'Best for meeting up',note:'Ranked by buzz right now, group seating and social check-ins',chips:['Lively now','Big tables','Open late'],count:'6 spots near you',
    cards:[{id:'owl',stats:[['sun','BUZZ','Lively now'],['people','TABLES','Fits 8'],['heart','SOCIAL','42 check-ins/wk']],tip:'Board games on the shelf, open till 11.'},
           {id:'copper',stats:[['sun','BUZZ','Busy'],['people','TABLES','Long communal'],['sparkle','EVENTS','Sketch & Sip Sat']],tip:'Hosts weekend meetups for app regulars.'}]},
  taste:{title:'Best coffee',note:"Ranked by coffee quality from reviews. Amenities don't count.",chips:['Pour-over','Espresso','Single origin'],count:'5 spots worth the trip',
    cards:[{id:'kiln',stats:[['star','COFFEE','4.9 / 5'],['fern','ROASTER','In-house'],['cup','ORDER','Ethiopia pour-over']],tip:'Rotating single origins, roasted weekly.',nope:['No wifi','No laptops']},
           {id:'okami',stats:[['star','COFFEE','4.8 / 5'],['fern','BEANS','Single origin'],['cup','ORDER','Cortado']],tip:'Dialed-in espresso at a tiny standing bar.'}]},
};

window.MENU = {
  Drinks:[['cup','Oat cortado','$5.25',31],['fern','Iced hojicha latte','$6.00',19],['lantern','Lantern cold brew','$5.50',0],
          ['sparkle','Honey lavender latte','$6.50',12],['star','Ethiopia pour-over','$6.00',0],['cup','Hot chocolate','$5.00',0]],
  Pastries:[['heart','Almond croissant','$4.75',24],['star','Cardamom bun','$4.50',17],['sun','Lemon loaf','$4.00',0],
            ['heart','Pain au chocolat','$4.50',9],['fern','Matcha scone','$4.25',0],['cup','Banana bread','$3.75',6]],
  Seasonal:[['lantern','Maple chai','$6.25',14],['campfire','S’mores latte','$6.75',8],['pine','Spruce tip tonic','$5.50',0]],
};

window.BUSY = { // seats taken, 7am–6pm, per time of day tab
  Now:[2,3,5,4,3,6,7,6,4,3,2,2], Morning:[2,3,5,4,3,2,2,2,1,1,1,1], Afternoon:[1,1,2,3,4,6,7,6,5,3,2,1], Evening:[1,1,1,1,2,2,3,4,5,4,3,2]
};

window.REVIEWS = [
  {who:'Maya R.',v:true,face:'face-love',t:'Back room was silent until noon. Took two calls in the booth and nobody minded.',meta:'Visited Tue morning · Helpful · 12',src:'Verified'},
  {who:'Daniel P.',v:false,src:'Google',face:'face-good',t:'Cute spot, gets crowded at lunch.',meta:'Not a verified visit · counts less in picks'},
  {who:'Priya K.',v:true,face:'face-good',t:'Hojicha latte is the move. Wifi held up for a 2-hour video call.',meta:'Visited Sat afternoon · Helpful · 7',src:'Verified'},
  {who:'Leo M.',v:false,src:'Yelp',face:'face-okay',t:'Good coffee, but the music got loud after 4.',meta:'Not a verified visit · counts less in picks'},
];

// Scripted Spot conversations (from the Figma "Spot" flows).
window.CHATS = {
  cafe:{ctx:['pin','Looking at Paper Lantern'],caption:'Ask about this café',steps:[
    {bot:['Curious about Paper Lantern? Ask me anything, about this café or not.'],
     chips:[['Good for calls?'],['Quietest time?'],['Seat on Saturday?','Will I get a seat around 2 on Saturday?'],['What should I order?']],main:2},
    {bot:['Saturdays are packed 12–2. Seats usually open up around 3.','Are you coming to work, or to hang out?'],
     chips:[['To work','To work, probably all afternoon.'],['Meeting a friend'],['Just a coffee']]},
    {bot:['Then grab the back room: 8 seats with outlets, and they go first.',"Heads up: there's a 2-hour limit on weekends. Is that okay?"],
     chips:[["That's fine"],['I need longer','I need longer, I have calls at 4.'],["Why's there a limit?"]],main:1},
    {bot:['Got it. For the calls, do you need a phone booth or just a quiet corner?'],
     chips:[['A booth','A booth, please.'],['Quiet corner'],['Either']]},
    {bot:["Blue Door has a booth and no time limit. It's 4 min from Paper Lantern."],card:{id:'bluedoor',sub:'Union Sq · 4 min from here',d:'Phone booth and no time limit.',pill:['Booth free','phone']},
     chips:[['Take me there',null,{go:'checkin',p:{id:'bluedoor'}}],['Save for Saturday',null,{act:'save',id:'bluedoor'}],['Show more',null,{go:'results'}]]}]},
  home:{ctx:['house','On Home'],caption:'Ask about anything',steps:[
    {bot:['Hi Sam! What can I help with today?'],chips:[['Find me a quiet spot'],["What's open late?"],['Somewhere new'],['Surprise me']]},
    {bot:["On it! What's it for: working, reading, or a call?"],chips:[['Working',"Working. I've got a deadline today."],['Reading'],['A call']]},
    {bot:['Deadline mode, got it. How far are you happy to walk?'],chips:[['Under 5 min'],['Up to 15 min','Up to 15 min.'],['Anywhere nearby']],main:1},
    {bot:["I've got wifi and outlets covered from your preferences. Anything else today?"],chips:[['Food','Something to eat would be nice.'],['Natural light'],["That's it"]]},
    {bot:['This one is quiet right now and serves real food:'],card:{id:'fern',sub:'Williamsburg · 9 min walk',d:'Soups & sandwiches, quiet till 4.',pill:['Quiet now','moon']},
     chips:[['Take me there',null,{go:'checkin',p:{id:'fern'}}],['Show on map',null,{go:'map'}],['Something else',null,{go:'results'}]]}]},
  passport:{ctx:['passport','On your Passport'],night:true,caption:'Ask about anything',steps:[
    {bot:['Evening, Sam! Anything on your mind?'],chips:[['Plan my weekend'],['Pour-over tips?','How do I make a decent pour-over at home?'],['Next friend unlock?']],main:1},
    {bot:['Start with 20g of coffee to 320g of water, just off the boil. Bloom 30 seconds, then pour slowly.','Do you have a grinder, or are you buying pre-ground?'],
     chips:[['I have a grinder'],['Pre-ground','Pre-ground for now.'],['Which grinder?']],main:1},
    {bot:['Totally fine. Ask the café to grind it medium-fine for pour-over.','What flavors do you like: fruity and bright, or chocolatey and nutty?'],
     chips:[['Fruity & bright','Fruity, like the Ethiopian at Paper Lantern.'],['Chocolatey & nutty'],['Not sure']]},
    {bot:['Great taste! Kettle & Kiln sells those beans and grinds to order:'],card:{id:'kiln',sub:'Bushwick · 12 min walk',d:'Sells Ethiopian beans, grinds to order.',pill:['Beans to go','cup']},
     chips:[['Add to my crawl',null,{act:'toast',t:'Added to your Fall Café Crawl'}],['Open tomorrow?',null,{act:'say',t:"Yes! Kettle & Kiln opens at 8am tomorrow."}],['Thanks!',null,{back:1}]]}]},
  map:{ctx:['map','Looking at the map · Williamsburg'],caption:'Ask about this area',steps:[
    {bot:['Looking for something specific around here? Tell me what you need.'],chips:[['Patio, open late',"Somewhere with a patio that's open past 8, within 10 min?"],['Quiet & close'],['Good for a group'],['Best espresso nearby']]},
    {bot:['Found 2 that fit: Sunny Side and Garden Café. Both have patios and stay open till 10.','Want me to pin them on your map?'],
     chips:[['Show me on the map',null,{go:'map',p:{picks:1},replace:1}],['Only the closest',null,{go:'map',p:{picks:1},replace:1}],['Any with food?',null,{go:'map',p:{picks:1},replace:1}]]}]},
};
