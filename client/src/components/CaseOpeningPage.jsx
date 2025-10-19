import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import '../styles/Spinner.css';

export default function CaseOpeningPage() {
  const [isSpinning, setIsSpinning] = useState(false);
  const [resultItem, setResultItem] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [items, setItems] = useState([]);
  const [caseInfo, setCaseInfo] = useState(null);
  const rollerRef = useRef(null);

  useEffect(() => {
    // load demo case and items
    async function load() {
      try {
        const c = await axios.get('/api/cases');
        setCaseInfo(c.data[0]);
        const it = await axios.get('/api/cases/1/items');
        setItems(it.data);
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  async function openCase() {
    if (isSpinning) return;
    setShowResult(false);
    setIsSpinning(true);

    const clientSeed = Math.random().toString(36).slice(2);
    const { data } = await axios.post('/api/open-case', { userId: 1, caseId: 1, clientSeed });

    const winItem = data.item;

    // create roller items array and ensure winner appears later in the strip
    const totalItems = 40;
    const winIndex = Math.floor(totalItems * 0.7); // land near the right
    const rollerItems = [];
    for (let i = 0; i < totalItems; i++) {
      rollerItems.push(items[Math.floor(Math.random() * items.length)] || { name: '...', rarity: 'common', image_url: '/img/knife_common.svg' });
    }
    rollerItems[winIndex] = winItem;

    // build DOM
    const roller = rollerRef.current;
    roller.innerHTML = rollerItems.map(it => `
      <div class="roller-item ${it.rarity}">
        <img src="${it.image_url}" alt="${it.name}" />
        <span class="item-name">${it.name}</span>
      </div>
    `).join('');

    const itemWidth = 140;
    roller.style.transition = 'none';
    roller.style.transform = 'translateX(0px)';
    // force reflow then animate
    requestAnimationFrame(() => {
      roller.style.transition = 'transform 2.6s cubic-bezier(0.33, 1, 0.68, 1)';
      roller.style.transform = `translateX(-${winIndex * (itemWidth + 8) - (Math.floor(3 * itemWidth))}px)`;
    });

    setTimeout(() => {
      setIsSpinning(false);
      setResultItem(winItem);
      setShowResult(true);
    }, 2700);
  }

  return (
    <div className="case-page">
      <header className="topbar">
        <h1>Demo Case Opening</h1>
      </header>

      <main className="content">
        <section className="case-info">
          <div className="case-card">
            <h2>{caseInfo ? caseInfo.title : 'Loading...'}</h2>
            <p>{caseInfo ? caseInfo.description : ''}</p>
            <div className="case-price">Price: {caseInfo ? caseInfo.price : '—'}</div>
            <button className="open-btn" disabled={isSpinning || !items.length} onClick={openCase}>
              {isSpinning ? 'Opening...' : 'Open Case'}
            </button>
          </div>
        </section>

        <section className="spinner-section">
          <div className="spinner-container">
            <div className="roller" ref={rollerRef}></div>
            <div className="indicator"></div>
          </div>
        </section>

        {showResult && resultItem && (
          <div className="result-popup">
            <h3>Вы получили:</h3>
            <img src={resultItem.image_url} alt={resultItem.name} />
            <div className={`rarity rarity-${resultItem.rarity}`}>{resultItem.name}</div>
            <div className="result-meta">Value: {resultItem.value}</div>
            <button onClick={() => setShowResult(false)}>Close</button>
          </div>
        )}
      </main>
    </div>
  );
}
