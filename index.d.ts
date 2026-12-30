export interface Options {
  /**
   * Words to replace in your own way, by the word in the original text. They come before the
   * words that the package knows.
   *
   * @example
   * { 软件: '軟體', 内存: '記憶體' }
   */
  words?: Record<string, string>;
}

/**
 * Converts the Traditional Chinese characters in a text to Simplified Chinese and keeps everything
 * else.
 *
 * @example
 * convertToSimplifiedChinese('乾淨的頭髮'); // '干净的头发'
 */
export function convertToSimplifiedChinese(text: string): string;
export function convertToSimplifiedChinese(
  text: string,
  options?: Options,
): string;

/**
 * Converts the Simplified Chinese characters in a text to Traditional Chinese, as it is written in
 * Taiwan, and keeps everything else.
 *
 * @example
 * convertToTraditionalChinese('干净的头发'); // '乾淨的頭髮'
 */
export function convertToTraditionalChinese(text: string): string;
export function convertToTraditionalChinese(
  text: string,
  options?: Options,
): string;

/**
 * Tells whether a text is in Simplified (`zh-CN`) or Traditional Chinese (`zh-TW`). Returns `null`
 * if there is nothing to tell them apart.
 *
 * @example
 * detectChinese('头发'); // 'zh-CN'
 * detectChinese('你好'); // null
 */
export function detectChinese(text: string): "zh-CN" | "zh-TW" | null;
