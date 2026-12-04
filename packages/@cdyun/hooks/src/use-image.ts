interface CompressOptions {
  height?: number;
  quality?: number;
  width: number;
}
interface UploadFile<T = any> {
  name: string;
  preview?: string;
  status?: 'done' | 'error' | 'removed' | 'success' | 'uploading';
  thumbUrl?: string;
  uid: string;
  xhr?: T;
}

export function useImage() {
  // 根据UploadFile结构对文件重构
  function generateAntUploadFile(url: string, isImg: boolean = true) {
    const obj: UploadFile = {
      uid: String(Date.now()),
      name: getFileNameFromUrl(url),
      status: 'done',
    };
    if (isImg) {
      obj.thumbUrl = url;
    }
    return obj;
  }

  // 正则获取文件名
  function getFileNameFromUrl(url: string): string {
    if (!url) {
      return '';
    }
    const match = url.match(/\/([^/][^./]*\.[^/]+)$/); // 匹配最后一部分，要求包含扩展名
    return match && match[1] ? match[1] : '';
  }

  /**
   * 文件转Base64
   */
  function getBase64(file: File) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.addEventListener('load', () => resolve(reader.result)); // 成功时返回结果
      // 使用 addEventListener 绑定 error 事件
      reader.addEventListener('error', (event) => {
        reject(new Error(`Failed to load image: ${event.type}`));
      });
    });
  }

  /**
   * 压缩 Base64 图片
   * @param {string} base64String - 输入的 Base64 图片字符串
   * @param {object} options - 压缩选项
   * @param {number} options.width - 压缩后的宽度（单位：像素）
   * @param {number} options.height - 压缩后的高度（单位：像素，可选）
   * @param {number} options.quality - 压缩质量（0 到 1 之间，默认为 0.75）
   * @returns {Promise<string>} 返回压缩后的 Base64 字符串
   */
  async function compressBase64Image(
    base64String: string,
    options: CompressOptions,
  ) {
    const { width, height, quality = 0.75 } = options;

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = base64String;
      img.addEventListener('load', () => {
        // 创建 Canvas 元素
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        // 设置画布尺寸
        canvas.width = width;
        canvas.height = height || (img.height * width) / img.width; // 如果未指定高度，则按比例计算

        // 绘制图片到画布
        ctx && ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        try {
          // 将画布内容导出为 Base64
          const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedBase64);
        } catch (error) {
          reject(error);
        }
      });
      // 使用 addEventListener 绑定 error 事件
      img.addEventListener('error', (event) => {
        reject(new Error(`Failed to load image: ${event.type}`));
      });
    });
  }

  /**
   * 将 Base64 数据转换为 File 对象
   * @param {string} base64String - Base64 数据字符串（包括 MIME 类型前缀）
   * @param {string} fileName - 文件名（包括扩展名，如 "example.jpg"）
   * @returns {File} 返回生成的 File 对象
   */
  function base64ToFile(base64String: string, fileName: string): File {
    // 提取 Base64 数据部分（去掉 MIME 类型前缀）
    const matches = base64String.match(/^data:(.+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid Base64 string format.');
    }

    const mimeType = matches[1]; // MIME 类型
    const data = matches[2]; // Base64 数据部分

    // 验证 data 是否为字符串
    if (typeof data !== 'string') {
      throw new TypeError('Base64 data must be a string.');
    }

    // 将 Base64 转换为二进制数据
    let byteCharacters: string;
    try {
      byteCharacters = atob(data);
    } catch {
      throw new Error('Failed to decode Base64 data.');
    }

    const byteNumbers = Array.from({ length: byteCharacters.length }, (_, i) =>
      byteCharacters.codePointAt(i),
    ) as number[];

    const byteArray = new Uint8Array(byteNumbers);

    // 创建 Blob 对象
    const blob = new Blob([byteArray], { type: mimeType });

    // 返回 File 对象
    return new File([blob], fileName, { type: mimeType });
  }

  /**
   * 预处理上传的图片
   * @returns {File} 返回生成的 File 对象
   * @param {File} fileData 文件
   * @param {CompressOptions} options 压缩参数
   */
  async function prepareUploadImage(fileData: File, options: CompressOptions) {
    // 验证文件类型
    if (!['image/jpeg', 'image/png'].includes(fileData.type)) {
      return fileData;
    }
    // 检查文件大小
    const fileSizeInMB = fileData.size / 1024 / 1024;
    const MAX_FILE_SIZE_MB = 0.5;
    if (fileSizeInMB < MAX_FILE_SIZE_MB) {
      return fileData;
    }
    try {
      const base64String = (await getBase64(fileData)) as string;
      const compressedBase64 = await compressBase64Image(base64String, options);
      const fileName = fileData.name || 'compressed_image.jpg';
      return base64ToFile(compressedBase64 as string, fileName);
    } catch {
      throw new Error('Failed to prepare the image for upload.');
    }
  }

  return {
    generateAntUploadFile,
    getFileNameFromUrl,
    getBase64,
    compressBase64Image,
    base64ToFile,
    prepareUploadImage,
  };
}
