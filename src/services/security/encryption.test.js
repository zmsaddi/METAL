import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EncryptionService } from './encryption';

describe('EncryptionService', () => {
  let encryptionService;
  let mockCrypto;

  beforeEach(() => {
    // Mock crypto API
    mockCrypto = {
      subtle: {
        encrypt: vi.fn(),
        decrypt: vi.fn(),
        generateKey: vi.fn(),
        importKey: vi.fn(),
        exportKey: vi.fn(),
        digest: vi.fn(),
      },
      getRandomValues: vi.fn((buffer) => {
        for (let i = 0; i < buffer.length; i++) {
          buffer[i] = Math.floor(Math.random() * 256);
        }
        return buffer;
      }),
    };

    global.crypto = mockCrypto;

    // Initialize service
    encryptionService = new EncryptionService();
  });

  describe('Key Generation', () => {
    it('should generate a cryptographic key', async () => {
      const mockKey = { type: 'secret' };
      mockCrypto.subtle.generateKey.mockResolvedValue(mockKey);

      const key = await encryptionService.generateKey();

      expect(mockCrypto.subtle.generateKey).toHaveBeenCalledWith(
        {
          name: 'AES-GCM',
          length: 256
        },
        true,
        ['encrypt', 'decrypt']
      );
      expect(key).toBe(mockKey);
    });

    it('should derive key from password', async () => {
      const password = 'testPassword123';
      const salt = new Uint8Array(16);
      const mockKey = { type: 'secret' };

      mockCrypto.subtle.importKey.mockResolvedValue({ type: 'raw' });
      mockCrypto.subtle.deriveKey.mockResolvedValue(mockKey);

      const key = await encryptionService.deriveKeyFromPassword(password, salt);

      expect(mockCrypto.subtle.importKey).toHaveBeenCalled();
      expect(key).toBeDefined();
    });
  });

  describe('Encryption', () => {
    it('should encrypt plain text', async () => {
      const plainText = 'Hello, World!';
      const key = { type: 'secret' };
      const iv = new Uint8Array(12);
      const encryptedData = new ArrayBuffer(16);

      mockCrypto.subtle.encrypt.mockResolvedValue(encryptedData);

      const result = await encryptionService.encrypt(plainText, key, iv);

      expect(mockCrypto.subtle.encrypt).toHaveBeenCalledWith(
        {
          name: 'AES-GCM',
          iv: iv
        },
        key,
        expect.any(ArrayBuffer)
      );
      expect(result).toBe(encryptedData);
    });

    it('should handle empty string encryption', async () => {
      const plainText = '';
      const key = { type: 'secret' };
      const iv = new Uint8Array(12);
      const encryptedData = new ArrayBuffer(0);

      mockCrypto.subtle.encrypt.mockResolvedValue(encryptedData);

      const result = await encryptionService.encrypt(plainText, key, iv);

      expect(result).toBe(encryptedData);
    });

    it('should throw error for invalid key', async () => {
      const plainText = 'Hello';
      const invalidKey = null;
      const iv = new Uint8Array(12);

      mockCrypto.subtle.encrypt.mockRejectedValue(new Error('Invalid key'));

      await expect(
        encryptionService.encrypt(plainText, invalidKey, iv)
      ).rejects.toThrow('Invalid key');
    });
  });

  describe('Decryption', () => {
    it('should decrypt encrypted data', async () => {
      const encryptedData = new ArrayBuffer(16);
      const key = { type: 'secret' };
      const iv = new Uint8Array(12);
      const decryptedData = new TextEncoder().encode('Hello, World!');

      mockCrypto.subtle.decrypt.mockResolvedValue(decryptedData);

      const result = await encryptionService.decrypt(encryptedData, key, iv);

      expect(mockCrypto.subtle.decrypt).toHaveBeenCalledWith(
        {
          name: 'AES-GCM',
          iv: iv
        },
        key,
        encryptedData
      );
      expect(result).toBe(decryptedData);
    });

    it('should throw error for corrupted data', async () => {
      const corruptedData = new ArrayBuffer(16);
      const key = { type: 'secret' };
      const iv = new Uint8Array(12);

      mockCrypto.subtle.decrypt.mockRejectedValue(new Error('Decryption failed'));

      await expect(
        encryptionService.decrypt(corruptedData, key, iv)
      ).rejects.toThrow('Decryption failed');
    });

    it('should handle wrong key decryption', async () => {
      const encryptedData = new ArrayBuffer(16);
      const wrongKey = { type: 'secret', wrong: true };
      const iv = new Uint8Array(12);

      mockCrypto.subtle.decrypt.mockRejectedValue(new Error('Authentication failed'));

      await expect(
        encryptionService.decrypt(encryptedData, wrongKey, iv)
      ).rejects.toThrow('Authentication failed');
    });
  });

  describe('Full Encryption Flow', () => {
    it('should encrypt and decrypt successfully', async () => {
      const originalText = 'Sensitive Data 123!@#';
      const key = { type: 'secret' };

      // Mock encryption
      const encryptedBuffer = new TextEncoder().encode('encrypted').buffer;
      mockCrypto.subtle.encrypt.mockResolvedValue(encryptedBuffer);

      // Mock decryption
      const decryptedBuffer = new TextEncoder().encode(originalText).buffer;
      mockCrypto.subtle.decrypt.mockResolvedValue(decryptedBuffer);

      // Generate IV
      const iv = encryptionService.generateIV();
      expect(iv).toHaveLength(12);

      // Encrypt
      const encrypted = await encryptionService.encrypt(originalText, key, iv);
      expect(encrypted).toBe(encryptedBuffer);

      // Decrypt
      const decrypted = await encryptionService.decrypt(encrypted, key, iv);
      expect(decrypted).toBe(decryptedBuffer);

      // Convert back to string
      const decryptedText = new TextDecoder().decode(decrypted);
      expect(decryptedText).toBe(originalText);
    });

    it('should generate unique IVs', () => {
      const iv1 = encryptionService.generateIV();
      const iv2 = encryptionService.generateIV();

      expect(iv1).toHaveLength(12);
      expect(iv2).toHaveLength(12);
      expect(iv1).not.toEqual(iv2);
    });
  });

  describe('Hash Functions', () => {
    it('should hash data using SHA-256', async () => {
      const data = 'password123';
      const hashBuffer = new ArrayBuffer(32);

      mockCrypto.subtle.digest.mockResolvedValue(hashBuffer);

      const hash = await encryptionService.hash(data);

      expect(mockCrypto.subtle.digest).toHaveBeenCalledWith(
        'SHA-256',
        expect.any(ArrayBuffer)
      );
      expect(hash).toBe(hashBuffer);
    });

    it('should create consistent hashes', async () => {
      const data = 'consistent';
      const hashBuffer = new ArrayBuffer(32);

      mockCrypto.subtle.digest.mockResolvedValue(hashBuffer);

      const hash1 = await encryptionService.hash(data);
      const hash2 = await encryptionService.hash(data);

      expect(hash1).toBe(hash2);
      expect(mockCrypto.subtle.digest).toHaveBeenCalledTimes(2);
    });
  });

  describe('Base64 Encoding', () => {
    it('should encode ArrayBuffer to base64', () => {
      const buffer = new TextEncoder().encode('test').buffer;
      const base64 = encryptionService.arrayBufferToBase64(buffer);

      expect(base64).toBeTruthy();
      expect(typeof base64).toBe('string');
    });

    it('should decode base64 to ArrayBuffer', () => {
      const base64 = 'dGVzdA=='; // 'test' in base64
      const buffer = encryptionService.base64ToArrayBuffer(base64);

      expect(buffer).toBeInstanceOf(ArrayBuffer);
      const decoded = new TextDecoder().decode(buffer);
      expect(decoded).toBe('test');
    });

    it('should handle round-trip encoding', () => {
      const original = 'Round trip test!';
      const buffer = new TextEncoder().encode(original).buffer;

      const base64 = encryptionService.arrayBufferToBase64(buffer);
      const decoded = encryptionService.base64ToArrayBuffer(base64);
      const result = new TextDecoder().decode(decoded);

      expect(result).toBe(original);
    });
  });

  describe('Error Handling', () => {
    it('should handle missing crypto API gracefully', () => {
      delete global.crypto;

      expect(() => new EncryptionService()).toThrow('Crypto API not available');
    });

    it('should validate IV length', () => {
      const shortIV = new Uint8Array(8);
      const longIV = new Uint8Array(16);

      expect(() => encryptionService.validateIV(shortIV)).toThrow('Invalid IV length');
      expect(() => encryptionService.validateIV(longIV)).toThrow('Invalid IV length');
    });

    it('should handle null or undefined inputs', async () => {
      await expect(encryptionService.encrypt(null, {}, new Uint8Array(12))).rejects.toThrow();
      await expect(encryptionService.decrypt(null, {}, new Uint8Array(12))).rejects.toThrow();
      await expect(encryptionService.hash(null)).rejects.toThrow();
    });
  });

  describe('Performance', () => {
    it('should encrypt large data efficiently', async () => {
      const largeText = 'x'.repeat(1000000); // 1MB of data
      const key = { type: 'secret' };
      const iv = new Uint8Array(12);
      const encryptedData = new ArrayBuffer(1000000);

      mockCrypto.subtle.encrypt.mockResolvedValue(encryptedData);

      const startTime = performance.now();
      await encryptionService.encrypt(largeText, key, iv);
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second
    });
  });
});