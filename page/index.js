import {
  createWidget,
  widget,
  align,
  text_style,
} from "@zos/ui";
import { px } from "@zos/utils";
import { configurePage } from "../modules/ui-helpers";
import { push } from "@zos/router";
import { BasePage } from "@zeppos/zml/base-page";
import { getSystemInfo } from "@zos/settings";
import { getDeviceInfo } from "@zos/device";

const menuButtonColor = 0x00bc9c;

const defaultTextStyle = {
  color: 0xffffff,
  align_v: align.CENTER_V,
  align_h: align.CENTER_H,
  text_style: text_style.CHAR_WRAP,
};

const menuButtonLayout = {
  width: "100%",
  height: px(88),
  font_size: 36,
  corner_radius: px(44),
};

const pageLayout = {
  left: "0",
  top: "0",
  width: "100vw",
  height: "100vh",
  display: "flex",
  flex_flow: "column",
  row_gap: px(25),
  padding_top: px(40),
  padding_left: px(72),
  padding_right: px(72),
};

Page(
  BasePage({
    state: {
      vc: null,
    },

    onInit() {

      configurePage(10000);
    },

    build() {
      const { minAPI } = getSystemInfo();

      console.log("SceneTap API Level:", minAPI);

      if (parseInt(minAPI, 10) >= 4) {
        this.renderModernUI();
      } else {
        this.renderLegacyUI();
      }
    },
    renderModernUI() {
  const vc = createWidget(widget.VIRTUAL_CONTAINER, {
    layout: { ...pageLayout },
  });

  this.state.vc = vc;

  createWidget(widget.TEXT, {
    parent: vc,
    text: "Scene Tap",
    ...defaultTextStyle,
    layout: {
      width: "100%",
      height: "auto",
      font_size: px(40),
    },
  });

  this.createMenuButton(vc, "Check login", () => {
    push({ url: "page/login" });
  });

  this.createMenuButton(vc, "Scenes", () => {
    push({ url: "page/scenes" });
  });

  this.createMenuButton(vc, "Devices", () => {
    push({ url: "page/devices" });
  });

  this.createMenuButton(vc, "About", () => {
    push({ url: "page/about" });
  });
},

renderLegacyUI() {
  const { width, height } = getDeviceInfo();

  const buttonWidth = width - px(96);
  const buttonHeight = px(72);
  const buttonGap = px(24);
  const startY = px(105);

  createWidget(widget.TEXT, {
    x: 0,
    y: px(25),
    w: width,
    h: px(50),
    text: "Scene Tap",
    ...defaultTextStyle,
    text_size: px(40),
  });

  const buttons = [
    {
      text: "Check login",
      url: "page/login",
    },
    {
      text: "Scenes",
      url: "page/scenes",
    },
    {
      text: "Devices",
      url: "page/devices",
    },
    {
      text: "About",
      url: "page/about",
    },
  ];

  buttons.forEach((item, index) => {
    createWidget(widget.BUTTON, {
      x: (width - buttonWidth) / 2,
      y: startY + index * (buttonHeight + buttonGap),
      w: buttonWidth,
      h: buttonHeight,
      text: item.text,
      normal_color: menuButtonColor,
      press_color: 0x008B73,
      color: 0xffffff,
      text_size: px(30),
      radius: px(12),
      click_func: () => {
        push({ url: item.url });
      },
    });
  });
},
  })
);