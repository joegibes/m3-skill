/* Live animated HTML5 Canvas feeds for the 4 simulated security cameras.
   React directly to linked light brightness/color, spotlight, IR night vision, and privacy mode. */
(function (global) {
  'use strict';

  var activeCanvases = new Map();
  var rafId = null;
  var startTime = performance.now();

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function hexToRgba(hex, alpha) {
    var clean = (hex || '#FFD57E').replace('#', '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var n = parseInt(clean, 16);
    var r = (n >> 16) & 255;
    var g = (n >> 8) & 255;
    var b = n & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function formatStamp() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var s = d.getSeconds();
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return (
      String(h).padStart(2, '0') +
      ':' +
      String(m).padStart(2, '0') +
      ':' +
      String(s).padStart(2, '0') +
      ' ' +
      ampm
    );
  }

  function drawSkyStars(ctx, w, h, t) {
    var seed = [
      [0.08, 0.14], [0.19, 0.09], [0.31, 0.18], [0.42, 0.07],
      [0.57, 0.15], [0.68, 0.08], [0.79, 0.19], [0.91, 0.11],
      [0.14, 0.25], [0.48, 0.23], [0.74, 0.27], [0.86, 0.24]
    ];
    for (var i = 0; i < seed.length; i++) {
      var twinkle = 0.35 + 0.45 * Math.sin(t * 1.4 + i * 2.1);
      ctx.fillStyle = 'rgba(235, 240, 255, ' + twinkle.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(seed[i][0] * w, seed[i][1] * h, (i % 3 === 0 ? 1.5 : 1.0), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPorch(ctx, w, h, t, opts) {
    var lightOn = opts.lightOn;
    var brightness = lightOn ? opts.brightness / 100 : 0;
    var lightHex = opts.lightHex || '#FFD57E';
    var night = opts.nightVision;

    // Sky gradient
    var sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
    sky.addColorStop(0, night ? '#111d15' : '#182235');
    sky.addColorStop(0.65, night ? '#1d2f24' : '#2d3b54');
    sky.addColorStop(1, night ? '#273d30' : '#4a4557');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    if (!night) drawSkyStars(ctx, w, h, t);

    // Distant roofline
    ctx.fillStyle = night ? '#16241b' : '#1d2533';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.42);
    ctx.lineTo(w * 0.28, h * 0.29);
    ctx.lineTo(w * 0.48, h * 0.42);
    ctx.lineTo(w, h * 0.42);
    ctx.lineTo(w, h * 0.72);
    ctx.lineTo(0, h * 0.72);
    ctx.closePath();
    ctx.fill();

    // Porch wall (right side facade)
    ctx.fillStyle = night ? '#2d3f33' : '#3a3436';
    ctx.fillRect(w * 0.36, h * 0.12, w * 0.64, h * 0.68);

    // Subtle horizontal siding lines
    ctx.strokeStyle = night ? 'rgba(180,255,200,0.05)' : 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (var y = h * 0.16; y < h * 0.78; y += h * 0.055) {
      ctx.beginPath();
      ctx.moveTo(w * 0.36, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Overhang fascia
    ctx.fillStyle = night ? '#1a281f' : '#231f22';
    ctx.fillRect(w * 0.26, 0, w * 0.74, h * 0.12);

    // Lawn / pathway ground
    var ground = ctx.createLinearGradient(0, h * 0.68, 0, h);
    ground.addColorStop(0, night ? '#1c2b21' : '#263029');
    ground.addColorStop(1, night ? '#101813' : '#181c1a');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.68, w, h * 0.32);

    // Paved walkway perspective
    ctx.fillStyle = night ? '#2b3d32' : '#4a4745';
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.76);
    ctx.lineTo(w * 0.92, h * 0.76);
    ctx.lineTo(w * 0.76, h);
    ctx.lineTo(w * 0.16, h);
    ctx.closePath();
    ctx.fill();

    // Porch steps
    ctx.fillStyle = night ? '#364d3e' : '#5b5652';
    ctx.fillRect(w * 0.42, h * 0.72, w * 0.56, h * 0.055);
    ctx.fillStyle = night ? '#26362c' : '#3d3936';
    ctx.fillRect(w * 0.42, h * 0.77, w * 0.56, h * 0.025);

    // Front Door
    var doorX = w * 0.58;
    var doorY = h * 0.24;
    var doorW = w * 0.19;
    var doorH = h * 0.48;
    ctx.fillStyle = night ? '#1f2c23' : '#271e1b';
    ctx.fillRect(doorX - 5, doorY - 5, doorW + 10, doorH + 5);
    ctx.fillStyle = night ? '#3d5746' : '#6c422c';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    // Door upper window glow
    var innerGlow = ctx.createLinearGradient(doorX, doorY, doorX, doorY + doorH * 0.38);
    innerGlow.addColorStop(0, night ? 'rgba(180,255,205,0.45)' : 'rgba(255,214,148,0.68)');
    innerGlow.addColorStop(1, night ? 'rgba(130,200,150,0.2)' : 'rgba(235,160,92,0.28)');
    ctx.fillStyle = innerGlow;
    ctx.fillRect(doorX + doorW * 0.16, doorY + doorH * 0.09, doorW * 0.68, doorH * 0.34);
    // Window mullions
    ctx.strokeStyle = night ? '#233328' : '#4a2b1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(doorX + doorW * 0.5, doorY + doorH * 0.09);
    ctx.lineTo(doorX + doorW * 0.5, doorY + doorH * 0.43);
    ctx.moveTo(doorX + doorW * 0.16, doorY + doorH * 0.26);
    ctx.lineTo(doorX + doorW * 0.84, doorY + doorH * 0.26);
    ctx.stroke();

    // Door handle
    ctx.fillStyle = night ? '#9ce0b2' : '#d9b56c';
    ctx.beginPath();
    ctx.arc(doorX + doorW * 0.84, doorY + doorH * 0.62, 3, 0, Math.PI * 2);
    ctx.fill();

    // Doormat
    ctx.fillStyle = night ? '#223027' : '#3a2d24';
    ctx.beginPath();
    ctx.moveTo(doorX - 4, h * 0.745);
    ctx.lineTo(doorX + doorW + 4, h * 0.745);
    ctx.lineTo(doorX + doorW + 10, h * 0.775);
    ctx.lineTo(doorX - 10, h * 0.775);
    ctx.closePath();
    ctx.fill();

    // Delivery package on porch
    var pkgX = w * 0.48;
    var pkgY = h * 0.665;
    ctx.fillStyle = night ? '#597a64' : '#b88c5e';
    ctx.fillRect(pkgX, pkgY, w * 0.075, h * 0.075);
    ctx.fillStyle = night ? '#739a80' : '#cfa679';
    ctx.fillRect(pkgX, pkgY, w * 0.075, h * 0.018);
    ctx.fillStyle = night ? '#486351' : '#967047';
    ctx.fillRect(pkgX + w * 0.031, pkgY, w * 0.012, h * 0.075);

    // Porch sconce lamp (linked to Front Porch light!)
    var sx = w * 0.515;
    var sy = h * 0.34;
    if (brightness > 0.01 || opts.spotlight) {
      var glowAmt = Math.max(brightness, opts.spotlight ? 0.95 : 0);
      var rad = ctx.createRadialGradient(sx, sy, 2, sx, sy, w * (0.34 + 0.14 * glowAmt));
      var gColor = night ? '#a8f0bc' : (opts.spotlight ? '#fff6e0' : lightHex);
      rad.addColorStop(0, hexToRgba(gColor, 0.78 * glowAmt));
      rad.addColorStop(0.35, hexToRgba(gColor, 0.30 * glowAmt));
      rad.addColorStop(1, hexToRgba(gColor, 0));
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Warm reflection on walkway
      var walkGlow = ctx.createRadialGradient(w * 0.58, h * 0.80, 4, w * 0.58, h * 0.82, w * 0.28);
      walkGlow.addColorStop(0, hexToRgba(gColor, 0.28 * glowAmt));
      walkGlow.addColorStop(1, hexToRgba(gColor, 0));
      ctx.fillStyle = walkGlow;
      ctx.fillRect(0, h * 0.65, w, h * 0.35);
    }
    ctx.fillStyle = night ? '#1c2820' : '#1b1817';
    ctx.fillRect(sx - 5, sy - 9, 10, 18);
    ctx.fillStyle = brightness > 0.05 ? (night ? '#c8ffd6' : '#fff3c4') : '#555';
    ctx.fillRect(sx - 3, sy - 6, 6, 12);

    // Potted olive tree swaying gently on the left
    var sway = Math.sin(t * 1.1) * 3;
    ctx.fillStyle = night ? '#27382d' : '#7a5846';
    ctx.beginPath();
    ctx.moveTo(w * 0.365, h * 0.64);
    ctx.lineTo(w * 0.425, h * 0.64);
    ctx.lineTo(w * 0.415, h * 0.74);
    ctx.lineTo(w * 0.375, h * 0.74);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = night ? '#1f2e24' : '#3a2c22';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.395, h * 0.64);
    ctx.quadraticCurveTo(w * 0.395 + sway * 0.4, h * 0.55, w * 0.395 + sway, h * 0.48);
    ctx.stroke();
    ctx.fillStyle = night ? '#3c5c46' : '#365240';
    ctx.beginPath();
    ctx.ellipse(w * 0.395 + sway, h * 0.48, w * 0.052, h * 0.08, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = night ? '#517a5e' : '#4a6e54';
    ctx.beginPath();
    ctx.ellipse(w * 0.375 + sway * 0.8, h * 0.50, w * 0.032, h * 0.05, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Subtle motion detection box around package (pulses quietly)
    var pulse = 0.45 + 0.35 * Math.sin(t * 2.5);
    if (!opts.compact) {
      ctx.strokeStyle = night
        ? 'rgba(150, 255, 180, ' + pulse.toFixed(2) + ')'
        : 'rgba(255, 206, 110, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(pkgX - 5, pkgY - 5, w * 0.075 + 10, h * 0.075 + 10);
      ctx.setLineDash([]);
    }
  }

  function drawDriveway(ctx, w, h, t, opts) {
    var night = opts.nightVision;
    var lightOn = opts.lightOn;
    var brightness = lightOn ? opts.brightness / 100 : 0;

    // Sky
    var sky = ctx.createLinearGradient(0, 0, 0, h * 0.48);
    sky.addColorStop(0, night ? '#101a13' : '#141c2c');
    sky.addColorStop(1, night ? '#24382c' : '#2e384e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    if (!night) drawSkyStars(ctx, w, h, t);

    // Passing car headlights sweep every ~10 seconds
    var cycle = (t % 11) / 11;
    if (cycle > 0.65 && cycle < 0.92) {
      var p = (cycle - 0.65) / 0.27;
      var hx = -w * 0.2 + p * w * 1.4;
      var beam = ctx.createRadialGradient(hx, h * 0.72, 10, hx, h * 0.72, w * 0.38);
      beam.addColorStop(0, night ? 'rgba(190,255,210,0.28)' : 'rgba(255,244,195,0.25)');
      beam.addColorStop(1, 'rgba(255,244,195,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, h * 0.35, w, h * 0.65);
    }

    // Garage structure
    ctx.fillStyle = night ? '#27382d' : '#35373d';
    ctx.fillRect(w * 0.08, h * 0.16, w * 0.68, h * 0.42);
    // Roof trim
    ctx.fillStyle = night ? '#18241c' : '#212228';
    ctx.fillRect(w * 0.04, h * 0.13, w * 0.76, h * 0.055);
    // Garage door panels
    ctx.fillStyle = night ? '#364d3e' : '#4f5259';
    ctx.fillRect(w * 0.15, h * 0.25, w * 0.54, h * 0.33);
    ctx.strokeStyle = night ? '#202f25' : '#2e3036';
    ctx.lineWidth = 2;
    for (var i = 1; i < 4; i++) {
      var ly = h * 0.25 + (h * 0.33 * i) / 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, ly);
      ctx.lineTo(w * 0.69, ly);
      ctx.stroke();
    }

    // Garage soffit lights
    if (brightness > 0.05 || opts.spotlight) {
      var amt = Math.max(brightness, opts.spotlight ? 1 : 0);
      var soffits = [w * 0.12, w * 0.72];
      for (var s = 0; s < soffits.length; s++) {
        var cone = ctx.createLinearGradient(soffits[s], h * 0.18, soffits[s], h * 0.65);
        cone.addColorStop(0, hexToRgba(night ? '#b8ffca' : '#ffe4a8', 0.45 * amt));
        cone.addColorStop(1, 'rgba(255,228,168,0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(soffits[s] - 4, h * 0.18);
        ctx.lineTo(soffits[s] + 4, h * 0.18);
        ctx.lineTo(soffits[s] + w * 0.13, h * 0.65);
        ctx.lineTo(soffits[s] - w * 0.13, h * 0.65);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Driveway asphalt
    var drive = ctx.createLinearGradient(0, h * 0.56, 0, h);
    drive.addColorStop(0, night ? '#1b2820' : '#2b2d32');
    drive.addColorStop(1, night ? '#101813' : '#18191d');
    ctx.fillStyle = drive;
    ctx.fillRect(0, h * 0.56, w, h * 0.44);

    // Side lawn wedge
    ctx.fillStyle = night ? '#1e3125' : '#203125';
    ctx.beginPath();
    ctx.moveTo(w * 0.76, h * 0.56);
    ctx.lineTo(w, h * 0.56);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.88, h);
    ctx.closePath();
    ctx.fill();

    // Swaying curb tree
    var sway = Math.sin(t * 0.9 + 1) * 4;
    ctx.fillStyle = night ? '#1b2b20' : '#281f1a';
    ctx.fillRect(w * 0.87, h * 0.36, 7, h * 0.25);
    ctx.fillStyle = night ? '#314f3c' : '#294233';
    ctx.beginPath();
    ctx.arc(w * 0.875 + sway, h * 0.31, w * 0.085, 0, Math.PI * 2);
    ctx.fill();

    // Parked modern hatchback/SUV silhouette
    var cx = w * 0.27;
    var cy = h * 0.59;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx + w * 0.16, cy + h * 0.18, w * 0.21, h * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body
    ctx.fillStyle = night ? '#486652' : '#4a5568';
    ctx.beginPath();
    ctx.roundRect(cx, cy + h * 0.04, w * 0.33, h * 0.13, 12);
    ctx.fill();
    // Cabin
    ctx.fillStyle = night ? '#354c3d' : '#3a4456';
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.055, cy + h * 0.05);
    ctx.lineTo(cx + w * 0.11, cy - h * 0.05);
    ctx.lineTo(cx + w * 0.24, cy - h * 0.05);
    ctx.lineTo(cx + w * 0.285, cy + h * 0.05);
    ctx.closePath();
    ctx.fill();
    // Windows
    ctx.fillStyle = night ? '#1c2b22' : '#1b2230';
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.08, cy + h * 0.04);
    ctx.lineTo(cx + w * 0.12, cy - h * 0.03);
    ctx.lineTo(cx + w * 0.23, cy - h * 0.03);
    ctx.lineTo(cx + w * 0.26, cy + h * 0.04);
    ctx.closePath();
    ctx.fill();
    // Wheels
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(cx + w * 0.08, cy + h * 0.165, h * 0.05, 0, Math.PI * 2);
    ctx.arc(cx + w * 0.255, cy + h * 0.165, h * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = night ? '#6f9c7f' : '#8d96a6';
    ctx.beginPath();
    ctx.arc(cx + w * 0.08, cy + h * 0.165, h * 0.022, 0, Math.PI * 2);
    ctx.arc(cx + w * 0.255, cy + h * 0.165, h * 0.022, 0, Math.PI * 2);
    ctx.fill();
    // Tail lights subtle reflection
    ctx.fillStyle = night ? 'rgba(180,255,205,0.5)' : 'rgba(255,95,80,0.65)';
    ctx.fillRect(cx + 3, cy + h * 0.08, 8, 4);
  }

  function drawPatio(ctx, w, h, t, opts) {
    var night = opts.nightVision;
    var lightOn = opts.lightOn;
    var brightness = lightOn ? opts.brightness / 100 : 0;
    var lightHex = opts.lightHex || '#FFB35C';

    // Sky
    var sky = ctx.createLinearGradient(0, 0, 0, h * 0.54);
    sky.addColorStop(0, night ? '#0e1912' : '#182034');
    sky.addColorStop(0.7, night ? '#1b2d22' : '#313954');
    sky.addColorStop(1, night ? '#273f30' : '#4f4656');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    if (!night) drawSkyStars(ctx, w, h, t);

    // Hedge / fence backdrop
    ctx.fillStyle = night ? '#1c2f23' : '#243428';
    ctx.fillRect(0, h * 0.44, w, h * 0.26);
    var sway = Math.sin(t * 1.2) * 2.5;
    for (var i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 === 0 ? (night ? '#264030' : '#2d4534') : (night ? '#203728' : '#263a2b');
      ctx.beginPath();
      ctx.arc((i + 0.3) * (w / 8) + sway * (i % 2 ? 0.6 : -0.6), h * 0.46, w * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden patio deck
    var deck = ctx.createLinearGradient(0, h * 0.62, 0, h);
    deck.addColorStop(0, night ? '#2b3e32' : '#574133');
    deck.addColorStop(1, night ? '#19261e' : '#35271f');
    ctx.fillStyle = deck;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Deck plank lines
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1;
    for (var p = 0; p < 8; p++) {
      var px = w * (p / 7);
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + (px - w * 0.5) * 0.6, h * 0.62);
      ctx.lineTo(w * 0.5 + (px - w * 0.5) * 1.4, h);
      ctx.stroke();
    }

    // Pergola beams
    ctx.fillStyle = night ? '#1a271f' : '#2f2119';
    ctx.fillRect(w * 0.10, h * 0.08, 10, h * 0.62);
    ctx.fillRect(w * 0.87, h * 0.08, 10, h * 0.62);
    ctx.fillRect(w * 0.04, h * 0.08, w * 0.92, 12);

    // String lights draped across pergola (linked to Patio Strings light!)
    ctx.strokeStyle = night ? 'rgba(180,255,200,0.35)' : 'rgba(40,30,25,0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.11, h * 0.14);
    ctx.quadraticCurveTo(w * 0.5, h * 0.28, w * 0.88, h * 0.14);
    ctx.stroke();

    var bulbs = 7;
    for (var b = 0; b <= bulbs; b++) {
      var u = b / bulbs;
      var bx = (1 - u) * (1 - u) * (w * 0.11) + 2 * (1 - u) * u * (w * 0.5) + u * u * (w * 0.88);
      var by = (1 - u) * (1 - u) * (h * 0.14) + 2 * (1 - u) * u * (h * 0.28) + u * u * (h * 0.14);
      if (brightness > 0.05) {
        var bGlow = ctx.createRadialGradient(bx, by + 3, 1, bx, by + 3, 28 + 14 * brightness);
        var bCol = night ? '#b5ffc9' : lightHex;
        bGlow.addColorStop(0, hexToRgba(bCol, 0.75 * brightness));
        bGlow.addColorStop(1, hexToRgba(bCol, 0));
        ctx.fillStyle = bGlow;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = brightness > 0.05 ? (night ? '#d9ffe3' : '#fff5d1') : '#4a4a4a';
      ctx.beginPath();
      ctx.arc(bx, by + 4, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lounge chairs & low coffee table
    ctx.fillStyle = night ? '#3c5746' : '#6c625a';
    ctx.beginPath();
    ctx.roundRect(w * 0.22, h * 0.58, w * 0.16, h * 0.14, 8);
    ctx.roundRect(w * 0.62, h * 0.58, w * 0.16, h * 0.14, 8);
    ctx.fill();
    ctx.fillStyle = night ? '#27382e' : '#3a2c24';
    ctx.beginPath();
    ctx.roundRect(w * 0.42, h * 0.66, w * 0.16, h * 0.08, 6);
    ctx.fill();

    // Spotlight overlay
    if (opts.spotlight) {
      var sp = ctx.createRadialGradient(w * 0.5, h * 0.1, 10, w * 0.5, h * 0.6, w * 0.6);
      sp.addColorStop(0, 'rgba(255,250,230,0.34)');
      sp.addColorStop(1, 'rgba(255,250,230,0)');
      ctx.fillStyle = sp;
      ctx.fillRect(0, 0, w, h);
    }

    // Floating warm firefly motes at night
    if (!night) {
      for (var f = 0; f < 4; f++) {
        var fx = w * (0.2 + f * 0.2) + Math.sin(t * 0.8 + f * 3) * 14;
        var fy = h * 0.48 + Math.cos(t * 1.1 + f * 2) * 10;
        var fa = 0.2 + 0.35 * Math.abs(Math.sin(t * 1.4 + f));
        ctx.fillStyle = hexToRgba('#ffd77a', fa);
        ctx.beginPath();
        ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawLiving(ctx, w, h, t, opts) {
    var night = opts.nightVision;
    var lightOn = opts.lightOn;
    var brightness = lightOn ? opts.brightness / 100 : 0;
    var lightHex = opts.lightHex || '#FFD57E';

    // Wall backdrop
    var wall = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    wall.addColorStop(0, night ? '#1b2820' : '#2a2625');
    wall.addColorStop(1, night ? '#24362b' : '#3d3531');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);

    // Warm oak floor
    var floor = ctx.createLinearGradient(0, h * 0.70, 0, h);
    floor.addColorStop(0, night ? '#223027' : '#4a3629');
    floor.addColorStop(1, night ? '#141c17' : '#2d2018');
    ctx.fillStyle = floor;
    ctx.fillRect(0, h * 0.70, w, h * 0.30);

    // Large window with twilight sky
    ctx.fillStyle = night ? '#121d16' : '#1b2842';
    ctx.fillRect(w * 0.14, h * 0.15, w * 0.34, h * 0.38);
    if (!night) drawSkyStars(ctx, w * 0.5, h * 0.7, t * 0.5);
    ctx.strokeStyle = night ? '#2e4235' : '#4c433e';
    ctx.lineWidth = 4;
    ctx.strokeRect(w * 0.14, h * 0.15, w * 0.34, h * 0.38);
    ctx.beginPath();
    ctx.moveTo(w * 0.31, h * 0.15);
    ctx.lineTo(w * 0.31, h * 0.53);
    ctx.stroke();

    // Framed wall art
    ctx.fillStyle = night ? '#2c4033' : '#c9b39d';
    ctx.fillRect(w * 0.56, h * 0.21, w * 0.18, h * 0.22);
    ctx.fillStyle = night ? '#3c5a47' : '#b45c3e';
    ctx.beginPath();
    ctx.arc(w * 0.65, h * 0.32, h * 0.06, 0, Math.PI * 2);
    ctx.fill();

    // Area rug
    ctx.fillStyle = night ? '#2c4234' : '#635952';
    ctx.beginPath();
    ctx.moveTo(w * 0.20, h * 0.78);
    ctx.lineTo(w * 0.82, h * 0.78);
    ctx.lineTo(w * 0.90, h * 0.96);
    ctx.lineTo(w * 0.12, h * 0.96);
    ctx.closePath();
    ctx.fill();

    // Mid-century sofa
    ctx.fillStyle = night ? '#344c3d' : '#5e6b63';
    ctx.beginPath();
    ctx.roundRect(w * 0.24, h * 0.53, w * 0.48, h * 0.21, 14);
    ctx.fill();
    ctx.fillStyle = night ? '#41614d' : '#738278';
    ctx.beginPath();
    ctx.roundRect(w * 0.27, h * 0.58, w * 0.20, h * 0.13, 8);
    ctx.roundRect(w * 0.49, h * 0.58, w * 0.20, h * 0.13, 8);
    ctx.fill();

    // Floor lamp on the right (linked directly to Living Room Floor Lamp!)
    var lx = w * 0.82;
    var ly = h * 0.31;
    if (brightness > 0.02) {
      var glowCol = night ? '#b5ffc9' : lightHex;
      var rad = ctx.createRadialGradient(lx, ly + 8, 6, lx, ly + 22, w * (0.36 + 0.24 * brightness));
      rad.addColorStop(0, hexToRgba(glowCol, 0.72 * brightness));
      rad.addColorStop(0.4, hexToRgba(glowCol, 0.28 * brightness));
      rad.addColorStop(1, hexToRgba(glowCol, 0));
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = night ? '#4a6b55' : '#2a221d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 12);
    ctx.lineTo(lx, h * 0.77);
    ctx.stroke();
    ctx.fillStyle = brightness > 0.05 ? (night ? '#d7ffe2' : '#fff0cb') : '#5d554f';
    ctx.beginPath();
    ctx.moveTo(lx - 13, ly - 10);
    ctx.lineTo(lx + 13, ly - 10);
    ctx.lineTo(lx + 19, ly + 14);
    ctx.lineTo(lx - 19, ly + 14);
    ctx.closePath();
    ctx.fill();

    // Low coffee table
    ctx.fillStyle = night ? '#26362c' : '#6c4f3b';
    ctx.beginPath();
    ctx.roundRect(w * 0.35, h * 0.74, w * 0.26, h * 0.075, 6);
    ctx.fill();
  }

  function renderFrame(canvas, entry, now) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var targetW = Math.round(rect.width * dpr);
    var targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    var ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    var w = rect.width;
    var h = rect.height;
    var t = (now - startTime) / 1000;
    var opts = entry.getOptions();

    if (opts.privacy) {
      ctx.fillStyle = '#191a1e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (var y = 0; y < h; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Privacy shutter closed', w / 2, h / 2 + 4);
      ctx.restore();
      return;
    }

    switch (opts.scene) {
      case 'porch':
        drawPorch(ctx, w, h, t, opts);
        break;
      case 'driveway':
        drawDriveway(ctx, w, h, t, opts);
        break;
      case 'patio':
        drawPatio(ctx, w, h, t, opts);
        break;
      case 'living':
      default:
        drawLiving(ctx, w, h, t, opts);
        break;
    }

    // Subtle IR scanline texture if night vision is active
    if (opts.nightVision) {
      ctx.fillStyle = 'rgba(0, 20, 8, 0.16)';
      for (var sy = 0; sy < h; sy += 3) {
        ctx.fillRect(0, sy, w, 1);
      }
    }

    // Very subtle lens vignette for camera realism
    var vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Subtle live timestamp on bottom-right corner
    if (opts.showStamp !== false) {
      var stamp = formatStamp();
      ctx.font = '600 ' + (opts.compact ? 10 : 11) + 'px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(stamp, w - 11, h - 10);
      ctx.fillStyle = opts.nightVision ? '#b7ffca' : 'rgba(255,255,255,0.92)';
      ctx.fillText(stamp, w - 12, h - 11);
    }

    ctx.restore();
  }

  function tick(now) {
    var reduce = document.documentElement.getAttribute('data-motion') === 'reduced' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    activeCanvases.forEach(function (entry, canvas) {
      if (!document.body.contains(canvas)) {
        activeCanvases.delete(canvas);
        return;
      }
      renderFrame(canvas, entry, reduce ? startTime + 1200 : now);
    });

    if (activeCanvases.size > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function attach(canvas, getOptions) {
    if (!canvas) return;
    activeCanvases.set(canvas, { getOptions: getOptions });
    renderFrame(canvas, { getOptions: getOptions }, performance.now());
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function detach(canvas) {
    activeCanvases.delete(canvas);
  }

  function clearStale() {
    activeCanvases.forEach(function (_, canvas) {
      if (!document.body.contains(canvas)) {
        activeCanvases.delete(canvas);
      }
    });
  }

  function forceRedraw() {
    var now = performance.now();
    activeCanvases.forEach(function (entry, canvas) {
      if (document.body.contains(canvas)) {
        renderFrame(canvas, entry, now);
      }
    });
  }

  global.HomeCameras = {
    attach: attach,
    detach: detach,
    clearStale: clearStale,
    forceRedraw: forceRedraw,
    clamp: clamp
  };
})(window);
