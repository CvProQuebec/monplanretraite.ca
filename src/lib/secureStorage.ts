import { gcm } from '@noble/ciphers/aes.js';
import { bytesToHex, hexToBytes, randomBytes } from '@noble/ciphers/utils.js';
import CryptoJS from 'crypto-js';

export interface SecureStorageConfig {
  key?: string;
  prefix?: string;
  version?: string;
}

export interface EncryptedData {
  data: string;
  iv: string;
  salt: string;
  version: string;
  timestamp: number;
}

export class SecureStorage {
  private static readonly DEFAULT_PREFIX = 'secure_';
  private static readonly VERSION = '2.0.0';
  private static readonly PBKDF2_ITERATIONS = 100000;
  private static readonly KEY_SIZE = 256;
  
  private key: string;
  private explicitKey: boolean;
  // Without a recoverable key, keep the working copy in memory only.
  private temporary = new Map<string, string>();
  private prefix: string;
  private version: string;

  constructor(config: SecureStorageConfig = {}) {
    this.explicitKey = !!config.key;
    this.key = config.key || bytesToHex(randomBytes(32));
    this.prefix = config.prefix || SecureStorage.DEFAULT_PREFIX;
    this.version = config.version || SecureStorage.VERSION;
  }

  private deriveKey(password: string, salt: string) {
    return hexToBytes(CryptoJS.PBKDF2(password, salt, {
      keySize: SecureStorage.KEY_SIZE / 32,
      iterations: SecureStorage.PBKDF2_ITERATIONS,
      hasher: CryptoJS.algo.SHA256
    }).toString());
  }

  private encrypt(data: string, key: string): EncryptedData {
    const salt = bytesToHex(randomBytes(16));
    const nonce = randomBytes(12);
    const encrypted = gcm(this.deriveKey(key, salt), nonce).encrypt(new TextEncoder().encode(data));
    return { data: bytesToHex(encrypted), iv: bytesToHex(nonce), salt,
      version: this.version, timestamp: Date.now() };
  }

  private decrypt(item: EncryptedData, key: string): string {
    if (item.version !== this.version) throw new Error('Unsupported storage version');
    const cipher = gcm(this.deriveKey(key, item.salt), hexToBytes(item.iv));
    return new TextDecoder().decode(cipher.decrypt(hexToBytes(item.data)));
  }

  /**
   * Stocke une valeur de manière sécurisée
   */
  setItem(key: string, value: any): void {
    try {
      const jsonValue = JSON.stringify(value);
      if (jsonValue === undefined) throw new Error('Invalid value');
      if (!this.explicitKey) {
        this.temporary.set(this.prefix + key, JSON.stringify(this.encrypt(jsonValue, this.key)));
        return;
      }
      const previous = localStorage.getItem(this.prefix + key);
      if (previous !== null) this.decrypt(JSON.parse(previous), this.key);
      const encrypted = this.encrypt(jsonValue, this.key);
      const storageKey = this.prefix + key;
      
      localStorage.setItem(storageKey, JSON.stringify(encrypted));
    } catch (error) {
      console.error('Erreur lors du chiffrement:', error);
      throw new Error('Impossible de chiffrer les données');
    }
  }

  /**
   * Récupère une valeur de manière sécurisée
   */
  getItem<T = any>(key: string): T | null {
    try {
      const storageKey = this.prefix + key;
      if (!this.explicitKey) {
        const raw = this.temporary.get(storageKey);
        return raw ? JSON.parse(this.decrypt(JSON.parse(raw), this.key)) : null;
      }
      const encryptedString = localStorage.getItem(storageKey);
      
      if (!encryptedString) {
        return null;
      }

      const encrypted: EncryptedData = JSON.parse(encryptedString);
      
      // Vérification de la version pour compatibilité
      if (encrypted.version !== this.version) {
        console.warn(`Version de chiffrement différente: ${encrypted.version} vs ${this.version}`);
      }

      const decrypted = this.decrypt(encrypted, this.key);
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Erreur lors du déchiffrement:', error);
      return null;
    }
  }

  /**
   * Supprime une valeur
   */
  removeItem(key: string): void {
    const storageKey = this.prefix + key;
    if (!this.explicitKey) { this.temporary.delete(storageKey); return; }
    localStorage.removeItem(storageKey);
  }

  /**
   * Vérifie si une clé existe
   */
  hasItem(key: string): boolean {
    const storageKey = this.prefix + key;
    if (!this.explicitKey) return this.temporary.has(storageKey);
    return localStorage.getItem(storageKey) !== null;
  }

  /**
   * Nettoie toutes les données sécurisées
   */
  clearTemporary(): void {
    this.temporary.clear();
  }

  clear(): void {
    if (!this.explicitKey) { this.temporary.clear(); return; }
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        localStorage.removeItem(key);
      }
    });
  }

  /**
   * Liste toutes les clés sécurisées
   */
  keys(): string[] {
    if (!this.explicitKey) return Array.from(this.temporary.keys(), key => key.slice(this.prefix.length));
    const keys = Object.keys(localStorage);
    return keys
      .filter(key => key.startsWith(this.prefix))
      .map(key => key.substring(this.prefix.length));
  }

  /**
   * Migre les données non sécurisées vers le format sécurisé
   */
  migrateUnsecureData(key: string): boolean {
    const unsecureKey = key;
    if (!this.explicitKey || this.hasItem(key)) return false;
    
    const unsecureData = localStorage.getItem(unsecureKey);
    if (!unsecureData) {
      return false;
    }

    try {
      // Tente de parser les données non sécurisées
      const parsedData = JSON.parse(unsecureData);
      
      // Stocke en version sécurisée
      this.setItem(key, parsedData);
      
      // Keep the source until explicit confirmation of the migration.
      return JSON.stringify(this.getItem(key)) === JSON.stringify(parsedData);
    } catch (error) {
      console.error('Erreur lors de la migration:', error);
      return false;
    }
  }

  /**
   * Obtient la clé de chiffrement (pour sauvegarde)
   */
  getKey(): string {
    return this.key;
  }

  /**
   * Définit une nouvelle clé de chiffrement
   */
  setKey(newKey: string): void {
    if (!newKey || this.temporary.size) throw new Error('Cannot switch storage key');
    this.key = newKey;
    this.explicitKey = true;
  }
}

// Instance par défaut pour une utilisation simple
export const secureStorage = new SecureStorage();
