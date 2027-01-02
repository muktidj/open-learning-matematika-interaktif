import { useEffect, useMemo, useRef, useState } from 'react';
import cytoscape, { type Core } from 'cytoscape';
import elk from 'cytoscape-elk';
import { DAFTAR_BAB, NAMA_FASE } from '~/lib/bab.ts';
import { statusBelajar, type Graf, type Simpul } from '~/lib/graf.ts';
import { daftarSelesai, dengarProgres } from '~/lib/progres.ts';

cytoscape.use(elk);

const gelap = () => {
  const t = document.documentElement.dataset.tema;
  return t ? t === 'gelap' : matchMedia('(prefers-color-scheme: dark)').matches;
};

function palet() {
  const g = gelap();
  return {
    g,
    tinta: g ? '#dbe4ff' : '#1f3c88',
    pudar: g ? '#6f7da3' : '#8a97b8',
    kertas: g ? '#121a2b' : '#fbfcff',
    pulpen: g ? '#ff7a6b' : '#d6312b',
    benar: g ? '#5fd68f' : '#1f8a4c',
    bab: Object.fromEntries(DAFTAR_BAB.map((b) => [b.id, g ? b.gelap : b.terang])),
  };
}

function gaya(p: ReturnType<typeof palet>): cytoscape.StylesheetJson {
  return [
    {
      selector: 'node',
      style: {
        shape: 'round-rectangle',
        width: 170,
        height: 52,
        'background-color': (n: cytoscape.NodeSingular) => p.bab[n.data('bab')],
        'border-width': 2,
        'border-color': p.tinta,
        label: 'data(judul)',
        'text-wrap': 'wrap',
        'text-max-width': '150px',
        'text-valign': 'center',
        'font-family': 'Atkinson Hyperlegible, sans-serif',
        'font-size': 14,
        'font-weight': 'bold',
        color: p.g ? '#0d1322' : '#1f3c88',
      },
    },
    { selector: 'node[status = "segera"]', style: { 'border-style': 'dashed', opacity: 0.75 } },
    { selector: 'node[belajar = "selesai"]', style: { 'border-width': 5, 'border-color': p.benar } },
    { selector: 'node[belajar = "siap"]', style: { 'border-width': 4, 'border-color': p.pulpen } },
    {
      selector: 'edge',
      style: {
        width: 2,
        'line-color': p.pudar,
        'target-arrow-color': p.pudar,
        'target-arrow-shape': 'triangle',
        'arrow-scale': 0.9,
        'curve-style': 'bezier',
        opacity: 0.75,
      },
    },
    { selector: 'edge[jenis = "mendukung"]', style: { 'line-style': 'dashed' } },
    { selector: 'edge[jenis = "penerapan"]', style: { 'line-style': 'dotted', width: 3 } },
    { selector: '.redup', style: { opacity: 0.12 } },
    { selector: 'edge.sorot', style: { 'line-color': p.pulpen, 'target-arrow-color': p.pulpen, width: 3, opacity: 1 } },
    { selector: 'node.pilih', style: { 'border-width': 6, 'border-color': p.pulpen, 'underlay-color': p.pulpen, 'underlay-opacity': 0.25, 'underlay-padding': 8 } },
    { selector: '.sembunyi', style: { display: 'none' } },
  ];
}

