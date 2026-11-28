import { useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, ArrowRight, CheckCircle2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  farmOptions,
  exportCsv,
  saveImportedAnimals,
  saveImportedExtra,
  type Animal,
  type Farm,
} from '@/lib/herdly/data';
import { animalSchema } from '@/lib/herdly/validation';
import { excelDate, importFields } from '@/lib/herdly/import-utils';
import { PageHeading, Loading, ErrorState } from './common';
import { useAuth } from './auth-context';

const EXTRA_SHEET_NAMES = ['ветжурнал', 'ветмероприятия', 'осеменения', 'перемещения'];

const COLUMN_ALIASES: Record<string, string[]> = {
  inj: ['инж', 'inj'],
  inventory_number: ['инв. №', 'инв.№', 'инв №', 'инвентарный номер', 'inventory_number'],
  name: ['кличка', 'имя', 'name'],
  sex: ['пол', 'sex'],
  breed: ['порода', 'breed'],
  birth_date: ['дата рождения', 'birth_date'],
  group_id: ['группа', 'group', 'group_id'],
  status: ['статус', 'status'],
};

function autoMapColumns(cols: string[]): Record<string, string> {
  return Object.fromEntries(
    importFields.map(([key, label]) => {
      const aliases = [label.toLowerCase(), key.toLowerCase(), ...(COLUMN_ALIASES[key] ?? [])];
      const found = cols.find((c) => aliases.includes(c.trim().toLowerCase())) ?? '';
      return [key, found];
    })
  );
}

function normalizeSex(raw: string): string {
  const s = raw.trim().toLowerCase();
  if (s.startsWith('быч') || s === 'б' || s.includes('самец')) return 'Самец';
  if (s.startsWith('тёл') || s.startsWith('тел') || s === 'т' || s.includes('самка')) return 'Самка';
  return raw.trim() || 'Самка';
}

function normalizeStatus(raw: string): string {
  const s = raw.trim().toLowerCase();
  if (!s || s === 'в стаде') return 'Активное';
  if (s.includes('выбр') || s.includes('выб') || s.includes('прод') || s.includes('погиб'))
    return 'Выбыло';
  if (s.includes('сухост')) return 'Сухостой';
  if (s.includes('стельн')) return 'Стельное';
  if (s.includes('дойн') || s.includes('раздой') || s.includes('новотельн')) return 'Дойное';
  if (s.includes('тел') || s.includes('молож')) return 'Молодняк';
  return raw.trim();
}

function hasExtraSheets(workbook: XLSX.WorkBook | undefined): boolean {
  if (!workbook) return false;
  return workbook.SheetNames.some((name) => EXTRA_SHEET_NAMES.includes(name.trim().toLowerCase()));
}

