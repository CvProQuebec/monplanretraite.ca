import './sauvegarder-charger.css';
import { encryptToEnvelope, decryptFromEnvelope, isExportEnvelope } from '@/lib/fileCrypto';
import { parseRetirementFile } from '@/lib/retirementFile';
// src/pages/SauvegarderCharger.tsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';

import { 
  Download, Upload, Database, Shield, CheckCircle, AlertTriangle, 
  FileText, Lock, Unlock, Eye, EyeOff, Trash2, RefreshCw, 
  HardDrive, Smartphone, Laptop, Server, Key, Settings
} from 'lucide-react';
import { useLanguage } from '@/features/retirement/hooks/useLanguage';

interface BackupData {
  id: string;
  name: string;
  date: Date;
  size: number;
  type: 'local' | 'encrypted';
  format?: 'json' | 'mpru';
  description: string;
}

interface SecuritySettings {
  encryptionEnabled: boolean;
  autoBackup: boolean;
  twoFactorAuth: boolean;
  sessionTimeout: number;
  passwordComplexity: 'low' | 'medium' | 'high';
}

export default function SauvegarderCharger() {
  const { language } = useLanguage();

  const [backupProgress, setBackupProgress] = useState(0);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const isRestoring = false;
  const [backupName, setBackupName] = useState('');
  const [backups, setBackups] = useState<BackupData[]>([]);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    encryptionEnabled: true,
    autoBackup: false,
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordComplexity: 'medium'
  });
  const [showEncryptionKey, setShowEncryptionKey] = useState(false);
  const [encryptionKey, setEncryptionKey] = useState('');
  const [importFile, setImportFile] = useState<File | null>(null);
  // UI améliorée pour seniors: glisser-déposer, messages clairs, états visuels
  const [dragActive, setDragActive] = useState(false);
  const [importMessage, setImportMessage] = useState<string>('');
  const [importSuccess, setImportSuccess] = useState<boolean | null>(null);

  // Détection simple de la langue depuis l'URL
  const isFrenchUrl = window.location.pathname.includes('/fr/') || !window.location.pathname.includes('/en/');
  const currentLanguage = isFrenchUrl || language === 'fr';

  useEffect(() => {
    // Charger les sauvegardes existantes
    loadExistingBackups();
    // Charger les paramètres de sécurité
    loadSecuritySettings();
  }, []);

  const loadExistingBackups = () => {
    try {
      const savedBackups = sessionStorage.getItem('retirement-backups');
      if (savedBackups) {
        const parsedBackups = JSON.parse(savedBackups);
        setBackups(parsedBackups.map((backup: any) => ({
          ...backup,
          date: new Date(backup.date)
        })));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des sauvegardes:');
    }
  };

  const loadSecuritySettings = () => {
    try {
      const savedSettings = localStorage.getItem('security-settings');
      if (savedSettings) {
        setSecuritySettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des paramètres de sécurité:');
    }
  };

  const saveSecuritySettings = (newSettings: SecuritySettings) => {
    try {
      localStorage.setItem('security-settings', JSON.stringify(newSettings));
      setSecuritySettings(newSettings);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des paramètres:');
    }
  };

  const createBackup = async () => {
    if (!backupName.trim()) {
      alert(currentLanguage ? 'Veuillez entrer un nom pour la sauvegarde' : 'Please enter a backup name');
      return;
    }

    setIsBackingUp(true);
    setBackupProgress(0);

    try {
      // Progression visuelle
      for (let i = 0; i <= 100; i += 10) {
        setBackupProgress(i);
        await new Promise(resolve => setTimeout(resolve, 80));
      }

      // Exporter uniquement le dossier de cet onglet.
      const payload = parseRetirementFile(sessionStorage.getItem('retirement-session-data') ?? '');

      // Construire un fichier structuré et reconnaissable
      const fileObject = {
        schema: 'monplanretraite.v1',
        savedAt: new Date().toISOString(),
        language: currentLanguage ? 'fr' : 'en',
        data: payload
      };

      const json = await encodeBackup(fileObject);
      if (!json) return;
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      // Déclencher le téléchargement (clair et explicite pour l’utilisateur)
      const a = document.createElement('a');
      a.href = url;
      const safeName = backupName.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase();
      a.download = `monplanretraite-${safeName || 'sauvegarde'}-${new Date().toISOString().split('T')[0]}.${securitySettings.encryptionEnabled ? 'mpru' : 'json'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Enregistrer un résumé de la sauvegarde dans la liste des sauvegardes locales
      const backupData: BackupData = {
        id: Date.now().toString(),
        name: backupName,
        date: new Date(),
        size: blob.size,
        format: securitySettings.encryptionEnabled ? 'mpru' : 'json',
        type: securitySettings.encryptionEnabled ? 'encrypted' : 'local',
        description: currentLanguage 
          ? `Sauvegarde créée et téléchargée`
          : `Backup created and downloaded`
      };

      const newBackups = [backupData, ...backups];
      setBackups(newBackups);
      sessionStorage.setItem('retirement-backups', JSON.stringify(newBackups));

      setBackupName('');
      alert(currentLanguage ? 'Votre fichier de sauvegarde a été téléchargé.' : 'Your backup file has been downloaded.');
    } catch (error) {
      console.error('Erreur lors de la création de la sauvegarde:');
      alert(currentLanguage ? 'Erreur lors de la création de la sauvegarde' : 'Error creating backup');
    } finally {
      setIsBackingUp(false);
      setBackupProgress(0);
    }
  };

  const restoreBackup = () => document.getElementById('import-file')?.click();

  const encodeBackup = async (data: object) => {
    if (!securitySettings.encryptionEnabled) {
      if (!confirm(currentLanguage ? 'Ce fichier JSON sera lisible sans mot de passe. Continuer ?' : 'Anyone can read this JSON file. Continue?')) return;
      return JSON.stringify(data, null, 2);
    }
    if (!encryptionKey.trim()) {
      alert(currentLanguage ? 'Entrez votre clé de chiffrement. Conservez-la pour rouvrir le fichier.' : 'Enter your encryption key. Keep it to reopen the file.');
      document.getElementById('encryption-key')?.focus();
      return;
    }
    return JSON.stringify({ ...await encryptToEnvelope(data, encryptionKey), module: 'Retraite' });
  };

  const deleteBackup = (backupId: string) => {
    if (!confirm(currentLanguage 
      ? 'Êtes-vous sûr de vouloir supprimer cette sauvegarde ?'
      : 'Are you sure you want to delete this backup?'
    )) {
      return;
    }

    const newBackups = backups.filter(b => b.id !== backupId);
    setBackups(newBackups);
    sessionStorage.setItem('retirement-backups', JSON.stringify(newBackups));
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImportSuccess(null);
    if (!file) {
      setImportFile(null);
      setImportMessage(currentLanguage ? 'Aucun fichier sélectionné' : 'No file selected');
      return;
    }
    const supported = /\.(json|mpru)$/i.test(file.name);
    if (!supported) {
      setImportFile(null);
      setImportMessage(currentLanguage ? 'Format invalide. Sélectionnez un fichier .json ou .mpru' : 'Invalid format. Please choose a .json or .mpru file');
      return;
    }
    setImportFile(file);
    setImportMessage(
      currentLanguage
        ? `Fichier prêt: ${file.name} (${(file.size / 1024).toFixed(0)} Ko)`
        : `File ready: ${file.name} (${(file.size / 1024).toFixed(0)} KB)`
    );
  };
  
  // Gestion du glisser-déposer (drag & drop) pour faciliter l'import
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFileImport({ target: { files: [file] } } as any);
    }
  };

  const importData = async () => {
    if (!importFile) {
      alert(currentLanguage ? 'Veuillez sélectionner un fichier' : 'Please select a file');
      return;
    }

    try {
      setImportMessage(currentLanguage ? 'Importation en cours…' : 'Import in progress…');

      // Lire le contenu du fichier (API moderne, simple pour l’utilisateur)
      const text = await importFile.text();
      const decoded = JSON.parse(text);
      const encrypted = isExportEnvelope(decoded);
      if (/\.mpru$/i.test(importFile.name) && !encrypted) throw new Error('Invalid envelope');
      if (encrypted && !encryptionKey.trim()) {
        setImportSuccess(false);
        setImportMessage(currentLanguage ? 'Entrez la clé de chiffrement du fichier.' : 'Enter the file encryption key.');
        document.getElementById('encryption-key')?.focus();
        return;
      }
      const payload = parseRetirementFile(encrypted
        ? JSON.stringify(await decryptFromEnvelope(decoded, encryptionKey)) : text);
      if (sessionStorage.getItem('retirement-session-data') !== null &&
          !confirm(currentLanguage ? 'Remplacer le dossier de cet onglet par le fichier choisi ?' : 'Replace the current tab data with the selected file?')) return;
      sessionStorage.setItem('retirement-session-data', JSON.stringify(payload));

      // Déclencher un événement personnalisé pour notifier les autres composants
      window.dispatchEvent(new CustomEvent('retirementDataImported', { 
        detail: { data: payload } 
      }));

      setImportSuccess(true);
      setImportMessage(
        currentLanguage
          ? 'Importation terminée. Vos données personnelles ont été chargées.'
          : 'Import completed. Your personal data has been loaded.'
      );

      // Nettoyer la sélection de fichier
      setImportFile(null);
    } catch (error) {
      setImportSuccess(false);
      setImportMessage(error instanceof DOMException && error.name === 'QuotaExceededError'
        ? (currentLanguage ? 'Espace insuffisant. Le dossier est inchangé.' : 'Insufficient space. Your data is unchanged.')
        : (currentLanguage ? 'Impossible d’ouvrir le fichier. Vérifiez le fichier et sa clé de chiffrement.' : 'Cannot open the file. Check the file and its encryption key.'));
    }
  };

  const exportData = async () => {
    try {
      // Export direct (raccourci) du même contenu que la sauvegarde
      const payload = parseRetirementFile(sessionStorage.getItem('retirement-session-data') ?? '');
      const fileObject = {
        schema: 'monplanretraite.v1',
        savedAt: new Date().toISOString(),
        language: currentLanguage ? 'fr' : 'en',
        data: payload
      };
      const json = await encodeBackup(fileObject);
      if (!json) return;
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `monplanretraite-export-${new Date().toISOString().split('T')[0]}.${securitySettings.encryptionEnabled ? 'mpru' : 'json'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      alert(currentLanguage ? 'Téléchargement demandé. Vérifiez le fichier dans vos téléchargements.' : 'Download requested. Check your downloads.');
    } catch (error) {
      console.error('Erreur lors de l\'exportation:');
      alert(currentLanguage ? 'Erreur lors de l\'exportation' : 'Error during export');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString(currentLanguage ? 'fr-CA' : 'en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="mpr-backup-page min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* En-tête */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {currentLanguage ? '💾 Sauvegarder / Charger' : '💾 Save / Load'}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {currentLanguage 
              ? 'Gérez vos sauvegardes, importez/exportez vos données et configurez la sécurité'
              : 'Manage your backups, import/export your data and configure security'
            }
          </p>
        </div>

        {/* Section Sauvegarde */}
        <div className="space-y-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                {currentLanguage ? 'Créer une sauvegarde' : 'Create a Backup'}
              </CardTitle>
              <CardDescription>
                {currentLanguage 
                  ? 'Sauvegardez toutes vos données de retraite en local de manière sécurisée'
                  : 'Backup all your retirement data locally in a secure manner'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="backup-name">
                    {currentLanguage ? 'Nom de la sauvegarde' : 'Backup Name'}
                  </Label>
                  <Input
                    id="backup-name"
                    value={backupName}
                    onChange={(e) => setBackupName(e.target.value)}
                    placeholder={currentLanguage ? 'Ma sauvegarde du jour' : 'My backup of the day'}
                    className="mt-2"
                  />
                </div>
                <Button 
                  onClick={createBackup}
                  disabled={isBackingUp || !backupName.trim()}
                  className="mt-6"
                >
                  {isBackingUp ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      {currentLanguage ? 'Sauvegarde...' : 'Backing up...'}
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      {currentLanguage ? 'Créer la sauvegarde' : 'Create Backup'}
                    </>
                  )}
                </Button>
              </div>

              {/* Barre de progression */}
              {isBackingUp && (
                <div className="space-y-2">
                  <div className="flex justify-between text-base text-gray-600">
                    <span>{currentLanguage ? 'Progression' : 'Progress'}</span>
                    <span>{backupProgress}%</span>
                  </div>
                  <Progress value={backupProgress} className="w-full" />
                </div>
              )}

              {/* Sauvegardes existantes */}
              {backups.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold mb-4">
                    {currentLanguage ? 'Sauvegardes existantes' : 'Existing Backups'}
                  </h3>
                  <div className="grid gap-4">
                    {backups.map((backup) => (
                      <Card key={backup.id} className="bg-gray-50">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold">{backup.name}</h4>
                                <span className="text-base">
                                  {backup.format === 'mpru' ? (currentLanguage ? 'Fichier .mpru chiffré' : 'Encrypted .mpru file')
                                    : backup.format === 'json' ? (currentLanguage ? 'Fichier JSON non chiffré' : 'Unencrypted JSON file')
                                    : (currentLanguage ? 'Format non vérifié' : 'Unverified format')}
                                </span>
                              </div>
                              <p className="text-base text-gray-600 mb-1">
                                {formatDate(backup.date)}
                              </p>
                              <p className="text-base text-gray-500">
                                {formatFileSize(backup.size)}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                aria-label={currentLanguage ? 'Choisir le fichier à restaurer' : 'Choose a file to restore'}
                                onClick={restoreBackup}
                                disabled={isRestoring}
                              >
                                {isRestoring ? (
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Upload className="w-4 h-4" />
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => deleteBackup(backup.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Section Chargement */}
        <div className="space-y-6 mb-12">
          {/* Import de données */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-green-600" />
                {currentLanguage ? 'Importer des données' : 'Import Data'}
              </CardTitle>
              <CardDescription>
                {currentLanguage 
                  ? 'Importez vos données depuis un fichier de sauvegarde'
                  : 'Import your data from a backup file'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Étapes très visuelles pour seniors */}
              <div className="grid grid-cols-1 gap-4">
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`rounded-2xl border-4 ${dragActive ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-white'} p-6 text-center transition-colors`}
                >
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold">1</div>
                    <h4 className="text-xl font-bold">
                      {currentLanguage ? 'Choisir votre fichier de sauvegarde' : 'Choose your backup file'}
                    </h4>
                  </div>

                  <p className="text-gray-600 mb-4">
                    {currentLanguage
                      ? 'Glissez votre fichier ici ou cliquez sur le bouton ci-dessous'
                      : 'Drag your file here or click the button below'}
                  </p>

                  <div className="flex items-center justify-center">
                    <label
                      htmlFor="import-file"
                      className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-lg font-semibold"
                    >
                      <Upload className="w-5 h-5" />
                      {currentLanguage ? 'Choisir un fichier' : 'Choose a file'}
                    </label>
                    <input
                      id="import-file"
                      type="file"
                      accept=".json,.mpru"
                      onChange={handleFileImport}
                      className="hidden"
                    />
                  </div>

                  <div role="status" className="mt-4 text-base">
                    {importMessage && (
                      <div className={`inline-block px-3 py-2 rounded-lg ${importSuccess === false ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                        {importMessage}
                      </div>
                    )}
                    {importFile && (
                      <div className="mt-2 flex items-center justify-center gap-2 text-gray-700">
                        <FileText className="w-4 h-4" />
                        <span>{importFile.name}</span>
                        <span className="text-gray-400">({formatFileSize(importFile.size)})</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border-4 border-gray-300 bg-white p-6 text-center">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full bg-green-600 text-white flex items-center justify-center text-xl font-bold">2</div>
                    <h4 className="text-xl font-bold">
                      {currentLanguage ? 'Importer vos données' : 'Import your data'}
                    </h4>
                  </div>
                  <p className="text-gray-600 mb-4">
                    {currentLanguage
                      ? 'Après l’import, vos champs seront remplis automatiquement.'
                      : 'After import, your fields will be filled automatically.'}
                  </p>
                  <Button
                    onClick={importData}
                    disabled={!importFile}
                    className={`w-full text-lg py-6 ${importFile ? 'bg-green-600 hover:bg-green-700 animate-pulse' : ''}`}
                  >
                    <Upload className="w-5 h-5 mr-2" />
                    {currentLanguage ? 'Importer maintenant' : 'Import now'}
                  </Button>

                  {importSuccess && (
                    <div className="mt-4 p-3 rounded-lg bg-green-50 text-green-800">
                      <CheckCircle className="w-4 h-4 inline mr-1" />
                      {currentLanguage
                        ? 'Importation réussie. Vous pouvez retourner à vos sections.'
                        : 'Import successful. You can return to your sections.'}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Export de données */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5 text-blue-600" />
                {currentLanguage ? 'Exporter des données' : 'Export Data'}
              </CardTitle>
              <CardDescription>
                {currentLanguage 
                  ? 'Exportez vos données actuelles vers un fichier'
                  : 'Export your current data to a file'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={exportData} className="w-full">
                <Download className="w-4 h-4 mr-2" />
                {currentLanguage ? 'Exporter mes données' : 'Export My Data'}
              </Button>
            </CardContent>
          </Card>

          {/* Restauration depuis sauvegarde */}
          {backups.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-purple-600" />
                  {currentLanguage ? 'Restaurer depuis une sauvegarde' : 'Restore from Backup'}
                </CardTitle>
                <CardDescription>
                  {currentLanguage 
                    ? 'Restaurez vos données à partir d\'une sauvegarde existante'
                    : 'Restore your data from an existing backup'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    {currentLanguage 
                      ? 'La restauration remplacera toutes vos données actuelles. Assurez-vous d\'avoir une sauvegarde récente.'
                      : 'Restoration will replace all your current data. Make sure you have a recent backup.'
                    }
                  </AlertDescription>
                </Alert>
                
                <div className="grid gap-4">
                  {backups.map((backup) => (
                    <Card key={backup.id} className="bg-green-50 border-green-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-green-800">{backup.name}</h4>
                            <p className="text-base text-green-600">
                              {formatDate(backup.date)} • {formatFileSize(backup.size)}
                            </p>
                          </div>
                          <Button
                            aria-label={currentLanguage ? 'Choisir le fichier à restaurer' : 'Choose a file to restore'}
                                onClick={restoreBackup}
                            disabled={isRestoring}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {isRestoring ? (
                              <>
                                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                                {currentLanguage ? 'Restauration...' : 'Restoring...'}
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4 mr-2" />
                                {currentLanguage ? 'Restaurer' : 'Restore'}
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Section Sécurité */}
        <div className="space-y-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                {currentLanguage ? 'Paramètres de sécurité' : 'Security Settings'}
              </CardTitle>
              <CardDescription>
                {currentLanguage 
                  ? 'Configurez la sécurité de vos sauvegardes et données'
                  : 'Configure the security of your backups and data'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Chiffrement */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  {currentLanguage ? 'Chiffrement des données' : 'Data Encryption'}
                </h3>
                
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium">
                        {currentLanguage ? 'Chiffrement AES-256' : 'AES-256 Encryption'}
                      </p>
                      <p className="text-base text-gray-600">
                        {currentLanguage 
                          ? 'Activez cette option et entrez une clé pour créer un fichier .mpru chiffré. Gardez cette clé pour le rouvrir.'
                          : 'Enable this option and enter a key to create an encrypted .mpru file. Keep that key to reopen it.'
                        }
                      </p>
                    </div>
                  </div>
                  <Button
                    variant={securitySettings.encryptionEnabled ? "default" : "outline"}
                    onClick={() => saveSecuritySettings({
                      ...securitySettings,
                      encryptionEnabled: !securitySettings.encryptionEnabled
                    })}
                  >
                    {securitySettings.encryptionEnabled ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        {currentLanguage ? 'Activé' : 'Enabled'}
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 mr-2" />
                        {currentLanguage ? 'Activer' : 'Enable'}
                      </>
                    )}
                  </Button>
                </div>

                {/* Clé de chiffrement */}
                {(
                  <div className="space-y-3">
                    <Label htmlFor="encryption-key">
                      {currentLanguage ? 'Clé de chiffrement' : 'Encryption Key'}
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="encryption-key"
                        type={showEncryptionKey ? "text" : "password"}
                        value={encryptionKey}
                        onChange={(e) => setEncryptionKey(e.target.value)}
                        placeholder={currentLanguage ? 'Entrez votre clé de chiffrement' : 'Enter your encryption key'}
                        className="flex-1"
                      />
                      <Button
                        variant="outline"
                        onClick={() => setShowEncryptionKey(!showEncryptionKey)}
                      >
                        {showEncryptionKey ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-base text-gray-600">
                      {currentLanguage 
                        ? 'Conservez cette clé en lieu sûr. Sans elle, vous ne pourrez pas récupérer vos données.'
                        : 'Keep this key safe. Without it, you won\'t be able to recover your data.'
                      }
                    </p>
                  </div>
                )}
              </div>

              <p className="text-base">
                {currentLanguage
                  ? 'Enregistrez votre fichier avant de fermer cet onglet ou de vous déconnecter. La liste des sauvegardes est temporaire. Cette page ne programme ni sauvegarde automatique ni déconnexion après une période d’inactivité.'
                  : 'Save your file before closing this tab or signing out. The backup list is temporary. This page does not schedule automatic backups or sign you out after inactivity.'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
