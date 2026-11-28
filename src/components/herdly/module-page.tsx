import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Layers, ArrowRight, CheckSquare, Download, Milk } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { farmOptions, dateLabel, number, exportCsv, canEdit } from '@/lib/herdly/data';
import { PageHeading, Loading, ErrorState, Status } from './common';
import { RecordEditor, type RecordKind } from './record-editor';
import { useAuth } from './auth-context';

const meta: Record<Exclude<RecordKind, 'calving' | 'disposal'>, { title: string; subtitle: string }> = {
  veterinary: { title: 'Ветеринария', subtitle: 'Здоровье стада, процедуры и профилактика' },
  reproduction: { title: 'Воспроизводство', subtitle: 'Осеменения, стельность и ожидаемые отёлы' },
  milk: { title: 'Молочная продуктивность', subtitle: 'Ежедневные надои и производственные показатели' },
  movements: { title: 'Перемещения', subtitle: 'История групп и движения животных' },
  tasks: { title: 'Задачи', subtitle: 'Работа хозяйства и сроки выполнения' },
  groups: { title: 'Группы и стадо', subtitle: 'Структура и показатели каждой группы' },
};

type ExcelAnnotatedRow = {
  _excelAnimalLabel?: string;
  _excelInj?: string;
  _excelFromGroup?: string;
  _excelToGroup?: string;
};

