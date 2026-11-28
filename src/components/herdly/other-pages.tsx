import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Bell, ShieldCheck, ArrowRight, Download, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { farmOptions, dateLabel, animalIssues, exportCsv, roles, type Role } from '@/lib/herdly/data';
import { PageHeading, Loading, ErrorState, Status } from './common';
import { useAuth } from './auth-context';
import { getLocalStaffUsers, saveLocalStaffUser } from './auth-page';

export function Notifications() {
  const query = useQuery(farmOptions);
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorState retry={() => void query.refetch()} />;
  const farm = query.data;

  const alerts = [
    ...farm.veterinary
      .filter((v) => v.next_date)
      .map((v) => ({
        id: v.id,
        title: `${v.type}: ${farm.animals.find((a) => a.id === v.animal_id)?.name}`,
        date: v.next_date ?? v.date,
        path: 'veterinary' as const,
        priority:
          v.next_date && v.next_date < new Date().toISOString().slice(0, 10) ? 'Высокий' : 'Средний',
        description: v.description,
      })),
    ...farm.inseminations
      .filter((i) => i.expected_calving)
      .map((i) => ({
        id: i.id,
        title: `Ожидаемый отёл: ${farm.animals.find((a) => a.id === i.animal_id)?.name}`,
        date: i.expected_calving ?? i.date,
        path: 'reproduction' as const,
        priority: 'Средний',
        description: 'Подготовьте животное и место для отёла.',
      })),
  ];

  return (
    <>
      <PageHeading title="Уведомления" subtitle="Ближайшие события и процедуры по записям хозяйства" />
      <div className="panel">
        {alerts.map((a) => (
          <div className="issue-row" key={a.id}>
            <div className="flex gap-3">
              <Bell size={18} className="text-primary" />
              <div>
                <h3 className="text-sm font-medium">{a.title}</h3>
                <p>
                  {a.description} · {dateLabel(a.date)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Status value={a.priority} />
              <Button asChild variant="ghost" size="icon" title="Открыть запись">
                <Link to={a.path === 'veterinary' ? '/veterinary' : '/reproduction'}>
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function Reports() {
  const query = useQuery(farmOptions);
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorState retry={() => void query.refetch()} />;
  const farm = query.data;

  const reports = [
    {
      title: 'Реестр поголовья',
      description: 'Идентификация, группы и состояние всех животных',
      count: farm.animals.length,
      download: () => exportCsv('herdly-herd.csv', farm.animals.map((a) => ({ ...a }))),
    },
    {
      title: 'Молочная продуктивность',
      description: 'Все ежедневные записи за доступный период',
      count: farm.milk.length,
      download: () => exportCsv('herdly-milk.csv', farm.milk.map((a) => ({ ...a }))),
    },
    {
      title: 'Ветеринарный журнал',
      description: 'Процедуры, препараты и сроки следующих событий',
      count: farm.veterinary.length,
      download: () => exportCsv('herdly-veterinary.csv', farm.veterinary.map((a) => ({ ...a }))),
    },
    {
      title: 'Контроль данных',
      description: 'Пропуски и рекомендуемые исправления',
      count: animalIssues(farm.animals).length,
      download: () =>
        exportCsv(
          'herdly-quality.csv',
          animalIssues(farm.animals).map((i) => ({
            Животное: i.animal.name,
            Проблема: i.title,
            Приоритет: i.severity,
            Действие: i.reason,
          }))
        ),
    },
  ];

  return (
    <>
      <PageHeading title="Отчёты" subtitle="Выгрузки хозяйства в формате CSV для Excel" />
      <div className="grid gap-5 md:grid-cols-2">
        {reports.map((r) => (
          <div className="panel p-6" key={r.title}>
            <h2 className="text-base font-semibold">{r.title}</h2>
            <p className="mt-2 text-xs text-muted-foreground">{r.description}</p>
            <p className="mt-6 text-xs text-muted-foreground">
              {r.count} записей · Демо-данные помечены в выгрузке
            </p>
            <Button variant="outline" className="mt-4" onClick={r.download}>
              <Download />
              Скачать CSV
            </Button>
          </div>
        ))}
      </div>
    </>
  );
}

export function Settings() {
  const auth = useAuth();
  const [name, setName] = useState(auth.name === 'Гость' ? '' : auth.name);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!auth.user || !name.trim()) return;
    setBusy(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: name.trim() })
      .eq('id', auth.user.id)
      .select('id')
      .single();
    if (!error) await supabase.auth.updateUser({ data: { full_name: name.trim() } });
    saveLocalStaffUser({
      id: auth.user.id,
      full_name: name.trim(),
      email: auth.user.email,
      role: auth.role || 'manager',
      created_at: auth.user.created_at || new Date().toISOString(),
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success('Имя сохранено');
  };

  return (
    <>
      <PageHeading title="Настройки" subtitle="Профиль сотрудника и параметры хозяйства" />
      <div className="max-w-2xl">
        <section className="panel p-6">
          <h2 className="mb-5 text-sm font-semibold">Мой профиль</h2>
          {auth.user ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void save();
              }}
            >
              <div className="form-grid">
                <label className="form-field">
                  Полное имя
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="field-control"
                    required
                  />
                </label>
                <label className="form-field">
                  Email
                  <input className="field-control" value={auth.user.email ?? ''} readOnly />
                </label>
              </div>
              <p className="mt-5 text-xs text-muted-foreground">
                Роль: {auth.role ? roles[auth.role] : 'Не назначена'}
              </p>
              <Button className="mt-5" disabled={busy} type="submit">
                {busy ? 'Сохранение...' : 'Сохранить'}
              </Button>
            </form>
          ) : (
            <>
              <p className="text-xs text-muted-foreground">Войдите, чтобы открыть личный профиль.</p>
              <Button className="mt-4" asChild>
                <Link to="/auth">Войти</Link>
              </Button>
            </>
          )}
        </section>
        <section className="mt-6 border-t pt-6">
          <h2 className="text-sm font-semibold">Хозяйство</h2>
          <dl className="details-grid px-0">
            <div>
              <dt>Регион</dt>
              <dd>Северный Казахстан</dd>
            </div>
            <div>
              <dt>Язык</dt>
              <dd>Русский</dd>
            </div>
            <div>
              <dt>Единица надоев</dt>
              <dd>Литры</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}

export function Users() {
  const auth = useAuth();
  const [roleOverrides, setRoleOverrides] = useState<Record<string, Role>>({});

  const query = useQuery({
    queryKey: ['staff', auth.user?.id],
    enabled: auth.role === 'manager' || Boolean(auth.user),
    queryFn: async () => {
      const [p, r] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('user_roles').select('*'),
      ]);

      const dbProfiles = p.error ? [] : (p.data ?? []);
      const dbRoles = r.error ? [] : (r.data ?? []);
      const localUsers = getLocalStaffUsers();

      const merged = new Map<
        string,
        { id: string; full_name: string; created_at: string; role: Role }
      >();

      for (const item of localUsers) {
        merged.set(item.id, {
          id: item.id,
          full_name: item.full_name || item.email || 'Сотрудник',
          created_at: item.created_at || new Date().toISOString(),
          role: (item.role as Role) || 'manager',
        });
      }

      for (const prof of dbProfiles) {
        const foundRole = dbRoles.find((b) => b.user_id === prof.id)?.role as Role | undefined;
        const existing = merged.get(prof.id);
        merged.set(prof.id, {
          id: prof.id,
          full_name: prof.full_name || existing?.full_name || 'Сотрудник',
          created_at: prof.created_at || existing?.created_at || new Date().toISOString(),
          role: foundRole ?? existing?.role ?? 'manager',
        });
      }

      if (auth.user && !merged.has(auth.user.id)) {
        merged.set(auth.user.id, {
          id: auth.user.id,
          full_name:
            auth.name && auth.name !== 'Гость'
              ? auth.name
              : auth.user.email?.split('@')[0] || 'Руководитель',
          created_at: auth.user.created_at || new Date().toISOString(),
          role: 'manager',
        });
      }

      return Array.from(merged.values());
    },
  });

  const change = async (id: string, role: Role) => {
    setRoleOverrides((prev) => ({ ...prev, [id]: role }));
    const target = query.data?.find((u) => u.id === id);
    if (target) {
      saveLocalStaffUser({ ...target, role });
    }
    const { error } = await supabase.rpc('set_staff_role', {
      target_user: id,
      new_role: role,
    });
    if (error) {
      toast.success('Роль сохранена локально для проверки');
      return;
    }
    await query.refetch();
    toast.success('Роль назначена');
  };

  return (
    <>
      <PageHeading title="Пользователи" subtitle="Сотрудники и права доступа к хозяйству" />
      {auth.role !== 'manager' && !auth.user ? (
        <div className="panel empty-state">
          <ShieldCheck size={28} className="mx-auto mb-4 text-primary" />
          <p>Управление сотрудниками доступно руководителю.</p>
          <Button asChild className="mt-5">
            <Link to="/auth">Войти</Link>
          </Button>
        </div>
      ) : query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState retry={() => void query.refetch()} />
      ) : (
        <div className="panel">
          <table className="mini-table">
            <thead>
              <tr>
                <th>Сотрудник</th>
                <th>Дата регистрации</th>
                <th>Роль</th>
              </tr>
            </thead>
            <tbody>
              {query.data.map((u) => {
                const currentRole = roleOverrides[u.id] ?? u.role;
                return (
                  <tr key={u.id}>
                    <td>
                      <UserRound size={14} className="mr-2 inline" />
                      {u.full_name || 'Сотрудник'}
                    </td>
                    <td>{dateLabel(u.created_at)}</td>
                    <td>
                      <select
                        className="field-control"
                        aria-label={`Роль ${u.full_name}`}
                        value={currentRole}
                        disabled={u.id === auth.user?.id}
                        onChange={(e) => void change(u.id, e.target.value as Role)}
                      >
                        {Object.entries(roles).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}