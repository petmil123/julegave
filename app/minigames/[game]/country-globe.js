'use client';

import { useEffect, useRef } from 'react';
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';

const MAP = feature(atlas, atlas.objects.countries);
const GRATICULE = geoGraticule10();
const SPHERE = { type: 'Sphere' };
const SIZE = 820;
const CENTER = SIZE / 2;
const RADIUS = CENTER - 12;
const INITIAL_VIEW = [12, 30];

function drawGlobe(canvas, view, country) {
  const context = canvas.getContext('2d');
  const projection = geoOrthographic().rotate([-view[0], -view[1]]).scale(RADIUS).translate([CENTER, CENTER]);
  const path = geoPath(projection, context);
  const ocean = context.createRadialGradient(300, 265, 40, CENTER, CENTER, RADIUS);
  ocean.addColorStop(0, '#3a5e60');
  ocean.addColorStop(1, '#1c353a');

  context.clearRect(0, 0, SIZE, SIZE);
  context.beginPath();
  path(SPHERE);
  context.fillStyle = ocean;
  context.fill();
  context.strokeStyle = '#d5ba80';
  context.lineWidth = 2;
  context.stroke();

  context.beginPath();
  path(GRATICULE);
  context.strokeStyle = '#fff3d628';
  context.lineWidth = 1;
  context.stroke();

  context.beginPath();
  path(MAP);
  context.fillStyle = '#adbb8e';
  context.fill();
  context.strokeStyle = '#3c5a50';
  context.lineWidth = 1;
  context.stroke();

  if (!country) return;
  const outline = MAP.features.find((shape) => country.mapId ? shape.id === country.mapId : shape.properties.name === country.english);
  if (outline) {
    context.beginPath();
    path(outline);
    context.fillStyle = '#d99c50';
    context.fill();
  }
  if (geoDistance(view, country.coordinates) < Math.PI / 2) {
    const [x, y] = projection(country.coordinates);
    context.beginPath();
    context.arc(x, y, 8, 0, Math.PI * 2);
    context.fillStyle = '#a3303f';
    context.fill();
    context.strokeStyle = '#fff1cb';
    context.lineWidth = 3;
    context.stroke();
  }
}

export function CountryGlobe({ focus }) {
  const canvas = useRef(null);
  const view = useRef(INITIAL_VIEW);
  const drag = useRef(null);
  const frame = useRef(0);
  const country = focus?.country;

  useEffect(() => {
    const surface = canvas.current;
    if (!focus || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (focus) view.current = focus.country.coordinates;
      drawGlobe(surface, view.current, focus?.country);
      return;
    }

    const interpolate = geoInterpolate(view.current, focus.country.coordinates);
    const start = performance.now();
    function animate(now) {
      const progress = Math.min(1, (now - start) / 620);
      view.current = interpolate(1 - (1 - progress) ** 3);
      drawGlobe(surface, view.current, focus.country);
      if (progress < 1) frame.current = requestAnimationFrame(animate);
    }
    frame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame.current);
  }, [focus]);

  function rotate(longitude, latitude) {
    cancelAnimationFrame(frame.current);
    view.current = [longitude, Math.max(-89, Math.min(89, latitude))];
    drawGlobe(canvas.current, view.current, country);
  }

  function startDrag(event) {
    if (event.button !== 0 || drag.current) return;
    cancelAnimationFrame(frame.current);
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, view: view.current };
  }

  function moveDrag(event) {
    const origin = drag.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    const degreesPerPixel = 180 / event.currentTarget.clientWidth;
    rotate(origin.view[0] - (event.clientX - origin.x) * degreesPerPixel,
      origin.view[1] + (event.clientY - origin.y) * degreesPerPixel);
  }

  function endDrag(event) {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  }

  function rotateWithKeyboard(event) {
    const moves = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    rotate(view.current[0] + move[0], view.current[1] + move[1]);
  }

  return (
    <figure className="country-globe">
      <canvas ref={canvas} width={SIZE} height={SIZE} tabIndex={0} role="img"
        aria-label={country ? `Globus med ${country.name} markert` : 'Roterbar globus'} aria-describedby="globe-controls"
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
        onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={rotateWithKeyboard} />
      <figcaption id="globe-controls">Dra globusen eller bruk piltastene for å rotere.</figcaption>
    </figure>
  );
}
