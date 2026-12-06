const flights = [
 {flight:'UNITED · UA 2461', date:'MAY 18', notice:'Gate changed to B24', note:'Previously B18 · updated 7:02 AM', boarding:'7:30 <small>AM</small>', gate:'B24', terminal:'7', status:'Delayed', updated:'Updated 7:02 AM', timeline:[['complete','Check-in','Open'],['current','Boarding','7:30 AM'],['','Departure','8:10 AM','Scheduled 7:35 AM'],['','Arrival','11:34 AM','Scheduled 10:59 AM']]},
 {flight:'DELTA · DL 482', date:'MAY 21', notice:'Flight is on time', note:'No changes to your flight', boarding:'4:05 <small>PM</small>', gate:'C11', terminal:'2', status:'On time', updated:'Updated 9:15 AM', timeline:[['complete','Check-in','Opens May 20'],['','Boarding','4:05 PM'],['','Departure','4:45 PM'],['','Arrival','6:57 PM']]}
];
const byId = id => document.getElementById(id);
function selectFlight(index) {
 const f = flights[index];
 document.querySelectorAll('.flight-card').forEach((card,i) => { card.classList.toggle('selected',i===index); card.setAttribute('aria-pressed', String(i===index)); });
 byId('detail-flight').textContent=f.flight; byId('detail-date').textContent=f.date; byId('notice-title').textContent=f.notice; byId('notice-text').textContent=f.note; byId('boarding').innerHTML=f.boarding; byId('gate').textContent=f.gate; byId('terminal').textContent=f.terminal; byId('timeline-status').textContent=f.status; byId('updated').textContent=f.updated;
 byId('timeline').innerHTML=f.timeline.map(([state,label,time,sub]) => `<li class="${state}"><span class="timeline-dot"></span><span class="event">${label}</span><span class="event-time">${time}${sub ? `<small>${sub}</small>` : ''}</span></li>`).join('');
}
document.querySelectorAll('.flight-card').forEach(card => card.addEventListener('click', () => selectFlight(Number(card.dataset.flight))));
selectFlight(0);
