/** Semburan konfeti kecil dari sebuah elemen. Tidak melakukan apa-apa bila pengguna memilih gerak dikurangi. */
export function rayakan(dari?: Element | null, jumlah = 28) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = dari?.getBoundingClientRect();
  const x0 = r ? r.left + r.width / 2 : window.innerWidth / 2;
  const y0 = r ? r.top + r.height / 2 : window.innerHeight / 3;
  const warna = ['#ffd84d', '#ff9cc2', '#8fe3a5', '#9cc3ff', '#ffb46e', '#c9adff', '#d6312b'];
  for (let i = 0; i < jumlah; i++) {
    const el = document.createElement('span');
    el.className = 'konfeti';
    el.style.background = warna[i % warna.length];
    el.style.left = `${x0}px`;
    el.style.top = `${y0}px`;
    document.body.appendChild(el);
    const sudut = Math.random() * Math.PI * 2;
    const jarak = 60 + Math.random() * 120;
    const dx = Math.cos(sudut) * jarak;
    const dy = Math.sin(sudut) * jarak - 80;
    el.animate(
      [
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy + 160}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' },
    ).onfinish = () => el.remove();
  }
}