function extractSheetsData(
  workbook: XLSX.WorkBook | undefined,
  allAnimals: Animal[],
  groups: Farm['groups']
) {
  const veterinary: Farm['veterinary'] = [];
  const inseminations: Farm['inseminations'] = [];
  const movements: Farm['movements'] = [];
  if (!workbook) return { veterinary, inseminations, movements };

  const normKey = (val: unknown) =>
    String(val ?? '')
      .trim()
      .toLowerCase()
      .replace(/^0+/, '');

  const byInv = new Map<string, Animal>();
  for (const a of allAnimals) {
    if (a.inventory_number) byInv.set(normKey(a.inventory_number), a);
    if (a.inj) byInv.set(normKey(a.inj), a);
  }

  const fallbackAnimalId = allAnimals[0]?.id ?? '00000000-0000-0000-0000-000000000001';

  const resolveAnimal = (raw: unknown) => {
    const rawStr = String(raw ?? '').trim();
    const key = normKey(rawStr);
    const matched =
      (key ? byInv.get(key) ?? allAnimals.find((a) => normKey(a.name) === key) : undefined) ??
      undefined;
    return {
      animalId: matched?.id ?? fallbackAnimalId,
      matched,
      label: matched?.name || (rawStr ? `Животное №${rawStr}` : 'Животное'),
      inj:
        matched?.inj ||
        (rawStr.toUpperCase().startsWith('KZT') || rawStr.toUpperCase().startsWith('T')
          ? rawStr
          : ''),
    };
  };

  const findSheetByName = (wanted: string) => {
    const target = wanted.trim().toLowerCase();
    const exactName = workbook.SheetNames.find((n) => n.trim().toLowerCase() === target);
    return exactName ? workbook.Sheets[exactName] : undefined;
  };

  const findGroupId = (raw: unknown) => {
    const key = String(raw ?? '').trim().toLowerCase();
    if (!key) return null;
    const found = groups.find(
      (g) => g.name.toLowerCase() === key || g.name.toLowerCase().includes(key)
    );
    return found?.id ?? null;
  };

  const now = new Date().toISOString();
  const stamp = Date.now();

  // 1. Ветжурнал -> ветеринария
  const vetSheet = findSheetByName('Ветжурнал');
  if (vetSheet) {
    const vetRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(vetSheet, { defval: '' });
    for (let i = 0; i < Math.min(vetRows.length, 300); i++) {
      const r = vetRows[i];
      const info = resolveAnimal(r['Животное'] ?? r['Инв. №'] ?? r['Animal ID'] ?? r['ИНЖ']);
      const d = excelDate(r['Дата']) || now.slice(0, 10);
      const diag = String(r['Диагноз'] ?? '').trim();
      const med = String(r['Препарат'] ?? '').trim();
      const dose = String(r['Доза'] ?? '').trim();
      const doctor = String(r['Ветврач'] ?? '').trim() || 'Ветврач';
      veterinary.push({
        id: `local-vet-${stamp}-${i}`,
        animal_id: info.animalId,
        date: d,
        type: diag.toLowerCase().includes('вакц') ? 'Вакцинация' : 'Лечение',
        description: diag || 'Ветеринарная процедура',
        medication: [med, dose].filter(Boolean).join(' · ') || null,
        next_date: null,
        responsible: doctor,
        result: 'Выполнено',
        created_at: now,
        _excelAnimalLabel: info.label,
        _excelInj: info.inj,
      } as unknown as Farm['veterinary'][number]);
    }
  }

  // Дополнительно берём записи из листа «Ветмероприятия»
  const vetEventsSheet = findSheetByName('Ветмероприятия');
  if (vetEventsSheet) {
    const evRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(vetEventsSheet, { defval: '' });
    for (let i = 0; i < Math.min(evRows.length, 200); i++) {
      const r = evRows[i];
      const info = resolveAnimal(r['ИНЖ'] ?? r['Животное'] ?? r['Инв. №']);
      const d = excelDate(r['Дата']) || now.slice(0, 10);
      const evName = String(r['Мероприятие'] ?? '').trim() || 'Ветеринарное мероприятие';
      const prep = String(r['Препарат / метод'] ?? '').trim();
      const series = String(r['Серия'] ?? '').trim();
      const lower = evName.toLowerCase();
      veterinary.push({
        id: `local-vetev-${stamp}-${i}`,
        animal_id: info.animalId,
        date: d,
        type: lower.includes('вакц') ? 'Вакцинация' : 'Обработка',
        description: evName,
        medication: [prep, series ? `сер. ${series}` : ''].filter(Boolean).join(' · ') || null,
        next_date: null,
        responsible: 'Ветслужба',
        result: String(r['Результат'] ?? '').trim() || 'Выполнено',
        created_at: now,
        _excelAnimalLabel: info.label,
        _excelInj: info.inj,
      } as unknown as Farm['veterinary'][number]);
    }
  }

  // 2. Осеменения -> воспроизводство
  const reproSheet = findSheetByName('Осеменения');
  if (reproSheet) {
    const reproRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(reproSheet, { defval: '' });
    for (let i = 0; i < Math.min(reproRows.length, 400); i++) {
      const r = reproRows[i];
      const info = resolveAnimal(r['Инв. №'] ?? r['Животное'] ?? r['Animal ID'] ?? r['ИНЖ']);
      const d = excelDate(r['Дата']) || now.slice(0, 10);
      const bull = String(r['Бык'] ?? '').trim() || 'Не указан';
      const heat = String(r['Как выявили готовность'] ?? '').trim();
      const uzi = String(r['Результат УЗИ'] ?? '').trim().toLowerCase();
      const result = uzi.includes('стельн')
        ? 'Стельная'
        : uzi.includes('ялов') || uzi.includes('неудач')
          ? 'Неудачное'
          : 'Ожидание';
      inseminations.push({
        id: `local-repro-${stamp}-${i}`,
        animal_id: info.animalId,
        date: d,
        bull,
        method: heat ? `Искусственное (${heat})` : 'Искусственное',
        result,
        expected_calving: null,
        created_at: now,
        _excelAnimalLabel: info.label,
        _excelInj: info.inj,
      } as unknown as Farm['inseminations'][number]);
    }
  }

  // 3. Перемещения -> перемещения
  const movSheet = findSheetByName('Перемещения');
  if (movSheet) {
    const movRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(movSheet, { defval: '' });
    for (let i = 0; i < Math.min(movRows.length, 400); i++) {
      const r = movRows[i];
      const info = resolveAnimal(r['Инв. №'] ?? r['Животное'] ?? r['Animal ID'] ?? r['ИНЖ']);
      const d = excelDate(r['Дата']) || now.slice(0, 10);
      const fromRaw = String(r['Откуда'] ?? '').trim();
      const toRaw = String(r['Куда'] ?? '').trim();
      const reasonBase = String(r['Основание'] ?? '').trim() || 'Перемещение по хозяйству';
      const reason =
        fromRaw || toRaw
          ? `${reasonBase}${fromRaw ? ` (из: ${fromRaw})` : ''}${toRaw ? ` (в: ${toRaw})` : ''}`
          : reasonBase;

      movements.push({
        id: `local-mov-${stamp}-${i}`,
        animal_id: info.animalId,
        from_group_id: findGroupId(fromRaw) ?? info.matched?.group_id ?? null,
        to_group_id: findGroupId(toRaw) ?? info.matched?.group_id ?? null,
        date: d,
        reason,
        responsible: 'Зоотехник',
        created_at: now,
        _excelAnimalLabel: info.label,
        _excelInj: info.inj,
        _excelFromGroup: fromRaw || '—',
        _excelToGroup: toRaw || '—',
      } as unknown as Farm['movements'][number]);
    }
  }

  return { veterinary, inseminations, movements };
}

