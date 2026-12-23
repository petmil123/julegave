'use client';

import { useState } from 'react';
import { geoDistance } from 'd3-geo';
import { GameHeading } from '../../game-frame';
import { Icon } from '../../scramble';
import { CountryGlobe } from './country-globe';
import countryData from './countries.json';

const norwegian = new Intl.DisplayNames('nb', { type: 'region' });
const numberFormat = new Intl.NumberFormat('nb');
const COUNTRIES = countryData.map((country) => {
  const name = norwegian.of(country.id);
  return { ...country, name, searchNames: [normalize(name), normalize(country.english)] };
})
  .sort((first, second) => first.name.localeCompare(second.name, 'nb'));
const TARGET = COUNTRIES.find((country) => country.id === 'LY');
const DIRECTIONS = ['↑ Nord', '↗ Nordøst', '→ Øst', '↘ Sørøst', '↓ Sør', '↙ Sørvest', '← Vest', '↖ Nordvest'];

function normalize(value) {
  return value.trim().toLocaleLowerCase('nb').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[’']/g, '');
}

function directionFrom(origin, destination) {
  const radians = Math.PI / 180;
  const from = origin[1] * radians;
  const to = destination[1] * radians;
  const longitude = (destination[0] - origin[0]) * radians;
  const angle = Math.atan2(Math.sin(longitude) * Math.cos(to),
    Math.cos(from) * Math.sin(to) - Math.sin(from) * Math.cos(to) * Math.cos(longitude));
  return DIRECTIONS[(Math.round(angle / radians / 45) + 8) % 8];
}

export function CountryGuess({ onSolve }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const latest = history[0];
  const solved = latest?.country.id === TARGET.id;
  const query = normalize(input);
  const suggestions = query
    ? COUNTRIES.filter((country) => country.searchNames.some((name) => name.startsWith(query)))
      .concat(COUNTRIES.filter((country) => country.searchNames.some((name) => name.includes(query))
        && !country.searchNames.some((name) => name.startsWith(query))))
    : COUNTRIES;
  const showSuggestions = suggestionsOpen && suggestions.length > 0;

  function closeSuggestions() {
    setSuggestionsOpen(false);
    setActiveIndex(-1);
  }

  function selectCountry(country) {
    setInput(country.name);
    setError('');
    closeSuggestions();
  }

  function navigateSuggestions(event) {
    if (event.key === 'Escape' && suggestionsOpen) {
      event.preventDefault();
      closeSuggestions();
    } else if (event.key === 'Enter' && showSuggestions && activeIndex >= 0) {
      event.preventDefault();
      selectCountry(suggestions[activeIndex]);
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key) && suggestions.length) {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? Math.min(activeIndex + 1, suggestions.length - 1)
        : activeIndex < 0 ? suggestions.length - 1 : Math.max(activeIndex - 1, 0);
      setSuggestionsOpen(true);
      setActiveIndex(next);
      requestAnimationFrame(() => document.getElementById(`country-option-${suggestions[next].id}`)?.scrollIntoView({ block: 'nearest' }));
    }
  }

  function checkCountry(event) {
    event.preventDefault();
    if (solved) return;
    closeSuggestions();
    const country = COUNTRIES.find((item) => item.searchNames.includes(query));
    if (!country) {
      setError('Velg et land fra listen.');
      return;
    }
    const correct = country.id === TARGET.id;
    setHistory([{ country, distance: Math.round(geoDistance(country.coordinates, TARGET.coordinates) * 6371),
      direction: correct ? '—' : directionFrom(country.coordinates, TARGET.coordinates) }, ...history]);
    setInput('');
    setError('');
  }

  return (
    <div className="country-guess" lang="nb">
      <GameHeading title="Finn landet" instructions="Gjett et land. Avstanden og kompassretningen viser veien til det hemmelige landet." />
      <div className="country-layout">
        <CountryGlobe focus={latest} />
        <div className="country-controls">
          {solved ? (
            <div className="country-solved">
              <p role="status">Riktig! Du fant {TARGET.name}.</p>
              <button className="primary-button" type="button" onClick={onSolve}>Hent bokstaven <Icon name="gift" /></button>
            </div>
          ) : (
            <form className="minigame-form" onSubmit={checkCountry}>
              <label className="visually-hidden" htmlFor="country-input">Gjett et land</label>
              <div className="minigame-form-row">
                <div className="country-autocomplete">
                  <input id="country-input" role="combobox" aria-autocomplete="list" aria-expanded={showSuggestions}
                    aria-controls={showSuggestions ? 'country-options' : undefined}
                    aria-activedescendant={showSuggestions && activeIndex >= 0 ? `country-option-${suggestions[activeIndex].id}` : undefined}
                    value={input} placeholder="Skriv inn et land" autoComplete="off" spellCheck={false} aria-invalid={Boolean(error)}
                    onFocus={() => setSuggestionsOpen(true)} onBlur={closeSuggestions} onKeyDown={navigateSuggestions}
                    onChange={(event) => { setInput(event.target.value); setError(''); setActiveIndex(-1); setSuggestionsOpen(true); }} />
                  {showSuggestions && (
                    <ul className="country-options" id="country-options" role="listbox" aria-label="Landforslag">
                      {suggestions.map((country, index) => (
                        <li key={country.id} id={`country-option-${country.id}`} role="option" aria-selected={activeIndex === index}
                          onMouseDown={(event) => event.preventDefault()} onClick={() => selectCountry(country)}>{country.name}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <button className="primary-button" type="submit" disabled={!input.trim()}>Gjett <Icon name="arrow" /></button>
              </div>
              <p className={`feedback${error ? ' incorrect' : ''}`} role="status">
                {error || (latest ? `${latest.country.name}, ${numberFormat.format(latest.distance)} km, ${latest.direction}` : 'Søk blant 198 land.')}
              </p>
            </form>
          )}
          {history.length > 0 && (
            <div className="country-history">
              <table>
                <thead><tr><th scope="col">Land</th><th scope="col">Avstand</th><th scope="col">Retning</th></tr></thead>
                <tbody>{history.map(({ country, distance, direction }, index) => (
                  <tr key={history.length - index}><td>{country.name}</td><td>{numberFormat.format(distance)} km</td><td>{direction}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
