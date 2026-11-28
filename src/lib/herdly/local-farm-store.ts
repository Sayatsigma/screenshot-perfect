import * as XLSX from 'xlsx';
import type { Animal, Group } from './data';
import { excelDate } from './import-utils';

const LOCAL_ANIMALS_KEY = 'herdly_local_animals_v1';

function normalizeSex(raw: unknown): 'Самка' | 'Самец' {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s.startsWith('быч') || s === 'б' || s.includes('самец')) return 'Самец';
  return 'Самка';
}

function normalizeStatus(raw: unknown): string {
  const s = String(raw ?? '').trim().toLowerCase();
  if (s.includes('выбр') || s.includes('выб') || s.includes('прод') || s.includes('погиб')) {
    return 'Выбыло';
  }
  if (s.includes('сухост')) return 'Сухостой';
  if (s.includes('стельн')) return 'Стельное';
  if (s.includes('дойн') || s.includes('раздой') || s.includes('новотельн')) return 'Дойное';
  if (s.includes('тел') || s.includes('молож')) return 'Молодняк';
  return 'Активное';
}

function resolveGroupId(rawGroup: unknown, groups: Group[]): string {
  if (!groups.length) return '00000000-0000-0000-0000-000000000001';
  const target = String(rawGroup ?? '').trim().toLowerCase();
  if (target) {
    const matched = groups.find((g) => g.name?.toLowerCase().includes(target));
    if (matched) return matched.id;
  }
  return groups[0].id;
}

export async function parseExcelToAnimals(
  file: File,
  groups: Group[] = [],
  existingCount = 0
): Promise<Animal[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const sheetName = workbook.Sheets['Реестр'] ? 'Реестр' : workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  const nowIso = new Date().toISOString();

  return rows
    .map((row, idx): Animal | null => {
      const invNumber = String(row['Инв. №'] ?? '').trim();
      const inj = String(row['ИНЖ'] ?? '').trim();
      if (!invNumber && !inj) return null;

      const cleanName = String(row['Кличка'] ?? '').trim();
      const birthDateRaw = excelDate(row['Дата рождения']);
      const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(birthDateRaw)
        ? birthDateRaw
        : '2022-01-01';

      return {
        id: `local-${existingCount + idx + 1}-${invNumber || inj}`,
        inj: inj || `AUTO-${invNumber}`,
        inventory_number: invNumber || String(idx + 1),
        name: cleanName || `Животное №${invNumber || idx + 1}`,
        sex: normalizeSex(row['Пол']),
        breed: String(row['Порода'] ?? '').trim() || 'Голштинская',
        birth_date: birthDate,
        group_id: resolveGroupId(row['Группа'], groups),
        status: normalizeStatus(row['Статус']),
        notes: String(row['Примечание'] ?? '').trim(),
        mother_id: String(row['Мать'] ?? '').trim(),
        father_id: String(row['Отец'] ?? '').trim(),
        created_at: nowIso,
        updated_at: nowIso,
      } as Animal;
    })
    .filter((a): a is Animal => a !== null);
}

export function saveLocalAnimals(animals: Animal[]) {
  try {
    localStorage.setItem(LOCAL_ANIMALS_KEY, JSON.stringify(animals));
  } catch {
    // Если полный массив не влезает в лимит localStorage (~5 МБ), сохраняем первые 800 записей
    localStorage.setItem(LOCAL_ANIMALS_KEY, JSON.stringify(animals.slice(0, 800)));
  }
}

export function loadLocalAnimals(): Animal[] | null {
  try {
    const raw = localStorage.getItem(LOCAL_ANIMALS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearLocalAnimals() {
  localStorage.removeItem(LOCAL_ANIMALS_KEY);
}