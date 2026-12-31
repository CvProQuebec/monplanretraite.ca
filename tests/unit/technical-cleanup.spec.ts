import { afterEach, expect, it } from 'vitest';
import { BackupService } from '@/features/retirement/services/BackupService';
import { EmergencyInfoService } from '@/features/retirement/services/EmergencyInfoService';
import { UltimatePlanningService } from '@/features/retirement/services/UltimatePlanningService';
import { defaultUserData } from '@/features/retirement/types/defaultUserData';
import { NotificationSchedulerService } from '@/services/NotificationSchedulerService';

afterEach(() => {localStorage.clear();sessionStorage.clear()});

it('round trips a local retirement backup without writing the name in clear text', async () => {
  const data = structuredClone(defaultUserData);
  data.personal.prenom1 = 'Test-Québec-I1';
  const pass = 'Local-test-only-12345';
  const id = await BackupService.createBackup(data, pass);
  expect(localStorage.getItem('retirement_backup_'+id)).not.toContain(data.personal.prenom1);
  const copy = await BackupService.restoreBackup(id,pass);
  expect(copy.userData).toEqual(JSON.parse(JSON.stringify(data)));
  await expect(BackupService.restoreBackup(id,pass+'x')).rejects.toThrow();
  const blob = await BackupService.exportBackup(data,pass);
  const restored = await BackupService.importBackup(new File([blob],'backup.json'),pass);
  expect(restored.userData.personal.prenom1).toBe(data.personal.prenom1);
},30000);

it('uses the assigned executor and current emergency data in the preparation report',()=>{
  const data=EmergencyInfoService.getData();
  data.informationsMedicales.medicamentsActuels=[{nom:'Exemple',dosage:'',frequence:''}];
  data.testamentSuccession.executeurTestamentaire={nom:'Exemple',telephone:'',adresse:'',lienParente:''};
  data.informationsMedicales.directivesMedicalesAnticipees.donOrganes = 'oui';
  data.contactsUrgence = [{nom:'Contact',telephone:''}];
  const {content}=UltimatePlanningService.createPreparationReport('emergency',data);
  expect(content.personalInfo.fullName).not.toBe('Contact');
  expect(content.preferencesSummary.medicalDirectives).toBe(false);
  expect(content.preferencesSummary.executor).toBe('Exemple');
  expect(content.executiveSummary).toContain('1 médicament');
});

it('plans reminders against the requested date and lead times',()=>{
  const reminders=NotificationSchedulerService.scheduleSeries({type:'OAS_APPLICATION',scenarioId:'test',targetDateISO:'2027-03-01',leads:[7,1]});
  expect(reminders.map(r=>r.dateISO)).toEqual(['2027-02-22','2027-02-28']);
});
