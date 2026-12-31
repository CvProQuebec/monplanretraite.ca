import registry from './government.json';
export const quarter=registry.active;
export const [year,q]=quarter.split('-Q').map(Number);
export const incomeYear=registry.gis[quarter as keyof typeof registry.gis].incomeYear;
export const label=(fr:boolean)=>fr?'T'+q+' '+year:'Q'+q+' '+year;
export function freshness(date=new Date()){
  const today=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
  const days=(Date.UTC(year,q*3,0)-today)/86400000;
  if(!Number.isFinite(days)||today<Date.UTC(year,q*3-3,1)||days<0)return 'historical';
  return days<=30?'due':'current';
}
export const isCurrent=(date=new Date())=>freshness(date)!=='historical';
