const schedules = {
  rail: [
    { time: "8:15", period: "AM", destination: "New Haven", route: "Northeast Regional 164", platform: "Track 12", status: "On time" },
    { time: "8:32", period: "AM", destination: "Baltimore", route: "MARC Penn Line 408", platform: "Track 7", status: "On time" },
    { time: "8:50", period: "AM", destination: "Richmond", route: "Northeast Regional 95", platform: "Track 16", status: "Boarding" },
    { time: "9:10", period: "AM", destination: "Chicago", route: "Capitol Limited 29", platform: "Track 5", status: "On time" }
  ],
  bus: [
    { time: "8:20", period: "AM", destination: "Georgetown", route: "Circulator GT-US", platform: "Bay 3", status: "On time" },
    { time: "8:40", period: "AM", destination: "Silver Spring", route: "Metrobus 70", platform: "Bay 6", status: "On time" },
    { time: "9:00", period: "AM", destination: "Baltimore", route: "Intercity 210", platform: "Bay 14", status: "Boarding" },
    { time: "9:25", period: "AM", destination: "Annapolis", route: "Commuter 220", platform: "Bay 9", status: "On time" }
  ]
};
const list = document.querySelector('#departures');
function render(mode) {
  list.innerHTML = schedules[mode].map((item, index) => `
    <article class="departure ${index === 0 ? 'next' : ''}">
      <div class="time"><span>${item.time}</span><small>${item.period}</small></div>
      <div class="details"><h3>${item.destination}</h3><p>${item.route}</p></div>
      <div class="meta"><span>${item.platform}</span><span>${item.status}</span></div>
    </article>`).join('');
}
document.querySelector('.modes').addEventListener('change', event => render(event.target.value));
render('rail');