export function ImportPage() {
  const query = useQuery(farmOptions);
  const auth = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [book, setBook] = useState<XLSX.WorkBook>();
  const [sheet, setSheet] = useState('');
  const [filename, setFilename] = useState('');
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    count: number;
    errors: { row: number; message: string }[];
  }>();

  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorState retry={() => void query.refetch()} />;
  const farm = query.data;

  const worksheet = book?.Sheets[sheet];
  const rows = worksheet
    ? XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' })
    : [];
  const columns = Object.keys(rows[0] ?? {});
  const defaultGroupId = farm.groups[0]?.id ?? '00000000-0000-0000-0000-000000000001';

  const mapped = rows.map((row, idx) => {
    const get = (key: string) => String(row[mapping[key] ?? ''] ?? '').trim();
    const rawGroup = get('group_id');
    const g = farm.groups.find(
      (gr) =>
        gr.id === rawGroup ||
        gr.name.toLowerCase() === rawGroup.toLowerCase() ||
        (rawGroup && gr.name.toLowerCase().includes(rawGroup.toLowerCase()))
    );
    const inv = get('inventory_number') || String(idx + 1);
    const rawName = get('name');

    return {
      inj: get('inj'),
      inventory_number: inv,
      name: rawName || `Животное №${inv}`,
      sex: normalizeSex(get('sex')),
      breed: get('breed') || 'Голштинская',
      birth_date: excelDate(row[mapping['birth_date'] ?? '']) || '2022-01-01',
      group_id: g?.id ?? defaultGroupId,
      status: normalizeStatus(get('status')),
      notes: '',
      mother_id: '',
      father_id: '',
    };
  });

  const validation = mapped.map((m, index) => {
    const p = animalSchema.safeParse(m);
    const existing = farm.animals.some(
      (a) => a.inj === m.inj || a.inventory_number === m.inventory_number
    );
    return {
      row: index + 2,
      valid: p.success && !existing,
      message: existing
        ? 'Уже существует: запись не будет перезаписана'
        : p.success
          ? 'Новая запись'
          : p.error.issues.map((i) => i.message).join('; '),
    };
  });

  const canConfirmImport = validation.some((v) => v.valid) || hasExtraSheets(book);

  const selectSheet = (targetBook: XLSX.WorkBook, targetSheet: string) => {
    setSheet(targetSheet);
    const ws = targetBook.Sheets[targetSheet];
    const r = ws ? XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' }) : [];
    const c = Object.keys(r[0] ?? {});
    setMapping(autoMapColumns(c));
  };

  const load = async (file: File) => {
    setError('');
    setResult(undefined);
    if (!/\.xlsx?$/i.test(file.name)) {
      setError('Выберите файл .xlsx или .xls');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('Размер файла не должен превышать 20 МБ');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const b = XLSX.read(buffer, { type: 'array' });
      setBook(b);
      setFilename(file.name);
      const preferredSheet = b.Sheets['Реестр'] ? 'Реестр' : (b.SheetNames[0] ?? '');
      selectSheet(b, preferredSheet);
      setStep(1);
    } catch {
      setError('Не удалось прочитать Excel. Проверьте формат и содержимое файла.');
    }
  };

  const run = async () => {
    const validRows = mapped.filter((_, i) => validation[i]?.valid);
    if (!validRows.length && !hasExtraSheets(book)) return;

    if (
      !window.confirm(
        validRows.length
          ? `Импортировать ${validRows.length} новых животных и записи из журналов? Ошибки будут сохранены в отчёте, существующие записи не изменятся.`
          : 'Новых животных нет, но будут обновлены записи из журналов (ветеринария, воспроизводство, перемещения). Продолжить?'
      )
    )
      return;

    setBusy(true);
    setError('');

    try {
      const now = new Date().toISOString();
      const newAnimals: Animal[] = validRows.map((m, idx) => ({
        id: `local-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
        inj: m.inj,
        inventory_number: m.inventory_number,
        name: m.name,
        sex: m.sex as Animal['sex'],
        breed: m.breed,
        birth_date: m.birth_date,
        group_id: m.group_id,
        status: m.status as Animal['status'],
        notes: m.notes || null,
        mother_id: null,
        father_id: null,
        created_at: now,
        updated_at: now,
      })) as Animal[];

      if (newAnimals.length > 0) {
        saveImportedAnimals(newAnimals);
      }

      const combinedAnimals = [...farm.animals, ...newAnimals];
      saveImportedExtra(extractSheetsData(book, combinedAnimals, farm.groups));
      await qc.invalidateQueries({ queryKey: ['farm'] });

      const errorList = validation
        .filter((v) => !v.valid)
        .map((v) => ({ row: v.row, message: v.message }));

      setResult({ count: newAnimals.length, errors: errorList });
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка при сохранении импорта');
    } finally {
      setBusy(false);
    }
  };

  const template = () => {
    const workbook = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet([
      {
        ИНЖ: '',
        'Инвентарный номер': '',
        Кличка: '',
        Пол: '',
        Порода: '',
        'Дата рождения': '',
        Группа: '',
        Статус: '',
      },
    ]);
    XLSX.utils.book_append_sheet(workbook, ws, 'Реестр');
    XLSX.writeFile(workbook, 'herdly-template.xlsx');
  };

  return (
    <>
      <PageHeading
        title="Импорт Excel"
        subtitle="Реестр животных · Предпросмотр, проверка и сохранение исходных данных"
      >
        <Button variant="outline" onClick={template}>
          <Download />
          Скачать шаблон
        </Button>
      </PageHeading>
      <div className="mb-7 flex flex-wrap gap-4">
        {['Загрузка', 'Сопоставление', 'Проверка', 'Результат'].map((label, i) => (
          <span
            key={label}
            className={`flex items-center gap-2 text-xs ${step === i ? 'font-medium text-primary' : 'text-muted-foreground'}`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full ${step === i ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}
            >
              {i + 1}
            </span>
            {label}
          </span>
        ))}
      </div>
      <div className="panel p-6">
        {step === 0 ? (
          <div className="py-10 text-center">
            <Upload size={35} className="mx-auto mb-5 text-primary" />
            <h2 className="text-base font-semibold">Загрузите реестр животных</h2>
            <p className="mt-3 text-xs text-muted-foreground">
              Excel .xlsx или .xls · до 20 МБ · до 5000 строк
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void load(file);
              }}
            />
            <Button className="mt-6" onClick={() => fileRef.current?.click()}>
              <FileSpreadsheet />
              Выбрать файл
            </Button>
          </div>
        ) : step === 1 ? (
          <>
            <div className="mb-6 flex flex-wrap items-center gap-4">
              <FileSpreadsheet className="text-primary" />
              <strong className="text-sm">{filename}</strong>
              <select
                className="field-control ml-auto"
                aria-label="Лист Excel"
                value={sheet}
                onChange={(e) => book && selectSheet(book, e.target.value)}
              >
                {book?.SheetNames.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="form-grid">
              {importFields.map(([key, label]) => (
                <label className="form-field" key={key}>
                  {label}
                  <select
                    className="field-control"
                    value={mapping[key] ?? ''}
                    onChange={(e) => setMapping((m) => ({ ...m, [key]: e.target.value }))}
                  >
                    <option value="">Выберите столбец</option>
                    {columns.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <div className="table-scroll mt-7">
              <table className="mini-table">
                <thead>
                  <tr>
                    {columns.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 5).map((r, i) => (
                    <tr key={i}>
                      {columns.map((c) => (
                        <td key={c}>{String(r[c])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep(0)}>
                Назад
              </Button>
              <Button disabled={!rows.length || rows.length > 5000} onClick={() => setStep(2)}>
                Проверить данные
                <ArrowRight />
              </Button>
            </div>
          </>
        ) : step === 2 ? (
          <>
            <h2 className="text-base font-semibold">Результаты проверки</h2>
            <div className="mt-5 flex flex-wrap gap-8">
              <p>
                <strong className="text-2xl text-success">
                  {validation.filter((v) => v.valid).length}
                </strong>
                <span className="ml-2 text-xs">новых животных</span>
              </p>
              <p>
                <strong className="text-2xl text-warning">
                  {validation.filter((v) => !v.valid).length}
                </strong>
                <span className="ml-2 text-xs">ошибок / дубликатов</span>
              </p>
            </div>
            <div className="mt-6 max-h-80 overflow-auto">
              <table className="mini-table">
                <thead>
                  <tr>
                    <th>Строка</th>
                    <th>Животное</th>
                    <th>Результат</th>
                  </tr>
                </thead>
                <tbody>
                  {validation.map((v, i) => (
                    <tr key={i}>
                      <td>{v.row}</td>
                      <td>{mapped[i]?.name}</td>
                      <td className={v.valid ? 'text-success' : 'text-warning'}>{v.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex flex-wrap justify-between gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>
                Назад
              </Button>
              {auth.role === 'manager' || auth.user ? (
                <Button onClick={() => void run()} disabled={busy || !canConfirmImport}>
                  {busy ? 'Импорт...' : 'Подтвердить импорт'}
                  <ArrowRight />
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/auth">Войти для импорта</Link>
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="py-8 text-center">
            <CheckCircle2 size={38} className="mx-auto mb-4 text-success" />
            <h2 className="text-xl font-semibold">Импорт завершён</h2>
            <p className="mt-3 text-sm">
              Добавлено: {result?.count} · Ошибок: {result?.errors.length}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {!!result?.errors.length && (
                <Button
                  variant="outline"
                  onClick={() =>
                    exportCsv(
                      'herdly-import-errors.csv',
                      result.errors.map((e) => ({ Строка: e.row, Ошибка: e.message }))
                    )
                  }
                >
                  <Download />
                  Отчёт об ошибках
                </Button>
              )}
              <Button
                onClick={() => {
                  setStep(0);
                  setBook(undefined);
                }}
              >
                Новый импорт
              </Button>
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
    </>
  );
}