const $ = id=>document.getElementById(id);
const centers={london:[51.5,-0.1],newyork:[40.7,-74],amsterdam:[52.3,4.8]};
let map,markers,flights=[],selected=null,serial=0;
if (window.L) {
 map=L.map('map').setView(centers.london,8);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:19}).addTo(map);
 markers=L.layerGroup().addTo(map);
} else $('map').textContent='Map library unavailable. Aircraft list remains available.';
function demo(region) { 
 const [lat,lon]=centers[region];
 const names=['BAW218','EZY42KP','KLM1004','VIR12','DLH908','RYR6MT','SWR19','AFR168','UAE7','IBE316'];
 return names.map((callsign,i)=>({id:'demo'+i,callsign,country:['United Kingdom','Netherlands','Germany'][i%3],
 lat:lat+Math.sin(i*2.4)*(.12+i*.055),lon:lon+Math.cos(i*2.4)*(.15+i*.09),
 altitude:2500+i*850,speed:140+i*9,heading:(i*47+30)%360,onGround:false,verticalRate:0}));
}
function format(value,mult,unit) {return Number.isFinite(value)?Math.round(value*mult).toLocaleString()+' '+unit:'Unknown';}
function showDetails(f) {
 const box=$('details');box.replaceChildren();
 const h=document.createElement('h2');h.textContent=f.callsign;box.append(h);
 const grid=document.createElement('div');grid.className='detail-grid';
 for (const [label,value] of [['ICAO address',f.id],['Origin country',f.country||'Unknown'],['Altitude',format(f.altitude,3.28084,'ft')],['Ground speed',format(f.speed,1.94384,'kt')],['Heading',format(f.heading,1,'°')],['Status',f.onGround?'On ground':'Airborne']]) {
  const item=document.createElement('div'),small=document.createElement('small'),b=document.createElement('b');
  small.textContent=label;b.textContent=value;item.append(small,b);grid.append(item);
 }box.append(grid);
}
function select(id,pan=true) {
 selected=id;const f=flights.find(x=>x.id===id);if(!f)return;
 showDetails(f);renderList();renderMarkers();if(map&&pan)map.panTo([f.lat,f.lon]);
}
function renderMarkers() {
 if(!markers)return;markers.clearLayers();
 for(const f of flights){
 const icon=L.divIcon({className:'plane-icon'+(f.id===selected?' selected':''),html:'<div style="transform:rotate('+ (Number.isFinite(f.heading)?f.heading:0)+'deg)">✈</div>',iconSize:[28,28],iconAnchor:[14,14]});
 const marker=L.marker([f.lat,f.lon],{icon}).addTo(markers);
 const label=document.createElement('span');label.textContent=f.callsign;marker.bindTooltip(label);marker.on('click',()=>select(f.id,false));
 }
}
function renderList() {
 const query=$('search').value.toLowerCase(),list=$('list');list.replaceChildren();
 const matches=flights.filter(f=>(f.callsign+' '+f.country).toLowerCase().includes(query));
 for(const f of matches){
 const button=document.createElement('button');button.className='flight'+(selected===f.id?' active':'');button.textContent=f.callsign;
 const sub=document.createElement('span');sub.textContent=format(f.altitude,3.28084,'ft')+' · '+format(f.speed,1.94384,'kt');button.append(sub);
 button.onclick=()=>select(f.id);list.append(button);
 }
 if(!matches.length)list.textContent='No matching aircraft.';
}
function display(data,updated) {
 flights=data;selected=null;
 $('count').textContent=data.length;$('airborne').textContent=data.filter(f=>!f.onGround).length;
 $('updated').textContent=new Date(updated).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
 $('details').innerHTML='<h2>Aircraft details</h2><p>Select an aircraft on the map or in the list.</p>';
 renderMarkers();renderList();
}
async function refresh() {
 const request=++serial,region=$('region').value,mode=$('mode').value;
 $('badge').textContent=mode==='live'?'LIVE':'DEMO';
 if(map)map.setView(centers[region],8);
 if(mode==='demo'){display(demo(region),Date.now());$('notice').textContent='Simulated aircraft for exploration.';return;}
 $('notice').textContent='Loading OpenSky positions…';
 try {
 const response=await fetch('/api/flights?region='+region);const data=await response.json();
 if(!response.ok)throw new Error(data.error||'Feed unavailable');
 if(request!==serial)return;
 display(data.flights,data.updated);$('notice').textContent='OpenSky positions · cached for up to 5 minutes. Coverage varies.';
 }catch(error){
 if(request!==serial)return;
 flights=[];markers?.clearLayers();$('count').textContent='—';$('airborne').textContent='—';$('updated').textContent='—';$('list').replaceChildren();
 $('details').innerHTML='<h2>Aircraft details</h2><p>No live data available.</p>';
 $('notice').textContent=error.message+' Select Demo data to explore the site.';
 $('badge').textContent='OFFLINE';
 }
}
$('region').onchange=refresh;$('mode').onchange=refresh;$('refresh').onclick=refresh;$('search').oninput=renderList;
setInterval(()=>{if($('mode').value==='live'&&!document.hidden)refresh();},300000);
refresh();
