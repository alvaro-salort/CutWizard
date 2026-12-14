import { Piece, OptimizationResult, Language } from '../types';

/**
 * Detects the most likely CSV delimiter (, ; or tab) on the first non-empty line.
 */
const detectDelimiter = (firstLine: string): string => {
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;

  if (semicolonCount > commaCount && semicolonCount > tabCount) return ';';
  if (tabCount > commaCount && tabCount > semicolonCount) return '\t';
  return ',';
};

/**
 * Splits a single CSV line respecting quoted fields and escaped quotes ("").
 */
const splitCSVLine = (line: string, delimiter: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

const normalizeHeader = (raw: string): string => {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/[_-]+/g, ' ')
    .trim();
};

/**
 * Parses a piece list CSV supporting both Spanish and English headers,
 * CutWizard's own exported format, and quoted values.
 */
export const parsePiecesCSV = (content: string): Piece[] => {
  const lines = content
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const delimiter = detectDelimiter(lines[0]);
  const header = splitCSVLine(lines[0], delimiter).map(normalizeHeader);

  let widthIdx = -1;
  let heightIdx = -1;
  let qtyIdx = -1;
  let nameIdx = -1;
  let rotateIdx = -1;

  header.forEach((col, idx) => {
    if (/^(ancho|width|w|x|largo|longitud)$/.test(col) && widthIdx === -1) {
      widthIdx = idx;
    } else if (/^(alto|height|h|y|profundidad)$/.test(col) && heightIdx === -1) {
      heightIdx = idx;
    } else if (/^(cant|cantidad|qty|quantity|count)$/.test(col) && qtyIdx === -1) {
      qtyIdx = idx;
    } else if (/^(nombre|name|pieza|part|label|etiqueta|desc|descripcion)$/.test(col) && nameIdx === -1) {
      nameIdx = idx;
    } else if (/^(rotar|rotacion|rotacion libre|rotation|free rotation|canrotate|can rotate|girar|veta|grain)$/.test(col) && rotateIdx === -1) {
      rotateIdx = idx;
    }
  });

  const hasHeader = widthIdx !== -1 && heightIdx !== -1;
  const startIndex = hasHeader ? 1 : 0;
  if (!hasHeader) {
    widthIdx = 0;
    heightIdx = 1;
    qtyIdx = 2;
    nameIdx = 3;
    rotateIdx = 4;
  }

  const parsedPieces: Piece[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const rawCols = splitCSVLine(lines[i], delimiter);
    if (rawCols.length < 2) continue;

    const w = parseFloat((rawCols[widthIdx] || '0').replace(',', '.'));
    const h = parseFloat((rawCols[heightIdx] || '0').replace(',', '.'));
    const qty = qtyIdx !== -1 && rawCols[qtyIdx] ? parseInt(rawCols[qtyIdx], 10) : 1;
    const name = nameIdx !== -1 && rawCols[nameIdx] ? rawCols[nameIdx] : `Pieza ${parsedPieces.length + 1}`;

    let canRotate = true;
    if (rotateIdx !== -1 && rawCols[rotateIdx]) {
      const rotVal = rawCols[rotateIdx].toLowerCase().trim();
      if (['0', 'no', 'false', 'veta', 'locked', 'fixed', 'fija'].includes(rotVal)) {
        canRotate = false;
      }
    }

    if (!isNaN(w) && !isNaN(h) && w > 0 && h > 0) {
      parsedPieces.push({
        id: `csv-${Date.now()}-${i}`,
        name,
        width: Math.round(w),
        height: Math.round(h),
        quantity: Math.max(1, isNaN(qty) ? 1 : qty),
        canRotate,
      });
    }
  }

  return parsedPieces;
};

const escapeCSVField = (value: string): string => {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
};

export const exportOptimizationCSV = (result: OptimizationResult, lang: Language = 'es'): void => {
  if (!result || result.boards.length === 0) return;

  const header =
    lang === 'en'
      ? 'Board,Part #,Name,Width (mm),Height (mm),X (mm),Y (mm),Rotated 90?\n'
      : 'Tablero,Pieza #,Nombre,Ancho (mm),Alto (mm),Coord X (mm),Coord Y (mm),Rotada 90?\n';

  let csv = header;
  result.boards.forEach((board) => {
    board.placedPieces.forEach((p) => {
      const name = escapeCSVField(p.name || (lang === 'en' ? 'Unnamed' : 'Sin nombre'));
      const rotated = p.isRotated ? (lang === 'en' ? 'YES' : 'SI') : 'NO';
      csv += `${board.id},${p.partNumber},${name},${p.w},${p.h},${Math.round(p.x)},${Math.round(p.y)},${rotated}\n`;
    });
  });

  downloadCSV(csv, `cutwizard_layout_${new Date().toISOString().slice(0, 10)}.csv`);
};

export const exportPiecesListCSV = (pieces: Piece[], lang: Language = 'es'): void => {
  if (pieces.length === 0) return;

  const header =
    lang === 'en'
      ? 'Name,Width (mm),Height (mm),Quantity,Free Rotation\n'
      : 'Nombre,Ancho (mm),Alto (mm),Cantidad,Rotacion Libre\n';

  let csv = header;
  pieces.forEach((p) => {
    const name = escapeCSVField(p.name || (lang === 'en' ? 'Part' : 'Pieza'));
    const rot = p.canRotate ? (lang === 'en' ? 'YES' : 'SI') : 'NO';
    csv += `${name},${p.width},${p.height},${p.quantity},${rot}\n`;
  });

  downloadCSV(csv, `cutwizard_parts_${new Date().toISOString().slice(0, 10)}.csv`);
};

const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
