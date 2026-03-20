import React, { useState, useEffect } from 'react';
import UploadDropzone from '../components/UploadDropzone.jsx';
import SyncSummary from '../components/SyncSummary.jsx';
import { apiUpload, apiGet } from '../api.js';
import { Database, Upload, Eye, Search, ChevronDown, ChevronRight, CheckCircle, XCircle, Link2, RefreshCw, ArrowRight } from '../components/UiIcons.jsx';

// ==========================================
// Component automatically processed
// Author: Enabler Team
// UI Framework: Tailwind CSS v4
// ==========================================
export default function MasterView() {
  // Refactored state variables
  const [tab, setTab] = useState('upload');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadErr, setUploadErr] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchRes, setSearchRes] = useState(null);
  const [searching, setSearching] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const fetchData = () => {
    setLoading(true);
    apiGet('/central/data')
      .then(r => setData(r.data))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (tab === 'view') fetchData(); }, [tab]);

  const doUpload = async () => {
    if (!file) return;
    setUploading(true); setUploadErr(null); setUploadResult(null);
    try {
      setUploadResult(await apiUpload('/central/upload', file));
    } catch (e) {
      setUploadErr(e.message);
    }
    setUploading(false);
  };

  const doSearch = async () => {
    const q = searchQ.trim();
    if (!q) return;
    setSearching(true); setSearchRes(null);
    try {
      setSearchRes(await apiGet(`/central/search?sku=${encodeURIComponent(q)}`));
    } catch (e) {
      setSearchRes({ error: e.message });
    }
    setSearching(false);
  };

  const labelForLevel = lvl => lvl === 'Primary' ? 'badge-success' : 'badge-neutral';

  return (
    <div className="p-8 max-w-[1240px] mx-auto">
      <div className="mb-8">
        <div className="text-2xl font-bold flex items-center gap-3 text-[var(--color-text-main)] tracking-tight"><Database /> Packaging Master</div>
        <div className="text-sm text-[var(--color-text-faint)] mt-2">Upload, view, and search the existing packaging master data</div>
      </div>

      <div className="flex border-b-2 border-[var(--color-border)] mb-6">
        <div className={`px-5 py-2.5 text-[13px] font-medium flex items-center gap-2 cursor-pointer border-b-2 transition-colors ${tab === 'upload' ? 'text-[var(--color-primary)] border-[var(--color-primary)]' : 'text-[var(--color-text-faint)] border-transparent hover:text-[var(--color-text-main)]'}`} onClick={() => setTab('upload')}><Upload /> Upload</div>
        <div className={`px-5 py-2.5 text-[13px] font-medium flex items-center gap-2 cursor-pointer border-b-2 transition-colors ${tab === 'view' ? 'text-[var(--color-primary)] border-[var(--color-primary)]' : 'text-[var(--color-text-faint)] border-transparent hover:text-[var(--color-text-main)]'}`} onClick={() => setTab('view')}><Eye /> View Data</div>
        <div className={`px-5 py-2.5 text-[13px] font-medium flex items-center gap-2 cursor-pointer border-b-2 transition-colors ${tab === 'search' ? 'text-[var(--color-primary)] border-[var(--color-primary)]' : 'text-[var(--color-text-faint)] border-transparent hover:text-[var(--color-text-main)]'}`} onClick={() => setTab('search')}><Search /> SKU Search</div>
      </div>

      {tab === 'upload' && (
        <div>
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm mb-6">
            <div className="text-[12px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-4 flex items-center gap-2"><Upload size={16} /> Upload Packaging Master</div>
            <UploadDropzone
              onFile={setFile}
              accept=".xlsx"
              label="Drop your packaging master file here"
              hint="Required columns: Product SKU, Component ID, Component Name, Assembly ID, Material Category, Packaging Level"
            />
            <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={doUpload} disabled={!file || uploading}>
                {uploading ? <><span className="inline-block w-4 h-4 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" /> Uploading…</> : <><Upload size={15} /> Upload & Validate</>}
              </button>
              {uploadResult && (
                <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium bg-transparent border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors" onClick={() => { setTab('view'); fetchData(); }}>
                  View Data <ArrowRight />
                </button>
              )}
            </div>
          </div>

          {uploadErr && <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-red-main)]/10 text-[var(--color-red-main)] border border-[var(--color-red-main)]/20"><XCircle /> {uploadErr}</div>}
          {uploadResult && (
            <>
              <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-green-main)]/10 text-[var(--color-green-main)] border border-[var(--color-green-main)]/20"><CheckCircle /> {uploadResult.message} — {uploadResult.summary.valid_rows} rows stored successfully</div>
              <SyncSummary result={uploadResult} />
            </>
          )}
        </div>
      )}

      {tab === 'view' && (
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <div style={{ fontWeight: 600, fontSize: 14 }}>
              {loading ? <span className="inline-block w-4 h-4 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" /> : `${data.length} records`}
            </div>
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium bg-transparent border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors" onClick={fetchData}><RefreshCw size={13} /> Refresh</button>
          </div>

          {!data.length && !loading && (
            <div className="text-center py-12 px-6 text-[var(--color-text-faint)] text-sm"><Upload size={40} className="w-12 h-12 mx-auto mb-3 opacity-50" /><div>No data yet — upload a file first</div></div>
          )}

          {data.length > 0 && (
            <div className="max-h-[calc(100vh-260px)] overflow-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 36 }}></th>
                    <th>Product SKU</th><th>Component ID</th><th>Component Name</th>
                    <th>Assembly ID</th><th>Material</th><th>Level</th>
                    <th>Format</th><th>Weight (g)</th><th>Recycled %</th><th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(row => (
                    <React.Fragment key={row.id}>
                      <tr style={{ cursor: 'pointer' }} onClick={() => setExpanded(expanded === row.id ? null : row.id)}>
                        <td><span className="w-5 h-5 inline-flex items-center justify-center rounded text-[var(--color-text-faint)] hover:text-[var(--color-primary)] transition-colors">{expanded === row.id ? <ChevronDown /> : <ChevronRight />}</span></td>
                        <td><span className="badge badge-info td-mono">{row.product_sku}</span></td>
                        <td className="font-mono text-xs tracking-tight">{row.component_id}</td>
                        <td>{row.component_name}</td>
                        <td className="font-mono text-xs tracking-tight">{row.packaging_assembly_id}</td>
                        <td>{row.material_category} / {row.material_subtype}</td>
                        <td><span className={`badge ${labelForLevel(row.packaging_level)}`}>{row.packaging_level}</span></td>
                        <td>{row.packaging_format}</td>
                        <td>{row.total_component_weight_g ?? '—'}</td>
                        <td>{row.post_consumer_recycled_content_pct ?? 0}%</td>
                        <td className="text-[11px] text-[var(--color-text-faint)] italic flex items-center gap-1">{row.source_file} row {row.source_row}</td>
                      </tr>
                      {expanded === row.id && (
                        <tr>
                          <td colSpan={11} style={{ background: 'var(--surface2)', padding: 0 }}>
                            <div className="p-4 bg-[var(--color-surface-hover)]">
                              <div className="font-semibold text-[11px] text-[var(--color-text-muted)] uppercase tracking-wide mb-3">Full Record Detail</div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {Object.entries(row).filter(([k]) => !['id','uploaded_at'].includes(k)).map(([k, v]) => (
                                  <div key={k} className="flex flex-col gap-0.5">
                                    <label>{k.replace(/_/g, ' ')}</label>
                                    <span>{v ?? '—'}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'search' && (
        <div>
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm mb-6">
            <div className="text-[12px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-4 flex items-center gap-2"><Search size={16} /> Search by Product SKU</div>
            <p style={{ color: 'var(--fg-muted)', fontSize: 13.5, marginBottom: 16, lineHeight: 1.6 }}>
              Search is scoped to the Packaging Master. Enter a full or partial SKU to find matching components.
            </p>
            <div className="flex gap-2 mb-4">
              <input
                className="flex-1 px-3 py-2 border border-[var(--color-border)] rounded-lg text-[13px] bg-[var(--color-surface)] text-[var(--color-text-main)] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 transition-all"
                placeholder="e.g. 234577"
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && doSearch()}
              />
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={doSearch} disabled={searching || !searchQ.trim()}>
                {searching ? <span className="inline-block w-4 h-4 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" /> : <><Search size={15} /> Search</>}
              </button>
            </div>
          </div>

          {searchRes?.error && <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-red-main)]/10 text-[var(--color-red-main)] border border-[var(--color-red-main)]/20"><XCircle /> {searchRes.error}</div>}

          {searchRes && !searchRes.error && (
            <div className="mb-6">
              {searchRes.found ? (
                <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-green-main)]/10 text-[var(--color-green-main)] border border-[var(--color-green-main)]/20">
                  <CheckCircle /> Found <strong>{searchRes.match_count}</strong> record(s) for "<strong>{searchRes.sku_searched}</strong>"
                </div>
              ) : (
                <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-red-main)]/10 text-[var(--color-red-main)] border border-[var(--color-red-main)]/20">
                  <XCircle /> No records found for "<strong>{searchRes.sku_searched}</strong>" in the Packaging Master.
                </div>
              )}

              {searchRes.found && (
                <>
                  <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm mb-6">
                    <div className="text-[12px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-4 flex items-center gap-2"><Link2 size={16} /> Linked Component IDs</div>
                    <div className="flex flex-wrap gap-1.5">
                      {searchRes.linked_component_ids.map((c, i) => <span key={i} className="badge badge-info td-mono">{c}</span>)}
                    </div>
                  </div>

                  <div className="max-h-[calc(100vh-260px)] overflow-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                    <table>
                      <thead>
                        <tr>
                          <th>Product SKU</th><th>Component ID</th><th>Component Name</th>
                          <th>Assembly ID</th><th>Material</th><th>Weight (g)</th>
                          <th>Level</th><th>Recycled %</th><th>Flexible Plastic</th><th>Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {searchRes.records.map(row => (
                          <tr key={row.id}>
                            <td><span className="badge badge-info td-mono">{row.product_sku}</span></td>
                            <td className="font-mono text-xs tracking-tight">{row.component_id}</td>
                            <td>{row.component_name}</td>
                            <td className="font-mono text-xs tracking-tight">{row.packaging_assembly_id}</td>
                            <td>{row.material_category} / {row.material_subtype}</td>
                            <td>{row.total_component_weight_g ?? '—'}</td>
                            <td><span className={`badge ${labelForLevel(row.packaging_level)}`}>{row.packaging_level}</span></td>
                            <td>{row.post_consumer_recycled_content_pct ?? 0}%</td>
                            <td><span className={`badge ${row.flexible_plastic === 'Yes' ? 'badge-warning' : 'badge-neutral'}`}>{row.flexible_plastic}</span></td>
                            <td className="text-[11px] text-[var(--color-text-faint)] italic flex items-center gap-1">{row.source_file} row {row.source_row}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
