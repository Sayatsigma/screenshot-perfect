import { LayoutDashboard, List, BookOpen, Stethoscope, Dna, Milk, Layers, ArrowLeftRight, LogOut, ShieldCheck, Bell, CheckSquare, FileSpreadsheet, ChartNoAxesCombined, Users, Settings } from 'lucide-react';
export const navigation = [
 {path:'/',title:'Главная',icon:LayoutDashboard,section:0},
 {path:'/animals',title:'Реестр животных',icon:List,section:0},
 {path:'/passports',title:'Паспорта животных',icon:BookOpen,section:0},
 {path:'/veterinary',title:'Ветеринария',icon:Stethoscope,section:0},
 {path:'/reproduction',title:'Воспроизводство',icon:Dna,section:0},
 {path:'/milk',title:'Молочная продуктивность',icon:Milk,section:0},
 {path:'/groups',title:'Группы и стадо',icon:Layers,section:0},
 {path:'/movements',title:'Перемещения',icon:ArrowLeftRight,section:0},
 {path:'/disposals',title:'Выбытие',icon:LogOut,section:0},
 {path:'/quality',title:'Контроль данных',icon:ShieldCheck,section:1},
 {path:'/notifications',title:'Уведомления',icon:Bell,section:1},
 {path:'/tasks',title:'Задачи',icon:CheckSquare,section:1},
 {path:'/import',title:'Импорт Excel',icon:FileSpreadsheet,section:2},
 {path:'/reports',title:'Отчёты',icon:ChartNoAxesCombined,section:2},
 {path:'/users',title:'Пользователи',icon:Users,section:2},
 {path:'/settings',title:'Настройки',icon:Settings,section:2},
] as const;
