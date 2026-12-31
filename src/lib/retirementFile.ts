function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

// Accept the raw historical dossier and the versioned JSON export.
export function parseRetirementFile(text: string) {
  const root: unknown = JSON.parse(text);
  const invalid = new Error('Invalid retirement file');
  if (!record(root) || ('schema' in root && root.schema !== 'monplanretraite.v1')) throw invalid;
  const data = 'schema' in root || 'data' in root ? root.data : root;
  if (!record(data) || !record(data.personal)) throw invalid;
  const p = data.personal;
  let known = false;
  for (const [key, value] of Object.entries(p)) {
    if (/^(prenom|nom|naissance)[12]$/.test(key)) {
      if (typeof value !== 'string') throw invalid;
      known = true;
    } else if (/^(salaire|soldeREER|soldeCELI|soldeCRI)[12]$/.test(key)) {
      if (!Number.isFinite(value)) throw invalid;
      known = true;
    } else if (/^unifiedIncome[12]$/.test(key)) {
      if (!Array.isArray(value) || !value.every(record)) throw invalid;
      known = true;
    }
  }
  if (!known || ('retirement' in data && !record(data.retirement))) throw invalid;
  return data;
}
