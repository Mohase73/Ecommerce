import { ReactNode, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, ImagePlus, Loader2, X } from 'lucide-react';
import { STATUS, img } from '../../utils/format';
import { extractErrorMessage, uploadImages } from '../../api/client';

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] || { label: status, tone: 'gray' };
  return <span className={`apill tone-${s.tone}`}><i />{s.label}</span>;
}

export function PageHead({ title, subtitle, children }: { title: ReactNode; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="adm-head">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      {children && <div className="adm-head-actions">{children}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className = '', pad = true }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`apanel ${className}`}>
      {(title || action) && <div className="apanel-head"><h3>{title}</h3>{action}</div>}
      <div className={pad ? 'apanel-body' : ''}>{children}</div>
    </section>
  );
}

export function Kpi({ label, value, prev, format, hint }: { label: string; value: number; prev?: number; format: (n: number) => string; hint?: string }) {
  const delta = prev ? ((value - prev) / prev) * 100 : null;
  const up = (delta || 0) >= 0;
  return (
    <div className="akpi">
      <span className="akpi-label">{label}</span>
      <b>{format(value)}</b>
      <div className="akpi-foot">
        {delta !== null ? (
          <span className={`delta ${up ? 'up' : 'down'}`}>{up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(delta).toFixed(0)} %</span>
        ) : <span className="delta">—</span>}
        <small>{hint || 'vs période précédente'}</small>
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="aempty">{children}</div>;
}

/** Drag & drop / click / URL image picker. `multiple` manages an ordered gallery. */
export function ImageField({ value, onChange, multiple = false }: { value: string[]; onChange: (v: string[]) => void; multiple?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const upload = async (files: FileList | File[]) => {
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      const urls = await uploadImages(multiple ? files : [files[0]]);
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const addUrl = () => {
    if (!url.trim()) return;
    onChange(multiple ? [...value, url.trim()] : [url.trim()]);
    setUrl('');
  };

  const move = (i: number) => {
    if (i === 0) return;
    const next = [...value];
    const [it] = next.splice(i, 1);
    next.unshift(it);
    onChange(next);
  };

  return (
    <div className="aimg">
      <div className="aimg-grid">
        {value.map((v, i) => (
          <div key={v + i} className={`aimg-item ${i === 0 && multiple ? 'main' : ''}`}>
            <img src={img(v, 300)} alt="" />
            {multiple && i === 0 && <span className="aimg-tag">Principale</span>}
            {multiple && i > 0 && <button type="button" className="aimg-main" onClick={() => move(i)}>Mettre en 1er</button>}
            <button type="button" className="aimg-del" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Retirer"><X size={12} /></button>
          </div>
        ))}
        {(multiple || !value.length) && (
          <button
            type="button"
            className={`aimg-drop ${drag ? 'drag' : ''}`}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
          >
            {busy ? <Loader2 size={18} className="spin" /> : <ImagePlus size={18} />}
            <span>{busy ? 'Envoi…' : 'Glisser ou cliquer'}</span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => e.target.files && upload(e.target.files)} />
      <div className="aimg-url">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…ou coller l’URL d’une image" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }} />
        <button type="button" className="abtn" onClick={addUrl}>Ajouter</button>
      </div>
      {error && <p className="aerr">{error}</p>}
    </div>
  );
}