export default function PetaLengkap({ graf }: { graf: Graf }) {
  const wadah = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const [pilih, setPilih] = useState<Simpul | null>(null);
  const [babAktif, setBabAktif] = useState<Set<string>>(new Set(DAFTAR_BAB.map((b) => b.id)));
  const [cari, setCari] = useState('');
  const simpul = useMemo(() => new Map(graf.simpul.map((s) => [s.id, s])), [graf]);

  useEffect(() => {
    const selesai = daftarSelesai();
    const cy = cytoscape({
      container: wadah.current,
      elements: [
        ...graf.simpul.map((s) => ({ data: { ...s, belajar: statusBelajar(s, selesai) } })),
        ...graf.sisi.map((e) => ({ data: { id: `${e.dari}>${e.ke}`, source: e.dari, target: e.ke, jenis: e.jenis } })),
      ],
      style: gaya(palet()),
      minZoom: 0.15,
      maxZoom: 2.5,
      wheelSensitivity: 0.3,
      layout: {
        name: 'elk',
        elk: {
          algorithm: 'layered',
          'elk.direction': 'RIGHT',
          'elk.layered.spacing.nodeNodeBetweenLayers': 80,
          'elk.spacing.nodeNode': 22,
          'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
        },
      } as cytoscape.LayoutOptions,
    });
    cyRef.current = cy;

    const sorot = (id: string | null) => {
      cy.elements().removeClass('redup sorot pilih');
      if (!id) return setPilih(null);
      const n = cy.getElementById(id);
      const dekat = n.closedNeighborhood();
      cy.elements().not(dekat).addClass('redup');
      n.connectedEdges().addClass('sorot');
      n.addClass('pilih');
      setPilih(simpul.get(id) ?? null);
    };
    cy.on('tap', 'node', (e) => sorot(e.target.id()));
    cy.on('tap', (e) => e.target === cy && sorot(null));
    cy.on('dbltap', 'node', (e) => {
      if (e.target.data('status') !== 'segera') location.href = `/unit/${e.target.id()}/`;
    });

    const segarkanProgres = () => {
      const sel = daftarSelesai();
      cy.nodes().forEach((n) => {
        n.data('belajar', statusBelajar(simpul.get(n.id())!, sel));
      });
    };
    const segarkanTema = () => cy.style(gaya(palet()));
    const lepas = dengarProgres(segarkanProgres);
    window.addEventListener('tema-berubah', segarkanTema);
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', segarkanTema);
    return () => {
      lepas();
      window.removeEventListener('tema-berubah', segarkanTema);
      mq.removeEventListener('change', segarkanTema);
      cy.destroy();
    };
  }, [graf, simpul]);

  // Filter bab dan pencarian
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    const q = cari.trim().toLowerCase();
    cy.batch(() => {
      cy.nodes().forEach((n) => {
        n.toggleClass('sembunyi', !babAktif.has(n.data('bab')));
        n.toggleClass('redup', !!q && !String(n.data('judul')).toLowerCase().includes(q));
      });
    });
  }, [babAktif, cari]);

  const ubahBab = (id: string) =>
    setBabAktif((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <div className="pl">
      <style>{CSS}</style>
      <div className="pl-alat">
        <input className="pl-cari" type="search" placeholder="Cari konsep…" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari konsep di peta" />
        <div className="pl-bab" role="group" aria-label="Saring bab">
          {DAFTAR_BAB.map((b) => (
            <button key={b.id} className="chip" aria-pressed={babAktif.has(b.id)} style={{ ['--warna' as string]: `var(--bab-${b.id})` }} onClick={() => ubahBab(b.id)}>
              {b.nama}
            </button>
          ))}
        </div>
        <div className="pl-zoom">
          <button className="btn kecil" onClick={() => cyRef.current?.zoom(cyRef.current.zoom() * 1.25)} aria-label="Perbesar">+</button>
          <button className="btn kecil" onClick={() => cyRef.current?.zoom(cyRef.current.zoom() / 1.25)} aria-label="Perkecil">−</button>
          <button className="btn kecil" onClick={() => cyRef.current?.fit(undefined, 30)}>Pas layar</button>
        </div>
      </div>
      <div className="pl-kanvas" ref={wadah} role="img" aria-label={`Peta ${graf.simpul.length} konsep matematika dan ${graf.sisi.length} hubungannya. Daftar lengkap tersedia di bawah peta.`} />
      <div className="pl-legenda" aria-hidden>
        <span><svg width="40" height="8"><line x1="0" y1="4" x2="40" y2="4" stroke="currentColor" strokeWidth="2" /></svg> prasyarat</span>
        <span><svg width="40" height="8"><line x1="0" y1="4" x2="40" y2="4" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4" /></svg> mendukung</span>
        <span><svg width="40" height="8"><line x1="0" y1="4" x2="40" y2="4" stroke="currentColor" strokeWidth="3" strokeDasharray="1 5" strokeLinecap="round" /></svg> penerapan</span>
        <span><i className="kotak-leg" style={{ borderColor: 'var(--benar)', borderWidth: 4 }} /> sudah paham</span>
        <span><i className="kotak-leg" style={{ borderColor: 'var(--pulpen)', borderWidth: 3 }} /> siap dipelajari</span>
        <span><i className="kotak-leg" style={{ borderStyle: 'dashed' }} /> segera hadir</span>
      </div>
      {pilih && (
        <aside className="kartu pl-panel" style={{ ['--warna' as string]: `var(--bab-${pilih.bab})` }}>
          <button className="pl-tutup" onClick={() => { cyRef.current?.elements().removeClass('redup sorot pilih'); setPilih(null); }} aria-label="Tutup">×</button>
          <span className="chip">{DAFTAR_BAB.find((b) => b.id === pilih.bab)?.nama}</span> <small className="pudar">{NAMA_FASE[pilih.fase]}</small>
          <h3>{pilih.judul}</h3>
          <p>{pilih.ringkas}</p>
          {pilih.status === 'segera' ? <span className="stempel">Segera</span> : <a className="btn utama" href={`/unit/${pilih.id}/`}>Buka unit →</a>}
        </aside>
      )}
    </div>
  );
}

const CSS = `
.pl{position:relative}
.pl-alat{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px}
.pl-cari{height:44px;padding:0 14px;border:2px solid var(--tinta);border-radius:10px;background:var(--sel);min-width:220px}
.pl-bab{display:flex;flex-wrap:wrap;gap:6px}
.pl-bab .chip{cursor:pointer;min-height:36px}
.pl-bab .chip[aria-pressed=false]{background:transparent;opacity:.55;text-decoration:line-through}
.pl-zoom{display:flex;gap:6px;margin-left:auto}
.pl-kanvas{height:min(76vh,820px);border:2px solid var(--tinta);border-radius:12px;background:color-mix(in srgb,var(--kertas) 80%,transparent)}
.pl-legenda{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:10px;font-size:14px;color:var(--pudar);align-items:center}
.pl-legenda span{display:inline-flex;gap:6px;align-items:center}
.kotak-leg{display:inline-block;width:22px;height:14px;border:2px solid var(--tinta);border-radius:4px}
.pl-panel{position:absolute;right:16px;top:72px;width:min(320px,calc(100% - 32px));z-index:5}
.pl-panel h3{margin:8px 0 4px}
.pl-tutup{position:absolute;right:8px;top:4px;border:0;background:none;font-size:28px;cursor:pointer;color:var(--tinta)}
`;
