import {
  createWidget,
  widget,
  align,
  text_style,
  deleteWidget,
} from "@zos/ui";
import { px } from "@zos/utils";
import { getDeviceInfo } from "@zos/device";
import { getQrCodeLayout } from "./ui-helpers";

const device = getDeviceInfo();
const SCREEN_WIDTH = device.width;

const DEFAULT_MARGIN = px(40);
const DEFAULT_GAP = px(24);

export const defaultTextStyle = {
  color: 0xffffff,
  align_v: align.CENTER_V,
  align_h: align.CENTER_H,
  text_style: text_style.CHAR_WRAP,
};

export default class PageLayout {
  constructor(options = {}) {
    this.widgets = [];

    this.margin = options.margin ?? DEFAULT_MARGIN;
    this.gap = options.gap ?? DEFAULT_GAP;
    this.top = options.top ?? DEFAULT_MARGIN;

    this.contentWidth = SCREEN_WIDTH - this.margin * 2;
    this.cursorY = this.top;
  }

  addText(text, options = {}) {
    const height = options.height ?? px(50);
    const fontSize = options.fontSize ?? px(28);

    const element = createWidget(widget.TEXT, {
      x: this.margin,
      y: this.cursorY,
      w: this.contentWidth,
      h: height,
      text,
      ...defaultTextStyle,
      text_size: fontSize,
    });

    this.widgets.push(element);
    this.cursorY += height + this.gap;

    return element;
  }

  addButton(text, clickFunc, options = {}) {
    const height = options.height ?? px(80);
    const width = options.width ?? this.contentWidth;

    const element = createWidget(widget.BUTTON, {
      x: (SCREEN_WIDTH - width) / 2,
      y: this.cursorY,
      w: width,
      h: height,
      text,
      normal_color: options.normalColor ?? 0x00bc9c,
      press_color: options.pressColor ?? 0x008B73,
      color: 0xffffff,
      text_size: options.fontSize ?? px(30),
      radius: options.radius ?? px(12),
      click_func: clickFunc,
    });

    this.widgets.push(element);
    this.cursorY += height + this.gap;

    return element;
  }

  addQRCode(content, options = {}) {
    const qrLayout = getQrCodeLayout();

    const size = options.size;
    const x = options.x ?? (
      size !== undefined
        ? (SCREEN_WIDTH - size) / 2
        : qrLayout.x
    );
    const y = options.y ?? qrLayout.y;

    const element = createWidget(widget.QRCODE, {
      ...qrLayout,
      x,
      y,
      w: size ?? qrLayout.w,
      h: size ?? qrLayout.h,
      content,
    });

    this.widgets.push(element);
    this.cursorY = y + (size ?? qrLayout.h) + this.gap;

    return element;
  }

  addSpacer(height) {
    this.cursorY += height;
  }

  setPosition(y) {
    this.cursorY = y;
  }

  getPosition() {
    return this.cursorY;
  }

  clear() {
    this.widgets.forEach((element) => {
      if (element) {
        deleteWidget(element);
      }
    });

    this.widgets = [];
    this.cursorY = this.top;
  }
}