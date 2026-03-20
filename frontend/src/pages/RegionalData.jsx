import React, { useState } from 'react';
import UploadDropzone from '../components/UploadDropzone.jsx';
import SyncSummary from '../components/SyncSummary.jsx';
import { apiUpload, apiGet } from '../api.js';
import {
  Globe, Upload, Link2, Package, DollarSign, BarChart3,
  ChevronDown, ChevronRight, CheckCircle, XCircle, AlertTriangle,
  RefreshCw, Database, Search as SearchIcon, Check, X as XIcon
} from '../components/UiIcons.jsx';

function ReconciliationPanel({ recon, derived }) {
  if (!recon) return null;
  return (
    <div className="mb-6">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="text-[12px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-4 flex items-center gap-2"><BarChart3 size={16} /> Reconciliation Summary</div>
        <div className="grid-3" style={{ marginBottom: 16 }}>
          <div className="stat"><div className="stat-value">{recon.epm_total}</div><div className="stat-label">Master Records</div></div>
          <div className="stat"><div className="stat-value">{recon.npd_total}</div><div className="stat-label">New Packaging Records</div></div>
          <div className="stat"><div className="stat-value">{recon.sales_total}</div><div className="stat-label">Sales Records</div></div>
        </div>
        {recon.unmatched_components.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 12, color: 'var(--warning)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle /> Unmatched Component IDs in New Packaging ({recon.unmatched_components.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recon.unmatched_components.map((c, i) => <span key={i} className="badge badge-warning td-mono">{c}</span>)}
            </div>
          </div>
        )}
        {recon.unmatched_skus.length > 0 && (
          <div>
            <div style={{ fontWeight: 600, fontSize: 12, color: 'var(--warning)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle /> Unmatched SKUs in Sales ({recon.unmatched_skus.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recon.unmatched_skus.map((s, i) => <span key={i} className="badge badge-warning td-mono">{s}</span>)}
            </div>
          </div>
        )}
        {recon.unmatched_components.length === 0 && recon.unmatched_skus.length === 0 && (
          <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-green-main)]/10 text-[var(--color-green-main)] border border-[var(--color-green-main)]/20" style={{ marginBottom: 0 }}><CheckCircle /> All records matched across all three datasets</div>
        )}
      </div>

      {derived && derived.length > 0 && (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow" style={{ marginTop: 16 }}>
          <div className="text-[12px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-4 flex items-center gap-2"><BarChart3 size={16} /> Per SKU Summary</div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product SKU</th>
                  <th>Total Sales Qty (UOM)</th>
                  <th>Linked Components</th>
                  <th>Total Packaging Weight (g)</th>
                </tr>
              </thead>
              <tbody>
                {derived.map((row, i) => (
                  <tr key={i}>
                    <td><span className="badge badge-info td-mono">{row.product_sku}</span></td>
                    <td>{parseFloat(row.total_sold_qty || 0).toLocaleString()}</td>
                    <td>{row.component_count}</td>
                    <td>{parseFloat(row.total_weight_g || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// Component automatically processed
// Author: Enabler Team
// UI Framework: Tailwind CSS v4
// ==========================================
export default function RegionalData() {
  // Refactored state variables
  const [tab, setTab] = useState('upload');
  const [packFile, setPackFile] = useState(null);
  const [salesFile, setSalesFile] = useState(null);
  const [packResult, setPackResult] = useState(null);
  const [salesResult, setSalesResult] = useState(null);
  const [packError, setPackError] = useState(null);
  const [salesError, setSalesError] = useState(null);
  const [uploading, setUploading] = useState({ pack: false, sales: false });
  const [combined, setCombined] = useState(null);
  const [combLoading, setCombLoading] = useState(false);
  const [combError, setCombError] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [filterMatch, setFilterMatch] = useState('all');

  const uploadPack = async () => {
    if (!packFile) return;
    setUploading(u => ({ ...u, pack: true })); setPackError(null);
    try { setPackResult(await apiUpload('/country/upload/packaging', packFile)); }
    catch (e) { setPackError(e.message); }
    finally { setUploading(u => ({ ...u, pack: false })); }
  };

  const uploadSales = async () => {
    if (!salesFile) return;
    setUploading(u => ({ ...u, sales: true })); setSalesError(null);
    try { setSalesResult(await apiUpload('/country/upload/sales', salesFile)); }
    catch (e) { setSalesError(e.message); }
    finally { setUploading(u => ({ ...u, sales: false })); }
  };

  const loadCombined = async () => {
    setCombLoading(true); setCombError(null);
    try { setCombined(await apiGet('/country/combined')); }
    catch (e) { setCombError(e.message); }
    finally { setCombLoading(false); }
  };

  const filteredRows = (combined?.rows || []).filter(row => {
    if (filterMatch === 'matched') return row.has_new_packaging && row.has_sales;
    if (filterMatch === 'unmatched') return !row.has_new_packaging || !row.has_sales;
    if (filterMatch === 'no_sales') return !row.has_sales;
    if (filterMatch === 'no_packaging') return !row.has_new_packaging;
    return true;
  });

  return (
    <div className="p-8 max-w-[1240px] mx-auto">
      <div className="mb-8">
        <div className="text-2xl font-bold flex items-center gap-3 text-[var(--color-text-main)] tracking-tight"><Globe /> Country Data</div>
        <div className="text-sm text-[var(--color-text-faint)] mt-2">New Packaging & Sales Data — upload, validate, and view combined linked results</div>
      </div>

      <div className="flex border-b-2 border-[var(--color-border)] mb-6">
        {[
          { key: 'upload', label: 'Upload Files', icon: Upload },
          { key: 'combined', label: 'Combined View', icon: Link2 },
        ].map(t => (
          <div key={t.key} className={`px-5 py-2.5 text-[13px] font-medium flex items-center gap-2 cursor-pointer border-b-2 transition-colors ${tab === t.key ? 'text-[var(--color-primary)] border-[var(--color-primary)]' : 'text-[var(--color-text-faint)] border-transparent hover:text-[var(--color-text-main)]'}`} onClick={() => { setTab(t.key); if (t.key === 'combined') loadCombined(); }}>
            <t.icon /> {t.label}
          </div>
        ))}
      </div>

      {/* UPLOAD TAB */}
      {tab === 'upload' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* New Packaging */}
          <div>
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm mb-6">
              <div className="text-[12px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-4 flex items-center gap-2"><Package size={16} /> New Packaging Data</div>
              <UploadDropzone
                onFile={setPackFile}
                label="Drop your new packaging data file here"
                hint="Required: Component ID"
              />
              <div style={{ marginTop: 12 }}>
                <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={uploadPack} disabled={!packFile || uploading.pack}>
                  {uploading.pack ? <><span className="inline-block w-4 h-4 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" /> Uploading…</> : <><Upload size={15} /> Upload & Validate</>}
                </button>
              </div>
            </div>
            {packError && <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-red-main)]/10 text-[var(--color-red-main)] border border-[var(--color-red-main)]/20"><XCircle /> {packError}</div>}
            {packResult && (
              <>
                <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-green-main)]/10 text-[var(--color-green-main)] border border-[var(--color-green-main)]/20"><CheckCircle /> {packResult.message}</div>
                <SyncSummary result={packResult} />
              </>
            )}
          </div>

          {/* Sales Data */}
          <div>
            <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm mb-6">
              <div className="text-[12px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide mb-4 flex items-center gap-2"><DollarSign size={16} /> Sales Data</div>
              <UploadDropzone
                onFile={setSalesFile}
                label="Drop your sales data file here"
                hint="Required: Product SKU, Sold Qty UOM"
              />
              <div style={{ marginTop: 12 }}>
                <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={uploadSales} disabled={!salesFile || uploading.sales}>
                  {uploading.sales ? <><span className="inline-block w-4 h-4 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" /> Uploading…</> : <><Upload size={15} /> Upload & Validate</>}
                </button>
              </div>
            </div>
            {salesError && <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-red-main)]/10 text-[var(--color-red-main)] border border-[var(--color-red-main)]/20"><XCircle /> {salesError}</div>}
            {salesResult && (
              <>
                <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-green-main)]/10 text-[var(--color-green-main)] border border-[var(--color-green-main)]/20"><CheckCircle /> {salesResult.message}</div>
                <SyncSummary result={salesResult} />
              </>
            )}
          </div>
        </div>
      )}

      {/* COMBINED TAB */}
      {tab === 'combined' && (
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed" onClick={loadCombined} disabled={combLoading}>
              {combLoading ? <><span className="inline-block w-4 h-4 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" /> Loading…</> : <><RefreshCw size={15} /> Refresh</>}
            </button>
            <select
              className="form-select"
              value={filterMatch}
              onChange={e => setFilterMatch(e.target.value)}
            >
              <option value="all">All Records</option>
              <option value="matched">Fully Matched</option>
              <option value="unmatched">Has Unmatched Data</option>
              <option value="no_sales">Missing Sales</option>
              <option value="no_packaging">Missing New Packaging</option>
            </select>
            {combined && (
              <span className="toolbar-meta">
                Showing {filteredRows.length} of {combined.total} records
              </span>
            )}
          </div>

          {combError && <div className="p-3 rounded-lg text-[13px] mb-4 flex items-center gap-2 font-medium bg-[var(--color-red-main)]/10 text-[var(--color-red-main)] border border-[var(--color-red-main)]/20"><XCircle /> {combError}</div>}

          {combined && (
            <>
              <ReconciliationPanel recon={combined.reconciliation} derived={combined.derived} />

              {filteredRows.length === 0 ? (
                <div className="text-center py-12 px-6 text-[var(--color-text-faint)] text-sm"><SearchIcon size={40} className="w-12 h-12 mx-auto mb-3 opacity-50" /><div>No records match the current filter</div></div>
              ) : (
                <div className="max-h-[calc(100vh-260px)] overflow-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: 36 }}></th>
                        <th>Product SKU</th>
                        <th>Component ID</th>
                        <th>Component Name</th>
                        <th>Material</th>
                        <th>Level</th>
                        <th>Weight (g)</th>
                        <th>New Packaging</th>
                        <th>Use Type</th>
                        <th>Total Sales Qty</th>
                        <th>Match Status</th>
                        <th>Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((row, i) => {
                        const fullyMatched = row.has_new_packaging && row.has_sales;
                        const partialMatch = row.has_new_packaging || row.has_sales;
                        return (
                          <React.Fragment key={i}>
                            <tr
                              style={{ cursor: 'pointer' }}
                              onClick={() => setExpandedRow(expandedRow === i ? null : i)}
                            >
                              <td><span className="w-5 h-5 inline-flex items-center justify-center rounded text-[var(--color-text-faint)] hover:text-[var(--color-primary)] transition-colors">{expandedRow === i ? <ChevronDown /> : <ChevronRight />}</span></td>
                              <td><span className="badge badge-info td-mono">{row.product_sku}</span></td>
                              <td className="font-mono text-xs tracking-tight">{row.component_id}</td>
                              <td>{row.component_name}</td>
                              <td>{row.material_category}</td>
                              <td><span className={`badge ${row.packaging_level === 'Primary' ? 'badge-success' : 'badge-neutral'}`}>{row.packaging_level}</span></td>
                              <td>{row.total_component_weight_g ?? '—'}</td>
                              <td>
                                <span className={`badge ${row.has_new_packaging ? 'badge-success' : 'badge-danger'}`}>
                                  {row.has_new_packaging ? <><Check /> Linked</> : <><XIcon /> Missing</>}
                                </span>
                              </td>
                              <td>{row.use_type_flag || '—'}</td>
                              <td>{row.has_sales ? parseFloat(row.total_sold_qty).toLocaleString() : <span className="badge badge-danger"><XIcon /> No Sales</span>}</td>
                              <td>
                                <span className={`badge ${fullyMatched ? 'badge-success' : partialMatch ? 'badge-warning' : 'badge-danger'}`}>
                                  {fullyMatched ? <><Check /> Full Match</> : partialMatch ? <><AlertTriangle /> Partial</> : <><XIcon /> Unmatched</>}
                                </span>
                              </td>
                              <td className="text-[11px] text-[var(--color-text-faint)] italic flex items-center gap-1">EPM row {row.epm_source_row}</td>
                            </tr>
                            {expandedRow === i && (
                              <tr>
                                <td colSpan={12} style={{ padding: 0, background: 'var(--surface2)' }}>
                                  <div className="p-4 bg-[var(--color-surface-hover)]">
                                    <div className="font-semibold text-[11px] text-[var(--color-text-muted)] uppercase tracking-wide mb-3">Row Construction Detail</div>
                                    <div className="grid-3" style={{ gap: 16 }}>
                                      <div>
                                        <div style={{ fontWeight: 600, fontSize: 11, color: 'var(--primary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                          <Database size={13} /> From: Packaging Master
                                        </div>
                                        {[['SKU', row.product_sku], ['Component ID', row.component_id], ['Assembly ID', row.packaging_assembly_id], ['Material', `${row.material_category} / ${row.material_subtype}`], ['Weight (g)', row.total_component_weight_g], ['Level', row.packaging_level], ['Format', row.packaging_format]].map(([k, v]) => (
                                          <div key={k} className="flex flex-col gap-0.5"><label>{k}</label><span>{v ?? '—'}</span></div>
                                        ))}
                                        <div className="text-[11px] text-[var(--color-text-faint)] italic flex items-center gap-1" style={{ marginTop: 8 }}>{row.epm_source_file} · row {row.epm_source_row}</div>
                                      </div>
                                      <div>
                                        <div style={{ fontWeight: 600, fontSize: 11, color: row.has_new_packaging ? 'var(--success)' : 'var(--danger)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                          <Package size={13} /> From: New Packaging {row.has_new_packaging ? <Check /> : <XIcon />}
                                        </div>
                                        {row.has_new_packaging ? (
                                          <>
                                            {[['Component ID', row.component_id], ['Packaging Flag', row.packaging_flag], ['Use Type', row.use_type_flag]].map(([k, v]) => (
                                              <div key={k} className="flex flex-col gap-0.5"><label>{k}</label><span>{v ?? '—'}</span></div>
                                            ))}
                                            <div className="text-[11px] text-[var(--color-text-faint)] italic flex items-center gap-1" style={{ marginTop: 8 }}>{row.npd_source_file} · row {row.npd_source_row}</div>
                                          </>
                                        ) : (
                                          <div style={{ color: 'var(--text3)', fontSize: 12.5 }}>No matching Component ID in New Packaging Data</div>
                                        )}
                                      </div>
                                      <div>
                                        <div style={{ fontWeight: 600, fontSize: 11, color: row.has_sales ? 'var(--success)' : 'var(--danger)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                                          <DollarSign size={13} /> From: Sales Data {row.has_sales ? <Check /> : <XIcon />}
                                        </div>
                                        {row.has_sales ? (
                                          <>
                                            {[['SKU', row.product_sku], ['Total Sold Qty', parseFloat(row.total_sold_qty).toLocaleString()], ['Sales Records', row.sales_record_count]].map(([k, v]) => (
                                              <div key={k} className="flex flex-col gap-0.5"><label>{k}</label><span>{v ?? '—'}</span></div>
                                            ))}
                                          </>
                                        ) : (
                                          <div style={{ color: 'var(--text3)', fontSize: 12.5 }}>No matching Product SKU in Sales Data</div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {!combined && !combLoading && (
            <div className="text-center py-12 px-6 text-[var(--color-text-faint)] text-sm"><Link2 size={40} className="w-12 h-12 mx-auto mb-3 opacity-50" /><div>Click "Refresh" to load linked data from all three datasets</div></div>
          )}
        </div>
      )}
    </div>
  );
}
