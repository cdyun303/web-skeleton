/**
 * 字符串转 UTF-8 字节
 */
function strToBytes(str: string) {
  return new TextEncoder().encode(str);
}

/**
 * ArrayBuffer 转 Base64 字符串
 */
function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x80_00;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCodePoint(...chunk);
  }
  return btoa(binary);
}

/**
 * Base64 字符串转字节
 */
function base64ToBytes(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.codePointAt(i) ?? 0;
  }
  return bytes;
}

/**
 * ArrayBuffer 转 hex 字符串
 */
function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += (bytes[i] ?? 0).toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * PEM 格式公钥转 SPKI 字节
 * 兼容带 / 不带 -----BEGIN----- 头的 Base64 字符串
 */
function pemToBytes(pem: string) {
  const base64 = pem
    .replaceAll(/-----BEGIN [A-Z ]+-----/g, '')
    .replaceAll(/-----END [A-Z ]+-----/g, '')
    .replaceAll(/\s/g, '');
  return base64ToBytes(base64);
}

/**
 * 计算字符串 MD5 摘要（Web Crypto API 不支持 MD5，此处为内置实现）
 * 返回 32 位小写 hex 字符串
 */
function md5Digest(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const originalLength = bytes.length;
  const bitLength = originalLength * 8;

  const padLen = (56 - ((originalLength + 1) % 64) + 64) % 64;
  const padded = new Uint8Array(originalLength + 1 + padLen + 8);
  padded.set(bytes);
  padded[originalLength] = 0x80;
  const view = new DataView(
    padded.buffer,
    padded.byteOffset,
    padded.byteLength,
  );
  view.setUint32(originalLength + 1 + padLen, bitLength >>> 0, true);
  view.setUint32(
    originalLength + 1 + padLen + 4,
    Math.floor(bitLength / 0x1_00_00_00_00),
    true,
  );

  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5,
    9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11,
    16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10,
    15, 21,
  ];
  const K = [
    0xd7_6a_a4_78, 0xe8_c7_b7_56, 0x24_20_70_db, 0xc1_bd_ce_ee, 0xf5_7c_0f_af,
    0x47_87_c6_2a, 0xa8_30_46_13, 0xfd_46_95_01, 0x69_80_98_d8, 0x8b_44_f7_af,
    0xff_ff_5b_b1, 0x89_5c_d7_be, 0x6b_90_11_22, 0xfd_98_71_93, 0xa6_79_43_8e,
    0x49_b4_08_21, 0xf6_1e_25_62, 0xc0_40_b3_40, 0x26_5e_5a_51, 0xe9_b6_c7_aa,
    0xd6_2f_10_5d, 0x02_44_14_53, 0xd8_a1_e6_81, 0xe7_d3_fb_c8, 0x21_e1_cd_e6,
    0xc3_37_07_d6, 0xf4_d5_0d_87, 0x45_5a_14_ed, 0xa9_e3_e9_05, 0xfc_ef_a3_f8,
    0x67_6f_02_d9, 0x8d_2a_4c_8a, 0xff_fa_39_42, 0x87_71_f6_81, 0x6d_9d_61_22,
    0xfd_e5_38_0c, 0xa4_be_ea_44, 0x4b_de_cf_a9, 0xf6_bb_4b_60, 0xbe_bf_bc_70,
    0x28_9b_7e_c6, 0xea_a1_27_fa, 0xd4_ef_30_85, 0x04_88_1d_05, 0xd9_d4_d0_39,
    0xe6_db_99_e5, 0x1f_a2_7c_f8, 0xc4_ac_56_65, 0xf4_29_22_44, 0x43_2a_ff_97,
    0xab_94_23_a7, 0xfc_93_a0_39, 0x65_5b_59_c3, 0x8f_0c_cc_92, 0xff_ef_f4_7d,
    0x85_84_5d_d1, 0x6f_a8_7e_4f, 0xfe_2c_e6_e0, 0xa3_01_43_14, 0x4e_08_11_a1,
    0xf7_53_7e_82, 0xbd_3a_f2_35, 0x2a_d7_d2_bb, 0xeb_86_d3_91,
  ];

  let a0 = 0x67_45_23_01;
  let b0 = 0xef_cd_ab_89;
  let c0 = 0x98_ba_dc_fe;
  let d0 = 0x10_32_54_76;

  for (let i = 0; i < padded.length; i += 64) {
    const M = Array.from({ length: 16 }, (_, j) =>
      view.getUint32(i + j * 4, true),
    );
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;
    for (let j = 0; j < 64; j++) {
      let F: number;
      let g: number;
      if (j < 16) {
        F = (B & C) | (~B & D);
        g = j;
      } else if (j < 32) {
        F = (D & B) | (~D & C);
        g = (5 * j + 1) % 16;
      } else if (j < 48) {
        F = B ^ C ^ D;
        g = (3 * j + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * j) % 16;
      }
      F = (F + A + (K[j] ?? 0) + (M[g] ?? 0)) >>> 0;
      A = D;
      D = C;
      C = B;
      const shift = s[j] ?? 0;
      B = (B + ((F << shift) | (F >>> (32 - shift)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const result = new Uint8Array(16);
  const rv = new DataView(result.buffer);
  rv.setUint32(0, a0, true);
  rv.setUint32(4, b0, true);
  rv.setUint32(8, c0, true);
  rv.setUint32(12, d0, true);
  return bufferToHex(result.buffer);
}

export function useEncrypt() {
  /**
   * 使用 RSA 公钥加密给定数据，返回 Base64 密文
   * 基于 Web Crypto API 的 RSA-OAEP（SHA-256）实现
   * @param data 待加密数据，对象会被 JSON.stringify 序列化
   * @param rsaPublic PEM 格式公钥（兼容裸 Base64 SPKI）
   * @returns Base64 编码的密文
   */
  async function rsaEncrypt(
    data: object | string,
    rsaPublic: string,
  ): Promise<string> {
    const text = typeof data === 'string' ? data : JSON.stringify(data);
    const key = await crypto.subtle.importKey(
      'spki',
      pemToBytes(rsaPublic),
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt'],
    );
    const encrypted = await crypto.subtle.encrypt(
      { name: 'RSA-OAEP' },
      key,
      strToBytes(text),
    );
    return bufferToBase64(encrypted);
  }

  /**
   * 使用 AES-CBC 算法加密数据，返回 Base64 密文
   * @param data 需要加密的数据对象（会被 JSON.stringify 序列化）
   * @param aesKey AES 密钥（UTF-8 字节长度需为 16 / 24 / 32）
   * @param aesIv 初始向量（UTF-8 字节长度需为 16）
   * @returns Base64 编码的密文
   */
  async function aesEncrypt(
    data: object,
    aesKey: string,
    aesIv: string,
  ): Promise<string> {
    const key = await crypto.subtle.importKey(
      'raw',
      strToBytes(aesKey),
      { name: 'AES-CBC' },
      false,
      ['encrypt'],
    );
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-CBC', iv: strToBytes(aesIv) },
      key,
      strToBytes(JSON.stringify(data)),
    );
    return bufferToBase64(encrypted);
  }

  /**
   * 使用 AES-CBC 算法解密数据
   * @param data Base64 编码的密文
   * @param aesKey AES 密钥（UTF-8 字节长度需为 16 / 24 / 32）
   * @param aesIv 初始向量（UTF-8 字节长度需为 16）
   * @returns 解析后的对象，解密或解析失败返回 undefined
   */
  async function aesDecrypt(
    data: string,
    aesKey?: string,
    aesIv?: string,
  ): Promise<object | undefined> {
    if (!aesKey || !aesIv) {
      return undefined;
    }
    try {
      const key = await crypto.subtle.importKey(
        'raw',
        strToBytes(aesKey),
        { name: 'AES-CBC' },
        false,
        ['decrypt'],
      );
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-CBC', iv: strToBytes(aesIv) },
        key,
        base64ToBytes(data),
      );
      const text = new TextDecoder().decode(decrypted);
      return JSON.parse(text) as object;
    } catch {
      return undefined;
    }
  }

  /**
   * 计算字符串 SHA-1 摘要，返回 40 位小写 hex 字符串
   * @param data 原始字符串
   */
  async function sha1(data: string): Promise<string> {
    const buffer = await crypto.subtle.digest('SHA-1', strToBytes(data));
    return bufferToHex(buffer);
  }

  /**
   * 计算字符串 SHA-256 摘要，返回 64 位小写 hex 字符串
   * @param data 原始字符串
   */
  async function sha256(data: string): Promise<string> {
    const buffer = await crypto.subtle.digest('SHA-256', strToBytes(data));
    return bufferToHex(buffer);
  }

  /**
   * 计算字符串 MD5 摘要，返回 32 位小写 hex 字符串
   * 注意：MD5 已不安全，仅用于兼容旧接口，不要用于安全场景
   * @param data 原始字符串
   */
  function md5(data: string): string {
    return md5Digest(data);
  }

  return {
    rsaEncrypt,
    aesEncrypt,
    aesDecrypt,
    sha1,
    sha256,
    md5,
  };
}
