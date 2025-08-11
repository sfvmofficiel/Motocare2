import React, { useEffect, useState } from 'react';

const DEFAULT_PLAN = [
  { id: 'daily', label: 'Chaque jour', kmInterval: 350, tasks: ['Contrôler niveau d\'huile','Vérifier tension chaîne','Vérifier pression pneus','Vérifier freins et éclairage','Nettoyer filtre à air si poussière'] },
  { id: '2days', label: 'Tous les 2 jours', kmInterval: 700, tasks: ['Graisser chaîne'] },
  { id: 'weekly', label: 'Chaque semaine', kmInterval: 2450, tasks: ['Vérifier niveau et couleur huile','Resserrer boulons moteur/échappement/cadre'] },
  { id: '15days', label: 'Tous les 15 jours', kmInterval: 5000, tasks: ['Vidange huile moteur','Nettoyer/remplacer filtre à air','Contrôler plaquettes','Contrôler tension rayons'] },
  { id: 'monthly', label: 'Chaque mois', kmInterval: 10500, tasks: ['Régler jeu aux soupapes','Vérifier bougie','Lubrifier câbles'] },
  { id: '3months', label: 'Tous les 3 mois', kmInterval: 31500, tasks: ['Remplacer bougie','Contrôler roulements et direction','Vérifier pignons et chaîne'] },
  { id: '6months', label: 'Tous les 6 mois', kmInterval: 63000, tasks: ['Remplacer pignon avant','Purger liquide de frein'] },
  { id: 'yearly', label: 'Chaque année', kmInterval: 126000, tasks: ['Remplacer kit chaîne complet','Contrôler segments et piston','Vérifier cadre/amortisseurs/faisceau'] }
];

function uid(){ return Math.random().toString(36).slice(2,9); }

function Today({ checklist, toggleTask }) {
  return (
    <div>
      <h2>Aujourd'hui</h2>
      <ul>
        {checklist.map(item=> (
          <li key={item.id} style={{marginBottom:8}}>
            <label>
              <input type="checkbox" checked={item.done} onChange={()=>toggleTask(item.id)} /> {item.task} <small style={{color:'#666'}}>({item.section})</small>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

function History({ history }) {
  return (
    <div>
      <h2>Historique</h2>
      <ul>
        {history.length===0 ? <li>Aucun entretien enregistré</li> : history.map((h,i)=> <li key={i}>{h.date} — {h.km} km — {h.note}</li>)}
      </ul>
    </div>
  )
}

function Settings({ odometer, setOdometer, lastServiceKm, setLastServiceKm, remindersEnabled, setRemindersEnabled }){
  return (
    <div>
      <h2>Paramètres</h2>
      <div style={{marginBottom:8}}><label>Compteur total: <input type="number" value={odometer} onChange={(e)=>setOdometer(Number(e.target.value))} /></label></div>
      <div style={{marginBottom:8}}><label>Dernier entretien (km): <input type="number" value={lastServiceKm} onChange={(e)=>setLastServiceKm(Number(e.target.value))} /></label></div>
      <div><label><input type="checkbox" checked={remindersEnabled} onChange={(e)=>setRemindersEnabled(e.target.checked)} /> Activer rappels</label></div>
    </div>
  )
}

export default function App(){
  const [odometer, setOdometer] = useState(()=> Number(localStorage.getItem('mc_odometer')||0));
  const [lastServiceKm, setLastServiceKm] = useState(()=> Number(localStorage.getItem('mc_lastServiceKm')||0));
  const [plan, setPlan] = useState(()=> JSON.parse(localStorage.getItem('mc_plan')||JSON.stringify(DEFAULT_PLAN)));
  const [checklist, setChecklist] = useState(()=> JSON.parse(localStorage.getItem('mc_checklist')||'[]'));
  const [history, setHistory] = useState(()=> JSON.parse(localStorage.getItem('mc_history')||'[]'));
  const [remindersEnabled, setRemindersEnabled] = useState(()=> JSON.parse(localStorage.getItem('mc_rem')||'false'));
  const [route, setRoute] = useState('today');

  useEffect(()=>{ localStorage.setItem('mc_odometer', String(odometer)); }, [odometer]);
  useEffect(()=>{ localStorage.setItem('mc_lastServiceKm', String(lastServiceKm)); }, [lastServiceKm]);
  useEffect(()=>{ localStorage.setItem('mc_plan', JSON.stringify(plan)); }, [plan]);
  useEffect(()=>{ localStorage.setItem('mc_checklist', JSON.stringify(checklist)); }, [checklist]);
  useEffect(()=>{ localStorage.setItem('mc_history', JSON.stringify(history)); }, [history]);
  useEffect(()=>{ localStorage.setItem('mc_rem', JSON.stringify(remindersEnabled)); }, [remindersEnabled]);

  useEffect(()=>{ if(checklist.length===0){ const todayTasks = plan.flatMap(section => section.tasks.map(t => ({ id: uid(), section: section.label, task: t, done: false }))); setChecklist(todayTasks); } }, []);

  const toggleTask = (id)=> setChecklist(prev => prev.map(it => it.id===id ? {...it, done: !it.done} : it));

  const nextMilestones = () => plan.map(p=>{ const nextKm = Math.ceil((odometer - lastServiceKm)/p.kmInterval + 1)*p.kmInterval + lastServiceKm; const remaining = nextKm - odometer; return {...p, nextKm, remaining}; });

  useEffect(()=>{
    if(remindersEnabled && 'Notification' in window){
      if(Notification.permission !== 'granted') Notification.requestPermission();
      const list = nextMilestones();
      list.forEach(item => {
        if(item.remaining <= 500 && item.remaining > 0){
          try { new Notification('Entretien proche', { body: `${item.label} dans ${item.remaining} km (≈ ${item.nextKm} km)` }); } catch(e){}
        }
      });
    }
  }, [odometer, remindersEnabled]);

  const markService = (note='Entretien')=>{
    const entry = { date: (new Date()).toLocaleDateString(), km: odometer, note };
    setHistory(prev=>[entry, ...prev]);
    setLastServiceKm(odometer);
    alert('Entretien enregistré');
  }

  return (
    <div style={{fontFamily:'system-ui,Roboto,Segoe UI', padding:16}}>
      <header style={{background:'#e63946', color:'#fff', padding:12, borderRadius:8}}>
        <h1 style={{margin:0}}>MotoCare</h1>
        <div style={{fontSize:12}}>Sanya 125-10 — Suivi d'entretien</div>
      </header>

      <nav style={{display:'flex', gap:8, marginTop:12}}>
        <button onClick={()=>setRoute('today')}>Aujourd'hui</button>
        <button onClick={()=>setRoute('history')}>Historique</button>
        <button onClick={()=>setRoute('settings')}>Paramètres</button>
      </nav>

      <main style={{marginTop:12}}>
        {route==='today' && <Today checklist={checklist} toggleTask={toggleTask} />}
        {route==='history' && <History history={history} />}
        {route==='settings' && <Settings odometer={odometer} setOdometer={setOdometer} lastServiceKm={lastServiceKm} setLastServiceKm={setLastServiceKm} remindersEnabled={remindersEnabled} setRemindersEnabled={setRemindersEnabled} />}
      </main>

      <footer style={{marginTop:20}}>
        <div style={{display:'flex', gap:8}}>
          <button onClick={()=>{ const km = prompt('Ajouter km parcourus'); if(km) setOdometer(odometer + Number(km)); }}>Ajouter km</button>
          <button onClick={()=>markService()}>Marquer entretien</button>
        </div>
      </footer>
    </div>
  )
}