export function ModulePage({ kind }: { kind: Exclude<RecordKind, 'calving' | 'disposal'> }) {
  const query = useQuery(farmOptions);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState('');
  const [type, setType] = useState('');
  const qc = useQueryClient();
  const auth = useAuth();

  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorState retry={() => void query.refetch()} />;
  const farm = query.data;

  const animal = (id: string) => farm.animals.find((a) => a.id === id);
  const group = (id: string | null, fallbackName?: string) =>
    farm.groups.find((g) => g.id === id)?.name ?? fallbackName ?? '—';

  const getAnimalLabel = (id: string, row?: ExcelAnnotatedRow) => {
    const found = animal(id);
    if (found) {
      return {
        title: found.name || `Животное №${found.inventory_number}`,
        sub: found.inj || found.inventory_number || '',
        toId: found.id,
      };
    }
    return {
      title: row?._excelAnimalLabel || `Животное (${id.slice(0, 8)})`,
      sub: row?._excelInj || '',
      toId: null as string | null,
    };
  };

  const link = (id: string, row?: ExcelAnnotatedRow) => {
    const info = getAnimalLabel(id, row);
    if (info.toId) {
      return (
        <Link to="/animals/$id" params={{ id: info.toId }} className="font-medium">
          {info.title}
          {info.sub && (
            <small className="mt-1 block text-[9px] text-muted-foreground">{info.sub}</small>
          )}
        </Link>
      );
    }
    return (
      <span className="font-medium">
        {info.title}
        {info.sub && (
          <small className="mt-1 block text-[9px] text-muted-foreground">{info.sub}</small>
        )}
      </span>
    );
  };

  const matches = (id: string, row?: ExcelAnnotatedRow) => {
    if (!q.trim()) return true;
    const found = animal(id);
    const hay = `${found?.name ?? ''} ${found?.inj ?? ''} ${found?.inventory_number ?? ''} ${row?._excelAnimalLabel ?? ''} ${row?._excelInj ?? ''}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  };

  const vet = farm.veterinary.filter(
    (v) =>
      matches(v.animal_id, v as unknown as ExcelAnnotatedRow) &&
      (!date || v.date === date) &&
      (!type || v.type === type)
  );
  const repro = farm.inseminations.filter(
    (r) =>
      matches(r.animal_id, r as unknown as ExcelAnnotatedRow) && (!date || r.date === date)
  );
  const milk = farm.milk
    .filter((r) => matches(r.animal_id) && (!date || r.date === date))
    .sort((a, b) => b.date.localeCompare(a.date));
  const movements = farm.movements.filter(
    (m) =>
      matches(m.animal_id, m as unknown as ExcelAnnotatedRow) && (!date || m.date === date)
  );

  const exportRows = () => {
    const source =
      kind === 'veterinary'
        ? vet
        : kind === 'reproduction'
          ? repro
          : kind === 'milk'
            ? milk
            : kind === 'movements'
              ? movements
              : kind === 'groups'
                ? farm.groups
                : farm.tasks;
    exportCsv(`herdly-${kind}.csv`, source.map((r) => ({ ...r })));
  };

  const taskStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('tasks')
      .update({ status })
      .eq('id', id)
      .select('id')
      .single();
    if (error) {
      toast.error('Не удалось изменить статус: недостаточно прав или ошибка подключения.');
      return;
    }
    await qc.invalidateQueries({ queryKey: ['farm'] });
    toast.success('Статус обновлён');
  };

  return (
    <>
      <PageHeading {...meta[kind]}>
        <Button variant="outline" onClick={exportRows}>
          <Download />
          Экспорт
        </Button>
        <Button onClick={() => setOpen(true)}>
          <Plus />
          {kind === 'groups' ? 'Добавить группу' : kind === 'tasks' ? 'Создать задачу' : 'Добавить запись'}
        </Button>
      </PageHeading>

      {kind === 'milk' && (
        <div className="stats-grid mb-6">
          {[
            { label: 'Всего записей', value: number(farm.milk.length) },
            {
              label: 'Общий надой',
              value: number(farm.milk.reduce((s, m) => s + Number(m.liters), 0)) + ' л',
            },
            {
              label: 'Средний надой за запись',
              value:
                number(
                  farm.milk.length
                    ? farm.milk.reduce((s, m) => s + Number(m.liters), 0) / farm.milk.length
                    : 0
                ) + ' л',
            },
            { label: 'Коров с записями', value: new Set(farm.milk.map((m) => m.animal_id)).size },
          ].map((s) => (
            <div className="stat-card" key={s.label}>
              <div className="stat-top">
                {s.label}
                <Milk size={16} />
              </div>
              <div className="stat-value text-2xl">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {kind === 'groups' ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {farm.groups.map((g) => {
            const animals = farm.animals.filter((a) => a.group_id === g.id);
            return (
              <div className="panel p-6" key={g.id}>
                <span className="stat-icon mb-5">
                  <Layers size={20} />
                </span>
                <h2 className="text-base font-semibold">{g.name}</h2>
                <p className="mt-2 text-xs text-muted-foreground">{g.description}</p>
                <div className="mt-6 flex items-end justify-between">
                  <div>
                    <strong className="text-3xl font-semibold">{animals.length}</strong>
                    <span className="ml-2 text-xs text-muted-foreground">животных</span>
                  </div>
                  <Status value="Активное" />
                </div>
                <div className="mt-5 flex justify-between border-t pt-4 text-xs text-muted-foreground">
                  <span>Дойных: {animals.filter((a) => a.status === 'Дойное').length}</span>
                  <span>Молодняка: {animals.filter((a) => a.status === 'Молодняк').length}</span>
                </div>
                <Button asChild variant="link" className="mt-4 px-0">
                  <Link to="/animals" search={{ q: '' }}>
                    Открыть реестр
                    <ArrowRight />
                  </Link>
                </Button>
                {g.is_demo && <span className="ml-3 text-[9px] text-muted-foreground">DEMO DATA</span>}
              </div>
            );
          })}
        </div>
      ) : kind === 'tasks' ? (
        <div className="panel">
          {farm.tasks
            .filter((t) => t.title.toLowerCase().includes(q.toLowerCase()))
            .map((t) => (
              <div className="issue-row" key={t.id}>
                <div className="flex items-start gap-3">
                  <CheckSquare size={20} className="text-primary" />
                  <div>
                    <h3 className="text-sm font-medium">{t.title}</h3>
                    <p>
                      Срок: {dateLabel(t.due_date)} · {t.is_demo ? 'DEMO DATA' : 'Хозяйство'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <Status value={t.priority} />
                  {auth.user && (canEdit(auth.role, 'tasks') || t.assigned_to === auth.user.id) ? (
                    <select
                      aria-label={`Статус задачи ${t.title}`}
                      className="field-control"
                      value={t.status}
                      onChange={(e) => void taskStatus(t.id, e.target.value)}
                    >
                      <option>Новая</option>
                      <option>В работе</option>
                      <option>Выполнена</option>
                    </select>
                  ) : (
                    <Status
                      value={
                        t.due_date < new Date().toISOString().slice(0, 10) && t.status !== 'Выполнена'
                          ? 'Просрочена'
                          : t.status
                      }
                    />
                  )}
                </div>
              </div>
            ))}
        </div>
      ) : (
        <>
          <div className="filter-bar">
            <div className="search-control">
              <Search size={16} className="text-muted-foreground" />
              <input
                placeholder="Поиск по животному, ИНЖ или номеру"
                aria-label="Поиск записей"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <input
              className="field-control"
              type="date"
              aria-label="Фильтр по дате"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {kind === 'veterinary' && (
              <select
                className="field-control"
                aria-label="Тип события"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="">Все события</option>
                <option>Осмотр</option>
                <option>Лечение</option>
                <option>Вакцинация</option>
                <option>Обработка</option>
              </select>
            )}
            {(date || q || type) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setDate('');
                  setQ('');
                  setType('');
                }}
              >
                Сбросить
              </Button>
            )}
          </div>

          <div className="panel table-scroll">
            <table className="mini-table">
              <thead>
                <tr>
                  <th>Животное</th>
                  <th>Дата</th>
                  {kind === 'veterinary' ? (
                    <>
                      <th>Тип</th>
                      <th>Описание</th>
                      <th>Следующая процедура</th>
                      <th>Ответственный</th>
                    </>
                  ) : kind === 'reproduction' ? (
                    <>
                      <th>Бык</th>
                      <th>Метод</th>
                      <th>Результат</th>
                      <th>Ожидаемый отёл</th>
                    </>
                  ) : kind === 'milk' ? (
                    <>
                      <th>Надой, л</th>
                      <th>Источник</th>
                    </>
                  ) : (
                    <>
                      <th>Из группы</th>
                      <th>В группу</th>
                      <th>Причина</th>
                      <th>Ответственный</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {kind === 'veterinary' ? (
                  vet.slice(0, 200).map((v) => {
                    const ext = v as unknown as ExcelAnnotatedRow;
                    return (
                      <tr key={v.id}>
                        <td>{link(v.animal_id, ext)}</td>
                        <td>{dateLabel(v.date)}</td>
                        <td>
                          <Status value={v.type} />
                        </td>
                        <td>
                          {v.description}
                          {v.medication ? ` (${v.medication})` : ''}
                        </td>
                        <td>{dateLabel(v.next_date)}</td>
                        <td>{v.responsible}</td>
                      </tr>
                    );
                  })
                ) : kind === 'reproduction' ? (
                  repro.slice(0, 200).map((r) => {
                    const ext = r as unknown as ExcelAnnotatedRow;
                    return (
                      <tr key={r.id}>
                        <td>{link(r.animal_id, ext)}</td>
                        <td>{dateLabel(r.date)}</td>
                        <td>{r.bull}</td>
                        <td>{r.method}</td>
                        <td>
                          <Status value={r.result} />
                        </td>
                        <td>{dateLabel(r.expected_calving)}</td>
                      </tr>
                    );
                  })
                ) : kind === 'milk' ? (
                  milk.slice(0, 100).map((m) => (
                    <tr key={m.id}>
                      <td>{link(m.animal_id)}</td>
                      <td>{dateLabel(m.date)}</td>
                      <td className="font-semibold">{number(Number(m.liters))}</td>
                      <td>{m.is_demo ? 'DEMO DATA' : 'Хозяйство'}</td>
                    </tr>
                  ))
                ) : (
                  movements.slice(0, 200).map((m) => {
                    const ext = m as unknown as ExcelAnnotatedRow;
                    return (
                      <tr key={m.id}>
                        <td>{link(m.animal_id, ext)}</td>
                        <td>{dateLabel(m.date)}</td>
                        <td>{group(m.from_group_id, ext._excelFromGroup)}</td>
                        <td>{group(m.to_group_id, ext._excelToGroup)}</td>
                        <td>{m.reason}</td>
                        <td>{m.responsible}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {!(kind === 'veterinary'
              ? vet.length
              : kind === 'reproduction'
                ? repro.length
                : kind === 'milk'
                  ? milk.length
                  : movements.length) && <div className="empty-state">Записей не найдено</div>}
            {kind === 'milk' && milk.length > 100 && (
              <p className="p-4 text-xs text-muted-foreground">
                Показаны последние 100 из {milk.length} записей. Уточните дату или животное; экспорт
                включает все результаты.
              </p>
            )}
          </div>
        </>
      )}

      {open && <RecordEditor open={open} onClose={() => setOpen(false)} kind={kind} farm={farm} />}
    </>
  );
}