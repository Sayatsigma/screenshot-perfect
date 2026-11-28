import { useState,type ReactNode } from 'react';
import { Link,useLocation,useNavigate } from '@tanstack/react-router';
import { Bell,ChevronDown,ChevronLeft,ChevronRight,MapPin,Menu,Search,LogOut,CalendarDays } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Brand } from './brand';
import { navigation } from './navigation';
import { useAuth } from './auth-context';
import { roles } from '@/lib/herdly/data';
export function Shell({children}:{children:ReactNode}) {
 const [collapsed,setCollapsed]=useState(false);const [open,setOpen]=useState(false);const [search,setSearch]=useState('');
 const location=useLocation();const navigate=useNavigate();const auth=useAuth();const qc=useQueryClient();
 const signOut=async()=>{await qc.cancelQueries();qc.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});};
 return <div className={`workspace ${collapsed?'collapsed':''}`}>
 <aside className={`sidebar ${open?'open':''}`}><Brand/><div className="farm-select"><span className="flex h-8 w-8 items-center justify-center rounded bg-secondary text-primary"><MapPin size={16}/></span><div><strong className="text-xs font-medium">Северный Казахстан</strong><p className="mt-1 text-[10px] text-muted-foreground">Молочное хозяйство</p></div><ChevronDown size={13} className="ml-auto text-muted-foreground"/></div>
 <div className="sidebar-scroll">{[0,1,2].map(section=><div key={section} className="mb-5"><div className="nav-label">{['ХОЗЯЙСТВО','УПРАВЛЕНИЕ','СИСТЕМА'][section]}</div><nav className="nav-list">{navigation.filter(n=>n.section===section).map(n=><Link key={n.path} to={n.path} title={n.title} className={`nav-item ${location.pathname===n.path||(n.path==='/animals'&&location.pathname.startsWith('/animals/'))?'active':''}`} onClick={()=>setOpen(false)}><n.icon/><span className="nav-text">{n.title}</span>{n.path==='/quality'&&<span className="nav-badge">!</span>}</Link>)}</nav></div>)}</div>
 <div className="sidebar-footer"><Button variant="ghost" size="icon" title={collapsed?'Развернуть меню':'Свернуть меню'} onClick={()=>{setCollapsed(!collapsed);setOpen(false);}}>{collapsed?<ChevronRight size={16}/>:<ChevronLeft size={16}/>}</Button><span>Herdly · 2026</span><span className="ml-auto h-1.5 w-1.5 rounded-full bg-success"/></div></aside>
 {open&&<div className="fixed inset-0 z-30 bg-foreground/20 md:hidden" onClick={()=>setOpen(false)}/>}
 <div className="main-shell"><header className="topbar"><Button className="min-[851px]:hidden" variant="ghost" size="icon" aria-label="Открыть меню" onClick={()=>setOpen(!open)}><Menu/></Button><form className="top-search" onSubmit={e=>{e.preventDefault();void navigate({to:'/animals',search:{q:search}});}}><Search size={17}/><input aria-label="Поиск по хозяйству" placeholder="Поиск по ИНЖ, номеру или кличке..." value={search} onChange={e=>setSearch(e.target.value)}/></form>
 <div className="topbar-right"><span className="top-date flex items-center gap-2 text-[11px] text-muted-foreground"><CalendarDays size={15}/>{new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}</span><Button variant="ghost" size="icon" asChild title="Уведомления"><Link to="/notifications"><Bell size={18}/></Link></Button><div className="h-7 border-l border-border"/>{auth.user?<><Link to="/settings" className="flex items-center gap-10 no-underline"><div className="topbar-profile-name"><p className="text-[11px] font-medium text-foreground">{auth.name}</p><p className="mt-1 text-[10px] text-muted-foreground">{auth.role?roles[auth.role]:'Сотрудник'}</p></div><span className="profile-avatar">{auth.name.slice(0,2).toUpperCase()}</span></Link><Button variant="ghost" size="icon" title="Выйти" onClick={()=>void signOut()}><LogOut/></Button></>:<Button asChild variant="outline" size="sm"><Link to="/auth">Войти</Link></Button>}</div></header><main className="page-content">{children}</main></div></div>
}
