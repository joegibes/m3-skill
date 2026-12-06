const level = document.querySelector('#level');
const output = document.querySelector('#level-value');
const intensity = document.querySelector('#intensity');
const description = document.querySelector('#mode-description');
const descriptions = { Cancel: 'Reduce the sounds around you', Off: 'Noise control is off', Ambient: 'Let more of your surroundings in' };
function render() {
  const mode = document.querySelector('input[name="mode"]:checked').value;
  level.disabled = mode === 'Off';
  intensity.classList.toggle('disabled', level.disabled);
  description.textContent = descriptions[mode];
  output.value = `${level.value}%`;
  level.closest('.m3e-slider').style.setProperty('--m3e-position', `${level.value}%`);
}
document.querySelectorAll('input[name="mode"]').forEach(input => input.addEventListener('change', render));
level.addEventListener('input', render);
render();
