import {createFileRoute} from '@tanstack/react-router';
import {Passport} from '@/components/herdly/passport';
export const Route=createFileRoute('/animals_/$id')({head:()=>({meta:[{title:'Паспорт животного — Herdly'},{name:'description',content:'Идентификация, происхождение и история животного.'},{property:'og:title',content:'Паспорт животного — Herdly'},{property:'og:description',content:'Единая история здоровья, надоев и перемещений животного.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Page});
function Page(){const {id}=Route.useParams();return <Passport id={id}/>;}
