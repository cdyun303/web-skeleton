import type { ButtonVariants } from '@vben-core/shadcn-ui';

import type { BtnType, PresetColors } from './types';

type ColorObject = {
  text: string;
  bg: string;
  bgLight: string;
  hover: string;
  border: string;
  bgHover: string;
};

/** 预设颜色组 */
const colorList: { [key: string]: ColorObject } = {
  default: {
    text: 'text-black',
    bg: 'bg-black',
    hover: 'hover:bg-black',
    border: 'border-gray-500',
    bgLight: 'bg-gray-300',
    bgHover: 'hover:bg-gray-300',
  },
  primary: {
    text: 'text-primary-500',
    bg: 'bg-primary-500',
    hover: 'hover:bg-primary-500/80',
    border: 'border-primary-500',
    bgLight: 'bg-primary-200',
    bgHover: 'hover:bg-primary-200',
  },
  blue: {
    text: 'text-blue-500',
    bg: 'bg-blue-500',
    hover: 'hover:bg-blue-500/80',
    border: 'border-blue-500',
    bgLight: 'bg-blue-200',
    bgHover: 'hover:bg-blue-200',
  },
  cyan: {
    text: 'text-cyan-500',
    bg: 'bg-cyan-500',
    hover: 'hover:bg-cyan-500/80',
    border: 'border-cyan-500',
    bgLight: 'bg-cyan-200',
    bgHover: 'hover:bg-cyan-200',
  },
  geekblue: {
    text: 'text-[#1d39c4]',
    bg: 'bg-[#1d39c4]',
    hover: 'hover:bg-[#1d39c4]/80',
    border: 'border-[#1d39c4]',
    bgLight: 'bg-[#adc6ff]',
    bgHover: 'hover:bg-[#adc6ff]',
  },
  gold: {
    text: 'text-[#faad14]',
    bg: 'bg-[#faad14]',
    hover: 'hover:bg-[#faad14]/80',
    border: 'border-[#faad14]',
    bgLight: 'bg-[#ffe58f]',
    bgHover: 'hover:bg-[#ffe58f]',
  },
  green: {
    text: 'text-green-600',
    bg: 'bg-green-600',
    hover: 'hover:bg-green-600/80',
    border: 'border-green-600',
    bgLight: 'bg-green-200',
    bgHover: 'hover:bg-green-200',
  },
  lime: {
    text: 'text-lime-600',
    bg: 'bg-lime-600',
    hover: 'hover:bg-lime-600/80',
    border: 'border-lime-600',
    bgLight: 'bg-lime-200',
    bgHover: 'hover:bg-lime-200',
  },
  magenta: {
    text: 'text-[#eb2f96]',
    bg: 'bg-[#eb2f96]',
    hover: 'hover:bg-[#eb2f96]/80',
    border: 'border-[#eb2f96]',
    bgLight: 'bg-[#ffadd2]',
    bgHover: 'hover:bg-[#ffadd2]',
  },
  orange: {
    text: 'text-orange-500',
    bg: 'bg-orange-500',
    hover: 'hover:bg-orange-500/80',
    border: 'border-orange-500',
    bgLight: 'bg-orange-200',
    bgHover: 'hover:bg-orange-200',
  },
  pink: {
    text: 'text-pink-500',
    bg: 'bg-pink-500',
    hover: 'hover:bg-pink-500/80',
    border: 'border-pink-500',
    bgLight: 'bg-pink-200',
    bgHover: 'hover:bg-pink-200',
  },
  purple: {
    text: 'text-purple-500',
    bg: 'bg-purple-500',
    hover: 'hover:bg-purple-500/80',
    border: 'border-purple-500',
    bgLight: 'bg-purple-200',
    bgHover: 'hover:bg-purple-200',
  },
  red: {
    text: 'text-red-500',
    bg: 'bg-red-500',
    hover: 'hover:bg-red-500/80',
    border: 'border-red-500',
    bgLight: 'bg-red-200',
    bgHover: 'hover:bg-red-200',
  },
  volcano: {
    text: 'text-[#fa541c]',
    bg: 'bg-[#fa541c]',
    hover: 'hover:bg-[#fa541c]/80',
    border: 'border-[#fa541c]',
    bgLight: 'bg-[#ffbb96]',
    bgHover: 'hover:bg-[#ffbb96]',
  },
  yellow: {
    text: 'text-yellow-500',
    bg: 'bg-yellow-500',
    hover: 'hover:bg-yellow-500/80',
    border: 'border-yellow-500',
    bgLight: 'bg-yellow-200',
    bgHover: 'hover:bg-yellow-200',
  },
};

/** 获取颜色 */
export function getColor(color: PresetColors | undefined) {
  return color ? colorList[color] : null;
}

/** 通过颜色和类型转换样式Class */
export function getBtnClassWithColor(
  color: PresetColors = 'purple',
  type: BtnType,
) {
  let className: string = '';
  if (typeof color === 'string' && colorList[color]) {
    switch (type) {
      case 'link': {
        className = `${colorList[color].text} hover:no-underline hover:opacity-50`;
        break;
      }
      case 'outline': {
        className = `${colorList[color].text} ${colorList[color].border} hover:text-white ${colorList[color].hover}`;
        break;
      }
      case 'fill': {
        className = `${colorList[color].bgLight} ${colorList[color].text} ${colorList[color].hover} hover:text-white`;
        break;
      }
      case 'dash': {
        className = `${colorList[color].text} ${colorList[color].border} border-dashed border-1 hover:no-underline ${colorList[color].bgHover}`;
        break;
      }
      case 'solid': {
        className = `text-white ${colorList[color].bg} ${colorList[color].hover} hover:text-white`;
        break;
      }
      default: {
        break;
      }
    }
  }
  return className;
}

/** 通过类型转换为按钮对应的variant */
export function getBtnVariant(type: BtnType) {
  let variant: ButtonVariants['variant'];
  switch (type) {
    case 'solid': {
      variant = 'default';
      break;
    }
    case 'link': {
      variant = 'link';
      break;
    }
    case 'outline': {
      variant = 'outline';
      break;
    }
    case 'dash': {
      variant = 'link';
      break;
    }
    case 'fill': {
      variant = 'secondary';
      break;
    }
    default: {
      break;
    }
  }
  return variant;
}
