export function useDate() {
  // 预处理证件有效期（IDCard）
  function prepareValidPeriod(date: string, separator: string = '-') {
    if (!date) {
      console.error('预处理证件有效期: date is empty');
      return { start: '', end: '' };
    }
    let [start, end] = date.split(separator);
    if (end === '长期') {
      end = '2999.12.31';
    }
    return { start, end };
  }

  return {
    prepareValidPeriod,
  };
}
