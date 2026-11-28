import type {ReactNode} from 'react';
import { Database,LoaderCircle,RefreshCw } from 'lucide-react';
import {Button} from '@/components/ui/button';
export function PageHeading({title,subtitle,children}:{title:string;subtitle?:string;children?:ReactNode}) {return <div className="page-heading"><div><div className="flex flex-wrap items-center gap-3"><h1>{title}</h1><span className="demo-label"><Database size={11}/>ДЕМО-ДАННЫЕ</span></div>{subtitle&&<p className="page-subtitle">{subtitle}</p>}</div><div className="flex flex-wrap gap-2">{children}</div></div>}
export function Loading() {return <div className="empty-state flex items-center justify-center gap-2"><LoaderCircle size={19} className="animate-spin"/>Загрузка данных хозяйства...</div>}
export function ErrorState({retry}:{retry:()=>void}) {return <div className="empty-state"><p>Не удалось загрузить записи. Проверьте подключение и попробуйте ещё раз.</p><Button className="mt-4" onClick={retry} variant="outline"><RefreshCw/>Повторить</Button></div>}
export function Status({value}:{value:string}) {return <span className={`status-pill ${['Сухостой','Стельное','Высокий','Запланировано'].includes(value)?'warning':['Выбыло','Низкий'].includes(value)?'neutral':''}`}><span className="h-1 w-1 rounded-full bg-current"/>{value}</span>}
