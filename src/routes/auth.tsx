import {createFileRoute} from '@tanstack/react-router';
import {AuthPage} from '@/components/herdly/auth-page';
export const Route=createFileRoute('/auth')({
 
 head:()=>({meta:[{title:'Вход в хозяйство — Herdly'},{name:'description',content:'Регистрация и вход сотрудников в Herdly.'},{property:'og:title',content:'Вход в хозяйство — Herdly'},{property:'og:description',content:'Регистрация и вход сотрудников в Herdly.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:()=><AuthPage/>,
});
