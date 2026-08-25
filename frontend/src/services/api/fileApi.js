const API_PREFIX = '/api/v1';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_PREFIX}${path}`, options);
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      message = payload?.detail || payload?.message || message;
    } catch {
      // Keep the HTTP fallback message when the body is not JSON.
    }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

export async function listUploadedFiles() {
  const payload = await apiRequest('/files');
  return payload.items || [];
}

export async function uploadSourceFile(file) {
  const form = new FormData();
  form.append('file', file);
  return apiRequest('/files', { method: 'POST', body: form });
}

export async function deleteUploadedFile(fileId) {
  return apiRequest(`/files/${fileId}`, { method: 'DELETE' });
}

function formatCreatedAt(value) {
  if (!value) return 'Uploaded just now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Uploaded just now';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function sourceTypeLabel(type) {
  const labels = {
    bank_statement: 'Bank Statement',
    chart_of_accounts: 'Chart of Accounts',
    mapping_rules: 'Mapping Rules',
    financial_data: 'Financial Data',
    unknown: 'Unknown Source',
  };
  return labels[type] || type || 'Unknown Source';
}

export function fileRecordToSource(record) {
  const rowLabel = Number(record.row_count || 0).toLocaleString();
  const sheetLabel = record.sheet_names?.length > 1 ? ` · ${record.sheet_names.length} sheets` : '';
  const statusLabel = record.status === 'ready' ? 'Ready' : 'Needs attention';
  const previewRows = [record.columns || [], ...(record.preview_rows || [])];

  return {
    id: record.id,
    kind: 'Uploaded',
    title: record.original_filename,
    meta: `${record.extension} · ${rowLabel} rows${sheetLabel} · ${statusLabel}`,
    realUpload: true,
    backendRecord: record,
    detail: {
      owner: 'Finance',
      updated: formatCreatedAt(record.created_at),
      description: `${sourceTypeLabel(record.source_type)} detected from an uploaded file. Ready Bank, Chart of Accounts and Mapping Rules sources can be used in the finance workflow.`,
      rows: previewRows,
      sourceType: sourceTypeLabel(record.source_type),
      status: statusLabel,
      rowCount: record.row_count || 0,
      columns: record.columns || [],
      validation: record.validation || { valid: true, warnings: [], errors: [] },
      sha256: record.sha256,
      sizeBytes: record.size_bytes,
      sheetNames: record.sheet_names || [],
    },
  };
}
